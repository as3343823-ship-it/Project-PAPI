"""Train BioCLIP-2 (ViT-L/14, MIT) linear probe on Angolan bird species dataset.

Usage:
    backend/services/ai/.venv/Scripts/python.exe train_bioclip.py

Produces:
    models/bird_classifier.pth   - checkpoint with frozen BioCLIP-2 encoder + linear probe
    models/evaluation.json       - test-set metrics (top-1, top-5, per-class precision/recall/f1)
"""

import csv
import json
import random
import sys
import time
from pathlib import Path

import torch
from torch import nn
from torch.utils.data import DataLoader, Dataset
from torchvision import datasets, transforms
from PIL import Image

from audit_dataset import audit_dataset

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
MODEL_DIR = BASE_DIR / "models"
MODEL_PATH = MODEL_DIR / "bird_classifier.pth"
EVALUATION_PATH = MODEL_DIR / "evaluation.json"
TRAIN_DIR = DATA_DIR / "train"
VAL_DIR = DATA_DIR / "val"
TEST_DIR = DATA_DIR / "test"

BATCH_SIZE = 16
EPOCHS = 20
RANDOM_SEED = 42
LEARNING_RATE = 1e-3
WEIGHT_DECAY = 1e-4
EARLY_STOPPING_PATIENCE = 5
BIOCLIP_MODEL_ID = "hf-hub:imageomics/bioclip-2"
EMBED_DIM = 768  # BioCLIP-2 ViT-L/14 produces 768-d embeddings


def load_bioclip(device):
    """Load BioCLIP-2 vision encoder + preprocessing transform."""
    import open_clip

    model, _, preprocess = open_clip.create_model_and_transforms(
        "hf-hub:imageomics/bioclip-2",
    )
    model = model.to(device)
    model.eval()
    for param in model.parameters():
        param.requires_grad = False
    return model, preprocess


class EmbeddingDataset(Dataset):
    """Pre-compute BioCLIP-2 embeddings for all images in a split."""

    def __init__(self, image_dataset, bioclip_model, device):
        self.classes = image_dataset.classes
        self.class_to_idx = image_dataset.class_to_idx
        self.samples = []
        self.targets = []

        bioclip_model.eval()
        with torch.inference_mode():
            for img, label in image_dataset:
                img = img.unsqueeze(0).to(device)
                embedding = bioclip_model.encode_image(img)
                # L2-normalize for cosine similarity friendly linear probe
                embedding = nn.functional.normalize(embedding, dim=-1)
                self.samples.append(embedding.cpu().squeeze(0))
                self.targets.append(label)

        self.samples = torch.stack(self.samples)
        self.targets = torch.tensor(self.targets, dtype=torch.long)

    def __len__(self):
        return len(self.samples)

    def __getitem__(self, idx):
        return self.samples[idx], self.targets[idx]


class LinearProbe(nn.Module):
    """Linear classification head on top of frozen BioCLIP-2 embeddings."""

    def __init__(self, embed_dim: int, num_classes: int):
        super().__init__()
        self.probe = nn.Linear(embed_dim, num_classes)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.probe(x)


def validation_accuracy(model, loader, device):
    model.eval()
    correct = 0
    total = 0
    with torch.inference_mode():
        for images, labels in loader:
            images = images.to(device)
            labels = labels.to(device)
            logits = model(images)
            correct += (logits.argmax(dim=1).cpu() == labels).sum().item()
            total += labels.size(0)
    return correct / total if total else 0.0


