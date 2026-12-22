#!/usr/bin/env python3
"""Importa gravações de áudio (canto/chamamento) para o catálogo de aves.

Lê um ficheiro JSON de entrada com metadados de áudio e:
  1. envia o ficheiro de áudio para o bucket público `bird-sounds`;
  2. cria/atualiza a linha em `public.bird_media` com kind='audio', proveniência e licença;

Este é um utilitário de operação local. Requer a chave `service_role` apenas no
ambiente local:

    $env:SUPABASE_URL = "http://127.0.0.1:54321"
    $env:SUPABASE_SERVICE_ROLE_KEY = "..."   # de `supabase status`
    backend/services/ai/.venv/Scripts/python.exe import_audio.py audio_input.json

Formato do ficheiro JSON de entrada:

    [
      {
        "bird_id": "<uuid-da-especie>",
        "title": "Canto - macho adulto",
        "description": "Gravação de campo do canto da espécie.",
        "credit": "Nome do gravador (fonte)",
        "license": "CC0 1.0" | "CC BY 4.0" | ...,
        "source_url": "https://...página original...",
        "file_path": "/caminho/para/ficheiro.mp3",
        "mime_type": "audio/mpeg",
        "is_primary": true
      },
      ...
    ]

Licenças recomendadas (prioridade): CC0 1.0, CC BY 4.0.
Outras licenças (NC/SA/ND) exigem decisão individual — não as inclua sem
autorização.
"""

import json
import mimetypes
import os
import sys
from pathlib import Path

import requests

BASE_DIR = Path(__file__).resolve().parent
SUPABASE_URL = os.environ.get("SUPABASE_URL", "http://127.0.0.1:54321").rstrip("/")
SERVICE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "")

BUCKET = "bird-audio"

# Licenças permitidas por omissão (missão: priorizar CC0/CC BY)
LICENSE_LABEL = {
    "cc0": "CC0 1.0",
    "cc-by": "CC BY",
    "cc-by-4.0": "CC BY 4.0",
}


def supabase_headers(prefer: str | None = None) -> dict[str, str]:
    headers = {
        "apikey": SERVICE_KEY,
        "Authorization": f"Bearer {SERVICE_KEY}",
    }
    if prefer:
        headers["Prefer"] = prefer
    return headers


def upload_audio(path: Path, bird_id: str) -> tuple[str, str]:
    storage_path = f"catalog/{bird_id}/{path.stem}{path.suffix or '.mp3'}"
    mime = mimetypes.guess_type(path.name)[0] or "audio/mpeg"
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

    if len(sys.argv) < 2:
        print("Uso: import_audio.py <ficheiro_json>", file=sys.stderr)
        return 2

    input_path = Path(sys.argv[1])
    if not input_path.is_file():
        print(f"Ficheiro não encontrado: {input_path}", file=sys.stderr)
        return 2

    items = json.loads(input_path.read_text(encoding="utf-8"))
    if not isinstance(items, list):
        print("O ficheiro JSON deve conter uma lista de itens de áudio.", file=sys.stderr)
        return 2

    imported = 0
    skipped = 0

    for item in items:
        bird_id = item.get("bird_id")
        file_path = Path(item.get("file_path", ""))
        license_code = (item.get("license") or "").strip().lower()

        if not bird_id or not file_path.is_file():
            print(f"  {item.get('bird_id', '?')}: faltam bird_id ou ficheiro de áudio")
            skipped += 1
            continue

        license_label = LICENSE_LABEL.get(license_code)
        if not license_label:
            print(f"  {bird_id}: licença não permitida por omissão ({item.get('license')}). Ignorado.")
            skipped += 1
            continue

        try:
            public_url, storage_path = upload_audio(file_path, bird_id)
        except RuntimeError as exc:
            print(f"  {bird_id}: upload falhou ({exc})")
            skipped += 1
            continue

        # Garante um único registo primário de áudio por espécie.
        if item.get("is_primary"):
            requests.patch(
                f"{SUPABASE_URL}/rest/v1/bird_media",
                params={"bird_id": f"eq.{bird_id}", "kind": "eq.audio", "is_primary": "eq.true"},
                headers=supabase_headers(),
                json={"is_primary": False},
                timeout=30,
            )

        media_payload = {
            "bird_id": bird_id,
            "kind": "audio",
            "url": public_url,
            "storage_path": storage_path,
            "title": item.get("title") or f"Áudio — {bird_id}",
            "description": item.get("description") or "Gravação de canto/chamamento da espécie.",
            "credit": item.get("credit") or "Desconhecido",
            "license": license_label,
            "source_url": item.get("source_url") or "",
            "mime_type": item.get("mime_type") or mime,
            "is_primary": bool(item.get("is_primary", False)),
            "sort_order": int(item.get("sort_order", 0)),
        }

        media_response = requests.post(
            f"{SUPABASE_URL}/rest/v1/bird_media",
            params={"on_conflict": "bird_id,url"},
            headers={**supabase_headers("resolution=merge-duplicates"), "Content-Type": "application/json"},
            json=media_payload,
            timeout=30,
        )
        if media_response.status_code not in (200, 201, 204):
            print(f"  {bird_id}: bird_media falhou ({media_response.status_code})")
            skipped += 1
            continue

        imported += 1
        print(f"  {bird_id:<40} OK  {license_label}  {item.get('credit','')[:40]}")

    print(f"\nImportados: {imported} | Ignorados: {skipped}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
