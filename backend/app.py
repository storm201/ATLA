"""ATLA Flask API.

Endpoints:
    GET    /api/countries
    GET    /api/countries/<code>
    GET    /api/countries/<code>/dashboard   (primary, single request per country page)
    GET    /api/rankings/<metric>
    GET    /api/compare?a=<code>&b=<code>
    GET    /api/health
"""
from __future__ import annotations

import os
import re
import threading
from concurrent.futures import ThreadPoolExecutor
from typing import Any, Dict, List

from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address

import db
from services import rest_countries as rc
from services import world_bank as wb
from services.cache import cache_get, cache_set, init_cache

DB_PATH = db.DB_PATH

# H-2: Country code validation (ISO 3166-1 alpha-2 or alpha-3).
VALID_CODE = re.compile(r"^[A-Z]{2,3}$")

# Metrics rankings supports. Population/area come from REST Countries,
# the rest from World Bank.
RANKING_METRICS = {
    "population": {"source": "rc", "field": "population", "order": "desc"},
    "area": {"source": "rc", "field": "area", "order": "desc"},
    "gdp": {"source": "wb", "field": "gdp", "order": "desc"},
    "gdpPerCapita": {"source": "wb", "field": "gdpPerCapita", "order": "desc"},
    "lifeExpectancy": {"source": "wb", "field": "lifeExpectancy", "order": "desc"},
    "internetUsage": {"source": "wb", "field": "internetUsage", "order": "desc"},
    "literacyRate": {"source": "wb", "field": "literacyRate", "order": "desc"},
}


_WARM_LOCK = threading.Lock()
_WARMED = {"done": False, "running": False}


def _warm_cache() -> None:
    """Pre-fetch REST Countries list + World Bank indicators for every country.

    Runs once in the background at startup so rankings/compare are fast and no
    user ever pays the cold-fetch cost. Cached durably in SQLite (24h TTL).
    """
    with _WARM_LOCK:
        if _WARMED["running"] or _WARMED["done"]:
            return
        _WARMED["running"] = True
    try:
        countries = rc.get_all_countries(DB_PATH)

        def warm(c: Dict[str, Any]) -> None:
            try:
                wb.get_indicators(DB_PATH, c["code"])
            except Exception:  # noqa: BLE001 - best-effort warm-up
                pass

        with ThreadPoolExecutor(max_workers=24) as ex:
            list(ex.map(warm, countries))

        # Pre-build ranking tables so the first /rankings call is instant.
        for metric in RANKING_METRICS:
            try:
                _build_rankings(metric)
            except Exception:  # noqa: BLE001
                pass
        _WARMED["done"] = True
    finally:
        _WARMED["running"] = False


def create_app() -> Flask:
    app = Flask(__name__)

    # C-1: Restrict CORS to known origins (no wildcard).
    _origins = ["http://localhost:5173"]
    _extra = os.getenv("CORS_ORIGIN")
    if _extra:
        _origins.extend(o.strip() for o in _extra.split(",") if o.strip())
    CORS(app, origins=_origins)

    init_cache(DB_PATH)

    # C-5: Rate limiting — generous default, tighter on writes.
    Limiter(get_remote_address, app=app, default_limits=["120/minute"])

    # Kick off background cache warm-up (non-blocking).
    threading.Thread(target=_warm_cache, daemon=True).start()

    # ---------- Countries ----------
    @app.get("/api/countries")
    def countries():
        return jsonify(rc.get_all_countries(DB_PATH))

    @app.get("/api/countries/<code>")
    def country(code: str):
        code = code.strip().upper()
        if not VALID_CODE.match(code):
            return jsonify({"error": "Invalid country code"}), 400
        data = rc.get_country(DB_PATH, code)
        if not data:
            return jsonify({"error": "Country not found"}), 404
        return jsonify(data)

    @app.get("/api/countries/<code>/dashboard")
    def dashboard(code: str):
        code = code.strip().upper()
        if not VALID_CODE.match(code):
            return jsonify({"error": "Invalid country code"}), 400
        return _dashboard_response(code)

    # ---------- Rankings ----------
    @app.get("/api/rankings/<metric>")
    def rankings(metric: str):
        if metric not in RANKING_METRICS:
            return jsonify({"error": "Unsupported metric"}), 400
        return jsonify(_build_rankings(metric))

    # ---------- Compare ----------
    @app.get("/api/compare")
    def compare():
        a = request.args.get("a", "").strip().upper()
        b = request.args.get("b", "").strip().upper()
        if not a or not b:
            return jsonify({"error": "Provide ?a=<code>&b=<code>"}), 400
        if not VALID_CODE.match(a) or not VALID_CODE.match(b):
            return jsonify({"error": "Invalid country code"}), 400
        with ThreadPoolExecutor(max_workers=2) as ex:
            fa = ex.submit(_build_dashboard, a)
            fb = ex.submit(_build_dashboard, b)
            da, db_ = fa.result(), fb.result()
        if da is None or db_ is None:
            return jsonify({"error": "Country not found"}), 404
        return jsonify({"a": da, "b": db_})

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok", "cacheWarm": _WARMED["done"]})

    # H-4: Security headers on every response.
    @app.after_request
    def security_headers(response):
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = (
            "camera=(), microphone=(), geolocation=()"
        )
        if os.getenv("FLASK_ENV") == "production":
            response.headers["Strict-Transport-Security"] = (
                "max-age=31536000; includeSubDomains"
            )
        return response

    return app


