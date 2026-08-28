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
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS emergency_contacts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                role TEXT NOT NULL,
                phone TEXT NOT NULL,
                language TEXT NOT NULL DEFAULT 'Tamil + English',
                enabled INTEGER NOT NULL DEFAULT 1,
                priority INTEGER NOT NULL DEFAULT 1,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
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


def list_contacts() -> list[dict[str, Any]]:
    with closing(_connect()) as connection:
        rows = connection.execute(
            """
            SELECT id, name, role, phone, language, enabled, priority
            FROM emergency_contacts
            ORDER BY priority ASC, id ASC
            """
        ).fetchall()
    return [
        {
            "id": row["id"],
            "name": row["name"],
            "role": row["role"],
            "phone": row["phone"],
            "language": row["language"],
            "enabled": bool(row["enabled"]),
            "priority": row["priority"],
        }
        for row in rows
    ]


def create_contact(contact: dict[str, Any]) -> dict[str, Any]:
    with closing(_connect()) as connection:
        cursor = connection.execute(
            """
            INSERT INTO emergency_contacts (
                name, role, phone, language, enabled, priority
            ) VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                contact["name"], contact["role"], contact["phone"],
                contact["language"], int(contact["enabled"]), contact["priority"],
            ),
        )
        connection.commit()
        contact_id = int(cursor.lastrowid)
    return {"id": contact_id, **contact}


def update_contact(contact_id: int, contact: dict[str, Any]) -> dict[str, Any] | None:
    with closing(_connect()) as connection:
        cursor = connection.execute(
            """
            UPDATE emergency_contacts
            SET name = ?, role = ?, phone = ?, language = ?, enabled = ?, priority = ?
            WHERE id = ?
            """,
            (
                contact["name"], contact["role"], contact["phone"],
                contact["language"], int(contact["enabled"]), contact["priority"],
                contact_id,
            ),
        )
        connection.commit()
        if cursor.rowcount == 0:
            return None
    return {"id": contact_id, **contact}


def delete_contact(contact_id: int) -> bool:
    with closing(_connect()) as connection:
        cursor = connection.execute(
            "DELETE FROM emergency_contacts WHERE id = ?", (contact_id,)
        )
        connection.commit()
        return cursor.rowcount > 0
