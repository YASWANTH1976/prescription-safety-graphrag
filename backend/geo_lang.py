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
    "nct of delhi": "hi",
    "national capital territory of delhi": "hi",
    "haryana": "hi",
    "jharkhand": "hi",
    "chhattisgarh": "hi",
    "uttarakhand": "hi",
    "himachal pradesh": "hi",
    "chandigarh": "hi",
}

CITY_TO_LANG: dict[str, str] = {
    "hyderabad": "te",
    "visakhapatnam": "te",
    "vijayawada": "te",
    "tirupati": "te",
    "guntur": "te",
    "warangal": "te",
    "nellore": "te",
    "kurnool": "te",
    "chittoor": "te",
    "palamaner": "te",
    "chennai": "ta",
    "vellore": "ta",
    "coimbatore": "ta",
    "madurai": "ta",
    "tiruchirappalli": "ta",
    "salem": "ta",
    "puducherry": "ta",
    "new delhi": "hi",
    "delhi": "hi",
    "lucknow": "hi",
    "patna": "hi",
    "jaipur": "hi",
    "bhopal": "hi",
    "indore": "hi",
    "kanpur": "hi",
    "noida": "hi",
    "gurugram": "hi",
    "gurgaon": "hi",
}

_GEO_CACHE: dict[str, tuple[float, dict]] = {}
_GEO_CACHE_TTL_SEC = 86400.0
_GEO_CACHE_MAX = 512


def _clean_ip(raw: str) -> str:
    ip = raw.strip().strip('"').strip("'")
    if ip.startswith("[") and "]" in ip:
        ip = ip[1:ip.index("]")]
    elif ip.count(":") == 1:
        ip = ip.split(":", 1)[0]
    return ip.strip()


def _is_public_ip(ip: str) -> bool:
    try:
        addr = ipaddress.ip_address(_clean_ip(ip))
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
                candidate = _clean_ip(part)
                if _is_public_ip(candidate):
                    return candidate
            first = _clean_ip(raw.split(",")[0])
            if first:
                return first
    return _clean_ip(request.client.host) if request.client else ""


def map_region_to_lang(region: Optional[str], city: Optional[str] = None) -> str:
    if region:
        lang = STATE_TO_LANG.get(region.strip().lower())
        if lang:
            return lang
    if city:
        lang = CITY_TO_LANG.get(city.strip().lower())
        if lang:
            return lang
    return "en"


async def _lookup_geoip(ip: str) -> Optional[dict]:
    headers = {"User-Agent": "PrescriptionSafetyGraphRAG/1.0"}
    best_partial: Optional[dict] = None

    async with httpx.AsyncClient(timeout=2.5, headers=headers) as client:
        # Provider 1: GeoJS
        try:
            r = await client.get(f"https://get.geojs.io/v1/ip/geo/{ip}.json")
            if r.status_code == 200:
                d = r.json()
                country = (d.get("country_code") or "").upper()
                region = (d.get("region") or "").strip() or None
                city = (d.get("city") or "").strip() or None
                if country:
                    res = {
                        "lang": map_region_to_lang(region, city) if country == "IN" else "en",
                        "region": region or city,
                        "country": country,
                        "source": "geoip:geojs",
                    }
                    if country != "IN" or region or city:
                        return res
                    best_partial = best_partial or res
        except Exception:
            pass

        # Provider 2: ip-api.com (strong Indian state/city coverage)
        try:
            r = await client.get(
                f"http://ip-api.com/json/{ip}",
                params={"fields": "status,countryCode,regionName,city"},
            )
            if r.status_code == 200:
                d = r.json()
                if d.get("status") == "success":
                    country = (d.get("countryCode") or "").upper()
                    region = (d.get("regionName") or "").strip() or None
                    city = (d.get("city") or "").strip() or None
                    if country:
                        res = {
                            "lang": map_region_to_lang(region, city) if country == "IN" else "en",
                            "region": region or city,
                            "country": country,
                            "source": "geoip:ip-api",
                        }
                        if country != "IN" or region or city:
                            return res
                        best_partial = best_partial or res
        except Exception:
            pass

        # Provider 3: ipwho.is
        try:
            r = await client.get(f"https://ipwho.is/{ip}")
            if r.status_code == 200:
                d = r.json()
                if d.get("success"):
                    country = (d.get("country_code") or "").upper()
                    region = (d.get("region") or "").strip() or None
                    city = (d.get("city") or "").strip() or None
                    if country:
                        res = {
                            "lang": map_region_to_lang(region, city) if country == "IN" else "en",
                            "region": region or city,
                            "country": country,
                            "source": "geoip:ipwho",
                        }
                        if country != "IN" or region or city:
                            return res
                        best_partial = best_partial or res
        except Exception:
            pass

    return best_partial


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

        ip = _clean_ip(debug_ip) if debug_ip else _extract_client_ip(request)
        if not _is_public_ip(ip):
            return {"lang": "en", "region": None, "country": None, "source": "local-fallback"}

        now = time.monotonic()
        cached = _GEO_CACHE.get(ip)
        if cached and (now - cached[0]) < _GEO_CACHE_TTL_SEC:
            return cached[1]

        result = await _lookup_geoip(ip)
        if result:
            if len(_GEO_CACHE) >= _GEO_CACHE_MAX:
                _GEO_CACHE.clear()
            _GEO_CACHE[ip] = (now, result)
            return result

        return {"lang": "en", "region": None, "country": None, "source": "fallback"}
