"""Arma las láminas de la ola, los pinares y la tortuga con las fotos sueltas.
python3 laminas.py <lámina> <carpeta de las fotos> [carpeta de salida; si no, pagina/img]
Cómo se saca cada carpeta de fotos, en LA-MONTANA.md, «Dónde se quedó». Sin argumentos, dice las láminas que hay."""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

LETRA = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'


def hoja(columnas, ancho, alto, fotos, calidad=82):
    """Una rejilla: cada foto se recorta por el centro. `fotos`: nombre, o (nombre, título)."""
    con = isinstance(fotos[0], tuple)
    return {'c': columnas, 'w': ancho, 'h': alto, 'fotos': [f if con else (f, '') for f in fotos], 'q': calidad, 'titulo': 30 if con else 0}


def de(prefijo, nombres, final=''):
    return [f'{prefijo}{n}{final}' for n in nombres.split()]


LAMINAS = {
    'ola-paradas': hoja(2, 760, 396, de('o-p-', 'camarote brocha velero foca tempano carambano ballena botadura', '-dia')),
    'ola-sitios': hoja(3, 640, 360, [*de('o-s-', 'plaza escuela tu cumbre milpa laguna playa tren cueva gira maqueta', '-dia'), 'dia']),
    'ola-fiestas': hoja(3, 640, 360, de('o-f-', 'navidad nuevo santa pascua agosto patria difuntos meta navidad-dia')),
    'ola-plazas': hoja(2, 760, 428, de('o-f-', 'navidad nuevo santa pascua agosto patria difuntos meta', '-plaza'), 80),
    'ola-medianas': hoja(3, 640, 360, de('o-f-m-', 'boda cruz cumple mercado fogata funcion cine')),
    'ola-hermanos': hoja(3, 640, 360, de('', 'despiertan saludan lomo foca cartero comen siesta gato atardecer cuento vacia')),
    'ola-dia': hoja(2, 900, 375, de('dia-', 'caldo-alba hielo velas carrera siesta bote boyas caldo cuentos lluvia mercado misa'), 80),
    'pinares-dia': hoja(2, 900, 375, [(f'dia-{n}', t) for n, t in [
        ('te-alba', 'Amanece: té y tambor bajito'), ('carga', 'Llega la carga; en la escuela, clase'), ('papel', 'Se hace el papel de las ventanas'), ('papalotes', 'Papalotes a la salida'),
        ('siesta', 'Siesta: té y piñones'), ('viga', 'La carpintera cepilla una viga'), ('faroles', 'Se encienden los faroles'), ('te-noche', 'Té de la noche y música'),
        ('cuentos', 'Cuentos'), ('lluvia', 'Con lluvia'), ('mercado', 'Sábado: mercado'), ('misa', 'Domingo')]], 80),
    'pinares-tu': hoja(1, 1500, 560, [('tu-dia', '«Tú»: sube a encender la torre'), ('tu-noche', 'De noche alumbra su farol'), ('bichos', 'La grulla de los estanques, el tejoncito y el mueble de música')], 80),
}
# Los diez de los pinares, con cuatro cuadros de su gesto cada uno (de `pinares-gestos.mjs`).
DIEZ = [('farolera', 'Alza el farol'), ('pinonero', 'Cierne los piñones'), ('porteador', 'Apoya la carga y se seca la frente'), ('puentera', 'Mira lejos y revisa la soga'), ('arrocero', 'Enseña su brote de arroz'),
        ('tetera', 'Sirve el té'), ('papelera', 'Levanta la hoja al sol'), ('carpintera', 'Revisa el filo del cepillo'), ('tamborero', 'Toca el tambor'), ('papalote', 'Suelta hilo')]


def tortuga(letra, titulo, carpeta, salida):
    """Una composición en una hoja: día y noche a la izquierda, el teléfono al lado, y abajo por detrás y el camino."""
    from os.path import join
    foto = lambda n, w, h: recorta(join(carpeta, f'{letra}-{n}.png'), w, h)
    G, W, T = 8, 1200, 44
    o = Image.new('RGB', (W + G + 630, T + 675 * 2 + G * 2 + 520), '#ffffff')
    for n, x, y, w, h in [('dia', 0, T, W, 675), ('noche', 0, T + 675 + G, W, 675), ('tel', W + G, T, 630, 675 * 2 + G), ('atras', 0, T + 675 * 2 + G * 2, 915, 520), ('camino', 923, T + 675 * 2 + G * 2, 915, 520)]:
        o.paste(foto(n, w, h), (x, y))
    ImageDraw.Draw(o).text((4, 8), titulo, fill='#17303a', font=ImageFont.truetype(LETRA, 24))
    ruta = join(salida, f'tortuga-{letra}.webp')
    o.save(ruta, quality=82, method=6)
    print(ruta, o.size, os.path.getsize(ruta) // 1024, 'KB')


TORTUGAS = {'tortuga-a': ('a', 'Boceto · Tortuga A · La caminante'), 'tortuga-b': ('b', 'Boceto · Tortuga B · La del arrecife')}


def recorta(ruta, w, h):
    i = Image.open(ruta).convert('RGB')
    k = max(w / i.width, h / i.height)
    i = i.resize((round(i.width * k), round(i.height * k)), Image.LANCZOS)
    x, y = (i.width - w) // 2, (i.height - h) // 2
    return i.crop((x, y, x + w, y + h))


def arma(nombre, fotos, salida):
    letra = ImageFont.truetype(LETRA, 17)
    if nombre == 'pinares-gente-2':
        w, h, g = 228, 258, 10
        o = Image.new('RGB', (8 * w + g, 5 * (h + 30) + 4 * g), '#fffaf0')
        d = ImageDraw.Draw(o)
        for k, (quien, t) in enumerate(DIEZ):
            x, y = (k % 2) * (4 * w + g), (k // 2) * (h + 30 + g)
            d.text((x + 8, y + 5), t, fill='#33231d', font=letra)
            for i, c in enumerate((1, 3, 5, 7)):
                o.paste(Image.open(f'{fotos}/{quien}-{c}.png').convert('RGB').resize((w, h), Image.LANCZOS), (x + i * w, y + 30))
        q = 82
    else:
        L = LAMINAS[nombre]
        c, w, h, t, q, g = L['c'], L['w'], L['h'], L['titulo'], L['q'], 8
        filas = -(-len(L['fotos']) // c)
        o = Image.new('RGB', (c * w + (c + 1) * g, filas * (h + t) + (filas + 1) * g), '#fffaf0')
        d = ImageDraw.Draw(o)
        for k, (f, titulo) in enumerate(L['fotos']):
            x, y = g + (k % c) * (w + g), g + (k // c) * (h + t + g)
            if titulo:
                d.text((x + 8, y + 5), titulo, fill='#33231d', font=letra)
            o.paste(recorta(f'{fotos}/{f}.png', w, h), (x, y + t))
    ruta = f'{salida}/{nombre}.webp'
    o.save(ruta, quality=q, method=6)
    print(ruta, o.size, os.path.getsize(ruta) // 1024, 'KB')


if __name__ == '__main__':
    TODAS = [*LAMINAS, 'pinares-gente-2', *TORTUGAS]
    if len(sys.argv) < 3 or sys.argv[1] not in TODAS:
        sys.exit(f'{__doc__}\nLáminas: {", ".join(TODAS)}')
    nombre, fotos, salida = sys.argv[1], sys.argv[2].rstrip('/'), sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pagina/img')
    if nombre in TORTUGAS:
        tortuga(*TORTUGAS[nombre], fotos, salida)
    else:
        arma(nombre, fotos, salida)
