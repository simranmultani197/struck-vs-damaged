#!/usr/bin/env bash
# Rebuild final/poster.pdf and final/report.pdf. Needs Google Chrome and pandoc.
set -euo pipefail
cd "$(dirname "$0")"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
TMP="$(mktemp -d)"
"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer --allow-file-access-from-files \
  --print-to-pdf="$PWD/poster.pdf" "file://$PWD/poster.html"
pandoc report.md -s --embed-resources --resource-path=. -c report.css -o "$TMP/report.html"
"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer \
  --print-to-pdf="$PWD/report.pdf" "file://$TMP/report.html"
