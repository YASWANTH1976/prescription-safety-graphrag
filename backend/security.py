"""Security helpers: real proxy IP extraction, signed HttpOnly sessions, and security headers."""
from __future__ import annotations

import hashlib
import hmac
import ipaddress
import os
import secrets
from pathlib import Path

from fastapi import FastAPI, Request

COOKIE_NAME = "rx_sid"
COOKIE_MAX_AGE = 180 * 24 * 3600  # 180 days
_ROOT = Path(__file__).resolve().parent.parent


def _read_env_secret(key: str) -> str:
    val = os.getenv(key, "").strip()
    if val:
        return val
    env_file = _ROOT / ".env"
    if env_file.exists():
        for line in env_file.read_text(encoding="utf-8-sig").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            if k.strip() == key:
                return v.strip().strip('"').strip("'")
    return ""


def _load_signing_key() -> bytes:
    secret = (
        _read_env_secret("APP_SECRET_KEY")
        or _read_env_secret("ADMIN_SECRET")
        or _read_env_secret("DATABASE_URL")
    )
    if secret:
        return hashlib.sha256(f"rxsafety-cookie-v1:{secret}".encode("utf-8")).digest()
    return secrets.token_bytes(32)


_SIGNING_KEY = _load_signing_key()


def _clean_ip(raw: str) -> str:
    ip = (raw or "").strip().strip('"').strip("'")
    if ip.startswith("[") and "]" in ip:
        ip = ip[1:ip.index("]")]
    elif ip.count(":") == 1:
        ip = ip.split(":", 1)[0]
    return ip.strip()


def _is_public_ip(ip: str) -> bool:
    try:
        addr = ipaddress.ip_address(ip)
        return not (
            addr.is_private
            or addr.is_loopback
            or addr.is_reserved
            or addr.is_multicast
            or addr.is_link_local
        )
    except ValueError:
        return False


def get_real_client_ip(request: Request) -> str:
    """Extract real user IP behind Render/Cloudflare reverse proxies."""
    for header in ("cf-connecting-ip", "x-forwarded-for", "x-real-ip"):
        raw = request.headers.get(header, "")
        if raw:
            for part in raw.split(","):
                cand = _clean_ip(part)
                if cand and _is_public_ip(cand):
                    return cand
            first = _clean_ip(raw.split(",")[0])
            if first:
                return first
    return _clean_ip(request.client.host) if request.client else "unknown"


def _sign_sid(sid: str) -> str:
    sig = hmac.new(_SIGNING_KEY, sid.encode("utf-8"), hashlib.sha256).hexdigest()[:24]
    return f"{sid}.{sig}"


def _verify_cookie(raw_cookie: str | None) -> str | None:
    if not raw_cookie or "." not in raw_cookie:
        return None
    sid, sig = raw_cookie.rsplit(".", 1)
    if len(sid) < 16 or len(sid) > 64:
        return None
    expected = hmac.new(_SIGNING_KEY, sid.encode("utf-8"), hashlib.sha256).hexdigest()[:24]
    if hmac.compare_digest(sig, expected):
        return sid
    return None


def get_session_id(request: Request) -> str:
    sid = getattr(request.state, "rx_sid", None)
    if sid:
        return sid
    verified = _verify_cookie(request.cookies.get(COOKIE_NAME))
    if verified:
        request.state.rx_sid = verified
        return verified
    new_sid = secrets.token_urlsafe(24)
    request.state.rx_sid = new_sid
    request.state.rx_sid_is_new = True
    return new_sid


def get_allowed_origins() -> list[str]:
    defaults = [
        "https://prescription-safety-in.onrender.com",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]
    extra = _read_env_secret("ALLOWED_ORIGINS")
    if extra:
        for item in extra.split(","):
            origin = item.strip().rstrip("/")
            if origin and origin not in defaults:
                defaults.append(origin)
    return defaults


