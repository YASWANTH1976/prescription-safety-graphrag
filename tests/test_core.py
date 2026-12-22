import re
import time
import pytest
from fastapi.testclient import TestClient

from backend.core.clinical_rules import (
    build_daily_schedule,
    build_handoff_receipt,
    evaluate_patient_guardrails,
    evaluate_red_flag_symptoms,
    parse_frequency_slots,
)
from backend.core.ocr import normalize_image_bytes, resolve_mime_type
from backend.core.resilience import SlidingWindowRateLimiter, TTLCache
from backend.core.rxnorm import _resolve_brand_alias, clean_name, detect_duplicate_salts
from backend.main import app


SCRIPT_PATTERNS = {
    "hi": re.compile(r"[\u0900-\u097F]"),  # Devanagari
    "te": re.compile(r"[\u0C00-\u0C7F]"),  # Telugu
    "ta": re.compile(r"[\u0B80-\u0BFF]"),  # Tamil
}


def test_health_and_metrics_endpoints():
    with TestClient(app) as client:
        res = client.get("/health")
        assert res.status_code == 200
        assert res.json()["status"] == "ok"
        assert "X-Process-Time-Ms" in res.headers
        assert "X-Request-ID" in res.headers

        m_res = client.get("/api/metrics")
        assert m_res.status_code == 200
        data = m_res.json()
        assert data["total_requests"] >= 1
        assert len(data["caches"]) == 4


def test_brand_alias_dosage_stripping_and_indic_scripts():
    assert clean_name("  Dolo   650 ") == "dolo 650"

    target, alias = _resolve_brand_alias("crocin 500")
    assert target == "acetaminophen"
    assert alias == "crocin 500 -> crocin -> acetaminophen"

    # Indic script voice/text inputs resolve cleanly across Hindi, Telugu, and Tamil
    assert _resolve_brand_alias("डोलो 650")[0] == "acetaminophen"
    assert _resolve_brand_alias("वॉरफैरिन")[0] == "warfarin"
    assert _resolve_brand_alias("డోలో 650")[0] == "acetaminophen"
    assert _resolve_brand_alias("వార్ఫరిన్")[0] == "warfarin"
    assert _resolve_brand_alias("டோலோ 650")[0] == "acetaminophen"
    assert _resolve_brand_alias("பாராசிட்டமால்")[0] == "acetaminophen"

    # Combination brand must NOT falsely collapse to plain aspirin
    target_combo, alias_combo = _resolve_brand_alias("ecosprin av 75")
    assert target_combo == "ecosprin av 75"
    assert alias_combo is None


def test_duplicate_salt_detection():
    normalized = [
        {"input_name": "Dolo 650", "found": True, "ingredient_rxcui": "161", "ingredient_name": "acetaminophen"},
        {"input_name": "Crocin 500", "found": True, "ingredient_rxcui": "161", "ingredient_name": "acetaminophen"},
        {"input_name": "Warfarin", "found": True, "ingredient_rxcui": "11289", "ingredient_name": "warfarin"},
    ]
    dups = detect_duplicate_salts(normalized)
    assert len(dups) == 1
    assert dups[0]["ingredient_name"] == "acetaminophen"
    assert set(dups[0]["matched_inputs"]) == {"Dolo 650", "Crocin 500"}


def test_ocr_mime_and_fake_image_rejection():
    assert resolve_mime_type("image/png", "rx.png") == "image/png"
    assert resolve_mime_type("application/octet-stream", "rx.jpg") == "image/jpeg"
    assert resolve_mime_type("text/plain", "notes.txt") is None

    with pytest.raises(ValueError):
        normalize_image_bytes(b"plain text pretending to be png")

    with TestClient(app) as client:
        res = client.post(
            "/api/extract-prescription",
            files={"file": ("fake.png", b"not real png bytes", "image/png")},
        )
        assert res.status_code == 400


