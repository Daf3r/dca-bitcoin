"""Revela lo que sacan `medallas.mjs` y `retratos.mjs taller.json`: `python medallas.py <carpeta>`.

`foto-medalla-<clave>.webp`, la terminada; `foto-tallada-<clave>.webp`, sus cinco pasos en madera, uno al lado del otro; `foto-dorso-<tipo><grado>.webp`,
el reverso (cambia con el color de la cinta); `foto-taller.webp`, el taller.
"""
import os
import sys

from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
DESTINO = os.environ.get('FOTOS_A', os.path.join(AQUI, '..', 'app', 'static'))
de = sys.argv[1]
# Con la primera medalla de cada cinta sale su dorso.
DORSOS = {'c10': 'c1', 'c50': 'c2', 'c100': 'c3', 't6': 't1', 't12': 't2', 't36': 't3'}


def lee(nombre: str, an: int) -> Image.Image | None:
    ruta = os.path.join(de, f'{nombre}.png')
    if not os.path.exists(ruta):
        return None
    im = Image.open(ruta).convert('RGBA')
    return im.resize((an, round(an * im.height / im.width)), Image.LANCZOS)


def guarda(im: Image.Image | None, nombre: str, calidad: int) -> None:
    if im:
        im.save(os.path.join(DESTINO, f'foto-{nombre}.webp'), quality=calidad, method=6)


for clave in [f'c{n}' for n in (10, 25, 50, 100, 200, 300, 500, 750, 1000)] + [f't{n}' for n in (6, 12, 24, 36, 60, 120)]:
    guarda(lee(f'{clave}-5', 288), f'medalla-{clave}', 82)
    if clave in DORSOS:
        guarda(lee(f'{clave}-6', 288), f'dorso-{DORSOS[clave]}', 82)
    pasos = [lee(f'{clave}-{p}', 288) for p in range(5)]
    if all(pasos):
        tira = Image.new('RGBA', (288 * 5, 288))
        for i, p in enumerate(pasos):
            tira.paste(p, (288 * i, 0))
        guarda(tira, f'tallada-{clave}', 78)
taller = lee('foto-taller', 880)
guarda(taller and taller.convert('RGB'), 'taller', 80)
