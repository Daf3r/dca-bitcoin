"""(686) Revela la foto del letrero de la tele: `python3 letrero.py <carpeta de letrero.mjs>`. Junta las dos tomas en una con transparencia y las recorta, la de día y la de noche por el mismo sitio."""
import os
import sys

import numpy as np
from PIL import Image

DE = sys.argv[1]
APP = os.environ.get('FOTOS_A') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '../app/static')
sale, cajas = {}, []
for luz in ('dia', 'noche'):
    n, b = (np.asarray(Image.open(os.path.join(DE, f'letrero-{luz}-{i}.png')).convert('RGB')).astype(float) for i in (0, 1))
    alfa = np.clip(1 - (b - n).mean(2) / 255, 0, 1)
    color = np.where(alfa[..., None] > 0.01, n / np.maximum(alfa[..., None], 0.01), 0)
    sale[luz] = Image.fromarray(np.dstack([np.clip(color, 0, 255), alfa * 255]).round().astype('uint8'), 'RGBA')
    cajas.append(Image.fromarray(((alfa > 0.05) * 255).astype('uint8')).getbbox())
caja = [f(q) for f, q in zip((min, min, max, max), zip(*cajas, strict=True), strict=True)]
for luz, foto in sale.items():
    ruta = os.path.join(APP, f'letrero-{luz}.webp')
    foto.crop(caja).save(ruta, quality=82, alpha_quality=88, method=6)
    print(os.path.basename(ruta), foto.crop(caja).size, os.path.getsize(ruta) // 1024, 'KB', caja)
