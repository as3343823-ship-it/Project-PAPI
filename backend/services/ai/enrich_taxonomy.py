#!/usr/bin/env python3
"""Preenche `order_name` e `family_name` do catálogo com a GBIF Backbone Taxonomy.

Fonte confirmada: GBIF species/match (https://api.gbif.org/v1/species/match).
Só aceita correspondências `EXACT`/`FUZZY` cuja classe seja `Aves` e cujo
binómio devolvido coincida com o nome científico do catálogo. Não inventa
taxonomia: linhas sem correspondência fiável ficam como estão.

É um utilitário de operação local, como `import_catalog_media.py`. Requer a
chave `service_role` apenas no ambiente local (nunca no frontend):

    $env:SUPABASE_URL = "http://127.0.0.1:54321"
    $env:SUPABASE_SERVICE_ROLE_KEY = "..."   # de `supabase status -o env`
    backend/services/ai/.venv/Scripts/python.exe enrich_taxonomy.py            # só relatório
    backend/services/ai/.venv/Scripts/python.exe enrich_taxonomy.py --apply    # grava
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

import requests

BASE_DIR = Path(__file__).resolve().parent
OUT_PATH = BASE_DIR / "models" / "taxonomy_enrichment.json"
CATALOG_JSON = BASE_DIR.parent.parent.parent / "frontend" / "src" / "data" / "specialBirds.json"

SUPABASE_URL = os.environ.get("SUPABASE_URL", "http://127.0.0.1:54321").rstrip("/")
SERVICE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "")

GBIF_MATCH = "https://api.gbif.org/v1/species/match"
HEADERS = {"User-Agent": "OlondjilaAves/2.0 (educational; taxonomy enrichment)"}
SOURCE_NOTE = "Taxonomia: GBIF Backbone Taxonomy (consultado 2026-12-12)."


def supabase_headers(prefer: str | None = None) -> dict[str, str]:
    headers = {"apikey": SERVICE_KEY, "Authorization": f"Bearer {SERVICE_KEY}"}
    if prefer:
        headers["Prefer"] = prefer
    return headers


def fetch_birds() -> list[dict]:
    try:
        response = requests.get(
            f"{SUPABASE_URL}/rest/v1/birds",
            params={
                "select": "id,name,scientific_name,order_name,family_name,scientific_source",
                "is_active": "eq.true",
                "order": "name.asc",
            },
            headers=supabase_headers(),
            timeout=30,
        )
        response.raise_for_status()
        return response.json()
    except (requests.RequestException, ValueError):
        # Fallback offline: a mesma lista de 72 espécies que alimenta o catálogo
        # público (frontend/src/data/specialBirds.json, gerado do seed SQL).
        print("Aviso: Supabase indisponível; a usar specialBirds.json como lista de espécies.", file=sys.stderr)
        catalog = json.loads(CATALOG_JSON.read_text(encoding="utf-8"))
        return [
            {
                "id": bird["id"],
                "name": bird["name"],
                "scientific_name": bird["scientific"],
                "order_name": None,
                "family_name": None,
                "scientific_source": bird.get("scientificSource"),
            }
            for bird in catalog
        ]


def clean_scientific_name(value: str) -> str:
    """Reduz notações do catálogo a um binómio pesquisável.

    Exemplos:
      ``Telophorus viridis viridis``      -> ``Telophorus viridis``
      ``Lybius [leucocephalus] leucogaster`` -> ``Lybius leucogaster``
      ``Apus horus toulsoni/fuscobrunneus``  -> ``Apus horus toulsoni``
    """
    text = re.sub(r"[\[\]]", " ", value)  # os parênteses retos envolvem o epíteto específico
    text = text.split("/")[0]
    text = re.sub(r"\s+", " ", text).strip()
    parts = text.split(" ")
    if len(parts) > 2:
        parts = parts[:2]
    return " ".join(parts)


def gbif_match(scientific_name: str) -> dict | None:
    for attempt in range(3):
        try:
            response = requests.get(
                GBIF_MATCH,
                params={"name": clean_scientific_name(scientific_name), "kingdom": "Animalia"},
                headers=HEADERS,
                timeout=30,
            )
            if response.status_code == 200:
                return response.json()
        except requests.RequestException:
            pass
        time.sleep(1 + attempt)
    return None


def resolve(bird: dict, match: dict | None) -> dict:
    row = {
        "id": bird["id"],
        "name": bird["name"],
        "scientific_name": bird["scientific_name"],
        "match_name": clean_scientific_name(bird["scientific_name"]),
        "match_type": (match or {}).get("matchType"),
        "gbif_scientific": (match or {}).get("scientificName"),
        "gbif_status": (match or {}).get("status"),
        "gbif_class": (match or {}).get("class"),
        "gbif_order": (match or {}).get("order"),
        "gbif_family": (match or {}).get("family"),
        "accepted": False,
    }
    if not match:
        return row
    match_type = match.get("matchType")
    if match_type not in {"EXACT", "FUZZY"}:
        return row
    if (match.get("class") or "") != "Aves":
        return row
    gbif_binomial = (match.get("scientificName") or "").split(" (")[0].strip()
    gbif_parts = gbif_binomial.split(" ")[:2]
    wanted_parts = row["match_name"].split(" ")[:2]
    if [p.lower() for p in gbif_parts] != [p.lower() for p in wanted_parts]:
        return row
    if not match.get("order") or not match.get("family"):
        return row
    row["accepted"] = True
    row["order_name"] = match["order"]
    row["family_name"] = match["family"]
    return row


def build_update(rows: list[dict]) -> list[dict]:
    updates: list[dict] = []
    for row in rows:
        if not row["accepted"]:
            continue
        updates.append(
            {
                "id": row["id"],
                "order_name": row["order_name"],
                "family_name": row["family_name"],
            }
        )
    return updates


def apply_updates(updates: list[dict]) -> None:
    """Atualiza cada linha com PATCH individual (merge-duplicates exigiria a linha completa)."""
    if not updates:
        return
    headers = supabase_headers("return=minimal")
    for row in updates:
        response = requests.patch(
            f"{SUPABASE_URL}/rest/v1/birds",
            params={"id": f"eq.{row['id']}"},
            headers=headers,
            json={"order_name": row["order_name"], "family_name": row["family_name"]},
            timeout=30,
        )
        if response.status_code >= 300:
            raise SystemExit(
                f"Falha ao gravar {row['id']}: {response.status_code} {response.text[:300]}"
            )
    print(f"Atualizadas {len(updates)} linhas em public.birds.")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply", action="store_true", help="Grava order_name/family_name no Supabase local.")
    args = parser.parse_args()

    if args.apply and not SERVICE_KEY:
        print("ERRO: define SUPABASE_SERVICE_ROLE_KEY (local) para gravar.", file=sys.stderr)
        return 2

    birds = fetch_birds()
    results: list[dict] = []
    for index, bird in enumerate(birds, start=1):
        match = gbif_match(bird["scientific_name"])
        results.append(resolve(bird, match))
        status = "ok" if results[-1]["accepted"] else "sem correspondência fiável"
        print(f"[{index:2}/{len(birds)}] {bird['scientific_name']:34} {status}")
        time.sleep(0.2)

    payload = {
        "source": "GBIF Backbone Taxonomy",
        "endpoint": GBIF_MATCH,
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "species_total": len(birds),
        "accepted": sum(1 for r in results if r["accepted"]),
        "rows": results,
    }
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    updates = build_update(results)
    print(f"\nAceites: {len(updates)}/{len(birds)}  -> {OUT_PATH.relative_to(BASE_DIR.parent.parent)}")
    if args.apply:
        apply_updates(updates)
    else:
        print("Modo relatório (sem --apply): nada foi gravado.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
