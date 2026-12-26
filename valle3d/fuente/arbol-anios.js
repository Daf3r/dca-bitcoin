// (632) El árbol de los años. Va aparte de las obras (barrio-obras.js) desde el 669: es el mismo en todos los mapas, y las obras no.
import * as T from 'three';
import { mate } from './materiales.js';
import { mezcla, Modelo, semilla } from './util.js';

const { PI, sin, cos } = Math;
const MAD = '#a9683a', MADO = '#6e4026', MADC = '#d39a5b', CREMA = '#fff4de', ORO = '#ffc94d', HIERRO = '#26364a';

/** Cuánto mide el árbol a los `n` años: una ramita al año, y a los diez ya da sombra. De ahí en adelante crece despacio. */
export const talla = (n) => (n <= 10 ? mezcla(0.62, 2.2, ((n - 1) / 9) ** 0.85) : 2.2 + 0.75 * (1 - Math.exp(-(n - 10) / 12)));
/** Los ramos de la copa, a tamaño 1: x, y, z y radio. */
const COPA = [[0, 2.8, 0, 0.9], [1.15, 2.42, 0.1, 0.68], [-1.1, 2.52, 0.05, 0.7], [0.15, 2.62, -0.88, 0.68], [-0.1, 2.42, 0.9, 0.64], [0.75, 2.98, 0.45, 0.52], [-0.62, 3.04, -0.4, 0.54], [0.62, 2.95, -0.55, 0.5], [-0.7, 2.86, 0.62, 0.5], [0.05, 3.3, 0.15, 0.52], [1.55, 2.62, 0.5, 0.36], [-1.5, 2.8, 0.4, 0.36], [0.75, 2.4, 0.95, 0.4], [-0.95, 2.4, 0.75, 0.38], [1.1, 2.75, -0.55, 0.42], [-0.95, 2.75, -0.75, 0.42], [0.35, 3.25, 0.6, 0.36]];
export const ramos = (/** @type {number} */ anios) => COPA.slice(0, anios < 2 ? 5 : anios < 4 ? 9 : 17);
/** El árbol de los años: un maquilishuat que se planta en el primer aniversario de la primera compra. A los tres tiene banca; a los siete, columpio; a los diez da sombra, y cada cinco, los vecinos le suman algo. */
export function arbolDeLosAnios({ m, v, h, G, anios, follaje, hal }) {
  const k = talla(anios), az = semilla(77), T1 = '#8f7760', ROSA = [['#f07fb8', '#ffb4d8'], ['#f58ec2', '#ffc4e2'], ['#e870ac', '#ffa6d0']], r = 0.75 + k * 0.3;
  for (let i = 0; i < 18; i++) { const g = (i / 18) * 6.283; m.esfera(0.21, i % 2 ? '#cfc4ae' : '#b9ad96', { x: sin(g) * r, y: 0.07, z: cos(g) * r, sy: 0.7, n: 8 }); }
  m.cil(r - 0.06, r - 0.06, 0.08, '#6b4a32', { y: 0.02, n: 24 });
  m.tubo([[0, -0.1, 0], [0.05 * k, 0.8 * k, 0], [-0.03 * k, 1.75 * k, 0.02]], (t) => (0.2 - 0.07 * t) * k, T1, { n: 10, tramos: 9 });
  const ramas = [[1.15, 2.05, 0.15], [-1.05, 2.25, 0.1], [0.15, 2.5, -0.75], [-0.1, 2.35, 0.8]];
  for (const [x, y, z] of ramas) m.tubo([[0, 1.25 * k, 0], [x * 0.55 * k, y * 0.8 * k, z * 0.55 * k], [x * k, y * k, z * k]], (t) => (0.11 - 0.06 * t) * k, T1, { n: 7, tramos: 7 });
  // La copa: muchos ramos chicos sobre los grandes, para que se lea florida y no de una pieza.
  for (const [i, [x, y, z, s]] of ramos(anios).entries()) follaje(h, x * k, y * k, z * k, s * k, ROSA[i % 3], i, s < 0.45);
  // Unos pétalos en el suelo y la placa, que no dice cuántos años tiene.
  for (let i = 0; i < 14; i++) { const a = az() * 6.283, q = r + 0.3 + az() * k * 0.9; m.esfera(0.07, ROSA[i % 3][1], { x: sin(a) * q, y: 0.035, z: cos(a) * q, sy: 0.25, n: 6, m: 4 }); }
  m.en({ x: -r - 0.25, z: r + 0.15, ry: -0.3 }, () => { m.cil(0.05, 0.05, 0.8, MADO, { y: 0.35, n: 8 }).bloque(0.86, 0.5, 0.09, MADC, { y: 0.86, rx: -0.3, r: 0.05 }); for (let i = 0; i < 5; i++) m.esfera(0.075, ROSA[0][0], { x: sin(i * 1.257) * 0.1, y: 0.88 + cos(i * 1.257) * 0.1, z: 0.07 - cos(i * 1.257) * 0.03, sz: 0.5, n: 8 }); m.esfera(0.05, ORO, { y: 0.88, z: 0.1, n: 8 }); });
  if (anios < 3) m.cil(0.045, 0.045, 1.9 * k + 0.5, MADC, { x: 0.3 * k + 0.1, y: 0.95 * k, n: 8 }).bloque(0.34 * k + 0.12, 0.06, 0.08, CREMA, { x: 0.15 * k, y: 1.25 * k, r: 0.02 }); // su tutor
  if (anios >= 3) m.en({ x: 0.5, z: r + 1.25, ry: 0.06 }, () => { m.bloque(2.3, 0.12, 0.62, '#c07a42', { y: 0.62, r: 0.03 }).bloque(2.3, 0.42, 0.09, '#c07a42', { y: 1.05, z: -0.34, rx: -0.14, r: 0.03 }); for (const s of [-1, 1]) m.bloque(0.12, 0.62, 0.56, HIERRO, { x: s * 0.9, y: 0.3, r: 0.03 }).bloque(0.1, 0.6, 0.1, HIERRO, { x: s * 0.9, y: 0.88, z: -0.36, rx: -0.14, r: 0.02 }); });
  if (anios >= 7) {
    // La rama del columpio, y el columpio en su malla: se mece apenas.
    const x = -0.98 * k, y = 2.02 * k, z = 0.62 * k, g = new Modelo('obras'), L = y - 0.72;
    m.tubo([[-0.02, 1.5 * k, 0.02], [x * 0.6, y - 0.05 * k, z * 0.6], [x * 1.18, y, z * 1.18]], (t) => (0.1 - 0.04 * t) * k, T1, { n: 8, tramos: 7 });
    for (const s of [-1, 1]) g.cil(0.028, 0.028, L, '#e6d3a4', { x: s * 0.36, y: -L / 2, n: 6 });
    g.bloque(0.96, 0.1, 0.4, '#e8573c', { y: -L, r: 0.03 });
    const o = new T.Mesh(g.geometria(), mate());
    o.position.set(x, y, z).applyMatrix4(m.m);
    o.rotation.order = 'YXZ';
    o.rotation.y = Math.atan2(x, z); // sin sombra propia: ya está bajo la de la copa
    o.userData.mueve = (t) => { o.rotation.x = 0.055 * sin(t * 1.25) + 0.02 * sin(t * 0.47); };
    o.userData.columpio = true;
    G.add(o);
  }
  if (anios >= 10) { const q = r + 0.42; for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.283; m.bloque((6.283 * q) / 20 - 0.03, 0.42, 0.5, i % 2 ? '#e3d3ad' : '#d3c19a', { x: sin(a) * q, y: 0.2, z: cos(a) * q, ry: a, r: 0.06 }); } }
  if (anios >= 15) for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.2, q = (0.75 + (i % 3) * 0.22) * k, y = (1.78 + (i % 2) * 0.12) * k; m.cil(0.015, 0.015, 0.5 * k, HIERRO, { x: sin(a) * q, y: y + 0.32 * k, z: cos(a) * q, n: 4 }); v.esfera(0.15, ['#ffd27a', '#ff9e6b', '#fff0c0'][i % 3], { x: sin(a) * q, y, z: cos(a) * q, sy: 1.25, n: 12 }); hal(sin(a) * q, y, cos(a) * q, 1); }
  if (anios >= 20) for (const [x, y, z, ry, c] of [[0.2, 1.42, 0.3, 0.3, '#3f8fd0'], [-0.24, 1.2, -0.2, 3.6, '#e8573c']]) m.en({ x: x * k, y: y * k, z: z * k, ry }, () => { m.bloque(0.42, 0.46, 0.4, c, { r: 0.04 }).cil(0.09, 0.09, 0.04, '#2a1c1e', { y: 0.04, z: 0.2, rx: PI / 2, n: 12 }).cil(0.02, 0.02, 0.16, MADC, { y: -0.09, z: 0.26, rx: PI / 2, n: 6 }); for (const s of [-1, 1]) m.bloque(0.36, 0.05, 0.52, CREMA, { x: s * 0.14, y: 0.31, rz: -s * 0.7, r: 0.01 }); });
  if (anios >= 25) m.en({ x: -r - 1.9, z: 1.9 }, () => { m.cil(0.55, 0.55, 0.1, '#d6c6a2', { y: 0.78, n: 24 }).cil(0.12, 0.18, 0.76, '#b9ae98', { y: 0.38, n: 12 }); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) m.caja(0.11, 0.02, 0.11, '#6e4026', { x: -0.28 + i * 0.11, y: 0.84, z: -0.28 + j * 0.11 }); for (const s of [-1, 1]) m.cil(0.27, 0.3, 0.46, '#b9ae98', { x: s * 1.0, y: 0.23, n: 14 }); });
  if (anios >= 30) for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.7, q = 1.15 * k, y = 1.95 * k; m.cil(0.012, 0.012, 0.4 * k, HIERRO, { x: sin(a) * q, y: y + 0.24 * k, z: cos(a) * q, n: 4 }).torno([[0, 0.2], [0.05, 0.19], [0.09, 0.1], [0.15, 0], [0, 0.03]], ORO, { x: sin(a) * q, y, z: cos(a) * q, n: 12 }); }
  if (anios >= 35) m.en({ y: 1.42 * k, z: -0.1 * k }, () => { m.cil(0.95, 0.95, 0.1, MADC, { n: 18 }); for (let i = 0; i < 10; i++) m.bloque(0.07, 0.6, 0.07, MAD, { x: sin(i * 0.628) * 0.88, y: 0.32, z: cos(i * 0.628) * 0.88, r: 0.02 }); m.pon(new T.TorusGeometry(0.88, 0.04, 6, 26), MAD, { y: 0.62, rx: PI / 2 }); });
  if (anios >= 40) for (let i = 0; i < 8; i++) { const a = i * 0.785; m.bloque(0.3, 0.2, 0.05, i % 2 ? CREMA : MADC, { x: sin(a) * 0.21 * k, y: 0.95 * k, z: cos(a) * 0.21 * k, ry: a, r: 0.02 }); }
}
