import asyncio
import json
import re
from collections import defaultdict
import httpx

RXNORM_BASE = "https://rxnav.nlm.nih.gov/REST"

# RxNorm is a U.S. NIH database (covers global generics + U.S. brands).
# This small alias map translates common Indian brand strips before lookup.
INDIAN_BRAND_ALIASES = {
    "dolo": "acetaminophen",
    "dolo 650": "acetaminophen",
    "crocin": "acetaminophen",
    "ecosprin": "aspirin",
    "ecosprin 75": "aspirin",
    "glycomet": "metformin",
    "telma": "telmisartan",
    "pan 40": "pantoprazole",
    "augmentin": "amoxicillin",
    "combiflam": "ibuprofen",
}

_DOSAGE_SUFFIX_RE = re.compile(r"\s+\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|iu)?$")


def clean_name(raw: str) -> str:
    """Normalize casing and extra spaces so '  Dolo   650 ' becomes 'dolo 650'."""
    return " ".join(raw.strip().lower().split())


def _resolve_brand_alias(cleaned: str) -> tuple[str, str | None]:
    """Match an Indian brand alias directly, or after stripping a trailing strength."""
    if cleaned in INDIAN_BRAND_ALIASES:
        target = INDIAN_BRAND_ALIASES[cleaned]
        return target, f"{cleaned} -> {target}"

    base_name = _DOSAGE_SUFFIX_RE.sub("", cleaned).strip()
    if base_name != cleaned and base_name in INDIAN_BRAND_ALIASES:
        target = INDIAN_BRAND_ALIASES[base_name]
        return target, f"{cleaned} -> {base_name} -> {target}"

    return cleaned, None


async def resolve_medicine(client: httpx.AsyncClient, raw_name: str) -> dict:
    """Resolve a brand or generic medicine name to its NIH RxNorm active ingredient."""
    cleaned = clean_name(raw_name)
    lookup_term, alias_used = _resolve_brand_alias(cleaned)

    rxcui = None
    match_method = None
    needs_confirmation = False

    # 1) Try exact normalized lookup first
    res = await client.get(f"{RXNORM_BASE}/rxcui.json", params={"name": lookup_term, "search": 2})
    if res.status_code == 200:
        ids = res.json().get("idGroup", {}).get("rxnormId") or []
        if ids:
            rxcui = ids[0]
            match_method = "exact"

    # 2) Fallback: approximate spelling match (useful for OCR / voice typos)
    if not rxcui:
        res = await client.get(
            f"{RXNORM_BASE}/approximateTerm.json",
            params={"term": lookup_term, "maxEntries": 3},
        )
        if res.status_code == 200:
            candidates = res.json().get("approximateGroup", {}).get("candidate") or []
            if candidates:
                rxcui = candidates[0].get("rxcui")
                match_method = "approximate"
                needs_confirmation = True  # Flagged so UI asks user to confirm

    if not rxcui:
        return {
            "input_name": raw_name,
            "found": False,
            "alias_used": alias_used,
            "rxcui": None,
            "ingredient_rxcui": None,
            "ingredient_name": None,
            "match_method": None,
            "needs_user_confirmation": True,
        }

    # 3) Map brand/product RxCUI -> base active Ingredient (tty == "IN")
    ingredient_rxcui = rxcui
    ingredient_name = None

    rel = await client.get(f"{RXNORM_BASE}/rxcui/{rxcui}/allrelated.json")
    if rel.status_code == 200:
        groups = rel.json().get("allRelatedGroup", {}).get("conceptGroup") or []
        for tty in ("IN", "PIN"):
            for group in groups:
                if group.get("tty") == tty and group.get("conceptProperties"):
                    prop = group["conceptProperties"][0]
                    ingredient_rxcui = prop.get("rxcui", rxcui)
                    ingredient_name = prop.get("name")
                    break
            if ingredient_name:
                break

    # Fallback name if allrelated didn't return an IN entry
    if not ingredient_name:
        prop_res = await client.get(f"{RXNORM_BASE}/rxcui/{rxcui}/properties.json")
        if prop_res.status_code == 200:
            ingredient_name = prop_res.json().get("properties", {}).get("name")

    return {
        "input_name": raw_name,
        "found": True,
        "alias_used": alias_used,
        "rxcui": rxcui,
        "ingredient_rxcui": ingredient_rxcui,
        "ingredient_name": ingredient_name,
        "match_method": match_method,
        "needs_user_confirmation": needs_confirmation,
        "source_url": f"{RXNORM_BASE}/rxcui/{ingredient_rxcui}/properties.json",
    }


def detect_duplicate_salts(normalized_drugs: list[dict]) -> list[dict]:
    """Group inputs by ingredient_rxcui; any bucket with 2+ inputs is a duplicate salt."""
    buckets: dict[str, list[str]] = defaultdict(list)
    names: dict[str, str] = {}

    for drug in normalized_drugs:
        ing_id = drug.get("ingredient_rxcui")
        if drug.get("found") and ing_id:
            buckets[ing_id].append(drug["input_name"])
            names[ing_id] = drug.get("ingredient_name") or ing_id

    return [
        {
            "alert_type": "duplicate_active_ingredient",
            "severity": "moderate",
            "ingredient_rxcui": ing_id,
            "ingredient_name": names[ing_id],
            "matched_inputs": inputs,
        }
        for ing_id, inputs in buckets.items()
        if len(inputs) > 1
    ]


if __name__ == "__main__":
    async def _demo():
        async with httpx.AsyncClient(timeout=12.0) as client:
            samples = ["Ecosprin 75", "Crocin 500", "Dolo 650 mg", "Ecosprin AV 75"]
            results = await asyncio.gather(*(resolve_medicine(client, s) for s in samples))
            print(json.dumps(results, indent=2))

    asyncio.run(_demo())