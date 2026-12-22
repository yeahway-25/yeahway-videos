#!/bin/bash
# bash kits/new_short.sh <name> <set.js> [more sets] -> ~/faceless-shorts/<name> = Tall Tale example + Yeahway engine, tools and the chosen sets
set -eu
K="$(cd "$(dirname "$0")" && pwd)"; S="$(ls -d /root/.claude/skills/synced/*/faceless-shorts | head -1)"; N="$1"; shift
D="$HOME/faceless-shorts/$N"; bash "$S/scripts/new_video.sh" tall-tale "$N" >/dev/null
cp -r "$K/base/." "$D/"; for s in "$@"; do cp "$K/sets/$s" "$D/src/"; done; echo "$D"
