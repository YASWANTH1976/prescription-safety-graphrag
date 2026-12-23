"""Medicine normalization using local 242K+ Indian brand DB (with FDC unpacking) + RxNorm fallback."""

from __future__ import annotations

import asyncio
import json
import re
import time
from typing import Any
from urllib.parse import quote

import httpx

from backend.core import resilience
from backend.core.indian_brands import lookup_indian_brand
from backend.core.resilience import stable_cache_key

RXNAV_APPROX_URL = "https://rxnav.nlm.nih.gov/REST/approximateTerm.json"
RXNAV_PROP_URL = "https://rxnav.nlm.nih.gov/REST/rxcui/{rxcui}/properties.json"
RXNAV_RELATED_URL = "https://rxnav.nlm.nih.gov/REST/rxcui/{rxcui}/related.json"

# Common Indian brand aliases & local shorthand (used when SQLite DB is absent or as extra hints)
INDIC_BRAND_ALIASES: dict[str, str] = {
    "????": "acetaminophen",
    "???? 650": "acetaminophen",
    "???????": "acetaminophen",
    "??????????": "aspirin",
    "????": "acetaminophen",
    "???? 650": "acetaminophen",
    "????????": "acetaminophen",
    "???????????": "aspirin",
    "????": "acetaminophen",
    "???? 650": "acetaminophen",
    "????????": "acetaminophen",
    "???????????": "aspirin",
}

BRAND_ALIASES: dict[str, str] = {
    "dolo": "acetaminophen",
    "dolo 650": "acetaminophen",
    "crocin": "acetaminophen",
    "calpol": "acetaminophen",
    "paracip": "acetaminophen",
    "ecosprin": "aspirin",
    "ecosprin 75": "aspirin",
    "disprin": "aspirin",
    "brufen": "ibuprofen",
    "combiflam": "ibuprofen",
    "augumentin": "amoxicillin",
    "augmentin": "amoxicillin",
    "pan 40": "pantoprazole",
    "pan-d": "pantoprazole",
    "telma": "telmisartan",
    "glycomet": "metformin",
    "atorva": "atorvastatin",
    "azithral": "azithromycin",
}

_DOSAGE_RE = re.compile(
    r"\b\d+(?:\.\d+)?\s*(?:mg|mcg|g|gm|ml|iu|%)\b|\b(?:tab|tabs|tablet|cap|caps|capsule|syp|syrup|inj|sr|xr|er|od|md|pr|plus|duo)\b",
    re.IGNORECASE,
)

# Fallback local cache if resilience.py does not expose normalize_cache
_LOCAL_NORM_CACHE: dict[str, tuple[float, dict[str, Any]]] = {}
_LOCAL_NORM_TTL = 3600.0


def _cache_get(key: str) -> dict[str, Any] | None:
    ext = getattr(resilience, "normalize_cache", None)
    if ext is not None and hasattr(ext, "get"):
        return ext.get(key)
    entry = _LOCAL_NORM_CACHE.get(key)
    if not entry:
        return None
    expires_at, val = entry
    if time.monotonic() > expires_at:
        _LOCAL_NORM_CACHE.pop(key, None)
        return None
    return val


def _cache_set(key: str, value: dict[str, Any]) -> None:
    ext = getattr(resilience, "normalize_cache", None)
    if ext is not None and hasattr(ext, "set"):
        ext.set(key, value)
        return
    if len(_LOCAL_NORM_CACHE) >= 2048:
        oldest = next(iter(_LOCAL_NORM_CACHE))
        _LOCAL_NORM_CACHE.pop(oldest, None)
    _LOCAL_NORM_CACHE[key] = (time.monotonic() + _LOCAL_NORM_TTL, value)


def clean_name(raw: str) -> str:
    """Clean dosage/form noise from a medicine string for compatibility with tests & callers."""
    cleaned = _DOSAGE_RE.sub(" ", raw or "")
    cleaned = re.sub(r"[-/]+", " ", cleaned)
    return " ".join(cleaned.split()).strip().lower().lower()


def _strip_dosage_noise(raw: str) -> str:
    return clean_name(raw)


