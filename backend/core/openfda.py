import os
import httpx
from dotenv import load_dotenv

load_dotenv()

OPENFDA_LABEL_URL = "https://api.fda.gov/drug/label.json"


def _first_snippet(section: list[str] | None, max_chars: int = 700) -> str | None:
    """Safely extract and shorten the first text block from an OpenFDA label field."""
    if not section:
        return None
    text = " ".join(section[0].split())
    return text[:max_chars] + ("..." if len(text) > max_chars else "")


async def fetch_fda_label(client: httpx.AsyncClient, drug_name: str) -> dict:
    """Query OpenFDA Drug Labeling API by generic name first, then brand name."""
    api_key = os.getenv("OPENFDA_API_KEY", "").strip()
    term = drug_name.strip().replace('"', "")

    if not term:
        return {"query": drug_name, "found": False, "source_url": None}

    for field in ("openfda.generic_name", "openfda.brand_name"):
        params = {"search": f'{field}:"{term}"', "limit": 1}
        if api_key:
            params["api_key"] = api_key

        res = await client.get(OPENFDA_LABEL_URL, params=params)
        if res.status_code == 200:
            results = res.json().get("results") or []
            if results:
                rec = results[0]
                safe_url = str(res.request.url.copy_remove_param("api_key"))
                return {
                    "query": drug_name,
                    "found": True,
                    "matched_field": field,
                    "source_url": safe_url,
                    "generic_names": rec.get("openfda", {}).get("generic_name", []),
                    "brand_names": rec.get("openfda", {}).get("brand_name", []),
                    "boxed_warning": _first_snippet(rec.get("boxed_warning")),
                    "contraindications": _first_snippet(rec.get("contraindications")),
                    "drug_interactions": _first_snippet(rec.get("drug_interactions")),
                    "warnings_and_cautions": _first_snippet(
                        rec.get("warnings_and_cautions") or rec.get("warnings")
                    ),
                }

    return {"query": drug_name, "found": False, "source_url": None}