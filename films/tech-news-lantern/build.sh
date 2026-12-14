#!/bin/sh
# build.sh — one command: fonts → timeline/events → reading check → mix (score + foley + optional voice) → .srt → picture (30 fps) → mux.
# Usage (from anywhere):  sh films/tech-news-lantern/build.sh      [WORKERS=4  SKIPCHECK=1]
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$(cd "$HERE/../.." && pwd)}; export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
FPS=30; WORKERS=${WORKERS:-4}; SIZE=1080x1920; NAME=tech-news-lantern
PY="$LIB/.venv/bin/python"
sh "$HERE/tools/fonts.sh"
cd "$LIB"
node -e "import('$HERE/timeline.js').then(m=>console.log(JSON.stringify({T:m.T,DUR:m.DUR})))" > "$HERE/timeline.json"
node core/render/events.mjs "$HERE" --size $SIZE
[ -n "$SKIPCHECK" ] || node core/render/readcheck.mjs "$HERE" --size $SIZE --step 0.1
"$PY" "$HERE/mix.py"
"$PY" core/render/srt.py "$HERE/cues.json" "$HERE/$NAME.srt"
node core/render/video.mjs "$HERE" --size $SIZE --fps $FPS --workers $WORKERS --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/$NAME.mp4" $FPS 0
node core/render/still.mjs "$HERE" 14 --size $SIZE --prefix poster_ --out "$HERE/out" && cp "$HERE/out/poster_14.jpg" "$HERE/poster.jpg"
echo "→ $HERE/$NAME.mp4"
