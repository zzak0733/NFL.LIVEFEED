#!/bin/bash
# Full 1080x1920 30fps render in 4 parallel parts: bash render_all.sh <seconds> <out.mp4>
set -e
F=$(python3 -c "import sys;print(int(float(sys.argv[1])*30))" "$1")
for i in 0 1 2 3; do node render.js video 1080 p$i.mp4 $((F*i/4)) $((F*(i+1)/4)) 30 > p$i.log 2>&1 & done; wait
printf "file p%d.mp4\n" 0 1 2 3 > parts.txt
ffmpeg -v error -y -f concat -i parts.txt -i mix.wav -c:v libx264 -preset medium -crf 20 -maxrate 9M -bufsize 18M -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$2"
grep -h -E "ERR|C " p?.log || true
ffprobe -v error -show_entries format=duration:stream=width,height,nb_frames -of compact "$2"
