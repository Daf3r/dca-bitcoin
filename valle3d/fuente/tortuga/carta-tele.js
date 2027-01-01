// (819) En la tortuga las cartas llegan por el mar: el cartero entrega botellas, iguales a la que trae en la patita (ropa-mundo.js).
import * as T from 'three';
import { mate } from '../materiales.js';
import { Modelo } from './util.js';

const { PI } = Math, VIDRIO = '#a9ecdc', VIDRIO2 = '#5cc7b2', CINTA = '#d9382f';
export const GIRO = [0.06, 0, 0.32], EN_PALMA = { giro: [0.1, 0, 0.1], sitio: [0, 2.4, 0] };
/** La botella panzona: vidrio claro con una vuelta más oscura, el corcho con sus vetas y la carta enrollada adentro, amarrada con su cinta. */
function botella() {
  const m = new Modelo(), k = (1.02 * 3.55) / 100;
  m.en({ s: k }, () => {
    m.torno([[0, -7.4], [4.4, -7.2], [6, -5.6], [6.3, -1.4], [6.1, -0.2], [5.9, 0.6], [5.4, 2.4], [3, 4.8], [2.3, 7], [2.9, 7.3], [2.9, 8.6], [0, 8.8]], (_x, y) => (y > 6.8 || (y > -0.4 && y < 0.7) ? VIDRIO2 : VIDRIO), { n: 20 });
    m.cil(2.4, 2, 3.6, '#c99a63', { y: 10, n: 10 });
    for (let i = 0; i < 7; i++) m.esfera(0.42, '#9a6f40', { x: Math.sin(i * 2.4) * 2.16, y: 9.2 + (i % 4) * 0.66, z: Math.cos(i * 2.4) * 2.16, n: 5 });
    for (const f of [0, PI]) m.en({ ry: f, z: f ? -4.3 : 4.3 }, () => m.cil(2.5, 2.5, 8.4, '#fff7e0', { y: -1.4, rz: 0.5, sz: 0.94, n: 12 }).cil(1.5, 1.5, 8.7, '#d8bd86', { y: -1.4, rz: 0.5, n: 9 }).cil(2.72, 2.72, 1.5, CINTA, { y: -1.4, rz: 0.5, sz: 0.94, n: 12 }));
    m.esfera(1, '#ffffff', { x: -4.2, y: 1.6, z: 3.6, sx: 0.7, sy: 1.9, sz: 0.5, rz: 0.5, n: 8 });
  });
  return m;
}
export function cartas(/** @type {number} */ n) {
  const vidrio = mate(), forma = botella().geometria();
  return Array.from({ length: n }, () => new T.Mesh(forma, vidrio));
}
