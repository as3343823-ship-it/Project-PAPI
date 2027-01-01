#!/usr/bin/env python3
"""Estrutura o perfil biológico a partir da `description` já existente.

Cada ficha do catálogo inclui secções com cabeçalhos portugueses
(``Identificação``, ``Hábitos``, ``Voz``, ``Dieta``, ``Reprodução``,
``Nome inglês``). Este utilitário copia o texto dessas secções para as colunas
estruturadas de `public.birds`, sem reescrever nem inventar conteúdo: a fonte
continua a ser a mesma da `description` (Mills 2018 / Lista das Aves de Angola),
já citada em `scientific_source`.

    backend/services/ai/.venv/Scripts/python.exe enrich_profiles.py            # relatório
    backend/services/ai/.venv/Scripts/python.exe enrich_profiles.py --apply    # grava
"""

from __future__ import annotations

import argparse
import os
import re
import sys
import unicodedata
from pathlib import Path

import requests

SUPABASE_URL = os.environ.get("SUPABASE_URL", "http://127.0.0.1:54321").rstrip("/")
SERVICE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "")

# cabeçalho normalizado -> (coluna, tipo)
SECTION_MAP: dict[str, tuple[str, str]] = {
    "identificacao": ("physical_traits", "text"),
    "habitos": ("behavior", "text"),
    "voz": ("vocalization", "text"),
    "dieta": ("diet", "text"),
    "reproducao": ("reproduction", "text"),
    "nome ingles": ("common_names", "array"),
}


def normalize_label(value: str) -> str:
    text = unicodedata.normalize("NFKD", value)
    text = "".join(ch for ch in text if not unicodedata.combining(ch))
    return re.sub(r"\s+", " ", text).strip().lower()


def supabase_headers(prefer: str | None = None) -> dict[str, str]:
    headers = {"apikey": SERVICE_KEY, "Authorization": f"Bearer {SERVICE_KEY}"}
    if prefer:
        headers["Prefer"] = prefer
    return headers


def fetch_birds() -> list[dict]:
    response = requests.get(
        f"{SUPABASE_URL}/rest/v1/birds",
        params={
            "select": "id,name,scientific_name,description,common_names",
            "is_active": "eq.true",
            "order": "name.asc",
        },
        headers=supabase_headers(),
        timeout=30,
    )
    response.raise_for_status()
    return response.json()


def parse_description(description: str | None) -> dict[str, str | list[str]]:
    sections: dict[str, list[str]] = {}
    for paragraph in re.split(r"\n\s*\n", description or ""):
        paragraph = paragraph.strip()
        if not paragraph:
            continue
        match = re.match(r"^([^:]{2,50}):\s*([\s\S]*)$", paragraph)
        if not match:
            continue
        label = normalize_label(match.group(1))
        mapping = SECTION_MAP.get(label)
        if not mapping:
            continue
        column, _kind = mapping
        sections.setdefault(column, []).append(re.sub(r"\s*\n\s*", " ", match.group(2)).strip())

    result: dict[str, str | list[str]] = {}
    for column, parts in sections.items():
        joined = " ".join(part for part in parts if part).strip()
        if not joined:
            continue
        if column == "common_names":
            # "Nome inglês: Finsch's Francolin." -> ["Finsch's Francolin"]
            name = joined.rstrip(".").strip()
            if name:
                result[column] = [name]
        else:
            result[column] = joined
    return result


def apply_updates(rows: list[dict]) -> None:
    headers = supabase_headers("return=minimal")
    for row in rows:
        response = requests.patch(
            f"{SUPABASE_URL}/rest/v1/birds",
            params={"id": f"eq.{row['id']}"},
            headers=headers,
            json={k: v for k, v in row.items() if k != "id"},
            timeout=30,
        )
        if response.status_code >= 300:
            raise SystemExit(
                f"Falha ao gravar {row['id']}: {response.status_code} {response.text[:300]}"
            )
    print(f"Atualizadas {len(rows)} fichas em public.birds.")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply", action="store_true", help="Grava as colunas estruturadas.")
    args = parser.parse_args()

    if args.apply and not SERVICE_KEY:
        print("ERRO: define SUPABASE_SERVICE_ROLE_KEY (local) para gravar.", file=sys.stderr)
        return 2

    birds = fetch_birds()
    updates: list[dict] = []
    counts = {column: 0 for column, _ in SECTION_MAP.values()}
    for bird in birds:
        parsed = parse_description(bird.get("description"))
        if not parsed:
            continue
        updates.append({"id": bird["id"], **parsed})
        for column in parsed:
            counts[column] = counts.get(column, 0) + 1

    print("Cobertura por coluna:")
    for column, count in counts.items():
        print(f"  {column:18} {count}/{len(birds)}")
    print(f"Fichas com dados estruturados: {len(updates)}/{len(birds)}")

    if args.apply:
        apply_updates(updates)
    else:
        print("Modo relatório (sem --apply): nada foi gravado.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
