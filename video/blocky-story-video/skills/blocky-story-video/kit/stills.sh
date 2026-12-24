#!/bin/bash
# Contact sheet: bash stills.sh 1,5.5,12  ->  sheet1.png (18 frames per sheet)
rm -rf st sheet*.png; node render.js stills 432 st "$1"; ffmpeg -v error -y -pattern_type glob -i 'st/*.jpg' -vf "scale=300:-1,tile=9x2" sheet%d.png; ls sheet*.png
