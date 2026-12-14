#!/bin/sh
# One command: أبرز الأخبار التقنية | 12 ديسمبر 2026 — Tabletop App Flythrough, vertical 1080×1920, 30 fps.
#   sh films/tech-news-desk/build.sh           (from the library root; LIB defaults to the folder two levels up)
# Steps: fonts → voice clock (ElevenLabs files in voice/) → events, camera speed → score, foley, mix → picture → master → .srt → reading check → poster.
# Needs: node + three (setup.sh deps), the sample instruments (sh tools/fetch.sh instruments vcsl; … vsco2ce), ffmpeg 7+ for mux.sh.
# N = sub-frames per output frame (anti-aliasing and motion blur; default 4), WORKERS = parallel renderers (default 4).
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$(cd "$HERE/../.." && pwd)}; export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
PY="$LIB/.venv/bin/python"; NAME=tech-news-desk; FPS=30; N=${N:-4}; WORKERS=${WORKERS:-4}; FRAME=51.5
cd "$LIB"; mkdir -p "$HERE/out"
sh "$HERE/tools/fonts.sh"
for l in vcsl vsco2ce; do [ -d "core/audio/instruments/$l" ] || sh tools/fetch.sh instruments $l; done
python3 "$HERE/audio/vo_timeline.py"
DUR=$(python3 -c "import json;print(json.load(open('$HERE/vo/timeline.json'))['dur'])"); export DUR
node core/render/events.mjs "$HERE" --out "$HERE/out/events.json"
node "$HERE/tools/camspeed.mjs" "$HERE/out/camspeed.json"
"$PY" -I "$HERE/audio/compose.py"
"$PY" -I "$HERE/audio/foley.py" "$HERE/out/events.json" "$HERE/out/camspeed.json" "$HERE/music/harmony.json" "$HERE/out/sfx.wav"
"$PY" -I "$HERE/audio/mix.py" "$HERE/music/score.wav" "$HERE/out/sfx.wav" "$HERE/out/mix.wav" -4
node core/render/video.mjs "$HERE" --size 1080x1920 --fps $FPS --workers $WORKERS --q "n=$N" --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/$NAME.mp4" $FPS 0
python3 -c "import json;json.dump(json.load(open('$HERE/vo/timeline.json'))['cues'],open('$HERE/out/cues.json','w'),ensure_ascii=False)"
python3 core/render/srt.py "$HERE/out/cues.json" "$HERE/$NAME.srt"
[ -n "$SKIPCHECK" ] || { node core/render/readcheck.mjs "$HERE" --size 1080x1920 --step 0.2 --q "n=1" > "$HERE/out/readcheck.txt" && echo "readcheck ok" || { tail -20 "$HERE/out/readcheck.txt"; exit 1; }; }
ffmpeg -v error -y -ss $FRAME -i "$HERE/$NAME.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
echo "done: $HERE/$NAME.mp4"
