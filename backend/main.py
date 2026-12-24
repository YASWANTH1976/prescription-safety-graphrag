import asyncio
import copy
import time
import uuid
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Literal

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from backend.core.clinical_rules import (
    build_daily_schedule,
    build_handoff_receipt,
    evaluate_patient_guardrails,
    evaluate_red_flag_symptoms,
)
from backend.core.explainer import generate_grounded_explanation
from backend.core.ocr import (
    MAX_IMAGE_BYTES,
    extract_medicines_from_image,
    normalize_image_bytes,
    resolve_mime_type,
)
from backend.core.openfda import fetch_fda_label
from backend.core.resilience import (
    ALL_CACHES,
    MetricsRegistry,
    SlidingWindowRateLimiter,
    analysis_cache,
    evidence_cache,
    stable_cache_key,
    tts_cache,
)
from backend.core.rxnorm import detect_duplicate_salts, resolve_medicine
from backend.core.safety_engine import analyze_prescription
from backend.core.tts import synthesize_speech
from backend.routes_patient import router as patient_router

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"

general_limiter = SlidingWindowRateLimiter(max_requests=60, window_seconds=60.0)
heavy_ai_limiter = SlidingWindowRateLimiter(max_requests=20, window_seconds=60.0)
metrics = MetricsRegistry()

