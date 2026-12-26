"""De los PNG de `retratos.mjs luna.json` a las fotos de la luna del halving (590): `python3 luna.py <carpeta>`. Necesita Pillow."""
import os
import sys

from PIL import Image, ImageOps

APP = os.environ.get('FOTOS_A', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../app/static'))


def abre(nombre, ancho):
    i = Image.open(os.path.join(sys.argv[1], f'{nombre}.png')).convert('RGBA')
    return i.resize((ancho, round(i.height * ancho / i.width)), Image.LANCZOS)


def guarda(foto, nombre, calidad=78):
    ruta = os.path.join(APP, f'foto-{nombre}.webp')
    foto.save(ruta, quality=calidad, method=6)
    print(nombre, foto.size, os.path.getsize(ruta))


for k in range(25):  # una cara cada 1/24 de la era: unos dos meses
    guarda(abre(f'luna-{k:02}', 380), f'luna-{k:02}')
dos = [abre(f'estela-{k}', 300) for k in (0, 1)]  # los dos repartos, uno al lado del otro
tira = Image.new('RGBA', (600, dos[0].height))
for k, i in enumerate(dos):
    tira.paste(i, (300 * k, 0))
guarda(tira, 'luna-estela', 70)
guarda(abre('muelle', 640), 'luna-muelle')
# El lago de noche de «Resultado», con más cielo: el de arriba, en espejo. Así la luna cabe entera por encima de las nubes y de los cerros.
lago = Image.open(os.path.join(APP, 'foto-lago-noche.webp')).convert('RGB')
alto = Image.new('RGB', (1500, 918))
alto.paste(ImageOps.flip(lago.crop((0, 0, 1500, 150))), (0, 0))
alto.paste(lago, (0, 150))
guarda(alto.resize((1340, 820), Image.LANCZOS), 'luna-lago', 76)
