#!/usr/bin/env python3
"""Avalia o classificador BioCLIP-2 zero-shot com fotografias do iNaturalist.

Para cada espécie do catálogo, obtém uma fotografia de uma observação
"research grade" com licença CC0 ou CC BY (proveniência registada) e mede
top-1/top-5. O conjunto de teste é independente das imagens do treino do
linear probe.

Uso:
    backend/services/ai/.venv/Scripts/python.exe evaluate_zeroshot.py
"""

import json
import time
from pathlib import Path

import requests
import torch
from PIL import Image

from predict import EVAL_TRANSFORM, LABELS_PATH, _load_model

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
EVAL_DIR = DATA_DIR / "eval_zero_shot"
EVALUATION_PATH = BASE_DIR / "models" / "evaluation.json"

INAT_URL = "https://api.inaturalist.org/v1/observations"
HEADERS = {"User-Agent": "OlondjilaAves/2.0 (educational; contact: admin@example.com)"}
MAX_PER_SPECIES = 1
REQUEST_TIMEOUT = 45


def _get_json(params: dict[str, str]) -> dict:
    for attempt in range(3):
        try:
            response = requests.get(
                INAT_URL, params=params, headers=HEADERS, timeout=REQUEST_TIMEOUT
            )
            if response.status_code == 200:
                return response.json()
            if response.status_code == 429:
                time.sleep(5)
                continue
        except requests.RequestException:
            time.sleep(2)
    return {}


def fetch_test_photos(labels: list[dict]) -> list[dict]:
    samples: list[dict] = []
    EVAL_DIR.mkdir(parents=True, exist_ok=True)

    for index, label in enumerate(labels, 1):
        binomial = label["binomial"]
        data = _get_json(
            {
                "taxon_name": binomial,
                "quality_grade": "research",
                "photo_license": "cc0,cc-by",
                "per_page": "5",
                "order_by": "votes",
                "order": "desc",
            }
        )
        observations = data.get("results", [])
        saved = 0
        for obs in observations:
            if saved >= MAX_PER_SPECIES:
                break
            photos = [
                photo
                for photo in obs.get("photos", [])
                if photo.get("license_code") in {"cc0", "cc-by"}
            ]
            if not photos:
                continue
            photo = photos[0]
            url = photo.get("url", "")
            if not url:
                continue
            url = url.replace("/square.", "/large.")
            dest = EVAL_DIR / f"{label['bird_id']}.jpg"
            try:
                response = requests.get(url, headers=HEADERS, timeout=REQUEST_TIMEOUT)
                if response.status_code != 200 or not response.content:
                    continue
                dest.write_bytes(response.content)
                with Image.open(dest) as image:
                    image.verify()
            except Exception:
                dest.unlink(missing_ok=True)
                continue
            samples.append(
                {
                    "path": str(dest),
                    "bird_id": label["bird_id"],
                    "binomial": binomial,
                    "scientific_name": label["scientific_name"],
                    "common_name": label.get("common_name"),
                    "observation_url": f"https://www.inaturalist.org/observations/{obs.get('id')}",
                    "photo_url": url,
                    "license": photo.get("license_code"),
                    "observer": (obs.get("user") or {}).get("login"),
                    "observed_on": obs.get("observed_on"),
                }
            )
            saved += 1
        print(
            f"[{index:2d}/{len(labels)}] {binomial:<40} "
            f"{'OK' if saved else 'sem foto CC0/BY'}"
        )
        time.sleep(0.25)

    return samples


def main() -> int:
    model, _tokenizer, text_features, labels, device = _load_model(
        str(LABELS_PATH.resolve())
    )
    print(f"Rótulos: {len(labels)}")

    samples = fetch_test_photos(labels)
    if not samples:
        print("Sem amostras de teste.")
        return 1

    label_index = {label["bird_id"]: i for i, label in enumerate(labels)}

    top1 = 0
    top5 = 0
    per_species = []
    for sample in samples:
        with Image.open(sample["path"]) as image:
            tensor = EVAL_TRANSFORM(image.convert("RGB")).unsqueeze(0).to(device)
        with torch.inference_mode():
            embedding = model.encode_image(tensor)
            embedding = torch.nn.functional.normalize(embedding, dim=-1).float().cpu()
        similarities = torch.matmul(embedding, text_features.T)[0]
        ranking = torch.topk(similarities, k=min(5, len(labels))).indices.tolist()
        truth = label_index[sample["bird_id"]]
        hit1 = ranking[0] == truth
        hit5 = truth in ranking
        top1 += int(hit1)
        top5 += int(hit5)
        per_species.append(
            {
                "bird_id": sample["bird_id"],
                "binomial": sample["binomial"],
                "scientific_name": sample.get("scientific_name"),
                "common_name": sample.get("common_name"),
                "predicted": labels[ranking[0]]["binomial"],
                "top1": hit1,
                "top5": hit5,
                "observation_url": sample["observation_url"],
                "photo_url": sample.get("photo_url"),
                "license": sample["license"],
                "observer": sample.get("observer"),
                "observed_on": sample.get("observed_on"),
            }
        )
        print(
            f"{sample['binomial']:<40} -> {labels[ranking[0]]['binomial']:<40} "
            f"{'OK' if hit1 else 'X'}"
        )

    total = len(samples)
    report = {
        "model": "imageomics/bioclip-2 (ViT-L/14, MIT)",
        "mode": "zero-shot",
        "class_count": len(labels),
        "test": {
            "sample_count": total,
            "species_covered": len({s['binomial'] for s in samples}),
            "top1_accuracy": round(top1 / total, 6),
            "top5_accuracy": round(top5 / total, 6),
        },
        "method": {
            "source": "iNaturalist research-grade",
            "photo_license": "cc0,cc-by",
            "prompt_templates": [
                "a photo of a {name} bird",
                "a photo of {name}",
                "{name}",
            ],
            "similarity_scale": 20.0,
        },
        "caveats": [
            "Amostra pequena (1 foto por espécie disponível).",
            "Possível sobreposição com dados de treino do BioCLIP-2 (iNaturalist).",
        ],
        "samples": per_species,
    }
    EVALUATION_PATH.write_text(
        json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print("\n" + json.dumps(report["test"], ensure_ascii=False, indent=2))
    print(f"Avaliação guardada em: {EVALUATION_PATH}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
