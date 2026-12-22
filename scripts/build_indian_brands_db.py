"""Download MIT-licensed Indian Medicine Dataset (253K+ brands) and compile a compact SQLite lookup DB."""

import csv
import io
import json
import re
import sqlite3
import urllib.request
from pathlib import Path

DATASET_URL = (
    "https://raw.githubusercontent.com/junioralive/Indian-Medicine-Dataset/"
    "main/DATA/indian_medicine_data.csv"
)
ROOT_DIR = Path(__file__).resolve().parent.parent
DB_PATH = ROOT_DIR / "backend" / "data" / "indian_brands.db"

# Packaging / dosage form words stripped from brand names (keeps combo markers like AM, GP, D, H, Plus, Duo)
FORM_WORDS = {
    "tablet", "tablets", "tab", "tabs", "capsule", "capsules", "cap", "caps",
    "syrup", "suspension", "injection", "inj", "drops", "drop", "gel", "cream",
    "ointment", "lotion", "solution", "powder", "sachet", "inhaler", "rotacap",
    "rotacaps", "respules", "spray", "liquid", "infusion", "oral", "strip",
    "softgel", "chewable", "dispersible", "effervescent", "lozenge", "lozenges",
    "granules", "mouthwash", "paste", "patch", "suppository", "eye", "ear",
    "nasal", "topical", "soap", "wash", "shampoo", "oil", "elixir", "tonic",
    "vial", "ampoule", "prefilled", "syringe", "pen", "cartridge",
}

# Normalize British/Indian INN spellings to US/RxNorm INN spellings for reliable graph/RxNorm matching
INN_SYNONYMS = {
    "amoxycillin": "Amoxicillin",
    "paracetamol": "Acetaminophen",
    "acetaminophen": "Acetaminophen",
    "salbutamol": "Albuterol",
    "frusemide": "Furosemide",
    "lignocaine": "Lidocaine",
    "adrenaline": "Epinephrine",
    "noradrenaline": "Norepinephrine",
    "glibenclamide": "Glyburide",
    "pethidine": "Meperidine",
    "phenobarbitone": "Phenobarbital",
    "oestradiol": "Estradiol",
    "aluminium hydroxide": "Aluminum Hydroxide",
    "cyclosporin": "Cyclosporine",
    "dicyclomine": "Dicyclomine",
    "clavulanic acid": "Clavulanate",
    "potassium clavulanate": "Clavulanate",
    "aceclofenac": "Aceclofenac",
    "diclofenac": "Diclofenac",
    "diclofenac sodium": "Diclofenac",
    "diclofenac potassium": "Diclofenac",
    "aspirin": "Aspirin",
    "acetylsalicylic acid": "Aspirin",
    "ibuprofen": "Ibuprofen",
    "metformin": "Metformin",
    "metformin hydrochloride": "Metformin",
    "glimepiride": "Glimepiride",
    "telmisartan": "Telmisartan",
    "amlodipine": "Amlodipine",
    "atorvastatin": "Atorvastatin",
    "rosuvastatin": "Rosuvastatin",
    "clopidogrel": "Clopidogrel",
    "pantoprazole": "Pantoprazole",
    "omeprazole": "Omeprazole",
    "rabeprazole": "Rabeprazole",
    "domperidone": "Domperidone",
    "azithromycin": "Azithromycin",
    "cefixime": "Cefixime",
    "ciprofloxacin": "Ciprofloxacin",
    "levocetirizine": "Levocetirizine",
    "montelukast": "Montelukast",
    "warfarin": "Warfarin",
}


def normalize_brand_key(raw_name: str) -> str:
    """Normalize an Indian brand name so 'Telma-40mg Tablet' and 'Telma 40' map to 'telma 40'."""
    text = (raw_name or "").lower()
    # Convert '40mg' or '650 mg' -> '40', '650'
    text = re.sub(r"(\d+(?:\.\d+)?)\s*(?:mg|mcg|gm|g|ml|iu|%)\b", r"\1", text)
    text = re.sub(r"[^a-z0-9]+", " ", text)
    tokens = [tok for tok in text.split() if tok and tok not in FORM_WORDS]
    return " ".join(tokens).strip()