def evaluate_test(model, loader, class_names, device):
    model.eval()
    class_count = len(class_names)
    confusion = torch.zeros((class_count, class_count), dtype=torch.int64)
    total = 0
    top1_correct = 0
    top5_correct = 0

    with torch.inference_mode():
        for images, labels in loader:
            labels = labels.to(device)
            logits = model(images.to(device))
            predictions = logits.argmax(dim=1)
            top_k = logits.topk(k=min(5, class_count), dim=1).indices

            top1_correct += (predictions == labels).sum().item()
            top5_correct += (top_k == labels.unsqueeze(1)).any(dim=1).sum().item()
            total += labels.size(0)

            bins = torch.bincount(
                labels.cpu() * class_count + predictions.cpu(),
                minlength=class_count * class_count,
            )
            confusion += bins.reshape(class_count, class_count)

    true_positives = confusion.diag().to(torch.float64)
    predicted_counts = confusion.sum(dim=0).to(torch.float64)
    actual_counts = confusion.sum(dim=1).to(torch.float64)
    precision = true_positives / predicted_counts.clamp_min(1)
    recall = true_positives / actual_counts.clamp_min(1)
    f1 = 2 * precision * recall / (precision + recall).clamp_min(1e-12)

    per_class = {}
    for index, class_name in enumerate(class_names):
        per_class[class_name] = {
            "precision": round(precision[index].item(), 6),
            "recall": round(recall[index].item(), 6),
            "f1_score": round(f1[index].item(), 6),
            "support": int(actual_counts[index].item()),
        }

    return {
        "sample_count": total,
        "top1_accuracy": round(top1_correct / total, 6) if total else 0.0,
        "top5_accuracy": round(top5_correct / total, 6) if total else 0.0,
        "macro_precision": round(precision.mean().item(), 6),
        "macro_recall": round(recall.mean().item(), 6),
        "macro_f1_score": round(f1.mean().item(), 6),
        "per_class": per_class,
        "confusion_matrix": {
            "labels": class_names,
            "true_rows_predicted_columns": confusion.tolist(),
        },
    }


