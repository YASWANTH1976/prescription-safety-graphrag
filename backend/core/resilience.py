import hashlib
import json
import time
from collections import OrderedDict, defaultdict, deque
from typing import Any


class TTLCache:
    """Bounded in-memory LRU + TTL cache for external API responses and TTS audio."""

    def __init__(self, name: str, maxsize: int = 256, ttl_seconds: float = 3600.0):
        self.name = name
        self.maxsize = maxsize
        self.ttl_seconds = ttl_seconds
        self._store: OrderedDict[str, tuple[float, Any]] = OrderedDict()
        self.hits = 0
        self.misses = 0
        self.evictions = 0

    def get(self, key: str) -> Any | None:
        item = self._store.get(key)
        if item is None:
            self.misses += 1
            return None

        expires_at, value = item
        if time.monotonic() >= expires_at:
            del self._store[key]
            self.misses += 1
            return None

        self._store.move_to_end(key)
        self.hits += 1
        return value

    def set(self, key: str, value: Any) -> None:
        expires_at = time.monotonic() + self.ttl_seconds
        if key in self._store:
            self._store.move_to_end(key)
        self._store[key] = (expires_at, value)

        while len(self._store) > self.maxsize:
            self._store.popitem(last=False)
            self.evictions += 1

    def clear(self) -> None:
        self._store.clear()

    def stats(self) -> dict:
        total = self.hits + self.misses
        hit_rate = round((self.hits / total) * 100, 1) if total else 0.0
        return {
            "name": self.name,
            "entries": len(self._store),
            "maxsize": self.maxsize,
            "ttl_seconds": self.ttl_seconds,
            "hits": self.hits,
            "misses": self.misses,
            "evictions": self.evictions,
            "hit_rate_pct": hit_rate,
        }


class SlidingWindowRateLimiter:
    """Per-IP sliding window rate limiter with stale-bucket cleanup."""

    def __init__(self, max_requests: int = 60, window_seconds: float = 60.0):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._buckets: dict[str, deque[float]] = defaultdict(deque)
        self._checks = 0

    def check(self, client_key: str) -> tuple[bool, int, int]:
        """Returns (allowed, remaining, retry_after_seconds)."""
        now = time.monotonic()
        cutoff = now - self.window_seconds
        bucket = self._buckets[client_key]

        while bucket and bucket[0] <= cutoff:
            bucket.popleft()

        self._checks += 1
        if self._checks % 200 == 0:
            self._prune_empty(cutoff)

        if len(bucket) >= self.max_requests:
            retry_after = max(1, int(self.window_seconds - (now - bucket[0])) + 1)
            return False, 0, retry_after

        bucket.append(now)
        remaining = max(0, self.max_requests - len(bucket))
        return True, remaining, 0

    def _prune_empty(self, cutoff: float) -> None:
        stale_keys = [
            key for key, dq in self._buckets.items() if not dq or dq[-1] <= cutoff
        ]
        for key in stale_keys:
            del self._buckets[key]


class MetricsRegistry:
    """Lightweight in-process observability for request counts, errors, and latency."""

    def __init__(self):
        self.started_at = time.time()
        self.total_requests = 0
        self.error_requests = 0
        self.rate_limited_requests = 0
        self._route_counts: dict[str, int] = defaultdict(int)
        self._latencies_ms: deque[float] = deque(maxlen=500)

    def record(self, route: str, status_code: int, latency_ms: float) -> None:
        self.total_requests += 1
        self._route_counts[route] += 1
        self._latencies_ms.append(latency_ms)
        if status_code == 429:
            self.rate_limited_requests += 1
        if status_code >= 500:
            self.error_requests += 1

    def snapshot(self, caches: list[TTLCache]) -> dict:
        latencies = sorted(self._latencies_ms)
        avg_ms = round(sum(latencies) / len(latencies), 1) if latencies else 0.0
        p95_idx = min(len(latencies) - 1, int(len(latencies) * 0.95)) if latencies else 0
        p95_ms = round(latencies[p95_idx], 1) if latencies else 0.0
        return {
            "uptime_seconds": round(time.time() - self.started_at, 1),
            "total_requests": self.total_requests,
            "error_requests": self.error_requests,
            "rate_limited_requests": self.rate_limited_requests,
            "avg_latency_ms": avg_ms,
            "p95_latency_ms": p95_ms,
            "route_counts": dict(self._route_counts),
            "caches": [c.stats() for c in caches],
        }


def stable_cache_key(prefix: str, payload: Any) -> str:
    """Create a deterministic SHA-256 cache key from any JSON-serializable payload."""
    serialized = json.dumps(payload, sort_keys=True, ensure_ascii=False)
    digest = hashlib.sha256(serialized.encode("utf-8")).hexdigest()[:24]
    return f"{prefix}:{digest}"


# Shared singleton caches used across rxnorm.py and main.py
rxnorm_cache = TTLCache("rxnorm", maxsize=512, ttl_seconds=6 * 3600)
evidence_cache = TTLCache("graph_evidence", maxsize=256, ttl_seconds=1800)
analysis_cache = TTLCache("full_analysis", maxsize=256, ttl_seconds=1800)
tts_cache = TTLCache("tts_audio", maxsize=128, ttl_seconds=3600)
ALL_CACHES = [rxnorm_cache, evidence_cache, analysis_cache, tts_cache]