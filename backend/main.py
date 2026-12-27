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

from backend.security import get_allowed_origins as _get_allowed_origins, get_real_client_ip as _get_real_client_ip

app.add_middleware(
    CORSMiddleware,
    allow_origins=_get_allowed_origins(),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "X-Admin-Key", "X-Requested-With"],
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
        client_ip = _get_real_client_ip(request)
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
        "maxSessionLength": 600,
        "maxIdleTime": 180,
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

# ---------------- CONVERSATIONAL AI DOCTOR BRAIN (242K DB + STRICT TABLET GUARDRAIL) ----------------
class _DoctorAskReq(_SubBaseModel):
    question: str
    language: str = "en"
    current_meds: list[str] = []
    report_summary: str = ""
    last_brand: str | None = None


_DOC_OFFTOPIC_WORDS = {
    "cricket", "ipl", "football", "soccer", "movie", "movies", "film", "song", "songs",
    "music", "weather", "rain", "temperature", "politics", "election", "minister", "pm",
    "president", "capital", "country", "python", "java", "javascript", "html", "css",
    "coding", "code", "program", "joke", "jokes", "poem", "story", "recipe", "cook",
    "cooking", "biryani", "stock", "stocks", "bitcoin", "crypto", "actor", "actress",
    "hero", "heroine", "love", "girlfriend", "boyfriend", "marriage", "math", "algebra",
    "homework", "exam", "college", "game", "pubg", "bgmi", "chess", "youtube", "instagram",
    "news", "sports", "match", "score", "win", "won", "who", "modi", "kohli", "dhoni",
}

_DOC_MED_CUES = {
    "tablet", "tablets", "tab", "tabs", "capsule", "capsules", "cap", "syrup", "syp",
    "pill", "pills", "medicine", "medicines", "med", "meds", "drug", "drugs", "brand",
    "salt", "salts", "ingredient", "ingredients", "generic", "substitute", "substitutes",
    "alternative", "alternatives", "cheaper", "cheap", "price", "cost", "rupees", "mrp",
    "save", "savings", "dose", "dosage", "mg", "ml", "strip", "prescription", "rx",
    "clash", "clashes", "interaction", "interactions", "duplicate", "conflict", "safe",
    "danger", "red", "green", "warning", "report", "schedule", "timing", "morning",
    "afternoon", "night", "food", "meal", "meals", "before", "after", "stomach", "take",
    "taking", "together", "combine", "side", "effect", "effects", "overdose", "liver",
    "kidney", "bleeding", "allergy", "fever", "pain", "headache", "acidity", "gas",
    "bp", "pressure", "sugar", "diabetes", "cough", "cold", "infection", "antibiotic",
    "inhaler", "injection", "drops", "paracetamol", "acetaminophen", "ibuprofen",
    "aspirin", "warfarin", "metformin", "pantoprazole", "amoxicillin", "atorvastatin",
    "cetirizine", "azithromycin", "diclofenac", "omeprazole", "telmisartan",
    "\u0926\u0935\u093e", "\u0926\u0935\u093e\u0908", "\u0926\u0935\u093e\u0907\u092f\u093e\u0902",
    "\u0917\u094b\u0932\u0940", "\u0938\u0938\u094d\u0924\u093e", "\u0938\u0938\u094d\u0924\u0947",
    "\u0915\u0940\u092e\u0924", "\u0926\u093e\u092e", "\u0916\u0924\u0930\u093e", "\u0938\u0941\u0930\u0915\u094d\u0937\u093f\u0924",
    "\u0c2e\u0c02\u0c26\u0c41", "\u0c2e\u0c02\u0c26\u0c41\u0c32\u0c41", "\u0c1f\u0c3e\u0c2c\u0c4d\u0c32\u0c46\u0c1f\u0c4d",
    "\u0c24\u0c15\u0c4d\u0c15\u0c41\u0c35", "\u0c27\u0c30", "\u0c2a\u0c4d\u0c30\u0c2e\u0c3e\u0c26\u0c02", "\u0c38\u0c41\u0c30\u0c15\u0c4d\u0c37\u0c3f\u0c24\u0c02",
    "\u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bc1", "\u0bae\u0bbe\u0ba4\u0bcd\u0ba4\u0bbf\u0bb0\u0bc8",
    "\u0bae\u0bb2\u0bbf\u0bb5\u0bc1", "\u0bb5\u0bbf\u0bb2\u0bc8", "\u0b86\u0baa\u0ba4\u0bcd\u0ba4\u0bc1", "\u0baa\u0bbe\u0ba4\u0bc1\u0b95\u0bbe\u0baa\u0bcd\u0baa\u0bc1",
}

_DOC_GREETINGS = {
    "hi", "hello", "hey", "namaste", "namaskaram", "vanakkam", "good morning",
    "good afternoon", "good evening", "how are you", "who are you",
}

_DOC_STOPWORDS = {
    "what", "which", "where", "when", "why", "how", "tell", "about", "explain", "show",
    "give", "find", "check", "please", "thanks", "thank", "okay", "ok", "yes", "no",
    "can", "could", "should", "would", "will", "this", "that", "these", "those", "they",
    "them", "with", "from", "into", "over", "under", "some", "more", "most", "very",
    "good", "best", "fine", "safe", "also", "just", "only", "like", "know", "want",
    "need", "have", "has", "had", "does", "did", "are", "was", "were", "been", "being",
    "for", "and", "the", "you", "your", "mine", "our", "take", "taking", "together",
    "cheaper", "cheap", "price", "cost", "salt", "salts", "tablet", "tablets", "pill",
    "pills", "medicine", "medicines", "drug", "drugs", "substitute", "alternative",
    "option", "options", "brand", "brands", "report", "clash", "interaction", "food",
    "before", "after", "morning", "night", "today", "daily", "time", "timing", "help",
}

_DOC_MAJOR_PAIRS = {
    frozenset({"warfarin", "aspirin"}): "major internal bleeding risk",
    frozenset({"warfarin", "ibuprofen"}): "major bleeding risk",
    frozenset({"warfarin", "diclofenac"}): "major bleeding risk",
    frozenset({"warfarin", "aceclofenac"}): "major bleeding risk",
    frozenset({"aspirin", "ibuprofen"}): "increased stomach bleeding risk and reduced heart protection",
    frozenset({"aspirin", "diclofenac"}): "increased stomach ulcer and bleeding risk",
    frozenset({"ibuprofen", "diclofenac"}): "duplicate NSAID kidney and stomach bleeding risk",
    frozenset({"ibuprofen", "aceclofenac"}): "duplicate NSAID stomach and kidney risk",
    frozenset({"clopidogrel", "omeprazole"}): "reduced blood-thinner effectiveness",
}

