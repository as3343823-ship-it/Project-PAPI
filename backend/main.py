import logging
import os

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from backend.routers import admin, ai, birds, user_data, users
from backend.services.supabase import SupabaseError


logging.basicConfig(
    level=os.getenv("LOG_LEVEL", "INFO").upper(),
    format="%(asctime)s %(levelname)s %(name)s %(message)s",
)
logger = logging.getLogger(__name__)


def _cors_origins() -> list[str]:
    configured_origins = os.getenv(
        "CORS_ORIGINS",
        "http://localhost:8081,http://127.0.0.1:8081,http://localhost:8082,http://127.0.0.1:8082",
    )
    return [
        origin.strip().rstrip("/")
        for origin in configured_origins.split(",")
        if origin.strip() and origin.strip() != "*"
    ]


app = FastAPI(title="Olondjila API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins(),
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(birds.router)
app.include_router(users.router)
app.include_router(user_data.router)
app.include_router(ai.router)
app.include_router(admin.router)


@app.middleware("http")
async def limit_ai_request_body(request: Request, call_next):
    if request.url.path == "/api/ai/classify":
        content_length = request.headers.get("content-length")
        if content_length:
            try:
                exceeds_limit = int(content_length) > ai.MAX_UPLOAD_BYTES + 64 * 1024
            except ValueError:
                exceeds_limit = False
            if exceeds_limit:
                return JSONResponse(
                    status_code=413,
                    content={
                        "error": {
                            "code": "payload_too_large",
                            "message": "O pedido de classificação excede o limite permitido.",
                        }
                    },
                )
    return await call_next(request)


@app.exception_handler(HTTPException)
async def http_error_handler(request: Request, exc: HTTPException) -> JSONResponse:
    code = {
        400: "bad_request",
        401: "unauthorized",
        403: "forbidden",
        404: "not_found",
        409: "conflict",
        413: "payload_too_large",
        415: "unsupported_media_type",
        422: "validation_error",
        429: "rate_limit_exceeded",
        501: "not_implemented",
        503: "service_unavailable",
        504: "gateway_timeout",
    }.get(exc.status_code, "request_failed")
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": {"code": code, "message": exc.detail}},
        headers=exc.headers,
    )


@app.exception_handler(RequestValidationError)
async def validation_error_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content={
            "error": {
                "code": "validation_error",
                "message": "Os parâmetros do pedido são inválidos.",
                "details": exc.errors(),
            }
        },
    )


@app.exception_handler(SupabaseError)
async def supabase_error_handler(request: Request, exc: SupabaseError) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": {"code": exc.code, "message": exc.message}},
    )


@app.exception_handler(Exception)
async def unexpected_error_handler(request: Request, exc: Exception) -> JSONResponse:
    logger.exception("Unhandled API error: %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=500,
        content={"error": {"code": "internal_error", "message": "Ocorreu um erro interno."}},
    )


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}
