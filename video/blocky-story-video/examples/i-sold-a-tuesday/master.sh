python3 mix.py; mv mix.wav mix0.wav
G=$(ffmpeg -hide_banner -nostats -i mix0.wav -af ebur128 -f null - 2>&1 | grep " I:" | tail -1 | awk '{print -14.1-$2}'); ffmpeg -v error -y -i mix0.wav -af "volume=${G}dB,alimiter=limit=0.8:level=false" mix.wav
ffmpeg -hide_banner -nostats -i mix.wav -af ebur128=peak=true -f null - 2>&1 | grep -E " I:|LRA:|Peak:" | tail -3
