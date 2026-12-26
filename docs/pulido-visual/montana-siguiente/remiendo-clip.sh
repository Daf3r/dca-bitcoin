# remiendo-clip.sh <vestido> <tomas.json> <carpeta> <procesos>: tramos seguidos, con 14 cuadros de arranque (w…) para que el giro y el agua lleguen andando
cd "$(dirname "$0")"; mkdir -p $3
python3 - "$2" "$4" <<'P'
import json,sys
L=json.load(open(sys.argv[1])); n=int(sys.argv[2]); k=-(-len(L)//n)
for i in range(n):
    a=i*k; w=[{**q,'nombre':'w'+q['nombre']} for q in L[max(0,a-14):a]]
    json.dump(w+L[a:a+k],open(f'{sys.argv[1]}.{i}','w'))
P
for i in $(seq 0 $(($4-1))); do node bocetos.mjs postales $1 $2.$i $3 > $3/log$i.txt 2>&1 & done; wait; echo LISTO > $3/listo.txt
