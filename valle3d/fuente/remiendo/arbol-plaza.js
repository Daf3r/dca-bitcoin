// (868) El árbol de la plaza del mundo remendado: el tronco son tres cabos de lana que se abrazan, arriba se destuercen en ramas y abajo se abren en raíces; la copa, un montón de cojines y de ovillos que no combinan. Cada cojín
// lleva su costura con un botón hundido o un parche con sus puntadas. En febrero y en abril los ovillos toman el color de la flor, como los de la calle.
import * as T from 'three';
import { DEL_TECOLOTE, inclina, PUNTA } from '../arbol-plaza.js';
import { verdeVivo } from './hierbas-vivas.js';
import { FIELTRO, LANA, METAL, OVILLO, PIEZAS } from './ovillo.js';
import { Modelo, semilla } from './util.js';

const { atan2, asin, cos, hypot, max, min, PI, sin } = Math;
const V = ['#2f8a50', '#1f7f73', '#74a843', '#3fa06a', '#cf942f', '#cf5f4e', '#5a4fa0', '#efe0b8'], CABO = [['#7a5238', '#b58a5e'], ['#8f6a48', '#cda676'], ['#6a4a35', '#9a7350']];
/** Las piezas de la copa: [a la derecha, de alto, hacia la plaza, radio, qué es (0, ovillo que florece; 1, cojín con botón; 2, ovillo; 3, cojín con parche), color]. Las tres últimas van en la rama de la que cuelga quien trepa. */
const COPA = [
  [-4.3, 7.2, 0.6, 1.6, 0, 0], [-2.9, 6.9, 2.2, 1.6, 1, 1], [-0.9, 7.2, 2.8, 1.7, 3, 2], [1.2, 6.8, 2.9, 1.5, 2, 4], [3.1, 7.2, 1.9, 1.65, 1, 3], [4.2, 7.4, 0.1, 1.4, 0, 1], [3.2, 7.3, -1.7, 1.65, 3, 0], [0.6, 7.3, -2.7, 1.7, 1, 2], [-2.3, 7.4, -2.2, 1.7, 0, 3],
  [-2.6, 8.6, 0.5, 1.7, 2, 5], [-0.6, 8.9, 1.5, 1.7, 3, 3], [1.5, 8.6, 1.3, 1.6, 1, 7], [2.7, 8.6, -0.5, 1.55, 0, 0], [0.2, 8.9, -1.1, 1.7, 1, 1], [0.4, 9.9, 0.4, 1.4, 0, 2],
  [2.9, 8.0, 5.2, 0.95, 2, 6], [3.8, 7.75, 6.3, 0.85, 1, 4], [2.1, 8.2, 4.0, 1.1, 0, 1],
];
export function arbolDeLaPlaza(_m, _hojas, _luz, X, Z) {
  const m = new Modelo(), y = 0.35, az = semilla(868), en = (a, b, c) => [X + a, y + b, Z + c], pie = (h) => -inclina(X, h);
  const giro = (k, h, r = 0.52) => { const a = k * 2.094 + h * 1.05 - 0.5; return en(pie(h) + cos(a) * r, h, sin(a) * r); };
  const cabo = (puntos, r, k, tramos, n = 9) => { m.hueso = LANA; m.tubo(puntos, r, CABO[k % 3], { tramos, n, tapas: false }); };
  for (let k = 0; k < 3; k++) {
    const [a, b, c] = COPA[[4, 8, 0][k]];
    cabo([giro(k, -0.2, 0.95), giro(k, 0.7, 0.66), giro(k, 1.6), giro(k, 2.5), giro(k, 3.4), giro(k, 4.2), en(a * 0.5, b * 0.78, c * 0.5), en(a * 0.95, b * 0.97, c * 0.95)], (t) => 0.6 - 0.36 * max(0, (t - 0.45) / 0.55) + 0.12 * max(0, 1 - t * 7), k, 32, 13);
    for (let j = 0; j < 2; j++) { const g = k * 2.094 - 0.35 + j * 1.047, q = (r, h) => en(pie(0) + cos(g) * r, h, sin(g) * r); cabo([q(0.6, 1.15), q(1.05, 0.5), q(1.5, 0.12), q(1.95 + az() * 0.35, -0.2)], (t) => 0.3 - 0.16 * t, k + j, 9, 8); }
  }
  for (const [i, k] of [[1, 0], [9, 1], [11, 2], [3, 1], [5, 0], [7, 2], [13, 1]]) { const [a, b, c] = COPA[i]; cabo([giro(k, 3.9), en(a * 0.4, b * 0.72, c * 0.4), en(a * 0.95, b * 0.95, c * 0.95)], (t) => 0.32 - 0.16 * t, k, 9); }
  cabo(DEL_TECOLOTE(X, Z, y), (t) => 0.32 - 0.18 * t, 1, 14);
  cabo([en(0.4, 4.15, 0.5), en(1.4, 5.85, 2.2), en(2.6, 6.85, 4.4), en(3.7, 7.15, 6.2)], (t) => 0.36 - 0.2 * t, 1, 12);
  // Los amarres: donde los tres cabos se juntan.
  for (const [h, t] of [[2.3, 5], [2.52, 5], [4.0, 1]]) m.pon(new T.TorusGeometry(1.1, 0.12, 6, 20), V[t], { x: X + pie(h), y: y + h, z: Z, rx: PI / 2 + 0.06, sinSombra: true });
  for (const [i, [a, b, c, r, que, t]] of COPA.entries()) {
    const [x, yy, z] = en(a, b, c), sale = [a, (b - 7.6) * 0.9 + 0.35, c + 2.2], L = hypot(...sale), n = sale.map((v) => v / L), ry = atan2(n[0], n[2]), rx = -asin(n[1]), N = i > 14 ? 14 : 20, cojin = que % 2;
    m.hueso = cojin ? FIELTRO : que ? OVILLO + az() * 0.38 : 1.42 + az() * 0.07;
    m.esfera(r, V[t], { x, y: yy, z, sy: 0.8, n: N, m: N * 0.62 | 0, ry: i });
    if (!cojin) continue;
    m.hueso = LANA; m.pon(new T.TorusGeometry(r * 1.005, 0.075, 5, 26), V[7], { x, y: yy, z, sy: 1, rx: PI / 2, sinSombra: true }); // la costura
    if (que === 1) { m.hueso = METAL; m.en({ x: x + n[0] * r * 0.97, y: yy + n[1] * r * 0.79, z: z + n[2] * r * 0.97, ry, rx }, () => m.torno([[0, 0.06], [0.19, 0.06], [0.24, 0.14], [0.33, 0.14], [0.36, 0.05], [0.36, 0]], V[(t + 5) % 7], { rx: PI / 2, n: 14 }).caja(0.24, 0.045, 0.03, V[7], { z: 0.09, rz: 0.78 }).caja(0.24, 0.045, 0.03, V[7], { z: 0.09, rz: -0.78 })); continue; }
    // El parche, que sigue la curva del cojín, y sus puntadas.
    const D = 0.98, d = 0.62, cara = (u, v, k) => { const g = ry + (u * D) / 2, w = PI / 2 - 0.42 - (v * d) / 2; return [sin(g) * sin(w) * r * k, cos(w) * r * k * 0.8, cos(g) * sin(w) * r * k]; };
    m.hueso = FIELTRO; m.pon(new T.SphereGeometry(r * 1.02, 7, 5, PI / 2 - D / 2, D, PI / 2 - 0.42 - d / 2, d), V[(t + 4) % 8], { x, y: yy, z, sy: 0.8, ry, sinSombra: true });
    m.hueso = LANA; for (let s = 0; s < 18; s++) { const e = s < 5 ? [-1 + s * 0.5, 1] : s < 10 ? [-1 + (s - 5) * 0.5, -1] : [s % 2 ? 1 : -1, -0.6 + ((s - 10) >> 1) * 0.4], p = (f) => cara(e[0] * f, e[1] * f, 1.035).map((v, j) => v + [x, yy, z][j]); m.tubo([p(0.88), p(1.12)], 0.035, V[7], { n: 4, tramos: 1, tapas: false, sinSombra: true }); }
  }
  for (const [i, [a, b, c, r]] of PUNTA.entries()) { m.hueso = 1.42 + i * 0.02; const [x, yy, z] = en(a, b, c); m.esfera(r, V[i + 1], { x, y: yy, z, n: 14 }); }
  const o = new T.Mesh(m.geometria(), verdeVivo(PIEZAS));
  o.castShadow = o.receiveShadow = true;
  return o;
}