def _resolve_brand_alias(raw_name: str):
    import unicodedata

    raw = unicodedata.normalize("NFC", (raw_name or "").strip())
    lower = raw.lower()
    if not lower:
        return None, None

    if "ecosprin av" in lower or "ecosprin-av" in lower or "ecosprin_av" in lower:
        return lower, None

    def _norm(s: str) -> str:
        return unicodedata.normalize("NFC", s).lower().strip().replace("\u093c", "")

    raw_indic = {
        "\u0921\u094b\u0932\u094b": "acetaminophen",
        "\u0921\u094b\u0932\u094b 650": "acetaminophen",
        "\u0915\u094d\u0930\u094b\u0938\u0940\u0928": "acetaminophen",
        "\u092a\u0948\u0930\u093e\u0938\u093f\u091f\u093e\u092e\u0949\u0932": "acetaminophen",
        "\u0907\u0915\u094b\u0938\u094d\u092a\u094d\u0930\u093f\u0928": "aspirin",
        "\u0935\u0949\u0930\u094d\u092b\u0948\u0930\u093f\u0928": "warfarin",
        "\u0935\u0949\u0930\u092b\u0948\u0930\u093f\u0928": "warfarin",
        "\u0c21\u0c4b\u0c32\u0c4b": "acetaminophen",
        "\u0c21\u0c4b\u0c32\u0c4b 650": "acetaminophen",
        "\u0c15\u0c4d\u0c30\u0c4b\u0c38\u0c3f\u0c28\u0c4d": "acetaminophen",
        "\u0c0e\u0c15\u0c4b\u0c38\u0c4d\u0c2a\u0c4d\u0c30\u0c3f\u0928\u0c4d": "aspirin",
        "\u0c35\u0c3e\u0c30\u0c4d\u0c2b\u0c30\u0c3f\u0c28\u0c4d": "warfarin",
        "\u0b9f\u0bcb\u0bb2\u0bcb": "acetaminophen",
        "\u0b9f\u0bcb\u0bb2\u0bcb 650": "acetaminophen",
        "\u0b95\u0bc1\u0bb0\u0bcb\u0b9a\u0bbf\u0ba9\u0bcd": "acetaminophen",
        "\u0baa\u0bbe\u0bb0\u0bbe\u0b9a\u0bbf\u0b9f\u0bcd\u0b9f\u0bae\u0bbe\u0bb2\u0bcd": "acetaminophen",
        "\u0b8e\u0b95\u0bcb\u0bb8\u0bcd\u0baa\u0bbf\u0bb0\u0bbf\u0ba9\u0bcd": "aspirin",
    }
    indic = {_norm(k): v for k, v in raw_indic.items()}

    n_lower = _norm(lower)
    if n_lower in indic:
        target = indic[n_lower]
        return target, f"{lower} -> {target}"

    parts = n_lower.split()
    if parts and parts[0] in indic:
        key = parts[0]
        target = indic[key]
        return target, f"{lower} -> {key} -> {target}"

    if lower in BRAND_ALIASES:
        target = BRAND_ALIASES[lower]
        return target, f"{lower} -> {target}"

    cleaned = clean_name(lower)
    if cleaned in BRAND_ALIASES:
        target = BRAND_ALIASES[cleaned]
        return target, f"{lower} -> {cleaned} -> {target}"

    tokens = cleaned.split()
    if tokens and tokens[0] in BRAND_ALIASES:
        key = tokens[0]
        target = BRAND_ALIASES[key]
        return target, f"{lower} -> {key} -> {target}"

    return None, None















def _fallback_alias_entry(raw_name: str, ingredient: str) -> dict[str, Any]:
    ing_clean = ingredient.strip()
    return {
        "input_name": raw_name,
        "found": True,
        "rxcui": "",
        "ingredient_rxcui": "",
        "ingredient_name": ing_clean,
        "ingredients": [ing_clean],
        "is_combination": False,
        "match_method": "indian_alias_fallback",
        "alias_used": raw_name,
        "source_url": f"https://rxnav.nlm.nih.gov/REST/rxcui.json?name={quote(ing_clean)}",
        "price_inr": None,
    }


