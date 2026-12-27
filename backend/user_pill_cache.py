"""Per-user tablet cache folder, NLP/voice medicine extractor & fast /api/hub/voice-turn engine."""
from __future__ import annotations

import inspect
import json
import re
import sqlite3
import time
from pathlib import Path
from typing import Any, Callable, Optional

# --- OWNER_SID_LOCK_V1 ---
# --- ENCRYPTED_DB_STORAGE_V1 ---
import asyncio
from fastapi import FastAPI, HTTPException, Request
from backend.community_store import _DbCtx
from backend.security import (
    decrypt_json_payload as _decrypt_json_payload,
    encrypt_json_payload as _encrypt_json_payload,
    get_session_id as _get_session_id,
)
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
    s = re.sub(r"\b\d+(\.\d+)?\s*(mg|mcg|g|ml|iu|%)\b", "", s)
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

# Ordered longest/most-specific first so spoken prompts like "Dolo and vitamin tablets" always resolve cleanly
_NLP_MED_CATALOG: list[tuple[tuple[str, ...], str, list[str], str]] = [
    (("dolo 650", "dolo650"), "Dolo 650", ["Paracetamol 650mg"], "tablet"),
    (("dolo 500", "dolo500"), "Dolo 500", ["Paracetamol 500mg"], "tablet"),
    (("dolo", "డోలో", "डोलो", "டோலோ"), "Dolo 650", ["Paracetamol 650mg"], "tablet"),
    (("crocin advance", "crocin 650"), "Crocin Advance", ["Paracetamol 500mg"], "tablet"),
    (("crocin 500", "crocin", "క్రోసిన్", "क्रोसिन", "குரோசின்"), "Crocin 500", ["Paracetamol 500mg"], "tablet"),
    (("calpol",), "Calpol", ["Paracetamol 500mg"], "tablet"),
    (("paracetamol", "acetaminophen", "pcm", "పారాసిటమాల్", "पैरासिटामोल", "பாராசிட்டமால்"), "Paracetamol", ["Paracetamol"], "tablet"),
    (("combiflam",), "Combiflam", ["Ibuprofen", "Paracetamol"], "tablet"),
    (("saridon",), "Saridon", ["Paracetamol", "Propyphenazone", "Caffeine"], "tablet"),
    (("augmentin 625", "augmentin"), "Augmentin 625 Duo", ["Amoxicillin", "Clavulanic Acid"], "tablet"),
    (("amoxicillin", "amoxycillin"), "Amoxicillin", ["Amoxicillin"], "capsule"),
    (("azithromycin", "azithral"), "Azithromycin", ["Azithromycin"], "tablet"),
    (("ecosprin 150",), "Ecosprin 150", ["Aspirin 150mg"], "tablet"),
    (("ecosprin 75", "ecosprin"), "Ecosprin 75", ["Aspirin 75mg"], "tablet"),
    (("aspirin", "disprin", "ఆస్పిరిన్", "एस्पिरिन", "ஆஸ்பிரின்"), "Aspirin", ["Aspirin"], "tablet"),
    (("warfarin", "acitrom"), "Warfarin", ["Warfarin"], "tablet"),
    (("clopidogrel", "clopilet", "plavix"), "Clopidogrel", ["Clopidogrel"], "tablet"),
    (("ibuprofen", "brufen"), "Ibuprofen", ["Ibuprofen"], "tablet"),
    (("diclofenac", "voveran", "zerodol"), "Diclofenac", ["Diclofenac"], "tablet"),
    (("metformin", "glycomet"), "Metformin", ["Metformin"], "tablet"),
    (("atorvastatin", "atorva", "lipitor"), "Atorvastatin", ["Atorvastatin"], "tablet"),
    (("amlodipine", "amlong"), "Amlodipine", ["Amlodipine"], "tablet"),
    (("telmisartan", "telma"), "Telmisartan", ["Telmisartan"], "tablet"),
    (("thyronorm", "eltroxin", "levothyroxine"), "Thyronorm", ["Levothyroxine"], "tablet"),
    (("pan d", "pan-d"), "Pan-D", ["Pantoprazole", "Domperidone"], "capsule"),
    (("pan 40", "pantoprazole", "pantocid"), "Pantoprazole 40", ["Pantoprazole"], "tablet"),
    (("omeprazole", "omez"), "Omeprazole", ["Omeprazole"], "capsule"),
    (("cetirizine", "cetzine", "okacet"), "Cetirizine", ["Cetirizine"], "tablet"),
    (("montair", "montelukast"), "Montair LC", ["Montelukast", "Levocetirizine"], "tablet"),
    (("allegra", "fexofenadine"), "Allegra", ["Fexofenadine"], "tablet"),
    (("vitamin d3", "vitamin d", "vit d3", "vit d", "cholecalciferol"), "Vitamin D3", ["Cholecalciferol (Vitamin D3)"], "capsule"),
    (("vitamin b12", "vit b12", "b12", "neurobion", "methylcobalamin"), "Vitamin B12", ["Methylcobalamin (Vitamin B12)"], "tablet"),
    (("vitamin c", "vit c", "limcee", "ascorbic acid"), "Vitamin C", ["Ascorbic Acid (Vitamin C)"], "tablet"),
    (("becosules", "vitamin b complex", "b complex", "b-complex"), "Becosules", ["Vitamin B-Complex", "Vitamin C"], "capsule"),
    (("zincovit",), "Zincovit", ["Multivitamin", "Zinc"], "tablet"),
    (("multivitamin", "multi vitamin", "vitamin tablets", "vitamin tablet", "vitamin pills", "vitamin pill", "vitamins", "vitamin", "విటమిన్", "विटामिन", "வைட்டமின்"), "Vitamin Tablets", ["Multivitamin"], "tablet"),
    (("shelcal", "calcium tablet", "calcium tablets", "calcium", "కాల్షియం", "कैल्शियम", "கால்சியம்"), "Calcium Tablet", ["Calcium", "Vitamin D3"], "tablet"),
    (("iron tablet", "iron tablets", "folic acid", "orofer", "autrin", "iron supplement"), "Iron & Folic Acid", ["Ferrous Ascorbate", "Folic Acid"], "tablet"),
    (("omega 3", "omega-3", "fish oil"), "Omega-3", ["Omega-3 Fatty Acids"], "capsule"),
    (("zinc tablet", "zinc tablets", "zinc"), "Zinc Tablet", ["Zinc"], "tablet"),
]

