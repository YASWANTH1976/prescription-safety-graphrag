import csv
import time
from pathlib import Path
from backend.core.graph import get_driver

RAW_DIR = Path("data/raw")
NODE_BATCH_SIZE = 2000
EDGE_BATCH_SIZE = 2500
SEVERITY_RANK = {"Major": 3, "Moderate": 2, "Minor": 1, "Unknown": 0}


def parse_ddinter_csvs(raw_dir: Path = RAW_DIR):
    """Read all DDInter CSVs and return deduplicated drugs and interaction pairs."""
    csv_files = sorted(raw_dir.glob("ddinter_downloads_code_*.csv"))
    if not csv_files:
        raise FileNotFoundError(f"No DDInter CSV files found in {raw_dir}")

    drugs: dict[str, dict] = {}
    edges: dict[tuple[str, str], str] = {}
    raw_rows = 0

    for path in csv_files:
        with path.open(encoding="utf-8-sig", newline="") as f:
            reader = csv.DictReader(f)
            for row in reader:
                raw_rows += 1
                id_a = row["DDInterID_A"].strip()
                name_a = row["Drug_A"].strip()
                id_b = row["DDInterID_B"].strip()
                name_b = row["Drug_B"].strip()
                level = row["Level"].strip() or "Unknown"

                if not (id_a and name_a and id_b and name_b) or id_a == id_b:
                    continue

                drugs[id_a] = {
                    "ddinter_id": id_a,
                    "name": name_a,
                    "name_lower": name_a.lower(),
                }
                drugs[id_b] = {
                    "ddinter_id": id_b,
                    "name": name_b,
                    "name_lower": name_b.lower(),
                }

                # Canonical undirected pair: always store (smaller_id, larger_id)
                pair = (id_a, id_b) if id_a < id_b else (id_b, id_a)
                prev_level = edges.get(pair)
                if prev_level is None or SEVERITY_RANK.get(level, 0) > SEVERITY_RANK.get(prev_level, 0):
                    edges[pair] = level

    drug_list = list(drugs.values())
    edge_list = [
        {"id_a": pair[0], "id_b": pair[1], "level": level}
        for pair, level in edges.items()
    ]

    print(
        f"Parsed {len(csv_files)} CSVs | Raw rows: {raw_rows:,} -> "
        f"Unique drugs: {len(drug_list):,} | Unique interactions: {len(edge_list):,}"
    )
    return drug_list, edge_list


def chunked(items: list, size: int):
    """Yield consecutive fixed-size slices from a list."""
    for i in range(0, len(items), size):
        yield items[i : i + size]


def setup_schema(driver) -> None:
    """Create uniqueness constraint and case-insensitive name index."""
    driver.execute_query(
        "CREATE CONSTRAINT drug_ddinter_id IF NOT EXISTS "
        "FOR (d:Drug) REQUIRE d.ddinter_id IS UNIQUE"
    )
    driver.execute_query(
        "CREATE INDEX drug_name_lower IF NOT EXISTS "
        "FOR (d:Drug) ON (d.name_lower)"
    )
    print("Schema ready: drug_ddinter_id constraint + drug_name_lower index.")


def load_graph(drug_list: list[dict], edge_list: list[dict]) -> None:
    """Batch-load Drug nodes and INTERACTS_WITH edges into Neo4j Aura."""
    start = time.perf_counter()

    with get_driver() as driver:
        setup_schema(driver)

        # Pass 1: Load Drug nodes
        loaded_nodes = 0
        for batch in chunked(drug_list, NODE_BATCH_SIZE):
            driver.execute_query(
                """
                UNWIND $rows AS row
                MERGE (d:Drug {ddinter_id: row.ddinter_id})
                SET d.name = row.name,
                    d.name_lower = row.name_lower
                """,
                rows=batch,
            )
            loaded_nodes += len(batch)
            print(f"  Nodes loaded: {loaded_nodes:,}/{len(drug_list):,}")

        # Pass 2: Load INTERACTS_WITH edges
        loaded_edges = 0
        total_edges = len(edge_list)
        for batch in chunked(edge_list, EDGE_BATCH_SIZE):
            driver.execute_query(
                """
                UNWIND $rows AS row
                MATCH (a:Drug {ddinter_id: row.id_a})
                MATCH (b:Drug {ddinter_id: row.id_b})
                MERGE (a)-[r:INTERACTS_WITH]->(b)
                SET r.level = row.level,
                    r.source = 'DDInter 2.0'
                """,
                rows=batch,
            )
            loaded_edges += len(batch)
            if loaded_edges % 15000 == 0 or loaded_edges == total_edges:
                print(f"  Edges loaded: {loaded_edges:,}/{total_edges:,}")

        elapsed = time.perf_counter() - start
        print(f"\nETL complete in {elapsed:.1f}s. Running verification...")

        # Verification 1: Counts by severity
        records, _, _ = driver.execute_query(
            """
            MATCH ()-[r:INTERACTS_WITH]->()
            RETURN r.level AS level, count(r) AS count
            ORDER BY count DESC
            """
        )
        print("Severity breakdown:", [dict(r) for r in records])

        # Verification 2: Clinical sanity check (Warfarin + common NSAIDs/antiplatelets)
        sample, _, _ = driver.execute_query(
            """
            MATCH (a:Drug {name_lower: 'warfarin'})-[r:INTERACTS_WITH]-(b:Drug)
            WHERE b.name_lower IN ['aspirin', 'acetylsalicylic acid', 'ibuprofen', 'clopidogrel']
            RETURN a.name AS drug_a, b.name AS drug_b, r.level AS level
            """
        )
        print("Clinical sanity check:", [dict(r) for r in sample])


if __name__ == "__main__":
    drugs, edges = parse_ddinter_csvs()
    load_graph(drugs, edges)