def clean_ingredient_text(raw_comp: str) -> list[str]:
    """Extract clean active ingredient names from strings like 'Amoxycillin (500mg)'."""
    if not raw_comp:
        return []
    parts = re.split(r"\s*\+\s*|\s*,\s*", raw_comp)
    cleaned: list[str] = []
    for part in parts:
        # Remove parenthetical strengths like '(500mg)' or '(125 mg)'
        s = re.sub(r"\([^)]*\)", "", part)
        # Remove stray strengths or pharmacopoeia tags
        s = re.sub(r"\b\d+(?:\.\d+)?\s*(?:mg|mcg|gm|g|ml|iu|%|w/v|w/w)\b", "", s, flags=re.I)
        s = re.sub(r"\b(?:ip|bp|usp|eq\.?\s*to)\b", "", s, flags=re.I)
        s = " ".join(s.replace("/", " ").split()).strip(" -.,;:")
        if len(s) < 3:
            continue
        mapped = INN_SYNONYMS.get(s.lower(), s)
        if mapped.lower() not in {c.lower() for c in cleaned}:
            cleaned.append(mapped)
    return cleaned


def build_database() -> None:
    print(f"Downloading MIT-licensed Indian Medicine Dataset from:\n  {DATASET_URL}")
    req = urllib.request.Request(DATASET_URL, headers={"User-Agent": "PrescriptionSafetyGraphRAG/1.0"})
    with urllib.request.urlopen(req, timeout=60) as resp:
        csv_text = resp.read().decode("utf-8", errors="replace")

    reader = csv.DictReader(io.StringIO(csv_text))
    records: dict[str, tuple[str, list[str], float | None, bool]] = {}
    total_rows = 0

    for row in reader:
        total_rows += 1
        med_type = (row.get("type") or "").strip().lower()
        if med_type and med_type != "allopathy":
            continue

        raw_name = (row.get("name") or "").strip()
        key = normalize_brand_key(raw_name)
        if len(key) < 3:
            continue

        salts: list[str] = []
        for col in ("short_composition1", "short_composition2"):
            for ing in clean_ingredient_text(row.get(col) or ""):
                if ing.lower() not in {x.lower() for x in salts}:
                    salts.append(ing)
        if not salts:
            continue

        is_discontinued = (row.get("Is_discontinued") or "").strip().upper() == "TRUE"
        price_raw = (row.get("price(₹)") or row.get("price") or "").strip()
        try:
            price = round(float(price_raw), 2) if price_raw else None
        except ValueError:
            price = None

        existing = records.get(key)
        # Prefer active (non-discontinued) entries and cleaner/shorter display names
        if existing is None or (existing[3] and not is_discontinued):
            records[key] = (raw_name, salts, price, is_discontinued)

    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    if DB_PATH.exists():
        DB_PATH.unlink()

    conn = sqlite3.connect(DB_PATH)
    try:
        conn.execute("PRAGMA journal_mode=DELETE;")
        conn.execute(
            """
            CREATE TABLE indian_brands (
                brand_key TEXT PRIMARY KEY,
                display_name TEXT NOT NULL,
                ingredients_json TEXT NOT NULL,
                salt_count INTEGER NOT NULL,
                price_inr REAL
            )
            """
        )
        conn.executemany(
            """
            INSERT INTO indian_brands (brand_key, display_name, ingredients_json, salt_count, price_inr)
            VALUES (?, ?, ?, ?, ?)
            """,
            [
                (k, v[0], json.dumps(v[1], ensure_ascii=False), len(v[1]), v[2])
                for k, v in records.items()
            ],
        )
        conn.execute("CREATE INDEX idx_brand_salt_len ON indian_brands (brand_key, salt_count);")
        conn.commit()
        conn.execute("VACUUM;")
    finally:
        conn.close()

    size_mb = DB_PATH.stat().st_size / (1024 * 1024)
    print(f"Processed {total_rows:,} CSV rows -> {len(records):,} unique Indian brand keys.")
    print(f"Saved SQLite DB to: {DB_PATH} ({size_mb:.2f} MB)")


if __name__ == "__main__":
    build_database()