_NAME_STOPWORDS = {
    "taking", "using", "having", "eating", "asking", "trying", "feeling", "suffering",
    "checking", "looking", "testing", "calling", "speaking", "talking", "telling",
    "diabetic", "pregnant", "allergic", "sick", "fine", "good", "okay", "ok", "done",
    "not", "on", "in", "at", "from", "here", "there", "sorry", "ready", "new",
    "student", "patient", "doctor", "user", "guest", "male", "female", "indian",
    "dolo", "crocin", "vitamin", "tablet", "tablets", "medicine", "medicines",
    "aspirin", "warfarin", "paracetamol", "calcium", "iron", "metformin", "also",
    "just", "very", "really", "currently", "daily", "today", "now", "going", "want",
}

_FOLLOWUP_PRICE_CUES = (
    "cheap", "cheaper", "price", "cost", "substitute", "alternative", "rs", "rupee",
    "सस्त", "दाम", "कीमत", "తక్కువ", "ధర", "மலிவு", "விலை",
)

_HUB_REPLY = {
    "en": {
        "greet_named": "Hi {name}! Your personal 3D hologram is ready. Tell me which tablets you take or tap Take Photo.",
        "user_added_safe": "{prefix}I added {meds} to your 3D hologram. No harmful clashes were found across your {total} {unit}.",
        "user_added_clash": "{prefix}Warning! Clash detected between {a} and {b}: {reason} Both are pulsing red on your 3D hologram. Please check with your doctor before taking them together.",
        "student_added": "Student mode: showing {meds} on a fresh 3D stage. It will reset automatically on your next question.",
        "unit_one": "tablet",
        "unit_many": "tablets",
        "fallback_help": "Tell me any Indian tablet names you are taking, like Dolo and vitamin tablets, or tap Take Photo.",
    },
    "hi": {
        "greet_named": "नमस्ते {name}! आपका पर्सनल 3D होलोग्राम तैयार है। अपनी दवाओं के नाम बोलें या फोटो खींचें।",
        "user_added_safe": "{prefix}मैंने {meds} को आपके 3D होलोग्राम में जोड़ दिया है। आपकी {total} दवाओं में कोई खतरा नहीं मिला।",
        "user_added_clash": "{prefix}सावधान! {a} और {b} के बीच टकराव मिला है: {reason} दोनों 3D होलोग्राम पर लाल रंग में दिख रहे हैं। डॉक्टर से सलाह लें।",
        "student_added": "स्टूडेंट मोड: {meds} नए 3D स्टेज पर दिख रहे हैं। अगली चैट पर यह अपने आप रीसेट हो जाएगा।",
        "unit_one": "दवा",
        "unit_many": "दवाएं",
        "fallback_help": "कृपया अपनी दवाओं के नाम बोलें, जैसे डोलो और विटामिन, या फोटो खींचें।",
    },
    "te": {
        "greet_named": "నమస్కారం {name}! మీ వ్యక్తిగత 3D హోలోగ్రామ్ సిద్ధంగా ఉంది. మీరు వేసుకునే మాత్రల పేర్లు చెప్పండి లేదా ఫోటో తీయండి.",
        "user_added_safe": "{prefix}{meds} మీ 3D హోలోగ్రామ్‌లో చేర్చాను. మీ {total} మాత్రల మధ్య ఎలాంటి ప్రమాదకర ఘర్షణ లేదు.",
        "user_added_clash": "{prefix}హెచ్చరిక! {a} మరియు {b} మధ్య ఘర్షణ ఉంది: {reason} రెండూ 3D హోలోగ్రామ్‌లో ఎరుపు రంగులో ఉన్నాయి. డాక్టర్‌ను సంప్రదించండి.",
        "student_added": "స్టూడెంట్ మోడ్: {meds} కొత్త 3D స్టేజ్‌లో చూపిస్తున్నాను. తర్వాతి ప్రశ్నకు ఇది రీసెట్ అవుతుంది.",
        "unit_one": "మాత్ర",
        "unit_many": "మాత్రలు",
        "fallback_help": "మీరు వేసుకునే మాత్రల పేర్లు చెప్పండి, ఉదాహరణకు డోలో మరియు విటమిన్, లేదా ఫోటో తీయండి.",
    },
    "ta": {
        "greet_named": "வணக்கம் {name}! உங்கள் தனிப்பட்ட 3D ஹோலோகிராம் தயார். நீங்கள் எடுக்கும் மாத்திரைகளைச் சொல்லுங்கள் அல்லது புகைப்படம் எடுங்கள்.",
        "user_added_safe": "{prefix}{meds} உங்கள் 3D ஹோலோகிராமில் சேர்க்கப்பட்டது. உங்கள் {total} மாத்திரைகளில் ஆபத்தான மோதல் இல்லை.",
        "user_added_clash": "{prefix}எச்சரிக்கை! {a} மற்றும் {b} இடையே மோதல் உள்ளது: {reason} இரண்டும் 3D ஹோலோகிராமில் சிவப்பு நிறத்தில் உள்ளன. மருத்துவரை அணுகவும்.",
        "student_added": "மாணவர் நிலை: {meds} புதிய 3D மேடையில் காட்டப்படுகிறது. அடுத்த கேள்விக்கு இது தானாக மீட்டமைக்கப்படும்.",
        "unit_one": "மாத்திரை",
        "unit_many": "மாத்திரைகள்",
        "fallback_help": "நீங்கள் எடுக்கும் மாத்திரைகளின் பெயர்களைச் சொல்லுங்கள், எ.கா. டோலோ மற்றும் வைட்டமின், அல்லது புகைப்படம் எடுங்கள்.",
    },
}