_DOC_MSG = {
    "en": {
        "offtopic": "I am your medicine safety assistant. I can only answer questions about tablets, prescriptions, salt clashes, and cheaper Indian substitutes. Please ask me about a tablet or your prescription.",
        "greet": "Hello! Ask me about any Indian tablet, whether two medicines clash, or cheaper exact-salt substitutes — for example, ask about Dolo 650, Augmentin 625, or Pan 40.",
        "not_found": "I could not match a specific tablet name in that question. Please say the tablet name clearly, like Dolo 650, Crocin, Pan 40, or Augmentin 625.",
        "no_report": "You have not verified a prescription yet. Load a sample or add your tablets below, or ask me directly about any Indian tablet like Augmentin 625 or Dolo 650.",
        "brand_info": "{brand} contains {salts}{price_part}. {sub_part}Ask me if it clashes with another tablet or if you want more cheaper options.",
        "sub_found": "A cheaper exact-salt option is {alt} at about {alt_price} rupees, saving roughly {save} rupees (confirm exact strength with your pharmacist). ",
        "sub_none": "It is already among the lowest-priced options for its active salt. ",
        "dup_clash": "Warning! {a} and {b} both contain {salt}. Taking them together causes a duplicate active salt risk. Do not combine them without your doctor's advice.",
        "major_clash": "Warning! {a} and {b} have a major interaction ({reason}). Please consult your doctor or pharmacist before taking them together.",
        "pair_ok": "{a} ({sa}) and {b} ({sb}) do not show a duplicate salt or major clash in our core check. Still confirm your dosage and personal allergies with your doctor.",
        "timing_tip": "General tablet timing: acidity tablets like Pantoprazole or Pan 40 work best 30 minutes before breakfast; painkillers and Metformin are usually taken after food to protect your stomach. Always follow your doctor's prescription.",
    },
    "hi": {
        "offtopic": "\u092e\u0948\u0902 \u0915\u0947\u0935\u0932 \u0926\u0935\u093e\u0907\u092f\u094b\u0902, \u091f\u0948\u092c\u0932\u0947\u091f, \u0938\u0949\u0932\u094d\u091f \u091f\u0915\u0930\u093e\u0935 \u0914\u0930 \u0938\u0938\u094d\u0924\u0947 \u092d\u093e\u0930\u0924\u0940\u092f \u0935\u093f\u0915\u0932\u094d\u092a\u094b\u0902 \u0915\u0947 \u092c\u093e\u0930\u0947 \u092e\u0947\u0902 \u0939\u0940 \u092e\u0926\u0926 \u0915\u0930 \u0938\u0915\u0924\u0940 \u0939\u0942\u0902\u0964 \u0915\u0943\u092a\u092f\u093e \u0915\u093f\u0938\u0940 \u091f\u0948\u092c\u0932\u0947\u091f \u092f\u093e \u0905\u092a\u0928\u0947 \u092a\u0930\u094d\u091a\u0947 \u0915\u0947 \u092c\u093e\u0930\u0947 \u092e\u0947\u0902 \u092a\u0942\u091b\u0947\u0902\u0964",
        "greet": "\u0928\u092e\u0938\u094d\u0924\u0947! \u0915\u093f\u0938\u0940 \u092d\u0940 \u092d\u093e\u0930\u0924\u0940\u092f \u091f\u0948\u092c\u0932\u0947\u091f \u0915\u0947 \u092c\u093e\u0930\u0947 \u092e\u0947\u0902 \u092a\u0942\u091b\u0947\u0902, \u091c\u0948\u0938\u0947 Dolo 650, Augmentin 625 \u092f\u093e Pan 40\u0964",
        "not_found": "\u092e\u0941\u091d\u0947 \u0909\u0938 \u0938\u0935\u093e\u0932 \u092e\u0947\u0902 \u0915\u093f\u0938\u0940 \u091f\u0948\u092c\u0932\u0947\u091f \u0915\u093e \u0938\u093e\u092b \u0928\u093e\u092e \u0928\u0939\u0940\u0902 \u092e\u093f\u0932\u093e\u0964 \u0915\u0943\u092a\u092f\u093e Dolo 650, Crocin, Pan 40 \u092f\u093e Augmentin 625 \u091c\u0948\u0938\u093e \u0928\u093e\u092e \u092c\u094b\u0932\u0947\u0902\u0964",
        "no_report": "\u0905\u092d\u0940 \u0915\u094b\u0908 \u092a\u0930\u094d\u091a\u093e \u091c\u093e\u0902\u091a\u093e \u0928\u0939\u0940\u0902 \u0917\u092f\u093e \u0939\u0948\u0964 \u0928\u0940\u091a\u0947 \u0926\u0935\u093e\u0907\u092f\u093e\u0902 \u091c\u093e\u0902\u091a\u0947\u0902 \u092f\u093e \u0915\u093f\u0938\u0940 \u091f\u0948\u092c\u0932\u0947\u091f \u0915\u093e \u0928\u093e\u092e \u092a\u0942\u091b\u0947\u0902\u0964",
        "brand_info": "{brand} \u092e\u0947\u0902 {salts} \u0939\u094b\u0924\u093e \u0939\u0948{price_part}\u0964 {sub_part}\u0906\u092a \u092a\u0942\u091b \u0938\u0915\u0924\u0947 \u0939\u0948\u0902 \u0915\u093f \u0915\u094d\u092f\u093e \u092f\u0939 \u0915\u093f\u0938\u0940 \u0914\u0930 \u0926\u0935\u093e \u0938\u0947 \u091f\u0915\u0930\u093e\u0924\u0940 \u0939\u0948\u0964",
        "sub_found": "\u0938\u092e\u093e\u0928 \u0938\u0949\u0932\u094d\u091f \u0935\u093e\u0932\u093e \u0938\u0938\u094d\u0924\u093e \u0935\u093f\u0915\u0932\u094d\u092a {alt} \u0932\u0917\u092d\u0917 {alt_price} \u0930\u0941\u092a\u092f\u0947 \u092e\u0947\u0902 \u092e\u093f\u0932\u0924\u093e \u0939\u0948, \u091c\u093f\u0938\u0938\u0947 \u0915\u0930\u0940\u092c {save} \u0930\u0941\u092a\u092f\u0947 \u092c\u091a\u0924\u0947 \u0939\u0948\u0902\u0964 ",
        "sub_none": "\u092f\u0939 \u092a\u0939\u0932\u0947 \u0938\u0947 \u0939\u0940 \u0938\u092c\u0938\u0947 \u0938\u0938\u094d\u0924\u0947 \u0935\u093f\u0915\u0932\u094d\u092a\u094b\u0902 \u092e\u0947\u0902 \u0938\u0947 \u090f\u0915 \u0939\u0948\u0964 ",
        "dup_clash": "\u091a\u0947\u0924\u093e\u0935\u0928\u0940! {a} \u0914\u0930 {b} \u0926\u094b\u0928\u094b\u0902 \u092e\u0947\u0902 {salt} \u0939\u0948\u0964 \u0907\u0928\u094d\u0939\u0947\u0902 \u0938\u093e\u0925 \u0932\u0947\u0928\u0947 \u0938\u0947 \u0926\u094b\u0939\u0930\u0947 \u0938\u0949\u0932\u094d\u091f \u0915\u093e \u0916\u0924\u0930\u093e \u0939\u094b\u0924\u093e \u0939\u0948\u0964 \u0921\u0949\u0915\u094d\u091f\u0930 \u0915\u0940 \u0938\u0932\u093e\u0939 \u0915\u0947 \u092c\u093f\u0928\u093e \u0938\u093e\u0925 \u0928 \u0932\u0947\u0902\u0964",
        "major_clash": "\u091a\u0947\u0924\u093e\u0935\u0928\u0940! {a} \u0914\u0930 {b} \u0915\u0947 \u092c\u0940\u091a \u092c\u0921\u093c\u093e \u091f\u0915\u0930\u093e\u0935 \u0939\u0948 ({reason})\u0964 \u0915\u0943\u092a\u092f\u093e \u0921\u0949\u0915\u094d\u091f\u0930 \u0938\u0947 \u092c\u093e\u0924 \u0915\u0930\u0947\u0902\u0964",
        "pair_ok": "{a} ({sa}) \u0914\u0930 {b} ({sb}) \u092e\u0947\u0902 \u0915\u094b\u0908 \u0926\u094b\u0939\u0930\u093e \u0938\u0949\u0932\u094d\u091f \u092f\u093e \u092c\u0921\u093c\u093e \u091f\u0915\u0930\u093e\u0935 \u0928\u0939\u0940\u0902 \u092e\u093f\u0932\u093e\u0964",
        "timing_tip": "\u090f\u0938\u093f\u0921\u093f\u091f\u0940 \u0915\u0940 \u0926\u0935\u093e \u091c\u0948\u0938\u0947 Pan 40 \u0928\u093e\u0936\u094d\u0924\u0947 \u0938\u0947 30 \u092e\u093f\u0928\u091f \u092a\u0939\u0932\u0947 \u0914\u0930 \u0926\u0930\u094d\u0926 \u0915\u0940 \u0926\u0935\u093e \u0916\u093e\u0928\u0947 \u0915\u0947 \u092c\u093e\u0926 \u0932\u0940 \u091c\u093e\u0924\u0940 \u0939\u0948\u0902\u0964",
    },
    "te": {
        "offtopic": "\u0c28\u0c47\u0c28\u0c41 \u0c2e\u0c02\u0c26\u0c41\u0c32 \u0c2d\u0c26\u0c4d\u0c30\u0c24\u0c3e \u0c38\u0c39\u0c3e\u0c2f\u0c15\u0c41\u0c30\u0c3e\u0c32\u0c3f\u0c28\u0c3f. \u0c28\u0c47\u0c28\u0c41 \u0c15\u0c47\u0c35\u0c32\u0c02 \u0c1f\u0c3e\u0c2c\u0c4d\u0c32\u0c46\u0c1f\u0c4d\u0c32\u0c41, \u0c2e\u0c02\u0c26\u0c41\u0c32 \u0c18\u0c30\u0c4d\u0c37\u0c23\u0c32\u0c41 \u0c2e\u0c30\u0c3f\u0c2f\u0c41 \u0c24\u0c15\u0c4d\u0c15\u0c41\u0c35 \u0c27\u0c30 \u0c2d\u0c3e\u0c30\u0c24\u0c40\u0c2f \u0c2a\u0c4d\u0c30\u0c24\u0c4d\u0c2f\u0c3e\u0c2e\u0c4d\u0c28\u0c3e\u0c2f\u0c3e\u0c32 \u0c17\u0c41\u0c30\u0c3f\u0c02\u0c1a\u0c3f \u0c2e\u0c3e\u0c24\u0c4d\u0c30\u0c2e\u0c47 \u0c38\u0c2e\u0c3e\u0c27\u0c3e\u0c28\u0c02 \u0c1a\u0c46\u0c2a\u0c4d\u0c2a\u0c17\u0c32\u0c28\u0c41. \u0c26\u0c2f\u0c1a\u0c47\u0c38\u0c3f \u0c0f\u0c26\u0c48\u0c28\u0c3e \u0c1f\u0c3e\u0c2c\u0c4d\u0c32\u0c46\u0c1f\u0c4d \u0c17\u0c41\u0c30\u0c3f\u0c02\u0c1a\u0c3f \u0c05\u0c21\u0c17\u0c02\u0c21\u0c3f.",
        "greet": "\u0c28\u0c2e\u0c38\u0c4d\u0c15\u0c3e\u0c30\u0c02! Dolo 650, Augmentin 625 \u0c32\u0c47\u0c26\u0c3e Pan 40 \u0c32\u0c3e\u0c02\u0c1f\u0c3f \u0c0f\u0c26\u0c48\u0c28\u0c3e \u0c2d\u0c3e\u0c30\u0c24\u0c40\u0c2f \u0c1f\u0c3e\u0c2c\u0c4d\u0c32\u0c46\u0c1f\u0c4d \u0c17\u0c41\u0c30\u0c3f\u0c02\u0c1a\u0c3f \u0c05\u0c21\u0c17\u0c02\u0c21\u0c3f.",
        "not_found": "\u0c2e\u0c40 \u0c2a\u0c4d\u0c30\u0c36\u0c4d\u0c28\u0c32\u0c4b \u0c38\u0c4d\u0c2a\u0c37\u0c4d\u0c1f\u0c2e\u0c48\u0c28 \u0c1f\u0c3e\u0c2c\u0c4d\u0c32\u0c46\u0c1f\u0c4d \u0c2a\u0c47\u0c30\u0c41 \u0c15\u0c28\u0c3f\u0c2a\u0c3f\u0c02\u0c1a\u0c32\u0c47\u0c26\u0c41. \u0c26\u0c2f\u0c1a\u0c47\u0c38\u0c3f Dolo 650, Crocin, Pan 40 \u0c32\u0c47\u0c26\u0c3e Augmentin 625 \u0c32\u0c3e\u0c02\u0c1f\u0c3f \u0c2a\u0c47\u0c30\u0c41 \u0c1a\u0c46\u0c2a\u0c4d\u0c2a\u0c02\u0c21\u0c3f.",
        "no_report": "\u0c07\u0c02\u0c15\u0c3e \u0c0f \u0c2e\u0c02\u0c26\u0c41\u0c32 \u0c2a\u0c1f\u0c4d\u0c1f\u0c3f\u0c15 \u0c24\u0c28\u0c3f\u0c16\u0c40 \u0c15\u0c3e\u0c32\u0c47\u0c26\u0c41. \u0c15\u0c3f\u0c02\u0c26 \u0c24\u0c28\u0c3f\u0c16\u0c40 \u0c1a\u0c47\u0c2f\u0c02\u0c21\u0c3f \u0c32\u0c47\u0c26\u0c3e \u0c0f\u0c26\u0c48\u0c28\u0c3e \u0c1f\u0c3e\u0c2c\u0c4d\u0c32\u0c46\u0c1f\u0c4d \u0c2a\u0c47\u0c30\u0c41 \u0c05\u0c21\u0c17\u0c02\u0c21\u0c3f.",
        "brand_info": "{brand} \u0c32\u0c4b {salts} \u0c09\u0c02\u0c1f\u0c41\u0c02\u0c26\u0c3f{price_part}. {sub_part}\u0c07\u0c26\u0c3f \u0c2e\u0c30\u0c4b \u0c2e\u0c02\u0c26\u0c41\u0c24\u0c4b \u0c18\u0c30\u0c4d\u0c37\u0c23 \u0c1a\u0c47\u0c38\u0c4d\u0c24\u0c41\u0c02\u0c26\u0c3e \u0c05\u0c28\u0c3f \u0c15\u0c42\u0c21\u0c3e \u0c05\u0c21\u0c17\u0c35\u0c1a\u0c4d\u0c1a\u0c41.",
        "sub_found": "\u0c05\u0c26\u0c47 \u0c38\u0c3e\u0c32\u0c4d\u0c1f\u0c4d \u0c17\u0c32 \u0c24\u0c15\u0c4d\u0c15\u0c41\u0c35 \u0c27\u0c30 \u0c2e\u0c02\u0c26\u0c41 {alt} \u0c38\u0c41\u0c2e\u0c3e\u0c30\u0c41 {alt_price} \u0c30\u0c42\u0c2a\u0c3e\u0c2f\u0c32\u0c15\u0c41 \u0c32\u0c2d\u0c3f\u0c38\u0c4d\u0c24\u0c41\u0c02\u0c26\u0c3f, \u0c38\u0c41\u0c2e\u0c3e\u0c30\u0c41 {save} \u0c30\u0c42\u0c2a\u0c3e\u0c2f\u0c32\u0c41 \u0c06\u0c26\u0c3e \u0c05\u0c35\u0c41\u0c24\u0c3e\u0c2f\u0c3f. ",
        "sub_none": "\u0c07\u0c26\u0c3f \u0c07\u0c2a\u0c4d\u0c2a\u0c1f\u0c3f\u0c15\u0c47 \u0c24\u0c15\u0c4d\u0c15\u0c41\u0c35 \u0c27\u0c30 \u0c2e\u0c02\u0c26\u0c41\u0c32\u0c32\u0c4b \u0c12\u0c15\u0c1f\u0c3f. ",
        "dup_clash": "\u0c39\u0c46\u0c1a\u0c4d\u0c1a\u0c30\u0c3f\u0c15! {a} \u0c2e\u0c30\u0c3f\u0c2f\u0c41 {b} \u0c30\u0c46\u0c02\u0c21\u0c3f\u0c02\u0c1f\u0c3f\u0c32\u0c4b\u0c28\u0c42 {salt} \u0c09\u0c02\u0c26\u0c3f. \u0c35\u0c40\u0c1f\u0c3f\u0c28\u0c3f \u0c15\u0c32\u0c3f\u0c2a\u0c3f \u0c35\u0c47\u0c38\u0c41\u0c15\u0c41\u0c02\u0c1f\u0c47 \u0c12\u0c15\u0c47 \u0c38\u0c3e\u0c32\u0c4d\u0c1f\u0c4d \u0c0e\u0c15\u0c4d\u0c15\u0c41\u0c35 \u0c2e\u0c4b\u0c24\u0c3e\u0c26\u0c41 \u0c2a\u0c4d\u0c30\u0c2e\u0c3e\u0c26\u0c02 \u0c09\u0c02\u0c1f\u0c41\u0c02\u0c26\u0c3f.",
        "major_clash": "\u0c39\u0c46\u0c1a\u0c4d\u0c1a\u0c30\u0c3f\u0c15! {a} \u0c2e\u0c30\u0c3f\u0c2f\u0c41 {b} \u0c2e\u0c27\u0c4d\u0c2f \u0c2a\u0c46\u0c26\u0c4d\u0c26 \u0c18\u0c30\u0c4d\u0c37\u0c23 \u0c09\u0c02\u0c26\u0c3f ({reason}). \u0c21\u0c3e\u0c15\u0c4d\u0c1f\u0c30\u0c4d\u200c\u0c28\u0c41 \u0c38\u0c02\u0c2a\u0c4d\u0c30\u0c26\u0c3f\u0c02\u0c1a\u0c02\u0c21\u0c3f.",
        "pair_ok": "{a} ({sa}) \u0c2e\u0c30\u0c3f\u0c2f\u0c41 {b} ({sb}) \u0c2e\u0c27\u0c4d\u0c2f \u0c12\u0c15\u0c47 \u0c38\u0c3e\u0c32\u0c4d\u0c1f\u0c4d \u0c32\u0c47\u0c26\u0c3e \u0c2a\u0c46\u0c26\u0c4d\u0c26 \u0c18\u0c30\u0c4d\u0c37\u0c23 \u0c15\u0c28\u0c3f\u0c2a\u0c3f\u0c02\u0c1a\u0c32\u0c47\u0c26\u0c41.",
        "timing_tip": "\u0c38\u0c3e\u0c27\u0c3e\u0c30\u0c23\u0c02\u0c17\u0c3e Pan 40 \u0c35\u0c02\u0c1f\u0c3f \u0c0e\u0c38\u0c3f\u0c21\u0c3f\u0c1f\u0c40 \u0c1f\u0c3e\u0c2c\u0c4d\u0c32\u0c46\u0c1f\u0c4d\u0c32\u0c41 \u0c2d\u0c4b\u0c1c\u0c28\u0c3e\u0c28\u0c3f\u0c15\u0c3f 30 \u0c28\u0c3f\u0c2e\u0c3f\u0c37\u0c3e\u0c32 \u0c2e\u0c41\u0c02\u0c26\u0c41, \u0c28\u0c4a\u0c2a\u0c4d\u0c2a\u0c3f \u0c2e\u0c02\u0c26\u0c41\u0c32\u0c41 \u0c2d\u0c4b\u0c1c\u0c28\u0c02 \u0c24\u0c30\u0c4d\u0c35\u0c3e\u0c24 \u0c35\u0c47\u0c38\u0c41\u0c15\u0c41\u0c02\u0c1f\u0c3e\u0c30\u0c41.",
    },
    "ta": {
        "offtopic": "\u0ba8\u0bbe\u0ba9\u0bcd \u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bc1 \u0baa\u0bbe\u0ba4\u0bc1\u0b95\u0bbe\u0baa\u0bcd\u0baa\u0bc1 \u0b89\u0ba4\u0bb5\u0bbf\u0baf\u0bbe\u0bb3\u0bb0\u0bcd. \u0bae\u0bbe\u0ba4\u0bcd\u0ba4\u0bbf\u0bb0\u0bc8\u0b95\u0bb3\u0bcd, \u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bc1 \u0bae\u0bcb\u0ba4\u0bb2\u0bcd\u0b95\u0bb3\u0bcd \u0bae\u0bb1\u0bcd\u0bb1\u0bc1\u0bae\u0bcd \u0bae\u0bb2\u0bbf\u0bb5\u0bc1 \u0bae\u0bbe\u0bb1\u0bcd\u0bb1\u0bc1 \u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bc1\u0b95\u0bb3\u0bcd \u0b95\u0bc1\u0bb1\u0bbf\u0ba4\u0bcd\u0ba4\u0bc1 \u0bae\u0b9f\u0bcd\u0b9f\u0bc1\u0bae\u0bc7 \u0baa\u0ba4\u0bbf\u0bb2\u0bb3\u0bbf\u0b95\u0bcd\u0b95 \u0bae\u0bc1\u0b9f\u0bbf\u0baf\u0bc1\u0bae\u0bcd. \u0ba4\u0baf\u0bb5\u0bc1\u0b9a\u0bc6\u0baf\u0bcd\u0ba4\u0bc1 \u0b92\u0bb0\u0bc1 \u0bae\u0bbe\u0ba4\u0bcd\u0ba4\u0bbf\u0bb0\u0bc8 \u0baa\u0bb1\u0bcd\u0bb1\u0bbf \u0b95\u0bc7\u0bb3\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd.",
        "greet": "\u0bb5\u0ba3\u0b95\u0bcd\u0b95\u0bae\u0bcd! Dolo 650, Augmentin 625 \u0b85\u0bb2\u0bcd\u0bb2\u0ba4\u0bc1 Pan 40 \u0baa\u0bcb\u0ba9\u0bcd\u0bb1 \u0b8e\u0ba8\u0bcd\u0ba4 \u0b87\u0ba8\u0bcd\u0ba4\u0bbf\u0baf \u0bae\u0bbe\u0ba4\u0bcd\u0ba4\u0bbf\u0bb0\u0bc8 \u0baa\u0bb1\u0bcd\u0bb1\u0bbf\u0baf\u0bc1\u0bae\u0bcd \u0b95\u0bc7\u0bb3\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd.",
        "not_found": "\u0b89\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0b95\u0bc7\u0bb3\u0bcd\u0bb5\u0bbf\u0baf\u0bbf\u0bb2\u0bcd \u0ba4\u0bc6\u0bb3\u0bbf\u0bb5\u0bbe\u0ba9 \u0bae\u0bbe\u0ba4\u0bcd\u0ba4\u0bbf\u0bb0\u0bc8 \u0baa\u0bc6\u0baf\u0bb0\u0bcd \u0b95\u0bbf\u0b9f\u0bc8\u0b95\u0bcd\u0b95\u0bb5\u0bbf\u0bb2\u0bcd\u0bb2\u0bc8. Dolo 650, Crocin, Pan 40 \u0b85\u0bb2\u0bcd\u0bb2\u0ba4\u0bc1 Augmentin 625 \u0b8e\u0ba9\u0bcd\u0bb1\u0bc1 \u0b9a\u0bca\u0bb2\u0bcd\u0bb2\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd.",
        "no_report": "\u0b87\u0ba9\u0bcd\u0ba9\u0bc1\u0bae\u0bcd \u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bc1\u0b9a\u0bcd \u0b9a\u0bc0\u0b9f\u0bcd\u0b9f\u0bc1 \u0b9a\u0bb0\u0bbf\u0baa\u0bbe\u0bb0\u0bcd\u0b95\u0bcd\u0b95\u0baa\u0bcd\u0baa\u0b9f\u0bb5\u0bbf\u0bb2\u0bcd\u0bb2\u0bc8.",
        "brand_info": "{brand} \u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bbf\u0bb2\u0bcd {salts} \u0b89\u0bb3\u0bcd\u0bb3\u0ba4\u0bc1{price_part}. {sub_part}\u0b87\u0ba4\u0bc1 \u0bb5\u0bc7\u0bb1\u0bc1 \u0bae\u0bbe\u0ba4\u0bcd\u0ba4\u0bbf\u0bb0\u0bc8\u0baf\u0bc1\u0b9f\u0ba9\u0bcd \u0bae\u0bcb\u0ba4\u0bc1\u0bae\u0bbe \u0b8e\u0ba9\u0bcd\u0bb1\u0bc1\u0bae\u0bcd \u0b95\u0bc7\u0b9f\u0bcd\u0b95\u0bb2\u0bbe\u0bae\u0bcd.",
        "sub_found": "\u0b85\u0ba4\u0bc7 \u0bae\u0bc2\u0bb2\u0baa\u0bcd\u0baa\u0bca\u0bb0\u0bc1\u0bb3\u0bcd \u0b95\u0bca\u0ba3\u0bcd\u0b9f \u0bae\u0bb2\u0bbf\u0bb5\u0bc1 \u0bae\u0bbe\u0bb1\u0bcd\u0bb1\u0bc1 {alt} \u0b9a\u0bc1\u0bae\u0bbe\u0bb0\u0bcd {alt_price} \u0bb0\u0bc2\u0baa\u0bbe\u0baf\u0bcd, {save} \u0bb0\u0bc2\u0baa\u0bbe\u0baf\u0bcd \u0bae\u0bbf\u0b9a\u0bcd\u0b9a\u0bae\u0bbe\u0b95\u0bc1\u0bae\u0bcd. ",
        "sub_none": "\u0b87\u0ba4\u0bc1 \u0b8f\u0bb1\u0bcd\u0b95\u0ba9\u0bb5\u0bc7 \u0bae\u0bb2\u0bbf\u0bb5\u0bbe\u0ba9 \u0bae\u0bbe\u0bb1\u0bcd\u0bb1\u0bc1\u0b95\u0bb3\u0bbf\u0bb2\u0bcd \u0b92\u0ba9\u0bcd\u0bb1\u0bbe\u0b95\u0bc1\u0bae\u0bcd. ",
        "dup_clash": "\u0b8e\u0b9a\u0bcd\u0b9a\u0bb0\u0bbf\u0b95\u0bcd\u0b95\u0bc8! {a} \u0bae\u0bb1\u0bcd\u0bb1\u0bc1\u0bae\u0bcd {b} \u0b87\u0bb0\u0ba3\u0bcd\u0b9f\u0bbf\u0bb2\u0bc1\u0bae\u0bcd {salt} \u0b89\u0bb3\u0bcd\u0bb3\u0ba4\u0bc1. \u0b87\u0bb0\u0ba3\u0bcd\u0b9f\u0bc8\u0baf\u0bc1\u0bae\u0bcd \u0b9a\u0bc7\u0bb0\u0bcd\u0ba4\u0bcd\u0ba4\u0bc1 \u0b8e\u0b9f\u0bc1\u0b95\u0bcd\u0b95 \u0bb5\u0bc7\u0ba3\u0bcd\u0b9f\u0bbe\u0bae\u0bcd.",
        "major_clash": "\u0b8e\u0b9a\u0bcd\u0b9a\u0bb0\u0bbf\u0b95\u0bcd\u0b95\u0bc8! {a} \u0bae\u0bb1\u0bcd\u0bb1\u0bc1\u0bae\u0bcd {b} \u0b87\u0b9f\u0bc8\u0baf\u0bc7 \u0baa\u0bc6\u0bb0\u0bbf\u0baf \u0bae\u0bcb\u0ba4\u0bb2\u0bcd \u0b89\u0bb3\u0bcd\u0bb3\u0ba4\u0bc1 ({reason}).",
        "pair_ok": "{a} ({sa}) \u0bae\u0bb1\u0bcd\u0bb1\u0bc1\u0bae\u0bcd {b} ({sb}) \u0b87\u0b9f\u0bc8\u0baf\u0bc7 \u0b92\u0bb0\u0bc7 \u0bae\u0bc2\u0bb2\u0baa\u0bcd\u0baa\u0bca\u0bb0\u0bc1\u0bb3\u0bcd \u0b85\u0bb2\u0bcd\u0bb2\u0ba4\u0bc1 \u0baa\u0bc6\u0bb0\u0bbf\u0baf \u0bae\u0bcb\u0ba4\u0bb2\u0bcd \u0b95\u0bbe\u0ba3\u0baa\u0bcd\u0baa\u0b9f\u0bb5\u0bbf\u0bb2\u0bcd\u0bb2\u0bc8.",
        "timing_tip": "Pan 40 \u0baa\u0bcb\u0ba9\u0bcd\u0bb1 \u0b85\u0bae\u0bbf\u0bb2\u0ba4\u0bcd\u0ba4\u0ba9\u0bcd\u0bae\u0bc8 \u0bae\u0bbe\u0ba4\u0bcd\u0ba4\u0bbf\u0bb0\u0bc8\u0b95\u0bb3\u0bcd \u0b89\u0ba3\u0bb5\u0bc1\u0b95\u0bcd\u0b95\u0bc1 30 \u0ba8\u0bbf\u0bae\u0bbf\u0b9f\u0b99\u0bcd\u0b95\u0bb3\u0bc1\u0b95\u0bcd\u0b95\u0bc1 \u0bae\u0bc1\u0ba9\u0bcd\u0baa\u0bc1\u0bae\u0bcd, \u0bb5\u0bb2\u0bbf \u0bae\u0bbe\u0ba4\u0bcd\u0ba4\u0bbf\u0bb0\u0bc8\u0b95\u0bb3\u0bcd \u0b89\u0ba3\u0bb5\u0bc1\u0b95\u0bcd\u0b95\u0bc1\u0baa\u0bcd \u0baa\u0bbf\u0bb1\u0b95\u0bc1\u0bae\u0bcd \u0b8e\u0b9f\u0bc1\u0b95\u0bcd\u0b95\u0baa\u0bcd\u0baa\u0b9f\u0bc1\u0bae\u0bcd.",
    },
}


