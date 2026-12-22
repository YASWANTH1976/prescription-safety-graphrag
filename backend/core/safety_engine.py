"""Core Graph-RAG safety orchestrator: RxNorm/Indian-brand resolution + duplicates + Neo4j DDInter + OpenFDA."""

from __future__ import annotations

import asyncio
from typing import Any

import httpx

from backend.core.graph import find_interactions
from backend.core.openfda import fetch_fda_label
from backend.core.rxnorm import (
    detect_duplicate_salts,
    expand_normalized_ingredients,
    resolve_medicine,
)


def _rank_overall_risk(
    interactions: list[dict[str, Any]],
    duplicates: list[dict[str, Any]],
) -> str:
    severities = {str(i.get("severity") or "").strip().lower() for i in interactions}
    if "major" in severities or "high" in severities:
        return "HIGH"
    if "moderate" in severities or duplicates:
        return "MODERATE"
    if interactions:
        return "LOW"
    return "NONE_DETECTED"


async def analyze_prescription(medicines: list[str]) -> dict[str, Any]:
    cleaned_inputs = [str(m).strip() for m in (medicines or []) if str(m).strip()]
    timeout = httpx.Timeout(12.0, connect=5.0)

    async with httpx.AsyncClient(timeout=timeout) as client:
        normalized_drugs = list(
            await asyncio.gather(*(resolve_medicine(client, med) for med in cleaned_inputs))
        )

        expanded = expand_normalized_ingredients(normalized_drugs)
        duplicates = detect_duplicate_salts(normalized_drugs)

        # Unique ingredient names across all single & combination tablets
        unique_ingredients: list[str] = []
        seen_ing: set[str] = set()
        for entry in expanded:
            ing = str(entry.get("ingredient_name") or "").strip()
            if ing and ing.lower() not in seen_ing:
                seen_ing.add(ing.lower())
                unique_ingredients.append(ing)

        unresolved = [
            d["input_name"] for d in normalized_drugs if not d.get("found")
        ]

        interactions: list[dict[str, Any]] = []
        graph_unmatched: list[str] = []
        if len(unique_ingredients) >= 2:
            graph_result = await asyncio.to_thread(
                find_interactions, unique_ingredients
            )
            interactions = list(graph_result.get("interactions") or [])
            graph_unmatched = list(graph_result.get("unmatched_drugs") or [])

        # Fetch OpenFDA snippets for high/moderate risk drugs (capped to keep latency fast)
        fda_targets: list[str] = []
        for inter in interactions:
            if inter.get("severity") in ("Major", "Moderate"):
                for name in (inter.get("drug_a"), inter.get("drug_b")):
                    if name and name.lower() not in {x.lower() for x in fda_targets}:
                        fda_targets.append(name)
        for dup in duplicates:
            ing = dup.get("ingredient_name")
            if ing and ing.lower() not in {x.lower() for x in fda_targets}:
                fda_targets.append(ing)

        fda_evidence: list[dict[str, Any]] = []
        if fda_targets:
            fda_evidence = list(
                await asyncio.gather(
                    *(fetch_fda_label(client, drug) for drug in fda_targets[:6])
                )
            )

    major_count = sum(1 for i in interactions if i.get("severity") == "Major")
    moderate_count = sum(1 for i in interactions if i.get("severity") == "Moderate")
    overall_risk = _rank_overall_risk(interactions, duplicates)

    return {
        "overall_risk": overall_risk,
        "requires_manual_review": bool(unresolved),
        "unresolved_medicines": unresolved,
        "graph_unmatched_drugs": graph_unmatched,
        "normalized_drugs": normalized_drugs,
        "interactions": interactions,
        "duplicate_ingredients": duplicates,
        "fda_evidence": fda_evidence,
        "summary": {
            "total_inputs": len(cleaned_inputs),
            "matched_medicines": sum(1 for d in normalized_drugs if d.get("found")),
            "total_ingredients": len(unique_ingredients),
            "major_interactions": major_count,
            "moderate_interactions": moderate_count,
            "duplicate_ingredient_alerts": len(duplicates),
        },
    }
