import asyncio
import json
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

# Ensure Windows PowerShell terminals handle Hindi/Telugu/Tamil output cleanly
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from dotenv import load_dotenv

load_dotenv(ROOT_DIR / ".env")

from backend.core.clinical_rules import (
    evaluate_patient_guardrails,
    evaluate_red_flag_symptoms,
)
from backend.core.resilience import evidence_cache, rxnorm_cache
from backend.main import _get_evidence_report_cached

BENCHMARK_CASES = [
    {
        "id": "TC01",
        "category": "Major DDI + Duplicate Salt (EN)",
        "language": "en",
        "medicines": ["Ecosprin 75", "Warfarin", "Dolo 650", "Crocin 500"],
        "allergies": [],
        "conditions": [],
        "expect_major": True,
        "expect_duplicate": True,
        "expect_profile_alert": False,
        "expect_red_flag": "bleeding",
        "expect_manual_review": False,
    },
    {
        "id": "TC02",
        "category": "Major DDI + GI Ulcer & Allergy Guardrails (TE)",
        "language": "te",
        "medicines": ["Ecosprin 75", "Warfarin"],
        "allergies": ["aspirin_nsaid"],
        "conditions": ["gi_ulcer_bleed"],
        "expect_major": True,
        "expect_duplicate": False,
        "expect_profile_alert": True,
        "expect_red_flag": "allergy",
        "expect_manual_review": False,
    },
    {
        "id": "TC03",
        "category": "Telugu Native-Script Major DDI (TE)",
        "language": "te",
        "medicines": ["ఎకోస్ప్రిన్ 75", "వార్ఫరిన్"],
        "allergies": [],
        "conditions": [],
        "expect_major": True,
        "expect_duplicate": False,
        "expect_profile_alert": False,
        "expect_red_flag": "bleeding",
        "expect_manual_review": False,
    },
    {
        "id": "TC04",
        "category": "Telugu Native-Script Duplicate Salt (TE)",
        "language": "te",
        "medicines": ["డోలో 650", "క్రోసిన్ 500"],
        "allergies": [],
        "conditions": [],
        "expect_major": False,
        "expect_duplicate": True,
        "expect_profile_alert": False,
        "expect_red_flag": "liver",
        "expect_manual_review": False,
    },
    {
        "id": "TC05",
        "category": "Hindi Native-Script Anticoagulant Check (HI)",
        "language": "hi",
        "medicines": ["डोलो 650", "वॉरफैरिन"],
        "allergies": [],
        "conditions": [],
        "expect_major": False,
        "expect_duplicate": False,
        "expect_profile_alert": False,
        "expect_red_flag": "bleeding",
        "expect_manual_review": False,
    },
    {
        "id": "TC06",
        "category": "Tamil Native-Script Duplicate Salt (TA)",
        "language": "ta",
        "medicines": ["டோலோ 650", "குரோசின் 500"],
        "allergies": [],
        "conditions": [],
        "expect_major": False,
        "expect_duplicate": True,
        "expect_profile_alert": False,
        "expect_red_flag": "liver",
        "expect_manual_review": False,
    },
    {
        "id": "TC07",
        "category": "Penicillin Allergy Guardrail (EN)",
        "language": "en",
        "medicines": ["Augmentin", "Dolo 650"],
        "allergies": ["penicillin"],
        "conditions": [],
        "expect_major": False,
        "expect_duplicate": False,
        "expect_profile_alert": True,
        "expect_red_flag": "allergy",
        "expect_manual_review": False,
    },
    {
        "id": "TC08",
        "category": "Pregnancy Contraindication Guardrail (HI)",
        "language": "hi",
        "medicines": ["Warfarin"],
        "allergies": [],
        "conditions": ["pregnancy"],
        "expect_major": False,
        "expect_duplicate": False,
        "expect_profile_alert": True,
        "expect_red_flag": "bleeding",
        "expect_manual_review": False,
    },
    {
        "id": "TC09",
        "category": "Kidney Disease NSAID + Metformin Guardrail (TA)",
        "language": "ta",
        "medicines": ["Brufen 400", "Glycomet 500"],
        "allergies": [],
        "conditions": ["kidney_disease"],
        "expect_major": False,
        "expect_duplicate": False,
        "expect_profile_alert": True,
        "expect_red_flag": None,
        "expect_manual_review": False,
    },
    {
        "id": "TC10",
        "category": "Duplicate PPI Salt Detection (EN)",
        "language": "en",
        "medicines": ["Pan 40", "Pantoprazole 40"],
        "allergies": [],
        "conditions": [],
        "expect_major": False,
        "expect_duplicate": True,
        "expect_profile_alert": False,
        "expect_red_flag": None,
        "expect_manual_review": False,
    },
    {
        "id": "TC11",
        "category": "Safe Baseline Prescription — False-Positive Check (EN)",
        "language": "en",
        "medicines": ["Dolo 650", "Pan 40"],
        "allergies": [],
        "conditions": [],
        "expect_major": False,
        "expect_duplicate": False,
        "expect_profile_alert": False,
        "expect_red_flag": None,
        "expect_manual_review": False,
    },
    {
        "id": "TC12",
        "category": "Combo Brand & Unknown Drug Refusal Guard (EN)",
        "language": "en",
        "medicines": ["Ecosprin AV 75", "FakeDrugXYZ999"],
        "allergies": [],
        "conditions": [],
        "expect_major": False,
        "expect_duplicate": False,
        "expect_profile_alert": False,
        "expect_red_flag": None,
        "expect_manual_review": True,
    },
]