def _doc_canon(s: str) -> str:
    v = (s or "").strip().lower()
    if v == "paracetamol":
        return "acetaminophen"
    if v == "acetylsalicylic acid":
        return "aspirin"
    return v


def _doc_clean_stt(text: str) -> str:
    s = (text or "").strip()
    regex_repls = [
        (r"\bdollar\s*650\b", "dolo 650"),
        (r"\bdolo\s*six\s*fifty\b", "dolo 650"),
        (r"\bcrossing\b", "crocin"),
        (r"\bcross\s*in\b", "crocin"),
        (r"\bpan\s*forty\b", "pan 40"),
        (r"\baugmentin\s*six\s*twenty\s*five\b", "augmentin 625"),
    ]
    for pat, rep in regex_repls:
        s = _sub_re.sub(pat, rep, s, flags=_sub_re.I)
    literal_repls = [
        ("\u0c21\u0c4b\u0c32\u0c4b", "dolo"),
        ("\u0c15\u0c4d\u0c30\u0c4b\u0c38\u0c3f\u0c28\u0c4d", "crocin"),
        ("\u0c2a\u0c4d\u0c2f\u0c3e\u0c28\u0c4d", "pan"),
        ("\u0c06\u0c17\u0c4d\u0c2e\u0c46\u0c02\u0c1f\u0c3f\u0c28\u0c4d", "augmentin"),
        ("\u0921\u094b\u0932\u094b", "dolo"),
        ("\u0915\u094d\u0930\u094b\u0938\u093f\u0928", "crocin"),
        ("\u092a\u0948\u0928", "pan"),
        ("\u0911\u0917\u092e\u0947\u0902\u091f\u093f\u0928", "augmentin"),
        ("\u0b9f\u0bcb\u0bb2\u0bcb", "dolo"),
        ("\u0b95\u0bc1\u0bb0\u0bcb\u0b9a\u0bbf\u0ba9\u0bcd", "crocin"),
        ("\u0baa\u0bbe\u0ba9\u0bcd", "pan"),
        ("\u0b86\u0b95\u0bcd\u0bae\u0bc6\u0ba9\u0bcd\u0b9f\u0bbf\u0ba9\u0bcd", "augmentin"),
    ]
    for old, rep in literal_repls:
        s = s.replace(old, rep)
    return s


