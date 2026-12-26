# ¿Se marca el letrero de la B? Las dos tablas de arriba, minuto a minuto durante un día, con un precio de ejemplo que se mueve:
#   python quemado-letrero.py <bricolage.woff2 pasada a ttf con fontTools>
# Por cada punto, qué parte del día está encendido con letra. Se compara quieto, cambiando de lado cada hora, y corriéndose unos puntos.
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
f, g = (ImageFont.truetype(sys.argv[1], t) for t in (38, 27))
f.set_variation_by_axes([700]); g.set_variation_by_axes([560])
W, H, A = 400, 60, 200
rng = np.random.default_rng(7)
precio = np.clip(77600 + np.cumsum(rng.normal(0, 22, 1440)), 70000, 90000)

def tabla(x0, partes, moneda=False, dx=0, dy=0):
    im = Image.new('L', (W, H)); d = ImageDraw.Draw(im)
    an = sum(d.textlength(t, font=q) for t, q in partes) + 7 * (len(partes) - 1) + (37 if moneda else 0)
    x = x0 + (A - an) / 2 + dx
    if moneda: d.ellipse([x, 15 + dy, x + 30, 45 + dy], fill=190); x += 37
    for t, q in partes: d.text((x, 43 + dy), t, font=q, fill=255, anchor='ls'); x += d.textlength(t, font=q) + 7
    return np.asarray(im, float) / 255

def dia(lado, corre):
    s = np.zeros((H, W))
    for m in range(1440):
        h = m // 60; hora = [(f'{(h - 1) % 12 + 1}:{m % 60:02d}', f), ('a. m.' if h < 12 else 'p. m.', g)]
        v = lado and h % 2; dx, dy = [(0, 0), (4, 0), (0, 4), (-4, 0), (0, -4), (4, 4), (-4, -4), (4, -4)][(m // 10) % 8] if corre else (0, 0)
        s += np.maximum(tabla(A if v else 0, hora, dx=dx, dy=dy), tabla(0 if v else A, [(f'${precio[m]:,.0f}', f)], True, dx, dy))
    s /= 1440
    letra = s > 0.02
    return (s > 0.95).sum() / letra.sum() * 100, s.max() * 100, np.sort(s[letra])[-int(letra.sum() * .1):].mean() * 100
for n, l, c in (('quieto', 0, 0), ('cambia de lado cada hora', 1, 0), ('cambia de lado y se corre 4 puntos', 1, 1)):
    a, b, d = dia(l, c)
    print(f'{n}: siempre encendido {a:.1f} %, el punto peor {b:.0f} %, el décimo peor {d:.0f} %')
