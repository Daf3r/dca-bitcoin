"""(691) El equipo de «Tú» (app/static/equipo.js), de los PNG de `equipo.mjs` y `retratos.mjs` a los webp de la app:

    [MUNDO=reino] node equipo.mjs > lista.json && [MUNDO=reino] node retratos.mjs lista.json <carpeta> && [MUNDO=reino] python3 equipo.py <carpeta> lista.json

`guia-mapa.webp`, los nueve cuadros de frente y los cuatro de la media vuelta; `guia-espalda.webp`, de espaldas y más grande, porque la cámara se acerca; y
`guia-mini.webp`, el retrato chiquito. Con el mapa de siempre, además, `guia-recuerdos.webp`: los 42 recuerdos, una región por renglón, y abajo las cuentas
y las dos vueltas del cordón. Dice dónde cae cada cosa sobre la de espaldas, en % de su ancho y de su alto: esos números van en equipo.js y en styles.css."""
import glob
import json
import os
import sys

from PIL import Image

DE, MUNDO = sys.argv[1], os.environ.get('MUNDO', '')
APP = os.environ.get('FOTOS_A', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../app/static', '' if MUNDO in ('', 'valle') else MUNDO))
AN, AL, SOBRA, CELDA = 600, 504, 14, 128


def abre(nombre):
    im = Image.open(os.path.join(DE, f'equipo-{nombre}.png')).convert('RGBA')
    return im.crop((0, round(im.height * SOBRA / (AL + SOBRA)), im.width, im.height))


def guarda(im, nombre, calidad=84):
    ruta = os.path.join(APP, f'{nombre}.webp')
    im.save(ruta, quality=calidad, alpha_quality=84, method=6)
    print(f'{nombre:16} {im.width} x {im.height}  {os.path.getsize(ruta) / 1024:.1f} KB')


tira = Image.new('RGBA', (AN * 13, AL))
for i, k in enumerate([*'012345678', 'v0', 'v1', 'v2', 'v3']):
    tira.paste(abre(k).resize((AN, AL), Image.LANCZOS), (i * AN, 0))
guarda(tira, 'guia-mapa', 76)
guarda(abre('v4'), 'guia-espalda', 86)
# De la cintura para arriba: en chiquito, lo que se reconoce es la cara con su sombrero.
de = abre('0')
x0, y0, x1, y1 = de.crop((de.width // 5, 0, de.width, de.height)).getbbox()
x0, x1 = x0 + de.width // 5, x1 + de.width // 5
al = y1 - y0
an = al * 96 / 108
cx = (x0 + x1) / 2
guarda(de.crop((round(cx - an / 2), y0, round(cx + an / 2), y1)).resize((96, 108), Image.LANCZOS), 'guia-mini', 88)

if os.path.exists(os.path.join(DE, 'equipo-r-faro.png')):
    lista = [q for q in json.load(open(sys.argv[2])) if '-r-' in q['nombre']]
    filas = [lista[i:i + 6] for i in range(0, len(lista), 6)]
    clase = lambda q: q['osos'][0]['prendas'][0][1].split('_')[0]
    cajas = {}
    for q in lista:
        b = abre(q['nombre'][7:]).getbbox()
        a = cajas.get(clase(q), b)
        cajas[clase(q)] = (min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3]))
    lado = max(max(b[2] - b[0], b[3] - b[1]) for b in cajas.values()) + 6
    W, H = abre('r-faro').size
    hoja = Image.new('RGBA', (CELDA * 6, CELDA * (len(filas) + 1)))
    for j, fila in enumerate(filas):
        for i, q in enumerate(fila):
            b = cajas[clase(q)]
            x, y = round((b[0] + b[2] - lado) / 2), round((b[1] + b[3] - lado) / 2)
            hoja.paste(abre(q['nombre'][7:]).crop((x, y, x + lado, y + lado)).resize((CELDA, CELDA), Image.LANCZOS), (i * CELDA, j * CELDA))
    print('recuerdo: ancho %.2f' % (lado / W * 100), {k: ('%.2f %.2f' % ((b[0] + b[2] - lado) / 2 / W * 100, (b[1] + b[3] - lado) / 2 / H * 100)) for k, b in cajas.items()})
    y, bolas = CELDA * len(filas), [os.path.basename(f)[14:-4] for f in glob.glob(os.path.join(DE, 'equipo-cuenta-*.png'))]
    orden = [*dict.fromkeys(q['osos'][0]['prendas'][0][1].split('_')[2] for q in lista), 'oro']
    assert sorted(orden) == sorted(bolas)
    gorda = max(max(b[2] - b[0], b[3] - b[1]) for b in (abre(f'cuenta-{k}').getbbox() for k in orden)) + 4
    for i, k in enumerate(orden):
        b = abre(f'cuenta-{k}').getbbox()
        x, z = round((b[0] + b[2] - gorda) / 2), round((b[1] + b[3] - gorda) / 2)
        hoja.paste(abre(f'cuenta-{k}').crop((x, z, x + gorda, z + gorda)).resize((64, 64), Image.LANCZOS), (i * 64, y))
    sitios = [abre(f'sitio-{i}').getbbox() for i in range(18)]
    print('cuenta: ancho %.2f' % (gorda / W * 100), orden, [[round((b[0] + b[2]) / 2 / W * 100, 1), round((b[1] + b[3]) / 2 / H * 100, 1)] for b in sitios])
    for v in (0, 1):
        b = abre(f'cordon-{v}').getbbox()
        b = (b[0] - 2, b[1] - 2, b[2] + 2, b[3] + 2)
        hoja.paste(abre(f'cordon-{v}').crop(b).resize((384, 32), Image.LANCZOS), (v * 384, y + 80))
        print(f'cordon {v}: izq %.2f arriba %.2f ancho %.2f alto %.2f' % (b[0] / W * 100, b[1] / H * 100, (b[2] - b[0]) / W * 100, (b[3] - b[1]) / H * 100))
    guarda(hoja, 'guia-recuerdos', 86)
