import asyncio
import logging
import os
import tempfile
import time
from collections import deque
from pathlib import Path
from threading import Lock

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from starlette.concurrency import run_in_threadpool

from backend.auth import AuthenticatedUser, current_user


router = APIRouter(prefix="/api/ai", tags=["ai"])
logger = logging.getLogger(__name__)

BASE_DIR = Path(__file__).resolve().parents[1]
LABELS_PATH = BASE_DIR / "services" / "ai" / "data" / "species_labels.json"
MAX_UPLOAD_BYTES = 10 * 1024 * 1024
MAX_IMAGE_PIXELS = 25_000_000
PREDICTION_TIMEOUT_SECONDS = 60
INFERENCE_SEMAPHORE = asyncio.Semaphore(1)
_QUOTA_LOCK = Lock()
_INFERENCE_LOCK = Lock()
_REQUEST_TIMES: dict[str, deque[float]] = {}
_WINDOW_SECONDS = 60.0

IMAGE_TYPES = {
    "image/jpeg": "JPEG",
    "image/png": "PNG",
    "image/webp": "WEBP",
}


def _detect_image_type(header: bytes) -> str | None:
    if header.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if header.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if len(header) >= 12 and header[:4] == b"RIFF" and header[8:12] == b"WEBP":
        return "image/webp"
    return None


def _quota_limit() -> int:
    try:
        return max(1, min(int(os.getenv("AI_REQUESTS_PER_MINUTE", "10")), 120))
    except ValueError:
        return 10


def _check_quota(user_id: str) -> None:
    now = time.monotonic()
    with _QUOTA_LOCK:
        recent = _REQUEST_TIMES.setdefault(user_id, deque())
        while recent and now - recent[0] >= _WINDOW_SECONDS:
            recent.popleft()
        if len(recent) >= _quota_limit():
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Atingiste o limite temporário de identificações.",
                headers={"Retry-After": str(max(1, int(_WINDOW_SECONDS - (now - recent[0]))))},
            )
        recent.append(now)


def _validate_image(image_path: Path, declared_type: str | None) -> None:
    from PIL import Image, UnidentifiedImageError

    with image_path.open("rb") as stream:
        detected_type = _detect_image_type(stream.read(12))
    if detected_type is None or (declared_type and declared_type != detected_type):
        raise ValueError("O conteúdo não corresponde a JPEG, PNG ou WebP.")

    try:
        with Image.open(image_path) as image:
            actual_type = image.format
            width, height = image.size
            if actual_type not in IMAGE_TYPES.values() or actual_type != IMAGE_TYPES[detected_type]:
                raise ValueError("O conteúdo da imagem não é válido.")
            if width <= 0 or height <= 0 or width * height > MAX_IMAGE_PIXELS:
                raise OverflowError("A imagem excede o limite de 25 megapixels.")
            image.verify()

        with Image.open(image_path) as image:
            image.load()
    except Image.DecompressionBombError as exc:
        raise OverflowError("A imagem excede o limite seguro de pixels.") from exc
    except (UnidentifiedImageError, OSError) as exc:
        raise ValueError("O ficheiro enviado não é uma imagem válida.") from exc


def _run_prediction(image_path: Path) -> dict[str, object]:
    from backend.services.ai.predict import predict_image

    if not _INFERENCE_LOCK.acquire(blocking=False):
        raise RuntimeError("Já existe uma inferência em execução.")
    try:
        return predict_image(image_path)
    finally:
        _INFERENCE_LOCK.release()


@router.post("/classify")
async def classify(
    file: UploadFile = File(...),
    user: AuthenticatedUser = Depends(current_user),
) -> dict[str, object]:
    _check_quota(user.id)

    if not LABELS_PATH.is_file():
        await file.close()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="O classificador ainda não está instalado e avaliado.",
        )

    if file.size is not None and file.size > MAX_UPLOAD_BYTES:
        await file.close()
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="A imagem excede o limite de 10 MB.",
        )

    declared_type = file.content_type
    if declared_type and declared_type not in IMAGE_TYPES:
        await file.close()
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Envia uma imagem JPEG, PNG ou WebP.",
        )

    try:
        with tempfile.TemporaryDirectory(prefix="olondjila-ai-") as temp_dir:
            image_path = Path(temp_dir) / "upload"
            image_header = bytearray()
            total_bytes = 0
            with image_path.open("wb") as destination:
                while chunk := await file.read(64 * 1024):
                    total_bytes += len(chunk)
                    if total_bytes > MAX_UPLOAD_BYTES:
                        raise HTTPException(
                            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                            detail="A imagem excede o limite de 10 MB.",
                        )
                    if len(image_header) < 12:
                        image_header.extend(chunk[: 12 - len(image_header)])
                    destination.write(chunk)

            detected_type = _detect_image_type(bytes(image_header))
            if detected_type is None or (declared_type and declared_type != detected_type):
                raise HTTPException(
                    status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
                    detail="O conteúdo enviado não corresponde a uma imagem JPEG, PNG ou WebP válida.",
                )
            image_path = image_path.with_suffix(
                ".jpg" if detected_type == "image/jpeg" else ".png" if detected_type == "image/png" else ".webp"
            )
            Path(temp_dir, "upload").replace(image_path)

            try:
                async with INFERENCE_SEMAPHORE:
                    await run_in_threadpool(_validate_image, image_path, declared_type)
                    prediction = await asyncio.wait_for(
                        run_in_threadpool(_run_prediction, image_path),
                        timeout=PREDICTION_TIMEOUT_SECONDS,
                    )
            except asyncio.TimeoutError as exc:
                logger.warning("Bird classifier exceeded the %s second request timeout", PREDICTION_TIMEOUT_SECONDS)
                raise HTTPException(
                    status_code=status.HTTP_504_GATEWAY_TIMEOUT,
                    detail="A classificação demorou demasiado tempo. Tenta novamente.",
                ) from exc
            except OverflowError as exc:
                raise HTTPException(
                    status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                    detail=str(exc),
                ) from exc
            except ValueError as exc:
                raise HTTPException(
                    status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
                    detail=str(exc),
                ) from exc
            except ImportError as exc:
                logger.exception("AI inference dependencies are not installed")
                raise HTTPException(
                    status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                    detail="O serviço de classificação não está disponível.",
                ) from exc
            except Exception as exc:
                logger.exception("Bird classifier failed")
                raise HTTPException(
                    status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                    detail="Não foi possível classificar a imagem com o modelo disponível.",
                ) from exc
            return prediction
    finally:
        await file.close()
