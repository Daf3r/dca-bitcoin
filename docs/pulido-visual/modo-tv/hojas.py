# Una tira con recortes de varias fotos, en webp: python hojas.py <salida.webp> <columnas> <ancho de cada una> <x,y,w,h> fotos…
import sys
from PIL import Image
sal, cols, W, caja, *f = sys.argv[1:]
cols, W, (x, y, w, h) = int(cols), int(W), map(int, caja.split(','))
H, filas = round(W * h / w), -(-len(f) // cols)
o = Image.new('RGB', (cols * W + (cols - 1) * 8, filas * H + (filas - 1) * 8), (20, 24, 30))
for i, n in enumerate(f): o.paste(Image.open(n).convert('RGB').crop((x, y, x + w, y + h)).resize((W, H), Image.LANCZOS), ((i % cols) * (W + 8), (i // cols) * (H + 8)))
o.save(sal, quality=88, method=6)
print(sal, o.size)
