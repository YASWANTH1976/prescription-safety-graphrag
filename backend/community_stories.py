"""Opt-in public community patient stories & daily routines (PostgreSQL + SQLite safe)."""
from __future__ import annotations

import hashlib
from datetime import datetime, timezone
# --- STORY_OWNER_SID_V1 ---
from fastapi import APIRouter, HTTPException, Query, Request
from backend.security import get_session_id as _get_session_id
from pydantic import BaseModel, Field

from backend.community_store import _DbCtx

stories_router = APIRouter()


def _utc_now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def _hash_identity(raw: str) -> str:
    return hashlib.sha256((raw or "").strip().lower().encode("utf-8")).hexdigest()[:32]


def _init_stories_schema() -> None:
    with _DbCtx() as db:
        id_col = "SERIAL PRIMARY KEY" if db.is_pg else "INTEGER PRIMARY KEY AUTOINCREMENT"
        db.execute(
            f"""
            CREATE TABLE IF NOT EXISTS community_public_stories (
                id {id_col},
                identity_hash TEXT NOT NULL UNIQUE,
                display_name TEXT NOT NULL,
                city TEXT NOT NULL DEFAULT '',
                role TEXT NOT NULL DEFAULT 'patient',
                language TEXT NOT NULL DEFAULT 'en',
                daily_routine TEXT NOT NULL DEFAULT '',
                feedback_note TEXT NOT NULL DEFAULT '',
                rating INTEGER NOT NULL DEFAULT 5,
                is_public INTEGER NOT NULL DEFAULT 0,
                owner_sid TEXT NOT NULL DEFAULT '',
                updated_at TEXT NOT NULL
            )
            """
        )
        try:
            db.execute("SELECT owner_sid FROM community_public_stories LIMIT 1")
        except Exception:
            db.execute("ALTER TABLE community_public_stories ADD COLUMN owner_sid TEXT NOT NULL DEFAULT ''")
        db.commit()


class PublicStoryReq(BaseModel):
    identity_key: str = Field(..., min_length=2, max_length=160)
    display_name: str = Field(..., min_length=1, max_length=80)
    city: str = Field(default="", max_length=80)
    role: str = Field(default="patient", max_length=40)
    language: str = Field(default="en", max_length=10)
    daily_routine: str = Field(default="", max_length=260)
    feedback_note: str = Field(default="", max_length=400)
    rating: int = Field(default=5, ge=1, le=5)
    is_public: bool = False


@stories_router.post("/api/community/public-optin")
def upsert_public_story(req: PublicStoryReq, request: Request):
    _init_stories_schema()
    sid = _get_session_id(request)
    ihash = _hash_identity(req.identity_key)
    dname = req.display_name.strip()[:80]
    city = req.city.strip()[:80]
    role = req.role.strip().lower()
    if role not in {"patient", "caregiver", "student", "pharmacist", "doctor", "other"}:
        role = "patient"
    lang = req.language if req.language in {"en", "hi", "te", "ta"} else "en"
    routine = req.daily_routine.strip()[:260]
    note = req.feedback_note.strip()[:400]
    is_pub = 1 if req.is_public else 0
    now = _utc_now()

    with _DbCtx() as db:
        cur = db.execute("SELECT id, owner_sid FROM community_public_stories WHERE identity_hash = ?", (ihash,))
        row = cur.fetchone()
        if row:
            existing_owner = (row[1] or "").strip()
            if existing_owner and existing_owner != sid:
                raise HTTPException(status_code=403, detail="Cannot edit another user's community story.")
            db.execute(
                """
                UPDATE community_public_stories
                SET display_name = ?, city = ?, role = ?, language = ?,
                    daily_routine = ?, feedback_note = ?, rating = ?, is_public = ?, owner_sid = ?, updated_at = ?
                WHERE id = ?
                """,
                (dname, city, role, lang, routine, note, int(req.rating), is_pub, existing_owner or sid, now, row[0]),
            )
        else:
            db.execute(
                """
                INSERT INTO community_public_stories
                    (identity_hash, display_name, city, role, language, daily_routine, feedback_note, rating, is_public, owner_sid, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (ihash, dname, city, role, lang, routine, note, int(req.rating), is_pub, sid, now),
            )
        db.commit()

    return {
        "ok": True,
        "is_public": bool(is_pub),
        "display_name": dname,
        "updated_at": now,
    }


@stories_router.get("/api/community/top-patients")
def get_top_patients(limit: int = Query(default=10, ge=1, le=20)):
    _init_stories_schema()
    with _DbCtx() as db:
        total_willing = db.execute(
            "SELECT COUNT(*) FROM community_public_stories WHERE is_public = 1"
        ).fetchone()[0]
        cur = db.execute(
            """
            SELECT display_name, city, role, language, daily_routine, feedback_note, rating, updated_at
            FROM community_public_stories
            WHERE is_public = 1
            ORDER BY
                (CASE WHEN LENGTH(TRIM(feedback_note)) > 0 THEN 2 ELSE 0 END
                 + CASE WHEN LENGTH(TRIM(daily_routine)) > 0 THEN 2 ELSE 0 END) DESC,
                rating DESC,
                updated_at DESC
            LIMIT ?
            """,
            (limit,),
        )
        rows = cur.fetchall()

    items = [
        {
            "display_name": r[0],
            "city": r[1],
            "role": r[2],
            "language": r[3],
            "daily_routine": r[4],
            "feedback_note": r[5],
            "rating": int(r[6] or 5),
            "updated_at": r[7],
        }
        for r in rows
    ]
    return {
        "total_willing": int(total_willing or 0),
        "items": items,
    }
