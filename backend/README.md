# Stage 4 software-preview backend

This FastAPI service runs the trained YOLO11 wildlife model on uploaded JPG, PNG, or WebP images. It records returned detections and emergency contacts in a local SQLite database and only produces safety recommendations. Contact endpoints support the frontend simulation; the service does not control hardware, fences, alarms, or phone calls.

## Setup and run (Windows PowerShell)

From the project root:

```powershell
py -3.12 -m venv backend\.venv
backend\.venv\Scripts\python -m pip install --upgrade pip
backend\.venv\Scripts\python -m pip install -r backend\requirements.txt
backend\.venv\Scripts\python -m uvicorn app.main:app --app-dir backend --reload --port 8000
```

The API health page is at http://127.0.0.1:8000/health and interactive documentation is at http://127.0.0.1:8000/docs.

The local model must exist at `backend/models/best.pt`. Model weights, virtual environments, and SQLite data are intentionally excluded from Git.
