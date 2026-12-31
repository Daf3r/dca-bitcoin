"""(656) Revela los PNG de `todas.mjs` para un mapa: `MUNDO=reino python3 todas.py <carpeta> [--mira]`. Necesita Pillow y numpy; no corre en producción.

Pasa cada guion de revelado sobre una copia de app/static y guarda en app/static/<mundo>/ solo las fotos que de verdad cambian: las demás son la misma en los dos mapas y el
servidor da la de siempre. Las láminas cuyo sitio sale de su propia foto (las del libro, «El pueblo» y el portón) dejan sus medidas en app/static/<mundo>/medidas.css.
Con `--unas` revela solo los PNG que haya en la carpeta y no toca las demás fotos; sirve también para el valle de siempre, con `MUNDO=` vacío (760).
Con `--mira` no guarda nada: dice qué cambiaría. Con `--solo fotos-sellos.py,capas.py` repite solo esos guiones sobre lo ya revelado."""
import glob
import json
import os
import re
import shutil
import subprocess
import sys

import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
STATIC = os.path.join(AQUI, '../app/static')
MUNDO, DE, MIRA, UNAS = os.environ['MUNDO'], os.path.abspath(sys.argv[1]), '--mira' in sys.argv, '--unas' in sys.argv
SOLO = sys.argv[sys.argv.index('--solo') + 1].split(',') if '--solo' in sys.argv else None
DEL_MUNDO, COPIA = os.path.join(STATIC, MUNDO), os.path.join(DE, 'app')
GUIONES = [['fotos.py'], ['fotos-red.py'], ['fotos-sellos.py'], ['fotos-sellos.py', 'fechas'], ['porton.py'], ['laminas.py'], ['vivas.py'], ['medallas.py'], ['cerros.py'], ['letrero.py'], ['letrero-prado.py'], ['luna.py'], ['reloj.py'],
           ['farolitos.py'], ['bordes.py'], ['piezas.py'], ['stickers.py'], ['fija.py'], ['equipo.py'], ['capas.py']]
# Lo que es lo mismo en los dos mapas aunque al repetirlo caiga un punto más allá: un oso de la familia, el pino, el trencito o un farol, solos. Se queda la de siempre.
IGUALES = re.compile(r"""(?x)^(oso-(saludan|duermen|celebra|confundido|duerme|lee|sella|cobija|invita|farolero|peque|carga|llega)(-.*)?|farolero|sticker-(ya-voy|abrazo|ji-ji|perdon|feliz-navidad)
    |(lamina|viva)-(campamento-3|cumbre-[234]|torre-[23]|nocturno-0)|foto-cuarto-sol
    |recuerdos|foto-(farolitos-orilla|gal-rio|minicab|peces|reloj|ruta-brujula|tren-loco-(dia|noche))
    |foto-pueblo-(casa-(farolitos|flores|gato|guia|huerto|juguete|perro)|escuela-(aspas|lee)|mercado-(horno|mochila|vapor)|plaza-(bici|camisita|chiquitin|guia|guia-gorro|halving|millon|pino|posada|tren.*)))$""")

if MUNDO == 'reino':  # (879) las lomas y el llano de «Próxima parada», en el reino, son los del valle; en el remendado, sus pinos son otros
    IGUALES = re.compile(IGUALES.pattern.rstrip()[:-2] + r'|foto-(cerro-(loma|cerro|pico)|llano)-.*)$')


def distinta(a, b):
    """Cuánto cambia una foto, en % de sus puntos. La compresión mueve un poco cada punto: eso no cuenta."""
    if a.size != b.size:
        return 100
    x, y = (np.asarray(i.convert('RGBA')).astype(np.int16) for i in (a, b))
    x, y = (q[..., :3] * (q[..., 3:] / 255) + 127 * (1 - q[..., 3:] / 255) for q in (x, y))
    return float((np.abs(x - y).max(-1) > 26).mean() * 100)


DICHO, dicho, antes = os.path.join(DE, 'dicho.json'), {}, {}
if SOLO:
    dicho, antes = json.load(open(DICHO))
else:
    shutil.rmtree(COPIA, ignore_errors=True)
    os.makedirs(COPIA)
    for f in glob.glob(os.path.join(STATIC, '*.webp')):
        antes[os.path.basename(f)] = os.path.getmtime(shutil.copy2(f, COPIA))  # con su fecha: lo que un guion escriba será más nuevo
for guion, *op in GUIONES:
    if SOLO and guion not in SOLO:
        continue
    orden = [sys.executable, os.path.join(AQUI, guion), *([os.path.join(DE, 'pueblo.json')] if guion == 'capas.py' else []), DE, *([os.path.join(DE, 'equipo.json')] if guion == 'equipo.py' else []), *op]
    r = subprocess.run(orden, capture_output=True, text=True, env={**os.environ, 'FOTOS_A': COPIA})
    dicho[guion] = r.stdout
    json.dump([dicho, antes], open(DICHO, 'w'))
    falta = r.returncode and r.stderr.strip().splitlines()[-1]
    if not (UNAS and falta and 'FileNotFoundError' in falta):  # con `--unas`, a un guion le pueden faltar todas las suyas
        print('✗' if falta else '✓', ' '.join([guion, *op]), falta or '')

