import asyncio
import json
import os
import sys
from dotenv import load_dotenv
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

load_dotenv()

MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

SUPPORTED_LANGUAGES: dict[str, str] = {
    "en": "English",
    "hi": "Hindi (Devanagari script)",
    "te": "Telugu (Telugu script)",
    "ta": "Tamil (Tamil script)",
}


class GroundedInteractionAlert(BaseModel):
    drugs: str = Field(description="Pair of interacting drug names.")
    severity: str = Field(description="Exact severity from evidence: Major, Moderate, or Minor.")
    plain_explanation: str = Field(
        description="Simple patient-friendly explanation grounded strictly in the provided DDInter and FDA text."
    )
    source_citation: str = Field(
        description="Source cited from evidence (e.g., DDInter 2.0 + OpenFDA Warfarin label)."
    )


class GroundedDuplicateAlert(BaseModel):
    ingredient: str = Field(description="Shared active ingredient name.")
    matched_medicines: list[str] = Field(description="Brand/medicine inputs containing this same ingredient.")
    plain_explanation: str = Field(
        description="Simple warning explaining why taking duplicate active ingredients is risky."
    )


class SafetyExplanation(BaseModel):
    language: str = Field(description="Target language code used for the explanation.")
    headline: str = Field(description="One-sentence patient-friendly summary of the overall safety check.")
    risk_summary: str = Field(description="2-3 clear sentences explaining the risk level without medical jargon.")
    interaction_alerts: list[GroundedInteractionAlert] = Field(
        description="Explanations for Major and Moderate interactions present in the evidence."
    )
    duplicate_salt_alerts: list[GroundedDuplicateAlert] = Field(
        description="Explanations for duplicate active ingredients present in the evidence."
    )
    questions_for_doctor: list[str] = Field(
        description="2-4 practical questions the patient should ask their doctor or pharmacist."
    )
    manual_review_note: str = Field(
        description="Warning if any medicines were unresolved or unmatched; empty string if all matched."
    )
    medical_disclaimer: str = Field(
        description="Clear reminder not to stop prescribed medicines abruptly without consulting a doctor."
    )


SYSTEM_INSTRUCTION = """You are a clinical prescription safety communicator.
Your job is to translate verified structured pharmacovigilance evidence into clear, calm, patient-friendly language.

STRICT GROUNDING RULES:
1. Use ONLY facts present in the provided EVIDENCE JSON. Never invent interactions, side effects, dosages, or alternative medicines.
2. Focus interaction_alerts on Major and Moderate interactions from the evidence. Do not invent severity levels.
3. Always preserve exact drug/ingredient names (you may transliterate or keep English drug names in parentheses so pharmacists can read them).
4. NEVER tell the patient to abruptly stop taking a prescribed medication (such as Warfarin). Always advise confirming changes with their doctor or pharmacist.
5. If unresolved_medicines or graph_unmatched_drugs is non-empty, clearly explain in manual_review_note that those medicines could not be fully checked and require pharmacist review.
6. Write all natural-language fields in the requested target language. Keep JSON keys in English."""


def _build_evidence_context(report: dict) -> dict:
    """Keep only verified clinical fields to minimize prompt noise and latency."""
    return {
        "overall_risk": report.get("overall_risk"),
        "requires_manual_review": report.get("requires_manual_review"),
        "summary": report.get("summary"),
        "normalized_drugs": [
            {
                "input_name": d.get("input_name"),
                "ingredient_name": d.get("ingredient_name"),
                "found": d.get("found"),
                "needs_user_confirmation": d.get("needs_user_confirmation"),
            }
            for d in report.get("normalized_drugs", [])
        ],
        "unresolved_medicines": report.get("unresolved_medicines", []),
        "graph_unmatched_drugs": report.get("graph_unmatched_drugs", []),
        "duplicate_ingredients": report.get("duplicate_ingredients", []),
        "interactions": [
            i for i in report.get("interactions", []) if i.get("severity") in ("Major", "Moderate")
        ],
        "fda_evidence": [
            {
                "drug": f.get("query"),
                "boxed_warning": f.get("boxed_warning"),
                "drug_interactions": f.get("drug_interactions"),
                "warnings_and_cautions": f.get("warnings_and_cautions"),
                "source_url": f.get("source_url"),
            }
            for f in report.get("fda_evidence", [])
            if f.get("found")
        ],
    }


def _generate_explanation_sync(report: dict, language: str) -> dict:
    """Synchronous Gemini structured-output call (executed off the FastAPI event loop)."""
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    lang_code = language.lower().strip()
    if lang_code not in SUPPORTED_LANGUAGES:
        lang_code = "en"

    if not api_key:
        return {
            "available": False,
            "error": "GEMINI_API_KEY is not set in .env. Returning deterministic Graph-RAG evidence only.",
        }

    evidence = _build_evidence_context(report)
    target_lang_label = SUPPORTED_LANGUAGES[lang_code]
    prompt = (
        f"Target language: {target_lang_label} (code: {lang_code}).\n\n"
        f"VERIFIED EVIDENCE JSON:\n{json.dumps(evidence, ensure_ascii=False, indent=2)}"
    )

    client = genai.Client(api_key=api_key)
    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=prompt,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_INSTRUCTION,
            response_mime_type="application/json",
            response_schema=SafetyExplanation,
            temperature=0.1,
        ),
    )

    parsed = SafetyExplanation.model_validate_json(response.text)
    return {
        "available": True,
        "model": MODEL_NAME,
        **parsed.model_dump(),
    }


async def generate_grounded_explanation(report: dict, language: str = "en") -> dict:
    """Async wrapper so LLM calls do not block FastAPI's event loop."""
    try:
        return await asyncio.to_thread(_generate_explanation_sync, report, language)
    except Exception as exc:
        return {
            "available": False,
            "error": f"Explanation generation failed: {exc}",
        }


if __name__ == "__main__":
    from backend.core.safety_engine import analyze_prescription

    lang = sys.argv[1] if len(sys.argv) > 1 else "en"
    sample = ["Ecosprin 75", "Warfarin", "Dolo 650", "Crocin"]

    async def _demo():
        report = await analyze_prescription(sample)
        explanation = await generate_grounded_explanation(report, language=lang)
        print(json.dumps(explanation, ensure_ascii=False, indent=2))

    asyncio.run(_demo())