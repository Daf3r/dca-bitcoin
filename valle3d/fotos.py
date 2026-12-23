"""De los PNG de `postales.mjs` a los webp de la app: `python3 fotos.py <carpeta con los PNG>` (necesita Pillow; no corre en producción)."""
import os
import sys

from PIL import Image, ImageEnhance

AQUI = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(AQUI, '../app/static')
# nombre: calidad, luz, color y recorte (x0, y0, x1, y1). El recorte de Constancia corre al oso para que la cámara y el lucero no lo tapen.
FOTOS = {
    'constancia-dia': (72, 1, 1, (50, 12, 1000, 487)), 'constancia-noche': (72, 1.12, 1.02, (50, 12, 1000, 487)),
    'diario': (74, 1, 1.02, (0, 0, 920, 572)), 'observatorio': (72, 1.16, 1.05, None), 'mercado': (72, 1, 1, None), 'pelicula': (72, 1, 1, None),
    'anotar-dia': (74, 1, 1.02, (40, 0, 1000, 460)), 'anotar-noche': (74, 1.12, 1.02, (40, 0, 1000, 460)),
    'recuerdo-primera': (70, 1, 1, None), 'recuerdo-campamento': (70, 1.06, 1, None), 'recuerdo-sendero': (70, 1, 1, None),
    'recuerdo-racha': (72, 1.12, 1, None), 'recuerdo-lluvia': (70, .9, .72, None), 'recuerdo-bosque': (70, 1.08, 1.05, None),
    'recuerdo-carta': (70, 1, 1, None),
}
for nombre, (calidad, luz, color, corte) in FOTOS.items():
    ruta = os.path.join(sys.argv[1], f'foto-{nombre}.png')
    if not os.path.exists(ruta):
        continue
    foto = ImageEnhance.Color(ImageEnhance.Brightness(Image.open(ruta).convert('RGB')).enhance(luz)).enhance(color)
    if nombre == 'recuerdo-lluvia':
        foto = Image.blend(foto, Image.new('RGB', foto.size, '#3f6f86'), .2)
    foto = foto.crop(corte) if corte else foto
    foto.save(os.path.join(APP, f'foto-{nombre}.webp'), quality=calidad, method=6)
    print(nombre, foto.size)
