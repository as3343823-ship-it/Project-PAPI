"""Validate image splits and source rights before model training."""

import csv
import hashlib
import json
from pathlib import Path

from PIL import Image


BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
SPLITS = ("train", "val", "test")
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}
MANIFEST_PATH = DATA_DIR / "manifest.csv"
MANIFEST_COLUMNS = {
    "path",
    "scientific_name",
    "source_url",
    "creator",
    "license",
    "rights_verified",
}


def _manifest_path(value: str) -> str | None:
    candidate = Path(value)
    if candidate.is_absolute():
        return None

    try:
        resolved = (DATA_DIR / candidate).resolve()
        return resolved.relative_to(DATA_DIR.resolve()).as_posix()
    except (OSError, ValueError):
        return None


def audit_dataset() -> dict[str, object]:
    """Return a machine-readable dataset audit; no image is modified."""
    errors: list[str] = []
    split_classes: dict[str, set[str]] = {}
    split_counts: dict[str, dict[str, int]] = {}
    image_paths: list[Path] = []
    image_hashes: dict[str, str] = {}
    duplicates: list[list[str]] = []
    invalid_images: list[str] = []
    species_by_class: dict[str, str] = {}

    for split in SPLITS:
        split_dir = DATA_DIR / split
        if not split_dir.is_dir():
            errors.append(f"Conjunto obrigatório ausente: data/{split}/")
            split_classes[split] = set()
            split_counts[split] = {}
            continue

        class_dirs = sorted(path for path in split_dir.iterdir() if path.is_dir())
        classes = {path.name for path in class_dirs}
        split_classes[split] = classes
        counts: dict[str, int] = {}

        if len(classes) < 2:
            errors.append(f"data/{split}/ precisa de pelo menos duas classes de espécies.")

        for class_dir in class_dirs:
            images = sorted(
                path
                for path in class_dir.rglob("*")
                if path.is_file() and path.suffix.lower() in IMAGE_EXTENSIONS
            )
            counts[class_dir.name] = len(images)
            if not images:
                errors.append(f"A classe {class_dir.name!r} não contém imagens em data/{split}/.")

            for path in images:
                image_paths.append(path)
                relative_path = path.relative_to(DATA_DIR).as_posix()
                try:
                    with Image.open(path) as image:
                        image.verify()
                except Exception as exc:  # Pillow raises different errors for damaged formats.
                    invalid_images.append(relative_path)
                    errors.append(f"Imagem inválida ou ilegível: {relative_path} ({type(exc).__name__}).")
                    continue

                digest = hashlib.sha256(path.read_bytes()).hexdigest()
                if digest in image_hashes:
                    duplicates.append([image_hashes[digest], relative_path])
                else:
                    image_hashes[digest] = relative_path

        split_counts[split] = counts

    expected_classes = split_classes.get("train", set())
    for split in ("val", "test"):
        if split_classes.get(split, set()) != expected_classes:
            errors.append(
                f"As classes de data/{split}/ devem corresponder exatamente às classes de data/train/."
            )

    if duplicates:
        errors.append("Foram encontrados ficheiros com conteúdo binário duplicado entre os conjuntos de dados.")

    manifest_entries: dict[str, dict[str, str]] = {}
    if not MANIFEST_PATH.is_file():
        errors.append("Falta data/manifest.csv com origem, licença e validação de direitos por imagem.")
    else:
        try:
            with MANIFEST_PATH.open("r", encoding="utf-8-sig", newline="") as stream:
                reader = csv.DictReader(stream)
                headers = set(reader.fieldnames or [])
                missing_columns = sorted(MANIFEST_COLUMNS - headers)
                if missing_columns:
                    errors.append(f"data/manifest.csv não contém as colunas: {', '.join(missing_columns)}.")
                else:
                    for row in reader:
                        raw_path = (row.get("path") or "").strip()
                        normalized_path = _manifest_path(raw_path)
                        if not normalized_path:
                            errors.append(f"Caminho inválido no manifesto: {raw_path!r}.")
                            continue
                        if normalized_path in manifest_entries:
                            errors.append(f"Caminho repetido no manifesto: {normalized_path}.")
                            continue
                        manifest_entries[normalized_path] = {
                            key: (row.get(key) or "").strip()
                            for key in MANIFEST_COLUMNS - {"path"}
                        }
        except (OSError, csv.Error, UnicodeError) as exc:
            errors.append(f"Não foi possível ler data/manifest.csv: {type(exc).__name__}.")

    actual_paths = {path.relative_to(DATA_DIR).as_posix() for path in image_paths}
    for relative_path in sorted(actual_paths):
        entry = manifest_entries.get(relative_path)
        if entry is None:
            errors.append(f"Imagem sem registo de proveniência no manifesto: {relative_path}.")
            continue
        for key in ("scientific_name", "source_url", "creator", "license"):
            if not entry.get(key):
                errors.append(f"Campo {key!r} vazio no manifesto para {relative_path}.")
        if entry.get("rights_verified", "").lower() not in {"yes", "true", "sim"}:
            errors.append(f"Os direitos de utilização ainda não foram confirmados para {relative_path}.")
        path_parts = relative_path.split("/")
        if len(path_parts) >= 3 and entry.get("scientific_name"):
            class_name = path_parts[1]
            scientific_name = entry["scientific_name"]
            previous_name = species_by_class.setdefault(class_name, scientific_name)
            if previous_name != scientific_name:
                errors.append(
                    f"A classe {class_name!r} está associada a mais de um nome científico no manifesto."
                )

    for extra_path in sorted(set(manifest_entries) - actual_paths):
        errors.append(f"O manifesto referencia uma imagem inexistente: {extra_path}.")

    return {
        "ready": not errors,
        "data_dir": str(DATA_DIR),
        "split_counts": split_counts,
        "species_by_class": species_by_class,
        "unique_file_hashes": len(image_hashes),
        "duplicate_files": duplicates,
        "invalid_images": invalid_images,
        "manifest": str(MANIFEST_PATH),
        "errors": errors,
    }


def main() -> int:
    report = audit_dataset()
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 0 if report["ready"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
