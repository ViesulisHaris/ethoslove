#!/usr/bin/env bash
# Renders every picture the three group gifts are made of. A picture that is already there is skipped,
# so a stopped run picks up where it was.
#
#   scripts/art/group/render_all.sh <outRoot> [preview] [jar|cake|book]
#
# <outRoot>/wish-jar, /candle-each and /signed-book are then packed one by one:
#   node scripts/art/valentine/pack_frames.mjs <outRoot>/wish-jar wish-jar
set -u
ROOT="$1"; MODE="${2:-full}"; ONLY="${3:-all}"
BLENDER="${BLENDER:-/c/Program Files/Blender Foundation/Blender 4.0/blender.exe}"
HERE="$(cd "$(dirname "$0")" && pwd)"
EXTRA=(); [ "$MODE" = "preview" ] && EXTRA=(--preview)
shoot() {  # shoot <slug> <name> <args…>
  local slug="$1" name="$2"; shift 2
  mkdir -p "$ROOT/$slug"
  [ -f "$ROOT/$slug/$name.png" ] && [ -f "$ROOT/$slug/$name.json" ] && return 0
  local out; out="$(cd "$ROOT/$slug" && pwd -W 2>/dev/null || pwd)"
  "$BLENDER" --background --factory-startup --python "$HERE/group_art.py" -- --out "$out" --name "$name" "${EXTRA[@]}" "$@" 2>&1 | grep -E "^Saved|Traceback|Error" | tail -2
}
p2() { printf "%02d" "$1"; }
if [ "$ONLY" = "all" ] || [ "$ONLY" = "book" ]; then
  shoot signed-book book-open --scene book --view open
  shoot signed-book book-read --scene book --view read
  shoot signed-book book-read-print --scene book --view read --print 1
  # the leaf turning, a picture every five degrees while it is in the frame (it has left it by about 110), then a few as
  # its shadow goes: plain, and with a print on the page under it (u); while its face is seen (to 70 degrees), with a
  # print on the leaf itself (l) and on both (ul)
  for d in $(seq 5 5 110) 120 130 145 160; do
    n="$(printf "%03d" "$d")"
    shoot signed-book "book-turn-$n" --scene book --view read --turndeg "$d"
    shoot signed-book "book-turn-$n-u" --scene book --view read --turndeg "$d" --print 1
    if [ "$d" -le 70 ]; then
      shoot signed-book "book-turn-$n-l" --scene book --view read --turndeg "$d" --leafprint 1
      shoot signed-book "book-turn-$n-ul" --scene book --view read --turndeg "$d" --print 1 --leafprint 1
    fi
  done
  # leaning in: seventeen pictures between the wide shot and the reading view
  for k in $(seq 1 17); do shoot signed-book "book-lean-$(p2 "$k")" --scene book --lean "$k" --leanof 18; done
fi
if [ "$ONLY" = "all" ] || [ "$ONLY" = "jar" ]; then
  shoot wish-jar roll --scene jar --sprite roll
  for u in $(seq 0 15); do shoot wish-jar "unroll-$(p2 $u)" --scene jar --sprite unroll --u $u; done
  for s in $(seq 0 24); do
    shoot wish-jar "jar-s$(p2 $s)" --scene jar --settled $s
    shoot wish-jar "jar-u$(p2 $s)" --scene jar --settled $s --standing 1
  done
fi
if [ "$ONLY" = "all" ] || [ "$ONLY" = "cake" ]; then
  shoot candle-each flame --scene cake --sprite flame
  shoot candle-each card --scene cake --sprite card
  for n in $(seq 3 25); do
    shoot candle-each "cake-$(p2 $n)-off" --scene cake --n $n --candles off
    shoot candle-each "cake-$(p2 $n)-on" --scene cake --n $n --candles on
  done
fi
echo "render_all done ($MODE, $ONLY)"
