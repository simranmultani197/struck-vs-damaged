#!/usr/bin/env bash
# Rebuild final/poster.pdf and final/report.pdf. Needs Google Chrome and pandoc.
set -euo pipefail
cd "$(dirname "$0")"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
TMP="$(mktemp -d)"
# Poster: React app (loads React/Babel from CDN, needs internet), served over HTTP
( cd .. && python3 -m http.server 8799 >/dev/null 2>&1 ) & SRV=$!
trap 'kill $SRV' EXIT; sleep 1
"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=15000 \
  --run-all-compositor-stages-before-draw \
  --print-to-pdf="$PWD/poster.pdf" "http://localhost:8799/final/poster/index.html"
pandoc report.md -s --embed-resources --resource-path=. -c report.css -o "$TMP/report.html"
"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer \
  --print-to-pdf="$PWD/report.pdf" "file://$TMP/report.html"