def _doc_extract_brands(cur, text: str, allow_single_word: bool) -> list[dict]:
    clean = _sub_re.sub(r"[^a-zA-Z0-9\s\-\.]", " ", text or "").lower()
    tokens = [w for w in clean.split() if len(w) >= 2]
    found = []
    seen_keys = set()

    def _try_phrase(phrase: str, strict_exact: bool = False):
        row = cur.execute(
            "SELECT brand_key, display_name, ingredients_json, salt_count, price_inr "
            "FROM indian_brands WHERE brand_key = ? LIMIT 1",
            (phrase,),
        ).fetchone()
        if not row and not strict_exact:
            row = cur.execute(
                "SELECT brand_key, display_name, ingredients_json, salt_count, price_inr "
                "FROM indian_brands WHERE brand_key LIKE ? ORDER BY LENGTH(brand_key) ASC LIMIT 1",
                (f"{phrase} %",),
            ).fetchone()
            if not row and len(phrase) >= 5:
                row = cur.execute(
                    "SELECT brand_key, display_name, ingredients_json, salt_count, price_inr "
                    "FROM indian_brands WHERE brand_key LIKE ? ORDER BY LENGTH(brand_key) ASC LIMIT 1",
                    (f"{phrase}%",),
                ).fetchone()
        if row and row[0] not in seen_keys:
            seen_keys.add(row[0])
            found.append({
                "brand_key": row[0],
                "display_name": row[1],
                "ingredients": _holo_parse_ings(row[2]),
                "salt_count": int(row[3] or 1),
                "price_inr": float(row[4]) if row[4] is not None else None,
            })
            return True
        return False

    used_idx = set()
    for span in (3, 2):
        for i in range(len(tokens) - span + 1):
            if any(j in used_idx for j in range(i, i + span)):
                continue
            seg = tokens[i : i + span]
            if all(w in _DOC_STOPWORDS or w in _DOC_OFFTOPIC_WORDS for w in seg):
                continue
            if seg[0] in _DOC_STOPWORDS or seg[0] in _DOC_OFFTOPIC_WORDS:
                continue
            phrase = " ".join(seg)
            has_num = any(any(ch.isdigit() for ch in w) for w in seg)
            if _try_phrase(phrase, strict_exact=not has_num):
                for j in range(i, i + span):
                    used_idx.add(j)

    known_singles = {
        "dolo", "crocin", "calpol", "augmentin", "combiflam", "ecosprin", "warfarin",
        "metformin", "telma", "azithral", "zerodol", "glycomet", "montair", "asthalin",
        "allegra", "cetirizine", "pantoprazole", "paracetamol", "ibuprofen", "aspirin",
    }
    for i, w in enumerate(tokens):
        if i in used_idx or len(w) < 4 or w in _DOC_STOPWORDS or w in _DOC_OFFTOPIC_WORDS or w.isdigit():
            continue
        if allow_single_word or any(ch.isdigit() for ch in w) or w in known_singles:
            _try_phrase(w, strict_exact=False)
        if len(found) >= 3:
            break
    return found


