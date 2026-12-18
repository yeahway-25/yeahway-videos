#!/bin/bash
# usage: tools/midsheet.sh <name> [res] -> review/<name>.jpg (one mid-frame per shot)
cd ~/faceless-shorts/globe
N=$1; RES=${2:-0.4}
T=$(grep -E "^F[0-9]+" /tmp/claude-0/check.log | awk '{s=$2; e=$4; if (s==0) print "0.02"; else printf "%.2f\n", (s+e)/2}' | paste -sd,)
rm -rf review/$N; SOFTWARE_GL=1 QS="&res=$RES&aa=0&shadow=1024" timeout 900 node tools/capture.mjs frames review/$N "$T" >/dev/null 2>&1
ls review/$N/*.jpg | sed 's/.*\/t//; s/\.jpg$//' | sort -n | awk -v n=$N '{print "file \x27" n "/t" $0 ".jpg\x27"}' > review/$N.txt
ffmpeg -loglevel error -y -f concat -safe 0 -i review/$N.txt -vf "scale=270:480,tile=8x4:padding=4" -frames:v 1 review/$N.jpg
echo review/$N.jpg
