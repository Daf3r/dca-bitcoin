"""Los stickers del pueblo (605): `node retratos.mjs stickers.json <carpeta>` y `python3 stickers.py <carpeta>` (necesita Pillow).
Cada uno mide 512 × 512 con el fondo transparente, que es lo que piden los chats: el oso, su frase debajo con la letra de la app y un canto
blanco alrededor de los dos, para que se lea sobre cualquier fondo. Salen en `app/static/sticker-….webp`, y juntos y chicos en `stickers.webp`, para elegir; la lista está en `stickers.js`."""
import json
import os
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

AQUI = os.path.dirname(os.path.abspath(__file__))
APP = os.environ.get('FOTOS_A', os.path.join(AQUI, '../app/static'))
LADO, K = 512, 2  # se arma al doble y se reduce
CANTO, AIRE = 10, 7  # el canto blanco y lo que queda libre hasta la orilla
TINTA, PAPEL = (15, 70, 84), (255, 253, 247)


def letra(alto):
    f = ImageFont.truetype(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../app/static/fonts/fraunces.woff2'), alto)
    f.set_variation_by_axes([700])
    return f


def texto(frase, ancho):
    """La frase, tan grande como quepa en ese ancho."""
    alto = 74 * K
    while (caja := letra(alto).getbbox(frase))[2] - caja[0] > ancho:
        alto -= 1
    im = Image.new('RGBA', (caja[2] - caja[0] + 4, caja[3] - caja[1] + 4))
    ImageDraw.Draw(im).text((2 - caja[0], 2 - caja[1]), frase, font=letra(alto), fill=TINTA)
    return im


def sticker(oso, frase, corta):
    libre = (LADO - 2 * (CANTO + AIRE)) * K
    t = texto(frase, libre)
    oso = oso.crop(oso.getbbox())
    if corta:  # el hilo del pescador baja más que sus botas: se acaba con ellas
        fila = oso.crop((0, 0, round(oso.width * .8), oso.height)).getbbox()[3]
        oso = oso.crop((0, 0, oso.width, fila))
    alto = libre - t.height - 5 * K
    e = min(libre / oso.width, alto / oso.height)
    oso = oso.resize((round(oso.width * e), round(oso.height * e)), Image.LANCZOS)
    n = LADO * K
    dentro, arriba = Image.new('RGBA', (n, n)), (n - oso.height - 5 * K - t.height) // 2
    dentro.alpha_composite(oso, ((n - oso.width) // 2, arriba))
    dentro.alpha_composite(t, ((n - t.width) // 2, arriba + oso.height + 5 * K))
    # El canto: la silueta de todo, ensanchada en redondo.
    a = dentro.getchannel('A').point(lambda v: 255 if v > 90 else 0)
    gordo = a.filter(ImageFilter.GaussianBlur(CANTO * K / 2)).point(lambda v: min(255, max(0, (v - 5) * 24)))
    fondo = Image.new('RGBA', (n, n), PAPEL + (0,))
    sombra = Image.new('RGBA', (n, n), (40, 52, 60, 0))
    sombra.putalpha(ImageChops.offset(gordo, 0, 2 * K).filter(ImageFilter.GaussianBlur(2 * K)).point(lambda v: v * 34 // 100))
    fondo.putalpha(gordo)
    sombra.alpha_composite(fondo)
    sombra.alpha_composite(dentro)
    return sombra.resize((LADO, LADO), Image.LANCZOS)


CHICO, COLUMNAS = 176, 6
pesan, lista = [], json.load(open(os.path.join(AQUI, 'stickers.json')))
hoja = Image.new('RGBA', (CHICO * COLUMNAS, CHICO * -(-len(lista) // COLUMNAS)))
for i, x in enumerate(lista):
    ruta = os.path.join(APP, f"sticker-{x['nombre']}.webp")
    oso = Image.open(os.path.join(sys.argv[1], x['nombre'] + '.png')).convert('RGBA')
    s = sticker(oso, x['frase'], x.get('corta'))
    hoja.paste(s.resize((CHICO, CHICO), Image.LANCZOS), (i % COLUMNAS * CHICO, i // COLUMNAS * CHICO))
    if x['nombre'] == 'yo-tambien':  # el emblema del botón
        oso = oso.crop(oso.getbbox())
        lado = round(oso.width * 1.02)
        cara = Image.new('RGBA', (lado, lado))
        cara.alpha_composite(oso.crop((0, 0, oso.width, min(lado, oso.height))), ((lado - oso.width) // 2, 0))
        cara.resize((132, 132), Image.LANCZOS).save(os.path.join(APP, 'foto-mini-stickers.webp'), quality=84, method=6)
    s.save(ruta, quality=84, method=6, alpha_quality=90)
    pesan.append(os.path.getsize(ruta) // 1024)
hoja.save(os.path.join(APP, 'stickers.webp'), quality=80, method=6, alpha_quality=80)
print(len(pesan), 'stickers · el mayor,', max(pesan), 'KB · en total,', sum(pesan), 'KB')
