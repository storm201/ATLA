"""World Bank API client — cached, pooled, null-safe.

World Bank frequently returns null for recent years. For every indicator we
request a recent date range and return the latest non-null observation as
{"value": <num>, "year": <int>}. If none exists we return {"value": None,
"year": None}.
"""
from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor
from typing import Any, Dict, List, Optional

import requests

from .cache import cache_get, cache_set

BASE = "https://api.worldbank.org/v2"

_SESSION = requests.Session()
_SESSION.headers.update({"User-Agent": "ATLA/1.0"})
_ADAPTER = requests.adapters.HTTPAdapter(pool_connections=20, pool_maxsize=20, max_retries=2)
_SESSION.mount("https://", _ADAPTER)

_TIMEOUT = 12
_DATE_RANGE = "2008:2025"  # recent years; latest non-null is picked from these

INDICATORS: Dict[str, str] = {
    "gdp": "NY.GDP.MKTP.CD",
    "gdpPerCapita": "NY.GDP.PCAP.CD",
    "gdpGrowth": "NY.GDP.MKTP.KD.ZG",
    "lifeExpectancy": "SP.DYN.LE00.IN",
    "populationGrowth": "SP.POP.GROW",
    "internetUsage": "IT.NET.USER.ZS",
    "literacyRate": "SE.ADT.LITR.ZS",
}

EMPTY = {"value": None, "year": None}


def _latest_non_null(rows: List[Dict[str, Any]]) -> Dict[str, Any]:
    # Rows are returned newest-first by the API, but we sort defensively.
    best: Optional[Dict[str, Any]] = None
    best_year = -1
    for row in rows or []:
        val = row.get("value")
        if val is None:
            continue
        try:
            year = int(row.get("date"))
        except (TypeError, ValueError):
            continue
        if year > best_year:
            best_year = year
            best = {"value": val, "year": year}
    return best or dict(EMPTY)


def _fetch_indicator(code: str, indicator: str) -> Dict[str, Any]:
    url = (
        f"{BASE}/country/{code}/indicator/{indicator}"
        f"?format=json&per_page=100&date={_DATE_RANGE}"
    )
    resp = _SESSION.get(url, timeout=_TIMEOUT)
    resp.raise_for_status()
    payload = resp.json()
    if not isinstance(payload, list) or len(payload) < 2 or payload[1] is None:
        return dict(EMPTY)
    return _latest_non_null(payload[1])


def get_indicators(db_path: str, code: str) -> Dict[str, Dict[str, Any]]:
    """Return all ATLA indicators for one country, latest-non-null each."""
    code = code.upper()
    key = f"wb:{code}"
    cached = cache_get(db_path, key)
    if cached is not None:
        return cached

    def fetch(item: tuple[str, str]) -> tuple[str, Dict[str, Any], bool]:
        name, indicator = item
        try:
            return name, _fetch_indicator(code, indicator), True
        except (requests.RequestException, ValueError):
            return name, dict(EMPTY), False

    # Fetch all indicators concurrently to keep the country page < 2s.
    result: Dict[str, Dict[str, Any]] = {}
    all_ok = True
    with ThreadPoolExecutor(max_workers=len(INDICATORS)) as ex:
        for name, data, ok in ex.map(fetch, list(INDICATORS.items())):
            result[name] = data
            if not ok:
                all_ok = False

    # H-8: Only cache when every indicator succeeded; avoids persisting
    # transient upstream failures as "Not Reported" for 24 hours.
    if all_ok:
        cache_set(db_path, key, result)
    return result


def get_single_indicator(db_path: str, code: str, metric: str) -> Dict[str, Any]:
    """Latest non-null value for one metric (used by rankings)."""
    data = get_indicators(db_path, code)
    return data.get(metric, dict(EMPTY))
