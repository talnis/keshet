#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

npm run build

rm -rf offline/site
mkdir -p offline/site
cp -R out/. offline/site/

chmod +x "offline/הפעלה-מק.command"

STAMP="$(date -u +%Y%m%d)"
ZIP_NAME="keshet-offline-${STAMP}.zip"
OUT_ZIP="${1:-/tmp/${ZIP_NAME}}"

rm -f "$OUT_ZIP"
(
  cd offline
  zip -r "$OUT_ZIP" \
    "README-עמותה.md" \
    "הפעלה-מק.command" \
    "הפעלה-חלונות.bat" \
    site \
    -x "*.DS_Store"
)

echo "packed $OUT_ZIP ($(du -h "$OUT_ZIP" | awk '{print $1}'))"
