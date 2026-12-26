"""(535) De los PNG de `retratos.mjs bordes.json` a las tiras `borde-….webp` que cuelgan de las tarjetas: `python3 bordes.py <carpeta>`.

Cada una es un tramo que se repite de lado a lado, a 3x. Las luces de noche llevan su resplandor. Necesita Pillow; no corre en producción.
"""
import json
import os
import sys

from PIL import Image, ImageChops, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
ALTO = 72
for t in json.load(open(os.path.join(AQUI, 'bordes.json'), encoding='utf-8')):
    nombre = t['nombre']
    foto = Image.open(os.path.join(sys.argv[1], f'{nombre}.png')).convert('RGBA')
    foto = foto.resize((round(foto.width * ALTO / foto.height), ALTO), Image.LANCZOS)
    if nombre.endswith('-noche'):
        # Lo encendido es lo claro; se desenfoca tres tramos seguidos para que el resplandor también cruce la costura.
        fila = Image.new('RGBA', (foto.width * 3, ALTO))
        for i in range(3):
            fila.paste(foto, (i * foto.width, 0))
        claro = ImageChops.multiply(fila.convert('RGB').convert('HSV').getchannel('V').point(lambda v: 255 if v > 200 else 0), fila.getchannel('A'))
        focos = Image.new('RGBA', fila.size)
        focos.paste(fila, (0, 0), claro)
        halo = focos.convert('RGBa').filter(ImageFilter.GaussianBlur(9)).convert('RGBA')
        halo.putalpha(halo.getchannel('A').point(lambda v: min(150, round(v * 1.5))))
        foto = Image.alpha_composite(halo, fila).crop((foto.width, 0, foto.width * 2, ALTO))
    foto.save(os.path.join(os.environ.get('FOTOS_A', os.path.join(AQUI, '../app/static')), f'{nombre}.webp'), quality=82, alpha_quality=88, method=6)
    print(nombre, foto.size, os.path.getsize(os.path.join(os.environ.get('FOTOS_A', os.path.join(AQUI, '../app/static')), f'{nombre}.webp')))
