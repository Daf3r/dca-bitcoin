// (830) Una torre del teleférico: cuatro troncos lavados que se juntan, amarrados con soga. Toma el lugar de ../torre-cable.js.
import * as T from 'three';
import { MAR, tronco, valva } from './piezas-mar.js';
import { hecho, mezcla } from './util.js';

export { ABIERTO, FIERRO, LADO } from '../torre-cable.js';
import { ABIERTO, FIERRO, LADO } from '../torre-cable.js';

const { PI, sin, cos } = Math, T1 = MAR.tronco, T2 = MAR.tronco2, T3 = MAR.tronco3;
/** Una torre: cuatro troncos que se juntan, amarrados con soga, y la cruceta con sus poleas. `y`, el alto del cable. */
export const torre = hecho('palo', function torre(m, y) {
  const a = LADO * ABIERTO; let k = 40;
  for (const s of [-1, 1]) for (const z of [-0.62, 0.62]) tronco(m, [[s * 1.02, -0.7, z * 1.7], [s * 0.56, y * 0.5, z * 0.98], [s * 0.16, y + 0.62, z * 0.34]], 0.2, { sem: ++k, c: [T2, T1], n: 7, nudos: 1 });
  for (const t of [0.24, 0.5, 0.76]) { const w = mezcla(1.02, 0.18, t), d = mezcla(1.05, 0.22, t), h = mezcla(-0.7, y + 0.5, t); for (const s of [-1, 1]) { m.tubo([[-w - 0.22, h - 0.1, d * s], [w + 0.22, h + 0.1, d * s]], 0.085, T3, { n: 6, tramos: 1 }).tubo([[w * s, h - 0.06, -d - 0.16], [w * s, h + 0.06, d + 0.16]], 0.085, T3, { n: 6, tramos: 1 }); for (const q of [-1, 1]) m.torno([[0.2, -0.1], [0.27, 0], [0.2, 0.1]], MAR.soga, { x: w * s, y: h, z: d * q, n: 8 }); } }
  tronco(m, [[-a - 0.75, y + 0.66, 0], [0, y + 0.72, 0], [a + 0.75, y + 0.62, 0]], 0.2, { sem: 47, c: [T2, T1], n: 8 }); m.torno([[0.3, -0.12], [0.36, 0], [0.3, 0.12]], MAR.soga, { y: y + 0.68, n: 10 }).torno([[0.3, -0.12], [0.34, 0], [0.3, 0.14]], MAR.soga, { y: y + 0.44, n: 10 }); m.en({ y: y + 0.78, z: 0.05 }, () => valva(m, { alto: 0.95, rayos: 9, n: 2, filas: 5, C: [MAR.coral, MAR.cal, MAR.cal, MAR.rosa] }));
  for (const s of [-1, 1]) { m.bloque(0.12, 0.5, 0.12, FIERRO, { x: s * (a + 0.24), y: y + 0.32, r: 0.03 }); for (const z of [-0.3, 0.3]) m.cil(0.17, 0.17, 0.12, FIERRO, { x: s * (a + 0.12), y: y - 0.02, z, rz: PI / 2, n: 14 }); m.bloque(0.08, 0.1, 0.8, '#4b6472', { x: s * (a + 0.2), y: y + 0.06, r: 0.02 }); }
  for (let i = 0; i < 6; i++) { const f = i * 1.05 + 0.3; m.pon(new T.IcosahedronGeometry(0.75, 1), ['#f0dcc6', '#e2c6aa', '#f7e8d6'][i % 3], { x: cos(f) * 0.95, y: -0.35, z: sin(f) * 1.1, sy: 0.72, ry: f }); }
});
