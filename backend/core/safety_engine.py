import asyncio
import json
import httpx

from backend.core.graph import NAME_EQUIVALENTS, find_interactions
from backend.core.openfda import fetch_fda_label
from backend.core.rxnorm import detect_duplicate_salts, resolve_medicine


async def _safe_fetch_fda_label(client: httpx.AsyncClient, drug_name: str) -> dict:
    """Fetch an OpenFDA label without letting one network error crash the whole report."""
    try:
        return await fetch_fda_label(client, drug_name)
    except httpx.HTTPError as exc:
        return {"query": drug_name, "found": False, "source_url": None, "error": str(exc)}


def _build_fda_lookup_map(normalized_drugs: list[dict]) -> dict[str, str]:
    """Map DDInter/INN lowercase names back to RxNorm USAN names for OpenFDA queries."""
    mapping: dict[str, str] = {}
    for item in normalized_drugs:
        ing = item.get("ingredient_name")
        if not (item.get("found") and ing):
            continue
        ing_lower = ing.strip().lower()
        mapping[ing_lower] = ing
        for alt in NAME_EQUIVALENTS.get(ing_lower, []):
            mapping[alt] = ing
    return mapping


def _compute_overall_risk(interactions: list[dict], duplicates: list[dict]) -> str:
    """Derive a single clinical risk tier from graph interactions and duplicate salts."""
    severities = {item.get("severity") for item in interactions}
    if "Major" in severities:
        return "HIGH"
    if "Moderate" in severities or duplicates:
        return "MODERATE"
    if interactions:
        return "LOW"
    return "NONE_DETECTED"


async def analyze_prescription(medicines: list[str]) -> dict:
    """End-to-end Graph-RAG retrieval: RxNorm -> Neo4j DDInter -> OpenFDA labels."""
    async with httpx.AsyncClient(timeout=15.0) as client:
        # 1) Normalize all input medicines concurrently via NIH RxNorm
        normalized = await asyncio.gather(
            *(resolve_medicine(client, med) for med in medicines)
        )

        # 2) Detect duplicate active ingredients (e.g., Dolo 650 + Crocin -> acetaminophen)
        duplicates = detect_duplicate_salts(normalized)

        unique_ingredients: list[str] = []
        seen_lower: set[str] = set()
        unresolved_medicines: list[str] = []

        for item in normalized:
            ing = item.get("ingredient_name")
            if item.get("found") and ing:
                key = ing.strip().lower()
                if key not in seen_lower:
                    seen_lower.add(key)
                    unique_ingredients.append(ing)
            else:
                unresolved_medicines.append(item["input_name"])

        # 3) Query Neo4j Knowledge Graph off the async event loop
        graph_result = await asyncio.to_thread(find_interactions, unique_ingredients)
        interactions = graph_result["interactions"]

        # 4) Fetch OpenFDA evidence only for drugs involved in clinically relevant alerts
        fda_name_map = _build_fda_lookup_map(normalized)
        drugs_for_fda: list[str] = []
        seen_fda: set[str] = set()

        for pair in interactions:
            if pair["severity"] in ("Major", "Moderate"):
                for graph_drug in (pair["drug_a"], pair["drug_b"]):
                    fda_term = fda_name_map.get(graph_drug.lower(), graph_drug)
                    if fda_term.lower() not in seen_fda:
                        seen_fda.add(fda_term.lower())
                        drugs_for_fda.append(fda_term)

        for dup in duplicates:
            fda_term = dup["ingredient_name"]
            if fda_term.lower() not in seen_fda:
                seen_fda.add(fda_term.lower())
                drugs_for_fda.append(fda_term)

        fda_labels = (
            await asyncio.gather(
                *(_safe_fetch_fda_label(client, name) for name in drugs_for_fda)
            )
            if drugs_for_fda
            else []
        )

    overall_risk = _compute_overall_risk(interactions, duplicates)
    requires_manual_review = bool(
        unresolved_medicines
        or graph_result["unmatched_drugs"]
        or any(d.get("needs_user_confirmation") for d in normalized)
    )

    return {
        "overall_risk": overall_risk,
        "requires_manual_review": requires_manual_review,
        "summary": {
            "total_inputs": len(medicines),
            "resolved_ingredients": len(unique_ingredients),
            "major_interactions": sum(1 for i in interactions if i["severity"] == "Major"),
            "moderate_interactions": sum(1 for i in interactions if i["severity"] == "Moderate"),
            "minor_or_unknown_interactions": sum(
                1 for i in interactions if i["severity"] not in ("Major", "Moderate")
            ),
            "duplicate_ingredient_alerts": len(duplicates),
        },
        "normalized_drugs": normalized,
        "unresolved_medicines": unresolved_medicines,
        "duplicate_ingredients": duplicates,
        "graph_matched_drugs": graph_result["matched_drugs"],
        "graph_unmatched_drugs": graph_result["unmatched_drugs"],
        "interactions": interactions,
        "fda_evidence": fda_labels,
    }


if __name__ == "__main__":
    sample = ["Ecosprin 75", "Warfarin", "Dolo 650", "Crocin"]
    report = asyncio.run(analyze_prescription(sample))
    print(json.dumps(report, indent=2))