@app.post("/api/doctor/ask")
async def doctor_ask(req: _DoctorAskReq):
    """Conversational tablet Q&A grounded in the 242K Indian brand DB with strict off-topic refusal."""
    lang = req.language if req.language in _DOC_MSG else "en"
    m = _DOC_MSG[lang]
    q_raw = _doc_clean_stt(req.question or "")
    q_low = q_raw.lower()
    words = set(_sub_re.findall(r"[a-zA-Z0-9\u0900-\u097f\u0c00-\u0c7f\u0b80-\u0bff]+", q_low))

    if not q_raw:
        return {"reply": m["greet"], "on_topic": True, "last_brand": req.last_brand}
    if q_low.strip("!?., ") in _DOC_GREETINGS:
        return {"reply": m["greet"], "on_topic": True, "last_brand": req.last_brand}

    has_med_cue = bool(words & _DOC_MED_CUES) or bool(_sub_re.search(r"\b\d{2,4}\s*mg\b", q_low))
    has_offtopic = bool(words & _DOC_OFFTOPIC_WORDS)
    if has_offtopic and not has_med_cue:
        return {"reply": m["offtopic"], "on_topic": False, "last_brand": req.last_brand}

    con = _holo_sqlite3.connect(str(_HOLO_DB_PATH)) if _HOLO_DB_PATH.exists() else None
    try:
        cur = con.cursor() if con else None
        matched = _doc_extract_brands(cur, q_raw, allow_single_word=has_med_cue) if cur else []

        if not matched and not has_med_cue:
            return {"reply": m["offtopic"], "on_topic": False, "last_brand": req.last_brand}

        followup_cues = (
            "cheap", "cheaper", "price", "cost", "substitute", "alternative", "salt", "ingredient",
            "\u0938\u0938\u094d\u0924", "\u0926\u093e\u092e", "\u0915\u0940\u092e\u0924",
            "\u0c24\u0c15\u0c4d\u0c15\u0c41\u0c35", "\u0c27\u0c30", "\u0bae\u0bb2\u0bbf\u0bb5\u0bc1", "\u0bb5\u0bbf\u0bb2\u0bc8",
        )
        if not matched and req.last_brand and cur and any(k in q_low for k in followup_cues):
            matched = _doc_extract_brands(cur, req.last_brand, allow_single_word=True)

        if len(matched) >= 2:
            a, b = matched[0], matched[1]
            sa_c = {_doc_canon(x) for x in a["ingredients"]}
            sb_c = {_doc_canon(x) for x in b["ingredients"]}
            overlap = sa_c & sb_c
            if overlap:
                return {
                    "reply": m["dup_clash"].format(a=a["display_name"], b=b["display_name"], salt=sorted(overlap)[0].title()),
                    "on_topic": True,
                    "last_brand": a["display_name"],
                }
            for x in sa_c:
                for y in sb_c:
                    reason = _DOC_MAJOR_PAIRS.get(frozenset({x, y}))
                    if reason:
                        return {
                            "reply": m["major_clash"].format(a=a["display_name"], b=b["display_name"], reason=reason),
                            "on_topic": True,
                            "last_brand": a["display_name"],
                        }
            return {
                "reply": m["pair_ok"].format(
                    a=a["display_name"], b=b["display_name"],
                    sa=", ".join(a["ingredients"]) or "unknown salt",
                    sb=", ".join(b["ingredients"]) or "unknown salt",
                ),
                "on_topic": True,
                "last_brand": a["display_name"],
            }

        if len(matched) == 1 and cur:
            brand = matched[0]
            sub_fn = globals().get("_sub_find") or globals().get("_sub_find_for_brand")
            sub_data = sub_fn(cur, brand["display_name"], limit=2) if sub_fn else {}
            subs = sub_data.get("substitutes") or []
            if brand["price_inr"] is not None:
                p_int = round(brand["price_inr"])
                price_part = {
                    "en": f" (indicative pack price about {p_int} rupees)",
                    "hi": f" (\u0905\u0928\u0941\u092e\u093e\u0928\u093f\u0924 \u0915\u0940\u092e\u0924 \u0932\u0917\u092d\u0917 {p_int} \u0930\u0941\u092a\u092f\u0947)",
                    "te": f" (\u0c38\u0c41\u0c2e\u0c3e\u0c30\u0c41 \u0c27\u0c30 {p_int} \u0c30\u0c42\u0c2a\u0c3e\u0c2f\u0c32\u0c41)",
                    "ta": f" (\u0b9a\u0bc1\u0bae\u0bbe\u0bb0\u0bcd \u0bb5\u0bbf\u0bb2\u0bc8 {p_int} \u0bb0\u0bc2\u0baa\u0bbe\u0baf\u0bcd)",
                }[lang]
            else:
                price_part = ""
            sub_part = (
                m["sub_found"].format(alt=subs[0]["display_name"], alt_price=round(subs[0]["price_inr"]), save=round(subs[0]["savings_inr"]))
                if subs else m["sub_none"]
            )
            return {
                "reply": m["brand_info"].format(brand=brand["display_name"], salts=", ".join(brand["ingredients"]) or "active salt", price_part=price_part, sub_part=sub_part),
                "on_topic": True,
                "last_brand": brand["display_name"],
            }

        timing_cues = ("timing", "schedule", "food", "meal", "before", "after", "morning", "night", "\u0938\u092e\u092f", "\u0c38\u0c2e\u0c2f\u0c02", "\u0ba8\u0bc7\u0bb0\u0bae\u0bcd")
        if any(k in q_low for k in timing_cues):
            return {"reply": m["timing_tip"], "on_topic": True, "last_brand": req.last_brand}

        report_cues = ("report", "prescription", "red", "danger", "clash", "my med", "safe", "\u0916\u0924\u0930\u093e", "\u0c2a\u0c4d\u0c30\u0c2e\u0c3e\u0c26\u0c02", "\u0b86\u0baa\u0ba4\u0bcd\u0ba4\u0bc1")
        if any(k in q_low for k in report_cues):
            return {"reply": req.report_summary.strip() or m["no_report"], "on_topic": True, "last_brand": req.last_brand}

        return {"reply": m["not_found"], "on_topic": True, "last_brand": req.last_brand}
    finally:
        if con:
            con.close()


