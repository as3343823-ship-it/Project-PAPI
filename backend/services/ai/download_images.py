#!/usr/bin/env python3
"""
Baixa imagens CC0 / CC BY do Wikimedia Commons para as 72 espécies de aves de Angola.
Usa thumb.wikimedia.org para download (evita 403 do upload.wikimedia.org).
Filtra apenas licenças CC0 e CC BY (exclui CC BY-SA).
Estrutura de saída:
  backend/services/ai/data/train/<classe>/<ficheiro>.jpg
  backend/services/ai/data/val/<classe>/<ficheiro>.jpg
  backend/services/ai/data/test/<classe>/<ficheiro>.jpg
  backend/services/ai/data/manifest.csv
"""

import csv
import hashlib
import json
import random
import re
import time
from pathlib import Path

import requests

# --- Configuração -----------------------------------------------------------

AI_DIR = Path(__file__).resolve().parent
DATA_DIR = AI_DIR / "data"
SPLITS = {"train": 0.7, "val": 0.15, "test": 0.15}
IMAGES_PER_SPECIES = 5
USER_AGENT = "OlondjilaAves/1.0 (educational; contact: admin@example.com)"
STATE_PATH = DATA_DIR / "download_state.json"

# Apenas CC0 e CC BY (não CC BY-SA, não CC BY-NC, etc.)
LICENSE_ALLOWED = {
    "CC0 1.0",
    "CC0",
    "CC BY 4.0",
    "CC BY 3.0",
    "CC BY 2.5",
    "CC BY 2.0",
    "CC BY 1.0",
    "Creative Commons Attribution 4.0 International",
    "Creative Commons Attribution 3.0 Unported",
    "Creative Commons Attribution 2.5 Generic",
    "Creative Commons Attribution 2.0 Generic",
    "Creative Commons Attribution 1.0 Generic",
}

SPECIES = [
    ("Andorinha-das-barreiras de Brazza", "Phedina brazzae"),
    ("Andorinha-preta-e-ruiva", "Hirundo nigrorufa"),
    ("Andorinha-rupestre-de-cara-vermelha", "Petrochelidon rufigula"),
    ("Andorinhão da Loanda", "Apus horus toulsoni/fuscobrunneus"),
    ("Andorinhão de Bioko", "Apus barbatus sladeniae"),
    ("Asa-verde-de-colar-branco", "Nesocharis ansorgei"),
    ("Atacador-preto da Gabela", "Prionops gabela"),
    ("Barbaças de Anchieta", "Stactolaema anchietae"),
    ("Barbaças-de-barriga-branca", "Lybius [leucocephalus] leucogaster"),
    ("Barbaças-de-garganta-pálida", "Gymnobucco calvus vernayi"),
    ("Batis da Margaret", "Batis margaritae"),
    ("Batis de Angola", "Batis minulla"),
    ("Beija-flor de Bannerman", "Cyanomitra bannermani"),
    ("Beija-flor de Bocage", "Nectarinia bocagii"),
    ("Beija-flor de Oustalet", "Cinnyris oustaleti"),
    ("Beija-flor-da-montanha", "Cinnyris ludovicensis"),
    ("Bico-de-lacre de Angola", "Coccopygia [melanotis] bocagei"),
    ("Bico-longo de Angola", "Macrosphenus pulitzeri"),
    ("Bulbul-picanço", "Neolestes torquatus"),
    ("Camaroptera de Angola", "Camaroptera brevicaudata harterti"),
    ("Canário de Benguela", "Crithagra [gularis] benguellensis"),
    ("Canário-de-faces-pretas", "Crithagra capistrata"),
    ("Cardeal-tecelão de Angola", "Euplectes aureus"),
    ("Chasco-das-furnas", "Cossypha ansorgei"),
    ("Chasco-formigueiro do Congo", "Myrmecocichla tholloni"),
    ("Cinzentinho de Angola", "Estrilda thomensis"),
    ("Cossifa-de-cabeça-branca", "Cossypha heinrichi"),
    ("Cotovia de Angola", "Mirafra angolensis"),
    ("Cotovia-de-bico-comprido do Namibe", "Certhilauda subcoronata benguelensis"),
    ("Cucal do Gabão", "Centropus anselli"),
    ("Eremomela de Salvadori", "Eremomela icteropygialis salvadorii"),
    ("Eremomela-de-colar", "Eremomela atricollis"),
    ("Estorninho de Benguela", "Lamprotornis mevesii benguelensis"),
    ("Estorninho-d'asa-branca", "Neocichla gutturalis"),
    ("Estorninho-de-cauda-acuminada", "Lamprotornis acuticaudus"),
    ("Felosa de Laura", "Phylloscopus laura"),
    ("Francolim de Finsch", "Scleroptila finschi"),
    ("Francolim-da-montanha", "Pternistis swierstrai"),
    ("Francolim-de-estrias-cinzentas", "Pternistis griseostriatus"),
    ("Fuinha de Angola", "Cisticola erythrops lepe"),
    ("Fuinha do Huambo", "Cisticola bailunduensis"),
    ("Fuinha-de-cauda-preta", "Cisticola melanurus"),
    ("Fuinha-fervilhante", "Cisticola anonymus bulliens"),
    ("Hiliota-da-floresta", "Hyliota [australis] slatini"),
    ("Noitibó de Angola", "Caprimulgus ruwenzorii koesteri"),
    ("Olho-de-carúncula de Angola", "Platysteira albifrons"),
    ("Papa-moscas de Angola", "Melaenornis brunneus"),
    ("Peito-de-fogo de Ansorge", "Lagonosticta [rhodopareia] ansorgei"),
    ("Peito-de-fogo de Lândana", "Lagonosticta rubricata landanae"),
    ("Picanço de Braun", "Laniarius brauni"),
    ("Picanço de Monteiro", "Malaconotus monteiri"),
    ("Picanço de Perrin", "Telophorus viridis viridis"),
    ("Picanço do Amboim", "Laniarius amboimensis"),
    ("Pintadinho-cinza", "Euschistospiza cinereovinacea"),
    ("Pisco da Gabela", "Sheppardia gabela"),
    ("Pisco de Bocage", "Sheppardia [bocagei] bocagei"),
    ("Pita-africana", "Pitta [angolensis] angolensis"),
    ("Rabo-de-junco de Angola", "Colius castanotus"),
    ("Rouxinol-do-mato-de-sobrancelha", "Erythropygia leucosticta"),
    ("Sentinela de Fülleborn", "Macronyx fuelleborni"),
    ("Sentinela de Grimwood", "Macronyx grimwoodi"),
    ("Tecelão de Bocage", "Ploceus temporalis"),
    ("Tecelão do Loango", "Ploceus subpersonatus"),
    ("Tecelão-d'asas-riscadas", "Ploceus angolensis"),
    ("Tecelão-de-mento-preto", "Ploceus nigrimentus"),
    ("Tecelão-pardal-de-dorso-ruivo", "Plocepasser rufoscapulatus"),
    ("Tordo-das-palmeiras-de-cauda-vermelha", "Cichladusa ruficauda"),
    ("Turaco de Angola", "Tauraco erythrolophus"),
    ("Tuta de Angola", "Phyllastrephus fulviventris"),
    ("Tuta de Falkenstein", "Chlorocichla falkensteini"),
    ("Tuta-de-cabeça-verde", "Phyllastrephus [albigularis] viridiceps"),
    ("Tuta-picanço-garganta-amarela", "Nicator vireo"),
]