# ---------- Builders ----------
def _build_dashboard(code: str) -> Dict[str, Any] | None:
    country = rc.get_country(DB_PATH, code)
    if not country:
        return None
    ind = wb.get_indicators(DB_PATH, country["code"])

    economy = {
        "gdp": ind["gdp"],
        "gdpPerCapita": ind["gdpPerCapita"],
        "gdpGrowth": ind["gdpGrowth"],
        "currencies": country.get("currencies", []),
    }
    society = {
        "population": {"value": country.get("population"), "year": None},
        "populationGrowth": ind["populationGrowth"],
        "lifeExpectancy": ind["lifeExpectancy"],
        "literacyRate": ind["literacyRate"],
        "languages": country.get("languages", []),
        "area": {"value": country.get("area"), "year": None},
    }
    technology = {
        "internetUsage": ind["internetUsage"],
    }
    return {
        "country": country,
        "economy": economy,
        "society": society,
        "technology": technology,
    }


def _dashboard_response(code: str):
    data = _build_dashboard(code)
    if data is None:
        return jsonify({"error": "Country not found"}), 404
    return jsonify(data)


def _build_rankings(metric: str) -> List[Dict[str, Any]]:
    cache_key = f"rank:{metric}"
    cached = cache_get(DB_PATH, cache_key)
    if cached is not None:
        return cached

    conf = RANKING_METRICS[metric]
    countries = rc.get_all_countries(DB_PATH)

    rows: List[Dict[str, Any]] = []
    if conf["source"] == "rc":
        for c in countries:
            val = c.get(conf["field"])
            if val:
                rows.append(_rank_row(c, val, None))
    else:
        # World Bank metric: fetch concurrently across countries.
        def fetch(c: Dict[str, Any]):
            data = wb.get_single_indicator(DB_PATH, c["code"], conf["field"])
            return c, data

        with ThreadPoolExecutor(max_workers=16) as ex:
            for c, data in ex.map(fetch, countries):
                if data.get("value") is not None:
                    rows.append(_rank_row(c, data["value"], data["year"]))

    reverse = conf["order"] == "desc"
    rows.sort(key=lambda r: r["value"], reverse=reverse)
    for i, r in enumerate(rows):
        r["rank"] = i + 1

    cache_set(DB_PATH, cache_key, rows)
    return rows


def _rank_row(c: Dict[str, Any], value: Any, year: Any) -> Dict[str, Any]:
    return {
        "code": c["code"],
        "name": c["name"],
        "flag": c["flag"],
        "region": c.get("region"),
        "value": value,
        "year": year,
    }


app = create_app()

if __name__ == "__main__":
    _port = int(os.getenv("PORT", "5001"))
    # C-4: In production use a WSGI server instead of Flask dev server:
    #   gunicorn -w 4 -b 0.0.0.0:$PORT app:app          (Linux)
    #   waitress-serve --port=$PORT --host=0.0.0.0 app:app (any OS)
    # Dev mode below binds to localhost only.
    app.run(host="127.0.0.1", port=_port, debug=False, use_reloader=False, threaded=True)
