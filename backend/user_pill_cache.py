"""Per-user tablet cache folder & dynamic N-pill collision engine (User vs Student mode)."""
from __future__ import annotations

import json
import re
import sqlite3
import time
from pathlib import Path
from typing import Any, Callable, Optional

from fastapi import FastAPI
from pydantic import BaseModel, Field

CACHE_DIR = Path(__file__).resolve().parent / "data" / "user_pill_cache"
CACHE_DIR.mkdir(parents=True, exist_ok=True)


def _safe_key(raw: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9_-]+", "_", (raw or "").strip().lower()).strip("_")
    return (cleaned or "guest")[:64]


def _cache_file(user_key: str) -> Path:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    return CACHE_DIR / f"{_safe_key(user_key)}.json"


def _norm_name(name: str) -> str:
    return re.sub(r"\s+", " ", (name or "").strip()).lower()


def _guess_form(name: str) -> str:
    low = (name or "").lower()
    if any(k in low for k in ("syrup", "susp", "drop", "liquid", "oral sol")):
        return "syrup"
    if any(k in low for k in ("cap", "capsule")):
        return "capsule"
    if any(k in low for k in ("inj", "injection", "vial")):
        return "injection"
    if any(k in low for k in ("gel", "cream", "oint", "lotion")):
        return "ointment"
    return "tablet"


def _default_canon(salt: str) -> str:
    s = re.sub(r"\([^)]*\)", "", (salt or "").lower())
    s = re.sub(r"\d+(\.\d+)?\s*(mg|mcg|g|ml|iu|%)", "", s)
    s = re.sub(r"[^a-z0-9]+", " ", s).strip()
    aliases = {
        "acetaminophen": "paracetamol",
        "acetylsalicylic acid": "aspirin",
        "amoxycillin": "amoxicillin",
    }
    return aliases.get(s, s)


_FALLBACK_MAJOR_PAIRS: dict[frozenset[str], str] = {
    frozenset({"warfarin", "aspirin"}): "High risk of internal bleeding when combined.",
    frozenset({"warfarin", "ibuprofen"}): "NSAIDs with Warfarin sharply increase bleeding risk.",
    frozenset({"warfarin", "diclofenac"}): "NSAIDs with Warfarin sharply increase bleeding risk.",
    frozenset({"aspirin", "ibuprofen"}): "Dual NSAID/antiplatelet overlap raises GI bleed risk.",
    frozenset({"aspirin", "clopidogrel"}): "Dual antiplatelet therapy increases bleeding risk unless doctor-prescribed.",
    frozenset({"sildenafil", "nitroglycerin"}): "Severe dangerous drop in blood pressure.",
    frozenset({"metformin", "alcohol"}): "Increased lactic acidosis risk.",
}


class _SyncReq(BaseModel):
    mode: str = Field(default="user")
    display_name: Optional[str] = None
    tablets: list[str] = Field(default_factory=list)
    text: Optional[str] = None
    reset: bool = False
    source: str = "manual"


class _RemoveReq(BaseModel):
    name: str


