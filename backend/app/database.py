import json
import sqlite3
from contextlib import closing
from typing import Any

from .config import DATABASE_PATH


def _connect() -> sqlite3.Connection:
    DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database() -> None:
    with closing(_connect()) as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS detections (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                class_name TEXT NOT NULL,
                category TEXT NOT NULL,
                confidence REAL NOT NULL,
                timestamp TEXT NOT NULL,
                bounding_box TEXT NOT NULL,
                model_version TEXT NOT NULL,
                review_status TEXT NOT NULL,
                alert_recommendation TEXT NOT NULL
            )
            """
        )
        connection.commit()


def save_detection(detection: dict[str, Any]) -> int:
    with closing(_connect()) as connection:
        cursor = connection.execute(
            """
            INSERT INTO detections (
                class_name, category, confidence, timestamp, bounding_box,
                model_version, review_status, alert_recommendation
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                detection["className"], detection["category"], detection["confidence"],
                detection["timestamp"], json.dumps(detection["boundingBox"]),
                detection["modelVersion"], detection["reviewStatus"],
                detection["alertRecommendation"],
            ),
        )
        connection.commit()
        return int(cursor.lastrowid)


def list_detections(limit: int = 100) -> list[dict[str, Any]]:
    with closing(_connect()) as connection:
        rows = connection.execute(
            "SELECT * FROM detections ORDER BY id DESC LIMIT ?", (limit,)
        ).fetchall()
    return [
        {
            "id": row["id"],
            "className": row["class_name"],
            "category": row["category"],
            "confidence": row["confidence"],
            "timestamp": row["timestamp"],
            "boundingBox": json.loads(row["bounding_box"]),
            "modelVersion": row["model_version"],
            "reviewStatus": row["review_status"],
            "alertRecommendation": row["alert_recommendation"],
        }
        for row in rows
    ]

