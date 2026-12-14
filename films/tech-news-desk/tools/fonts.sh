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
get Inter.ttf "$GF/ofl/inter/Inter[opsz,wght].ttf"
get JetBrainsMono-var.ttf "https://raw.githubusercontent.com/JetBrains/JetBrainsMono/19371302b95d218af43299bce79ddbddd0bc364d/fonts/variable/JetBrainsMono[wght].ttf"
get PlexArabic-Regular.ttf "$GF/ofl/ibmplexsansarabic/IBMPlexSansArabic-Regular.ttf"
get PlexArabic-Medium.ttf "$GF/ofl/ibmplexsansarabic/IBMPlexSansArabic-Medium.ttf"
get PlexArabic-SemiBold.ttf "$GF/ofl/ibmplexsansarabic/IBMPlexSansArabic-SemiBold.ttf"
get PlexArabic-Bold.ttf "$GF/ofl/ibmplexsansarabic/IBMPlexSansArabic-Bold.ttf"
get OFL-ibmplexsansarabic.txt "$GF/ofl/ibmplexsansarabic/OFL.txt"
get OFL-inter.txt "$GF/ofl/inter/OFL.txt"
