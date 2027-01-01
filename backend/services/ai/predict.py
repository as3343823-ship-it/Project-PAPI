"""Classificador de aves de Angola com BioCLIP-2 em modo zero-shot.

O BioCLIP-2 (ViT-L/14, MIT) foi treinado em nomes científicos e imagens de
biodiversidade. Usamos o seu encoder de imagem e de texto para comparar a
fotografia carregada com os nomes científicos das espécies do catálogo — sem
necessidade de treinar um classificador com dados angolanos escassos.

O experimento de linear probe (train_bioclip.py) continua disponível e é
documentado em models/evaluation_linear_probe.json. Não é usado em produção
porque o conjunto de treino CC0/CC BY era pequeno e incluía espécimes de museu.
"""

import argparse
import json
import sys
from functools import lru_cache
from pathlib import Path
from typing import Any

import torch
from PIL import Image
from torch import nn
from torchvision import transforms


BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
LABELS_PATH = DATA_DIR / "species_labels.json"

BIOCLIP_MODEL_ID = "hf-hub:imageomics/bioclip-2"
EMBED_DIM = 768
# Escala aplicada à similaridade de cosseno antes do softmax. Um valor baixo
# evita confiança excessiva; 20 foi escolhido para produzir probabilidades
# interpretáveis com 72 classes.
SIMILARITY_SCALE = 20.0
TOP_K = 3

BIOCLIP_MEAN = (0.48145466, 0.4578275, 0.40821073)
BIOCLIP_STD = (0.26862954, 0.26130258, 0.27577711)

EVAL_TRANSFORM = transforms.Compose(
    [
        transforms.Resize(256),
        transforms.CenterCrop(224),
        transforms.ToTensor(),
        transforms.Normalize(mean=BIOCLIP_MEAN, std=BIOCLIP_STD),
    ]
)

PROMPT_TEMPLATES = (
    "a photo of a {name} bird",
    "a photo of {name}",
    "{name}",
)


def _load_labels(labels_path: Path) -> list[dict[str, Any]]:
    if not labels_path.is_file():
        raise FileNotFoundError(
            "Faltam os rótulos do classificador (data/species_labels.json). "
            "Executa build_species_labels.py."
        )
    payload = json.loads(labels_path.read_text(encoding="utf-8"))
    labels = payload.get("labels")
    if not isinstance(labels, list) or len(labels) < 2:
        raise ValueError("O ficheiro de rótulos não contém espécies suficientes.")
    for label in labels:
        if not isinstance(label, dict) or not label.get("binomial"):
            raise ValueError("Rótulo inválido em species_labels.json.")
    return labels


@lru_cache(maxsize=1)
def _load_model(
    labels_path: str,
) -> tuple[Any, Any, torch.Tensor, list[dict[str, Any]], torch.device]:
    import open_clip

    labels = _load_labels(Path(labels_path))
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    model, _, _ = open_clip.create_model_and_transforms(BIOCLIP_MODEL_ID)
    model = model.to(device).eval()
    for param in model.parameters():
        param.requires_grad = False

    tokenizer = open_clip.get_tokenizer(BIOCLIP_MODEL_ID)

    prompts: list[str] = []
    prompt_owner: list[int] = []
    for index, label in enumerate(labels):
        for template in PROMPT_TEMPLATES:
            prompts.append(template.format(name=label["binomial"]))
            prompt_owner.append(index)

    with torch.inference_mode():
        text = model.encode_text(tokenizer(prompts).to(device))
        text = nn.functional.normalize(text, dim=-1).float().cpu()

    # Média dos embeddings dos vários templates por espécie + renormalização.
    per_species = torch.zeros((len(labels), EMBED_DIM), dtype=torch.float32)
    counts = torch.zeros(len(labels), dtype=torch.float32)
    owner_tensor = torch.tensor(prompt_owner, dtype=torch.long)
    per_species.index_add_(0, owner_tensor, text)
    counts.index_add_(0, owner_tensor, torch.ones(len(prompt_owner)))
    per_species = per_species / counts.unsqueeze(1).clamp_min(1)
    per_species = nn.functional.normalize(per_species, dim=-1)

    return model, tokenizer, per_species, labels, device


def predict_image(image_path: Path) -> dict[str, object]:
    model, _tokenizer, text_features, labels, device = _load_model(
        str(LABELS_PATH.resolve())
    )

    with Image.open(image_path) as image:
        tensor = EVAL_TRANSFORM(image.convert("RGB")).unsqueeze(0).to(device)

    with torch.inference_mode():
        embedding = model.encode_image(tensor)
        embedding = nn.functional.normalize(embedding, dim=-1).float().cpu()

    similarities = torch.matmul(embedding, text_features.T)[0]
    probabilities = torch.softmax(similarities * SIMILARITY_SCALE, dim=0)
    values, indices = torch.topk(probabilities, k=min(TOP_K, len(labels)))

    predictions = []
    for value, index in zip(values.tolist(), indices.tolist()):
        label = labels[index]
        predictions.append(
            {
                "class_name": label["binomial"],
                "scientific_name": label["scientific_name"],
                "common_name": label.get("common_name"),
                "confidence": round(value, 6),
            }
        )

    return {
        "predictions": predictions,
        "model": {
            "architecture": "bioclip-2-zero-shot",
            "class_count": len(labels),
        },
    }


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("imagem", help="Caminho da fotografia a classificar")
    args = parser.parse_args()
    try:
        result = predict_image(Path(args.imagem))
    except (FileNotFoundError, ValueError, KeyError) as exc:
        parser.error(str(exc))
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