def _extract_person_name(text: str) -> Optional[str]:
    if not text:
        return None
    patterns = [
        r"(?:my name is|call me|i am called)\s+([A-Za-z]{2,20}(?:\s+[A-Za-z]{2,18})?)",
        r"(?:i am|i'm|this is)\s+([A-Z][a-z]{2,18})(?=\s*(?:,|and|taking|using|from|\.|$))",
        r"(?:मेरा नाम)\s+([^\s,।.!?]{2,20})",
        r"(?:నా పేరు)\s+([^\s,.!?]{2,20})",
        r"(?:என் பெயர்)\s+([^\s,.!?]{2,20})",
    ]
    for pat in patterns:
        m = re.search(pat, text, flags=re.I if "A-Z" not in pat else 0)
        if not m:
            continue
        raw = m.group(1).strip()
        words = raw.split()
        kept: list[str] = []
        for w in words[:2]:
            wl = w.lower()
            if wl in _NAME_STOPWORDS or any(ch.isdigit() for ch in w):
                break
            kept.append(w.title() if w.isascii() else w)
        if kept:
            return " ".join(kept)
    return None


def _extract_nlp_meds(text: str, source: str) -> list[dict[str, Any]]:
    if not text:
        return []
    low = text.lower()
    now_ts = int(time.time())
    found: list[dict[str, Any]] = []
    seen_display: set[str] = set()
    matched_spans: list[tuple[int, int]] = []

    def _overlaps(start: int, end: int) -> bool:
        return any(not (end <= s or start >= e) for s, e in matched_spans)

    for phrases, display_name, ingredients, dosage_form in _NLP_MED_CATALOG:
        if _norm_name(display_name) in seen_display:
            continue
        for ph in phrases:
            if ph.isascii():
                m = re.search(rf"(?<![a-z0-9]){re.escape(ph)}(?![a-z0-9])", low)
            else:
                idx = low.find(ph)
                m = (idx, idx + len(ph)) if idx != -1 else None
            if m is None:
                continue
            span = m.span() if hasattr(m, "span") else m
            if _overlaps(span[0], span[1]):
                continue
            matched_spans.append(span)
            seen_display.add(_norm_name(display_name))
            found.append({
                "name": display_name,
                "ingredients": list(ingredients),
                "dosage_form": dosage_form,
                "source": source,
                "added_at": now_ts,
            })
            break

    return found


