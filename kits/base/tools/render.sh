#!/bin/bash
# tools/render.sh out.mp4 -> full Short in two parallel halves (~10 min). Run with setsid nohup, then wait for DONE.
cd "$(dirname "$0")/.."; mkdir -p renders; export SOFTWARE_GL=1 QS="${QS:-&res=0.75&aa=0&shadow=2048}" FPS=24
rm -f renders/p1* renders/p2*
D=$(python3 -c "import json;print(json.load(open('data/lines.json'))['duration'])"); M=$(python3 -c "print(round($D/2*24)/24)")
node tools/capture.mjs video renders/p1.mp4 0 $M > renders/p1.log 2>&1 & node tools/capture.mjs video renders/p2.mp4 $M $D > renders/p2.log 2>&1 & wait
tail -2 renders/p1.log renders/p2.log; printf "file 'p1.mp4'\nfile 'p2.mp4'\n" > renders/l.txt
ffmpeg -loglevel error -y -f concat -safe 0 -i renders/l.txt -i data/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "renders/$1" && ffprobe -v error -show_entries stream=width,height,duration,nb_frames -of csv "renders/$1"; echo DONE