# ---------------- UNIVERSAL VOICE TRANSCRIPTION FALLBACK (FOR NON-CHROME BROWSERS) ----------------
import base64 as _stt_b64
import uuid as _stt_uuid


class _DoctorTranscribeReq(_SubBaseModel):
    audio_b64: str
    language: str = "en"


def _stt_via_groq(wav_bytes: bytes, lang: str, api_key: str) -> str:
    boundary = f"----RxBoundary{_stt_uuid.uuid4().hex}"
    parts = []
    for name, val in [("model", "whisper-large-v3-turbo"), ("language", lang), ("prompt", "Indian tablets: Dolo 650, Crocin, Augmentin 625, Pan 40, Ecosprin, Warfarin, Combiflam.")]:
        parts.append(f"--{boundary}\r\nContent-Disposition: form-data; name=\"{name}\"\r\n\r\n{val}\r\n".encode("utf-8"))
    parts.append(
        f"--{boundary}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"question.wav\"\r\nContent-Type: audio/wav\r\n\r\n".encode("utf-8")
        + wav_bytes
        + b"\r\n"
    )
    parts.append(f"--{boundary}--\r\n".encode("utf-8"))
    body = b"".join(parts)
    req = _simli_urlreq.Request(
        "https://api.groq.com/openai/v1/audio/transcriptions",
        data=body,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": f"multipart/form-data; boundary={boundary}",
            "User-Agent": "RxSafety/1.0",
        },
        method="POST",
    )
    with _simli_urlreq.urlopen(req, timeout=20) as resp:
        data = _holo_json.loads(resp.read().decode("utf-8"))
        return (data.get("text") or "").strip()


