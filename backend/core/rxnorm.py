import asyncio
import copy
import json
import re
from collections import defaultdict
import httpx

from backend.core.resilience import rxnorm_cache, stable_cache_key

RXNORM_BASE = "https://rxnav.nlm.nih.gov/REST"

# Maps common single-ingredient Indian brands AND regional Indic script dictations
# (Hindi, Telugu, Tamil) to canonical NIH RxNorm generic names.
INDIAN_BRAND_ALIASES = {
    # English / Latin Indian brands
    "dolo": "acetaminophen",
    "dolo 650": "acetaminophen",
    "crocin": "acetaminophen",
    "calpol": "acetaminophen",
    "paracetamol": "acetaminophen",
    "ecosprin": "aspirin",
    "ecosprin 75": "aspirin",
    "disprin": "aspirin",
    "brufen": "ibuprofen",
    "glycomet": "metformin",
    "telma": "telmisartan",
    "pan 40": "pantoprazole",
    "pan": "pantoprazole",
    "omez": "omeprazole",
    "azithral": "azithromycin",
    "thyronorm": "levothyroxine",
    "metrogyl": "metronidazole",
    "okacet": "cetirizine",
    "augmentin": "amoxicillin",
    "combiflam": "ibuprofen",
    # Hindi (Devanagari) voice/text inputs
    "डोलो": "acetaminophen",
    "क्रोसिन": "acetaminophen",
    "कालपोल": "acetaminophen",
    "पैरासिटामोल": "acetaminophen",
    "पारासिटामोल": "acetaminophen",
    "इकोस्प्रिन": "aspirin",
    "एस्पिरिन": "aspirin",
    "डिस्प्रिन": "aspirin",
    "वॉरफैरिन": "warfarin",
    "वारफारिन": "warfarin",
    "ब्रूफेन": "ibuprofen",
    "आइबुप्रोफेन": "ibuprofen",
    "पैन": "pantoprazole",
    "मेटफॉर्मिन": "metformin",
    "थायरोनॉर्म": "levothyroxine",
    "अमॉक्सिसिलिन": "amoxicillin",
    # Telugu voice/text inputs
    "డోలో": "acetaminophen",
    "క్రోసిన్": "acetaminophen",
    "కాల్పోల్": "acetaminophen",
    "పారాసెటమాల్": "acetaminophen",
    "ఎకోస్ప్రిన్": "aspirin",
    "ఆస్పిరిన్": "aspirin",
    "వార్ఫరిన్": "warfarin",
    "వార్ఫారిన్": "warfarin",
    "బ్రూఫెన్": "ibuprofen",
    "ఐబుప్రోఫెన్": "ibuprofen",
    "పాన్": "pantoprazole",
    "మెట్‌ఫార్మిన్": "metformin",
    "థైరోనార్మ్": "levothyroxine",
    "అమాక్సిసిలిన్": "amoxicillin",
    # Tamil voice/text inputs
    "டோலோ": "acetaminophen",
    "குரோசின்": "acetaminophen",
    "கால்போல்": "acetaminophen",
    "பாராசிட்டமால்": "acetaminophen",
    "ஈகோஸ்பிரின்": "aspirin",
    "ஆஸ்பிரின்": "aspirin",
    "வார்ஃபரின்": "warfarin",
    "வார்ஃபாரின்": "warfarin",
    "புரூஃபென்": "ibuprofen",
    "ஐபுப்ரோஃபென்": "ibuprofen",
    "பேன்": "pantoprazole",
    "மெட்ஃபார்மின்": "metformin",
    "தைரோநார்ம்": "levothyroxine",
    "அமாக்சிசிலின்": "amoxicillin",
}

_DOSAGE_SUFFIX_RE = re.compile(r"\s+\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|iu|एमजी|మి\.గ్రా\.|మిగ్రా)?$")


def clean_name(raw: str) -> str:
    """Normalize casing and extra spaces so '  Dolo   650 ' becomes 'dolo 650'."""
    return " ".join(raw.strip().lower().split())


