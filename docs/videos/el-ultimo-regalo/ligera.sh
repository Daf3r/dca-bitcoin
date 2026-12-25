#!/bin/bash
# ligera.sh entrada salida ancho : para mandar por WhatsApp, por debajo de 16 MB.
x="-c:v libx264 -preset slow -b:v 1850k -maxrate 3200k -bufsize 5000k -profile:v high -pix_fmt yuv420p"
ffmpeg -v error -y -i $1 -vf scale=$3:-2:flags=lanczos $x -pass 1 -passlogfile pl-$3 -an -f null - && ffmpeg -v error -y -i $1 -vf scale=$3:-2:flags=lanczos $x -pass 2 -passlogfile pl-$3 -c:a aac -b:a 128k -movflags +faststart $2