def slugify(name: str) -> str:
    s = name.lower()
    s = re.sub(r"[^a-z0-9]+", "-", s)
    s = re.sub(r"-+", "-", s).strip("-")
    return s[:60]


def normalize_license(raw: str | None) -> str | None:
    if not raw:
        return None
    r = raw.strip()
    for allowed in LICENSE_ALLOWED:
        if r.lower() == allowed.lower():
            return allowed
    if r.upper().startswith("CC BY") and "SA" not in r.upper() and "NC" not in r.upper() and "ND" not in r.upper():
        return r
    if r.upper().startswith("CC0"):
        return "CC0 1.0"
    return None


def clean_url(url: str) -> str:
    """Remove parâmetros de tracking do URL."""
    if "?" in url:
        url = url.split("?")[0]
    return url


def fetch_commons_images(scientific_name: str, limit: int = 30) -> list[dict]:
    url = "https://commons.wikimedia.org/w/api.php"
    params = {
        "action": "query",
        "generator": "search",
        "gsrsearch": f'filetype:bitmap "{scientific_name}"',
        "gsrnamespace": "6",
        "gsrlimit": str(limit),
        "prop": "imageinfo",
        "iiprop": "url|size|extmetadata",
        "iiurlwidth": "800",
        "format": "json",
        "origin": "*",
    }
    headers = {"User-Agent": USER_AGENT}
    try:
        resp = requests.get(url, params=params, headers=headers, timeout=30)
        if resp.status_code != 200:
            print(f"  [API erro {resp.status_code}] {scientific_name}")
            return []
        data = resp.json()
    except Exception as exc:
        print(f"  [API exceção] {scientific_name}: {exc}")
        return []

    pages = data.get("query", {}).get("pages", {})
    results = []
    for page in pages.values():
        title = page.get("title", "")
        for ii in page.get("imageinfo", []):
            ext = ii.get("extmetadata", {})
            license_raw = ext.get("LicenseShortName", {}).get("value", "")
            license_norm = normalize_license(license_raw)
            if not license_norm:
                continue
            creator = ext.get("Artist", {}).get("value", "")
            creator = re.sub(r"<[^>]+>", "", creator).strip()
            source_url = clean_url(ii.get("descriptionurl", ""))
            # Usar thumburl se disponível, senão url
            image_url = clean_url(ii.get("thumburl") or ii.get("url", ""))
            width = ii.get("width", 0)
            height = ii.get("height", 0)
            if width < 300 or height < 300:
                continue
            results.append({
                "title": title,
                "url": image_url,
                "source_url": source_url,
                "creator": creator or "Desconhecido",
                "license": license_norm,
                "width": width,
                "height": height,
            })
    return results


