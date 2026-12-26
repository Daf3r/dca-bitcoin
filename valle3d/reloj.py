"""De los PNG de `retratos.mjs reloj.json` a las fotos del reloj del precio (591): `python3 reloj.py <carpeta>`. Necesita Pillow."""
import os
import sys

from PIL import Image

APP = os.environ.get('FOTOS_A', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../app/static'))
for nombre, ancho, calidad in (('reloj', 990, 80), ('reloj-sol', 160, 84), ('reloj-luna', 160, 84)):
    i = Image.open(os.path.join(sys.argv[1], f'{nombre}.png')).convert('RGBA')
    ruta = os.path.join(APP, f'foto-{nombre}.webp')
    i.resize((ancho, round(i.height * ancho / i.width)), Image.LANCZOS).save(ruta, quality=calidad, method=6)
    print(nombre, os.path.getsize(ruta))
