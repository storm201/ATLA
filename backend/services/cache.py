"""Two-layer TTL cache: fast in-memory dict + durable SQLite store.

Keeps REST Countries and World Bank responses to satisfy the performance
requirements (homepage < 1s, country page < 2s) and to avoid duplicate
external API calls.
"""
from __future__ import annotations

import json
import sqlite3
import threading
import time
from typing import Any, Optional

_LOCK = threading.Lock()
_MEMORY: dict[str, tuple[float, Any]] = {}
_INITIALIZED_DBS: set[str] = set()

# Default TTL for cached upstream responses (24h).
DEFAULT_TTL = 60 * 60 * 24


def _connect(db_path: str) -> sqlite3.Connection:
    conn = sqlite3.connect(db_path, timeout=30)
    conn.row_factory = sqlite3.Row
    return conn


def init_cache(db_path: str) -> None:
    with _LOCK, _connect(db_path) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS http_cache (
                key        TEXT PRIMARY KEY,
                value      TEXT NOT NULL,
                expires_at REAL NOT NULL
            )
            """
        )
        conn.commit()
    _INITIALIZED_DBS.add(db_path)


def _ensure_schema(db_path: str) -> None:
    if db_path not in _INITIALIZED_DBS:
        init_cache(db_path)


def cache_get(db_path: str, key: str) -> Optional[Any]:
    now = time.time()
    # Memory layer first.
    hit = _MEMORY.get(key)
    if hit and hit[0] > now:
        return hit[1]

    _ensure_schema(db_path)
    with _LOCK, _connect(db_path) as conn:
        row = conn.execute(
            "SELECT value, expires_at FROM http_cache WHERE key = ?", (key,)
        ).fetchone()
        if row and row["expires_at"] > now:
            value = json.loads(row["value"])
            _MEMORY[key] = (row["expires_at"], value)
            return value
    return None


def cache_set(db_path: str, key: str, value: Any, ttl: int = DEFAULT_TTL) -> None:
    expires_at = time.time() + ttl
    _MEMORY[key] = (expires_at, value)
    _ensure_schema(db_path)
    with _LOCK, _connect(db_path) as conn:
        conn.execute(
            "INSERT OR REPLACE INTO http_cache (key, value, expires_at) VALUES (?, ?, ?)",
            (key, json.dumps(value), expires_at),
        )
        conn.commit()
