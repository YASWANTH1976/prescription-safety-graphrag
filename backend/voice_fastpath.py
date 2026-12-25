"""Low-latency voice fastpath: in-memory LRU TTS cache + Sentence-1 pipelining."""
from __future__ import annotations

import base64
import json
import re
from collections import OrderedDict
from typing import Any

from fastapi import APIRouter, Request
from pydantic import BaseModel

voice_fastpath_router = APIRouter()

_TTS_CACHE_MAX = 180
_TTS_CACHE: OrderedDict[tuple[str, str], bytes] = OrderedDict()


def _tts_cache_get(key: tuple[str, str]) -> bytes | None:
    val = _TTS_CACHE.get(key)
    if val is not None:
        _TTS_CACHE.move_to_end(key)
    return val


def _tts_cache_put(key: tuple[str, str], data: bytes) -> None:
    if not data:
        return
    _TTS_CACHE[key] = data
    _TTS_CACHE.move_to_end(key)
    while len(_TTS_CACHE) > _TTS_CACHE_MAX:
        _TTS_CACHE.popitem(last=False)


def _split_first_sentence(text: str) -> tuple[str, str]:
    clean = " ".join((text or "").split()).strip()[:440]
    if not clean:
        return "", ""
    parts = [p.strip() for p in re.split(r"(?<=[.!?\u0964])\s+", clean) if p.strip()]
    if len(parts) <= 1:
        return clean, ""

    abbrevs = ("dr.", "rs.", "mr.", "mrs.", "ms.", "st.", "no.", "mg.", "ml.")
    first_chunks = [parts[0]]
    idx = 1
    while idx < len(parts):
        cur = " ".join(first_chunks)
        low = cur.lower()
        if len(cur) < 22 or any(low.endswith(ab) for ab in abbrevs):
            first_chunks.append(parts[idx])
            idx += 1
        else:
            break

    first = " ".join(first_chunks).strip()
    rest = " ".join(parts[idx:]).strip()
    if len(rest) < 14:
        return clean, ""
    return first, rest


class _TtsCacheMiddleware:
    """Pure ASGI LRU cache around POST /api/tts with zero edits to the existing route."""

    def __init__(self, app) -> None:
        self.app = app

    async def __call__(self, scope, receive, send) -> None:
        if scope["type"] != "http" or scope.get("method") != "POST" or scope.get("path") != "/api/tts":
            await self.app(scope, receive, send)
            return

        chunks: list[bytes] = []
        while True:
            msg = await receive()
            b = msg.get("body", b"")
            if b:
                chunks.append(b)
            if not msg.get("more_body", False):
                break
        raw_body = b"".join(chunks)

        cache_key: tuple[str, str] | None = None
        try:
            payload = json.loads(raw_body.decode("utf-8"))
            txt = " ".join(str(payload.get("text") or "").split()).strip()
            lang = str(payload.get("language") or "en").strip().lower()
            if txt and len(txt) <= 1000:
                cache_key = (lang, txt)
        except Exception:
            cache_key = None

        if cache_key:
            hit = _tts_cache_get(cache_key)
            if hit is not None:
                await send(
                    {
                        "type": "http.response.start",
                        "status": 200,
                        "headers": [
                            (b"content-type", b"audio/mpeg"),
                            (b"content-length", str(len(hit)).encode("ascii")),
                            (b"x-tts-cache", b"HIT"),
                        ],
                    }
                )
                await send({"type": "http.response.body", "body": hit, "more_body": False})
                return

        body_sent = False

        async def replay_receive():
            nonlocal body_sent
            if not body_sent:
                body_sent = True
                return {"type": "http.request", "body": raw_body, "more_body": False}
            return {"type": "http.request", "body": b"", "more_body": False}

        status_code = 500
        content_type = ""
        resp_chunks: list[bytes] = []

        async def capture_send(message):
            nonlocal status_code, content_type
            if message["type"] == "http.response.start":
                status_code = message.get("status", 500)
                headers = list(message.get("headers") or [])
                for k, v in headers:
                    if k.lower() == b"content-type":
                        content_type = v.decode("latin1").lower()
                headers.append((b"x-tts-cache", b"MISS"))
                message = {**message, "headers": headers}
            elif message["type"] == "http.response.body":
                if status_code == 200 and "audio" in content_type:
                    b = message.get("body", b"")
                    if b:
                        resp_chunks.append(b)
                    if not message.get("more_body", False) and cache_key:
                        audio_bytes = b"".join(resp_chunks)
                        if len(audio_bytes) > 400:
                            _tts_cache_put(cache_key, audio_bytes)
            await send(message)

        await self.app(scope, replay_receive, capture_send)


