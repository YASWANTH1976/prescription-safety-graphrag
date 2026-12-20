import os
import certifi
from dotenv import load_dotenv
from neo4j import GraphDatabase

os.environ.setdefault("SSL_CERT_FILE", certifi.where())
load_dotenv()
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


if __name__ == "__main__":
    print(check_connection())