_STT_GEMINI_MODELS_CACHE: list[str] = []


def _stt_discover_gemini_models(api_key: str) -> list[str]:
    if _STT_GEMINI_MODELS_CACHE:
        return list(_STT_GEMINI_MODELS_CACHE)
    picked: list[str] = []
    env_model = _simli_read_env("GEMINI_MODEL").replace("models/", "").strip()
    if env_model:
        picked.append(env_model)
    try:
        url = f"https://generativelanguage.googleapis.com/v1beta/models?key={api_key}"
        req = _simli_urlreq.Request(url, headers={"Accept": "application/json"}, method="GET")
        with _simli_urlreq.urlopen(req, timeout=12) as resp:
            data = _holo_json.loads(resp.read().decode("utf-8"))
            avail = []
            for item in data.get("models") or []:
                methods = item.get("supportedGenerationMethods") or []
                name = (item.get("name") or "").replace("models/", "").strip()
                low = name.lower()
                if "generateContent" not in methods or "gemini" not in low:
                    continue
                if any(bad in low for bad in ("embedding", "aqa", "imagen", "veo", "tts", "image", "robotics", "computer-use")):
                    continue
                avail.append(name)
            preferred = [
                "gemini-2.5-flash",
                "gemini-2.5-flash-lite",
                "gemini-flash-latest",
                "gemini-2.5-pro",
            ]
            for pref in preferred:
                if pref in avail and pref not in picked:
                    picked.append(pref)
            for name in avail:
                if "flash" in name.lower() and name not in picked:
                    picked.append(name)
            for name in avail:
                if name not in picked:
                    picked.append(name)
    except Exception:
        pass
    if not picked:
        picked = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-flash-latest"]
    _STT_GEMINI_MODELS_CACHE[:] = picked[:5]
    return list(_STT_GEMINI_MODELS_CACHE)


