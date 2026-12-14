#!/bin/bash
set -e
cd "$(dirname "$0")/site"
PORT=3000
echo "מפעיל את טופס ויתור הסודיות על http://localhost:$PORT"
echo "לסגירה: Ctrl+C בחלון הזה"
if command -v python3 >/dev/null 2>&1; then
  (sleep 1; open "http://localhost:$PORT" >/dev/null 2>&1 || true) &
  python3 -m http.server "$PORT"
elif command -v python >/dev/null 2>&1; then
  (sleep 1; open "http://localhost:$PORT" >/dev/null 2>&1 || true) &
  python -m http.server "$PORT"
elif command -v npx >/dev/null 2>&1; then
  (sleep 1; open "http://localhost:$PORT" >/dev/null 2>&1 || true) &
  npx --yes serve -l "$PORT"
else
  osascript -e 'display dialog "חסר Python או Node.js.\nהתקינו Python מ־python.org או Node מ־nodejs.org" buttons {"OK"} default button 1'
  exit 1
fi
