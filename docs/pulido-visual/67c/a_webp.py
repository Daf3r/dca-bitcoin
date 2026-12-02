"""Campamento 67c (experimento): PNG -> WebP con transparencia (Pillow, solo en la máquina de quien genera). Uso: python3 a_webp.py DIR"""
import os
import sys

from PIL import Image

d = sys.argv[1]
for nombre, calidad in (("fondo-sierra", 55), ("fondo-roca", 60)):
    im = Image.open(os.path.join(d, nombre + ".png")).convert("RGBA")
    sal = os.path.join(d, nombre + ".webp")
    im.save(sal, "WEBP", quality=calidad, alpha_quality=70, method=6)
    print(nombre, im.size, os.path.getsize(os.path.join(d, nombre + ".png")), "->", os.path.getsize(sal), "bytes")