def main():
    audit = audit_dataset()
    print(json.dumps(audit, ensure_ascii=False, indent=2))
    if not audit["ready"]:
        print("Treino cancelado: corrija os problemas do conjunto de dados acima.", file=sys.stderr)
        raise SystemExit(1)

    species_by_class = audit["species_by_class"]
    class_names = sorted(species_by_class.keys())
    num_classes = len(class_names)
    print(f"\nClasses para treino: {num_classes}")
    print(f"Classes: {class_names}")

    random.seed(RANDOM_SEED)
    torch.manual_seed(RANDOM_SEED)
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Dispositivo: {device}")

    # Carregar BioCLIP-2
    print("A carregar BioCLIP-2 (ViT-L/14)… pode demorar na primeira execução (download dos pesos).")
    bioclip, preprocess = load_bioclip(device)
    print("BioCLIP-2 carregado.")

    # Transformações para o dataset de imagens
    train_transform = transforms.Compose([
        transforms.RandomResizedCrop(224),
        transforms.RandomHorizontalFlip(),
        transforms.ToTensor(),
        transforms.Normalize(mean=(0.48145466, 0.4578275, 0.40821073),
                             std=(0.26862954, 0.26130258, 0.27577711)),
    ])
    eval_transform = transforms.Compose([
        transforms.Resize(256),
        transforms.CenterCrop(224),
        transforms.ToTensor(),
        transforms.Normalize(mean=(0.48145466, 0.4578275, 0.40821073),
                             std=(0.26862954, 0.26130258, 0.27577711)),
    ])

    train_dataset = datasets.ImageFolder(TRAIN_DIR, transform=train_transform)
    val_dataset = datasets.ImageFolder(VAL_DIR, transform=eval_transform)
    test_dataset = datasets.ImageFolder(TEST_DIR, transform=eval_transform)

    if train_dataset.classes != val_dataset.classes or train_dataset.classes != test_dataset.classes:
        raise ValueError("As classes de treino, validação e teste têm de ser idênticas.")

    # Pré-calcular embeddings (encoder congelado)
    print("A calcular embeddings de treino com BioCLIP-2…")
    train_embed = EmbeddingDataset(train_dataset, bioclip, device)
    print("A calcular embeddings de validação com BioCLIP-2…")
    val_embed = EmbeddingDataset(val_dataset, bioclip, device)
    print("A calcular embeddings de teste com BioCLIP-2…")
    test_embed = EmbeddingDataset(test_dataset, bioclip, device)

    train_loader = DataLoader(train_embed, batch_size=BATCH_SIZE, shuffle=True, num_workers=0)
    val_loader = DataLoader(val_embed, batch_size=BATCH_SIZE, shuffle=False, num_workers=0)
    test_loader = DataLoader(test_embed, batch_size=BATCH_SIZE, shuffle=False, num_workers=0)

    print(f"Imagens — treino: {len(train_embed)}, validação: {len(val_embed)}, teste: {len(test_embed)}")

    # Treinar linear probe
    probe = LinearProbe(EMBED_DIM, num_classes).to(device)
    criterion = nn.CrossEntropyLoss()
    optimizer = torch.optim.Adam(probe.parameters(), lr=LEARNING_RATE, weight_decay=WEIGHT_DECAY)
    scheduler = torch.optim.lr_scheduler.ReduceLROnPlateau(optimizer, mode="max", patience=3, factor=0.5)

    MODEL_DIR.mkdir(parents=True, exist_ok=True)

    best_val_acc = -1.0
    best_epoch = 0
    patience_counter = 0
    history = []

    print("\nIniciando treino do linear probe…")
    for epoch in range(EPOCHS):
        probe.train()
        total_loss = 0.0
        for images, labels in train_loader:
            images = images.to(device)
            labels = labels.to(device)
            optimizer.zero_grad()
            logits = probe(images)
            loss = criterion(logits, labels)
            loss.backward()
            optimizer.step()
            total_loss += loss.item() * images.size(0)

        mean_loss = total_loss / len(train_embed)
        val_acc = validation_accuracy(probe, val_loader, device)
        scheduler.step(val_acc)

        history.append({"epoch": epoch + 1, "loss": round(mean_loss, 4), "val_acc": round(val_acc, 4)})
        print(
            f"Época {epoch + 1}/{EPOCHS} | perda: {mean_loss:.4f} | "
            f"accuracy de validação: {val_acc:.2%}"
        )

        if val_acc > best_val_acc:
            best_val_acc = val_acc
            best_epoch = epoch + 1
            patience_counter = 0
            torch.save(
                {
                    "probe_state_dict": probe.state_dict(),
                    "class_names": class_names,
                    "species_by_class": species_by_class,
                    "architecture": "bioclip-2-linear-probe",
                    "embed_dim": EMBED_DIM,
                    "bioclip_model": BIOCLIP_MODEL_ID,
                    "best_epoch": best_epoch,
                    "validation_accuracy": best_val_acc,
                },
                MODEL_PATH,
            )
        else:
            patience_counter += 1
            if patience_counter >= EARLY_STOPPING_PATIENCE:
                print(f"A paragem precoce na época {epoch + 1} (sem melhoria em {EARLY_STOPPING_PATIENCE} épocas).")
                break

    # Carregar o melhor modelo e avaliar no teste
    checkpoint = torch.load(MODEL_PATH, map_location=device, weights_only=True)
    probe.load_state_dict(checkpoint["probe_state_dict"])
    test_metrics = evaluate_test(probe, test_loader, class_names, device)

    report = {
        "model": "imageomics/bioclip-2 (ViT-L/14, MIT) + linear probe",
        "bioclip_model": BIOCLIP_MODEL_ID,
        "embed_dim": EMBED_DIM,
        "best_epoch": best_epoch,
        "validation_accuracy": round(best_val_acc, 6),
        "test": test_metrics,
        "dataset_audit": {
            "train_count": len(train_embed),
            "validation_count": len(val_embed),
            "test_count": len(test_embed),
            "manifest": str(DATA_DIR / "manifest.csv"),
            "species_by_class": species_by_class,
        },
        "training_history": history,
    }
    EVALUATION_PATH.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print("\nAvaliação no conjunto de teste:")
    print(json.dumps(report, ensure_ascii=False, indent=2))
    print(f"\nModelo guardado em: {MODEL_PATH}")
    print(f"Avaliação guardada em: {EVALUATION_PATH}")


if __name__ == "__main__":
    main()
