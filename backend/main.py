import asyncio
from typing import Literal
import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from backend.core.explainer import generate_grounded_explanation
from backend.core.ocr import (
    MAX_IMAGE_BYTES,
    extract_medicines_from_image,
    normalize_image_bytes,
    resolve_mime_type,
)
from backend.core.openfda import fetch_fda_label
from backend.core.rxnorm import detect_duplicate_salts, resolve_medicine
from backend.core.safety_engine import analyze_prescription

load_dotenv()

app = FastAPI(title="Prescription Safety Graph-RAG API", version="0.5.0")

# Allow local frontend dev servers (React/Vite/Streamlit) to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PrescriptionInput(BaseModel):
    medicines: list[str] = Field(
        ...,
        min_length=1,
        examples=[["Ecosprin 75", "Warfarin", "Dolo 650", "Crocin"]],
    )


class ExplainPrescriptionInput(PrescriptionInput):
    language: Literal["en", "hi", "te", "ta"] = Field(
        default="en",
        description="Output language for grounded explanation: en, hi, te, or ta.",
    )


async def _read_validated_image(file: UploadFile) -> tuple[bytes, str]:
    """Validate uploaded image MIME type, size, and actual pixel bytes."""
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


@app.get("/")
def root():
    return {"message": "Prescription Safety API is running. Visit /docs to test endpoints."}


@app.get("/health")
def health_check():
    return {"status": "ok", "phase": "4b-ocr-graphrag-multilingual"}


@app.post("/api/normalize")
async def normalize_prescription(payload: PrescriptionInput):
    async with httpx.AsyncClient(timeout=12.0) as client:
        normalized = await asyncio.gather(
            *(resolve_medicine(client, med) for med in payload.medicines)
        )

    duplicates = detect_duplicate_salts(normalized)
    return {
        "count": len(normalized),
        "normalized_drugs": normalized,
        "duplicate_ingredients": duplicates,
    }


@app.get("/api/fda-label/{drug_name}")
async def get_fda_label(drug_name: str):
    async with httpx.AsyncClient(timeout=12.0) as client:
        return await fetch_fda_label(client, drug_name)


@app.post("/api/check-interactions")
async def check_interactions(payload: PrescriptionInput):
    return await analyze_prescription(payload.medicines)


@app.post("/api/analyze-and-explain")
async def analyze_and_explain(payload: ExplainPrescriptionInput):
    report = await analyze_prescription(payload.medicines)
    explanation = await generate_grounded_explanation(report, language=payload.language)
    return {
        "evidence_report": report,
        "explanation": explanation,
    }


@app.post("/api/extract-prescription")
async def extract_prescription(file: UploadFile = File(...)):
    image_bytes, mime_type = await _read_validated_image(file)
    return await extract_medicines_from_image(
        image_bytes, mime_type, already_normalized=True
    )


@app.post("/api/analyze-prescription-image")
async def analyze_prescription_image(
    file: UploadFile = File(...),
    language: Literal["en", "hi", "te", "ta"] = Form(default="en"),
):
    image_bytes, mime_type = await _read_validated_image(file)
    ocr_result = await extract_medicines_from_image(
        image_bytes, mime_type, already_normalized=True
    )

    medicines = ocr_result.get("medicine_names") or []
    if not medicines:
        return {
            "ocr_extraction": ocr_result,
            "evidence_report": None,
            "explanation": None,
            "message": "No medicines could be reliably extracted from this image. Please upload a clearer photo or type the medicine names manually.",
        }

    report = await analyze_prescription(medicines)
    if any(
        m.get("needs_user_confirmation")
        for m in ocr_result.get("extracted_medicines", [])
    ):
        report["requires_manual_review"] = True

    explanation = await generate_grounded_explanation(report, language=language)
    return {
        "ocr_extraction": ocr_result,
        "evidence_report": report,
        "explanation": explanation,
    }