"""Signed admin sessions and in-memory or Redis rate limits."""

import base64
import hashlib
import hmac
import json
import time
from collections import defaultdict

from fastapi import HTTPException, Request

from app.config import get_settings

_buckets: dict[str, list[float]] = defaultdict(list)


def same_secret(left: str, right: str) -> bool:
    left_digest = hashlib.sha256(left.encode()).digest()
    right_digest = hashlib.sha256(right.encode()).digest()
    return hmac.compare_digest(left_digest, right_digest)


def issue_token(email: str) -> str:
    settings = get_settings()
    payload = base64.urlsafe_b64encode(
        json.dumps({"sub": email, "exp": int(time.time()) + 12 * 3600}).encode()
    ).decode()
    signature = hmac.new(settings.session_secret.encode(), payload.encode(), hashlib.sha256).hexdigest()
    return f"{payload}.{signature}"


def read_token(token: str) -> str:
    settings = get_settings()
    try:
        payload, signature = token.split(".", 1)
        expected = hmac.new(settings.session_secret.encode(), payload.encode(), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(expected, signature):
            raise ValueError("bad signature")
        data = json.loads(base64.urlsafe_b64decode(payload.encode()))
        if data["exp"] < time.time() or data["sub"] != settings.admin_email:
            raise ValueError("expired")
        return str(data["sub"])
    except Exception as exc:  # noqa: BLE001 - clients only receive a generic 401
        raise HTTPException(status_code=401, detail="unauthorized") from exc


def require_admin(request: Request) -> str:
    header = request.headers.get("authorization", "")
    if not header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="unauthorized")
    return read_token(header.removeprefix("Bearer ").strip())


def client_ip(request: Request) -> str:
    settings = get_settings()
    if settings.trust_proxy:
        forwarded = request.headers.get("x-forwarded-for", "")
        if forwarded:
            return forwarded.split(",")[0].strip()[:80]
    return request.client.host if request.client else "unknown"


def allow(key: str, limit: int, window_seconds: int) -> bool:
    settings = get_settings()
    if settings.redis_url:
        try:
            import redis

            client = redis.Redis.from_url(settings.redis_url, socket_timeout=0.4)
            current = client.incr(key)
            if current == 1:
                client.expire(key, window_seconds)
            return int(current) <= limit
        except Exception:
            # A Redis outage falls back to the local limiter instead of failing open without a limit.
            pass
    now = time.time()
    hits = [stamp for stamp in _buckets[key] if now - stamp < window_seconds]
    if len(hits) >= limit:
        _buckets[key] = hits
        return False
    hits.append(now)
    _buckets[key] = hits
    return True
