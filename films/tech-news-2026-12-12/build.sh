#!/bin/sh
# build.sh — one command: fonts → timeline/events → mix (score + foley + optional voice) → subtitles → picture → mux.
# Usage (from anywhere):  sh films/tech-news-2026-12-12/build.sh      [FPS=24 WORKERS=4]
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$(cd "$HERE/../.." && pwd)}; export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
FPS=${FPS:-24}; WORKERS=${WORKERS:-4}; SIZE=1080x1920; NAME=tech-news-2026-12-12
PY="$LIB/.venv/bin/python"
sh "$HERE/tools/fonts.sh"
cd "$LIB"
node -e "import('$HERE/timeline.js').then(m=>console.log(JSON.stringify({T:m.T,DUR:m.DUR})))" > "$HERE/timeline.json"
node core/render/events.mjs "$HERE" --size $SIZE
node core/render/readcheck.mjs "$HERE" --size $SIZE
"$PY" "$HERE/mix.py"
"$PY" core/render/srt.py "$HERE/cues.json" "$HERE/$NAME.srt"
node core/render/video.mjs "$HERE" --size $SIZE --fps $FPS --workers $WORKERS --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/$NAME.mp4" $FPS 0
node core/render/still.mjs "$HERE" 11 --size $SIZE --prefix poster_ --out "$HERE/out" && cp "$HERE/out/poster_11.jpg" "$HERE/poster.jpg"
echo "→ $HERE/$NAME.mp4"
