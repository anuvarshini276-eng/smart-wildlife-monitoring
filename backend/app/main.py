from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import MODEL_VERSION
from .database import initialize_database
from .routes.detections import router as detections_router
from .routes.contacts import router as contacts_router
from .services.detection_service import detection_service


@asynccontextmanager
async def lifespan(_: FastAPI):
    initialize_database()
    yield


app = FastAPI(
    title="Smart Wildlife Monitoring API",
    version="1.0.0",
    description="Stage 3 YOLO inference and local detection history API.",
    lifespan=lifespan,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["*"],
)
app.include_router(detections_router)
app.include_router(contacts_router)


@app.get("/health")
def health() -> dict:
    return {"status": "online", "stage": 4, "modelVersion": MODEL_VERSION}


@app.get("/model/status")
def model_status() -> dict:
    return detection_service.status()
