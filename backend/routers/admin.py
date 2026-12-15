"""Administrative catalog management, enforced again by Supabase RLS."""

from datetime import datetime, timezone
from typing import Any, Literal
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, ConfigDict, Field, field_validator

from backend.auth import AuthenticatedUser, current_user
from backend.routers.birds import _DETAIL_FIELDS, normalize_bird, search_filter
from backend.services.supabase import request_json


router = APIRouter(prefix="/api/admin", tags=["admin"])

_ADMIN_BIRD_FIELDS = (
    "id,name,scientific_name,description,habitat,distribution,conservation_status,"
    "rarity,rarity_id,endemic,is_active,image_url,image_credit,image_license,"
    "image_source_url,scientific_source,verified_at,created_at,updated_at,"
    "order_name,family_name,common_names,diet,behavior,physical_traits,"
    "reproduction,vocalization,sexual_dimorphism,curiosities,rarities(name)"
)


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _http_url(value: str) -> str:
    normalized = value.strip()
    if not normalized.lower().startswith(("http://", "https://")):
        raise ValueError("O endereço deve começar por http:// ou https://.")
    return normalized


class BirdCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str = Field(min_length=2, max_length=160)
    scientific_name: str = Field(min_length=2, max_length=200)
    habitat: str | None = Field(default=None, max_length=500)
    description: str | None = Field(default=None, max_length=8000)
    distribution: str | None = Field(default=None, max_length=4000)
    conservation_status: str | None = Field(default=None, max_length=60)
    endemic: bool = False
    is_active: bool = True
    order_name: str | None = Field(default=None, max_length=120)
    family_name: str | None = Field(default=None, max_length=120)
    common_names: list[str] | None = Field(default=None, max_length=20)
    diet: str | None = Field(default=None, max_length=4000)
    behavior: str | None = Field(default=None, max_length=4000)
    physical_traits: str | None = Field(default=None, max_length=4000)
    reproduction: str | None = Field(default=None, max_length=4000)
    vocalization: str | None = Field(default=None, max_length=4000)
    sexual_dimorphism: str | None = Field(default=None, max_length=2000)
    curiosities: str | None = Field(default=None, max_length=4000)
    scientific_source: str | None = Field(default=None, max_length=600)
    verified_at: datetime | None = None
    image_url: str | None = Field(default=None, max_length=2000)
    image_credit: str | None = Field(default=None, max_length=300)
    image_license: str | None = Field(default=None, max_length=120)
    image_source_url: str | None = Field(default=None, max_length=2000)

    @field_validator("common_names")
    @classmethod
    def validate_common_names(cls, names: list[str] | None) -> list[str] | None:
        if names is None:
            return None
        cleaned = [name.strip() for name in names if name.strip()]
        if any(len(name) > 120 for name in cleaned):
            raise ValueError("Cada nome comum deve ter no máximo 120 caracteres.")
        return cleaned or None

    @field_validator("image_url", "image_source_url")
    @classmethod
    def validate_image_url(cls, value: str | None) -> str | None:
        return _http_url(value) if value else None


class BirdUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str | None = Field(default=None, min_length=2, max_length=160)
    scientific_name: str | None = Field(default=None, min_length=2, max_length=200)
    habitat: str | None = Field(default=None, max_length=500)
    description: str | None = Field(default=None, max_length=8000)
    distribution: str | None = Field(default=None, max_length=4000)
    conservation_status: str | None = Field(default=None, max_length=60)
    endemic: bool | None = None
    is_active: bool | None = None
    order_name: str | None = Field(default=None, max_length=120)
    family_name: str | None = Field(default=None, max_length=120)
    common_names: list[str] | None = Field(default=None, max_length=20)
    diet: str | None = Field(default=None, max_length=4000)
    behavior: str | None = Field(default=None, max_length=4000)
    physical_traits: str | None = Field(default=None, max_length=4000)
    reproduction: str | None = Field(default=None, max_length=4000)
    vocalization: str | None = Field(default=None, max_length=4000)
    sexual_dimorphism: str | None = Field(default=None, max_length=2000)
    curiosities: str | None = Field(default=None, max_length=4000)
    scientific_source: str | None = Field(default=None, max_length=600)
    verified_at: datetime | None = None
    image_url: str | None = Field(default=None, max_length=2000)
    image_credit: str | None = Field(default=None, max_length=300)
    image_license: str | None = Field(default=None, max_length=120)
    image_source_url: str | None = Field(default=None, max_length=2000)

    @field_validator("common_names")
    @classmethod
    def validate_common_names(cls, names: list[str] | None) -> list[str] | None:
        if names is None:
            return None
        cleaned = [name.strip() for name in names if name.strip()]
        if any(len(name) > 120 for name in cleaned):
            raise ValueError("Cada nome comum deve ter no máximo 120 caracteres.")
        return cleaned or None

    @field_validator("image_url", "image_source_url")
    @classmethod
    def validate_image_url(cls, value: str | None) -> str | None:
        return _http_url(value) if value else None


class MediaCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    kind: Literal["image", "audio"]
    url: str = Field(min_length=4, max_length=2000)
    storage_path: str | None = Field(default=None, max_length=500)
    title: str | None = Field(default=None, max_length=200)
    description: str | None = Field(default=None, max_length=2000)
    credit: str = Field(min_length=2, max_length=300)
    license: str = Field(min_length=2, max_length=120)
    source_url: str = Field(min_length=8, max_length=2000)
    mime_type: str | None = Field(default=None, max_length=120)
    is_primary: bool = False
    sort_order: int = Field(default=0, ge=0, le=1000)

    @field_validator("url", "source_url")
    @classmethod
    def validate_url(cls, value: str) -> str:
        return _http_url(value)


class MediaUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    url: str | None = Field(default=None, min_length=4, max_length=2000)
    storage_path: str | None = Field(default=None, max_length=500)
    title: str | None = Field(default=None, max_length=200)
    description: str | None = Field(default=None, max_length=2000)
    credit: str | None = Field(default=None, min_length=2, max_length=300)
    license: str | None = Field(default=None, min_length=2, max_length=120)
    source_url: str | None = Field(default=None, min_length=8, max_length=2000)
    mime_type: str | None = Field(default=None, max_length=120)
    is_primary: bool | None = None
    sort_order: int | None = Field(default=None, ge=0, le=1000)

    @field_validator("url", "source_url")
    @classmethod
    def validate_url(cls, value: str | None) -> str | None:
        return _http_url(value) if value else None


async def require_admin(
    user: AuthenticatedUser = Depends(current_user),
) -> AuthenticatedUser:
    """Verify the administrative role server-side; never trust client metadata."""

    response = await request_json(
        "POST",
        "/rest/v1/rpc/get_user_role",
        access_token=user.access_token,
        body={},
    )
    if response.data != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Apenas administradores podem gerir o catálogo.",
        )
    return user


@router.get("/me")
async def admin_me(admin: AuthenticatedUser = Depends(require_admin)) -> dict[str, Any]:
    return {"role": "admin", "user_id": admin.id, "email": admin.email}


async def _count(path: str, access_token: str, query: dict[str, str] | None = None) -> int:
    response = await request_json(
        "GET",
        path,
        access_token=access_token,
        query={"select": "id", "limit": "1", **(query or {})},
        prefer="count=exact",
    )
    if response.content_range and "/" in response.content_range:
        try:
            return int(response.content_range.rsplit("/", 1)[-1])
        except ValueError:
            return 0
    return 0