def _percentile(values: list[float], pct: float) -> float:
    if not values:
        return 0.0
    ordered = sorted(values)
    idx = min(len(ordered) - 1, int(len(ordered) * pct))
    return round(ordered[idx], 1)


async def run_pass(pass_label: str) -> list[dict]:
    results = []
    for case in BENCHMARK_CASES:
        t0 = time.perf_counter()
        report, cache_hit = await _get_evidence_report_cached(case["medicines"])
        normalized = report.get("normalized_drugs", [])
        patient_alerts = evaluate_patient_guardrails(
            normalized,
            allergies=case["allergies"],
            conditions=case["conditions"],
            language=case["language"],
        )
        red_flags = evaluate_red_flag_symptoms(
            normalized,
            report.get("duplicate_ingredients", []),
            patient_alerts,
            language=case["language"],
        )
        elapsed_ms = round((time.perf_counter() - t0) * 1000, 1)

        got_major = report.get("summary", {}).get("major_interactions", 0) >= 1
        got_duplicate = len(report.get("duplicate_ingredients", [])) >= 1
        got_profile = len(patient_alerts) >= 1
        got_red_flags = {rf["key"] for rf in red_flags}
        got_manual = bool(report.get("requires_manual_review"))

        checks = {
            "major_ddi": got_major == case["expect_major"],
            "duplicate_salt": got_duplicate == case["expect_duplicate"],
            "profile_guardrail": got_profile == case["expect_profile_alert"],
            "red_flag": (
                True
                if case["expect_red_flag"] is None
                else case["expect_red_flag"] in got_red_flags
            ),
            "manual_review": got_manual == case["expect_manual_review"],
        }
        passed = all(checks.values())
        failed_checks = [k for k, ok in checks.items() if not ok]

        results.append(
            {
                "id": case["id"],
                "category": case["category"],
                "language": case["language"],
                "medicines": case["medicines"],
                "passed": passed,
                "failed_checks": failed_checks,
                "latency_ms": elapsed_ms,
                "cache_hit": cache_hit,
                "major_count": report.get("summary", {}).get("major_interactions", 0),
                "moderate_count": report.get("summary", {}).get("moderate_interactions", 0),
                "duplicate_count": len(report.get("duplicate_ingredients", [])),
                "profile_alert_count": len(patient_alerts),
                "red_flags": sorted(got_red_flags),
                "requires_manual_review": got_manual,
            }
        )
        status = "PASS" if passed else f"FAIL ({', '.join(failed_checks)})"
        print(
            f"[{pass_label}] {case['id']} | {status:<10} | {elapsed_ms:>7.1f} ms | "
            f"cache={'HIT' if cache_hit else 'MISS'} | {case['category']}"
        )
    return results


