// (651) La piedra del reino: formas de caras planas, con pocos triángulos, que la luz talla.
import * as T from 'three';
import { semilla } from './util.js';
// ── Piezas de las montañas nuevas (bocetos). Se cose al final de camino.js. Medidas en metros. ──
export const ARO = Math.PI * 2;
/** Una forma con cada cara plana: la luz la talla. */
export const tallada = (g) => { const q = g.index ? g.toNonIndexed() : g; q.computeVertexNormals(); return q; };
/** Una torre o un pilar de `n` caras: `r0`, arriba; `r1`, abajo. */
export const caraPlana = (r0, r1, h, n) => tallada(new T.CylinderGeometry(r0, r1, h, n, 1));
/** Una copa de caras, no de bola lisa. */
export function caraBola(r, i) { const g = new T.IcosahedronGeometry(r, 1), p = g.attributes.position, az = semilla(i + 3), v = new Map(); for (let k = 0; k < p.count; k++) { const q = `${p.getX(k).toFixed(2)},${p.getY(k).toFixed(2)},${p.getZ(k).toFixed(2)}`; if (!v.has(q)) v.set(q, 0.9 + az() * 0.2); const s = v.get(q); p.setXYZ(k, p.getX(k) * s, p.getY(k) * s, p.getZ(k) * s); } g.computeVertexNormals(); return g; }
/** Cuatro piedras de orilla, de veinte caras: miden tres o cuatro puntos desde la portada. */
export const CANTO = [3, 8, 14, 21].map((s) => { const az = semilla(s), g = new T.IcosahedronGeometry(1, 0), p = g.attributes.position, v = new Map(); for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map((q) => q.toFixed(2)).join(); if (!v.has(k)) v.set(k, 0.78 + az() * 0.34); const e = v.get(k); p.setXYZ(i, p.getX(i) * e, p.getY(i) * e, p.getZ(i) * e); } g.computeVertexNormals(); return g; });
/** Una piedra de camino: la cara de arriba, su bisel y los cuatro costados; la de abajo no se ve nunca. 18 triángulos, contra 108 de un bloque. Con `fondo`, también la de abajo.
 * `chata`: el bisel baja hasta el pie, en 10 triángulos; es la de las losas y las piedras chicas, que de lejos miden cuatro puntos. */
const PIEDRAS_DE = new Map();
/** (659) La piedra de un muro de hiladas: la cara y su bisel, en 4 triángulos. Los costados quedan contra las vecinas y nadie los ve. */
export function deMuro(w, h, d, r) {
  const a = w / 2, b = d / 2, y = h / 2, g = new T.BufferGeometry(), p = [];
  for (const [l, u, zl, m, v, zm] of [[a, -y, b, a, y - r, b], [a, y - r, b, a - r, y, b - r]]) p.push(-l, u, zl, l, u, zl, m, v, zm, -l, u, zl, m, v, zm, -m, v, zm);
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
}
export function piedra(w, h, d, r, fondo = false, chata = false) {
  const k = [w, h, d, r].map((q) => q.toFixed(2)).join() + fondo + chata; if (PIEDRAS_DE.has(k)) return PIEDRAS_DE.get(k);
  const a = w / 2, b = d / 2, y = h / 2, p = [], cara = (...q) => { for (const i of [0, 1, 2, 0, 2, 3]) p.push(...q[i]); };
  const E = [[-a, b], [a, b], [a, -b], [-a, -b]], I = [[-a + r, b - r], [a - r, b - r], [a - r, -b + r], [-a + r, -b + r]];
  cara(...I.map(([x, z]) => [x, y, z])); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; if (chata) { cara([E[i][0], -y, E[i][1]], [E[j][0], -y, E[j][1]], [I[j][0], y, I[j][1]], [I[i][0], y, I[i][1]]); continue; } cara([E[i][0], y - r, E[i][1]], [E[j][0], y - r, E[j][1]], [I[j][0], y, I[j][1]], [I[i][0], y, I[i][1]]); cara([E[i][0], -y, E[i][1]], [E[j][0], -y, E[j][1]], [E[j][0], y - r, E[j][1]], [E[i][0], y - r, E[i][1]]); }
  if (fondo) cara(...[3, 2, 1, 0].map((i) => [E[i][0], -y, E[i][1]]));
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); PIEDRAS_DE.set(k, g); return g;
}
/** Un pino sencillo, con o sin nieve. */
export function pinito(m, x, y, z, s, az, nieve = 0) {
  const T1 = nieve ? ['#3f7d72', '#dceaf0'] : ['#1f5c46', '#4a9a5a'], g = az() * 6;
  m.cil(0.12 * s, 0.19 * s, 1.7 * s, '#5b3b28', { x, y: y - 0.05 * s, z, n: 3, abierto: true }); // el tronco baja hondo: en lo empinado se le veía el corte
  for (const [r, h, u] of [[1.05, 1.5, 1], [0.82, 1.35, 1.8], [0.55, 1.2, 2.6]]) m.pon(new T.ConeGeometry(r * s, h * s, 6, 1, true), T1, { x, y: y + u * s, z, ry: g + u });
}
