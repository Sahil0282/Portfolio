#!/usr/bin/env bash
# Rebuilds the self-hosted font files in src/assets/fonts/ from the upstream
# Google Fonts sources (both families are SIL Open Font License 1.1).
#
# You only need this if you want to change weights, axes or character sets —
# the generated files are committed. Requires Python 3 with fonttools + brotli:
#
#   python3 -m venv .venv-fonts && .venv-fonts/bin/pip install fonttools brotli
#   PY=.venv-fonts/bin/python scripts/fonts/build-fonts.sh
#
# Outputs (web — static optical sizes are ~2.5x smaller than the full opsz axis)
#   src/assets/fonts/newsreader-text.woff2            wght 400–600, opsz 18
#   src/assets/fonts/newsreader-text-italic.woff2     wght 400,     opsz 18
#   src/assets/fonts/newsreader-display.woff2         wght 400,     opsz 60
#   src/assets/fonts/newsreader-display-italic.woff2  wght 400,     opsz 60
#   src/assets/fonts/jetbrains-mono.woff2             wght 400–600
#   src/assets/fonts/build/*.ttf               static instances used at BUILD
#                                              time only (hero headline glyphs,
#                                              Open Graph images, favicon) —
#                                              never shipped to the browser.
set -euo pipefail

PY="${PY:-python3}"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
OUT="$ROOT/src/assets/fonts"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$OUT/build"

GF="https://raw.githubusercontent.com/google/fonts/main/ofl"
curl -sSL -o "$TMP/nr.ttf"  "$GF/newsreader/Newsreader%5Bopsz,wght%5D.ttf"
curl -sSL -o "$TMP/nri.ttf" "$GF/newsreader/Newsreader-Italic%5Bopsz,wght%5D.ttf"
curl -sSL -o "$TMP/jb.ttf"  "$GF/jetbrainsmono/JetBrainsMono%5Bwght%5D.ttf"
curl -sSL -o "$OUT/OFL-Newsreader.txt"    "$GF/newsreader/OFL.txt"
curl -sSL -o "$OUT/OFL-JetBrainsMono.txt" "$GF/jetbrainsmono/OFL.txt"

# Basic Latin, the Latin-1 symbols and the accented letters the copy uses
# (résumé), typographic punctuation, ₹, a few arrows/math signs. The mono face
# also keeps box-drawing / block / geometric glyphs for terminal transcripts.
UNICODES="U+0020-007E,U+00A0-00BF,U+00C9,U+00D7,U+00E0-00E1,U+00E8-00E9,U+00ED,U+00F1,U+00F3,U+00F6,U+00FA,U+00FC,U+2010-2027,U+2030,U+2032-2033,U+2039-203A,U+20B9,U+2122,U+2190-2199,U+2212"
UNICODES_MONO="$UNICODES,U+21B3,U+2500-257F,U+2580-259F,U+25A0-25FF,U+2713-2716,U+2726,U+23F1"
FEATURES="kern,liga,calt,ccmp,locl,mark,mkmk,onum,lnum,tnum,pnum,case,zero"

limit() { # $1 in, $2 out, $3.. axis limits
  local in="$1" out="$2"; shift 2
  "$PY" -m fontTools.varLib.instancer "$in" "$@" -o "$out" -q
}
subset() { # $1 in, $2 out.woff2, $3 unicodes
  "$PY" -m fontTools.subset "$1" --unicodes="${3:-$UNICODES}" --layout-features="$FEATURES" \
    --flavor=woff2 --output-file="$2" --no-hinting --desubroutinize
}

# Web fonts: fixed optical sizes (text 18, display 60), trimmed weight axes.
limit "$TMP/nr.ttf"  "$TMP/nr-text.ttf"   wght=400:600 opsz=18
limit "$TMP/nri.ttf" "$TMP/nri-text.ttf"  wght=400     opsz=18
limit "$TMP/nr.ttf"  "$TMP/nr-disp.ttf"   wght=400     opsz=60
limit "$TMP/nri.ttf" "$TMP/nri-disp.ttf"  wght=400     opsz=60
limit "$TMP/jb.ttf"  "$TMP/jb-web.ttf"    wght=400:600
subset "$TMP/nr-text.ttf"  "$OUT/newsreader-text.woff2"
subset "$TMP/nri-text.ttf" "$OUT/newsreader-text-italic.woff2"
subset "$TMP/nr-disp.ttf"  "$OUT/newsreader-display.woff2"
subset "$TMP/nri-disp.ttf" "$OUT/newsreader-display-italic.woff2"
subset "$TMP/jb-web.ttf"   "$OUT/jetbrains-mono.woff2" "$UNICODES_MONO"

# Build-time static instances (display optical size) for glyph outlines.
limit "$TMP/nr.ttf"  "$OUT/build/newsreader-display.ttf"        wght=460 opsz=72
limit "$TMP/nri.ttf" "$OUT/build/newsreader-display-italic.ttf" wght=460 opsz=72
limit "$TMP/jb.ttf"  "$OUT/build/jetbrains-mono-500.ttf"        wght=500

ls -la "$OUT" "$OUT/build"
