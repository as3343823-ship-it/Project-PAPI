import asyncio
from datetime import datetime, timezone
from typing import Any
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, ConfigDict, Field

from backend.auth import AuthenticatedUser, current_user
from backend.services.supabase import request_json


router = APIRouter(prefix="/api/me", tags=["user data"])


class ProgressUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    progress_percent: float = Field(ge=0, le=100)
    completed: bool = False


class PreferencesUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    locale: str | None = Field(default=None, min_length=2, max_length=16)
    notifications_enabled: bool | None = None
    offline_mode: bool | None = None


class ObservationCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    bird_id: UUID | None = None
    description: str | None = Field(default=None, max_length=2000)
    region: str | None = Field(default=None, max_length=120)
    observed_at: datetime | None = None


class ObservationUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    bird_id: UUID | None = None
    description: str | None = Field(default=None, max_length=2000)
    region: str | None = Field(default=None, max_length=120)
    observed_at: datetime | None = None


def _rows(data: Any) -> list[dict[str, Any]]:
    return [row for row in data if isinstance(row, dict)] if isinstance(data, list) else []


@router.get("/favorites")
async def list_favorites(user: AuthenticatedUser = Depends(current_user)) -> dict[str, Any]:
    response = await request_json(
        "GET",
        "/rest/v1/bird_favorites",
        access_token=user.access_token,
        query={
            "select": "bird_id,created_at,birds(id,name,scientific_name,image_url)",
            "user_id": f"eq.{user.id}",
            "order": "created_at.desc",
        },
    )
    return {"items": _rows(response.data)}


@router.put("/favorites/{bird_id}")
async def add_favorite(
    bird_id: UUID,
    user: AuthenticatedUser = Depends(current_user),
) -> dict[str, Any]:
    response = await request_json(
        "POST",
        "/rest/v1/bird_favorites",
        access_token=user.access_token,
        query={"on_conflict": "user_id,bird_id"},
        body={"user_id": user.id, "bird_id": str(bird_id)},
        prefer="resolution=merge-duplicates,return=representation",
    )
    rows = _rows(response.data)
    return rows[0] if rows else {"bird_id": str(bird_id), "created": True}


@router.delete("/favorites/{bird_id}")
async def remove_favorite(
    bird_id: UUID,
    user: AuthenticatedUser = Depends(current_user),
) -> dict[str, bool]:
    await request_json(
        "DELETE",
        "/rest/v1/bird_favorites",
        access_token=user.access_token,
        query={"user_id": f"eq.{user.id}", "bird_id": f"eq.{bird_id}"},
    )
    return {"deleted": True}


@router.get("/progress")
async def list_progress(user: AuthenticatedUser = Depends(current_user)) -> dict[str, Any]:
    response = await request_json(
        "GET",
        "/rest/v1/user_learning_progress",
        access_token=user.access_token,
        query={
            "select": "lesson_id,progress_percent,completed,updated_at",
            "user_id": f"eq.{user.id}",
            "order": "updated_at.desc",
        },
    )
    return {"items": _rows(response.data)}


