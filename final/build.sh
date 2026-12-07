#!/usr/bin/env bash
# Rebuild the final deliverables (macOS):
#   poster.pdf                    vector PDF, 36 x 24 in (from poster/index.html)
#   poster_print_cmyk_300dpi.pdf  print copy: 300 DPI raster, CMYK (Generic CMYK profile)
#   report.pdf                    summary write-up (from report.md)
# Needs Google Chrome, pandoc and internet access (the poster loads React/Babel from a CDN).
set -euo pipefail
cd "$(dirname "$0")"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
TMP="$(mktemp -d)"
URL="http://localhost:8799/final/poster/index.html?print"   # ?print hides the editor controls

python3 -m http.server 8799 --directory .. >/dev/null 2>&1 & SRV=$!
trap 'kill $SRV 2>/dev/null || true' EXIT; sleep 1

# 1. Vector PDF (page size comes from @page: 914 x 609 mm)
"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=15000 \
  --run-all-compositor-stages-before-draw --print-to-pdf="$PWD/poster.pdf" "$URL"

# 2. 300 DPI CMYK print copy: rasterize the vector PDF with Quartz (36 x 24 in = 10795 x 7192 px),
#    then convert to CMYK with the macOS Generic CMYK profile
sleep 2   # let Chrome finish writing poster.pdf
for try in 1 2 3; do
  sips -s format png -z 7192 10795 "$PWD/poster.pdf" --out "$TMP/poster.png" >/dev/null 2>&1 && break
  echo "rasterize attempt $try failed, retrying" >&2; sleep 2
done
test -s "$TMP/poster.png"
# drop the alpha channel (CMYK conversion fails on RGBA) via a max-quality JPEG
sips -s format jpeg -s formatOptions 100 "$TMP/poster.png" --out "$TMP/poster.jpg" >/dev/null
sips -m "/System/Library/ColorSync/Profiles/Generic CMYK Profile.icc" -s format tiff -s formatOptions lzw \
  -s dpiWidth 300 -s dpiHeight 300 "$TMP/poster.jpg" --out "$TMP/poster_cmyk.tiff" >/dev/null
test -s "$TMP/poster_cmyk.tiff"
sips -s format pdf "$TMP/poster_cmyk.tiff" --out "$PWD/poster_print_cmyk_300dpi.pdf" >/dev/null

# 3. Poster preview image used in the write-up and README
sips -s format jpeg -s formatOptions 85 -Z 2400 "$PWD/poster.pdf" --out "$PWD/poster_preview.jpg" >/dev/null

# 4. Summary write-up
pandoc report.md -s --embed-resources --resource-path=. -c report.css -o "$TMP/report.html"
"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer \
  --print-to-pdf="$PWD/report.pdf" "file://$TMP/report.html"
