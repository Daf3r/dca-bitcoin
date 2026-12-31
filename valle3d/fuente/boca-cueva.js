// (552) La boca de la cueva, por fuera: unas peñas a los lados de la cascada y dos cristales que la delatan. Lo de adentro está en cueva.js.
import * as T from 'three';
import { rellanos } from './terreno.js';
import { semilla } from './util.js';

const { sin, cos, PI } = Math;
/** El color de cada campamento, del de 100 mil sats en adelante. El de 1 BTC es dorado, como el acento de la app desde ahí. */
export const COLORES = ['#25d6c4', '#a763ff', '#ff5c9d', '#f0a422', '#2fc468', '#3f86ff', '#ff7448', '#74dcff', '#d492ff', '#bdea48', '#d9c4a4'];
/** Un cristal: seis caras que se abren un poco hacia arriba y una punta. `quita` recibe cada triángulo con su altura, de 0 a 1. */
export function caras(r, h, az, da) {
  const cuello = h - r * 1.7, P = (a, q, y) => [sin(a) * q, y, cos(a) * q], pico = [r * 0.3 * (az() - 0.5), h, r * 0.3 * (az() - 0.5)];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 2 * PI, b = ((i + 1) / 6) * 2 * PI, s = az(), A = P(a, r * 0.8, 0), B = P(b, r * 0.8, 0), C = P(a, r, cuello), D = P(b, r, cuello), k = cuello / h;
    da([A, B, D], [0, 0, k], s);
    da([A, D, C], [0, k, k], s);
    da([C, D, pico], [k, k, 1], (s + 0.37) % 1);
  }
}
function punta(r, h) {
  const p = [], az = semilla(9);
  caras(r, h, az, (t) => p.push(...t.flat()));
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  return g;
}
/** Las peñas de la boca, a los lados de la cascada, y dos puntas de cristal que la delatan. Va en el modelo de las piedras de la poza (camino.js). */
export function boca(m, roca, [alto, medio] = [0.9, 1.35], tonos = ['#74899a', '#6b8294', '#8197a6']) {
  const b = rellanos.poza;
  for (const [x, y, z, s, i, c] of [[-2.15, 0.75, -2.3, 1.15, 1, 0], [2.15, 0.7, -2.5, 1.1, 3, 1], [-1.75, 1.85, -3.4, 0.85, 4, 2], [2.0, 1.8, -3.7, 0.85, 2, 0], [-2.9, 0.3, -1.3, 0.7, 5, 2], [2.95, 0.3, -1.6, 0.72, 0, 2]])
    m.pon(roca(i), tonos[c], { x: b.x + x, y: b.y + y, z: b.z + z, s, ry: i * 1.7 });
  // Lo oscuro de adentro, detrás del agua: a qué altura y cuánto mide. No asoma por encima del salto.
  m.pon(roca(2), '#1f3142', { x: b.x + 0.1, y: b.y + alto, z: b.z - 2.75, sx: 2.0, sy: medio, sz: 0.7, ry: 0.2 });
  for (const [x, z, c, k] of [[-1.62, -1.3, 0, 1], [-1.9, -1.15, 0, 0.62], [1.72, -1.45, 1, 0.9], [2.02, -1.3, 1, 0.55]]) m.pon(punta(0.13 * k, 0.8 * k), COLORES[c], { x: b.x + x, y: b.y + 0.35, z: b.z + z, rz: -x * 0.16, rx: 0.12 });
}
