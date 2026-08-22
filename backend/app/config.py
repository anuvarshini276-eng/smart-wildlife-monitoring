import os
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[1]
MODEL_PATH = BACKEND_DIR / "models" / "best.pt"
DATABASE_PATH = BACKEND_DIR / "data" / "detections.db"
RUNTIME_DATA_DIR = BACKEND_DIR / "data" / "runtime"
RUNTIME_DATA_DIR.mkdir(parents=True, exist_ok=True)
os.environ.setdefault("YOLO_CONFIG_DIR", str(RUNTIME_DATA_DIR))
matplotlib_dir = RUNTIME_DATA_DIR / "matplotlib"
matplotlib_dir.mkdir(parents=True, exist_ok=True)
os.environ.setdefault("MPLCONFIGDIR", str(matplotlib_dir))
MODEL_VERSION = "yolo11n-wildlife-v1"
SUPPORTED_CLASSES = ("Elephant", "Wild Boar", "Deer", "Monkey", "Cattle", "Goat", "Dog")
WILD_CLASSES = frozenset(("Elephant", "Wild Boar", "Deer", "Monkey"))
SAFE_CLASSES = frozenset(("Cattle", "Goat", "Dog"))
ALLOWED_CONTENT_TYPES = frozenset(("image/jpeg", "image/png", "image/webp"))
MAX_UPLOAD_BYTES = 10 * 1024 * 1024
INFERENCE_CONFIDENCE = 0.25
REVIEW_CONFIDENCE = 0.80
