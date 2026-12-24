"""Los iconos de la app, con el oso y el valle en 3D (campamento 499).

    cd valle3d
    node retratos.mjs icono.json CARPETA && node postales.mjs arranque.json CARPETA
    python iconos.py CARPETA
    node ../scripts/generar-arranque.mjs CARPETA     (las pantallas de arranque del iPhone, con la misma carpeta)

Necesita Pillow. El glifo de los avisos de Android (icon-insignia.png) sigue saliendo de scripts/generar-favicons.mjs: Android solo usa su silueta."""
import math
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

AQUI = Path(__file__).resolve().parent
ESTATICOS = AQUI.parent / "app" / "static"
CARPETA = Path(sys.argv[1])
SUAVE = Image.Resampling.LANCZOS


def abre(nombre: str) -> Image.Image:
    return Image.open(CARPETA / f"{nombre}.png").convert("RGBA")


def recorta(im: Image.Image) -> Image.Image:
    return im.crop(im.getchannel("A").point([0] * 24 + [255] * 232).getbbox())


def con_sombra(im: Image.Image, r: int, fuerza: float, dy: int) -> Image.Image:
    """El oso con un halo oscuro detrás, para que se despegue del paisaje también en pequeño."""
    o = Image.new("RGBA", im.size)
    a = im.getchannel("A").filter(ImageFilter.GaussianBlur(r)).point([min(255, round(v * fuerza)) for v in range(256)])
    o.paste((24, 14, 40, 255), (0, dy), a)
    o.alpha_composite(im)
    return o


def redondo(lado: int, r: float) -> Image.Image:
    m = Image.new("L", (lado * 4, lado * 4))
    ImageDraw.Draw(m).rounded_rectangle((0, 0, lado * 4 - 1, lado * 4 - 1), r * lado * 4, fill=255)
    return m.resize((lado, lado), SUAVE)


def icono(fondo: str, oso: Image.Image, ancho: float, x: float, y: float) -> Image.Image:
    """1024 × 1024. `ancho`: lo que mide el oso; `x`: su centro; `y`: su borde de arriba."""
    o = abre(fondo).resize((1024, 1024), SUAVE)
    w = round(1024 * ancho)
    h = round(oso.height * w / oso.width)
    capa = Image.new("RGBA", o.size)
    capa.paste(oso.resize((w, h), SUAVE), (round(1024 * x - w / 2), round(1024 * y)))
    o.alpha_composite(con_sombra(capa, 26, 0.75, 10))
    return o


def guarda(im: Image.Image, nombre: str, lado: int, esquinas: float = 0) -> None:
    o = im.resize((lado, lado), SUAVE)
    if esquinas:
        o.putalpha(redondo(lado, esquinas))
    else:
        o = o.convert("RGB")
    o.save(ESTATICOS / nombre, optimize=True)


oso = recorta(abre("icono-oso"))
app = icono("icono-tarde", oso, 0.7, 0.45, 0.27)
guarda(app, "icon-512.png", 512, 0.22)
guarda(app, "icon-192.png", 192, 0.22)
guarda(app, "apple-touch-icon.png", 180)
# Android recorta la «maskable» con la forma del teléfono: lo que importa va en el 80 % del centro.
guarda(icono("icono-tarde", oso, 0.58, 0.47, 0.335), "icon-maskable-512.png", 512)

# Los accesos directos del icono: el mismo oso con su pieza (piezas.webp) en un disco.
piezas = Image.open(ESTATICOS / "piezas.webp").convert("RGBA")
paso = piezas.width // 5
for nombre, k in (("anotar", 35), ("historia", 12), ("red", 27)):
    p = recorta(piezas.crop((k % 5 * paso, k // 5 * paso, (k % 5 + 1) * paso, (k // 5 + 1) * paso)))
    o = icono("icono-tarde", oso, 0.72, 0.38, 0.175)
    d = Image.new("RGBA", o.size)
    ImageDraw.Draw(d).ellipse((566, 566, 1002, 1002), fill="#0b3440", outline="#fff2ca", width=22)
    q = 316 / max(p.size)
    p = p.resize((round(p.width * q), round(p.height * q)), SUAVE)
    d.alpha_composite(p, (784 - p.width // 2, 784 - p.height // 2))
    o.alpha_composite(d)
    guarda(o, f"icon-{nombre}.png", 192, 0.22)

# El icono de la pestaña: la cara del oso con la luna de hoy, dorada el día que se compró (insignia.js elige cuál).
cara = recorta(abre("icono-cabeza"))
cara = cara.crop((0, 0, cara.width, round(cara.height * 0.8)))


def luna(k: int, oro: bool, lado: int = 384) -> Image.Image:
    """Las ocho fases, de nueva (0) a menguante (7), como en scripts/generar-favicons.mjs."""
    m = Image.new("RGBA", (lado, lado), "#ffb52e" if oro else "#fff0c2")
    r = lado / 2
    pix = Image.new("L", (lado, lado))
    d = ImageDraw.Draw(pix)
    for y in range(lado):
        b = math.sqrt(max(0, r * r - (y + 0.5 - r) ** 2))
        c = math.cos(k / 4 * math.pi) * b
        d.line((r + c, y, r + b, y) if k <= 4 else (r - b, y, r - c, y), fill=255)
    sombra = Image.new("RGBA", (lado, lado), "#7a4a12" if oro else "#3c4f74")
    disco = Image.new("L", (lado, lado))
    ImageDraw.Draw(disco).ellipse((0, 0, lado - 1, lado - 1), fill=255)
    o = Image.composite(m, sombra, pix)
    o.putalpha(disco)
    return o


def pestana(k: int, oro: bool) -> Image.Image:
    o = Image.new("RGBA", (1024, 1024))
    w = 960
    c = cara.resize((w, round(cara.height * w / cara.width)), SUAVE)
    o.alpha_composite(c, ((1024 - w) // 2, 1024 - c.height))
    ImageDraw.Draw(o).ellipse((596, 0, 1023, 427), fill="#0e1a2e")
    o.alpha_composite(luna(k, oro), (618, 22))
    return o.resize((64, 64), SUAVE)


for oro in (False, True):
    for k in range(8):
        pestana(k, oro).save(ESTATICOS / f"icon-{'oro' if oro else 'luna'}-{k}.png", optimize=True)
pestana(4, False).save(ESTATICOS / "icon-pestana.png", optimize=True)

print("iconos: listos")
