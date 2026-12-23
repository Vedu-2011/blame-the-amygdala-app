#!/bin/bash
set -e
cd "$(dirname "$0")"
[ -d .venv ] || { python3.12 -m venv .venv; .venv/bin/pip install -q -r requirements.txt; }
.venv/bin/python scripts/counts.py
.venv/bin/python -W ignore scripts/model.py final
node eval/check_browser_model.mjs
.venv/bin/python checks/soft_spots.py > /dev/null
.venv/bin/python scripts/results.py