def attach_user_pill_cache(
    app: FastAPI,
    db_path: Optional[Path] = None,
    extract_fn: Optional[Callable[..., list[dict]]] = None,
    canon_fn: Optional[Callable[[str], str]] = None,
    major_pairs: Optional[dict] = None,
) -> None:
    canon = canon_fn or _default_canon
    pairs_map = major_pairs or _FALLBACK_MAJOR_PAIRS

    def _resolve_brand_entries(tablets: list[str], text: Optional[str], source: str) -> list[dict[str, Any]]:
        resolved: list[dict[str, Any]] = []
        seen: set[str] = set()
        now_ts = int(time.time())

        con = sqlite3.connect(str(db_path)) if (db_path and Path(db_path).exists()) else None
        try:
            cur = con.cursor() if con else None

            if text and cur and extract_fn:
                try:
                    found = extract_fn(cur, text, allow_single_word=True) or []
                    for item in found:
                        dname = (item.get("display_name") or item.get("name") or "").strip()
                        if not dname:
                            continue
                        nk = _norm_name(dname)
                        if nk in seen:
                            continue
                        seen.add(nk)
                        ings = [str(x).strip() for x in (item.get("ingredients") or []) if str(x).strip()]
                        resolved.append({
                            "name": dname,
                            "ingredients": ings or [dname],
                            "dosage_form": (item.get("dosage_form") or _guess_form(dname)).lower(),
                            "source": source,
                            "added_at": now_ts,
                        })
                except Exception:
                    pass

            for raw_name in tablets:
                cleaned = re.sub(r"\s+", " ", (raw_name or "").strip())
                if not cleaned or len(cleaned) < 2:
                    continue
                matched_item = None
                if cur and extract_fn:
                    try:
                        hits = extract_fn(cur, cleaned, allow_single_word=True) or []
                        if hits:
                            matched_item = hits[0]
                    except Exception:
                        matched_item = None

                dname = cleaned
                ings = [cleaned]
                dform = _guess_form(cleaned)
                if matched_item:
                    m_name = (matched_item.get("display_name") or "").strip()
                    # Keep user's exact typed brand if matched brand is very similar, else use canonical display
                    if m_name and _norm_name(m_name) == _norm_name(cleaned):
                        dname = m_name
                    m_ings = [str(x).strip() for x in (matched_item.get("ingredients") or []) if str(x).strip()]
                    if m_ings:
                        ings = m_ings
                    if matched_item.get("dosage_form"):
                        dform = str(matched_item["dosage_form"]).lower()

                nk = _norm_name(dname)
                if nk in seen:
                    continue
                seen.add(nk)
                resolved.append({
                    "name": dname,
                    "ingredients": ings,
                    "dosage_form": dform,
                    "source": source,
                    "added_at": now_ts,
                })
        finally:
            if con:
                con.close()

        return resolved

    def _compute_collisions(items: list[dict[str, Any]]) -> tuple[list[dict[str, Any]], list[dict[str, Any]], str]:
        enriched = []
        salt_sets: list[set[str]] = []
        for it in items:
            copy_it = dict(it)
            copy_it["status"] = "safe"
            copy_it["alert_reason"] = ""
            enriched.append(copy_it)
            s_set = {canon(x) for x in (it.get("ingredients") or [it.get("name", "")]) if canon(x)}
            salt_sets.append(s_set)

        collisions: list[dict[str, Any]] = []
        n = len(enriched)
        for i in range(n):
            for j in range(i + 1, n):
                overlap = salt_sets[i] & salt_sets[j]
                if overlap:
                    salt_label = sorted(overlap)[0].title()
                    reason = f"Duplicate active salt ({salt_label}) — overdose risk."
                    collisions.append({
                        "a": enriched[i]["name"],
                        "b": enriched[j]["name"],
                        "type": "duplicate_salt",
                        "severity": "HIGH",
                        "reason": reason,
                    })
                    enriched[i]["status"] = "danger"
                    enriched[j]["status"] = "danger"
                    if not enriched[i]["alert_reason"]:
                        enriched[i]["alert_reason"] = reason
                    if not enriched[j]["alert_reason"]:
                        enriched[j]["alert_reason"] = reason
                    continue

                found_reason = None
                for sx in salt_sets[i]:
                    for sy in salt_sets[j]:
                        r = pairs_map.get(frozenset({sx, sy})) or _FALLBACK_MAJOR_PAIRS.get(frozenset({sx, sy}))
                        if r:
                            found_reason = str(r)
                            break
                    if found_reason:
                        break

                if found_reason:
                    collisions.append({
                        "a": enriched[i]["name"],
                        "b": enriched[j]["name"],
                        "type": "interaction",
                        "severity": "HIGH",
                        "reason": found_reason,
                    })
                    enriched[i]["status"] = "danger"
                    enriched[j]["status"] = "danger"
                    if not enriched[i]["alert_reason"]:
                        enriched[i]["alert_reason"] = found_reason
                    if not enriched[j]["alert_reason"]:
                        enriched[j]["alert_reason"] = found_reason

        risk = "danger" if collisions else ("safe" if enriched else "idle")
        return enriched, collisions, risk

    def _read_user_cache(user_key: str) -> dict[str, Any]:
        fp = _cache_file(user_key)
        if not fp.exists():
            return {"user_key": _safe_key(user_key), "display_name": None, "tablets": [], "updated_at": None}
        try:
            data = json.loads(fp.read_text(encoding="utf-8"))
            if not isinstance(data, dict):
                raise ValueError("Invalid cache payload")
            data.setdefault("tablets", [])
            return data
        except Exception:
            return {"user_key": _safe_key(user_key), "display_name": None, "tablets": [], "updated_at": None}

    def _write_user_cache(user_key: str, payload: dict[str, Any]) -> None:
        fp = _cache_file(user_key)
        tmp = fp.with_suffix(".tmp")
        tmp.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
        tmp.replace(fp)

    @app.get("/api/user-pill-cache/{user_key}")
    async def get_user_pill_cache(user_key: str):
        safe = _safe_key(user_key)
        raw = _read_user_cache(safe)
        enriched, collisions, risk = _compute_collisions(raw.get("tablets") or [])
        return {
            "user_key": safe,
            "mode": "user",
            "display_name": raw.get("display_name"),
            "tablets": enriched,
            "count": len(enriched),
            "collisions": collisions,
            "risk": risk,
            "cached_on_disk": _cache_file(safe).exists(),
            "compute_mode": "full-collision",
            "updated_at": raw.get("updated_at"),
        }

    @app.post("/api/user-pill-cache/{user_key}/sync")
    async def sync_user_pill_cache(user_key: str, req: _SyncReq):
        safe = _safe_key(user_key)
        mode = "student" if (req.mode or "").strip().lower() == "student" else "user"
        incoming = _resolve_brand_entries(req.tablets, req.text, req.source)

        # STUDENT MODE: stateless per chat, zero cache-folder writes, lightweight compute (no heavy collision scan)
        if mode == "student":
            light_items = [
                {**it, "status": "info", "alert_reason": ""}
                for it in incoming[:12]
            ]
            return {
                "user_key": safe,
                "mode": "student",
                "display_name": None,
                "tablets": light_items,
                "count": len(light_items),
                "collisions": [],
                "risk": "idle",
                "cached_on_disk": False,
                "compute_mode": "student-lightweight",
                "updated_at": int(time.time()),
            }

        # USER MODE: merge with cached tablets in backend/data/user_pill_cache/<user_key>.json
        existing = _read_user_cache(safe)
        merged: list[dict[str, Any]] = [] if req.reset else list(existing.get("tablets") or [])
        seen = {_norm_name(it.get("name", "")) for it in merged}

        for it in incoming:
            nk = _norm_name(it["name"])
            if nk and nk not in seen:
                seen.add(nk)
                merged.append(it)

        merged = merged[-20:]  # Keep cache compact & responsive
        display_name = (req.display_name or existing.get("display_name") or "").strip() or None
        updated_at = int(time.time())

        if merged or req.reset or display_name:
            _write_user_cache(safe, {
                "user_key": safe,
                "display_name": display_name,
                "tablets": merged,
                "updated_at": updated_at,
            })

        enriched, collisions, risk = _compute_collisions(merged)
        return {
            "user_key": safe,
            "mode": "user",
            "display_name": display_name,
            "tablets": enriched,
            "count": len(enriched),
            "collisions": collisions,
            "risk": risk,
            "cached_on_disk": _cache_file(safe).exists(),
            "compute_mode": "full-collision",
            "updated_at": updated_at,
        }

    @app.post("/api/user-pill-cache/{user_key}/remove")
    async def remove_user_pill(user_key: str, req: _RemoveReq):
        safe = _safe_key(user_key)
        existing = _read_user_cache(safe)
        target = _norm_name(req.name)
        kept = [it for it in (existing.get("tablets") or []) if _norm_name(it.get("name", "")) != target]
        updated_at = int(time.time())
        _write_user_cache(safe, {
            "user_key": safe,
            "display_name": existing.get("display_name"),
            "tablets": kept,
            "updated_at": updated_at,
        })
        enriched, collisions, risk = _compute_collisions(kept)
        return {
            "user_key": safe,
            "mode": "user",
            "display_name": existing.get("display_name"),
            "tablets": enriched,
            "count": len(enriched),
            "collisions": collisions,
            "risk": risk,
            "cached_on_disk": _cache_file(safe).exists(),
            "compute_mode": "full-collision",
            "updated_at": updated_at,
        }

    @app.delete("/api/user-pill-cache/{user_key}")
    async def clear_user_pill_cache(user_key: str):
        safe = _safe_key(user_key)
        fp = _cache_file(safe)
        if fp.exists():
            fp.unlink()
        return {
            "user_key": safe,
            "mode": "user",
            "display_name": None,
            "tablets": [],
            "count": 0,
            "collisions": [],
            "risk": "idle",
            "cached_on_disk": False,
        }