def attach_security_middleware(app: FastAPI) -> None:
    @app.middleware("http")
    async def security_session_and_headers_middleware(request: Request, call_next):
        verified = _verify_cookie(request.cookies.get(COOKIE_NAME))
        if verified:
            request.state.rx_sid = verified
            request.state.rx_sid_is_new = False
        else:
            request.state.rx_sid = secrets.token_urlsafe(24)
            request.state.rx_sid_is_new = True

        response = await call_next(request)

        is_https = (
            request.url.scheme == "https"
            or request.headers.get("x-forwarded-proto", "").lower() == "https"
        )
        if getattr(request.state, "rx_sid_is_new", False):
            response.set_cookie(
                key=COOKIE_NAME,
                value=_sign_sid(request.state.rx_sid),
                max_age=COOKIE_MAX_AGE,
                httponly=True,
                samesite="lax",
                secure=is_https,
                path="/",
            )

        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        if is_https:
            response.headers.setdefault("Strict-Transport-Security", "max-age=31536000; includeSubDomains")

        return response

# --- ENCRYPTION_AND_SENTRY_V1 ---
import base64
import json
from typing import Any

_FERNET_INSTANCE = None


def _get_fernet():
    global _FERNET_INSTANCE
    if _FERNET_INSTANCE is not None:
        return _FERNET_INSTANCE
    from cryptography.fernet import Fernet

    raw_key = _read_env_secret("DATA_ENCRYPTION_KEY")
    if raw_key:
        try:
            _FERNET_INSTANCE = Fernet(raw_key.encode("utf-8"))
            return _FERNET_INSTANCE
        except Exception:
            derived = base64.urlsafe_b64encode(hashlib.sha256(raw_key.encode("utf-8")).digest())
            _FERNET_INSTANCE = Fernet(derived)
            return _FERNET_INSTANCE

    derived = base64.urlsafe_b64encode(hashlib.sha256(b"rxsafety-enc-v1:" + _SIGNING_KEY).digest())
    _FERNET_INSTANCE = Fernet(derived)
    return _FERNET_INSTANCE


def encrypt_json_payload(data: dict[str, Any]) -> str:
    raw = json.dumps(data, ensure_ascii=False).encode("utf-8")
    token = _get_fernet().encrypt(raw).decode("ascii")
    return f"enc:v1:{token}"


def decrypt_json_payload(stored: str) -> dict[str, Any]:
    if not stored:
        return {}
    if stored.startswith("enc:v1:"):
        token = stored[len("enc:v1:"):].encode("ascii")
        raw = _get_fernet().decrypt(token)
        data = json.loads(raw.decode("utf-8"))
        return data if isinstance(data, dict) else {}
    data = json.loads(stored)
    return data if isinstance(data, dict) else {}


def init_sentry_if_configured() -> bool:
    """Initialize Sentry crash reporting only when SENTRY_DSN is set (PII stripped)."""
    dsn = _read_env_secret("SENTRY_DSN")
    if not dsn:
        return False
    try:
        import sentry_sdk
        from sentry_sdk.integrations.fastapi import FastApiIntegration

        sentry_sdk.init(
            dsn=dsn,
            integrations=[FastApiIntegration()],
            traces_sample_rate=0.1,
            send_default_pii=False,
            environment="production" if os.getenv("RENDER") else "development",
        )
        return True
    except Exception:
        return False

# --- PII_STRING_CRYPTO_V1 ---
def encrypt_text(value: str) -> str:
    s = (value or "").strip()
    if not s or s.startswith("enc:v1:"):
        return s
    token = _get_fernet().encrypt(s.encode("utf-8")).decode("ascii")
    return f"enc:v1:{token}"


def decrypt_text(stored: str) -> str:
    s = stored or ""
    if not s or not s.startswith("enc:v1:"):
        return s
    try:
        token = s[len("enc:v1:"):].encode("ascii")
        return _get_fernet().decrypt(token).decode("utf-8")
    except Exception:
        return "[encrypted]"


def blind_index(value: str) -> str:
    s = (value or "").strip().lower()
    if not s:
        return ""
    return hmac.new(_SIGNING_KEY, f"bidx:v1:{s}".encode("utf-8"), hashlib.sha256).hexdigest()
