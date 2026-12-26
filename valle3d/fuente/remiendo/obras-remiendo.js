// (669) Las seis obras del mundo remendado, una de cada mundo: el palomar, del reino; el horno, del desierto; el pozo, del hierro del rey; los juegos, del mar; la pérgola, de la selva; los caballitos,
// de las islas del cielo. Mismo sitio, mismo tamaño y las mismas seis partes que en barrio-obras.js. Es la entrada del archivo que se baja después de pintar (barrio-mundo.js): trae también las casas.
import * as T from 'three';
import { anillo, material, OBRA, paloma } from '../barrio-obras.js';
import { maceta } from '../pueblo.js';
import { mezcla, semilla } from '../util.js';
import { PIEDRA, PIZARRA } from './aldea.js';
import { HIERRO, HIERROC, LATON } from './calle.js';

export { casa, cuelga, losa, nieva } from './calle.js';
/** Las tejas del cuarto de los gemelos, y cuántos metros más que las de siempre suben estas cosas. */
export const cuarto = [['#ff9a6a', '#f58a5a', '#ffab7e', '#ea7c4e', '#ffb890'], '#c9593a'], crece = 3;
const { cos, floor, max, min, PI, sin } = Math, MADC = '#d39a5b', MADO = '#6e4026';
const lienzo = (l) => new T.Shape(l.map((q) => new T.Vector2(...q)));
/** Una tela colgada de sus cuatro esquinas, a franjas, con su cara de abajo. `y(u, v)`: lo que baja. */
function lona(m, X, Z, y, tono, nx = 16, nz = 8) {
  for (const s of [1, -1]) { const g = new T.PlaneGeometry(X, Z, nx, nz).rotateX(-PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, y(p.getX(i) / X + 0.5, p.getZ(i) / Z + 0.5) - (s > 0 ? 0 : 0.04)); const q = g.toNonIndexed(); if (s < 0) { const a = q.attributes.position; for (let i = 0; i < a.count; i += 3) { const x = [a.getX(i), a.getY(i), a.getZ(i)]; a.setXYZ(i, a.getX(i + 1), a.getY(i + 1), a.getZ(i + 1)); a.setXYZ(i + 1, ...x); } } q.computeVertexNormals(); const c = [], K = new T.Color(), a = q.attributes.position; for (let i = 0; i < a.count; i += 3) { const xs = [a.getX(i), a.getX(i + 1), a.getX(i + 2)], u = (min(...xs) + max(...xs)) / 2 / X + 0.5, v = (a.getZ(i) + a.getZ(i + 1) + a.getZ(i + 2)) / 3 / Z + 0.5; K.set(tono(u, v, s)); for (let k = 0; k < 3; k++) c.push(K.r, K.g, K.b); } m.pon(q, new Float32Array(c)); }
}
export const obra = {
  ...OBRA,
  juegos: (q) => OBRA.juegos({ ...q, sombra: delMar }),
  caballitos: (q) => OBRA.caballitos({ ...q, carpa: globoDeCaballitos }),
  /** El palomar: una torrecita del reino, con almenas y su cucurucho de pizarra. */
  palomar({ m, v, k, baja, hal }) {
    const az = semilla(5), H = [0, 0.5, 2.4, 4.4, 6.0, 6.0, 6.0][k], r = (y) => mezcla(1.28, 1.02, y / 6);
    anillo(m, 1.36, 0.05, 14, 0.5, 0.42, az);
    m.cil(1.3, 1.3, 2, '#a89f8d', { y: -1.02, n: 20 });
    if (k > 1) { m.torno([[0, 0], [r(0) - 0.05, 0], [r(H) - 0.05, H], [0, H]], '#8f8878', { n: 20 }); const F = floor(H / 0.5); for (let f = 0; f < F; f++) for (let i = 0; i < 12; i++) { const a = ((i + (f % 2) / 2) / 12) * 6.283, y = 0.25 + f * 0.5, q = r(y); m.bloque(q * 0.5, 0.46, 0.16, PIEDRA[floor(az() * 4)], { x: sin(a) * q, y, z: cos(a) * q, ry: a, r: 0.05 }); } }
    if (k > 4) {
      m.cil(1.16, 1.42, 0.5, PIEDRA[2], { y: 6.15, n: 20 }); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; m.bloque(0.52, 0.5, 0.26, PIEDRA[i % 4], { x: sin(a) * 1.3, y: 6.62, z: cos(a) * 1.3, ry: a, r: 0.06 }); }
      for (let i = 0; i < 5; i++) { const q = (t) => 1.2 * (1 - t) ** 1.05 + 0.03, g = new T.CylinderGeometry(q((i + 1) / 5), q(i / 5) + 0.07, 0.5, 10, 1, true).toNonIndexed(); g.computeVertexNormals(); m.pon(g, PIZARRA[i % 4], { y: 6.66 + i * 0.44 }); }
      m.esfera(0.1, LATON, { y: 8.72, n: 8 });
    }
    if (k > 5) {
      for (let f = 0; f < 2; f++) for (let i = 0; i < 6; i++) { const a = i * 1.047 + f * 0.52, y = 4.05 + f * 1.05; m.en({ ry: a, y: 0 }, () => m.en({ y, z: r(y) + 0.05 }, () => m.placa(lienzo([[-0.2, -0.22], [0.2, -0.22], [0.2, 0.06], [0, 0.28], [-0.2, 0.06]]), 0.08, '#3a2430', { bisel: 0 }).bloque(0.56, 0.09, 0.32, LATON, { y: -0.28, z: 0.14, r: 0.02 }))); }
      paloma(m, 0.56, 4.02, 1.27, 0.4); paloma(m, -0.64, 5.08, 1.06, -0.9, '#d9dde4'); paloma(m, 1.28, 5.07, -0.1, 1.9); paloma(m, 1.3, 6.96, 0.02, 1.3);
      m.placa(lienzo([[-0.4, 0], [0.4, 0], [0.4, 1.1], [0, 1.62], [-0.4, 1.1]]), 0.12, '#6b4a34', { z: r(0.6) + 0.02, bisel: 0.02 }).esfera(0.05, LATON, { x: 0.22, y: 0.7, z: r(0.6) + 0.18, n: 8 });
      m.bloque(0.86, 0.09, 0.09, LATON, { y: 3.42, z: r(3.4) + 0.16, r: 0.03 }).placa(lienzo([[-0.36, 0], [0.36, 0], [0.36, -1.1], [0, -1.48], [-0.36, -1.1]]), 0.04, '#3d62b4', { y: 3.4, z: r(3) + 0.14, bisel: 0 }).placa(lienzo([[-0.12, -0.3], [0.12, -0.3], [0.12, -0.92], [0, -1.06], [-0.12, -0.92]]), 0.05, LATON, { y: 3.4, z: r(3) + 0.17, bisel: 0 });
      v.placa(lienzo([[-0.13, -0.2], [0.13, -0.2], [0.13, 0.2], [0, 0.36], [-0.13, 0.2]]), 0.05, '#ffd489', { x: 0.94, y: 2.5, z: 0.8, ry: 0.86 }); hal(0.98, 2.5, 0.9, 0.9);
    } else material(m, 1.75, 0.8, baja(1.9, 0.8));
  },
  /** El horno de todos: adobe del desierto, su cúpula con cenefa turquesa y una lona que da sombra. */
  horno({ m, v, k, baja, hal }) {
    const A = '#dfa36b', B = '#f3cf9c', TU = '#2a9d94', PAL = [[-1.62, -1.3, 3.5], [1.62, -1.3, 3.8], [1.62, 1.35, 3.15], [-1.62, 1.35, 3.0]];
    m.caja(2.7, 2, 2.5, '#b98a5c', { y: -0.95 });
    m.bloque(2.76, k > 1 ? 0.95 : 0.34, 2.56, A, { y: k > 1 ? 0.46 : 0.15, r: 0.16 });
    if (k > 1) { m.bloque(2.86, 0.18, 2.66, B, { y: 0.96, r: 0.08 }); for (const s of [-1, 1]) m.bloque(0.44, 0.95, 0.5, B, { x: s * 1.22, y: 0.46, z: 1.16, r: 0.16 }); }
    if (k > 2) { const h = k > 3 ? 1 : 0.55, p = Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * (PI / 2) * h; return [1.1 * cos(a) ** 0.92, 1.0 + 1.16 * sin(a)]; }); m.torno([...p, [0, p.at(-1)[1]]], ['#c98a5c', '#eab784'], { z: -0.12, n: 26 }); }
    if (k > 3) {
      m.bloque(1.0, 0.86, 0.46, B, { y: 1.42, z: 0.9, r: 0.2 }).placa(lienzo(Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * PI; return [-cos(a) * 0.32, 0.18 + sin(a) * 0.3]; }).concat([[0.32, 0], [-0.32, 0]])), 0.06, '#2a1a18', { y: 1.06, z: 1.1, bisel: 0 });
      for (let i = 0; i < 12; i++) { const a = i * 0.5236; if (cos(a) > 0.86) continue; m.bloque(0.2, 0.2, 0.06, i % 2 ? TU : '#f8e6c4', { x: sin(a) * 1.05, y: 1.42, z: cos(a) * 1.05 - 0.12, ry: a, rz: PI / 4, r: 0.02 }); }
      m.cil(0.2, 0.15, 0.7, A, { y: 2.32, z: -0.42, n: 12 }).pon(new T.TorusGeometry(0.19, 0.05, 5, 14), TU, { y: 2.68, z: -0.42, rx: PI / 2 });
    }
    if (k > 4) for (const [x, z, h] of PAL) m.cil(0.075, 0.09, h + 0.9, MADO, { x, y: (h - 0.7) / 2, z, n: 7 }).esfera(0.11, LATON, { x, y: h + 0.14, z, n: 8 });
    if (k > 5) {
      lona(m, 3.5, 2.95, (a, b) => mezcla(mezcla(3.5, 3.8, a), mezcla(3.0, 3.15, a), b) - 0.34 * sin(a * PI) * sin(b * PI) - 0.05, (a) => ['#e2735a', '#fbf1d8', TU, '#fbf1d8'][min(7, floor(a * 8)) % 4]);
      for (let i = 0; i < 9; i++) m.pon(new T.ConeGeometry(0.13, 0.26, 3), i % 2 ? TU : '#e2735a', { x: -1.5 + i * 0.375, y: mezcla(3.0, 3.15, i / 8) - 0.2, z: 1.46, rx: PI });
      v.placa(lienzo([[-0.24, 0], [0.24, 0], [0.2, 0.24], [0, 0.36], [-0.2, 0.24]]), 0.05, '#ff9a3a', { y: 1.09, z: 1.15, bisel: 0 });
      for (let i = 0; i < 5; i++) m.cil(0.12, 0.12, 0.7, i % 2 ? '#8a5a34' : '#a06c40', { x: 1.72, y: 0.12 + floor(i / 3) * 0.23, z: -0.7 + (i % 3) * 0.27 + floor(i / 3) * 0.13, rz: PI / 2, n: 8 });
      m.cil(0.035, 0.035, 2.2, MADC, { x: -1.5, y: 1.2, z: 1.2, rx: -0.12, rz: -0.06, n: 7 }).bloque(0.4, 0.5, 0.05, MADC, { x: -1.43, y: 2.42, z: 1.06, rx: -0.12, rz: -0.06, r: 0.02 });
      m.esfera(0.34, '#c9674a', { x: -1.78, y: baja(-1.75, 0.2) + 0.3, z: 0.2, sy: 0.95, n: 16 }).cil(0.19, 0.15, 0.2, '#b85a40', { x: -1.78, y: baja(-1.75, 0.2) + 0.64, z: 0.2, n: 14 }).pon(new T.TorusGeometry(0.19, 0.04, 5, 14), '#e9a25a', { x: -1.78, y: baja(-1.75, 0.2) + 0.74, z: 0.2, rx: PI / 2 });
      for (const x of [-0.8, 0.85]) m.esfera(0.19, '#e0a052', { x, y: 1.14, z: 0.98, sy: 0.7, n: 12 });
      hal(0, 1.4, 1.7, 2.4);
    } else material(m, 2.1, 0.4, baja(2.2, 0.4));
  },
  /** El pozo: el brocal de placas con remaches, el cubo colgado de una cadena y el agua que brilla. */
  pozo({ m, v, k, baja }) {
    const az = semilla(3), F = [0, 1, 2, 3, 3, 3, 3][k], H = F * 0.34;
    m.cil(1.05, 1.05, 1.6, '#6f7a74', { y: -0.82, n: 20 }).cil(0.98, 0.98, 0.05, '#1f6a5c', { y: k > 1 ? 0.24 : 0.02, n: 22 });
    for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; m.bloque(0.74, H, 0.26, i % 2 ? HIERROC : HIERRO, { x: sin(a) * 1.14, y: H / 2, z: cos(a) * 1.14, ry: a, r: 0.05 }); for (const y of [0.12, H - 0.12]) if (H > 0.4) for (const s of [-1, 1]) m.esfera(0.05, LATON, { x: sin(a) * 1.28 + cos(a) * s * 0.26, y, z: cos(a) * 1.28 - sin(a) * s * 0.26, n: 6 }); }
    if (k > 2) m.torno([[0.9, 1.0], [1.36, 1.0], [1.36, 1.14], [0.9, 1.14], [0.9, 1.0]], LATON, { n: 28 });
    if (k > 3) { for (const s of [-1, 1]) m.bloque(0.22, 2.5, 0.22, HIERRO, { x: s * 1.14, y: 2.2, r: 0.04 }).pon(new T.ConeGeometry(0.17, 0.7, 6), HIERROC, { x: s * 1.14, y: 3.86 }).bloque(0.34, 0.14, 0.34, LATON, { x: s * 1.14, y: 3.46, r: 0.03 }); m.cil(0.1, 0.1, 2.2, LATON, { y: 2.42, rz: PI / 2, n: 10 }); }
    if (k > 4) { // la caperuza: cuatro planchas y su aguja
      for (const [a, b, y, h, q] of [[1.55, 0.86, 3.36, 0.6, HIERROC], [0.86, 0.06, 3.96, 1.1, HIERRO]]) { const g = new T.CylinderGeometry(b, a, h, 4, 1, true).toNonIndexed(); g.computeVertexNormals(); m.pon(g, q, { y: y + h / 2, ry: PI / 4 }); const d = g.clone(), p = d.attributes.position; for (let i = 0; i < p.count; i += 3) { const x = [p.getX(i), p.getY(i), p.getZ(i)]; p.setXYZ(i, p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)); p.setXYZ(i + 1, ...x); } d.computeVertexNormals(); m.pon(d, '#1f4034', { y: y + h / 2 - 0.04, ry: PI / 4 }); }
      for (const ry of [0, PI / 2, PI, -PI / 2]) m.en({ ry }, () => m.bloque(2.26, 0.1, 0.1, LATON, { y: 3.37, z: 1.1, r: 0.03 })); m.esfera(0.1, LATON, { y: 5.08, n: 8 });
    }
    if (k > 5) {
      for (let i = 0; i < 6; i++) m.pon(new T.TorusGeometry(0.075, 0.024, 5, 10), LATON, { x: 0.05, y: 2.26 - i * 0.115, z: 0.1, ry: i % 2 ? PI / 2 : 0, sy: 1.25 });
      m.torno([[0, 0], [0.18, 0], [0.25, 0.36], [0.22, 0.36], [0, 0.3]], '#aeb9bf', { x: 0.05, y: 1.2, z: 0.1, n: 14 }).torno([[0.215, 0.1], [0.24, 0.14], [0.225, 0.19]], LATON, { x: 0.05, y: 1.2, z: 0.1, n: 14 });
      m.pon(new T.TorusGeometry(0.3, 0.05, 6, 18), LATON, { x: 1.36, y: 2.42, ry: PI / 2 }); for (let i = 0; i < 3; i++) m.bloque(0.05, 0.56, 0.05, LATON, { x: 1.36, y: 2.42, rx: (i * PI) / 3, r: 0.01 });
      v.cil(0.9, 0.9, 0.03, '#58e6b4', { y: 0.74, n: 24 });
      maceta(m, -1.75, baja(-1.75, 0.5), 0.5, 0.7, az); maceta(m, 1.7, baja(1.7, 0.7), 0.7, 0.6, az);
    } else material(m, 1.7, 0.5, baja(1.8, 0.5));
  },
  /** La pérgola: de la selva. Troncos con sus horquetas, techo de lianas y hojas grandes, y la banca de siempre. */
  pergola({ m, h, k, baja, follaje }) {
    const az = semilla(21), H = 2.9, P = [[-1.7, -1], [1.7, -1], [-1.7, 1], [1.7, 1]], T1 = '#8a674c', T2 = '#7b5a42';
    P.slice(0, k > 1 ? 4 : 2).forEach(([x, z], i) => { const b = baja(x, z), g = i % 2 ? 1 : -1; m.tubo([[x, b - 0.7, z], [x + 0.1 * g, H * 0.4, z + 0.08], [x - 0.06 * g, H * 0.75, z - 0.05], [x, H + 0.06, z]], (t) => 0.2 - 0.06 * t, T1, { n: 8, tramos: 8 }); for (const q of [-1, 1]) m.tubo([[x, H - 0.75, z], [x + q * 0.2, H - 0.36, z], [x + q * 0.44, H + 0.04, z]], (t) => 0.11 - 0.03 * t, T2, { n: 6, tramos: 4 }); for (let j = 0; j < 4; j++) { const a = j * 1.57 + i; m.tubo([[x, b + 0.34, z], [x + cos(a) * 0.3, b + 0.1, z + sin(a) * 0.3], [x + cos(a) * 0.56, b - 0.12, z + sin(a) * 0.56]], (t) => 0.12 - 0.07 * t, T2, { n: 5, tramos: 4 }); } });
    if (k > 2) for (const s of [-1, 1]) m.tubo([[-2.3, H + 0.02, s], [-0.7, H + 0.15, s], [0.8, H + 0.12, s], [2.3, H + 0.04, s]], 0.13, T1, { n: 7, tramos: 8 });
    if (k > 3) for (let i = 0; i < 7; i++) m.tubo([[-1.95 + i * 0.65, H + 0.24, -1.5], [-1.95 + i * 0.65 + (az() - 0.5) * 0.24, H + 0.32, 0], [-1.95 + i * 0.65, H + 0.24, 1.5]], 0.08, i % 2 ? T2 : T1, { n: 6, tramos: 5 });
    if (k > 4) { m.bloque(2.4, 0.12, 0.6, '#c07a42', { y: 0.62, z: -0.5, r: 0.03 }).bloque(2.4, 0.42, 0.09, '#c07a42', { y: 1.05, z: -0.82, rx: -0.14, r: 0.03 }); for (const s of [-1, 1]) m.cil(0.14, 0.18, 0.9, T1, { x: s * 0.95, y: 0.16, z: -0.52, n: 9 }); }
    if (k > 5) {
      const F = [['#d8408c', '#f58ac0'], ['#e2735a', '#ffb38a'], ['#c92a78', '#f05aa6']], V = [['#2f7d46', '#6fb055'], ['#4f8a3a', '#8cc05a']], hoja = lienzo([[0, 0], [0.3, 0.36], [0.36, 0.86], [0.2, 1.36], [0, 1.7], [-0.2, 1.36], [-0.36, 0.86], [-0.3, 0.36]]);
      for (let i = 0; i < 28; i++) follaje(h, -2.1 + (i % 7) * 0.7 + (az() - 0.5) * 0.3, H + 0.38 + az() * 0.16, (floor(i / 7) - 1.5) * 0.86 + (az() - 0.5) * 0.3, 0.36 + az() * 0.12, V[i % 2], i, true);
      for (let i = 0; i < 20; i++) follaje(h, -2.1 + (i % 10) * 0.47 + (az() - 0.5) * 0.2, H + 0.5 + (i % 3) * 0.1, i < 10 ? 1.36 + az() * 0.16 : -1.1 + az() * 1.7, 0.2 + az() * 0.08, F[i % 3], i, true);
      // Las hojas grandes, por el borde, colgando hacia afuera; y las lianas con su flor.
      for (let i = 0; i < 12; i++) { const lado = i < 5 ? 0 : i < 10 ? PI : i < 11 ? PI / 2 : -PI / 2, x = i < 10 ? -1.9 + (i % 5) * 0.95 : 0; m.en({ ry: lado }, () => m.placa(hoja, 0.05, ['#4f8a3a', '#6aa348', '#3d7a3c'][i % 3], { x: lado === PI ? -x : x, y: H + 0.44, z: i < 10 ? 1.06 : 1.8, rx: PI / 2 + 0.5 + (i % 3) * 0.1, rz: (az() - 0.5) * 0.4, s: 0.82, bisel: 0.02 })); }
      for (const [x, z, L] of [[-2.05, 1.05, 1.5], [2.05, 1.05, 1.2], [-2.05, -1.05, 1.0], [2.05, -1.05, 1.5], [-1.0, 1.4, 0.6], [1.15, 1.4, 0.75]]) { m.tubo([[x, H + 0.1, z], [x + 0.08, H - L * 0.5, z + 0.05], [x, H - L, z]], 0.035, '#4f8a3a', { n: 5, tramos: 6 }); follaje(h, x, H - L, z, 0.17, F[floor(az() * 3)], 2, true); follaje(h, x + 0.05, H - L * 0.5, z, 0.14, V[0], 3, true); }
      for (const [x, z] of P) for (let i = 0; i < 3; i++) follaje(h, x + cos(i * 2.2) * 0.16, 0.3 + i * 0.42, z + sin(i * 2.2) * 0.16, 0.24 - i * 0.03, V[i % 2], i, true);
    } else material(m, 2.4, 0.2, baja(2.5, 0.2));
  },
};
/** Los juegos: la concha que da sombra arriba, y lo que trajo el mar a la arena. */
function delMar(m, baja) {
  m.en({ x: -2.1, y: 2.86, z: -0.94, rx: 0.4, s: 0.74 }, () => { const n = 9; for (let i = 0; i < n; i++) { const a = -1.32 + (i / (n - 1)) * 2.64; m.en({ rz: -a }, () => m.pon(new T.ConeGeometry(0.2, 1.24, 7), i % 2 ? '#ffd9cf' : '#ff9f8c', { y: 0.62, rx: PI, sz: 0.5 }).esfera(0.2, i % 2 ? '#ffd9cf' : '#ff9f8c', { y: 1.22, sz: 0.5, n: 9 })); } m.esfera(0.24, '#ff9f8c', { sz: 0.6, n: 10 }); });
  // La cresta del resbaladero: una ola de cada lado, y espuma donde acaba.
  for (const s of [-1, 1]) m.placa(lienzo([[0, 0], [0.5, 0], [0.62, 0.3], [0.44, 0.62], [0.12, 0.7], [0.3, 0.46], [0.24, 0.24], [0, 0.2]]), 0.1, '#5cc2c4', { x: -2.1 + s * 0.42 - 0.05, y: 1.92, z: 0.34, ry: PI / 2, bisel: 0.02 });
  for (let i = 0; i < 7; i++) m.esfera(0.17 + (i % 3) * 0.04, '#f3fbfb', { x: -2.5 + i * 0.135, y: baja(-2.1, 2.3) + 0.14, z: 2.3 + (i % 2) * 0.12, sy: 0.7, n: 9 });
  const est = lienzo(Array.from({ length: 10 }, (_, i) => [sin(i * 0.6283) * (i % 2 ? 0.13 : 0.3), cos(i * 0.6283) * (i % 2 ? 0.13 : 0.3)]));
  for (const [x, z, c, g] of [[2.3, 1.1, '#ff8f6a', 0.3], [-0.7, -1.5, '#ffc94d', 1.1]]) m.placa(est, 0.1, c, { x, y: baja(x, z) + 0.1, z, rx: -PI / 2, rz: g, bisel: 0.03 });
  for (const [x, z, s] of [[0.2, -1.7, 1], [2.7, -0.4, 0.8]]) m.en({ x, y: baja(x, z) + 0.12, z, s, ry: x }, () => { for (let i = 0; i < 6; i++) m.esfera(0.2 - i * 0.028, i % 2 ? '#fbe6cf' : '#e8b79a', { x: i * 0.13, y: 0.06 + i * 0.02, n: 10 }); });
}
/** El techo de los caballitos: un globo de gajos, con su canastilla arriba y nubes en vez de cenefa. */
function globoDeCaballitos(g, R) {
  const n = 12, C = ['#e2735a', '#fffaf0', '#3fa9b5', '#fffaf0', '#e9b95a', '#fffaf0'];
  for (let i = 0; i < n; i++) { const s = new T.SphereGeometry(R + 0.06, 3, 8, (i / n) * 6.283, 6.283 / n, 0, PI / 2); g.pon(s, C[i % 6], { y: 3.56, sy: 0.86 }); }
  g.cil(R, R, 0.05, '#e9d9b8', { y: 3.56, n: 34 }).pon(new T.TorusGeometry(R + 0.06, 0.09, 6, 36), LATON, { y: 3.6, rx: PI / 2 }).cil(0.24, 0.3, 0.26, LATON, { y: 3.56 + R * 0.88 + 0.06, n: 14 });
  g.cil(0.03, 0.04, 1, LATON, { y: 3.56 + R * 0.88 + 0.6, n: 6 }).placa(lienzo([[0, 0], [0.66, 0.17], [0, 0.36]]), 0.04, '#ff8f5a', { y: 3.56 + R * 0.88 + 0.72, bisel: 0 });
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; for (const [d, r, y] of [[0, 0.2, 0.1], [-0.13, 0.15, 0.08], [0.13, 0.14, 0.07]]) g.esfera(r, '#ffffff', { x: sin(a + d) * (R + 0.02), y: 3.34 + y, z: cos(a + d) * (R + 0.02), sy: 0.72, n: 9 }); }
}
