"""De los PNG de `retratos.mjs farolitos.json` a las piezas de los farolitos del lago (592): `python3 farolitos.py <carpeta>`. Necesita Pillow.
El fondo (`foto-farolitos-lago`, en tomas.json) lo corta fotos.py, como los demás."""
import os
import sys

from PIL import Image

APP = os.environ.get('FOTOS_A', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../app/static'))


def abre(nombre, ancho):
    i = Image.open(os.path.join(sys.argv[1], f'{nombre}.png')).convert('RGBA')
    return i.resize((ancho, round(i.height * ancho / i.width)), Image.LANCZOS)


# Una sola tira: el farolito (120 x 180) y, a su derecha, el tramo de estaca que la app estira hasta el agua (24 x 120).
tira = Image.new('RGBA', (144, 180))
tira.paste(abre('farolito', 120), (0, 0))
tira.paste(abre('estaca', 24), (120, 0))
for foto, nombre, calidad in ((tira, 'farolito', 86), (abre('orillita', 900), 'farolitos-orilla', 80)):
    ruta = os.path.join(APP, f'foto-{nombre}.webp')
    foto.save(ruta, quality=calidad, method=6)
    print(nombre, foto.size, os.path.getsize(ruta))