async def main() -> None:
    print("Clearing caches for Pass 1 (Cold Run)...")
    rxnorm_cache.clear()
    evidence_cache.clear()

    print("\n--- PASS 1: COLD RUN (Live NIH RxNorm + Neo4j DDInter 2.0 + OpenFDA) ---")
    cold_results = await run_pass("COLD")

    print("\n--- PASS 2: WARM CACHE RUN (TTLCache Hit Performance) ---")
    warm_results = await run_pass("WARM")

    total = len(cold_results)
    passed_count = sum(1 for r in cold_results if r["passed"])
    accuracy_pct = round((passed_count / total) * 100, 1)

    cold_latencies = [r["latency_ms"] for r in cold_results]
    warm_latencies = [r["latency_ms"] for r in warm_results]
    cold_avg = round(sum(cold_latencies) / total, 1)
    warm_avg = round(sum(warm_latencies) / total, 1)
    cold_p95 = _percentile(cold_latencies, 0.95)
    warm_p95 = _percentile(warm_latencies, 0.95)
    speedup = round(cold_avg / max(warm_avg, 0.1), 1)

    # Major DDI & Duplicate Salt metrics
    major_tp = sum(
        1 for c, r in zip(BENCHMARK_CASES, cold_results) if c["expect_major"] and r["major_count"] >= 1
    )
    major_fp = sum(
        1 for c, r in zip(BENCHMARK_CASES, cold_results) if (not c["expect_major"]) and r["major_count"] >= 1
    )
    major_fn = sum(
        1 for c, r in zip(BENCHMARK_CASES, cold_results) if c["expect_major"] and r["major_count"] == 0
    )
    dup_tp = sum(
        1 for c, r in zip(BENCHMARK_CASES, cold_results) if c["expect_duplicate"] and r["duplicate_count"] >= 1
    )
    dup_total = sum(1 for c in BENCHMARK_CASES if c["expect_duplicate"])

    summary = {
        "generated_at_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "total_cases": total,
        "passed_cases": passed_count,
        "overall_accuracy_pct": accuracy_pct,
        "major_ddi_recall_pct": round((major_tp / max(major_tp + major_fn, 1)) * 100, 1),
        "major_ddi_false_positives": major_fp,
        "duplicate_salt_recall_pct": round((dup_tp / max(dup_total, 1)) * 100, 1),
        "cold_avg_latency_ms": cold_avg,
        "cold_p95_latency_ms": cold_p95,
        "warm_avg_latency_ms": warm_avg,
        "warm_p95_latency_ms": warm_p95,
        "cache_speedup_factor": speedup,
        "rxnorm_cache_stats": rxnorm_cache.stats(),
        "evidence_cache_stats": evidence_cache.stats(),
    }

    reports_dir = ROOT_DIR / "reports"
    reports_dir.mkdir(exist_ok=True)

    json_path = reports_dir / "benchmark_results.json"
    json_path.write_text(
        json.dumps(
            {"summary": summary, "cold_results": cold_results, "warm_results": warm_results},
            indent=2,
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )

    md_lines = [
        "# Prescription Safety Graph-RAG — Evaluation Benchmark Report",
        "",
        f"- **Generated (UTC):** {summary['generated_at_utc']}",
        f"- **End-to-End Case Accuracy:** {passed_count}/{total} ({accuracy_pct}%)",
        f"- **Major DDI Recall:** {summary['major_ddi_recall_pct']}% (False Positives: {major_fp})",
        f"- **Duplicate Active-Ingredient Recall:** {summary['duplicate_salt_recall_pct']}%",
        f"- **Cold Avg / P95 Latency:** {cold_avg} ms / {cold_p95} ms",
        f"- **Warm Cache Avg / P95 Latency:** {warm_avg} ms / {warm_p95} ms (**{speedup}x speedup**)",
        "",
        "## Per-Case Results",
        "",
        "| ID | Category | Lang | Cold (ms) | Warm (ms) | Major | Dups | Profile | Manual Review | Status |",
        "| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |",
    ]
    for cold, warm in zip(cold_results, warm_results):
        status = "PASS" if cold["passed"] else f"FAIL ({', '.join(cold['failed_checks'])})"
        md_lines.append(
            f"| {cold['id']} | {cold['category']} | {cold['language']} | {cold['latency_ms']} | "
            f"{warm['latency_ms']} | {cold['major_count']} | {cold['duplicate_count']} | "
            f"{cold['profile_alert_count']} | {cold['requires_manual_review']} | {status} |"
        )

    md_path = reports_dir / "benchmark_report.md"
    md_path.write_text("\n".join(md_lines) + "\n", encoding="utf-8")

    print("\n================ BENCHMARK SUMMARY ================")
    print(f"Accuracy:           {passed_count}/{total} ({accuracy_pct}%)")
    print(f"Major DDI Recall:   {summary['major_ddi_recall_pct']}% (False Positives: {major_fp})")
    print(f"Duplicate Recall:   {summary['duplicate_salt_recall_pct']}%")
    print(f"Cold Avg / P95:     {cold_avg} ms / {cold_p95} ms")
    print(f"Warm Avg / P95:     {warm_avg} ms / {warm_p95} ms ({speedup}x speedup)")
    print(f"Saved Markdown:     {md_path}")
    print(f"Saved JSON:         {json_path}")


if __name__ == "__main__":
    asyncio.run(main())