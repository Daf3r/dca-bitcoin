"""(604) De los cuadros de `vivas.mjs` a las tiras del libro: `python3 vivas.py <carpeta>` (necesita Pillow).
Cada tira lleva sus cuadros uno al lado del otro, recortados igual que su lámina (laminas.py) y con su canto de papel, así que encaja encima. Al terminar
escribe las reglas de styles.css (.viva-…): dónde va cada tira sobre su lámina, en partes de ella."""
import glob
import json
import os
import sys

from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
APP = os.environ.get('FOTOS_A', os.path.join(AQUI, '../app/static'))
sys.path.insert(0, AQUI)
from laminas import CANTO, CORTES, papel, sin_sueltos  # noqa: E402

M, FUNDE = CANTO + 2, 4


def parte(im, corte):
    """La lámina entera, limpia y con su canto, y en qué punto de la toma empieza."""
    im = im.crop((0, corte[0], corte[4] if len(corte) > 4 else im.width, corte[1])) if corte else im
    im = sin_sueltos(im)
    x0, y0, x1, y1 = im.getbbox()
    if corte and corte[2] != -1:
        x0, x1 = 0, im.width
    return papel(im.crop((x0, y0, x1, y1))), (x0 - M, y0 - M + (corte[0] if corte else 0))


SUYAS = os.path.join(AQUI, f"vivas-{os.environ.get('MUNDO')}.json")
SUYAS = json.load(open(SUYAS)) if os.path.exists(SUYAS) else {}  # (656) lo que en ese mapa ondea en otro sitio, o no
for escena in json.load(open(os.path.join(AQUI, 'vivas.json'))):
    for n, op in {**escena['capas'], **SUYAS.get(escena['de'], {})}.items():
        if not op:
            continue
        nombre = f"{escena['de']}-{n}"
        cuadros = [Image.open(r).convert('RGBA') for r in sorted(glob.glob(os.path.join(sys.argv[1], f'viva-{nombre}-*.png')))]
        if not cuadros:
            continue
        piezas = [parte(c, CORTES[escena['de']][int(n)]) for c in cuadros]
        # La lámina que está puesta es el primer cuadro.
        quieta, (qx, qy) = piezas[0]
        if 'caja' in op:
            x0, y0, x1, y1 = op['caja']
        else:
            x0, y0 = (min(p[1][i] for p in piezas) for i in (0, 1))
            x1, y1 = (max(p[1][i] + p[0].size[i] for p in piezas) for i in (0, 1))
        hojas = []
        for im, (x, y) in piezas:
            h = Image.new('RGBA', (x1 - x0, y1 - y0))
            h.paste(im, (x - x0, y - y0))
            hojas.append(h)
        if 'caja' in op and 'ondea' not in op:
            # Los últimos se funden con los que irían antes del primero: el agua vuelve a empezar sin salto.
            largo = len(hojas) - FUNDE
            hojas = [Image.blend(hojas[k], hojas[k + largo], 1 - (k + 1) / (FUNDE + 1)) if k < FUNDE else hojas[k] for k in range(largo)]
        an = round((x1 - x0) * .78) if 'caja' in op else 224
        al = round(an * (y1 - y0) / (x1 - x0))
        tira = Image.new('RGBA', (an * len(hojas), al))
        for k, h in enumerate(hojas):
            tira.paste(h.resize((an, al), Image.LANCZOS), (an * k, 0))
        ruta = os.path.join(APP, f'viva-{nombre}.webp')
        tira.save(ruta, quality=42 if nombre == 'cumbre-3' else 60, method=6, alpha_quality=70)  # (768) la más grande: con el overol, un poco más comprimida
        w, h = quieta.size
        dice = [round(v * 100, 2) for v in ((x0 - qx) / w, (y0 - qy) / h, (x1 - x0) / w, (y1 - y0) / h)]
        if 'caja' in op:
            # En la lámina se abre un hueco, un pelo más chico que la tira, para que no asome la bandera quieta.
            a, b, c, d = dice[0] + .5, dice[1] + .9, dice[0] + dice[2] - .5, dice[1] + dice[3] - .9
            print(f'.lb[data-vive] .lamina-{nombre} {{ clip-path: polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, {a:.2f}% {b:.2f}%, {a:.2f}% {d:.2f}%, {c:.2f}% {d:.2f}%, {c:.2f}% {b:.2f}%, {a:.2f}% {b:.2f}%, 0 0); }}')
        print(f'.viva-{nombre} {{ --n: {len(hojas)}; left: {dice[0]}%; top: {dice[1]}%; width: {dice[2]}%; height: {dice[3]}%; }} .viva-{nombre} > i {{ background-image: url("viva-{nombre}.webp"); }}'
              + f' /* {os.path.getsize(ruta) // 1024} KB, {len(hojas)} cuadros */')
