#!/bin/bash
# Une los cuadros de `clip.mjs` en dos videos sin sonido: `bash clip.sh <carpeta de los cuadros> <carpeta de los videos>`.
set -e
v=(-c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -movflags +faststart -an)
[ -d "$1/llega" ] && ffmpeg -y -loglevel error -framerate 24 -i "$1/llega/%04d.png" "${v[@]}" "$2/clip-vecina.mp4"
[ -d "$1/d-llegada" ] && ffmpeg -y -loglevel error -framerate 24 -i "$1/a-cumbre/%04d.png" -framerate 24 -i "$1/b-anden/%04d.png" -framerate 24 -i "$1/c-puente/%04d.png" -framerate 24 -i "$1/d-llegada/%04d.png" \
  -filter_complex "[0][1]xfade=duration=0.4:offset=2.8[a];[a][2]xfade=duration=0.4:offset=5.6[b];[b][3]xfade=duration=0.4:offset=8.4" "${v[@]}" "$2/clip-viaje.mp4"
