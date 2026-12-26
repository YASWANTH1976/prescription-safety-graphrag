"""Non-blocking IP geolocation -> regional Indian language detector."""
from __future__ import annotations

import ipaddress
import time
from typing import Optional

import httpx
from fastapi import FastAPI, Request

STATE_TO_LANG: dict[str, str] = {
    "andhra pradesh": "te",
    "telangana": "te",
    "tamil nadu": "ta",
    "puducherry": "ta",
    "pondicherry": "ta",
    "uttar pradesh": "hi",
    "bihar": "hi",
    "madhya pradesh": "hi",
    "rajasthan": "hi",
    "delhi": "hi",
    "national capital territory of delhi": "hi",
    "haryana": "hi",
    "jharkhand": "hi",
    "chhattisgarh": "hi",
    "uttarakhand": "hi",
    "himachal pradesh": "hi",
    "chandigarh": "hi",
}

_GEO_CACHE: dict[str, tuple[float, dict]] = {}
_GEO_CACHE_TTL_SEC = 86400.0
_GEO_CACHE_MAX = 512


def _is_public_ip(ip: str) -> bool:
    try:
        addr = ipaddress.ip_address(ip.strip())
        return not (
            addr.is_private
            or addr.is_loopback
            or addr.is_reserved
            or addr.is_multicast
            or addr.is_link_local
        )
    except ValueError:
        return False


def _extract_client_ip(request: Request) -> str:
    for header in ("cf-connecting-ip", "x-forwarded-for", "x-real-ip"):
        raw = request.headers.get(header, "")
        if raw:
            for part in raw.split(","):
                candidate = part.strip()
                if _is_public_ip(candidate):
                    return candidate
            first = raw.split(",")[0].strip()
            if first:
                return first
    return request.client.host if request.client else ""


def map_region_to_lang(region: Optional[str]) -> str:
    if not region:
        return "en"
    return STATE_TO_LANG.get(region.strip().lower(), "en")


def attach_geo_language(app: FastAPI) -> None:
    @app.get("/api/detect-language")
    async def detect_language(
        request: Request,
        debug_ip: Optional[str] = None,
        debug_region: Optional[str] = None,
    ):
        if debug_region:
            region = debug_region.strip()
            return {
                "lang": map_region_to_lang(region),
                "region": region,
                "country": "IN",
                "source": "debug-region",
            }

        ip = (debug_ip or _extract_client_ip(request)).strip()
        if not _is_public_ip(ip):
            return {"lang": "en", "region": None, "country": None, "source": "local-fallback"}

        now = time.monotonic()
        cached = _GEO_CACHE.get(ip)
        if cached and (now - cached[0]) < _GEO_CACHE_TTL_SEC:
            return cached[1]

        try:
            async with httpx.AsyncClient(timeout=1.5) as client:
                resp = await client.get(f"https://ipwho.is/{ip}")
                if resp.status_code == 200:
                    data = resp.json()
                    if data.get("success"):
                        country = (data.get("country_code") or "").upper()
                        region = (data.get("region") or "").strip() or None
                        lang = map_region_to_lang(region) if country == "IN" else "en"
                        result = {
                            "lang": lang,
                            "region": region,
                            "country": country or None,
                            "source": "geoip",
                        }
                        if len(_GEO_CACHE) >= _GEO_CACHE_MAX:
                            _GEO_CACHE.clear()
                        _GEO_CACHE[ip] = (now, result)
                        return result
        except Exception:
            pass

        return {"lang": "en", "region": None, "country": None, "source": "fallback"}
