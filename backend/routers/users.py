from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, ConfigDict, Field, HttpUrl

from backend.auth import AuthenticatedUser, current_user
from backend.services.supabase import request_json


router = APIRouter(prefix="/api/users", tags=["users"])


class ProfileUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    display_name: str | None = Field(default=None, max_length=120)
    username: str | None = Field(default=None, min_length=2, max_length=40)
    avatar_url: HttpUrl | None = None


@router.post("/register", status_code=status.HTTP_501_NOT_IMPLEMENTED)
def register() -> dict[str, str]:
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="O registo é gerido pelo Supabase Auth; usa o fluxo oficial de autenticação.",
    )


@router.get("/me")
async def get_my_profile(user: AuthenticatedUser = Depends(current_user)) -> dict[str, Any]:
    response = await request_json(
        "GET",
        "/rest/v1/profiles",
        access_token=user.access_token,
        query={
            "select": "user_id,display_name,username,avatar_url,created_at",
            "user_id": f"eq.{user.id}",
            "limit": "1",
        },
    )
    rows = response.data if isinstance(response.data, list) else []
    profile = rows[0] if rows and isinstance(rows[0], dict) else {"user_id": user.id}
    return {"id": user.id, "email": user.email, "profile": profile}


@router.patch("/me")
async def update_my_profile(
    update: ProfileUpdate,
    user: AuthenticatedUser = Depends(current_user),
) -> dict[str, Any]:
    fields = update.model_dump(exclude_unset=True, mode="json")
    if not fields:
        raise HTTPException(status_code=422, detail="Indica pelo menos um campo para atualizar.")

    response = await request_json(
        "POST",
        "/rest/v1/profiles",
        access_token=user.access_token,
        query={"on_conflict": "user_id"},
        body={"user_id": user.id, **fields},
        prefer="resolution=merge-duplicates,return=representation",
    )
    rows = response.data if isinstance(response.data, list) else []
    profile = rows[0] if rows and isinstance(rows[0], dict) else {"user_id": user.id, **fields}
    return {"id": user.id, "email": user.email, "profile": profile}
