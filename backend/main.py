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