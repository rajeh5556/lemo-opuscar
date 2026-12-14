#!/bin/sh
# Fetches the OFL fonts this film uses into fonts/ (google/fonts pinned to one commit). Files already there are kept.
set -e
D=$(cd "$(dirname "$0")/.." && pwd)/fonts; mkdir -p "$D"
GF=https://raw.githubusercontent.com/google/fonts/86aced91de05cd4f96a06838124cca45be337b2b
get() {
  [ -s "$D/$1" ] && [ -z "$FORCE" ] && return 0
  curl -fsSL -g --retry 2 -o "$D/download.part" "$2" || { rm -f "$D/download.part"; echo "could not fetch $1" >&2; exit 1; }
  mv "$D/download.part" "$D/$1"; echo "fonts/$1"
}
get ReemKufi.ttf "$GF/ofl/reemkufi/ReemKufi[wght].ttf"
get Amiri-Regular.ttf "$GF/ofl/amiri/Amiri-Regular.ttf"
get Amiri-Bold.ttf "$GF/ofl/amiri/Amiri-Bold.ttf"
get OFL-reemkufi.txt "$GF/ofl/reemkufi/OFL.txt"
get OFL-amiri.txt "$GF/ofl/amiri/OFL.txt"
