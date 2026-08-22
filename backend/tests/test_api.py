from io import BytesIO

from fastapi.testclient import TestClient
from PIL import Image

from app.main import app


def test_health_and_model_status():
    with TestClient(app) as client:
        health = client.get("/health")
        assert health.status_code == 200
        assert health.json()["status"] == "online"
        status = client.get("/model/status")
        assert status.status_code == 200
        assert status.json()["ready"] is True


def test_rejects_unsupported_file():
    with TestClient(app) as client:
        response = client.post("/detect/image", files={"file": ("notes.txt", b"hello", "text/plain")})
        assert response.status_code == 415


def test_empty_valid_image_can_be_processed(monkeypatch):
    buffer = BytesIO()
    Image.new("RGB", (32, 24), "white").save(buffer, format="PNG")

    class EmptyModel:
        def predict(self, **_):
            return []

    from app.services.detection_service import detection_service

    monkeypatch.setattr(detection_service, "_model", EmptyModel())
    with TestClient(app) as client:
        response = client.post("/detect/image", files={"file": ("empty.png", buffer.getvalue(), "image/png")})
        assert response.status_code == 200
        assert response.json()["detections"] == []
        assert response.json()["imageWidth"] == 32

