"""(496) De los PNG de `retratos.mjs piezas.json` a la hoja `piezas.webp`: `python3 piezas.py <carpeta>` (necesita Pillow; no corre en producción).

Cada objeto se recorta a lo que se ve y se centra en su celda; el orden es el de `piezas.json` y el mismo de las clases `.pz-…` de styles.css.
"""
import json
import os
import sys

from PIL import Image, ImageEnhance

AQUI = os.path.dirname(os.path.abspath(__file__))
COLUMNAS, CELDA = 5, 160
nombres = [t['nombre'] for t in json.load(open(os.path.join(AQUI, 'piezas.json'), encoding='utf-8'))]
filas = -(-len(nombres) // COLUMNAS)
hoja = Image.new('RGBA', (COLUMNAS * CELDA, filas * CELDA))
for i, nombre in enumerate(nombres):
    foto = Image.open(os.path.join(sys.argv[1], f'{nombre}.png')).convert('RGBA')
    foto = foto.crop(foto.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())
    alfa = foto.getchannel('A')
    foto = ImageEnhance.Color(ImageEnhance.Brightness(foto.convert('RGB')).enhance(1.09)).enhance(1.04)
    foto.putalpha(alfa)
    k = (CELDA - 6) / max(foto.size)
    foto = foto.resize((round(foto.width * k), round(foto.height * k)), Image.LANCZOS)
    x, y = (i % COLUMNAS) * CELDA, (i // COLUMNAS) * CELDA
    hoja.paste(foto, (x + (CELDA - foto.width) // 2, y + (CELDA - foto.height) // 2))
    print(f".{nombre.replace('pieza-', 'pz-')} {{ background-position: {i % COLUMNAS * 100 / (COLUMNAS - 1):g}% {i // COLUMNAS * 100 / (filas - 1):g}%; }}")
hoja.save(os.path.join(os.environ.get('FOTOS_A', os.path.join(AQUI, '../app/static')), 'piezas.webp'), quality=84, alpha_quality=92, method=6)

# La mini cabecera: tres cerros del valle en una tira de 128 × 42 (a 3×). Detrás de la ruta que dibuja la app.
APP = os.environ.get('FOTOS_A', os.path.join(AQUI, '../app/static'))
tira = Image.new('RGBA', (384, 126))
for cerro, ancho, x in (('loma-a', 210, -24), ('cerro-b', 190, 214), ('loma-b', 170, 262), ('pico-a', 224, 78)):
    foto = Image.open(os.path.join(APP, f'foto-cerro-{cerro}-dia.webp')).convert('RGBA')
    foto = foto.crop(foto.getchannel('A').getbbox())
    foto = foto.resize((ancho, round(foto.height * ancho / foto.width)), Image.LANCZOS)
    tira.alpha_composite(foto.crop((max(0, -x), max(0, foto.height - 126), foto.width, foto.height)), (max(0, x), max(0, 126 - foto.height)))
tira.save(os.path.join(APP, 'foto-minicab.webp'), quality=82, alpha_quality=90, method=6)
