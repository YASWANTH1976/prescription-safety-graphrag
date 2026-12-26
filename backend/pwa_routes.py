"""Root-scope PWA manifest & Service Worker endpoints."""
from __future__ import annotations

from pathlib import Path
from fastapi import FastAPI
from fastapi.responses import FileResponse, Response

_FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"


def attach_pwa_routes(app: FastAPI) -> None:
    @app.get("/manifest.json", include_in_schema=False)
    def serve_manifest():
        p = _FRONTEND_DIR / "manifest.json"
        if p.exists():
            return FileResponse(p, media_type="application/manifest+json")
        return Response(status_code=404)

    @app.get("/sw.js", include_in_schema=False)
    def serve_sw():
        p = _FRONTEND_DIR / "sw.js"
        if p.exists():
            return FileResponse(
                p,
                media_type="application/javascript",
                headers={"Service-Worker-Allowed": "/", "Cache-Control": "no-cache"},
            )
        return Response(status_code=404)
