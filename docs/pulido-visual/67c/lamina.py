"""Campamento 67c: una lámina por ancho y tema: filas = horas, columnas = variantes. Uso: python3 lamina.py DIR ANCHO TEMA SALIDA [ancho_celda] [variantes] [recorte x,y,w,h]"""
import sys

from PIL import Image, ImageDraw

d, w, tema, sal = sys.argv[1:5]
celda = int(sys.argv[5]) if len(sys.argv) > 5 else 480
vs = (sys.argv[6] if len(sys.argv) > 6 else "base,a,b").split(",")
rec = [int(x) for x in sys.argv[7].split(",")] if len(sys.argv) > 7 else None
horas = ["12", "17_5", "21"]
filas = []
for h in horas:
    fila = []
    for v in vs:
        im = Image.open(f"{d}/{w}-{tema}-{h}-{v}.png").convert("RGB")
        if rec:
            im = im.crop((rec[0], rec[1], rec[0] + rec[2], rec[1] + rec[3]))
        im = im.resize((celda, round(im.height * celda / im.width)), Image.LANCZOS)
        ImageDraw.Draw(im).text((6, 4), f"{v} · {h.replace('_', '.')} h", fill=(255, 255, 255), stroke_width=2, stroke_fill=(0, 0, 0))
        fila.append(im)
    filas.append(fila)
alto = sum(f[0].height for f in filas)
o = Image.new("RGB", (celda * len(vs) + 4 * (len(vs) - 1), alto + 4 * (len(filas) - 1)), (255, 255, 255))
y = 0
for f in filas:
    for k, im in enumerate(f):
        o.paste(im, (k * (celda + 4), y))
    y += f[0].height + 4
o.save(sal, quality=82)
print(sal, o.size)
