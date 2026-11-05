#!/usr/bin/env bash
# Production launcher for ATLA Backend
set -e

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT/backend"

echo "▶ Starting production WSGI server (Waitress) on :5001..."
export FLASK_ENV=production
export CORS_ORIGIN="http://localhost:5173,https://atla.yourdomain.com"
waitress-serve --port=5001 --host=0.0.0.0 app:app
