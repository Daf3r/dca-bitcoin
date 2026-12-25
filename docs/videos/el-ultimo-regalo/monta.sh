#!/bin/bash
# monta.sh v|h salida.mp4 : cuadros + brillo + textos + música. DESDE/DURA para un tramo de prueba.
q=$1; sal=$2; dir=c$q; D=${DESDE:-0}; L=${DURA:-60}
n=$(node -e "console.log(require('./txt/tiempos.json').length)")
in=(-framerate 24 -start_number 0 -i $dir/%05d.jpg)
fc="[0:v]scale=in_range=pc:out_range=pc,format=gbrp,split[a][b];[b]curves=all='0/0 0.62/0 0.86/0.5 1/1',scale=iw/4:-2,gblur=sigma=9,scale=iw*4:-2:flags=bicubic[g];[a][g]blend=all_mode=screen:all_opacity=0.42,eq=saturation=1.05:contrast=1.03,vignette=a=0.42:eval=init,format=gbrp[x0]"
for ((i=0;i<n;i++)); do
 read a z k < <(node -e "const t=require('./txt/tiempos.json')[$i];console.log(t[0],t[1],(t[1]-t[0]).toFixed(3))"); u=$([ $i = $((n-1)) ] && echo 1 || echo 0); d=$([ $u = 1 ] && echo 0.9 || echo 0.55)
 in+=(-loop 1 -framerate 24 -t $k -i txt/$q$i.png)
 fc+=";[$((i+1)):v]format=rgba,fade=in:st=0:d=$d:alpha=1$([ $u = 1 ] || echo ",fade=out:st=$(echo "$k-0.47"|bc):d=0.45:alpha=1"),setpts=PTS+$a/TB[t$i];[x$i][t$i]overlay=x=0:y='if(lt(t,$a+$d),16*pow(1-(t-$a)/$d,3),0)':eof_action=pass:format=gbrp[x$((i+1))]"
done
fc+=";[x$n]fade=out:st=59.25:d=0.7,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]"
ffmpeg -v error -y "${in[@]}" -i musica.wav -filter_complex "$fc" -map "[v]" -map $((n+1)):a -af "volume=2.6dB,alimiter=limit=0.84:attack=4:release=80:level=disabled,aresample=48000" -ss $D -t $L -c:v libx264 -preset ${PRE:-medium} -crf ${CRF:-17} -profile:v high -level 4.2 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 256k -movflags +faststart "$sal"