def download_image(url: str, dest: Path) -> bool:
    headers = {"User-Agent": USER_AGENT}
    try:
        resp = requests.get(url, headers=headers, timeout=60)
        if resp.status_code != 200:
            return False
        dest.write_bytes(resp.content)
        try:
            from PIL import Image
            with Image.open(dest) as im:
                im.verify()
        except Exception:
            dest.unlink(missing_ok=True)
            return False
        return True
    except Exception:
        return False


def load_state() -> dict:
    if STATE_PATH.exists():
        try:
            return json.loads(STATE_PATH.read_text(encoding="utf-8"))
        except Exception:
            return {}
    return {}


def save_state(state: dict) -> None:
    STATE_PATH.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")


def main():
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    state = load_state()
    completed = set(state.get("completed_species", []))
    manifest_rows = state.get("manifest_rows", [])
    total_downloaded = state.get("total_downloaded", 0)
    total_species_ok = state.get("total_species_ok", 0)

    for idx, (common_name, scientific_name) in enumerate(SPECIES, 1):
        if scientific_name in completed:
            print(f"\n[{idx}/{len(SPECIES)}] {common_name} — {scientific_name} (já processado, a pular)")
            continue

        base = scientific_name.split("[")[0].strip().split("/")[0].strip()
        class_dir_name = slugify(base)
        print(f"\n[{idx}/{len(SPECIES)}] {common_name} — {scientific_name}")
        print(f"  Classe: {class_dir_name}")

        images = fetch_commons_images(scientific_name, limit=30)
        print(f"  Imagens CC0/CC BY encontradas: {len(images)}")

        if not images:
            print(f"  AVISO: nenhuma imagem utilizável para {scientific_name}")
            completed.add(scientific_name)
            state["completed_species"] = sorted(completed)
            save_state(state)
            continue

        random.seed(42)
        random.shuffle(images)
        selected = images[:IMAGES_PER_SPECIES]

        n_train = max(1, int(len(selected) * SPLITS["train"]))
        n_val = max(1, int(len(selected) * SPLITS["val"]))
        n_test = len(selected) - n_train - n_val
        if n_test < 1 and len(selected) >= 3:
            n_test = 1
            n_val = len(selected) - n_train - n_test

        split_assignments = ["train"] * n_train + ["val"] * n_val + ["test"] * n_test
        random.shuffle(split_assignments)

        species_downloaded = 0
        for img, split in zip(selected, split_assignments):
            ext = Path(img["url"]).suffix.lower()
            if ext not in (".jpg", ".jpeg", ".png", ".webp"):
                ext = ".jpg"
            file_hash = hashlib.sha256((img["url"] + scientific_name).encode()).hexdigest()[:12]
            filename = f"{class_dir_name}_{file_hash}{ext}"
            split_dir = DATA_DIR / split / class_dir_name
            split_dir.mkdir(parents=True, exist_ok=True)
            dest = split_dir / filename

            if download_image(img["url"], dest):
                manifest_rows.append({
                    "path": f"{split}/{class_dir_name}/{filename}",
                    "scientific_name": scientific_name,
                    "source_url": img["source_url"],
                    "creator": img["creator"],
                    "license": img["license"],
                    "rights_verified": "yes",
                })
                species_downloaded += 1
                total_downloaded += 1
            else:
                print(f"  Falha ao baixar: {img['title']}")
            time.sleep(0.2)

        if species_downloaded > 0:
            total_species_ok += 1
            print(f"  Baixadas: {species_downloaded} imagens")

        completed.add(scientific_name)
        state["completed_species"] = sorted(completed)
        state["manifest_rows"] = manifest_rows
        state["total_downloaded"] = total_downloaded
        state["total_species_ok"] = total_species_ok
        save_state(state)

        time.sleep(0.5)

    # Escreve manifest.csv final
    manifest_path = DATA_DIR / "manifest.csv"
    with manifest_path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(
            f,
            fieldnames=["path", "scientific_name", "source_url", "creator", "license", "rights_verified"],
        )
        writer.writeheader()
        writer.writerows(manifest_rows)

    print(f"\n{'='*60}")
    print("RESUMO")
    print(f"{'='*60}")
    print(f"Espécies com imagens: {total_species_ok}/{len(SPECIES)}")
    print(f"Total imagens baixadas: {total_downloaded}")
    print(f"Manifesto: {manifest_path}")
    print(f"Estado guardado em: {STATE_PATH}")
    print("\nPróximo passo: executar o treino com BioCLIP-2")


if __name__ == "__main__":
    main()
