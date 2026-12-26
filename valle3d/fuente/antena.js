// (659) Lo alto de la radio, cuando el pueblo crece: aquí, su antena roja y blanca. Aparte de barrio.js para que cada mapa ponga lo suyo.
import * as T from 'three';
import { mezcla } from './util.js';

const { PI, cos, sin, round } = Math;
/** La antena de la radio, hasta `k` de 0 a 1 de su altura: mide 8.2 m, porque el globo del valle pasa por encima. */
export function antena(m, v, k) {
  const H = 7, P = (a, y) => [2.95 + cos(a) * mezcla(0.8, 0.08, y / H), y, -0.6 + sin(a) * mezcla(0.8, 0.08, y / H)], n = round(7 * k);
  for (let j = 0; j < 3; j++) { const a = j * 2.094 + 0.4; m.tubo([P(a, -0.8), P(a, n)], 0.065, '#e8e2d2', { n: 7, tramos: 2 }); for (let i = 0; i < n; i++) m.tubo([P(a, i), P(a + 2.094, i + 1)], 0.032, i % 2 ? '#d93a32' : '#e8e2d2', { n: 5, tramos: 1 }).tubo([P(a, i), P(a + 2.094, i)], 0.028, '#e8e2d2', { n: 5, tramos: 1 }); }
  if (k < 1) return;
  m.cil(0.045, 0.045, 1.1, '#e8e2d2', { x: 2.95, y: 7.5, z: -0.6, n: 8 });
  v.esfera(0.18, '#ff6a4a', { x: 2.95, y: 8.15, z: -0.6, n: 14 });
  for (const [r, y] of [[0.5, 6.6], [0.72, 5.8]]) m.pon(new T.TorusGeometry(r, 0.045, 8, 34), '#ffc94d', { x: 2.95, y, z: -0.6, rx: PI / 2 });
}
