#!/usr/bin/env python3
"""Importa para o catálogo as fotografias CC0/CC BY obtidas no iNaturalist.

Lê a avaliação zero-shot (models/evaluation.json), que regista a observação de
origem de cada fotografia, e:
  1. envia o ficheiro para o bucket público `bird-images`;
  2. cria/atualiza a linha em `public.bird_media` com proveniência e licença;
  3. atualiza os campos de imagem principal em `public.birds`.

Este é um utilitário de operação local. NÃO é executado pela app e NÃO deve ser
incluído no frontend. Requer a chave `service_role` apenas no ambiente local:

    $env:SUPABASE_URL = "http://127.0.0.1:54321"
    $env:SUPABASE_SERVICE_ROLE_KEY = "..."   # de `supabase status`
    backend/services/ai/.venv/Scripts/python.exe import_catalog_media.py
"""

import json
import mimetypes
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

import requests

BASE_DIR = Path(__file__).resolve().parent
EVAL_PATH = BASE_DIR / "models" / "evaluation.json"

SUPABASE_URL = os.environ.get("SUPABASE_URL", "http://127.0.0.1:54321").rstrip("/")
SERVICE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "")

BUCKET = "bird-images"
INAT_OBS = "https://api.inaturalist.org/v1/observations"
HEADERS = {"User-Agent": "OlondjilaAves/2.0 (educational; contact: admin@example.com)"}

LICENSE_LABEL = {
    "cc0": "CC0 1.0",
    "cc-by": "CC BY",
}


def supabase_headers(prefer: str | None = None) -> dict[str, str]:
    headers = {
        "apikey": SERVICE_KEY,
        "Authorization": f"Bearer {SERVICE_KEY}",
    }
    if prefer:
        headers["Prefer"] = prefer
    return headers


def observer_for(observation_url: str) -> str:
    try:
        observation_id = observation_url.rstrip("/").rsplit("/", 1)[-1]
        response = requests.get(
            f"{INAT_OBS}/{observation_id}", headers=HEADERS, timeout=30
        )
        if response.status_code == 200:
            results = response.json().get("results", [])
            if results:
                login = (results[0].get("user") or {}).get("login")
                if login:
                    return login
    except requests.RequestException:
        pass
    return "iNaturalist contributor"


def upload_image(path: Path, bird_id: str) -> tuple[str, str]:
    storage_path = f"catalog/{bird_id}/primary{path.suffix or '.jpg'}"
    mime = mimetypes.guess_type(path.name)[0] or "image/jpeg"
    response = requests.post(
        f"{SUPABASE_URL}/storage/v1/object/{BUCKET}/{storage_path}",
        headers={
            "Authorization": f"Bearer {SERVICE_KEY}",
            "Content-Type": mime,
            "x-upsert": "true",
        },
        data=path.read_bytes(),
        timeout=120,
    )
    if response.status_code not in (200, 201):
        raise RuntimeError(f"Upload falhou ({response.status_code}): {response.text[:200]}")
    public_url = f"{SUPABASE_URL}/storage/v1/object/public/{BUCKET}/{storage_path}"
    return public_url, storage_path


def main() -> int:
    if not SERVICE_KEY:
        print("Falta SUPABASE_SERVICE_ROLE_KEY no ambiente.", file=sys.stderr)
        return 2
    if not EVAL_PATH.is_file():
        print("Falta models/evaluation.json (corre evaluate_zeroshot.py).", file=sys.stderr)
        return 2

    report = json.loads(EVAL_PATH.read_text(encoding="utf-8"))
    samples = report.get("samples", [])
    if not samples:
        print("A avaliação não contém amostras.", file=sys.stderr)
        return 2

    imported = 0
    skipped = 0
    for sample in samples:
        bird_id = sample.get("bird_id")
        observation_url = sample.get("observation_url")
        license_code = sample.get("license", "")
        image_path = BASE_DIR / "data" / "eval_zero_shot" / f"{bird_id}.jpg"
        if not bird_id or not observation_url or not image_path.is_file():
            skipped += 1
            continue

        license_label = LICENSE_LABEL.get(license_code, license_code or "CC BY")
        credit = f"{observer_for(observation_url)} (iNaturalist)"
        common = sample.get("common_name") or sample.get("binomial")

        try:
            public_url, storage_path = upload_image(image_path, bird_id)
        except RuntimeError as exc:
            print(f"  {sample.get('binomial')}: {exc}")
            skipped += 1
            continue

        # Garante um único registo primário por espécie.
        requests.patch(
            f"{SUPABASE_URL}/rest/v1/bird_media",
            params={"bird_id": f"eq.{bird_id}", "kind": "eq.image", "is_primary": "eq.true"},
            headers=supabase_headers(),
            json={"is_primary": False},
            timeout=30,
        )
        media_payload = {
            "bird_id": bird_id,
            "kind": "image",
            "url": public_url,
            "storage_path": storage_path,
            "title": f"{common} — fotografia",
            "description": "Fotografia de observação em vida (iNaturalist, research grade).",
            "credit": credit[:300],
            "license": license_label,
            "source_url": observation_url,
            "mime_type": mimetypes.guess_type(storage_path)[0] or "image/jpeg",
            "is_primary": True,
            "sort_order": 0,
        }
        media_response = requests.post(
            f"{SUPABASE_URL}/rest/v1/bird_media",
            params={"on_conflict": "bird_id,url"},
            headers={**supabase_headers("resolution=merge-duplicates"), "Content-Type": "application/json"},
            json=media_payload,
            timeout=30,
        )
        if media_response.status_code not in (200, 201, 204):
            print(f"  {sample.get('binomial')}: bird_media falhou ({media_response.status_code})")
            skipped += 1
            continue

        birds_response = requests.patch(
            f"{SUPABASE_URL}/rest/v1/birds",
            params={"id": f"eq.{bird_id}"},
            headers={**supabase_headers(), "Content-Type": "application/json"},
            json={
                "image_url": public_url,
                "image_credit": credit[:300],
                "image_license": license_label,
                "image_source_url": observation_url,
                "verified_at": datetime.now(timezone.utc).isoformat(),
            },
            timeout=30,
        )
        if birds_response.status_code not in (200, 204):
            print(f"  {sample.get('binomial')}: birds falhou ({birds_response.status_code})")
            skipped += 1
            continue

        imported += 1
        print(f"  {sample.get('binomial'):<40} OK  {license_label}  {credit}")

    print(f"\nImportadas: {imported} | Ignoradas: {skipped}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
