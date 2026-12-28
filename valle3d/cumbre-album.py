"""(768) Las tiras de los tres de la cumbre y del cronista del álbum, de los PNG de `cumbre-album.mjs`: `python3 cumbre-album.py <carpeta>` (necesita Pillow).
Cada cuadro es la foto entera (foto-cima-*, foto-album-*) sin nada más que el oso: aquí se recorta por donde dice styles.css (.vg-guia, .po-escribe…).
Y `capitulos.webp`, los tres dibujitos de los capítulos del Anuario: el camino, que no cambia, los tres hermanos y el guía en su mesa."""
import glob
import os
import sys

from PIL import Image

DE = sys.argv[1]
APP = os.environ.get('FOTOS_A', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../app/static'))
# Dónde va cada tira sobre su foto, en % de ella: la izquierda, el fondo y el ancho; después, sus medidas y su calidad.
CAJAS = {
    'cima-guia': (34.46, 9.88, 32.47, 104 / 134, (312, 402), 76), 'cima-camisita': (20.2, 7.91, 28.09, 104 / 134, (270, 348), 76),
    'cima-chiquitin': (53.06, 8.15, 23.51, 104 / 134, (226, 291), 76), 'cronista': (14.69, 4.29, 30.83, 122 / 108, (366, 324), 76),
}


def corta(im, clave):
    izquierda, fondo, ancho, forma, medida, _ = CAJAS[clave]
    w = im.width * ancho / 100
    x, y = im.width * izquierda / 100, im.height * (1 - fondo / 100)
    return im.crop((round(x), round(y - w / forma), round(x + w), round(y))).resize(medida, Image.LANCZOS)


def guarda(im, nombre, calidad, **más):
    """No pesa más que la que había: si se pasa, baja un poco la calidad."""
    ruta = os.path.join(APP, f'{nombre}.webp')
    tope = os.path.getsize(ruta) if os.path.exists(ruta) else 1 << 30
    while im.save(ruta, quality=calidad, method=6, **más) or (os.path.getsize(ruta) > tope and calidad > 50):
        calidad -= 2
    print(f'{nombre:24} {im.width} x {im.height}  {os.path.getsize(ruta)}  calidad {calidad}')


for nombre in sorted({os.path.basename(r).rsplit('-', 1)[0] for r in glob.glob(os.path.join(DE, 'c[ir]*-*.png'))}):
    clave = next(c for c in CAJAS if nombre.startswith(c))
    cuadros = [corta(Image.open(r).convert('RGBA'), clave) for r in sorted(glob.glob(os.path.join(DE, f'{nombre}-[0-9]*.png')))]
    an, al = cuadros[0].size
    tira = Image.new('RGBA', (an * len(cuadros), al))
    for i, c in enumerate(cuadros):
        tira.paste(c, (an * i, 0))
    guarda(tira, nombre, CAJAS[clave][5], alpha_quality=60)

# Los tres dibujitos del Anuario: el del camino se queda; los hermanos salen de su postal de la floración y el guía, de la portada del álbum.
ruta = os.path.join(APP, 'capitulos.webp')
if os.path.exists(ruta):
    tira, familia, mesa = (Image.open(os.path.join(APP, n)).convert('RGB') for n in ('capitulos.webp', 'foto-familia-flor.webp', 'foto-album-oro.webp'))
    w = round(familia.width * .46)
    x, y = round(familia.width * .255), familia.height - round(w / 1.6)
    tira.paste(familia.crop((x, y, x + w, y + round(w / 1.6))).resize((240, 150), Image.LANCZOS), (240, 0))
    i, f, a, forma, *_ = CAJAS['cronista']
    guia = Image.open(os.path.join(APP, 'cronista-guia-rojo.webp')).convert('RGBA').crop((0, 0, 366, 324))
    w = round(mesa.width * a / 100)
    x, y = round(mesa.width * i / 100), round(mesa.height * (1 - f / 100) - w / forma)
    guia = guia.resize((w, round(w / forma)), Image.LANCZOS)
    mesa.paste(guia, (x, y), guia)
    w = round(mesa.width * .34)
    x -= round(mesa.width * .012)
    tira.paste(mesa.crop((x, mesa.height - round(w / 1.6), x + w, mesa.height)).resize((240, 150), Image.LANCZOS), (480, 0))
    guarda(tira, 'capitulos', 76)
