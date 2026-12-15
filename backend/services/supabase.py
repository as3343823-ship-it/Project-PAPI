"""Small, user-token-aware client for Supabase Auth and PostgREST."""

import asyncio
import base64
import json
import logging
import os
from dataclasses import dataclass
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen


logger = logging.getLogger(__name__)


class SupabaseError(Exception):
    def __init__(self, code: str, message: str, status_code: int = 503) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.status_code = status_code


@dataclass(frozen=True)
class SupabaseResponse:
    data: Any
    content_range: str | None
    status_code: int


def _configuration() -> tuple[str, str, float]:
    url = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
    api_key = (
        os.getenv("SUPABASE_PUBLISHABLE_KEY", "").strip()
        or os.getenv("SUPABASE_ANON_KEY", "").strip()
    )
    try:
        timeout = float(os.getenv("SUPABASE_TIMEOUT_SECONDS", "8"))
    except ValueError:
        timeout = 8.0
    if not url or not api_key:
        raise SupabaseError(
            "supabase_not_configured",
            "O serviço de dados não está configurado.",
        )
    if api_key.startswith("sb_secret_") or _is_legacy_privileged_key(api_key):
        raise SupabaseError(
            "privileged_key_rejected",
            "A configuração usa uma chave Supabase privilegiada; configura uma chave publishable.",
        )
    parsed_url = urlsplit(url)
    is_local_http = parsed_url.scheme == "http" and parsed_url.hostname in {
        "localhost",
        "127.0.0.1",
        "::1",
    }
    if not parsed_url.hostname or (parsed_url.scheme != "https" and not is_local_http):
        raise SupabaseError(
            "supabase_url_invalid",
            "A configuração do serviço de dados é inválida.",
        )
    return url, api_key, max(1.0, min(timeout, 30.0))


def _is_legacy_privileged_key(api_key: str) -> bool:
    parts = api_key.split(".")
    if len(parts) != 3:
        return False
    try:
        payload_part = parts[1]
        payload_part += "=" * (-len(payload_part) % 4)
        payload = json.loads(base64.urlsafe_b64decode(payload_part).decode("utf-8"))
    except (ValueError, UnicodeDecodeError, json.JSONDecodeError):
        return False
    return isinstance(payload, dict) and payload.get("role") in {"service_role", "supabase_admin"}


def _request_json(
    method: str,
    path: str,
    *,
    access_token: str | None = None,
    query: dict[str, str] | None = None,
    body: dict[str, Any] | None = None,
    prefer: str | None = None,
) -> SupabaseResponse:
    base_url, api_key, timeout = _configuration()
    url = f"{base_url}{path}"
    if query:
        url = f"{url}?{urlencode(query)}"

    headers = {
        "apikey": api_key,
        "Accept": "application/json",
    }
    if access_token:
        headers["Authorization"] = f"Bearer {access_token}"
    elif not api_key.startswith("sb_publishable_"):
        # Legacy anon keys are JWTs; new publishable keys belong only in `apikey`.
        headers["Authorization"] = f"Bearer {api_key}"
    payload = None
    if body is not None:
        headers["Content-Type"] = "application/json"
        payload = json.dumps(body, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    if prefer:
        headers["Prefer"] = prefer

    request = Request(url, data=payload, headers=headers, method=method)
    try:
        with urlopen(request, timeout=timeout) as response:
            raw = response.read()
            data = json.loads(raw.decode("utf-8")) if raw else None
            return SupabaseResponse(data, response.headers.get("Content-Range"), response.status)
    except HTTPError as exc:
        if path == "/auth/v1/user" and exc.code in (401, 403):
            raise SupabaseError(
                "unauthorized",
                "A sessão expirou ou não é válida.",
                401,
            ) from exc
        if exc.code == 401:
            raise SupabaseError("unauthorized", "A sessão expirou ou não é válida.", 401) from exc
        if exc.code == 403:
            raise SupabaseError("forbidden", "Não tens acesso a este recurso.", 403) from exc
        logger.warning("Supabase request failed: method=%s path=%s status=%s", method, path, exc.code)
        if exc.code == 404:
            raise SupabaseError("resource_not_found", "O recurso solicitado não existe.", 404) from exc
        if exc.code in (400, 409, 422):
            raise SupabaseError("supabase_request_rejected", "O serviço de dados rejeitou o pedido.", 422) from exc
        raise SupabaseError("supabase_unavailable", "O serviço de dados não está disponível.", 503) from exc
    except (URLError, TimeoutError, OSError, json.JSONDecodeError) as exc:
        logger.warning("Supabase request could not complete: method=%s path=%s", method, path)
        raise SupabaseError("supabase_unavailable", "O serviço de dados não está disponível.", 503) from exc


async def request_json(
    method: str,
    path: str,
    *,
    access_token: str | None = None,
    query: dict[str, str] | None = None,
    body: dict[str, Any] | None = None,
    prefer: str | None = None,
) -> SupabaseResponse:
    return await asyncio.to_thread(
        _request_json,
        method,
        path,
        access_token=access_token,
        query=query,
        body=body,
        prefer=prefer,
    )


async def authenticate(access_token: str) -> dict[str, Any]:
    response = await request_json("GET", "/auth/v1/user", access_token=access_token)
    user = response.data
    if not isinstance(user, dict) or not isinstance(user.get("id"), str):
        raise SupabaseError("unauthorized", "A sessão não é válida.", 401)
    return user
