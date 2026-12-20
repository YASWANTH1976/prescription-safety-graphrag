import asyncio
import httpx
from dotenv import load_dotenv
from fastapi import FastAPI
from pydantic import BaseModel, Field

from backend.core.openfda import fetch_fda_label
from backend.core.rxnorm import detect_duplicate_salts, resolve_medicine
from backend.core.safety_engine import analyze_prescription

load_dotenv()

app = FastAPI(title="Prescription Safety Graph-RAG API", version="0.3.0")


class PrescriptionInput(BaseModel):
    medicines: list[str] = Field(
        ...,
        min_length=1,
        examples=[["Ecosprin 75", "Warfarin", "Dolo 650", "Crocin"]],
    )


@app.get("/")
def root():
    return {"message": "Prescription Safety API is running. Visit /docs to test endpoints."}


@app.get("/health")
def health_check():
    return {"status": "ok", "phase": "3-graphrag-retrieval"}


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