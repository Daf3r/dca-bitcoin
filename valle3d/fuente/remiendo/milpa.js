// (663) La milpa del mundo remendado es un retazo de tierra cosido al prado: el doblez, las puntadas y un botón en cada esquina. El maíz y el calendario son los de siempre.
// Toma el lugar de ../milpa.js.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as comun from '../milpa.js';
import { BOTONES, boton } from './costurero.js';
import { aqui, MILPA } from './milpa-plano.js';
import { altura } from './terreno.js';
import { mezcla, Modelo } from './util.js';

export { CABE_LA_CARPA, cosecha, maiz, MATAS, SURCOS } from '../milpa.js';
/** El doblez alrededor de la tierra, por fuera de la última mata. */
export function doblez(m, W, D, en, cada = 1.15) {
  const V = [[-W, -D], [W, -D], [W, D], [-W, D]];
  V.forEach(([a, b], i) => {
    const [c, d] = V[(i + 1) % 4], L = Math.hypot(c - a, d - b), n = Math.round(L / cada), nx = (d - b) / L, nz = -(c - a) / L;
    m.tubo(Array.from({ length: 13 }, (_, j) => en(mezcla(a, c, j / 12), mezcla(b, d, j / 12), 0.05)), 0.16, '#7ee8b8', { n: 6, tramos: 26 });
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n, u = mezcla(a, c, t), w = mezcla(b, d, t);
      m.tubo([en(u - nx * 0.55, w - nz * 0.55, -0.1), en(u - nx * 0.2, w - nz * 0.2, 0.24), en(u + nx * 0.2 + nz * 0.12, w + nz * 0.2 - nx * 0.12, 0.24), en(u + nx * 0.55 + nz * 0.2, w + nz * 0.55 - nx * 0.2, -0.1)], 0.09, j % 2 ? '#c79a5e' : '#b0814c', { n: 5, tramos: 6 });
    }
    const [x, y, z] = en(a, b, 0.1);
    boton(m, 0.55, BOTONES[[0, 1, 2, 4][i]], { x, y, z, rx: 0.12 });
  });
}
let orla = null;
export function tierra(etapa) {
  if (!orla) {
    const m = new Modelo();
    doblez(m, MILPA.an / 2 + 0.75, MILPA.al / 2 + 0.7, (u, v, h = 0) => { const [x, z] = aqui(u, v); return [x, altura(x, z) + h, z]; });
    orla = m.geometria();
  }
  return mergeGeometries([comun.tierra(etapa), orla]);
}
