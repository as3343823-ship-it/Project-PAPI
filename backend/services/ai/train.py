"""Train ResNet-18 and evaluate once on a held-out test split."""

import json
import random
from pathlib import Path

import torch
from torch import nn
from torch.utils.data import DataLoader
from torchvision import datasets, transforms
from torchvision.models import ResNet18_Weights, resnet18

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
EPOCHS = 5
RANDOM_SEED = 42


def validation_accuracy(model: nn.Module, loader: DataLoader, device: torch.device) -> float:
    model.eval()
    correct = 0
    total = 0

    with torch.inference_mode():
        for images, labels in loader:
            logits = model(images.to(device))
            correct += (logits.argmax(dim=1).cpu() == labels).sum().item()
            total += labels.size(0)

    return correct / total if total else 0.0


def evaluate_test(
    model: nn.Module,
    loader: DataLoader,
    class_names: list[str],
    device: torch.device,
) -> dict[str, object]:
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

    per_class = {
        class_name: {
            "precision": round(precision[index].item(), 6),
            "recall": round(recall[index].item(), 6),
            "f1_score": round(f1[index].item(), 6),
            "support": int(actual_counts[index].item()),
        }
        for index, class_name in enumerate(class_names)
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


def main() -> None:
    audit = audit_dataset()
    print(json.dumps(audit, ensure_ascii=False, indent=2))
    if not audit["ready"]:
        raise SystemExit("Treino cancelado: corrige os problemas do conjunto de dados acima.")

    random.seed(RANDOM_SEED)
    torch.manual_seed(RANDOM_SEED)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(RANDOM_SEED)

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    weights = ResNet18_Weights.DEFAULT
    inference_transform = weights.transforms()
    train_transform = transforms.Compose(
        [
            transforms.RandomResizedCrop(224),
            transforms.RandomHorizontalFlip(),
            transforms.ToTensor(),
            transforms.Normalize(mean=inference_transform.mean, std=inference_transform.std),
        ]
    )

    train_dataset = datasets.ImageFolder(TRAIN_DIR, transform=train_transform)
    val_dataset = datasets.ImageFolder(VAL_DIR, transform=inference_transform)
    test_dataset = datasets.ImageFolder(TEST_DIR, transform=inference_transform)
    if train_dataset.classes != val_dataset.classes or train_dataset.classes != test_dataset.classes:
        raise ValueError("As classes de treino, validação e teste têm de ser idênticas e estar ordenadas.")

    class_names = train_dataset.classes
    species_by_class = audit["species_by_class"]
    train_loader = DataLoader(train_dataset, batch_size=BATCH_SIZE, shuffle=True, num_workers=0)
    val_loader = DataLoader(val_dataset, batch_size=BATCH_SIZE, shuffle=False, num_workers=0)
    test_loader = DataLoader(test_dataset, batch_size=BATCH_SIZE, shuffle=False, num_workers=0)

    model = resnet18(weights=weights)
    for parameter in model.parameters():
        parameter.requires_grad = False
    model.fc = nn.Linear(model.fc.in_features, len(class_names))
    model = model.to(device)

    criterion = nn.CrossEntropyLoss()
    optimizer = torch.optim.Adam(model.fc.parameters(), lr=0.001)
    best_validation_accuracy = -1.0
    best_epoch = 0
    MODEL_DIR.mkdir(parents=True, exist_ok=True)

    print(f"Dispositivo: {device}")
    print(f"Classes: {class_names}")
    print(
        "Imagens — "
        f"treino: {len(train_dataset)}, validação: {len(val_dataset)}, teste: {len(test_dataset)}"
    )

    for epoch in range(EPOCHS):
        model.train()
        total_loss = 0.0

        for images, labels in train_loader:
            images = images.to(device)
            labels = labels.to(device)
            optimizer.zero_grad()
            loss = criterion(model(images), labels)
            loss.backward()
            optimizer.step()
            total_loss += loss.item() * images.size(0)

        mean_loss = total_loss / len(train_dataset)
        current_validation_accuracy = validation_accuracy(model, val_loader, device)
        print(
            f"Época {epoch + 1}/{EPOCHS} | "
            f"perda de treino: {mean_loss:.4f} | "
            f"accuracy de validação: {current_validation_accuracy:.2%}"
        )

        if current_validation_accuracy > best_validation_accuracy:
            best_validation_accuracy = current_validation_accuracy
            best_epoch = epoch + 1
            torch.save(
                {
                    "model_state_dict": model.state_dict(),
                    "class_names": class_names,
                    "species_by_class": species_by_class,
                    "architecture": "torchvision.resnet18",
                    "pretrained_weights": "ResNet18_Weights.DEFAULT",
                    "best_epoch": best_epoch,
                    "validation_accuracy": best_validation_accuracy,
                },
                MODEL_PATH,
            )

    checkpoint = torch.load(MODEL_PATH, map_location=device, weights_only=True)
    model.load_state_dict(checkpoint["model_state_dict"])
    test_metrics = evaluate_test(model, test_loader, class_names, device)
    report = {
        "model": "torchvision.resnet18",
        "best_epoch": best_epoch,
        "validation_accuracy": round(best_validation_accuracy, 6),
        "test": test_metrics,
        "dataset_audit": {
            "train_count": len(train_dataset),
            "validation_count": len(val_dataset),
            "test_count": len(test_dataset),
            "manifest": str(DATA_DIR / "manifest.csv"),
            "species_by_class": species_by_class,
        },
    }
    EVALUATION_PATH.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print("Avaliação no conjunto de teste:")
    print(json.dumps(report, ensure_ascii=False, indent=2))
    print(f"Modelo guardado em: {MODEL_PATH}")
    print(f"Avaliação guardada em: {EVALUATION_PATH}")


if __name__ == "__main__":
    main()