async def _rxnorm_resolve_single(client: httpx.AsyncClient, query: str) -> dict[str, Any]:
    q = (query or "").strip()
    if not q:
        return {
            "found": False,
            "rxcui": "",
            "ingredient_rxcui": "",
            "ingredient_name": "",
            "match_method": "empty",
            "source_url": "",
        }

    try:
        resp = await client.get(RXNAV_APPROX_URL, params={"term": q, "maxEntries": 3})
        resp.raise_for_status()
        data = resp.json()
        candidates = data.get("approximateGroup", {}).get("candidate") or []
        if not candidates:
            return {
                "found": False,
                "rxcui": "",
                "ingredient_rxcui": "",
                "ingredient_name": "",
                "match_method": "rxnorm_not_found",
                "source_url": "",
            }

        best = candidates[0]
        rxcui = str(best.get("rxcui") or "").strip()
        ing_rxcui = rxcui
        ing_name = str(best.get("name") or q).strip()

        if rxcui:
            try:
                rel_resp = await client.get(
                    RXNAV_RELATED_URL.format(rxcui=quote(rxcui)),
                    params={"tty": "IN"},
                )
                if rel_resp.status_code == 200:
                    concept_groups = (
                        rel_resp.json().get("relatedGroup", {}).get("conceptGroup") or []
                    )
                    for cg in concept_groups:
                        props = cg.get("conceptProperties") or []
                        if props:
                            ing_rxcui = str(props[0].get("rxcui") or rxcui)
                            ing_name = str(props[0].get("name") or ing_name)
                            break
            except Exception:
                pass

        return {
            "found": True,
            "rxcui": rxcui,
            "ingredient_rxcui": ing_rxcui,
            "ingredient_name": ing_name,
            "match_method": "rxnorm_approx",
            "source_url": f"https://morpheus.nlm.nih.gov/RxNav/rxcui/{ing_rxcui}" if ing_rxcui else "",
        }
    except Exception:
        return {
            "found": False,
            "rxcui": "",
            "ingredient_rxcui": "",
            "ingredient_name": "",
            "match_method": "rxnorm_error",
            "source_url": "",
        }


async def resolve_medicine(client: httpx.AsyncClient, raw_name: str) -> dict[str, Any]:
    """
    Resolve a medicine input (single brand, 2-salt FDC, or generic salt) into normalized
    active ingredients. Checks the local 242K+ Indian brand SQLite DB first, then curated
    Indian/Indic brand aliases, then RxNorm.
    """
    name = (raw_name or "").strip()
    cache_key = stable_cache_key("norm_v3", name.lower())
    cached = _cache_get(cache_key)
    if cached is not None:
        return dict(cached)

    # 1. Local 242K+ Indian commercial brand database (handles 2-salt FDCs accurately)
    indian_hit = lookup_indian_brand(name)
    if indian_hit and indian_hit.get("ingredients"):
        ingredients = list(indian_hit["ingredients"])
        primary_ing = ingredients[0]
        result = {
            "input_name": name,
            "found": True,
            "rxcui": "",
            "ingredient_rxcui": "",
            "ingredient_name": primary_ing,
            "ingredients": ingredients,
            "is_combination": len(ingredients) > 1,
            "match_method": indian_hit.get("match_type") or "indian_brand_db",
            "alias_used": indian_hit.get("brand_name") or name,
            "source_url": f"https://rxnav.nlm.nih.gov/REST/rxcui.json?name={quote(primary_ing)}",
            "price_inr": indian_hit.get("price_inr"),
        }
        _cache_set(cache_key, result)
        return dict(result)

    # 2. Curated Indian brand & Indic-script aliases BEFORE US RxNorm
    # (prevents US RxNorm collisions like Indian Crocin -> saffron carotenoid)
    alias_ing, alias_key = _resolve_brand_alias(name)
    if alias_ing and alias_key:
        rx_alias = await _rxnorm_resolve_single(client, alias_ing)
        if rx_alias.get("found") and str(rx_alias.get("ingredient_name") or "").strip():
            ing_name = str(rx_alias.get("ingredient_name")).strip()
            result = {
                "input_name": name,
                "found": True,
                "rxcui": rx_alias.get("rxcui") or "",
                "ingredient_rxcui": rx_alias.get("ingredient_rxcui") or "",
                "ingredient_name": ing_name,
                "ingredients": [ing_name],
                "is_combination": False,
                "match_method": "indian_brand_alias",
                "alias_used": alias_key,
                "source_url": rx_alias.get("source_url") or "",
                "price_inr": None,
            }
        else:
            result = _fallback_alias_entry(name, alias_ing)
            result["alias_used"] = alias_key
        _cache_set(cache_key, result)
        return dict(result)

    # 3. RxNorm lookup on raw name, then cleaned name
    rx = await _rxnorm_resolve_single(client, name)
    if not rx.get("found"):
        cleaned = _strip_dosage_noise(name)
        if cleaned and cleaned.lower() != name.lower():
            rx_clean = await _rxnorm_resolve_single(client, cleaned)
            if rx_clean.get("found"):
                rx = rx_clean
                rx["match_method"] = "rxnorm_cleaned"

    ing_name = str(rx.get("ingredient_name") or "").strip()
    ingredients = [ing_name] if (rx.get("found") and ing_name) else []
    result = {
        "input_name": name,
        "found": bool(rx.get("found") and ingredients),
        "rxcui": rx.get("rxcui") or "",
        "ingredient_rxcui": rx.get("ingredient_rxcui") or "",
        "ingredient_name": ing_name,
        "ingredients": ingredients,
        "is_combination": False,
        "match_method": rx.get("match_method") or "unresolved",
        "alias_used": "",
        "source_url": rx.get("source_url") or "",
        "price_inr": None,
    }
    _cache_set(cache_key, result)
    return dict(result)


