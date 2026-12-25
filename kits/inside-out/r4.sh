#!/bin/bash
# bash tools/r4.sh -> renders/final.mp4 for flat 2D looks: four parallel parts at 30 fps, about 70 s for 35 s of video
cd "$(dirname "$0")/.."; mkdir -p renders; D=$(python3 -c "import json;print(json.load(open('data/lines.json'))['duration'])"); rm -f renders/l.txt
for i in 0 1 2 3; do echo "file 'p$i.mp4'" >> renders/l.txt; a=$(python3 -c "print(round($D*$i/4*30)/30)"); b=$(python3 -c "print(round($D*($i+1)/4*30)/30)"); node tools/capture.mjs video renders/p$i.mp4 $a $b > renders/p$i.log 2>&1 & done; wait
ffmpeg -loglevel error -y -f concat -safe 0 -i renders/l.txt -i data/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart renders/final.mp4; echo DONE
