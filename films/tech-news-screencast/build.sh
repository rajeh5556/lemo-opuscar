#!/bin/sh
# One command: «موجز» — أبرز الأخبار التقنية | 15 ديسمبر 2026 — Mascot Screencast, vertical 1080×1920, 30 fps.
#   sh films/tech-news-screencast/build.sh      (from the library root; LIB defaults to the folder two levels up)
# Steps: fonts → events → sound (score, «بِت»'s chiptune, foley, voice, mix) → picture → master (−14 LUFS) → .srt → reading check → poster.
# Needs: node (setup.sh deps), the sample instruments (sh tools/fetch.sh instruments vcsl; … vsco2ce), ffmpeg 7+ for mux.sh.
# WORKERS = parallel renderers (default 4). The page is DOM + SVG: one sample per frame; whips blur through the SVG filter.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$(cd "$HERE/../.." && pwd)}; export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
PY="$LIB/.venv/bin/python"; NAME=tech-news-screencast; FPS=30; WORKERS=${WORKERS:-4}; FRAME=48.6
cd "$LIB"; mkdir -p "$HERE/out"
sh "$HERE/tools/fonts.sh"
for l in vcsl vsco2ce; do [ -d "core/audio/instruments/$l" ] || sh tools/fetch.sh instruments $l; done
node core/render/events.mjs "$HERE" --size 1080x1920 --out "$HERE/out/events.json"
"$PY" -I "$HERE/audio/sound.py" "$HERE/out/events.json"
node core/render/video.mjs "$HERE" --size 1080x1920 --fps $FPS --workers $WORKERS --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/$NAME.mp4" $FPS 0
node "$HERE/tools/cues.mjs" "$HERE/out/cues.json"
python3 core/render/srt.py "$HERE/out/cues.json" "$HERE/$NAME.srt"
[ -n "$SKIPCHECK" ] || { node core/render/readcheck.mjs "$HERE" --size 1080x1920 --step 0.2 > "$HERE/out/readcheck.txt" && echo "readcheck ok" || { tail -20 "$HERE/out/readcheck.txt"; exit 1; }; }
ffmpeg -v error -y -ss $FRAME -i "$HERE/$NAME.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
echo "done: $HERE/$NAME.mp4"
