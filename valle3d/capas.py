"""Las capas de «El pueblo» (494): `python capas.py <lista.json> <carpeta de los PNG>`. De cada una hay tres fotos: el cuadro sin ella (A),
el cuadro con ella (B) y ella sola (S). Donde se ve entera va opaca; lo demás que cambia (su sombra, su luz, su humo) sale despejado
de la diferencia, así que puesta sobre el fondo queda igual que en la foto. Cada archivo lleva las tres luces, una debajo de otra, recortadas
por el mismo cuadro, y se imprime la regla de `styles.css` que la pone en su sitio. Necesita Pillow y numpy; no corre en producción."""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

AN, AL, LUCES = 960, 552, ('dia', 'tarde', 'noche')
APP = os.environ.get('FOTOS_A', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app', 'static'))
lista, carpeta = json.load(open(sys.argv[1])), sys.argv[2]


def lee(nombre, alfa=False):
    a = np.asarray(Image.open(os.path.join(carpeta, f'{nombre}.png')).convert('RGBA')).astype(np.float32)
    return a if alfa else a[..., :3] * (a[..., 3:] / 255)


def despeja(a, b, ruido=3.0):
    """La capa más transparente que, sobre `a`, da `b`."""
    d = b - a
    k = np.where(d > 0, d / np.maximum(255 - a, 1), -d / np.maximum(a, 1)).max(-1)
    k = np.where(np.abs(d).max(-1) <= ruido, 0, np.clip(k, 0, 1))
    c = np.where(k[..., None] > 0, a + d / np.maximum(k, 1e-3)[..., None], 0)
    return np.dstack([np.clip(c, 0, 255), k * 255])


def ensancha(m, n):
    return np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(n))) > 127


def recorta(a, b, s, sin_luz=False):
    fuera, solo = despeja(a, b), s[..., 3:]
    if sin_luz:  # la luz que echa sobre una pared de un color no vale para las otras
        fuera[..., 3] *= (b - a).max(-1) <= 0
    cerca, lejos = np.abs(b - s[..., :3]).max(-1), np.abs(b - a).max(-1)
    # Se ve si se parece a ella sola o si algo cambió en ese punto; si no cambió nada, hay otra cosa delante.
    firme = (s[..., 3] >= 250) & ((cerca < 22) | (lejos > 10))
    firme = np.asarray(Image.fromarray((firme * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3))) > 127
    orilla = ensancha(firme, 5) & (s[..., 3] > 0) & (s[..., 3] < 250)
    out = np.where(firme[..., None], np.dstack([b, np.full(b.shape[:2], 255.0)]), fuera)
    return np.where(orilla[..., None], np.dstack([s[..., :3], solo[..., 0]]), out)


def con_halo(s, fuerza, color=(255, 190, 92), radios=((9, 0.9), (22, 1.5))):
    """Los faroles de la casa: van solos, con una luz redonda que cae bien sobre cualquier pintura."""
    m = Image.fromarray(np.clip(s[..., 3], 0, 255).astype(np.uint8))
    h = sum(np.asarray(m.filter(ImageFilter.GaussianBlur(r))).astype(np.float32) * p for r, p in radios) / 255 * fuerza
    a, h = s[..., 3:] / 255, np.clip(h, 0, 0.72)[..., None]
    t = a + h * (1 - a)
    return np.dstack([(s[..., :3] * a + np.array(color, np.float32) * h * (1 - a)) / np.maximum(t, 1e-4), t * 255])


def guarda(nombre, tres, reglas, calidad=80):
    alto = np.max([q[..., 3] for q in tres], 0) > 7
    alto = ensancha(np.asarray(Image.fromarray((alto * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3))) > 127, 5)
    ys, xs = np.where(alto)
    x0, x1, y0, y1 = max(0, xs.min() - 1), min(AN, xs.max() + 2), max(0, ys.min() - 1), min(AL, ys.max() + 2)
    tira = np.vstack([q[y0:y1, x0:x1] for q in tres])
    ruta = os.path.join(APP, f'foto-pueblo-{nombre}.webp')
    Image.fromarray(np.clip(tira + 0.5, 0, 255).astype(np.uint8), 'RGBA').save(ruta, quality=calidad, alpha_quality=88, method=6)
    p = lambda v, t: f'{v * 100 / t:.2f}'.rstrip('0').rstrip('.')
    reglas.append(f'.pu-f-{nombre} {{ left: {p(x0, AN)}%; top: {p(y0, AL)}%; width: {p(x1 - x0, AN)}%; height: {p(y1 - y0, AL)}%; background-image: url("/foto-pueblo-{nombre}.webp"); }}')
    print(f'{nombre}: {x1 - x0} × {y1 - y0}, {os.path.getsize(ruta) // 1024} KB', file=sys.stderr)


reglas, juntas, agua = [], {}, {}
PIEZAS = {'luna': ('foto-pueblo-luna', 160), 'brujula': ('foto-ruta-brujula', 128), 'aguja': ('foto-ruta-aguja', 128), 'medalla': ('foto-ruta-medalla', 128)}
for t in lista:
    n = t['nombre']
    if n.startswith('pieza-'):
        nombre, lado = PIEZAS[n[6:]]
        Image.open(os.path.join(carpeta, f'{n}-0.png')).convert('RGBA').resize((lado, lado), Image.LANCZOS).save(os.path.join(APP, f'{nombre}.webp'), quality=86, alpha_quality=92, method=6)
        continue
    if n.startswith('fondo-'):
        q = n[6:]
        # La plaza lleva dos: con las luces apagadas y encendidas.
        for i in range(len(t['foto']['capas'])):
            a = np.clip(lee(f'{n}-{i}') + 0.5, 0, 255).astype(np.uint8)
            Image.fromarray(a).save(os.path.join(APP, f'foto-pueblo-{q}{"-luces" if i else ""}.webp'), quality=80, method=6)
    elif n.startswith('agua-'):
        agua[n[5:]] = n
    else:
        _, vista, luz, _ = n.split('-')
        for i, k in enumerate(t['nombres']):
            solo = lee(f'{n}-{3 * i + 2}', True)
            # Las aspas giran: van sin la sombra que echan sobre la torre.
            antes, con = lee(f'{n}-{3 * i}'), lee(f'{n}-{3 * i + 1}')
            if k == 'aspas':
                q = solo
            elif k == 'farolitos':
                q = con_halo(solo, {'dia': 0, 'tarde': 0.75, 'noche': 1}[luz])
            elif (vista, k) == ('casa', 'navidad'):
                q = con_halo(recorta(antes, con, solo, True), {'dia': 0, 'tarde': 0.5, 'noche': 0.7}[luz], (255, 206, 120), ((3, 0.5), (9, 0.5)))
            else:
                q = recorta(antes, con, solo)
            juntas.setdefault((vista, k), {})[luz] = q
if len(agua) == 3:
    x0, y0, x1, y1 = 205, 300, 370, 440
    tres = []
    for k in LUCES:
        c = despeja(lee(f'{agua[k]}-0'), lee(f'{agua[k]}-1'), 5)
        m = np.zeros((AL, AN)); m[y0:y1, x0:x1] = 1
        c[..., 3] *= m
        tres.append(c)
    guarda('plaza-agua', tres, reglas)
for (vista, k), q in juntas.items():
    if len(q) == 3:
        guarda(f'{vista}-{k}', [q[x] for x in LUCES], reglas)
print('\n'.join(reglas))
