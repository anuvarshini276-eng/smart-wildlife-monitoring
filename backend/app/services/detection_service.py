from datetime import datetime
from io import BytesIO
from threading import Lock
from time import perf_counter
from typing import Any

from PIL import Image, UnidentifiedImageError

from ..config import (
    INFERENCE_CONFIDENCE,
    MODEL_PATH,
    MODEL_VERSION,
    REVIEW_CONFIDENCE,
    SAFE_CLASSES,
    SUPPORTED_CLASSES,
    WILD_CLASSES,
)


class InvalidImageError(ValueError):
    pass


class DetectionService:
    def __init__(self) -> None:
        self._model = None
        self._load_error: str | None = None
        self._lock = Lock()

    def status(self) -> dict[str, Any]:
        return {
            "ready": MODEL_PATH.is_file(),
            "loaded": self._model is not None,
            "modelVersion": MODEL_VERSION,
            "supportedClasses": list(SUPPORTED_CLASSES),
            "error": self._load_error,
        }

    def _get_model(self):
        if self._model is not None:
            return self._model
        if not MODEL_PATH.is_file():
            raise RuntimeError(f"Model file not found at {MODEL_PATH}")
        with self._lock:
            if self._model is None:
                try:
                    from ultralytics import YOLO

                    self._model = YOLO(str(MODEL_PATH))
                    self._load_error = None
                except Exception as exc:
                    self._load_error = str(exc)
                    raise RuntimeError("The YOLO model could not be loaded") from exc
        return self._model

    @staticmethod
    def _decision(class_name: str, confidence: float) -> tuple[str, str, str]:
        category = "Wild" if class_name in WILD_CLASSES else "Safe" if class_name in SAFE_CLASSES else "Unknown"
        if confidence < REVIEW_CONFIDENCE:
            return category, "Manual Review", "Blocked — confidence below 80%"
        if category == "Wild":
            return category, "Pending Review", "Wildlife alert recommended"
        if category == "Safe":
            return category, "Not Required", "No alert required"
        return category, "Manual Review", "Blocked — unsupported class"

    def detect(self, image_bytes: bytes) -> dict[str, Any]:
        try:
            image = Image.open(BytesIO(image_bytes))
            image.verify()
            image = Image.open(BytesIO(image_bytes)).convert("RGB")
        except (UnidentifiedImageError, OSError, ValueError) as exc:
            raise InvalidImageError("The uploaded file is not a valid supported image") from exc

        started = perf_counter()
        results = self._get_model().predict(
            source=image,
            conf=INFERENCE_CONFIDENCE,
            imgsz=640,
            device="cpu",
            verbose=False,
        )
        inference_ms = round((perf_counter() - started) * 1000, 1)
        timestamp = datetime.now().astimezone().isoformat(timespec="seconds")
        detections: list[dict[str, Any]] = []

        if results:
            result = results[0]
            names = result.names
            for box in result.boxes:
                class_index = int(box.cls[0].item())
                class_name = str(names[class_index])
                confidence = round(float(box.conf[0].item()), 4)
                x1, y1, x2, y2 = [round(float(value), 1) for value in box.xyxy[0].tolist()]
                category, review_status, recommendation = self._decision(class_name, confidence)
                detections.append(
                    {
                        "className": class_name,
                        "category": category,
                        "confidence": confidence,
                        "boundingBox": {
                            "x": x1,
                            "y": y1,
                            "width": round(max(0.0, x2 - x1), 1),
                            "height": round(max(0.0, y2 - y1), 1),
                        },
                        "timestamp": timestamp,
                        "modelVersion": MODEL_VERSION,
                        "reviewStatus": review_status,
                        "alertRecommendation": recommendation,
                    }
                )

        detections.sort(key=lambda detection: detection["confidence"], reverse=True)
        if len({detection["category"] for detection in detections}) > 1:
            for detection in detections:
                detection["reviewStatus"] = "Manual Review"
                detection["alertRecommendation"] = "Blocked — conflicting animal categories detected"

        return {
            "detections": detections,
            "imageWidth": image.width,
            "imageHeight": image.height,
            "inferenceMs": inference_ms,
            "modelVersion": MODEL_VERSION,
        }


detection_service = DetectionService()
