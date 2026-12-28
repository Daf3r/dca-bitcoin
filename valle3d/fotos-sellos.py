"""De los PNG de `retratos.mjs sellos.json`, `postales.mjs firmas.json` y `VISITA=1 lugares.mjs` a las láminas de la app (498): `python3 fotos-sellos.py <carpeta con los PNG>` (necesita Pillow).
Con `fechas` detrás, solo las postales por fecha, de `postales.mjs fechas.json`. Con `lugares`, solo las firmas de la franja.

Cada lámina junta sus piezas en una fila de celdas iguales; el CSS («Campamento 498») elige la suya con `background-position`."""
import os
import sys

from PIL import Image, ImageEnhance

AQUI = os.path.dirname(os.path.abspath(__file__))
APP = os.environ.get('FOTOS_A', os.path.join(AQUI, '../app/static'))
DE = sys.argv[1]
DIAS = 'nuevo flor amistad santa madre pizza padre feria patria nino difuntos mercado cumple libro millon halving'.split()


def viva(foto: Image.Image, color=1.16, contraste=1.05) -> Image.Image:
    """El estudio aclara los tonos fuertes: aquí vuelven, sin tocar la transparencia."""
    alfa = foto.getchannel('A')
    foto = ImageEnhance.Contrast(ImageEnhance.Color(foto.convert('RGB')).enhance(color)).enhance(contraste)
    foto.putalpha(alfa)
    return foto


def lee(nombre: str, an: int, al: int | None = None, **k) -> Image.Image:
    foto = Image.open(os.path.join(DE, f'{nombre}.png')).convert('RGBA')
    return viva(foto.resize((an, al or round(an * foto.height / foto.width)), Image.LANCZOS), **k)


def guarda(foto: Image.Image, nombre: str, calidad: int, tope: int = 0) -> None:
    """Con «tope» (en KB), baja la calidad de a poco hasta que quepa."""
    ruta = os.path.join(APP, f'{nombre}.webp')
    foto.save(ruta, quality=calidad, alpha_quality=90, method=6)
    while tope and calidad > 40 and os.path.getsize(ruta) > tope * 1024:
        calidad -= 4
        foto.save(ruta, quality=calidad, alpha_quality=90, method=6)
    print(f'{nombre}: {foto.width} × {foto.height}, {os.path.getsize(ruta) / 1024:.1f} KB')


def fila(piezas: list[Image.Image], nombre: str, calidad: int) -> None:
    an, al = piezas[0].size
    hoja = Image.new('RGBA', (an * len(piezas), al))
    for i, p in enumerate(piezas):
        hoja.paste(p, (an * i + (an - p.width) // 2, (al - p.height) // 2))
    guarda(hoja, nombre, calidad)


def cumbre(an: int) -> Image.Image:
    """El pico nevado de Historia (cerros.mjs) con la bandera plantada en la punta."""
    pico = Image.open(os.path.join(APP, 'foto-cerro-pico-a-dia.webp')).convert('RGBA')
    pico = pico.crop(pico.getbbox())
    hoja, k = Image.new('RGBA', (640, 640)), 600 / pico.width
    pico = pico.resize((600, round(pico.height * k)), Image.LANCZOS)
    alfa, y = pico.getchannel('A'), 640 - pico.height
    x = next(sum(l) // len(l) for f in range(pico.height) if (l := [q for q in range(600) if alfa.getpixel((q, f)) > 160]))
    b = viva(Image.open(os.path.join(DE, 'bandera.png')).convert('RGBA')).resize((112, 280), Image.LANCZOS)
    b = b.crop(b.getbbox())
    hoja.paste(b, (20 + x - 6, y - 190), b)
    hoja.alpha_composite(pico, (20, y))
    return hoja.resize((an, an), Image.LANCZOS)


def celda(foto: Image.Image, an: int, al: int) -> Image.Image:
    """La pieza, centrada en su celda y sin salirse de ella."""
    k = min(an / foto.width, al / foto.height, 1)
    if k < 1:
        foto = foto.resize((round(foto.width * k), round(foto.height * k)), Image.LANCZOS)
    hoja = Image.new('RGBA', (an, al))
    hoja.paste(foto, ((an - foto.width) // 2, (al - foto.height) // 2))
    return hoja


def firmas_lugares(hora: str) -> None:
    """(788) El recorte de las cinco visitas, también cuando se repite la franja por su cuenta."""
    lugares = {'faro': 'faro', 'mirador': 'nido', 'estacion': 'tren', 'jardin': 'cristal', 'molino': 'molino'}
    for firma, lugar in lugares.items():
        toma = Image.open(os.path.join(DE, f'foto-visita-{lugar}-{hora}.png')).convert('RGB')
        guarda(toma.crop((0, 12, 1544, 784)).resize((960, 480), Image.LANCZOS), f'foto-firma-{firma}-{hora}', 78)


if 'lugares' in sys.argv[2:]:
    for h in ('dia', 'noche'):
        firmas_lugares(h)
    sys.exit()

if 'fechas' in sys.argv[2:]:
    # Una foto por escena de la postal por fecha y de los tres programas de la sala (estaciones-tv.js).
    for f in sorted(os.listdir(DE)):
        if f.startswith('fecha-') and f.endswith('.png'):
            guarda(Image.open(os.path.join(DE, f)).convert('RGB').resize((960, 541), Image.LANCZOS), f'foto-{f[:-4]}', 62, 60)
    sys.exit()

# El calendario: una celda por fiesta, en el orden de DIAS. La del millón es su medalla.
fila([celda(lee('medalla-millon', 111), 128, 128) if d == 'millon' else lee(f'dia-{d}', 128) for d in DIAS], 'dias', 84)
fila([lee(f'lacre-{k}', 224) for k in ('roja', 'oromonte', 'oro', 'huella')], 'lacres', 84)
fila([lee(f'semana-{k}', 208, color=1.22) for k in (0, 1, 2, 3, 'extra')], 'semanas', 84)
fila([celda(lee(f'carta-{k}', 224), 224, 196) for k in ('etapa', 'fecha', 'abierta')], 'cartas', 84)
# La misma carta, por capas: la hoja sube entre el fondo y el frente, y las dos mitades del lacre se separan.
fila([lee(f'carta-{k}', 288) for k in ('fondo', 'hoja', 'frente', 'izq', 'der')], 'carta-abre', 82)
for k in ('millon', 'halving'):
    guarda(lee(f'medalla-{k}', 220, color=1.24, contraste=1.1), f'foto-medalla-{k}', 86)
fila([cumbre(192), *[celda(lee(k, 192), 192, 192) for k in ('escarapela', 'postales')]], 'recuerdos', 84)
fila([lee(f'piedras-{i}', 112) for i in range(1, 6)], 'piedras', 84)
fila([lee(f'arbol-{i}', 208) for i in range(4)], 'aniversarios', 82)

# La cabaña que dejan los años anteriores en «Las cumbres del año».
guarda(lee('casita', 160), 'foto-casita', 84)

# El libro de firmas: el refugio de cada campamento, de día si ya se llegó y de noche si todavía no. Cinco son los lugares de «Próxima parada».
CASAS = ('cabana', 'observatorio', 'biblioteca', 'reloj', 'puente', 'planetario', 'sol')
for h in ('dia', 'noche'):
    for c in CASAS:
        guarda(Image.open(os.path.join(DE, f'firma-{c}-{h}.png')).convert('RGB').resize((960, 480), Image.LANCZOS), f'foto-firma-{c}-{h}', 62)
    firmas_lugares(h)
