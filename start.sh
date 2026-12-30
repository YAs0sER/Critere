#!/usr/bin/env sh
# macOS / Linux: install on first launch, then start Critère.
set -e
cd "$(dirname "$0")"
[ -x .venv/bin/python ] || python3 -m venv .venv
.venv/bin/python -m pip install --quiet --disable-pip-version-check -r requirements.txt
CRITERE_OPEN_BROWSER=1 exec .venv/bin/python app.py
