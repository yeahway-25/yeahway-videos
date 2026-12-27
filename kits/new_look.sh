#!/bin/bash
# bash kits/new_look.sh <look> <name> -> ~/faceless-shorts/<name>: a look other than Tall Tale, set up the Yeahway way
# looks: inside-out · stick-story · paper-atlas (flat 2D, fast) · deep-dive · night-file · frontier (3D)
# Changes to the skill's example: frame 0 is fully lit (no fade from black), whoosh cues are dropped, Yeahway tools added.
set -eu
K="$(cd "$(dirname "$0")" && pwd)"; S="$(ls -d /root/.claude/skills/synced/*/faceless-shorts | head -1)"
D="$HOME/faceless-shorts/$2"; bash "$S/scripts/new_video.sh" "$1" "$2" >/dev/null
sed -i 's/Math\.min(clamp(t \/ 0\.25), clamp/Math.min(1, clamp/' "$D/src/main.js"
grep -q 'Math.min(1, clamp' "$D/src/main.js" || { echo "fade not found in $1/src/main.js" >&2; exit 1; }
for f in voice_breath.py render.sh sheet.sh mid.sh thumb.py; do cp "$K/base/tools/$f" "$D/tools/"; done
[ "$1" = frontier ] || cp "$K/base/tools/mix.py" "$D/tools/"   # more music and sounds; frontier keeps its western score
sed -i "s|^cj = json.loads.*|&\ncj['cues'] = [c for c in cj['cues'] if c['type'] != 'whoosh']|" "$D/tools/mix.py"
grep -q "!= 'whoosh'" "$D/tools/mix.py" || { echo "cue line not found in mix.py" >&2; exit 1; }
sed -i "s/'28' : '18'/'28' : '23'/" "$D/tools/capture.mjs"   # smaller files
echo "$D"; echo "read $S/styles/$1/STYLE.md"
