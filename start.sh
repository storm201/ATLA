#!/usr/bin/env bash
# Convenience launcher for ATLA (backend + frontend dev server).
set -e

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "▶ Installing backend deps…"
pip install -q -r "$ROOT/backend/requirements.txt"

echo "▶ Starting Flask backend on :5001…"
( cd "$ROOT/backend" && python app.py ) &
BACK_PID=$!

cleanup() { kill "$BACK_PID" 2>/dev/null || true; }
trap cleanup EXIT

echo "▶ Installing frontend deps…"
( cd "$ROOT/frontend" && npm install )

echo "▶ Starting Vite dev server on :5173…"
( cd "$ROOT/frontend" && npm run dev )
