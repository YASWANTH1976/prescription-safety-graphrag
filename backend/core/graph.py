import json
import os
import certifi
from dotenv import load_dotenv
from neo4j import GraphDatabase

os.environ.setdefault("SSL_CERT_FILE", certifi.where())
load_dotenv()

# Bridge common USAN (NIH RxNorm / US FDA) <-> INN (WHO / DDInter / India) drug names
NAME_EQUIVALENTS: dict[str, list[str]] = {
    "aspirin": ["acetylsalicylic acid"],
    "acetylsalicylic acid": ["aspirin"],
    "acetaminophen": ["paracetamol"],
    "paracetamol": ["acetaminophen"],
    "albuterol": ["salbutamol"],
    "salbutamol": ["albuterol"],
    "epinephrine": ["adrenaline"],
    "adrenaline": ["epinephrine"],
    "furosemide": ["frusemide"],
    "frusemide": ["furosemide"],
}


def get_driver():
    """Create a Neo4j driver using credentials from .env."""
    uri = os.getenv("NEO4J_URI")
    user = os.getenv("NEO4J_USERNAME")
    password = os.getenv("NEO4J_PASSWORD")

    if not all([uri, user, password]):
        raise ValueError("Missing NEO4J_URI, NEO4J_USERNAME, or NEO4J_PASSWORD in .env")

    return GraphDatabase.driver(uri, auth=(user, password))


def check_connection() -> str:
    """Verify Neo4j Aura is reachable and return a simple test result."""
    with get_driver() as driver:
        driver.verify_connectivity()
        records, _, _ = driver.execute_query("RETURN 'Neo4j Aura Connected!' AS msg")
        return records[0]["msg"]


def _candidate_names(name: str) -> list[str]:
    """Return lowercase name plus any known USAN/INN equivalents."""
    cleaned = name.strip().lower()
    if not cleaned:
        return []
    return [cleaned, *NAME_EQUIVALENTS.get(cleaned, [])]


def find_interactions(drug_names: list[str]) -> dict:
    """Query Neo4j for all pairwise interactions among a list of drug ingredients."""
    cleaned_inputs = [n.strip() for n in drug_names if n and n.strip()]
    if not cleaned_inputs:
        return {"matched_drugs": [], "unmatched_drugs": [], "interactions": []}

    search_terms = sorted(
        {term for name in cleaned_inputs for term in _candidate_names(name)}
    )

    with get_driver() as driver:
        # 1. Verify which drugs actually exist in the Knowledge Graph
        node_records, _, _ = driver.execute_query(
            """
            MATCH (d:Drug)
            WHERE d.name_lower IN $names
            RETURN d.name AS name, d.name_lower AS name_lower, d.ddinter_id AS ddinter_id
            ORDER BY d.name
            """,
            names=search_terms,
        )

        matched_drugs = [
            {"name": r["name"], "ddinter_id": r["ddinter_id"]} for r in node_records
        ]
        matched_lowers = {r["name_lower"] for r in node_records}

        unmatched_drugs = [
            name
            for name in cleaned_inputs
            if not any(cand in matched_lowers for cand in _candidate_names(name))
        ]

        # 2. Fetch all pairwise edges ordered by clinical severity (Major first)
        edge_records, _, _ = driver.execute_query(
            """
            MATCH (a:Drug)-[r:INTERACTS_WITH]-(b:Drug)
            WHERE a.name_lower IN $names
              AND b.name_lower IN $names
              AND a.ddinter_id < b.ddinter_id
            RETURN a.name AS drug_a,
                   a.ddinter_id AS ddinter_id_a,
                   b.name AS drug_b,
                   b.ddinter_id AS ddinter_id_b,
                   r.level AS severity,
                   r.source AS source
            ORDER BY CASE r.level
                WHEN 'Major' THEN 1
                WHEN 'Moderate' THEN 2
                WHEN 'Minor' THEN 3
                ELSE 4
            END, a.name, b.name
            """,
            names=search_terms,
        )

        interactions = [dict(r) for r in edge_records]

    return {
        "matched_drugs": matched_drugs,
        "unmatched_drugs": unmatched_drugs,
        "interactions": interactions,
    }


if __name__ == "__main__":
    print(check_connection())
    sample = ["Warfarin", "Aspirin", "Ibuprofen", "Paracetamol", "FakeDrugXYZ"]
    result = find_interactions(sample)
    print(json.dumps(result, indent=2))