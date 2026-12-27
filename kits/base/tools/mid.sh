# sheet with one frame per shot at fraction $2 -> review/$1.jpg
node tools/capture.mjs check 2>/dev/null | python3 -I -c "
import re,sys,json
json.dump([dict(id=m[1],at=float(m[2]),end=float(m[3])) for l in sys.stdin if (m:=re.match(r'(S\w+)\s+([\d.]+) → +([\d.]+)',l))],open('data/shots.json','w'))"
T=$(python3 -c "
import json;print(','.join('%.2f'%(s['at']+(s['end']-s['at'])*$2) for s in json.load(open('data/shots.json'))))")
bash tools/sheet.sh $1 "$T" 
