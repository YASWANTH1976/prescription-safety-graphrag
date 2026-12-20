import asyncio
import io
import json
import mimetypes
import os
import sys
from pathlib import Path
from typing import Literal
from dotenv import load_dotenv
from google import genai
from google.genai import types
from PIL import Image, ImageOps, UnidentifiedImageError
from pydantic import BaseModel, Field

load_dotenv()

MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
ALLOWED_MIME_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_IMAGE_BYTES = 10 * 1024 * 1024  # 10 MB
MAX_DIMENSION = 2048


class ExtractedMedicine(BaseModel):
    raw_text: str = Field(
        description="Exact text read from the prescription or medicine strip."
    )
    medicine_name: str = Field(
        description="Clean brand or generic medicine name suitable for RxNorm lookup (e.g., 'Ecosprin 75', 'Warfarin', 'Dolo 650')."
    )
    dosage: str = Field(
        description="Strength/dosage if visible (e.g., '650 mg', '5 mg'); empty string if not visible."
    )
    frequency: str = Field(
        description="Dosing schedule if visible (e.g., '1-0-1', 'Once daily after food'); empty string if not visible."
    )
    confidence: Literal["high", "medium", "low"] = Field(
        description="Confidence in reading the medicine name accurately."
    )
    needs_user_confirmation: bool = Field(
        description="True if handwriting is unclear, partially cut off, or confidence is medium/low."
    )


class PrescriptionExtraction(BaseModel):
    is_valid_prescription_or_medicine: bool = Field(
        description="True if the image shows a medical prescription, medicine strip, tablet blister pack, or pill bottle."
    )
    image_quality_note: str = Field(
        description="Brief note on image clarity, lighting, or handwriting legibility."
    )
    extracted_medicines: list[ExtractedMedicine] = Field(
        description="List of medicines identified in the image. Empty list if none found."
    )


OCR_SYSTEM_INSTRUCTION = """You are a careful medical prescription and medicine-strip OCR extractor.
Read ONLY medicine names, dosages, and schedules actually visible in the image.

STRICT SAFETY RULES:
1. Never guess or hallucinate a medicine name if the text is illegible. If partially readable, provide your best reading and set confidence='low' and needs_user_confirmation=true.
2. Put only the clean medicine/brand name (with strength if part of a common brand like 'Dolo 650' or 'Ecosprin 75') in medicine_name so it can be normalized against RxNorm.
3. Ignore patient names, doctor names, hospital headers, phone numbers, dates, and clinic addresses.
4. If the image is NOT a prescription or medicine package, set is_valid_prescription_or_medicine=false and return an empty extracted_medicines list."""


def resolve_mime_type(content_type: str | None, filename: str | None) -> str | None:
    """Validate uploaded MIME type, falling back to file extension if needed."""
    if content_type in ALLOWED_MIME_TYPES:
        return content_type
    if filename:
        guessed, _ = mimetypes.guess_type(filename)
        if guessed in ALLOWED_MIME_TYPES:
            return guessed
    return None


def normalize_image_bytes(raw_bytes: bytes) -> tuple[bytes, str]:
    """Verify real image bytes, fix EXIF rotation, and encode cleanly as RGB JPEG."""
    try:
        with Image.open(io.BytesIO(raw_bytes)) as img:
            img = ImageOps.exif_transpose(img).convert("RGB")
            img.thumbnail((MAX_DIMENSION, MAX_DIMENSION))
            buf = io.BytesIO()
            img.save(buf, format="JPEG", quality=92)
            return buf.getvalue(), "image/jpeg"
    except (UnidentifiedImageError, OSError) as exc:
        raise ValueError(
            "Uploaded file is not a valid image. Upload an actual photo or screenshot (not a renamed text file)."
        ) from exc


def _extract_prescription_sync(image_bytes: bytes, mime_type: str) -> dict:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return {
            "available": False,
            "error": "GEMINI_API_KEY is not set in .env.",
            "is_valid_prescription_or_medicine": False,
            "extracted_medicines": [],
            "medicine_names": [],
        }

    client = genai.Client(api_key=api_key)
    image_part = types.Part.from_bytes(data=image_bytes, mime_type=mime_type)

    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=[
            image_part,
            "Extract all visible medicines, dosages, and frequencies from this image.",
        ],
        config=types.GenerateContentConfig(
            system_instruction=OCR_SYSTEM_INSTRUCTION,
            response_mime_type="application/json",
            response_schema=PrescriptionExtraction,
            temperature=0.0,
        ),
    )

    parsed = PrescriptionExtraction.model_validate_json(response.text)

    for item in parsed.extracted_medicines:
        if item.confidence != "high":
            item.needs_user_confirmation = True

    return {
        "available": True,
        "model": MODEL_NAME,
        **parsed.model_dump(),
        "medicine_names": [
            m.medicine_name for m in parsed.extracted_medicines if m.medicine_name.strip()
        ],
    }


async def extract_medicines_from_image(
    image_bytes: bytes,
    mime_type: str,
    already_normalized: bool = False,
) -> dict:
    """Async wrapper around Gemini Vision OCR extraction."""
    try:
        if already_normalized:
            clean_bytes, clean_mime = image_bytes, mime_type
        else:
            clean_bytes, clean_mime = normalize_image_bytes(image_bytes)
        return await asyncio.to_thread(_extract_prescription_sync, clean_bytes, clean_mime)
    except ValueError as exc:
        return {
            "available": False,
            "error": str(exc),
            "is_valid_prescription_or_medicine": False,
            "extracted_medicines": [],
            "medicine_names": [],
        }
    except Exception as exc:
        return {
            "available": False,
            "error": f"OCR extraction failed: {exc}",
            "is_valid_prescription_or_medicine": False,
            "extracted_medicines": [],
            "medicine_names": [],
        }


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python -m backend.core.ocr <path_to_image>")
        sys.exit(1)

    img_path = Path(sys.argv[1])
    if not img_path.exists():
        print("Error: File not found.")
        sys.exit(1)

    result = asyncio.run(extract_medicines_from_image(img_path.read_bytes(), "image/png"))
    print(json.dumps(result, ensure_ascii=False, indent=2))