@pytest.mark.parametrize("lang", ["en", "hi", "te", "ta"])
def test_all_four_languages_clinical_rules_schedule_and_red_flags(lang):
    drugs = [
        {"input_name": "Ecosprin 75", "found": True, "ingredient_name": "aspirin"},
        {"input_name": "Warfarin", "found": True, "ingredient_name": "warfarin"},
        {"input_name": "Pan 40", "found": True, "ingredient_name": "pantoprazole"},
        {"input_name": "Dolo 650", "found": True, "ingredient_name": "acetaminophen"},
    ]
    dups = [{"ingredient_name": "acetaminophen", "matched_inputs": ["Dolo 650", "Crocin 500"]}]

    alerts = evaluate_patient_guardrails(
        drugs,
        allergies=["aspirin_nsaid"],
        conditions=["gi_ulcer_bleed"],
        language=lang,
    )
    assert len(alerts) == 3

    red_flags = evaluate_red_flag_symptoms(drugs, dups, alerts, language=lang)
    assert {rf["key"] for rf in red_flags} == {"bleeding", "liver", "allergy"}

    schedule = build_daily_schedule(
        drugs,
        medicine_schedules=[
            {"name": "Pan 40", "dosage": "40 mg", "frequency": "1-0-0"},
            {"name": "Warfarin", "dosage": "5 mg", "frequency": "0-0-1"},
        ],
        language=lang,
    )
    assert len(schedule["morning"]) == 1
    assert len(schedule["night"]) == 1

    # Verify native script appears in alerts, red flags, and food tips for HI, TE, TA
    if lang in SCRIPT_PATTERNS:
        pattern = SCRIPT_PATTERNS[lang]
        for a in alerts:
            assert pattern.search(a["title"]), f"Missing {lang} script in alert title"
            assert pattern.search(a["reason"]), f"Missing {lang} script in alert reason"
        for rf in red_flags:
            assert pattern.search(rf["title"]), f"Missing {lang} script in red flag title"
            assert all(pattern.search(sym) for sym in rf["symptoms"])
        assert pattern.search(schedule["morning"][0]["food_tip"])
        assert pattern.search(schedule["night"][0]["food_tip"])


def test_indian_frequency_parser():
    assert parse_frequency_slots("1-0-1") == ["morning", "night"]
    assert parse_frequency_slots("1-1-1") == ["morning", "afternoon", "night"]
    assert parse_frequency_slots("0-0-1") == ["night"]
    assert parse_frequency_slots("SOS") == ["as_needed"]
    assert parse_frequency_slots("BD") == ["morning", "night"]
    assert parse_frequency_slots("TDS") == ["morning", "afternoon", "night"]


def test_sha256_handoff_receipt_integrity():
    report = {
        "overall_risk": "HIGH",
        "interactions": [{"drug_a": "Warfarin", "drug_b": "Aspirin", "severity": "Major"}],
        "duplicate_ingredients": [{"ingredient_name": "acetaminophen", "matched_inputs": ["Dolo 650", "Crocin 500"]}],
        "unresolved_medicines": [],
    }
    receipt = build_handoff_receipt(["Warfarin", "Ecosprin 75", "Dolo 650", "Crocin 500"], report, [])
    assert len(receipt["verification_hash"]) == 64
    assert "Major" in receipt["shareable_text"]
    assert receipt["verification_hash"][:16] in receipt["shareable_text"]


def test_ttl_cache_and_rate_limiter():
    cache = TTLCache("test", maxsize=2, ttl_seconds=0.15)
    cache.set("a", 1)
    cache.set("b", 2)
    assert cache.get("a") == 1
    cache.set("c", 3)
    assert cache.get("b") is None
    assert cache.get("a") == 1
    time.sleep(0.18)
    assert cache.get("a") is None

    limiter = SlidingWindowRateLimiter(max_requests=2, window_seconds=1.0)
    assert limiter.check("ip1")[0] is True
    assert limiter.check("ip1")[0] is True
    assert limiter.check("ip1")[0] is False
    assert limiter.check("ip2")[0] is True