@router.get("/stats")
async def catalog_stats(admin: AuthenticatedUser = Depends(require_admin)) -> dict[str, int]:
    total = await _count("/rest/v1/birds", admin.access_token)
    active = await _count("/rest/v1/birds", admin.access_token, {"is_active": "eq.true"})
    with_image = await _count("/rest/v1/birds", admin.access_token, {"image_url": "not.is.null"})
    verified = await _count("/rest/v1/birds", admin.access_token, {"verified_at": "not.is.null"})
    media = await _count("/rest/v1/bird_media", admin.access_token)
    return {
        "total": total,
        "active": active,
        "inactive": max(0, total - active),
        "with_image": with_image,
        "verified": verified,
        "media": media,
    }


@router.get("/birds")
async def list_all_birds(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    q: str | None = Query(default=None, min_length=1, max_length=100),
    active: bool | None = None,
    admin: AuthenticatedUser = Depends(require_admin),
) -> dict[str, Any]:
    params = {
        "select": _ADMIN_BIRD_FIELDS,
        "order": "name.asc",
        "limit": str(page_size),
        "offset": str((page - 1) * page_size),
    }
    if q:
        params["or"] = search_filter(q)
    if active is not None:
        params["is_active"] = f"eq.{str(active).lower()}"

    response = await request_json(
        "GET",
        "/rest/v1/birds",
        access_token=admin.access_token,
        query=params,
        prefer="count=exact",
    )
    rows = [row for row in response.data or [] if isinstance(row, dict)]
    total = None
    if response.content_range and "/" in response.content_range:
        try:
            total = int(response.content_range.rsplit("/", 1)[-1])
        except ValueError:
            total = None
    return {
        "items": [normalize_bird(row) for row in rows],
        "page": page,
        "page_size": page_size,
        "total": total,
    }


@router.get("/birds/{bird_id}")
async def get_admin_bird(
    bird_id: UUID,
    admin: AuthenticatedUser = Depends(require_admin),
) -> dict[str, Any]:
    response = await request_json(
        "GET",
        "/rest/v1/birds",
        access_token=admin.access_token,
        query={"select": _DETAIL_FIELDS, "id": f"eq.{bird_id}", "limit": "1"},
    )
    rows = [row for row in response.data or [] if isinstance(row, dict)]
    if not rows:
        raise HTTPException(status_code=404, detail="A espécie não foi encontrada.")
    return normalize_bird(rows[0])


@router.post("/birds", status_code=status.HTTP_201_CREATED)
async def create_bird(
    payload: BirdCreate,
    admin: AuthenticatedUser = Depends(require_admin),
) -> dict[str, Any]:
    body = payload.model_dump(exclude_none=True, mode="json")
    body["updated_at"] = _now()
    response = await request_json(
        "POST",
        "/rest/v1/birds",
        access_token=admin.access_token,
        body=body,
        prefer="return=representation",
    )
    rows = [row for row in response.data or [] if isinstance(row, dict)]
    if not rows:
        raise HTTPException(status_code=502, detail="A base de dados não devolveu a espécie criada.")
    return normalize_bird(rows[0])


@router.patch("/birds/{bird_id}")
async def update_bird(
    bird_id: UUID,
    payload: BirdUpdate,
    admin: AuthenticatedUser = Depends(require_admin),
) -> dict[str, Any]:
    fields = payload.model_dump(exclude_unset=True, mode="json")
    if not fields:
        raise HTTPException(status_code=422, detail="Indica pelo menos um campo para atualizar.")
    fields["updated_at"] = _now()
    response = await request_json(
        "PATCH",
        "/rest/v1/birds",
        access_token=admin.access_token,
        query={"id": f"eq.{bird_id}"},
        body=fields,
        prefer="return=representation",
    )
    rows = [row for row in response.data or [] if isinstance(row, dict)]
    if not rows:
        raise HTTPException(status_code=404, detail="A espécie não foi encontrada.")
    return normalize_bird(rows[0])