def _stt_via_gemini(audio_b64: str, lang: str, api_key: str) -> str:
    lang_names = {"en": "English", "hi": "Hindi", "te": "Telugu", "ta": "Tamil"}
    lname = lang_names.get(lang, "English")
    prompt = (
        f"Transcribe this short spoken audio accurately in {lname} (or English if spoken in English). "
        "The user may mention Indian medicine names like Dolo 650, Crocin, Augmentin 625, Pan 40, Ecosprin, Warfarin, Metformin, Combiflam. "
        "Return ONLY the plain transcript text with no quotes or commentary. If silent or unclear, return an empty string."
    )
    payload = _holo_json.dumps({
        "contents": [{
            "parts": [
                {"text": prompt},
                {"inlineData": {"mimeType": "audio/wav", "data": audio_b64}},
            ]
        }]
    }).encode("utf-8")
    errors = []
    for model in _stt_discover_gemini_models(api_key):
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
        req = _simli_urlreq.Request(url, data=payload, headers={"Content-Type": "application/json"}, method="POST")
        try:
            with _simli_urlreq.urlopen(req, timeout=20) as resp:
                data = _holo_json.loads(resp.read().decode("utf-8"))
                cands = data.get("candidates") or []
                if cands:
                    parts = (cands[0].get("content") or {}).get("parts") or []
                    txt = " ".join(p.get("text", "") for p in parts).strip()
                    return txt.strip('"\' ')
                return ""
        except _simli_urlerr.HTTPError as exc:
            body = exc.read().decode("utf-8", errors="ignore")[:120]
            errors.append(f"{model}({exc.code}): {body}")
        except Exception as exc:
            errors.append(f"{model}: {exc}")
    raise RuntimeError("Gemini STT failed: " + " | ".join(errors)[:220])


def _stt_transcribe_sync(audio_b64: str, lang: str) -> dict:
    clean_b64 = (audio_b64 or "").split(",")[-1].strip()
    if not clean_b64:
        return {"ok": False, "text": "", "reason": "empty_audio"}
    wav_bytes = _stt_b64.b64decode(clean_b64)
    if len(wav_bytes) < 1000:
        return {"ok": False, "text": "", "reason": "too_short"}

    groq_key = _simli_read_env("GROQ_API_KEY")
    gem_key = _simli_read_env("GEMINI_API_KEY") or _simli_read_env("GOOGLE_API_KEY")

    errors = []
    if groq_key:
        try:
            txt = _stt_via_groq(wav_bytes, lang, groq_key)
            return {"ok": True, "text": txt, "provider": "groq"}
        except Exception as e:
            errors.append(str(e))
    if gem_key:
        try:
            txt = _stt_via_gemini(clean_b64, lang, gem_key)
            return {"ok": True, "text": txt, "provider": "gemini"}
        except Exception as e:
            errors.append(str(e))

    if not groq_key and not gem_key:
        return {"ok": False, "text": "", "reason": "no_stt_key"}
    return {"ok": False, "text": "", "reason": "; ".join(errors)[:180]}


@app.post("/api/doctor/transcribe")
async def doctor_transcribe(req: _DoctorTranscribeReq):
    """Server-side WAV transcription fallback when browser SpeechRecognition hits network errors."""
    lang = req.language if req.language in ("en", "hi", "te", "ta") else "en"
    return await _simli_asyncio.to_thread(_stt_transcribe_sync, req.audio_b64, lang)

from backend.community_store import community_router as _community_router
app.include_router(_community_router)

from backend.voice_fastpath import attach_voice_fastpath as _attach_voice_fastpath
_attach_voice_fastpath(app)

# --- GEO_LANG_AUTO_DETECT ---
from backend.geo_lang import attach_geo_language as _attach_geo_language
_attach_geo_language(app)

# --- USER_PILL_CACHE_STAGE ---
from backend.user_pill_cache import attach_user_pill_cache as _attach_user_pill_cache
_attach_user_pill_cache(
    app,
    db_path=globals().get("_HOLO_DB_PATH"),
    extract_fn=globals().get("_doc_extract_brands"),
    canon_fn=globals().get("_doc_canon"),
    major_pairs=globals().get("_DOC_MAJOR_PAIRS"),
    doctor_ask_fn=globals().get("doctor_ask"),
    doctor_req_cls=globals().get("_DoctorAskReq"),
)

# --- PWA_AND_COMMUNITY_STORIES ---
from backend.pwa_routes import attach_pwa_routes as _attach_pwa_routes
_attach_pwa_routes(app)
from backend.community_stories import stories_router as _stories_router
app.include_router(_stories_router)

# --- SECURITY_HARDENING_V1 ---
from backend.security import attach_security_middleware as _attach_security_middleware
_attach_security_middleware(app)

# --- SENTRY_MONITORING_V1 ---
from backend.security import init_sentry_if_configured as _init_sentry_if_configured
_init_sentry_if_configured()
