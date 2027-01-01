from typing import Any
from uuid import UUID

from fastapi import APIRouter, HTTPException, Query, status

from backend.services.supabase import request_json


router = APIRouter(prefix="/api/birds", tags=["birds"])

_BIRD_FIELDS = (
    "id,name,scientific_name,description,habitat,distribution,conservation_status,"
    "rarity,rarity_id,endemic,is_active,image_url,image_credit,image_license,"
    "image_source_url,scientific_source,verified_at,created_at,updated_at,"
    "order_name,family_name,common_names,diet,behavior,physical_traits,"
    "reproduction,vocalization,sexual_dimorphism,curiosities,rarities(name)"
)

_DETAIL_FIELDS = (
    _BIRD_FIELDS
    + ",bird_media(id,kind,url,storage_path,title,description,credit,license,"
    "source_url,mime_type,is_primary,sort_order,created_at,updated_at)"
)


def normalize_bird(record: dict[str, Any]) -> dict[str, Any]:
    rarity_relation = record.get("rarities")
    rarity_name = rarity_relation.get("name") if isinstance(rarity_relation, dict) else None
    media = record.get("bird_media")
    return {
        "id": record.get("id"),
        "name": record.get("name"),
        "common_name": record.get("name"),
        "scientific_name": record.get("scientific_name"),
        "description": record.get("description"),
        "habitat": record.get("habitat"),
        "distribution": record.get("distribution"),
        "rarity": rarity_name,
        "legacy_rarity_label": record.get("rarity"),
        "conservation_status": record.get("conservation_status"),
        "endemic": record.get("endemic"),
        "is_active": record.get("is_active"),
        "image_url": record.get("image_url"),
        "image_credit": record.get("image_credit"),
        "image_license": record.get("image_license"),
        "image_source_url": record.get("image_source_url"),
        "scientific_source": record.get("scientific_source"),
        "verified_at": record.get("verified_at"),
        "created_at": record.get("created_at"),
        "updated_at": record.get("updated_at"),
        "order_name": record.get("order_name"),
        "family_name": record.get("family_name"),
        "common_names": record.get("common_names") or [],
        "diet": record.get("diet"),
        "behavior": record.get("behavior"),
        "physical_traits": record.get("physical_traits"),
        "reproduction": record.get("reproduction"),
        "vocalization": record.get("vocalization"),
        "sexual_dimorphism": record.get("sexual_dimorphism"),
        "curiosities": record.get("curiosities"),
        "media": media if isinstance(media, list) else [],
    }


def search_filter(value: str) -> str:
    escaped = (
        value.strip()
        .replace("\\", "\\\\")
        .replace('"', '\\"')
        .replace(",", "\\,")
        .replace("(", "\\(")
        .replace(")", "\\)")
        .replace("*", "\\*")
    )
    return f'(name.ilike."*{escaped}*",scientific_name.ilike."*{escaped}*")'


def _postgrest_literal(value: str) -> str:
    escaped = value.strip().replace("\\", "\\\\").replace('"', '\\"')
    return f'"{escaped}"'


def _total_count(content_range: str | None) -> int | None:
    if not content_range or "/" not in content_range:
        return None
    total = content_range.rsplit("/", 1)[-1]
    try:
        return int(total)
    except ValueError:
        return None


@router.get("/")
async def list_birds(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    q: str | None = Query(default=None, min_length=1, max_length=100),
    habitat: str | None = Query(default=None, min_length=1, max_length=100),
    rarity: str | None = Query(default=None, min_length=1, max_length=60),
    conservation_status: str | None = Query(default=None, min_length=1, max_length=60),
    endemic: bool | None = None,
) -> dict[str, Any]:
    offset = (page - 1) * page_size
    params = {
        "select": _BIRD_FIELDS,
        "order": "name.asc",
        "limit": str(page_size),
        "offset": str(offset),
        "is_active": "eq.true",
    }
    if q:
        params["or"] = search_filter(q)
    if habitat:
        params["habitat"] = f"ilike.{_postgrest_literal(f'*{habitat}*')}"
    if rarity:
        params["select"] = _BIRD_FIELDS.replace("rarities(name)", "rarities!inner(name)")
        params["rarities.name"] = f"eq.{_postgrest_literal(rarity)}"
    if conservation_status:
        params["conservation_status"] = f"eq.{_postgrest_literal(conservation_status)}"
    if endemic is not None:
        params["endemic"] = f"eq.{str(endemic).lower()}"

    response = await request_json(
        "GET",
        "/rest/v1/birds",
        query=params,
        prefer="count=exact",
    )
    if not isinstance(response.data, list):
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="A base de dados devolveu um catálogo inválido.",
        )
    return {
        "items": [normalize_bird(row) for row in response.data if isinstance(row, dict)],
        "page": page,
        "page_size": page_size,
        "total": _total_count(response.content_range),
    }


@router.get("/{bird_id}")
async def get_bird(bird_id: UUID) -> dict[str, Any]:
    response = await request_json(
        "GET",
        "/rest/v1/birds",
        query={
            "select": _DETAIL_FIELDS,
            "id": f"eq.{bird_id}",
            "is_active": "eq.true",
            "limit": "1",
        },
    )
    if not isinstance(response.data, list) or not response.data:
        raise HTTPException(status_code=404, detail="A espécie não foi encontrada.")
    record = response.data[0]
    if not isinstance(record, dict):
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="A base de dados devolveu uma ficha inválida.",
        )
    return normalize_bird(record)
