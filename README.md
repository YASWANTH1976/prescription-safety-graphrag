# Prescription Safety Graph-RAG

An evidence-grounded medication safety and reconciliation web application built for Indian prescriptions, supporting **English, Hindi (हिन्दी), Telugu (తెలుగు), and Tamil (தமிழ்)** across UI, grounded clinical explanations, and neural voice read-aloud.

## Why This Exists

Medication conflicts rarely happen because patients ignore doctors—they happen in the gap between the clinic visit, the pharmacy counter, and the home pill cabinet:
- Patients buy over-the-counter strips (e.g., `Dolo 650` and `Crocin 500`) without realizing both contain the exact same active salt (`acetaminophen`).
- Adding a common NSAID or aspirin strip (`Ecosprin 75`) on top of an anticoagulant (`Warfarin`) creates a major bleeding hazard.
- Clinical warnings and FDA drug labels are written in dense English, making them hard for elderly patients and caregivers to act on safely.

## Core Design Rule: Separation of Safety and Language

This system **never asks an LLM to guess medical risks**.
- **100% Deterministic Clinical Verification:** NIH RxNorm active-ingredient normalization, Neo4j AuraDB (`DDInter 2.0`) pairwise interaction graph queries, OpenFDA label retrieval, duplicate-salt grouping, allergy/condition rules, and home red-flag symptom checks all execute in deterministic Python and Cypher.
- **Strictly Constrained LLM Usage:** `gemini-3.5-flash-lite` (at low temperature) is restricted to prescription Vision OCR and translating already-verified evidence into plain English, Hindi, Telugu, or Tamil. If Gemini is temporarily unavailable, the app degrades gracefully to localized deterministic safety alerts without crashing.

## System Architecture

```text
[Webcam / Upload / Voice / Typing (EN, HI, TE, TA)]
                        │
                        ▼
    [Pillow Image Check + Gemini Vision OCR]
                        │
                        ▼
   [Human-in-the-Loop Editable Chips + Timing]
                        │
                        ▼
  ┌────────────────────────────────────────────┐
  │        Deterministic Safety Engine         │
  │  1. NIH RxNorm + Indian/Indic Brand Map    │
  │  2. Neo4j DDInter 2.0 Interaction Graph    │
  │  3. OpenFDA Official Label Excerpts        │
  │  4. Python Allergy/Condition & Red Flags   │
  │  5. 1-0-1 Pill Schedule + SHA-256 Receipt  │
  └────────────────────────────────────────────┘
                        │
                        ▼
  [Grounded Multilingual Explainer + Sarvam AI / Web Speech Audio]

## Reproducibility & TTS Fallback

- **Local Indian Brand Database:** `backend/data/indian_brands.db` (242K+ Indian brands, ~28 MB SQLite) is rebuilt via:
  ```bash
  python scripts/build_indian_brands_db.py
  ```
- **Voice Output (Optional API Key):** Set `SARVAM_API_KEY` in `.env` to use Sarvam AI TTS (`en-IN`, `hi-IN`, `te-IN`, `ta-IN`). When `SARVAM_API_KEY` is unset or unreachable, `backend/core/tts.py` automatically returns `provider: "web_speech_fallback"` so the UI falls back to browser `speechSynthesis`.
- **Verification:** Run `PYTHONUTF8=1 python -m pytest -v` (current baseline: 13 passed).
- **Clinical Boundary:** Deterministic alias resolution, FDC unpacking, and duplicate-salt warnings assist prescription review only; they do not diagnose conditions or replace physician/pharmacist sign-off.

## Future Roadmap

- **Documented-Profile Cross-Checking (Patient ID):** Attach user- or clinician-entered `allergies`, `conditions`, and `active_meds` to the existing PIN-hashed, DPDP-consent Patient ID store (`patient_store`), then cross-check newly scanned prescriptions against documented history alongside duplicate-salt checks.
- **Deterministic Drug-Food Precautions:** Add rule-based salt-to-food cautions inside `safety_engine.py` across `en`, `hi`, `te`, and `ta` (for example: consistent vitamin K greens intake with warfarin, alcohol caution with acetaminophen, dairy/calcium spacing with thyroid meds and certain antibiotics).
- **Explicit Out-of-Scope Boundaries:** No "body scanning" to discover unknown biological allergies and no automated full personalized diet/meal-plan prescriptions (those require labs, skin/blood tests, and licensed clinical care).