def _split_first_sentence(text: str) -> tuple[str, str]:
    clean = re.sub(r"\s+", " ", (text or "").strip())
    if not clean:
        return "", ""
    m = re.search(r"([.!?।]+)\s+", clean)
    if m and m.end() <= 170:
        return clean[: m.end()].strip(), clean[m.end() :].strip()
    if len(clean) <= 150:
        return clean, ""
    cut = clean.rfind(" ", 0, 145)
    if cut < 40:
        cut = 145
    return clean[:cut].strip(), clean[cut:].strip()


class _SyncReq(BaseModel):
    mode: str = Field(default="user")
    display_name: Optional[str] = None
    tablets: list[str] = Field(default_factory=list)
    text: Optional[str] = None
    reset: bool = False
    source: str = "manual"


class _RemoveReq(BaseModel):
    name: str


class _VoiceTurnReq(BaseModel):
    user_key: str = "guest"
    mode: str = "user"
    display_name: Optional[str] = None
    question: str = ""
    language: str = "en"
    last_brand: Optional[str] = None
    reset: bool = False


def attach_user_pill_cache(
    app: FastAPI,
    db_path: Optional[Path] = None,
    extract_fn: Optional[Callable[..., list[dict]]] = None,
    canon_fn: Optional[Callable[[str], str]] = None,
    major_pairs: Optional[dict] = None,
    doctor_ask_fn: Optional[Callable[..., Any]] = None,
    doctor_req_cls: Optional[type] = None,
) -> None:
    canon = canon_fn or _default_canon
    pairs_map = major_pairs or _FALLBACK_MAJOR_PAIRS

    def _resolve_brand_entries(tablets: list[str], text: Optional[str], source: str) -> list[dict[str, Any]]:
        resolved: list[dict[str, Any]] = []
        seen: set[str] = set()
        seen_salts_for_generic: set[str] = set()
        now_ts = int(time.time())

        def _add_entry(entry: dict[str, Any]) -> None:
            nk = _norm_name(entry["name"])
            if not nk or nk in seen:
                return
            seen.add(nk)
            resolved.append(entry)

        con = sqlite3.connect(str(db_path)) if (db_path and Path(db_path).exists()) else None
        try:
            cur = con.cursor() if con else None

            # 1) Smart NLP + multilingual catalog extraction first (catches "Dolo", "vitamin tablets", etc.)
            if text:
                for nlp_item in _extract_nlp_meds(text, source):
                    _add_entry(nlp_item)
                    for ing in nlp_item.get("ingredients") or []:
                        seen_salts_for_generic.add(canon(ing))

            # 2) 242K Indian Brand SQLite DB extraction for additional specific Indian brands in text
            if text and cur and extract_fn:
                try:
                    found = extract_fn(cur, text, allow_single_word=True) or []
                    for item in found:
                        dname = (item.get("display_name") or item.get("name") or "").strip()
                        if not dname:
                            continue
                        nk = _norm_name(dname)
                        # Avoid duplicating e.g. "Dolo 650 Tablet" when "Dolo 650" is already added
                        if any(nk.startswith(existing) or existing.startswith(nk) for existing in seen):
                            continue
                        ings = [str(x).strip() for x in (item.get("ingredients") or []) if str(x).strip()]
                        _add_entry({
                            "name": dname,
                            "ingredients": ings or [dname],
                            "dosage_form": (item.get("dosage_form") or _guess_form(dname)).lower(),
                            "source": source,
                            "added_at": now_ts,
                        })
                except Exception:
                    pass

            # 3) Explicit tablet name array (from OCR, daily cabinet, or quick input)
            for raw_name in tablets:
                cleaned = re.sub(r"\s+", " ", (raw_name or "").strip())
                if not cleaned or len(cleaned) < 2:
                    continue
                nlp_hits = _extract_nlp_meds(cleaned, source)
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
                    if m_name and _norm_name(m_name) == _norm_name(cleaned):
                        dname = m_name
                    m_ings = [str(x).strip() for x in (matched_item.get("ingredients") or []) if str(x).strip()]
                    if m_ings:
                        ings = m_ings
                    if matched_item.get("dosage_form"):
                        dform = str(matched_item["dosage_form"]).lower()
                elif nlp_hits:
                    dname = cleaned if len(cleaned) > len(nlp_hits[0]["name"]) else nlp_hits[0]["name"]
                    ings = nlp_hits[0]["ingredients"]
                    dform = nlp_hits[0]["dosage_form"]

                _add_entry({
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

    def _init_pill_cache_schema(db: _DbCtx) -> None:
        db.execute(
            """
            CREATE TABLE IF NOT EXISTS user_pill_cache (
                user_key TEXT PRIMARY KEY,
                owner_sid TEXT NOT NULL DEFAULT '',
                payload_enc TEXT NOT NULL,
                updated_at INTEGER NOT NULL
            )
            """
        )

    def _storage_backend_name() -> str:
        with _DbCtx() as db:
            return "postgres" if db.is_pg else "sqlite"

    def _cache_exists(user_key: str) -> bool:
        safe = _safe_key(user_key)
        try:
            with _DbCtx() as db:
                _init_pill_cache_schema(db)
                row = db.execute("SELECT 1 FROM user_pill_cache WHERE user_key = ?", (safe,)).fetchone()
                return row is not None
        except Exception:
            return False

    def _read_user_cache(user_key: str) -> dict[str, Any]:
        safe = _safe_key(user_key)
        empty = {"user_key": safe, "owner_sid": "", "display_name": None, "tablets": [], "updated_at": None}
        try:
            with _DbCtx() as db:
                _init_pill_cache_schema(db)
                row = db.execute(
                    "SELECT owner_sid, payload_enc, updated_at FROM user_pill_cache WHERE user_key = ?",
                    (safe,),
                ).fetchone()
                if row:
                    data = _decrypt_json_payload(row[1])
                    if not isinstance(data, dict):
                        return empty
                    data.setdefault("user_key", safe)
                    data.setdefault("tablets", [])
                    if row[0] and not data.get("owner_sid"):
                        data["owner_sid"] = row[0]
                    if row[2] and not data.get("updated_at"):
                        data["updated_at"] = row[2]
                    return data
        except Exception:
            return empty
        return empty

    def _write_user_cache(user_key: str, payload: dict[str, Any]) -> None:
        safe = _safe_key(user_key)
        owner_sid = str(payload.get("owner_sid") or "")
        updated_at = int(payload.get("updated_at") or int(time.time()))
        enc_blob = _encrypt_json_payload(payload)
        with _DbCtx() as db:
            _init_pill_cache_schema(db)
            exists = db.execute("SELECT 1 FROM user_pill_cache WHERE user_key = ?", (safe,)).fetchone()
            if exists:
                db.execute(
                    "UPDATE user_pill_cache SET owner_sid = ?, payload_enc = ?, updated_at = ? WHERE user_key = ?",
                    (owner_sid, enc_blob, updated_at, safe),
                )
            else:
                db.execute(
                    "INSERT INTO user_pill_cache (user_key, owner_sid, payload_enc, updated_at) VALUES (?, ?, ?, ?)",
                    (safe, owner_sid, enc_blob, updated_at),
                )
            db.commit()

    def _delete_user_cache(user_key: str) -> None:
        safe = _safe_key(user_key)
        try:
            with _DbCtx() as db:
                _init_pill_cache_schema(db)
                db.execute("DELETE FROM user_pill_cache WHERE user_key = ?", (safe,))
                db.commit()
        except Exception:
            pass
        fp = _cache_file(safe)
        if fp.exists():
            try:
                fp.unlink()
            except Exception:
                pass

    def _assert_owner(existing: dict[str, Any], owner_sid: Optional[str]) -> None:
        stored = (existing.get("owner_sid") or "").strip()
        if stored and owner_sid and stored != owner_sid:
            raise HTTPException(status_code=403, detail="Access denied to another session's tablet cache.")

    def _sync_core(
        user_key: str,
        mode: str,
        display_name: Optional[str],
        tablets: list[str],
        text: Optional[str],
        reset: bool,
        source: str,
        owner_sid: Optional[str] = None,
    ) -> dict[str, Any]:
        safe = _safe_key(user_key)
        norm_mode = "student" if (mode or "").strip().lower() == "student" else "user"
        incoming = _resolve_brand_entries(tablets, text, source)

        if norm_mode == "student":
            light_items = [{**it, "status": "info", "alert_reason": ""} for it in incoming[:12]]
            return {
                "user_key": safe,
                "mode": "student",
                "display_name": None,
                "tablets": light_items,
                "newly_added": [it["name"] for it in light_items],
                "count": len(light_items),
                "collisions": [],
                "risk": "idle",
                "cached_on_disk": False,
                "compute_mode": "student-lightweight",
                "updated_at": int(time.time()),
            }

        existing = _read_user_cache(safe)
        _assert_owner(existing, owner_sid)
        merged: list[dict[str, Any]] = [] if reset else list(existing.get("tablets") or [])
        seen = {_norm_name(it.get("name", "")) for it in merged}
        newly_added: list[str] = []

        for it in incoming:
            nk = _norm_name(it["name"])
            if nk and nk not in seen:
                seen.add(nk)
                merged.append(it)
                newly_added.append(it["name"])

        merged = merged[-20:]
        final_name = (display_name or existing.get("display_name") or "").strip() or None
        updated_at = int(time.time())

        final_owner = existing.get("owner_sid") or owner_sid or ""
        if merged or reset or final_name:
            _write_user_cache(safe, {
                "user_key": safe,
                "owner_sid": final_owner,
                "display_name": final_name,
                "tablets": merged,
                "updated_at": updated_at,
            })

        enriched, collisions, risk = _compute_collisions(merged)
        return {
            "user_key": safe,
            "mode": "user",
            "display_name": final_name,
            "tablets": enriched,
            "newly_added": newly_added if newly_added else [it["name"] for it in incoming],
            "count": len(enriched),
            "collisions": collisions,
            "risk": risk,
            "cached_on_disk": _cache_exists(safe),
            "encrypted_at_rest": True,
            "storage": _storage_backend_name(),
            "compute_mode": "full-collision",
            "updated_at": updated_at,
        }

    @app.get("/api/user-pill-cache/{user_key}")
    async def get_user_pill_cache(user_key: str, request: Request):
        safe = _safe_key(user_key)
        raw = await asyncio.to_thread(_read_user_cache, safe)
        _assert_owner(raw, _get_session_id(request))
        enriched, collisions, risk = _compute_collisions(raw.get("tablets") or [])
        return {
            "user_key": safe,
            "mode": "user",
            "display_name": raw.get("display_name"),
            "tablets": enriched,
            "count": len(enriched),
            "collisions": collisions,
            "risk": risk,
            "cached_on_disk": _cache_exists(safe),
            "encrypted_at_rest": True,
            "storage": _storage_backend_name(),
            "compute_mode": "full-collision",
            "updated_at": raw.get("updated_at"),
        }

    @app.post("/api/user-pill-cache/{user_key}/sync")
    async def sync_user_pill_cache(user_key: str, req: _SyncReq, request: Request):
        return await asyncio.to_thread(
            _sync_core,
            user_key=user_key,
            mode=req.mode,
            display_name=req.display_name,
            tablets=req.tablets,
            text=req.text,
            reset=req.reset,
            source=req.source,
            owner_sid=_get_session_id(request),
        )

    @app.post("/api/user-pill-cache/{user_key}/remove")
    async def remove_user_pill(user_key: str, req: _RemoveReq, request: Request):
        safe = _safe_key(user_key)
        sid = _get_session_id(request)
        existing = await asyncio.to_thread(_read_user_cache, safe)
        _assert_owner(existing, sid)
        target = _norm_name(req.name)
        kept = [it for it in (existing.get("tablets") or []) if _norm_name(it.get("name", "")) != target]
        updated_at = int(time.time())
        _write_user_cache(safe, {
            "user_key": safe,
            "owner_sid": existing.get("owner_sid") or sid,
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
            "cached_on_disk": _cache_exists(safe),
            "encrypted_at_rest": True,
            "storage": _storage_backend_name(),
            "compute_mode": "full-collision",
            "updated_at": updated_at,
        }

    @app.delete("/api/user-pill-cache/{user_key}")
    async def clear_user_pill_cache(user_key: str, request: Request):
        safe = _safe_key(user_key)
        existing = await asyncio.to_thread(_read_user_cache, safe)
        _assert_owner(existing, _get_session_id(request))
        await asyncio.to_thread(_delete_user_cache, safe)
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

    @app.post("/api/hub/voice-turn")
    async def hub_voice_turn(req: _VoiceTurnReq, request: Request):
        sid = _get_session_id(request)
        """Low-latency unified voice/prompt turn: personalizes name, updates 3D hologram, and replies in 1 round-trip."""
        t0 = time.perf_counter()
        lang = req.language if req.language in _HUB_REPLY else "en"
        msg_pack = _HUB_REPLY[lang]
        q_raw = (req.question or "").strip()
        q_low = q_raw.lower()
        norm_mode = "student" if (req.mode or "").strip().lower() == "student" else "user"

        detected_name = _extract_person_name(q_raw) if norm_mode == "user" else None
        effective_name = detected_name or (req.display_name if norm_mode == "user" else None)

        # Scope voice personal keys safely per session so two different users named 'Ravi' never collide
        active_key = req.user_key
        if norm_mode == "user" and detected_name and _safe_key(req.user_key).startswith("guest"):
            active_key = _safe_key(f"voice_{detected_name}_{sid[:8]}")
        if norm_mode == "user":
            existing_chk = await asyncio.to_thread(_read_user_cache, active_key)
            if existing_chk.get("owner_sid") and existing_chk.get("owner_sid") != sid:
                active_key = _safe_key(f"{active_key}_{sid[:8]}")

        sync_res = await asyncio.to_thread(
            _sync_core,
            user_key=active_key,
            mode=norm_mode,
            display_name=effective_name,
            tablets=[],
            text=q_raw,
            reset=(norm_mode == "student") or req.reset,
            source="voice-turn",
            owner_sid=sid,
        )

        mentioned = sync_res.get("newly_added") or []
        asks_price_or_sub = any(k in q_low for k in _FOLLOWUP_PRICE_CUES)
        on_topic = True
        last_brand = mentioned[-1] if mentioned else req.last_brand
        reply = ""

        # Route 1: Price/substitute inquiry -> use existing 242K doctor_ask in-process
        if asks_price_or_sub and doctor_ask_fn and doctor_req_cls:
            try:
                doc_out = doctor_ask_fn(doctor_req_cls(question=q_raw, language=lang, last_brand=last_brand))
                if inspect.isawaitable(doc_out):
                    doc_out = await doc_out
                if isinstance(doc_out, dict) and doc_out.get("reply"):
                    reply = str(doc_out["reply"])
                    on_topic = bool(doc_out.get("on_topic", True))
                    last_brand = doc_out.get("last_brand") or last_brand
            except Exception:
                pass

        # Route 2: User mentioned tablets -> instant personalized confirmation + live collision alert
        if not reply and mentioned:
            meds_str = ", ".join(mentioned)
            prefix = f"{sync_res['display_name']}, " if (norm_mode == "user" and sync_res.get("display_name")) else ""
            if norm_mode == "student":
                reply = msg_pack["student_added"].format(meds=meds_str)
            elif sync_res["collisions"]:
                c0 = sync_res["collisions"][0]
                reply = msg_pack["user_added_clash"].format(
                    prefix=prefix, a=c0["a"], b=c0["b"], reason=c0["reason"]
                )
            else:
                total = sync_res["count"]
                unit = msg_pack["unit_one"] if total == 1 else msg_pack["unit_many"]
                reply = msg_pack["user_added_safe"].format(
                    prefix=prefix, meds=meds_str, total=total, unit=unit
                )

        # Route 3: User introduced themselves by voice without naming tablets yet
        if not reply and detected_name:
            reply = msg_pack["greet_named"].format(name=detected_name)

        # Route 4: General question / greeting / off-topic -> delegate to existing doctor_ask in-process
        if not reply and doctor_ask_fn and doctor_req_cls:
            try:
                doc_out = doctor_ask_fn(doctor_req_cls(question=q_raw, language=lang, last_brand=last_brand))
                if inspect.isawaitable(doc_out):
                    doc_out = await doc_out
                if isinstance(doc_out, dict) and doc_out.get("reply"):
                    reply = str(doc_out["reply"])
                    on_topic = bool(doc_out.get("on_topic", True))
                    last_brand = doc_out.get("last_brand") or last_brand
            except Exception:
                pass

        if not reply:
            reply = msg_pack["fallback_help"]

        first_sentence, rest_text = _split_first_sentence(reply)
        latency_ms = round((time.perf_counter() - t0) * 1000, 1)

        return {
            **sync_res,
            "detected_name": detected_name,
            "reply": reply,
            "first_sentence": first_sentence,
            "rest_text": rest_text,
            "on_topic": on_topic,
            "last_brand": last_brand,
            "latency_ms": latency_ms,
        }
