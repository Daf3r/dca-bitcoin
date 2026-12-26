"""Las fotos de «Pulso de la red» y del Observatorio (497), de los PNG de retratos.mjs y postales.mjs a los webp de la app.

    cd valle3d
    node retratos.mjs red-piezas.json <carpeta> && node postales.mjs red-tomas.json <carpeta>
    python fotos-red.py <carpeta>
"""
import os
import sys

from PIL import Image, ImageEnhance

DE, APP = sys.argv[1], os.environ.get('FOTOS_A', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../app/static'))
# La tira de objetos pequeños, en el orden de `.re-objeto` (styles.css).
TIRA, CELDA = 'ajuste millon halving sello calculadora moneda aporte salida cadena tablero'.split(), 112


def abre(nombre):
    return Image.open(os.path.join(DE, f'red-{nombre}.png')).convert('RGBA')


def guarda(im, nombre, calidad=84):
    ruta = os.path.join(APP, f'{nombre}.webp')
    im.save(ruta, quality=calidad, alpha_quality=82, method=6)
    print(f'{nombre:20} {im.width} x {im.height}  {os.path.getsize(ruta) / 1024:.1f} KB')


def cabe(im, an, al, aire=3):
    """Recorta lo vacío y la centra, tan grande como quepa."""
    im = im.crop(im.getbbox())
    k = min((an - 2 * aire) / im.width, (al - 2 * aire) / im.height)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    lienzo = Image.new('RGBA', (an, al))
    lienzo.paste(im, ((an - im.width) // 2, (al - im.height) // 2))
    return lienzo


tira = Image.new('RGBA', (CELDA * len(TIRA), CELDA))
for i, k in enumerate(TIRA):
    tira.paste(cabe(abre(k), CELDA, CELDA), (i * CELDA, 0))
guarda(tira, 'red-objetos', 86)
guarda(cabe(abre('medalla'), 150, 220), 'red-medalla')
# El aro, el arco y la vía van enteros: la app los pone en las mismas medidas del dibujo.
for k, nombre, an in (('reloj-vacio', 'red-aro', 300), ('reloj-lleno', 'red-aro-luz', 300), ('sol', 'red-sol', 160), ('luna', 'red-luna', 160), ('arco-vacio', 'red-arco', 600),
                      ('arco-naranja', 'red-arco-eras', 600), ('arco-oro', 'red-arco-oro', 600), ('via', 'red-via', 1080)):
    im = abre(k)
    guarda(im.resize((an, round(im.height * an / im.width)), Image.LANCZOS), nombre, 76)
# El astrónomo de la cabecera y su tubo, aparte para que gire: los dos, de la misma toma de 760 × 520.
for k, caja in (('astronomo', (108, 88, 508, 388)), ('mira', (296, 188, 560, 372))):
    r, g, b, alfa = abre(k).crop(caja).split()
    # Con la luz de la noche que tiene detrás, sin apagarle la cara.
    im = Image.merge('RGBA', (r.point(lambda v: v * 0.80), g.point(lambda v: v * 0.85), b.point(lambda v: min(255, v * 0.98 + 5)), alfa))
    guarda(im.resize((im.width * 6 // 10, im.height * 6 // 10), Image.LANCZOS), f'red-{k}', 88)
for k, nombre, an, calidad in (('lamina-ajuste', 'foto-red-ajuste', 1000, 74), ('lamina-millon', 'foto-red-millon', 1000, 69), ('lamina-halving', 'foto-red-halving', 1000, 74), ('cielo', 'foto-red-cielo', 1824, 78),
                            ('mirador', 'foto-red-mirador', 480, 80), ('lago', 'foto-red-lago', 900, 74)):
    im = abre(k).convert('RGB')
    im = im.resize((an, round(im.height * an / im.width)), Image.LANCZOS)
    guarda(ImageEnhance.Brightness(im).enhance({'lamina-halving': 1.06, 'mirador': 1.16}.get(k, 1)), nombre, calidad)