def expand_normalized_ingredients(normalized_drugs: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """
    Expand combination tablets (e.g. Combiflam -> Ibuprofen + Acetaminophen) into
    per-ingredient records while preserving each entry's input_name for duplicate &
    guardrail checks.
    """
    expanded: list[dict[str, Any]] = []
    for entry in normalized_drugs or []:
        if not entry.get("found"):
            continue
        input_name = str(entry.get("input_name") or "").strip()
        ingredients = entry.get("ingredients") or (
            [entry["ingredient_name"]] if entry.get("ingredient_name") else []
        )
        seen_for_entry: set[str] = set()
        for ing in ingredients:
            ing_clean = str(ing or "").strip()
            if not ing_clean:
                continue
            key = ing_clean.lower()
            if key in seen_for_entry:
                continue
            seen_for_entry.add(key)
            cloned = dict(entry)
            cloned["ingredient_name"] = ing_clean
            expanded.append(cloned)
    return expanded


def detect_duplicate_salts(normalized_drugs: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Detect active salts appearing across 2+ distinct medicine inputs (including FDCs)."""
    buckets: dict[str, dict[str, Any]] = {}
    for item in expand_normalized_ingredients(normalized_drugs):
        ing = item["ingredient_name"]
        key = ing.lower()
        bucket = buckets.setdefault(
            key,
            {
                "ingredient_name": ing,
                "ingredient_rxcui": item.get("ingredient_rxcui") or "",
                "matched_inputs": [],
                "_seen_inputs": set(),
            },
        )
        inp = str(item.get("input_name") or "").strip()
        if inp and inp.lower() not in bucket["_seen_inputs"]:
            bucket["_seen_inputs"].add(inp.lower())
            bucket["matched_inputs"].append(inp)

    duplicates: list[dict[str, Any]] = []
    for bucket in buckets.values():
        if len(bucket["matched_inputs"]) >= 2:
            duplicates.append(
                {
                    "ingredient_name": bucket["ingredient_name"],
                    "ingredient_rxcui": bucket["ingredient_rxcui"],
                    "matched_inputs": bucket["matched_inputs"],
                    "count": len(bucket["matched_inputs"]),
                }
            )
    return duplicates


async def resolve_medicines_batch(
    client: httpx.AsyncClient, medicines: list[str]
) -> list[dict[str, Any]]:
    return list(await asyncio.gather(*(resolve_medicine(client, m) for m in medicines)))