if UNAS:
    van = []
    for n in sorted(os.path.basename(f) for f in glob.glob(os.path.join(COPIA, '*.webp'))):
        ruta, suya = os.path.join(COPIA, n), os.path.join(DEL_MUNDO, n)
        if antes.get(n) == os.path.getmtime(ruta) or (MUNDO and IGUALES.match(n[:-5])):
            continue
        de_siempre = Image.open(os.path.join(STATIC, n)) if n in antes else None
        propia = not MUNDO or de_siempre is None or distinta(de_siempre, Image.open(ruta)) > 0.35
        if propia and os.path.exists(suya) and distinta(Image.open(suya), Image.open(ruta)) <= 0.35:
            continue  # sigue igual
        if not propia and not os.path.exists(suya):
            continue  # nunca tuvo la suya
        van.append(n if propia else f'{n} (ya es la de siempre)')
        if MIRA:
            continue
        if propia:
            shutil.copyfile(ruta, suya)
        elif os.path.exists(suya):
            os.remove(suya)
    print(f'{len(van)} fotos:', ', '.join(van))
    sys.exit()

cambian, nuevas_fotos, pesa = [], [], 0
os.makedirs(DEL_MUNDO, exist_ok=True)
for n in sorted(os.path.basename(f) for f in glob.glob(os.path.join(COPIA, '*.webp'))):
    ruta, suya = os.path.join(COPIA, n), os.path.join(DEL_MUNDO, n)
    if antes.get(n) == os.path.getmtime(ruta) or IGUALES.match(n[:-5]):
        if not MIRA and os.path.exists(suya):
            os.remove(suya)
        continue  # nadie la ha tocado, o es la misma
    cuanto = 100 if n not in antes else distinta(Image.open(os.path.join(STATIC, n)), Image.open(ruta))
    if cuanto > 0.35:
        cambian.append((n, cuanto))
        pesa += os.path.getsize(ruta)
        if os.path.exists(suya) and distinta(Image.open(suya), Image.open(ruta)) <= 0.35:
            continue  # (879) la suya de hoy se ve igual: no se guarda otra
        nuevas_fotos.append(n)
        if not MIRA:
            shutil.copyfile(ruta, suya)
    elif not MIRA and os.path.exists(suya):
        os.remove(suya)
json.dump(dict(cambian), open(os.path.join(DE, 'cambian.json'), 'w'), indent=0)
print(f'{len(cambian)} fotos son propias del mapa, {pesa / 1e6:.1f} MB; {len(nuevas_fotos)} cambian')

# Las medidas: solo las reglas que dicen otra cosa que styles.css.
hoja = open(os.path.join(STATIC, 'styles.css'), encoding='utf-8').read()
reglas = [r for g in ('capas.py', 'vivas.py') for r in dicho[g].splitlines() if r.startswith('.')]
reglas = [r.split(' /*')[0].strip() for r in reglas]
suyas = {n for n, _ in cambian}
for n in sorted(suyas):
    if n.startswith('lamina-') and re.search(rf'\.{n[:-5]} {{ aspect-ratio', hoja):
        an, al = Image.open(os.path.join(COPIA, n)).size
        reglas.append(f'.{n[:-5]} {{ aspect-ratio: {an}/{al}; }}')
nuevas = []
for r in reglas:
    corta = r.rsplit(' }', 1)[0]
    if corta in hoja or not any(n[:-5].replace('foto-pueblo-', '').replace('viva-', '').replace('lamina-', '') in r for n in suyas):
        continue
    nuevas.append(re.sub(r' background-image: url\([^)]*\);', '', r))
# (692) Los lugares que solo tiene este mapa: el valle no conoce esas fotos, así que sus reglas (las mismas ocho de `.foto-lugar-…`) van con las suyas.
propios = os.path.join(AQUI, f'orilla-{MUNDO}.json')
for n in (t['nombre'] for t in json.load(open(propios)) if 'cada' in t) if os.path.exists(propios) else ():
    for hora, si in (('dia', ''), ('amanecer', '[data-cielo="amanecer"]'), ('atardecer', '[data-cielo="atardecer"]'), ('noche', '[data-cielo="noche"]')):
        for luces, y in (('', ''), ('-navidad', '[data-navidad]')):
            nuevas.append(f'{f"html{y}{si} " if y + si else ""}.{n} {{ background-image: url("{n}-{hora}{luces}.webp"); }}')
# (852) Y los animales que solo hay en él.
fauna = os.path.join(AQUI, f'fauna-{MUNDO}.json')
for t in json.load(open(fauna)) if os.path.exists(fauna) else ():
    nuevas.append(f'.{t["nombre"]} {{ background-image: url("{t["nombre"]}.webp"); }}')
if not MIRA:
    with open(os.path.join(DEL_MUNDO, 'medidas.css'), 'w', encoding='utf-8') as f:
        f.write(f'/* (656) Lo que en este mapa mide otra cosa, porque sale de su foto. Lo escribe valle3d/todas.py; el servidor lo pone al final de styles.css. */\n' + '\n'.join(nuevas) + '\n')
print(f'{len(nuevas)} medidas distintas')
print(dicho['porton.py'])
