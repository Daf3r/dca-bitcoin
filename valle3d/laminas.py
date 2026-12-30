"""Las láminas del libro que se abre (485): `node postales.mjs libro.json <carpeta>` y `python3 laminas.py <carpeta>` (necesita Pillow).
De cada PNG con fondo transparente saca lo que hay, le quita los pedacitos sueltos y le pone el canto de papel. Al terminar dice el tamaño de
cada una: va en styles.css (.lamina-…); su sitio en la página, en libro-abierto.js."""
import os
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFilter

APP = os.environ.get('FOTOS_A', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../app/static'))
CANTO = 6
# Con -1, un actor que se corta por abajo. Qué parte del alto se usa (de arriba abajo, en píxeles de la toma, de 760) y cuánto se redondea arriba. La del fondo es la primera; las otras pueden redondearse
# después de limpiarlas (el cuarto número) y acabar antes por la derecha (el quinto).
CORTES = {
    'primera': [(70, 640, 150), (0, 620, 0), (0, 752, 0), None],
    'campamento': [(20, 712, 150), (0, 760, 0), None, None],
    'torre': [(40, 712, 150), (0, 760, 0, 0, 1216), None, None],
    'cumbre': [(60, 620, 150), (0, 760, 0), None, None, None],
    'sendero': [(60, 600, 150), (120, 760, 0, 110), None],
    'muelle': [(0, 470, 150), (0, 745, 0), (0, 636, -1)],
    'tren': [(0, 560, 150), (0, 745, 0), None, (0, 745, 0)],  # el tren llega hasta el pie de su lámina, para que quede a la altura del puente
    'racha': [(40, 640, 150), (0, 760, 0)],
    'nocturno': [None],
    'lluvia': [(0, 520, 150), (0, 740, 0), None],
    'bosque': [(0, 560, 150), (24, 500, 0, 90), None],
    'carta': [(0, 520, 150), (0, 740, 0), None],
}
# (692) En el mundo remendado, el taller empieza justo encima de su bandera: más arriba asoma un pedazo del cinturón.
if os.environ.get('MUNDO') == 'remiendo':
    CORTES['campamento'][1] = (150, 760, 0)
# (852) En la montaña tortuga, la pared del arrecife es más alta que el cielo de la página: se corta a su altura, con la esquina redonda.
if os.environ.get('MUNDO') == 'tortuga':
    CORTES['torre'][1] = (70, 760, 0, 110)


def sin_sueltos(im, parte=20):
    """Fuera lo que quedó cortado en el aire: solo se queda lo que mide al menos la vigésima parte de la pieza más grande (`parte`)."""
    k = 4
    chica = im.getchannel('A').resize((max(1, im.width // k), max(1, im.height // k))).point(lambda v: 255 if v > 40 else 0)
    manchas, queda = [], chica.copy()
    while (caja := queda.getbbox()) is not None:
        y = caja[1]
        x = next(x for x in range(caja[0], caja[2]) if queda.getpixel((x, y)))
        antes = queda.copy()
        ImageDraw.floodfill(queda, (x, y), 0)
        mancha = ImageChops.difference(antes, queda)
        manchas.append((mancha.histogram()[255], mancha))
    mayor = max(n for n, _ in manchas)
    limpia = Image.new('L', chica.size, 0)
    for n, m in manchas:
        if n * parte >= mayor:
            limpia = ImageChops.lighter(limpia, m)
    limpia = limpia.filter(ImageFilter.MaxFilter(3)).resize(im.size)
    im.putalpha(ImageChops.multiply(im.getchannel('A'), limpia.point(lambda v: 255 if v > 90 else 0)))
    return im


def papel(im):
    """El canto: un filo crema alrededor de lo recortado, menos por abajo, donde se pega a la página."""
    m = CANTO + 2
    g = Image.new('RGBA', (im.width + 2 * m, im.height + m))
    g.paste(im, (m, m))
    a = g.getchannel('A').point(lambda v: 255 if v > 110 else 0)
    for _ in range(CANTO):
        a = a.filter(ImageFilter.MaxFilter(3))
    fondo = Image.new('RGBA', g.size, '#fff6e2')
    fondo.putalpha(a.filter(ImageFilter.GaussianBlur(.8)))
    fondo.alpha_composite(g)
    return fondo


def arco(im, r):
    """Las esquinas de arriba, redondas."""
    m = Image.new('L', (im.width * 2, im.height * 2), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, m.width - 1, m.height + 2 * r), 2 * r, fill=255)
    im.putalpha(ImageChops.multiply(im.getchannel('A'), m.resize(im.size, Image.LANCZOS)))
    return im


if __name__ == '__main__':
    for nombre, cortes in CORTES.items():
        medidas = []
        for i, corte in enumerate(cortes):
            ruta = os.path.join(sys.argv[1], f'lamina-{nombre}-{i}.png')
            if not os.path.exists(ruta):
                continue
            im = Image.open(ruta).convert('RGBA')
            if corte:
                im = im.crop((0, corte[0], corte[4] if len(corte) > 4 else im.width, corte[1]))
            if corte and corte[2] > 0:
                im = arco(im, corte[2])
            else:
                if nombre == 'tren' and i == 3:  # (876) el humo, casi transparente, aquí es de papel: con cuerpo, y sus bocanadas son chicas y van sueltas
                    im.putalpha(im.getchannel('A').point(lambda v: 0 if v < 34 else min(255, round(v * 2.6))))
                im = sin_sueltos(im, 90 if nombre == 'tren' and i == 3 else 20)
                if corte and len(corte) > 3 and corte[3]:
                    im = arco(im, corte[3])
                x0, y0, x1, y1 = im.getbbox()
                if nombre == 'tren' and i == 3:
                    y1 = im.height
                # Las del medio conservan el ancho entero: así encajan unas con otras.
                im = im.crop((0, y0, im.width, y1) if corte and i and not corte[2] else (x0, y0, x1, y1))
            pieza = papel(im)
            if pieza.width > 1240:
                pieza = pieza.resize((1240, round(pieza.height * 1240 / pieza.width)), Image.LANCZOS)
            pieza.save(os.path.join(APP, f'lamina-{nombre}-{i}.webp'), quality=78 if i < 2 else 86, method=6, alpha_quality=90)
            medidas.append(list(pieza.size))
        print(nombre, medidas)
