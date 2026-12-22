"""Supabase Auth token verification for protected API operations."""

from dataclasses import dataclass
from typing import Any

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from backend.services.supabase import SupabaseError, authenticate


_bearer = HTTPBearer(auto_error=False)


@dataclass(frozen=True)
class AuthenticatedUser:
    id: str
    access_token: str
    email: str | None = None


async def current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(_bearer),
) -> AuthenticatedUser:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="É necessário iniciar sessão.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        identity: dict[str, Any] = await authenticate(credentials.credentials)
    except SupabaseError as exc:
        if exc.status_code == 401:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=exc.message,
                headers={"WWW-Authenticate": "Bearer"},
            ) from exc
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc

    return AuthenticatedUser(
        id=identity["id"],
        access_token=credentials.credentials,
        email=identity.get("email") if isinstance(identity.get("email"), str) else None,
    )
