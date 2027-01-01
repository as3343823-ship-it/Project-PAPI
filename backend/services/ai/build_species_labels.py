#!/usr/bin/env python3
"""Gera o conjunto de rótulos do classificador zero-shot a partir do catálogo Supabase.

Uso:
    backend/services/ai/.venv/Scripts/python.exe build_species_labels.py

Produz:
    data/species_labels.json

O classificador usa os nomes científicos (binómios) como texto de referência para o
BioCLIP-2. Este ficheiro tem de ser regenerado sempre que o catálogo mudar.
"""

import json
import os
import re
from pathlib import Path

import requests

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
OUTPUT_PATH = DATA_DIR / "species_labels.json"

SUPABASE_URL = os.environ.get(
    "SUPABASE_URL", "http://127.0.0.1:54321"
).rstrip("/")
SUPABASE_KEY = os.environ.get("SUPABASE_PUBLISHABLE_KEY") or os.environ.get(
    "SUPABASE_ANON_KEY"
)


def binomial(scientific_name: str) -> str:
    """Extrai um binómio limpo de um nome com subespécies, colchetes ou barras.

    Exemplos:
        "Lybius [leucocephalus] leucogaster" -> "Lybius leucocephalus"
        "Apus horus toulsoni/fuscobrunneus"  -> "Apus horus"
        "Tauraco erythrolophus"              -> "Tauraco erythrolophus"
    """
    name = scientific_name.strip()
    bracket = re.match(r"^(\S+)\s+\[([^\]]+)\]", name)
    if bracket:
        return f"{bracket.group(1)} {bracket.group(2).split()[0]}"
    tokens = name.replace("/", " ").split()
    return " ".join(tokens[:2]) if len(tokens) >= 2 else name


def main() -> int:
    headers = {"Accept": "application/json"}
    if SUPABASE_KEY:
        headers["apikey"] = SUPABASE_KEY
    response = requests.get(
        f"{SUPABASE_URL}/rest/v1/birds",
        params={
            "select": "id,name,scientific_name,is_active",
            "is_active": "eq.true",
            "order": "name.asc",
            "limit": "500",
        },
        headers=headers,
        timeout=30,
    )
    response.raise_for_status()
    birds = response.json()

    labels = []
    seen: dict[str, str] = {}
    for bird in birds:
        scientific = (bird.get("scientific_name") or "").strip()
        if not scientific:
            continue
        bn = binomial(scientific)
        # Colisão de binómios: usa o nome completo sem colchetes/barras para desambiguar.
        if bn in seen:
            bn = re.sub(r"[\[\]/]", " ", scientific)
            bn = " ".join(bn.split())
        seen[bn] = scientific
        labels.append(
            {
                "bird_id": bird.get("id"),
                "common_name": bird.get("name"),
                "scientific_name": scientific,
                "binomial": bn,
                "prompt": f"a photo of a {bn} bird",
            }
        )

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    payload = {
        "source": "supabase:birds",
        "supabase_url": SUPABASE_URL,
        "count": len(labels),
        "labels": labels,
    }
    OUTPUT_PATH.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"Rótulos gerados: {len(labels)} -> {OUTPUT_PATH}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
