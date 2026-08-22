from fastapi import APIRouter, File, HTTPException, Query, UploadFile

from ..config import ALLOWED_CONTENT_TYPES, MAX_UPLOAD_BYTES
from ..database import list_detections, save_detection
from ..services.detection_service import InvalidImageError, detection_service

router = APIRouter()


async def _detect_upload(file: UploadFile) -> dict:
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(status_code=415, detail="Upload a JPG, PNG, or WebP image")
    image_bytes = await file.read(MAX_UPLOAD_BYTES + 1)
    if not image_bytes:
        raise HTTPException(status_code=400, detail="The uploaded image is empty")
    if len(image_bytes) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Image must be 10 MB or smaller")
    try:
        response = detection_service.detect(image_bytes)
    except InvalidImageError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    for detection in response["detections"]:
        detection["id"] = save_detection(detection)
    return response


@router.post("/detect/image")
async def detect_image(file: UploadFile = File(...)) -> dict:
    return await _detect_upload(file)


@router.post("/detect/frame")
async def detect_frame(file: UploadFile = File(...)) -> dict:
    return await _detect_upload(file)


@router.get("/detections")
def get_detections(limit: int = Query(default=100, ge=1, le=500)) -> dict:
    return {"detections": list_detections(limit)}

