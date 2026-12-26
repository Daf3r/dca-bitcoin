"""El portón de la entrada (506): `node postales.mjs porton.json <carpeta>` da el marco (-0) y las hojas (-1), y las tomas `foto-entrada-*` de
tomas.json, el valle de detrás. `python3 porton.py <carpeta>` saca la foto cerrada y las dos láminas con que se abre. La foto es la suma de las
otras: al abrir no salta nada. Imprime dónde caen las hojas, en % de la foto, para `--pt-*` en styles.css. Necesita Pillow."""
import os
import sys

from PIL import Image, ImageEnhance

APP = os.environ.get('FOTOS_A', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../app/static'))
LUZ = {'dia': (1, 1), 'tarde': (1.04, 1), 'noche': (1.14, 1.02)}  # la misma que la foto de detrás (fotos.py)


def viva(foto, hora):
    a = foto.getchannel('A')
    foto = ImageEnhance.Color(ImageEnhance.Brightness(foto.convert('RGB')).enhance(LUZ[hora][0])).enhance(LUZ[hora][1])
    foto.putalpha(a)
    return foto


for f in ('', 'alta-'):
    for hora in LUZ:
        abre = lambda n: viva(Image.open(os.path.join(sys.argv[1], f'{n}.png')).convert('RGBA'), hora)  # noqa: B023
        fondo, marco, hojas = abre(f'foto-entrada-{f}{hora}'), abre(f'porton-{f}{hora}-0'), abre(f'porton-{f}{hora}-1')
        todo = Image.alpha_composite(Image.alpha_composite(fondo, hojas), marco).convert('RGB')
        todo.save(os.path.join(APP, f'foto-porton-{f}{hora}.webp'), quality=70, method=6)
        x0, y0, x1, y1 = hojas.getchannel('A').point(lambda v: 255 * (v > 8)).getbbox()
        w, h = hojas.size
        print(f, hora, [round(v, 3) for v in (x0 / w * 100, y0 / h * 100, (x1 - x0) / w * 100, (y1 - y0) / h * 100)])
        hojas.crop((x0, y0, x1, y1)).save(os.path.join(APP, f'porton-hojas-{f}{hora}.webp'), quality=70, alpha_quality=80, method=6)
        marco.save(os.path.join(APP, f'porton-marco-{f}{hora}.webp'), quality=66, alpha_quality=70, method=6)
