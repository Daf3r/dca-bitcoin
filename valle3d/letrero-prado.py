"""(698) Arma la lámina con las piezas del letrero de la portada: `python3 letrero-prado.py <carpeta de letrero-prado.mjs>`. Junta las dos tomas en una con transparencia y recorta cada pieza por
el mismo sitio en todos los mapas y a todas las luces. Los números que imprime son los de `LAMINA`, en app/static/letrero.js: si cambian aquí, cambian allá."""
import os
import sys

import numpy as np
from PIL import Image

DE = sys.argv[1]
APP = os.environ.get('FOTOS_A') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '../app/static')
# De qué toma sale (0, el del monitor; 1, el del teléfono) y su recorte desde el pie del poste: [izquierda, abajo, derecha, arriba]. Y dónde cae en la lámina.
PIEZAS = {
    'parada': (0, [-216, 71, 216, 182], (0, 0)),
    'precio': (0, [-216, 185, 96, 273], (0, 115)),
    'sola': (1, [-186, 196, 186, 337], (0, 207)),
    'pie': (0, [-92, -8, 92, 38], (0, 352)),
    'palo': (0, [-26, 42, 26, 60], (188, 352)),
    'remate': (0, [-26, 269, 26, 285], (188, 374)),
    'cuelga': (0, [95, 188, 171, 280], (316, 115)),
    'encima': (1, [-24, 336, 24, 421], (376, 207)),
}
tam = [max(x + q[2] - q[0] for _, q, (x, _y) in PIEZAS.values()), max(y + q[3] - q[1] for _, q, (_x, y) in PIEZAS.values())]
for luz in ('dia', 'tarde', 'noche'):
    tomas = []
    for f in (0, 1):
        n, b = (np.asarray(Image.open(os.path.join(DE, f'prado-{luz}-{f}-{i}.png')).convert('RGB')).astype(float) for i in (0, 1))
        alfa = np.clip(1 - (b - n).mean(2) / 255, 0, 1)
        color = np.where(alfa[..., None] > 0.01, n / np.maximum(alfa[..., None], 0.01), 0)
        tomas.append(Image.fromarray(np.dstack([np.clip(color, 0, 255), alfa * 255]).round().astype('uint8'), 'RGBA'))
    hoja = Image.new('RGBA', tam)
    for f, (x0, y0, x1, y1), donde in PIEZAS.values():
        hoja.paste(tomas[f].crop((720 + x0, 640 - y1, 720 + x1, 640 - y0)), donde)
    ruta = os.path.join(APP, f'letrero-prado-{luz}.webp')
    hoja.save(ruta, quality=84, alpha_quality=90, method=6)
    print(os.path.basename(ruta), hoja.size, os.path.getsize(ruta) // 1024, 'KB')
print({k: [*d, *q] for k, (_f, q, d) in PIEZAS.items()})
