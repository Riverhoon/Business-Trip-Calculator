import json
import os
import sqlite3
from contextlib import closing
from uuid import UUID
from fastapi import FastAPI
from pydantic import BaseModel, Field, constr

DraftText = constr(strict=True, max_length=256)
DB_PATH = "/workspace/data/app.db"
def get_db():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH, timeout=10)
    conn.row_factory = sqlite3.Row
    return conn
def init_db():
    with closing(get_db()) as conn, conn:
        conn.execute("""CREATE TABLE IF NOT EXISTS items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP)""")
        conn.execute("""CREATE TABLE IF NOT EXISTS reports (
            browser_key TEXT PRIMARY KEY,
            snapshot TEXT NOT NULL,
            updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )""")
class Common(BaseModel):
    title: DraftText
    date: DraftText
    origin: DraftText
    destination: DraftText
    distance: DraftText
    fuel: DraftText
    toll: DraftText
    allowance: DraftText
    days: DraftText
    efficiency: DraftText
class Traveler(BaseModel):
    id: DraftText
    name: DraftText
    outbound: DraftText
    returnFare: DraftText
    cardParking: DraftText
    rental: DraftText
    lodging: DraftText
    meals: DraftText
    taxi: DraftText
    parking: DraftText
    notes: DraftText
class Report(BaseModel):
    common: Common
    travelers: list[Traveler] = Field(max_length=100)
app = FastAPI()
init_db()
@app.get("/api/health")
def health():
    return {"ok": True}
@app.get("/api/report/{key}")
def get_report(key: UUID):
    with closing(get_db()) as conn:
        row = conn.execute(
            "SELECT snapshot FROM reports WHERE browser_key = ?", (str(key),)
        ).fetchone()
    return json.loads(row["snapshot"]) if row else None
@app.put("/api/report/{key}")
def put_report(key: UUID, report: Report):
    # Pydantic validates the complete snapshot; numeric drafts stay as strings.
    snapshot = report.model_dump() if hasattr(report, "model_dump") else report.dict()
    with closing(get_db()) as conn, conn:
        conn.execute(
            """INSERT INTO reports (browser_key, snapshot, updated_at)
               VALUES (?, ?, CURRENT_TIMESTAMP)
               ON CONFLICT(browser_key) DO UPDATE SET
                   snapshot = excluded.snapshot,
                   updated_at = CURRENT_TIMESTAMP""",
            (str(key), json.dumps(snapshot, ensure_ascii=False)),
        )
    return snapshot
