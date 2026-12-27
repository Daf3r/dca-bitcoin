"""(656) Un mapa en una foto, para donde no hay valle en 3D (app/static/foto-fija.js). Con los PNG de `espera.json` (el camino apagado) y de `fija.json`
(encendido, con las banderas izadas) saca de cada pareja solo la luz: `foto-fija-….webp`, transparente donde las dos son iguales. Y de `foto-fija-dia-plano.json` y
`foto-fija-alta-dia-plano.json` escribe foto-camino.js, por dónde va el camino en cada foto. `todas.py` lo llama. Necesita Pillow y numpy.

    MUNDO=reino python3 fija.py CARPETA"""
import json
import os
import sys

import numpy as np
from PIL import Image

APP = os.environ.get('FOTOS_A', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../app/static'))
MUNDO = os.environ['MUNDO']
MODULO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../app/static', '' if MUNDO == 'reino' else MUNDO, 'foto-camino.js')  # el de otro mapa, en su carpeta: el servidor da el suyo a cada uno (692)
DE = sys.argv[1]


def halo(forma, an, al):
    """Cuánto de la luz se queda, de 0 a 1: entera sobre el camino, y se apaga a los cuatro metros y pico. Así lo que recorta foto-fija.js no deja un filo en las murallas."""
    q = json.load(open(f'{DE}/foto-fija-{forma}dia-plano.json'))
    camino, puntos, m = q['camino'], q['puntos'], np.zeros((al, an), np.float32)

    def pon(x, y, k, entera, fin):
        cx, cy, metro = x / 1000 * an, y / 1000 * al, k / 1000 * an
        r = int(np.ceil(fin * metro))
        x0, x1, y0, y1 = max(0, int(cx) - r), min(an, int(cx) + r + 1), max(0, int(cy) - r), min(al, int(cy) + r + 1)
        v, u = np.mgrid[y0:y1, x0:x1]
        d = np.hypot(u - cx, v - cy) / metro
        np.maximum(m[y0:y1, x0:x1], np.clip((fin - d) / (fin - entera), 0, 1), out=m[y0:y1, x0:x1])

    for a, b in zip(camino, camino[1:]):
        for i in range(8):
            pon(*(a[j] + (b[j] - a[j]) * i / 8 for j in range(3)), 2.2, 4.2)
    for b1, c in (('b100k', 'c100k'), ('b1M', 'c1M'), ('bcima', 'cima')):
        cerca = min(camino, key=lambda p: (p[0] - puntos[c][0]) ** 2 + (p[1] - puntos[c][1]) ** 2)
        pon(*puntos[b1], cerca[2], 6, 8.5)
    return m * m * (3 - 2 * m)


for forma, talla in (('', (1920, 1080)), ('alta-', (860, 1864))):
    queda = halo(forma, *talla)
    for hora in ('alba', 'dia', 'tarde', 'noche'):
        apagado, luz = (np.asarray(Image.open(f'{DE}/{n}-{forma}{hora}.png').convert('RGB')).astype(np.float32) / 255 for n in ('foto-espera', 'foto-fija'))
        # Lo menos opaco que, puesto encima de la apagada, da la encendida. Por debajo de un par de puntos es solo ruido.
        mas = luz - apagado
        a = np.where(mas > 0, mas / np.maximum(1e-3, 1 - apagado), -mas / np.maximum(1e-3, apagado)).max(-1)
        a = np.clip(np.where(np.abs(mas).max(-1) < 0.012, 0, a) * 1.04, 0, 1)
        color = np.clip((luz - apagado * (1 - a[..., None])) / np.maximum(a[..., None], 1e-3), 0, 1)
        a = a * queda  # el color, el de la luz entera: solo se hace más transparente
        color[a < 0.02] = color[a >= 0.02].mean(0) if (a >= 0.02).any() else 0
        foto = Image.fromarray((np.dstack([color, a]) * 255).round().astype(np.uint8), 'RGBA')
        ruta = os.path.join(APP, f'foto-fija-{forma}{hora}.webp')
        foto.save(ruta, quality=80, alpha_quality=80, method=6)
        print(os.path.basename(ruta), foto.size, os.path.getsize(ruta), f'{(a > 0.02).mean() * 100:.1f} % de la foto')

planos = {}
for forma, nombre, talla in (('ancha', 'foto-fija-dia', (1920, 1080)), ('alta', 'foto-fija-alta-dia', (860, 1864))):
    planos[forma] = {'an': talla[0], 'al': talla[1], **json.load(open(f'{DE}/{nombre}-plano.json'))}


def escribe(q, sangra=2):
    """Los números, en renglones largos; lo demás, uno por línea."""
    if isinstance(q, dict):
        return '{\n' + ''.join(f"{' ' * sangra}{k}: {escribe(v, sangra + 2)},\n" for k, v in q.items()) + ' ' * (sangra - 2) + '}'
    if isinstance(q, list) and len(q) > 8:
        piezas, lineas = [json.dumps(v, separators=(', ', ': ')) for v in q], ['']
        for p in piezas:
            if len(lineas[-1]) + len(p) > 150:
                lineas.append('')
            lineas[-1] += f'{p}, '
        return '[\n' + ''.join(f"{' ' * sangra}{x.rstrip()}\n" for x in lineas) + ' ' * (sangra - 2) + ']'
    return json.dumps(q, ensure_ascii=False).replace('"', "'")


with open(MODULO, 'w', encoding='utf-8') as f:
    f.write('// (656) Por dónde va el camino en la foto de este mapa, apaisada y de pie, en milésimas de su ancho y de su alto. Lo escribe valle3d/fija.py: no se toca a mano.\n'
            '// `camino`: un punto cada cuatro metros y lo que mide ahí un metro. `metros`: a qué metro va cada sesentavo de altitud, con tres, dos y un campamento.\n'
            f'export const CAMINO = {escribe(planos)};\n')
