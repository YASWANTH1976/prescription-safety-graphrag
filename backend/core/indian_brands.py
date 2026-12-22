"""Fast read-only SQLite lookup for 250K+ Indian commercial medicine brands and 2-salt FDCs."""

from functools import lru_cache
import json
from pathlib import Path
import re
import sqlite3

DB_PATH = Path(__file__).resolve().parent.parent / "data" / "indian_brands.db"

_FORM_WORDS = {
    "tablet", "tablets", "tab", "tabs", "capsule", "capsules", "cap", "caps",
    "syrup", "suspension", "injection", "inj", "drops", "drop", "gel", "cream",
    "ointment", "lotion", "solution", "powder", "sachet", "inhaler", "rotacap",
    "rotacaps", "respules", "spray", "liquid", "infusion", "oral", "strip",
    "softgel", "chewable", "dispersible", "effervescent", "lozenge", "lozenges",
    "granules", "mouthwash", "paste", "patch", "suppository", "eye", "ear",
    "nasal", "topical", "soap", "wash", "shampoo", "oil", "elixir", "tonic",
    "vial", "ampoule", "prefilled", "syringe", "pen", "cartridge",
}


def normalize_indian_brand_query(raw_name: str) -> str:
    text = (raw_name or "").lower()
    text = re.sub(r"(\d+(?:\.\d+)?)\s*(?:mg|mcg|gm|g|ml|iu|%)\b", r"\1", text)
    text = re.sub(r"[^a-z0-9]+", " ", text)
    tokens = [tok for tok in text.split() if tok and tok not in _FORM_WORDS]
    return " ".join(tokens).strip()


def indian_brands_db_available() -> bool:
    return DB_PATH.exists() and DB_PATH.stat().st_size > 0


@lru_cache(maxsize=2048)
def lookup_indian_brand(raw_name: str) -> dict | None:
    """
    Resolve an Indian commercial brand name (including 2-salt FDCs like Combiflam,
    Augmentin 625, Telma-AM, Glycomet-GP, Pan-D) to its active chemical ingredient(s).
    Returns None gracefully if the DB is absent or no safe match is found.
    """
    if not indian_brands_db_available():
        return None

    key = normalize_indian_brand_query(raw_name)
    if len(key) < 3:
        return None

    conn = sqlite3.connect(f"file:{DB_PATH}?mode=ro", uri=True)
    try:
        # 1. Exact normalized brand match (highest accuracy)
        row = conn.execute(
            """
            SELECT display_name, ingredients_json, price_inr
            FROM indian_brands
            WHERE brand_key = ?
            LIMIT 1
            """,
            (key,),
        ).fetchone()
        match_type = "indian_brand_exact"

        # 2. Safe prefix match (e.g., 'Augmentin 625' -> 'Augmentin 625 Duo Tablet')
        # Guardrail: prefer fewest salts & shortest brand name so 'Aspirin' never matches 'Aspirin Plus'
        if row is None and len(key) >= 4:
            row = conn.execute(
                """
                SELECT display_name, ingredients_json, price_inr
                FROM indian_brands
                WHERE brand_key >= ? AND brand_key < ?
                ORDER BY salt_count ASC, length(brand_key) ASC
                LIMIT 1
                """,
                (key + " ", key + "!"),
            ).fetchone()
            match_type = "indian_brand_prefix"

        if row is None:
            return None

        display_name, ingredients_json, price_inr = row
        ingredients = json.loads(ingredients_json)
        if not ingredients:
            return None

        return {
            "brand_name": display_name,
            "ingredients": ingredients,
            "is_combination": len(ingredients) > 1,
            "price_inr": price_inr,
            "match_type": match_type,
        }
    finally:
        conn.close()