def _resolve_brand_alias(cleaned: str) -> tuple[str, str | None]:
    """Match an Indian/regional alias directly, or after stripping a trailing strength."""
    if cleaned in INDIAN_BRAND_ALIASES:
        target = INDIAN_BRAND_ALIASES[cleaned]
        return target, f"{cleaned} -> {target}"

    base_name = _DOSAGE_SUFFIX_RE.sub("", cleaned).strip()
    if base_name != cleaned and base_name in INDIAN_BRAND_ALIASES:
        target = INDIAN_BRAND_ALIASES[base_name]
        return target, f"{cleaned} -> {base_name} -> {target}"

    return cleaned, None


async def resolve_medicine(client: httpx.AsyncClient, raw_name: str) -> dict:
    """Resolve a brand, generic, or regional-script medicine name to its NIH RxNorm active ingredient."""
    cleaned = clean_name(raw_name)
    cache_key = stable_cache_key("rxnorm", cleaned)
    cached = rxnorm_cache.get(cache_key)
    if cached is not None:
        item = copy.deepcopy(cached)
        item["input_name"] = raw_name
        return item

    lookup_term, alias_used = _resolve_brand_alias(cleaned)

    rxcui = None
    match_method = None
    needs_confirmation = False

    # 1a) Try exact normalized lookup first
    res = await client.get(f"{RXNORM_BASE}/rxcui.json", params={"name": lookup_term, "search": 2})
    if res.status_code == 200:
        ids = res.json().get("idGroup", {}).get("rxnormId") or []
        if ids:
            rxcui = ids[0]
            match_method = "exact"

    # 1b) If generic+strength missed (e.g. 'pantoprazole 40'), try exact lookup on the
    #     strength-stripped base before fuzzy matching. Combo drugs like 'ecosprin av 75'
    #     still miss exact lookup and safely go to manual review.
    if not rxcui and not alias_used:
        base_term = _DOSAGE_SUFFIX_RE.sub("", lookup_term).strip()
        if base_term and base_term != lookup_term:
            res = await client.get(
                f"{RXNORM_BASE}/rxcui.json",
                params={"name": base_term, "search": 2},
            )
            if res.status_code == 200:
                ids = res.json().get("idGroup", {}).get("rxnormId") or []
                if ids:
                    rxcui = ids[0]
                    match_method = "exact"
                    alias_used = f"{cleaned} -> {base_term}"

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
                needs_confirmation = True

    if not rxcui:
        result = {
            "input_name": raw_name,
            "found": False,
            "alias_used": alias_used,
            "rxcui": None,
            "ingredient_rxcui": None,
            "ingredient_name": None,
            "match_method": None,
            "needs_user_confirmation": True,
        }
        rxnorm_cache.set(cache_key, result)
        return copy.deepcopy(result)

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

    if not ingredient_name:
        prop_res = await client.get(f"{RXNORM_BASE}/rxcui/{rxcui}/properties.json")
        if prop_res.status_code == 200:
            ingredient_name = prop_res.json().get("properties", {}).get("name")

    has_ingredient = bool(ingredient_name)
    result = {
        "input_name": raw_name,
        "found": has_ingredient,
        "alias_used": alias_used,
        "rxcui": rxcui,
        "ingredient_rxcui": ingredient_rxcui if has_ingredient else None,
        "ingredient_name": ingredient_name,
        "match_method": match_method,
        "needs_user_confirmation": needs_confirmation or not has_ingredient,
        "source_url": f"{RXNORM_BASE}/rxcui/{ingredient_rxcui}/properties.json",
    }
    rxnorm_cache.set(cache_key, result)
    return copy.deepcopy(result)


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
            samples = ["Pan 40", "Pantoprazole 40", "Ecosprin AV 75", "డోలో 650"]
            results = await asyncio.gather(*(resolve_medicine(client, s) for s in samples))
            print(json.dumps(results, indent=2, ensure_ascii=False))

    asyncio.run(_demo())