async def _asgi_post_json(
    asgi_app, path: str, payload: dict[str, Any], client: tuple[str, int] | None = None
) -> tuple[int, bytes, dict[str, str]]:
    raw_body = json.dumps(payload).encode("utf-8")
    scope = {
        "type": "http",
        "asgi": {"version": "3.0"},
        "http_version": "1.1",
        "method": "POST",
        "scheme": "http",
        "root_path": "",
        "path": path,
        "raw_path": path.encode("ascii"),
        "query_string": b"",
        "headers": [
            (b"content-type", b"application/json"),
            (b"content-length", str(len(raw_body)).encode("ascii")),
            (b"host", b"internal.local"),
        ],
        "client": client or ("127.0.0.1", 0),
        "server": ("127.0.0.1", 8000),
        "state": {},
    }
    sent = False

    async def receive():
        nonlocal sent
        if not sent:
            sent = True
            return {"type": "http.request", "body": raw_body, "more_body": False}
        return {"type": "http.request", "body": b"", "more_body": False}

    status = 500
    headers: dict[str, str] = {}
    out: list[bytes] = []

    async def send(msg):
        nonlocal status
        if msg["type"] == "http.response.start":
            status = msg.get("status", 500)
            for k, v in msg.get("headers") or []:
                headers[k.decode("latin1").lower()] = v.decode("latin1")
        elif msg["type"] == "http.response.body":
            b = msg.get("body", b"")
            if b:
                out.append(b)

    await asgi_app(scope, receive, send)
    return status, b"".join(out), headers


class _DoctorAskFastReq(BaseModel):
    question: str
    language: str = "en"
    report_summary: str = ""
    last_brand: str | None = None


@voice_fastpath_router.post("/api/doctor/ask_fast")
async def doctor_ask_fast(req: _DoctorAskFastReq, request: Request):
    """Single round-trip Q&A + Sentence-1 TTS audio (uses LRU cache + existing /api/doctor/ask & /api/tts)."""
    client = (request.client.host, request.client.port) if request.client else ("127.0.0.1", 0)
    lang = req.language if req.language in ("en", "hi", "te", "ta") else "en"

    st_ask, raw_ask, _ = await _asgi_post_json(
        request.app,
        "/api/doctor/ask",
        {
            "question": req.question,
            "language": lang,
            "report_summary": req.report_summary,
            "last_brand": req.last_brand,
        },
        client=client,
    )
    if st_ask != 200:
        return {"reply": "", "error": f"ask_http_{st_ask}", "on_topic": True}

    data = json.loads(raw_ask.decode("utf-8"))
    reply = str(data.get("reply") or "").strip()
    first_text, rest_text = _split_first_sentence(reply)

    audio_first_b64 = ""
    tts_cached = False
    if first_text:
        try:
            st_tts, raw_tts, hdr_tts = await _asgi_post_json(
                request.app,
                "/api/tts",
                {"text": first_text, "language": lang},
                client=client,
            )
            if st_tts == 200 and len(raw_tts) > 400:
                audio_first_b64 = base64.b64encode(raw_tts).decode("ascii")
                tts_cached = hdr_tts.get("x-tts-cache", "").upper() == "HIT"
        except Exception:
            audio_first_b64 = ""

    data["first_text"] = first_text
    data["rest_text"] = rest_text
    data["audio_first_b64"] = audio_first_b64
    data["tts_cached"] = tts_cached
    return data


def attach_voice_fastpath(app) -> None:
    app.include_router(voice_fastpath_router)
    app.add_middleware(_TtsCacheMiddleware)
