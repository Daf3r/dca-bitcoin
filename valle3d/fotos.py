"""De los PNG de `postales.mjs` a los webp de la app: `python3 fotos.py <carpeta con los PNG>` (necesita Pillow; no corre en producción)."""
import os
import sys

from PIL import Image, ImageChops, ImageEnhance

AQUI = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(AQUI, '../app/static')
# nombre: calidad, luz, color y recorte (x0, y0, x1, y1). El recorte de Constancia corre al oso para que la cámara y el lucero no lo tapen.
FOTOS = {
    'constancia-dia': (72, 1, 1, (50, 12, 1000, 487)), 'constancia-noche': (72, 1.12, 1.02, (50, 12, 1000, 487)),
    'diario': (74, 1, 1.02, (0, 0, 920, 572)), 'observatorio': (72, 1.16, 1.05, None), 'mercado': (72, 1, 1, None), 'pelicula': (72, 1, 1, None),
    'anotar-dia': (74, 1, 1.02, (40, 0, 1000, 460)), 'anotar-noche': (74, 1.12, 1.02, (40, 0, 1000, 460)),
    'ruta-dia': (74, 1, 1, None), 'ruta-tarde': (74, 1.06, 1, None), 'ruta-noche': (74, 1.12, 1.02, None),
    'entrada-dia': (70, 1, 1, None), 'entrada-tarde': (70, 1.04, 1, None), 'entrada-noche': (70, 1.14, 1.02, None),
    'entrada-alta-dia': (70, 1, 1, None), 'entrada-alta-tarde': (70, 1.04, 1, None), 'entrada-alta-noche': (70, 1.14, 1.02, None),
    **{f'fiesta-{k}': (70, 1, 1, None) for k in 'flor amistad santa madre pizza padre feria patria nino libro millon cumple'.split()},
    **{f'fiesta-{k}': (70, 1.12, 1.02, None) for k in 'nuevo difuntos mercado halving'.split()},
    **{f'cima-{k}': (72, 1.1 if 'noche' in k else 1, 1, None) for k in 'dia tarde noche lluvia navidad navidad-tarde navidad-noche'.split()},
    **{f'album-{k}': (72, 1.1 if k == 'noche' else 1, 1, None) for k in 'oro tarde lluvia noche'.split()},
    'arbol': (72, 1, 1, None),
    'medalla-dia': (72, 1, 1, None), 'medalla-noche': (72, 1.1, 1.02, None), 'cert': (74, 1, 1, None),
    **{f'recibo-{k}': (72, 1, 1, None) for k in 'compra venta traslado'.split()},
    **{f'estacion-{k}': (74, 1.1 if k == 'diciembre' else 1, 1, None) for k in 'flor lluvia viento diciembre'.split()},
    'guia-dia': (72, 1, 1, None), 'guia-tarde': (72, 1, 1, None), 'guia-noche': (72, 1.1, 1.02, None),
    'recuerdo-primera': (70, 1, 1, None), 'recuerdo-campamento': (70, 1.06, 1, None), 'recuerdo-sendero': (70, 1, 1, None),
    'recuerdo-racha': (72, 1.12, 1, None), 'recuerdo-lluvia': (70, .9, .72, None), 'recuerdo-bosque': (70, 1.08, 1.05, None),
    'recuerdo-carta': (70, 1, 1, None), 'privado': (74, 1.12, 1.02, None),
    # Fondos de pantalla (fondos.json): van a tamaño completo porque se descargan.
    **{f'fondo-{k}{x}': (76, 1.14 if 'noche' in k else 1.04 if 'azul' in k else 1, 1, None)
       for k in 'alba alba-navidad dia dia-navidad ocaso ocaso-navidad azul azul-navidad noche noche-navidad'.split() for x in ('', '-alta')},
    **{f'mirador-{k}{x}': (76, 1.14 if k == 'noche' else 1, 1, None) for k in 'dia ocaso noche'.split() for x in ('', '-cuadrada')},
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

# El sendero encendido del mapa de metas, solo: lo que cambia entre la foto con el camino apagado y la misma con el camino en dorado.
for hora in ('dia', 'tarde', 'noche'):
    rutas = [os.path.join(sys.argv[1], f'foto-ruta-{hora}{x}.png') for x in ('', '-luz')]
    if not all(map(os.path.exists, rutas)):
        continue
    luz, brillo = FOTOS[f'ruta-{hora}'][1:3]
    apagado, prendido = (ImageEnhance.Color(ImageEnhance.Brightness(Image.open(r).convert('RGB')).enhance(luz)).enhance(brillo) for r in rutas)
    r, g, b = ImageChops.difference(apagado, prendido).split()
    prendido.putalpha(ImageChops.lighter(ImageChops.lighter(r, g), b).point(lambda v: max(0, min(255, (v - 7) * 7))))
    prendido.save(os.path.join(APP, f'foto-ruta-{hora}-luz.webp'), quality=72, method=6)
    print('sendero', hora)

# Las miniaturas de «Cartas de luz» y de la postal, en una sola tira: trece vistas de 288 × 162.
TIRA = [f'fondo-{k}{x}' for x in ('', '-navidad') for k in 'alba dia ocaso azul noche'.split()] + [f'mirador-{k}' for k in 'dia ocaso noche'.split()]
if all(os.path.exists(os.path.join(sys.argv[1], f'foto-{n}.png')) for n in TIRA):
    tira = Image.new('RGB', (288 * len(TIRA), 162))
    for i, n in enumerate(TIRA):
        tira.paste(Image.open(os.path.join(APP, f'foto-{n}.webp')).convert('RGB').resize((288, 162), Image.LANCZOS), (288 * i, 0))
    tira.save(os.path.join(APP, 'foto-luces.webp'), quality=78, method=6)
    print('tira', tira.size)