@router.put("/progress/{lesson_id}")
async def update_progress(
    lesson_id: str,
    update: ProgressUpdate,
    user: AuthenticatedUser = Depends(current_user),
) -> dict[str, Any]:
    if not lesson_id.strip() or len(lesson_id) > 120:
        raise HTTPException(status_code=422, detail="O identificador da lição é inválido.")
    body = {
        "user_id": user.id,
        "lesson_id": lesson_id,
        **update.model_dump(),
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
    response = await request_json(
        "POST",
        "/rest/v1/user_learning_progress",
        access_token=user.access_token,
        query={"on_conflict": "user_id,lesson_id"},
        body=body,
        prefer="resolution=merge-duplicates,return=representation",
    )
    rows = _rows(response.data)
    return rows[0] if rows else body


@router.delete("/progress/{lesson_id}")
async def delete_progress(
    lesson_id: str,
    user: AuthenticatedUser = Depends(current_user),
) -> dict[str, bool]:
    await request_json(
        "DELETE",
        "/rest/v1/user_learning_progress",
        access_token=user.access_token,
        query={"user_id": f"eq.{user.id}", "lesson_id": f"eq.{lesson_id}"},
    )
    return {"deleted": True}


@router.get("/preferences")
async def get_preferences(user: AuthenticatedUser = Depends(current_user)) -> dict[str, Any]:
    response = await request_json(
        "GET",
        "/rest/v1/user_preferences",
        access_token=user.access_token,
        query={"select": "preferences,updated_at", "user_id": f"eq.{user.id}", "limit": "1"},
    )
    rows = _rows(response.data)
    preferences = rows[0].get("preferences", {}) if rows else {}
    return {"preferences": preferences}


@router.put("/preferences")
async def update_preferences(
    update: PreferencesUpdate,
    user: AuthenticatedUser = Depends(current_user),
) -> dict[str, Any]:
    fields = update.model_dump(exclude_unset=True)
    if not fields:
        raise HTTPException(status_code=422, detail="Indica pelo menos uma preferência.")
    current = await request_json(
        "GET",
        "/rest/v1/user_preferences",
        access_token=user.access_token,
        query={"select": "preferences", "user_id": f"eq.{user.id}", "limit": "1"},
    )
    existing_rows = _rows(current.data)
    previous = existing_rows[0].get("preferences", {}) if existing_rows else {}
    merged_preferences = {**(previous if isinstance(previous, dict) else {}), **fields}
    response = await request_json(
        "POST",
        "/rest/v1/user_preferences",
        access_token=user.access_token,
        query={"on_conflict": "user_id"},
        body={
            "user_id": user.id,
            "preferences": merged_preferences,
            "updated_at": datetime.now(timezone.utc).isoformat(),
        },
        prefer="resolution=merge-duplicates,return=representation",
    )
    rows = _rows(response.data)
    return {
        "preferences": rows[0].get("preferences", merged_preferences) if rows else merged_preferences
    }


@router.get("/observations")
async def list_observations(user: AuthenticatedUser = Depends(current_user)) -> dict[str, Any]:
    response = await request_json(
        "GET",
        "/rest/v1/observations",
        access_token=user.access_token,
        query={
            "select": "id,bird_id,description,location,observed_at,created_at",
            "user_id": f"eq.{user.id}",
            "order": "observed_at.desc",
        },
    )
    return {"items": _rows(response.data)}


@router.post("/observations", status_code=status.HTTP_201_CREATED)
async def create_observation(
    observation: ObservationCreate,
    user: AuthenticatedUser = Depends(current_user),
) -> dict[str, Any]:
    fields = observation.model_dump(exclude_unset=True, mode="json")
    region = fields.pop("region", None)
    fields["location"] = {"region": region} if region else None
    fields["observed_at"] = fields.get("observed_at") or datetime.now(timezone.utc).isoformat()
    fields["user_id"] = user.id
    response = await request_json(
        "POST",
        "/rest/v1/observations",
        access_token=user.access_token,
        body=fields,
        prefer="return=representation",
    )
    rows = _rows(response.data)
    return rows[0] if rows else fields


@router.patch("/observations/{observation_id}")
async def update_observation(
    observation_id: UUID,
    update: ObservationUpdate,
    user: AuthenticatedUser = Depends(current_user),
) -> dict[str, Any]:
    fields = update.model_dump(exclude_unset=True, mode="json")
    if not fields:
        raise HTTPException(status_code=422, detail="Indica pelo menos um campo para atualizar.")
    if "region" in fields:
        region = fields.pop("region")
        fields["location"] = {"region": region} if region else None
    response = await request_json(
        "PATCH",
        "/rest/v1/observations",
        access_token=user.access_token,
        query={"id": f"eq.{observation_id}", "user_id": f"eq.{user.id}"},
        body=fields,
        prefer="return=representation",
    )
    rows = _rows(response.data)
    if not rows:
        raise HTTPException(status_code=404, detail="A observação não foi encontrada.")
    return rows[0]


@router.delete("/observations/{observation_id}")
async def delete_observation(
    observation_id: UUID,
    user: AuthenticatedUser = Depends(current_user),
) -> dict[str, bool]:
    await request_json(
        "DELETE",
        "/rest/v1/observations",
        access_token=user.access_token,
        query={"id": f"eq.{observation_id}", "user_id": f"eq.{user.id}"},
    )
    return {"deleted": True}


@router.get("/export")
async def export_my_data(user: AuthenticatedUser = Depends(current_user)) -> dict[str, Any]:
    tables = {
        "profile": (
            "profiles",
            "user_id,display_name,username,avatar_url,created_at",
        ),
        "favorites": (
            "bird_favorites",
            "bird_id,created_at",
        ),
        "learning_progress": (
            "user_learning_progress",
            "lesson_id,progress_percent,completed,updated_at",
        ),
        "preferences": (
            "user_preferences",
            "preferences,updated_at",
        ),
        "observations": (
            "observations",
            "id,bird_id,description,location,observed_at,created_at",
        ),
    }

    async def fetch(table: str, columns: str) -> list[dict[str, Any]]:
        response = await request_json(
            "GET",
            f"/rest/v1/{table}",
            access_token=user.access_token,
            query={
                "select": columns,
                "user_id": f"eq.{user.id}",
                "limit": "1000",
            },
        )
        return _rows(response.data)

    results = await asyncio.gather(
        *(fetch(table, columns) for table, columns in tables.values())
    )
    exported = {
        "user_id": user.id,
        "exported_at": datetime.now(timezone.utc).isoformat(),
        **{name: rows for name, rows in zip(tables, results)},
        "max_records_per_collection": 1000,
    }
    exported["possibly_truncated"] = any(len(rows) >= 1000 for rows in results)
    return exported
