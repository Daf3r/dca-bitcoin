// (663) La laguna del mundo remendado: un retazo de agua, pespunteado a la pradera, con tres carretes a la orilla. El muelle y el puentecito son los de siempre. Toma el lugar de ../muelle-laguna.js.
import * as comun from '../muelle-laguna.js';
import { carrete } from './costurero.js';
import { AGUA, altura, laguna } from './terreno.js';
import { semilla } from './util.js';

export { gala, PIEL } from '../muelle-laguna.js';
/** Los carretes: [x, z, talla, color, giro]. */
// (783) Los dos de la izquierda quedan juntos en la parte llana del
// mismo margen, entre el último surco de maíz y los juncos.
const CARRETES = [[24.66, 90.22, 1, '#3fe39a', 0.3], [25.93, 89.62, 0.72, '#7a55b0', 1.2], [48.6, 88.6, 0.86, '#e9a24a', -0.4]];
export function obraDelMuelle(m, v, az) {
  comun.obraDelMuelle(m, v, az);
  const P = [...laguna, laguna[0]], a2 = semilla(77), afuera = Math.sign(P.slice(1).reduce((q, [c, d], i) => q + (c - P[i][0]) * (d + P[i][1]), 0)) || 1; // de qué lado queda el prado
  let falta = 0.8, k = 0;
  for (let i = 1; i < P.length; i++) {
    const [a, b] = P[i - 1], [c, d] = P[i], L = Math.hypot(c - a, d - b);
    let s = falta;
    for (; s < L; s += 1.7) {
      const t = s / L, x = a + (c - a) * t, z = b + (d - b) * t, nx = (d - b) / L, nz = -(c - a) / L, e = (a2() - 0.5) * 0.5;
      k++;
      if (Math.hypot(x - 32.4, z - 93.6) < 2.6 || (x > 44 && z > 96.2) || (x > 43.6 && z > 92.6)) continue; // se abre donde entra el río, donde sale el arroyo y donde pasa el muelle
      m.tubo([-0.35, 0.05, 0.75, 1.15].map((q, j) => { const u = q * afuera, X = x + nx * u + nz * e * u, Z = z + nz * u - nx * e * u; return [X, Math.max(altura(X, Z), AGUA) + [-0.12, 0.2, 0.2, -0.12][j], Z]; }), 0.105, k % 2 ? '#c79a5e' : '#b0814c', { n: 5, tramos: 5, tapas: false }); // las puntas van bajo la tierra
    }
    falta = s - L;
  }
  for (const [x, z, s, c, ry] of CARRETES) carrete(m, c, { x, y: altura(x, z), z, s, ry });
}
