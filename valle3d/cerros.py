"""De los PNG de `cerros.mjs` y `retratos.mjs cumbre.json` a los webp de Historia (488): `python3 cerros.py <carpeta>` (necesita Pillow).

Imprime lo que el CSS necesita de cada cerro: su proporción y dónde tiene la base (la línea del prado) dentro de la foto."""
import os
import sys

from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
APP = os.environ.get('FOTOS_A', os.path.join(AQUI, '../app/static'))
# Alto del cerro y lo que la foto deja arriba y abajo, en metros (cerros.mjs), y el ancho final en puntos.
FORMAS = {'loma-a': (7.5, 5.5, 460), 'loma-b': (8.5, 5.5, 460), 'cerro-a': (22, 1.5, 520), 'cerro-b': (21, 1.5, 520), 'pico-a': (38, 1.5, 640), 'pico-b': (38, 1.5, 640)}
LUZ = {'dia': 1, 'tarde': 1.12, 'noche': 1.3}


def aclara(foto, k):
    if k == 1:
        return foto
    r, g, b, a = foto.split()
    return Image.merge('RGBA', [c.point(lambda v: min(255, round(v * k))) for c in (r, g, b)] + [a])


for f, (alto, arriba, an) in FORMAS.items():
    for h, k in LUZ.items():
        ruta = os.path.join(sys.argv[1], f'foto-cerro-{f}-{h}.png')
        if not os.path.exists(ruta):
            continue
        foto = aclara(Image.open(ruta), k)
        w, al = foto.size
        foto = foto.resize((an, round(an * al / w)), Image.LANCZOS)
        foto.save(os.path.join(APP, f'foto-cerro-{f}-{h}.webp'), quality=80, alpha_quality=88, method=6)
        total = alto + arriba + 6.5
        if h == 'dia':
            print(f'{f}: alto de la foto {total / alto:.4f} del cerro, base a {6.5 / alto:.4f}, proporción {an / foto.height:.4f}')
for h, k in LUZ.items():
    ruta = os.path.join(sys.argv[1], f'foto-llano-{h}.png')
    if os.path.exists(ruta):
        foto = aclara(Image.open(ruta), k)
        # Se corta donde el prado aún va de lado a lado: así llega entero al borde de la tarjeta.
        opaco, w = foto.getchannel('A'), foto.width
        abajo = min(max(y for y in range(foto.height) if opaco.getpixel((x, y)) > 250) for x in range(0, w, 20)) - 2
        foto = foto.crop((0, 0, w, abajo))
        foto.resize((2000, round(2000 * foto.height / w)), Image.LANCZOS).save(os.path.join(APP, f'foto-llano-{h}.webp'), quality=74, alpha_quality=80, method=6)
for h in ('dia', 'noche'):
    ruta = os.path.join(sys.argv[1], f'foto-cerro-tu-{h}.png')
    if os.path.exists(ruta):
        foto = Image.open(ruta)
        x0, y0, x1, y1 = foto.getbbox()
        foto = foto.crop((x0, y0, x1, y1))
        foto = foto.resize((round(foto.width * 160 / foto.height), 160), Image.LANCZOS)
        foto.save(os.path.join(APP, f'foto-cerro-tu-{h}.webp'), quality=86, alpha_quality=92, method=6)
        print('tú', h, foto.size)
