S=$(ls -d /root/.claude/skills/synced/*/faceless-shorts); node tools/capture.mjs cues 2>/dev/null
node tools/capture.mjs check 2>/dev/null | python3 -I -c "
import re,sys,json
json.dump([dict(id=m[1],at=float(m[2]),end=float(m[3])) for l in sys.stdin if (m:=re.match(r'(S\w+)\s+([\d.]+) → +([\d.]+)',l))],open('data/shots.json','w'))"
$S/scripts/py tools/score.py && $S/scripts/py tools/mix.py .