HEAVY_AI_PATHS = {
    "/api/extract-prescription",
    "/api/analyze-prescription-image",
    "/api/analyze-and-explain",
}


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Create shared pooled HTTP client and AI concurrency semaphore at startup."""
    app.state.http_client = httpx.AsyncClient(
        timeout=httpx.Timeout(12.0, connect=5.0),
        limits=httpx.Limits(max_connections=40, max_keepalive_connections=15),
    )
    app.state.ai_semaphore = asyncio.Semaphore(5)
    try:
        yield
    finally:
        await app.state.http_client.aclose()


app = FastAPI(
    title="Prescription Safety Graph-RAG API",
    version="1.2.0",
    lifespan=lifespan,
)

app.include_router(patient_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

if FRONTEND_DIR.exists():
    app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")


@app.middleware("http")
async def production_guard_middleware(request: Request, call_next):
    """Attach request IDs, enforce per-IP rate limits, and record latency telemetry."""
    request_id = uuid.uuid4().hex[:10]
    start = time.perf_counter()
    path = request.url.path

    if path.startswith("/api/") and path != "/api/metrics":
        client_ip = request.client.host if request.client else "unknown"
        is_heavy = path in HEAVY_AI_PATHS
        limiter = heavy_ai_limiter if is_heavy else general_limiter
        bucket_key = f"{'heavy' if is_heavy else 'std'}:{client_ip}"
        allowed, remaining, retry_after = limiter.check(bucket_key)

        if not allowed:
            elapsed_ms = round((time.perf_counter() - start) * 1000, 1)
            metrics.record(path, 429, elapsed_ms)
            return JSONResponse(
                status_code=429,
                content={
                    "detail": f"Rate limit exceeded. Retry after {retry_after} seconds.",
                    "request_id": request_id,
                },
                headers={
                    "Retry-After": str(retry_after),
                    "X-Request-ID": request_id,
                    "X-RateLimit-Remaining": "0",
                },
            )
    else:
        remaining = None

    response = await call_next(request)
    elapsed_ms = round((time.perf_counter() - start) * 1000, 1)
    metrics.record(path, response.status_code, elapsed_ms)

    response.headers["X-Request-ID"] = request_id
    response.headers["X-Process-Time-Ms"] = str(elapsed_ms)
    if remaining is not None:
        response.headers["X-RateLimit-Remaining"] = str(remaining)
    return response


class MedicineScheduleItem(BaseModel):
    name: str
    dosage: str = ""
    frequency: str = ""


class PrescriptionInput(BaseModel):
    medicines: list[str] = Field(
        ...,
        min_length=1,
        max_length=25,
        examples=[["Ecosprin 75", "Warfarin", "Dolo 650", "Crocin 500"]],
    )


class ExplainPrescriptionInput(PrescriptionInput):
    language: Literal["en", "hi", "te", "ta"] = Field(default="en")
    allergies: list[str] = Field(default_factory=list)
    conditions: list[str] = Field(default_factory=list)
    medicine_schedules: list[MedicineScheduleItem] = Field(default_factory=list)


class TTSInput(BaseModel):
    text: str = Field(..., min_length=1, max_length=3500)
    language: Literal["en", "hi", "te", "ta"] = Field(default="en")


async def _get_http_client(request: Request) -> tuple[httpx.AsyncClient, bool]:
    client = getattr(request.app.state, "http_client", None)
    if client is not None:
        return client, False
    return httpx.AsyncClient(timeout=12.0), True


async def _get_evidence_report_cached(medicines: list[str]) -> tuple[dict, bool]:
    """Cache deterministic Graph-RAG evidence separately so language switches & retries are instant."""
    key = stable_cache_key("evidence", [m.strip().lower() for m in medicines])
    cached = evidence_cache.get(key)
    if cached is not None:
        return copy.deepcopy(cached), True

    report = await analyze_prescription(medicines)
    evidence_cache.set(key, report)
    return copy.deepcopy(report), False


async def _generate_explanation_with_retry(
    report: dict, language: str, semaphore: asyncio.Semaphore | None
) -> dict:
    """Retry once briefly on transient 503/429 spikes without exposing raw tracebacks to patients."""
    last_result: dict = {"available": False, "language": language}
    for attempt in range(2):
        if semaphore:
            async with semaphore:
                result = await generate_grounded_explanation(report, language=language)
        else:
            result = await generate_grounded_explanation(report, language=language)

        if result.get("available"):
            return result

        last_result = result
        err_text = str(result.get("error", ""))
        if attempt == 0 and ("503" in err_text or "429" in err_text or "UNAVAILABLE" in err_text):
            await asyncio.sleep(1.0)
            continue
        break

    cleaned = dict(last_result)
    if "error" in cleaned:
        cleaned["debug_error"] = cleaned.pop("error")
    return cleaned


async def _read_validated_image(file: UploadFile) -> tuple[bytes, str]:
    mime_type = resolve_mime_type(file.content_type, file.filename)
    if not mime_type:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type. Upload a JPEG, PNG, or WEBP image.",
        )

    image_bytes = await file.read()
    if not image_bytes:
        raise HTTPException(status_code=400, detail="Uploaded image file is empty.")
    if len(image_bytes) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail="Image exceeds 10 MB size limit.")

    try:
        return normalize_image_bytes(image_bytes)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


def _enrich_report_with_clinical_features(
    report: dict,
    medicines: list[str],
    allergies: list[str],
    conditions: list[str],
    medicine_schedules: list[dict],
    language: str,
) -> tuple[list[dict], list[dict], dict, dict]:
    """Attach localized allergy/condition checks, home red-flag signs, daily pill schedule, and SHA-256 handoff."""
    normalized = report.get("normalized_drugs", [])
    matched_count = sum(1 for d in normalized if d.get("found"))
    if isinstance(report.get("summary"), dict):
        report["summary"]["matched_medicines"] = matched_count

    patient_alerts = evaluate_patient_guardrails(
        normalized,
        allergies=allergies,
        conditions=conditions,
        language=language,
    )
    if any(a["severity"] == "HIGH" for a in patient_alerts):
        report["overall_risk"] = "HIGH"
    elif (
        any(a["severity"] == "MODERATE" for a in patient_alerts)
        and report.get("overall_risk") in ("LOW", "NONE_DETECTED")
    ):
        report["overall_risk"] = "MODERATE"

    report["patient_alerts"] = patient_alerts
    red_flag_warnings = evaluate_red_flag_symptoms(
        normalized,
        report.get("duplicate_ingredients", []),
        patient_alerts,
        language=language,
    )
    daily_schedule = build_daily_schedule(
        normalized,
        medicine_schedules=medicine_schedules,
        language=language,
    )
    handoff_receipt = build_handoff_receipt(medicines, report, patient_alerts)
    return patient_alerts, red_flag_warnings, daily_schedule, handoff_receipt


@app.get("/", include_in_schema=False)
def serve_frontend():
    index_file = FRONTEND_DIR / "index.html"
    if index_file.exists():
        return FileResponse(index_file)
    return {"message": "Prescription Safety API is running. Visit /docs to test endpoints."}


@app.get("/health")
def health_check():
    return {"status": "ok", "phase": "6-multilingual-production-ready"}


@app.get("/api/metrics")
def get_metrics():
    return metrics.snapshot(ALL_CACHES)


@app.post("/api/normalize")
async def normalize_prescription(payload: PrescriptionInput, request: Request):
    client, should_close = await _get_http_client(request)
    try:
        normalized = await asyncio.gather(
            *(resolve_medicine(client, med) for med in payload.medicines)
        )
    finally:
        if should_close:
            await client.aclose()

    duplicates = detect_duplicate_salts(normalized)
    return {
        "count": len(normalized),
        "normalized_drugs": normalized,
        "duplicate_ingredients": duplicates,
    }


@app.get("/api/fda-label/{drug_name}")
async def get_fda_label(drug_name: str, request: Request):
    client, should_close = await _get_http_client(request)
    try:
        return await fetch_fda_label(client, drug_name)
    finally:
        if should_close:
            await client.aclose()


@app.post("/api/check-interactions")
async def check_interactions(payload: PrescriptionInput):
    report, _ = await _get_evidence_report_cached(payload.medicines)
    return report


@app.post("/api/analyze-and-explain")
async def analyze_and_explain(payload: ExplainPrescriptionInput, request: Request):
    schedules_raw = [s.model_dump() for s in payload.medicine_schedules]
    cache_key = stable_cache_key(
        "analyze",
        {
            "medicines": [m.strip().lower() for m in payload.medicines],
            "language": payload.language,
            "allergies": sorted(a.strip().lower() for a in payload.allergies),
            "conditions": sorted(c.strip().lower() for c in payload.conditions),
            "schedules": schedules_raw,
        },
    )
    cached = analysis_cache.get(cache_key)
    if cached is not None:
        result = copy.deepcopy(cached)
        result["cache_hit"] = True
        return result

    report, evidence_hit = await _get_evidence_report_cached(payload.medicines)
    patient_alerts, red_flag_warnings, daily_schedule, handoff_receipt = (
        _enrich_report_with_clinical_features(
            report,
            payload.medicines,
            payload.allergies,
            payload.conditions,
            schedules_raw,
            language=payload.language,
        )
    )

    semaphore = getattr(request.app.state, "ai_semaphore", None)
    explanation = await _generate_explanation_with_retry(
        report, language=payload.language, semaphore=semaphore
    )

    response_data = {
        "language": payload.language,
        "evidence_report": report,
        "explanation": explanation,
        "patient_alerts": patient_alerts,
        "red_flag_warnings": red_flag_warnings,
        "daily_schedule": daily_schedule,
        "handoff_receipt": handoff_receipt,
        "cache_hit": False,
        "evidence_cache_hit": evidence_hit,
    }

    if explanation.get("available"):
        analysis_cache.set(cache_key, response_data)

    return response_data


def _build_dpdp_transient_photo_notice(language: str = "en") -> dict:
    return {
        "framework": "DPDP Act 2023",
        "purpose": "Single-session prescription OCR extraction for deterministic medication safety checks",
        "retention": "transient_in_memory_only",
        "purged_after_extraction": True,
        "used_for_model_training": False,
        "language": language,
    }


@app.post("/api/extract-prescription")
async def extract_prescription(
    request: Request,
    file: UploadFile = File(...),
    consent_transient_ocr: bool = Form(default=True),
):
    if not consent_transient_ocr:
        raise HTTPException(
            status_code=400,
            detail="Explicit transient OCR consent is required under DPDP privacy controls before processing prescription images.",
        )
    semaphore = getattr(request.app.state, "ai_semaphore", None)
    image_bytes = b""
    try:
        image_bytes, mime_type = await _read_validated_image(file)
        if semaphore:
            async with semaphore:
                result = await extract_medicines_from_image(
                    image_bytes, mime_type, already_normalized=True
                )
        else:
            result = await extract_medicines_from_image(
                image_bytes, mime_type, already_normalized=True
            )
    finally:
        image_bytes = b""
        await file.close()
    if isinstance(result, dict):
        result["dpdp_notice"] = _build_dpdp_transient_photo_notice("en")
    return result


@app.post("/api/analyze-prescription-image")
async def analyze_prescription_image(
    request: Request,
    file: UploadFile = File(...),
    language: Literal["en", "hi", "te", "ta"] = Form(default="en"),
    consent_transient_ocr: bool = Form(default=True),
):
    if not consent_transient_ocr:
        raise HTTPException(
            status_code=400,
            detail="Explicit transient OCR consent is required under DPDP privacy controls before processing prescription images.",
        )
    semaphore = getattr(request.app.state, "ai_semaphore", None)
    image_bytes = b""
    try:
        image_bytes, mime_type = await _read_validated_image(file)
        if semaphore:
            async with semaphore:
                ocr_result = await extract_medicines_from_image(
                    image_bytes, mime_type, already_normalized=True
                )
        else:
            ocr_result = await extract_medicines_from_image(
                image_bytes, mime_type, already_normalized=True
            )
    finally:
        image_bytes = b""
        await file.close()

    medicines = ocr_result.get("medicine_names") or []
    if not medicines:
        return {
            "dpdp_notice": _build_dpdp_transient_photo_notice(language),
            "ocr_extraction": ocr_result,
            "evidence_report": None,
            "explanation": None,
            "message": "No medicines could be reliably extracted from this image. Please upload a clearer photo or type the medicine names manually.",
        }

    report, _ = await _get_evidence_report_cached(medicines)
    if any(
        m.get("needs_user_confirmation")
        for m in ocr_result.get("extracted_medicines", [])
    ):
        report["requires_manual_review"] = True

    schedules_raw = [
        {
            "name": m.get("medicine_name", ""),
            "dosage": m.get("dosage", ""),
            "frequency": m.get("frequency", ""),
        }
        for m in ocr_result.get("extracted_medicines", [])
    ]
    patient_alerts, red_flag_warnings, daily_schedule, handoff_receipt = (
        _enrich_report_with_clinical_features(
            report, medicines, [], [], schedules_raw, language=language
        )
    )

    explanation = await _generate_explanation_with_retry(
        report, language=language, semaphore=semaphore
    )

    return {
        "language": language,
        "dpdp_notice": _build_dpdp_transient_photo_notice(language),
        "ocr_extraction": ocr_result,
        "evidence_report": report,
        "explanation": explanation,
        "patient_alerts": patient_alerts,
        "red_flag_warnings": red_flag_warnings,
        "daily_schedule": daily_schedule,
        "handoff_receipt": handoff_receipt,
    }


@app.post("/api/tts")
async def text_to_speech(payload: TTSInput):
    key = stable_cache_key("tts", {"text": payload.text.strip(), "lang": payload.language})
    cached = tts_cache.get(key)
    if cached is not None:
        audio_bytes, engine = cached
        return Response(
            content=audio_bytes,
            media_type="audio/mpeg",
            headers={"X-TTS-Engine": f"{engine} [cached]"},
        )

    try:
        audio_bytes, engine = await synthesize_speech(payload.text, payload.language)
        tts_cache.set(key, (audio_bytes, engine))
        return Response(
            content=audio_bytes,
            media_type="audio/mpeg",
            headers={"X-TTS-Engine": engine},
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=503, detail=f"Text-to-speech failed: {exc}"
        ) from exc

# ---------------- 3D HOLOGRAM WORLD: 242K+ INDIAN BRANDS READ-ONLY ENDPOINTS ----------------
import json as _holo_json
import random as _holo_random
import sqlite3 as _holo_sqlite3
from pathlib import Path as _holo_Path

_HOLO_DB_PATH = _holo_Path(__file__).resolve().parent / "data" / "indian_brands.db"
_HOLO_CHALLENGE_SALTS = [
    "Acetaminophen", "Ibuprofen", "Diclofenac", "Pantoprazole",
    "Amoxicillin", "Azithromycin", "Aspirin", "Atorvastatin",
    "Metformin", "Cetirizine", "Omeprazole", "Levocetirizine",
    "Aceclofenac", "Domperidone", "Telmisartan", "Amlodipine",
    "Glimepiride", "Montelukast", "Rabeprazole", "Losartan",
]


def _holo_parse_ings(raw_json: str) -> list[str]:
    try:
        vals = _holo_json.loads(raw_json or "[]")
        return [str(v).strip() for v in vals if str(v).strip()]
    except Exception:
        return []


@app.get("/api/brands/search")
async def search_indian_brands(q: str = "", limit: int = 12):
    """Search across all 242K+ Indian commercial brands for the 3D Hologram spawner."""
    term = (q or "").strip().lower()
    cap = max(1, min(int(limit), 30))
    if not _HOLO_DB_PATH.exists():
        return {"total_brands": 0, "results": []}

    con = _holo_sqlite3.connect(str(_HOLO_DB_PATH))
    try:
        cur = con.cursor()
        total = cur.execute("SELECT COUNT(*) FROM indian_brands").fetchone()[0]
        rows = []
        if term:
            rows = cur.execute(
                "SELECT display_name, ingredients_json, salt_count, price_inr "
                "FROM indian_brands WHERE brand_key LIKE ? LIMIT ?",
                (f"{term}%", cap),
            ).fetchall()
            if len(rows) < cap:
                seen = {r[0] for r in rows}
                extra = cur.execute(
                    "SELECT display_name, ingredients_json, salt_count, price_inr "
                    "FROM indian_brands WHERE brand_key LIKE ? LIMIT ?",
                    (f"%{term}%", cap * 2),
                ).fetchall()
                for r in extra:
                    if r[0] not in seen:
                        rows.append(r)
                        seen.add(r[0])
                        if len(rows) >= cap:
                            break
        else:
            # Show popular everyday Indian packs on empty search
            starters = ("dolo 650%", "crocin%", "augmentin 625%", "pan 40%", "ecosprin av%", "azithral 500%", "combiflam%", "asthalin%")
            for pat in starters:
                r = cur.execute(
                    "SELECT display_name, ingredients_json, salt_count, price_inr "
                    "FROM indian_brands WHERE brand_key LIKE ? LIMIT 1",
                    (pat,),
                ).fetchone()
                if r:
                    rows.append(r)

        results = [
            {
                "display_name": r[0],
                "ingredients": _holo_parse_ings(r[1]),
                "salt_count": int(r[2] or 1),
                "price_inr": float(r[3]) if r[3] is not None else None,
            }
            for r in rows
        ]
        return {"total_brands": total, "results": results}
    finally:
        con.close()


@app.get("/api/brands/challenge")
async def generate_indian_brand_challenge():
    """Dynamically builds a 4-medicine 3D safety challenge from the 242K+ Indian brand database."""
    if not _HOLO_DB_PATH.exists():
        raise HTTPException(status_code=503, detail="Indian brands database not found.")

    con = _holo_sqlite3.connect(str(_HOLO_DB_PATH))
    try:
        cur = con.cursor()
        salts = list(_HOLO_CHALLENGE_SALTS)
        _holo_random.shuffle(salts)

        dup_salt = None
        risky_pair = []
        for salt in salts:
            candidates = cur.execute(
                "SELECT display_name, ingredients_json, salt_count, price_inr "
                "FROM indian_brands WHERE ingredients_json LIKE ? LIMIT 350",
                (f'%"{salt}"%',),
            ).fetchall()
            if len(candidates) < 2:
                continue
            _holo_random.shuffle(candidates)
            picked = []
            used_prefixes = set()
            for row in candidates:
                prefix = row[0].split()[0].lower()
                if prefix in used_prefixes:
                    continue
                ings = _holo_parse_ings(row[1])
                if not ings:
                    continue
                used_prefixes.add(prefix)
                picked.append((row[0], ings, row[3]))
                if len(picked) == 2:
                    break
            if len(picked) == 2:
                dup_salt = salt
                risky_pair = picked
                break

        if not dup_salt:
            raise HTTPException(status_code=500, detail="Could not sample challenge brands.")

        used_salts = {s.lower() for _, ings, _ in risky_pair for s in ings}
        safe_picks = []
        for other_salt in salts:
            if other_salt.lower() in used_salts:
                continue
            rows = cur.execute(
                "SELECT display_name, ingredients_json, salt_count, price_inr "
                "FROM indian_brands WHERE ingredients_json LIKE ? AND salt_count = 1 LIMIT 80",
                (f'%"{other_salt}"%',),
            ).fetchall()
            _holo_random.shuffle(rows)
            for row in rows:
                ings = _holo_parse_ings(row[1])
                if ings and not ({s.lower() for s in ings} & used_salts):
                    safe_picks.append((row[0], ings, row[3]))
                    used_salts.update(s.lower() for s in ings)
                    break
            if len(safe_picks) == 2:
                break

        meds = [
            {
                "name": name,
                "ingredients": ings,
                "price_inr": float(price) if price is not None else None,
                "risky": True,
                "dup_salt": dup_salt,
            }
            for name, ings, price in risky_pair
        ] + [
            {
                "name": name,
                "ingredients": ings,
                "price_inr": float(price) if price is not None else None,
                "risky": False,
                "dup_salt": None,
            }
            for name, ings, price in safe_picks
        ]
        _holo_random.shuffle(meds)
        return {"duplicate_salt": dup_salt, "medicines": meds}
    finally:
        con.close()


# ---------------- 242K EXACT-SALT CHEAPER SUBSTITUTE FINDER (READ-ONLY) ----------------
import re as _sub_re
from pydantic import BaseModel as _SubBaseModel


class _SubBatchRequest(_SubBaseModel):
    brands: list[str]
    limit: int = 4


def _sub_canon_salt(s: str) -> str:
    v = (s or "").strip().lower()
    if v == "paracetamol":
        return "acetaminophen"
    if v == "acetylsalicylic acid":
        return "aspirin"
    return v


def _sub_canon_tuple(ings: list[str]) -> tuple[str, ...]:
    return tuple(sorted({_sub_canon_salt(x) for x in ings if (x or "").strip()}))


def _sub_detect_form(name: str) -> str:
    n = (name or "").lower()
    if _sub_re.search(r"\b(syrup|syp|susp|suspension|solution|tonic|liquid|oral drops)\b", n):
        return "syrup"
    if _sub_re.search(r"\b(inj|injection|vial|ampoule|infusion|prefilled)\b", n):
        return "injection"
    if _sub_re.search(r"\b(inhaler|rotacap|respule|spray|nebuli)\b", n):
        return "inhaler"
    if _sub_re.search(r"\b(drop|drops|eye|ear|nasal)\b", n):
        return "drops"
    if _sub_re.search(r"\b(gel|cream|ointment|lotion|wash|soap|powder)\b", n):
        return "topical"
    if _sub_re.search(r"\b(cap|capsule|capsules|softgel)\b", n):
        return "capsule"
    return "tablet"


def _sub_extract_strengths(name: str) -> set[str]:
    nums = _sub_re.findall(r"\b(\d+(?:\.\d+)?)\b", (name or "").lower())
    # Keep typical tablet/mg strengths (ignore single-digit pack counts like "1" unless standalone)
    return {x for x in nums if len(x) >= 2 or "." in x}


def _sub_lookup_brand_row(cur, raw_name: str):
    term = (raw_name or "").strip().lower()
    if not term:
        return None
    row = cur.execute(
        "SELECT brand_key, display_name, ingredients_json, salt_count, price_inr "
        "FROM indian_brands WHERE brand_key = ? LIMIT 1",
        (term,),
    ).fetchone()
    if row:
        return row
    row = cur.execute(
        "SELECT brand_key, display_name, ingredients_json, salt_count, price_inr "
        "FROM indian_brands WHERE brand_key LIKE ? ORDER BY LENGTH(brand_key) ASC LIMIT 1",
        (f"{term}%",),
    ).fetchone()
    if row:
        return row
    # Try stripping trailing dosage form words (e.g., "Dolo 650 Tablet" -> "dolo 650")
    stripped = _sub_re.sub(r"\b(tablet|tablets|tab|capsule|capsules|cap|syrup|syp|injection|inj|inhaler|gel|cream|pr|sr|xr|er)\b", "", term).strip()
    stripped = _sub_re.sub(r"\s+", " ", stripped)
    if stripped and stripped != term:
        row = cur.execute(
            "SELECT brand_key, display_name, ingredients_json, salt_count, price_inr "
            "FROM indian_brands WHERE brand_key LIKE ? ORDER BY LENGTH(brand_key) ASC LIMIT 1",
            (f"{stripped}%",),
        ).fetchone()
        if row:
            return row
    return cur.execute(
        "SELECT brand_key, display_name, ingredients_json, salt_count, price_inr "
        "FROM indian_brands WHERE brand_key LIKE ? ORDER BY LENGTH(brand_key) ASC LIMIT 1",
        (f"%{stripped or term}%",),
    ).fetchone()


def _sub_find_for_brand(cur, brand_query: str, limit: int = 6) -> dict:
    row = _sub_lookup_brand_row(cur, brand_query)
    if not row:
        return {
            "query": brand_query,
            "found": False,
            "matched_brand": None,
            "ingredients": [],
            "price_inr": None,
            "dosage_form": None,
            "substitutes": [],
            "best_savings_inr": 0.0,
            "best_savings_pct": 0,
        }

    bkey, dname, ings_json, salt_cnt, ref_price = row
    ings = _holo_parse_ings(ings_json)
    target_salts = _sub_canon_tuple(ings)
    target_form = _sub_detect_form(dname)
    target_strengths = _sub_extract_strengths(dname)

    if not target_salts:
        return {
            "query": brand_query,
            "found": True,
            "matched_brand": dname,
            "ingredients": ings,
            "price_inr": float(ref_price) if ref_price is not None else None,
            "dosage_form": target_form,
            "substitutes": [],
            "best_savings_inr": 0.0,
            "best_savings_pct": 0,
        }

    anchor = ings[0]
    candidates = []
    # 1. Prioritize exact mg strength in SQLite first (prevents matching 625mg adult packs to 200mg pediatric packs)
    if target_strengths:
        primary_str = max(target_strengths, key=lambda x: float(x))
        candidates.extend(
            cur.execute(
                "SELECT brand_key, display_name, ingredients_json, price_inr "
                "FROM indian_brands "
                "WHERE salt_count = ? AND price_inr IS NOT NULL AND price_inr >= 5.0 "
                "AND ingredients_json LIKE ? AND brand_key LIKE ? "
                "ORDER BY price_inr ASC LIMIT 300",
                (int(salt_cnt or len(target_salts)), f'%"{anchor}"%', f"%{primary_str}%"),
            ).fetchall()
        )
    # 2. Broad fallback if fewer than 10 exact-strength hits
    if len(candidates) < 20:
        candidates.extend(
            cur.execute(
                "SELECT brand_key, display_name, ingredients_json, price_inr "
                "FROM indian_brands "
                "WHERE salt_count = ? AND price_inr IS NOT NULL AND price_inr >= 5.0 "
                "AND ingredients_json LIKE ? "
                "ORDER BY price_inr ASC LIMIT 400",
                (int(salt_cnt or len(target_salts)), f'%"{anchor}"%'),
            ).fetchall()
        )

    same_form_strength = []
    same_form_only = []
    seen_names = {dname.strip().lower()}

    for c_key, c_name, c_json, c_price in candidates:
        if c_key == bkey:
            continue
        low_name = (c_name or "").strip().lower()
        if not low_name or low_name in seen_names:
            continue
        c_ings = _holo_parse_ings(c_json)
        if _sub_canon_tuple(c_ings) != target_salts:
            continue
        c_form = _sub_detect_form(c_name)
        if c_form != target_form:
            continue
        c_val = float(c_price)
        if ref_price is not None and c_val >= float(ref_price) - 0.5:
            continue

        seen_names.add(low_name)
        c_strengths = _sub_extract_strengths(c_name)
        strength_match = bool(target_strengths and (target_strengths & c_strengths))
        savings_inr = round(float(ref_price) - c_val, 2) if ref_price is not None else 0.0
        savings_pct = int(round((savings_inr / float(ref_price)) * 100)) if (ref_price and float(ref_price) > 0) else 0

        item = {
            "display_name": c_name,
            "ingredients": c_ings,
            "price_inr": round(c_val, 2),
            "dosage_form": c_form,
            "same_strength": strength_match,
            "savings_inr": max(0.0, savings_inr),
            "savings_pct": max(0, savings_pct),
        }
        if strength_match:
            same_form_strength.append(item)
        else:
            same_form_only.append(item)

    cap = max(1, min(int(limit), 12))
    picked = (same_form_strength + same_form_only)[:cap]
    best_inr = picked[0]["savings_inr"] if picked else 0.0
    best_pct = picked[0]["savings_pct"] if picked else 0

    return {
        "query": brand_query,
        "found": True,
        "matched_brand": dname,
        "ingredients": ings,
        "price_inr": round(float(ref_price), 2) if ref_price is not None else None,
        "dosage_form": target_form,
        "substitutes": picked,
        "best_savings_inr": best_inr,
        "best_savings_pct": best_pct,
        "disclaimer": "Exact active salt match from 242K Indian brands. Always verify exact mg strength and pack size with your pharmacist before switching.",
    }


@app.get("/api/brands/substitutes")
async def find_cheaper_substitutes(brand: str = "", limit: int = 6):
    """Find cheaper exact-salt Indian commercial alternatives for a brand."""
    if not _HOLO_DB_PATH.exists():
        raise HTTPException(status_code=503, detail="Indian brands database not found.")
    con = _holo_sqlite3.connect(str(_HOLO_DB_PATH))
    try:
        return _sub_find_for_brand(con.cursor(), brand, limit=limit)
    finally:
        con.close()


@app.post("/api/brands/substitutes/batch")
async def find_cheaper_substitutes_batch(req: _SubBatchRequest):
    """Find cheaper exact-salt alternatives for a full prescription list."""
    if not _HOLO_DB_PATH.exists():
        raise HTTPException(status_code=503, detail="Indian brands database not found.")
    con = _holo_sqlite3.connect(str(_HOLO_DB_PATH))
    try:
        cur = con.cursor()
        items = [_sub_find_for_brand(cur, b, limit=req.limit) for b in (req.brands or [])[:15]]
        total_savings = round(sum(x.get("best_savings_inr", 0.0) for x in items), 2)
        return {
            "items": items,
            "total_potential_savings_inr": total_savings,
            "disclaimer": "Indicative per-pack prices from 242K Indian brands. Confirm exact mg strength & strip count with your pharmacist.",
        }
    finally:
        con.close()


# ---------------- SIMLI PHOTOREALISTIC AI VIDEO DOCTOR (SERVER-SIDE TOKEN) ----------------
import asyncio as _simli_asyncio
import os as _simli_os
import urllib.error as _simli_urlerr
import urllib.request as _simli_urlreq

_SIMLI_DEFAULT_FACES = {
    "doctor": "9291a1e2-8290-43ab-b5e1-4a5cdf147402",
    "zahra": "a6d08e06-038a-4b32-84ae-b02e0f0f1140",
    "tina": "66d1f5af-9b9b-49e2-a97f-6f5f3d59a2d5",
    "anna": "14c60d62-6ebf-424d-b626-1f4f91c33b04",
    "daniel": "03ce3ee8-db97-4150-a333-8f643d48fee9",
}


class _SimliSessionReq(_SubBaseModel):
    face_preset: str = "doctor"
    face_id: str | None = None


def _simli_read_env(key: str) -> str:
    val = (_simli_os.getenv(key) or "").strip()
    if val:
        return val
    env_file = _holo_Path(__file__).resolve().parent.parent / ".env"
    if env_file.exists():
        for raw in env_file.read_text(encoding="utf-8-sig").splitlines():
            line = raw.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            if k.strip() == key:
                return v.strip().strip('"').strip("'")
    return ""


def _simli_http_json(url: str, method: str, api_key: str, payload: dict | None = None):
    data = _holo_json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {"x-simli-api-key": api_key, "Accept": "application/json"}
    if data is not None:
        headers["Content-Type"] = "application/json"
    req = _simli_urlreq.Request(url, data=data, headers=headers, method=method)
    with _simli_urlreq.urlopen(req, timeout=15) as resp:
        return _holo_json.loads(resp.read().decode("utf-8"))


def _simli_create_session_sync(api_key: str, face_id: str) -> dict:
    body = {
        "faceId": face_id,
        "handleSilence": True,
        "maxSessionLength": 180,
        "maxIdleTime": 45,
    }
    try:
        tok_data = _simli_http_json("https://api.simli.ai/compose/token", "POST", api_key, body)
    except _simli_urlerr.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="ignore")
        if exc.code == 422:
            body.pop("model", None)
            tok_data = _simli_http_json("https://api.simli.ai/compose/token", "POST", api_key, body)
        else:
            raise RuntimeError(f"Simli token error ({exc.code}): {err_body[:220]}") from exc

    ice_servers = []
    try:
        ice_resp = _simli_http_json("https://api.simli.ai/compose/ice", "GET", api_key, None)
        if isinstance(ice_resp, list):
            ice_servers = ice_resp
        elif isinstance(ice_resp, dict) and isinstance(ice_resp.get("iceServers"), list):
            ice_servers = ice_resp["iceServers"]
    except Exception:
        ice_servers = [{"urls": ["stun:stun.l.google.com:19302"]}]

    return {
        "session_token": tok_data.get("session_token") or tok_data.get("token"),
        "ice_servers": ice_servers,
        "face_id": face_id,
    }


@app.get("/api/simli/status")
async def simli_status():
    key = _simli_read_env("SIMLI_API_KEY")
    custom_face = _simli_read_env("SIMLI_FACE_ID")
    return {"configured": bool(key), "has_custom_face": bool(custom_face)}


@app.post("/api/simli/session")
async def simli_create_session(req: _SimliSessionReq):
    api_key = _simli_read_env("SIMLI_API_KEY")
    if not api_key:
        raise HTTPException(status_code=503, detail="SIMLI_API_KEY is not set in .env or environment.")
    face_id = (
        (req.face_id or "").strip()
        or _simli_read_env("SIMLI_FACE_ID")
        or _SIMLI_DEFAULT_FACES.get((req.face_preset or "doctor").lower(), _SIMLI_DEFAULT_FACES["doctor"])
    )
    try:
        data = await _simli_asyncio.to_thread(_simli_create_session_sync, api_key, face_id)
        if not data.get("session_token"):
            raise HTTPException(status_code=502, detail="Simli did not return a session token.")
        return data
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc))
