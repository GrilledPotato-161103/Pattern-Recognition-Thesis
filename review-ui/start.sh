#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
HOST="${HOST:-0.0.0.0}"
PORT="${PORT:-8080}"
echo "Starting Collaborative PDF Review Workbench at http://${HOST}:${PORT}"
exec python3 -m uvicorn backend.app:app --app-dir "${SCRIPT_DIR}" --host "${HOST}" --port "${PORT}"
