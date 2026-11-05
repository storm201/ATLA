"""REST Countries API client — cached + connection pooled.

Provides the full country list (lite) and per-country detail.
"""
from __future__ import annotations

from typing import Any, Dict, List, Optional

import os
import json
import requests

from .cache import cache_get, cache_set

BASE = "https://restcountries.com/v3.1"
DATA_FILE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data", "countries.json")

# Single pooled session reused across requests.
_SESSION = requests.Session()
_SESSION.headers.update({"User-Agent": "ATLA/1.0"})
_ADAPTER = requests.adapters.HTTPAdapter(pool_connections=20, pool_maxsize=20, max_retries=2)
_SESSION.mount("https://", _ADAPTER)

LIST_FIELDS = "name,cca2,cca3,ccn3,flags,capital,population,region,subregion,area"
DETAIL_FIELDS = (
    "name,cca2,cca3,flags,coatOfArms,capital,population,region,subregion,area,"
    "languages,currencies,maps,latlng,timezones,tld,borders,independent,unMember,car"
)

_TIMEOUT = 12


def _load_local_countries() -> List[Dict[str, Any]]:
    if os.path.exists(DATA_FILE):
        try:
            with open(DATA_FILE, "r", encoding="utf-8") as f:
                content = json.load(f)
                if isinstance(content, list):
                    return content
        except Exception:
            pass
    return []


def _get(url: str) -> Any:
    resp = _SESSION.get(url, timeout=_TIMEOUT)
    resp.raise_for_status()
    return resp.json()


def _shape_lite(c: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "code": c.get("cca3"),
        "code2": c.get("cca2"),
        "ccn3": c.get("ccn3"),
        "name": (c.get("name") or {}).get("common"),
        "officialName": (c.get("name") or {}).get("official"),
        "flag": (c.get("flags") or {}).get("svg") or (c.get("flags") or {}).get("png"),
        "flagAlt": (c.get("flags") or {}).get("alt"),
        "capital": (c.get("capital") or [None])[0],
        "population": c.get("population"),
        "area": c.get("area"),
        "region": c.get("region"),
        "subregion": c.get("subregion"),
        "latlng": c.get("latlng"),
    }


def _shape_detail(c: Dict[str, Any]) -> Dict[str, Any]:
    base = _shape_lite(c)
    languages = c.get("languages") or {}
    currencies = c.get("currencies") or {}
    base.update(
        {
            "languages": list(languages.values()),
            "currencies": [
                {"code": code, "name": v.get("name"), "symbol": v.get("symbol")}
                for code, v in currencies.items()
            ],
            "maps": (c.get("maps") or {}).get("googleMaps"),
            "openStreetMap": (c.get("maps") or {}).get("openStreetMaps"),
            "latlng": c.get("latlng"),
            "timezones": c.get("timezones"),
            "tld": c.get("tld"),
            "borders": c.get("borders") or [],
            "independent": c.get("independent"),
            "unMember": c.get("unMember"),
            "drivingSide": (c.get("car") or {}).get("side"),
            "coatOfArms": (c.get("coatOfArms") or {}).get("svg"),
        }
    )
    return base


def get_all_countries(db_path: str) -> List[Dict[str, Any]]:
    key = "rc:all:v3"  # v3 adds ccn3 for map-shape matching
    cached = cache_get(db_path, key)
    if cached is not None:
        return cached
    data = _load_local_countries()
    if not data:
        try:
            resp = _get(f"{BASE}/all?fields={LIST_FIELDS}")
            if isinstance(resp, list):
                data = resp
        except Exception:
            data = []
    shaped = [_shape_lite(c) for c in data if isinstance(c, dict) and c.get("cca3")]
    shaped.sort(key=lambda c: (c.get("name") or "").lower())
    if shaped:
        cache_set(db_path, key, shaped)
    return shaped


def get_country(db_path: str, code: str) -> Optional[Dict[str, Any]]:
    code = code.upper()
    key = f"rc:detail:{code}"
    cached = cache_get(db_path, key)
    if cached is not None:
        return cached
    local = _load_local_countries()
    data = next((c for c in local if c.get("cca3") == code or c.get("cca2") == code), None)
    if not data:
        try:
            resp = _get(f"{BASE}/alpha/{code}?fields={DETAIL_FIELDS}")
            if isinstance(resp, list) and resp:
                data = resp[0]
            elif isinstance(resp, dict) and resp.get("cca3"):
                data = resp
        except Exception:
            data = None

    if not data:
        return None
    shaped = _shape_detail(data)
    cache_set(db_path, key, shaped)
    return shaped
