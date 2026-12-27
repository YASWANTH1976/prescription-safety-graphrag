"""Lightweight async load tester for Prescription Safety Graph-RAG."""
from __future__ import annotations

import asyncio
import statistics
import sys
import time
import httpx


async def _run_wave(client: httpx.AsyncClient, base_url: str, concurrency: int) -> dict:
    latencies: list[float] = []
    statuses: dict[int, int] = {}

    async def virtual_user(uid: int) -> None:
        headers = {"X-Forwarded-For": f"203.0.113.{(uid % 240) + 1}"}
        steps = [
            ("GET", "/health", None),
            ("GET", "/api/community/public-stats", None),
            ("GET", "/api/community/top-patients?limit=3", None),
            (
                "POST",
                "/api/hub/voice-turn",
                {
                    "user_key": f"load_student_{uid}",
                    "mode": "student",
                    "language": "en",
                    "question": "I take Dolo 650 and vitamin tablets",
                },
            ),
        ]
        for method, path, payload in steps:
            t0 = time.perf_counter()
            try:
                if method == "GET":
                    r = await client.get(f"{base_url}{path}", headers=headers)
                else:
                    r = await client.post(f"{base_url}{path}", json=payload, headers=headers)
                code = r.status_code
            except Exception:
                code = 0
            latencies.append((time.perf_counter() - t0) * 1000.0)
            statuses[code] = statuses.get(code, 0) + 1

    wall_start = time.perf_counter()
    await asyncio.gather(*(virtual_user(i) for i in range(concurrency)))
    wall_s = time.perf_counter() - wall_start

    latencies.sort()
    p50 = statistics.median(latencies) if latencies else 0.0
    p95 = latencies[int(len(latencies) * 0.95) - 1] if latencies else 0.0
    mx = latencies[-1] if latencies else 0.0
    total = len(latencies)
    ok = statuses.get(200, 0)
    return {
        "users": concurrency,
        "requests": total,
        "ok": ok,
        "statuses": statuses,
        "rps": round(total / max(wall_s, 0.001), 1),
        "p50_ms": round(p50, 1),
        "p95_ms": round(p95, 1),
        "max_ms": round(mx, 1),
    }


async def main() -> None:
    base_url = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8000").rstrip("/")
    print(f"Running load test against: {base_url}\n")
    async with httpx.AsyncClient(timeout=20.0) as client:
        for n in (10, 25, 50):
            res = await _run_wave(client, base_url, n)
            print(
                f"Concurrent Users: {res['users']:>2} | "
                f"OK: {res['ok']}/{res['requests']} | "
                f"RPS: {res['rps']:>5} | "
                f"p50: {res['p50_ms']:>6} ms | "
                f"p95: {res['p95_ms']:>6} ms | "
                f"max: {res['max_ms']:>6} ms | "
                f"codes: {res['statuses']}"
            )


if __name__ == "__main__":
    asyncio.run(main())
