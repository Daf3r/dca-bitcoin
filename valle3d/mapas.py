"""(656) Las fotos para elegir mapa y las nubes del cambio: `python3 mapas.py <carpeta>` (necesita Pillow; no corre en producción). Los PNG:
`node postales.mjs mapas.json <carpeta>/valle`, lo mismo con `MUNDO=reino` en `<carpeta>/reino`, y `node retratos.mjs nubes.json <carpeta>`."""
import glob
import os
import sys

from PIL import Image, ImageEnhance

APP = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../app/static')
for ruta in glob.glob(os.path.join(sys.argv[1], '*/mapa.png')):
    foto = ImageEnhance.Color(Image.open(ruta).convert('RGB').resize((600, 400), Image.LANCZOS)).enhance(1.04)
    foto.save(os.path.join(APP, f'mapa-{os.path.basename(os.path.dirname(ruta))}.webp'), quality=76, method=6)
for hora in ('dia', 'tarde', 'noche'):
    ruta = os.path.join(sys.argv[1], f'nubes-{hora}.png')
    if os.path.exists(ruta):
        Image.open(ruta).convert('RGBA').save(os.path.join(APP, f'nubes-{hora}.webp'), quality=66, alpha_quality=80, method=6)
