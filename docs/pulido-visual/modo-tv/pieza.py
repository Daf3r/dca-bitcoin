# python pieza.py <carpeta de pieza.mjs> <salida>: junta las dos fotos en una con transparencia y la recorta.
import sys
import numpy as np
from PIL import Image
de, a = sys.argv[1:]
for luz in ('dia', 'noche'):
    n, b = (np.asarray(Image.open(f'{de}/pieza-{luz}-{i}.png').convert('RGB')).astype(float) for i in (0, 1))
    alfa = np.clip(1 - (b - n).mean(2) / 255, 0, 1)
    c = np.where(alfa[..., None] > 0.01, n / np.maximum(alfa[..., None], 0.01), 0)
    o = Image.fromarray(np.dstack([np.clip(c, 0, 255), alfa * 255]).round().astype('uint8'), 'RGBA')
    caja = Image.fromarray(((alfa > 0.05) * 255).astype('uint8')).getbbox()
    o.crop(caja).save(f'{a}/letrero-{luz}.webp', quality=92, method=6)
    print(luz, caja, (caja[2] - caja[0], caja[3] - caja[1]))
