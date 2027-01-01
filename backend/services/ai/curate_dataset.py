#!/usr/bin/env python3
"""
Curadoria do dataset para treino BioCLIP-2.

Mantém apenas as classes que têm pelo menos 1 imagem em train, val e test
(requisito do audit_dataset.py). Move as restantes para data/quarantine/
e reconstrói o manifest.csv a partir das entradas válidas existentes.
"""

import csv
import json
import shutil
from collections import defaultdict
from pathlib import Path

AI_DIR = Path(__file__).resolve().parent
DATA_DIR = AI_DIR / "data"
QUARANTINE_DIR = DATA_DIR / "quarantine"
SPLITS = ("train", "val", "test")


def main():
    # 1. Contar imagens por classe e split
    class_split_counts = defaultdict(lambda: defaultdict(int))
    for split in SPLITS:
        split_dir = DATA_DIR / split
        if not split_dir.is_dir():
            continue
        for class_dir in split_dir.iterdir():
            if class_dir.is_dir():
                n = len([f for f in class_dir.iterdir() if f.is_file()])
                class_split_counts[class_dir.name][split] = n

    # 2. Identificar classes prontas (imagens em todos os splits)
    ready = set()
    incomplete = set()
    for cls, counts in class_split_counts.items():
        if all(counts.get(s, 0) > 0 for s in SPLITS):
            ready.add(cls)
        else:
            incomplete.add(cls)

    print(f"Classes prontas (mantidas): {len(ready)}")
    print(f"Classes incompletas (quarentena): {len(incomplete)}")

    # 3. Mover classes incompletas para quarentena
    QUARANTINE_DIR.mkdir(parents=True, exist_ok=True)
    moved = 0
    for split in SPLITS:
        for cls in incomplete:
            src = DATA_DIR / split / cls
            if src.exists():
                dest = QUARANTINE_DIR / split / cls
                dest.parent.mkdir(parents=True, exist_ok=True)
                if dest.exists():
                    shutil.rmtree(dest)
                shutil.move(str(src), str(dest))
                moved += 1
    print(f"Diretórios movidos para quarentena: {moved}")

    # 4. Filtrar manifest.csv
    manifest_path = DATA_DIR / "manifest.csv"
    valid_rows = []
    if manifest_path.exists():
        with manifest_path.open("r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            fieldnames = reader.fieldnames
            for row in reader:
                path = row.get("path", "")
                parts = path.split("/")
                if len(parts) >= 3:
                    split, cls = parts[0], parts[1]
                    if cls in ready:
                        file_path = DATA_DIR / path
                        if file_path.is_file():
                            valid_rows.append(row)
        print(f"Manifest: {len(valid_rows)} entradas válidas de {len(valid_rows) + (len(reader.fieldnames or []))}")
    else:
        fieldnames = ["path", "scientific_name", "source_url", "creator", "license", "rights_verified"]

    with manifest_path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames or [
            "path", "scientific_name", "source_url", "creator", "license", "rights_verified",
        ])
        writer.writeheader()
        writer.writerows(valid_rows)

    # 5. Verificar que cada imagem em ready tem entrada no manifest
    manifest_paths = {row["path"] for row in valid_rows}
    missing = []
    for split in SPLITS:
        for cls in ready:
            class_dir = DATA_DIR / split / cls
            if class_dir.exists():
                for img in class_dir.iterdir():
                    if img.is_file():
                        rel = f"{split}/{cls}/{img.name}"
                        if rel not in manifest_paths:
                            missing.append(rel)

    if missing:
        print(f"\nAVISO: {len(missing)} imagens sem entrada no manifesto:")
        for m in missing[:20]:
            print(f"  {m}")
    else:
        print("\nTodas as imagens mantidas têm entrada no manifesto.")

    # 6. Resumo
    print(f"\n{'='*60}")
    print("RESUMO DA CURADORIA")
    print(f"{'='*60}")
    for split in SPLITS:
        total = sum(class_split_counts[cls].get(split, 0) for cls in ready)
        print(f"  {split}: {total} imagens em {len(ready)} classes")
    print(f"  Manifest final: {manifest_path}")


if __name__ == "__main__":
    main()