@router.delete("/birds/{bird_id}")
async def deactivate_bird(
    bird_id: UUID,
    admin: AuthenticatedUser = Depends(require_admin),
) -> dict[str, Any]:
    """Soft delete: preserves observations and media; hides the species publicly."""

    response = await request_json(
        "PATCH",
        "/rest/v1/birds",
        access_token=admin.access_token,
        query={"id": f"eq.{bird_id}"},
        body={"is_active": False, "updated_at": _now()},
        prefer="return=representation",
    )
    rows = [row for row in response.data or [] if isinstance(row, dict)]
    if not rows:
        raise HTTPException(status_code=404, detail="A espécie não foi encontrada.")
    return {"id": str(bird_id), "is_active": False}


async def _bird_exists(bird_id: UUID, access_token: str) -> bool:
    response = await request_json(
        "GET",
        "/rest/v1/birds",
        access_token=access_token,
        query={"select": "id", "id": f"eq.{bird_id}", "limit": "1"},
    )
    return bool(response.data)


async def _clear_primary(bird_id: UUID, kind: str, access_token: str) -> None:
    await request_json(
        "PATCH",
        "/rest/v1/bird_media",
        access_token=access_token,
        query={"bird_id": f"eq.{bird_id}", "kind": f"eq.{kind}", "is_primary": "eq.true"},
        body={"is_primary": False, "updated_at": _now()},
    )


@router.post("/birds/{bird_id}/media", status_code=status.HTTP_201_CREATED)
async def create_media(
    bird_id: UUID,
    payload: MediaCreate,
    admin: AuthenticatedUser = Depends(require_admin),
) -> dict[str, Any]:
    if not await _bird_exists(bird_id, admin.access_token):
        raise HTTPException(status_code=404, detail="A espécie não foi encontrada.")
    if payload.is_primary:
        await _clear_primary(bird_id, payload.kind, admin.access_token)

    body = payload.model_dump(mode="json")
    body["bird_id"] = str(bird_id)
    body["updated_at"] = _now()
    response = await request_json(
        "POST",
        "/rest/v1/bird_media",
        access_token=admin.access_token,
        body=body,
        prefer="return=representation",
    )
    rows = [row for row in response.data or [] if isinstance(row, dict)]
    if not rows:
        raise HTTPException(status_code=502, detail="A base de dados não devolveu o recurso criado.")
    return rows[0]


@router.patch("/media/{media_id}")
async def update_media(
    media_id: UUID,
    payload: MediaUpdate,
    admin: AuthenticatedUser = Depends(require_admin),
) -> dict[str, Any]:
    fields = payload.model_dump(exclude_unset=True, mode="json")
    if not fields:
        raise HTTPException(status_code=422, detail="Indica pelo menos um campo para atualizar.")

    if fields.get("is_primary"):
        current = await request_json(
            "GET",
            "/rest/v1/bird_media",
            access_token=admin.access_token,
            query={"select": "bird_id,kind", "id": f"eq.{media_id}", "limit": "1"},
        )
        rows = [row for row in current.data or [] if isinstance(row, dict)]
        if not rows:
            raise HTTPException(status_code=404, detail="O recurso não foi encontrado.")
        await _clear_primary(rows[0]["bird_id"], rows[0]["kind"], admin.access_token)

    fields["updated_at"] = _now()
    response = await request_json(
        "PATCH",
        "/rest/v1/bird_media",
        access_token=admin.access_token,
        query={"id": f"eq.{media_id}"},
        body=fields,
        prefer="return=representation",
    )
    rows = [row for row in response.data or [] if isinstance(row, dict)]
    if not rows:
        raise HTTPException(status_code=404, detail="O recurso não foi encontrado.")
    return rows[0]


@router.delete("/media/{media_id}")
async def delete_media(
    media_id: UUID,
    admin: AuthenticatedUser = Depends(require_admin),
) -> dict[str, bool]:
    await request_json(
        "DELETE",
        "/rest/v1/bird_media",
        access_token=admin.access_token,
        query={"id": f"eq.{media_id}"},
    )
    return {"deleted": True}
