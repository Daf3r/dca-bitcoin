// El teleférico, hecho de la playa y del arrecife: la estación de abajo es un rancho de palma sobre piedra de coral; la de arriba lleva por techo una valva de abanico. Los postes son troncos lavados amarrados con soga.
// Las medidas son las de antes: la polea, el paso de las cabinas, el andén y la baranda siguen en su sitio.
import * as T from 'three';
import { mataDeCoral } from './camp-casa.js';
import { MAR, abanicoDeMar, flotador, palmaDosAguas, red, tronco, valva } from './mar.js';
import { mezcla, semilla } from './util.js';

const { PI, sin, cos, abs, hypot, atan2, max, min, round } = Math, T1 = MAR.tronco, T2 = MAR.tronco2, T3 = MAR.tronco3;
const amarre = (m, x, y, z, r, o = {}) => { for (const k of [-0.09, 0, 0.09]) m.torno([[r, -0.05], [r * 1.16, 0], [r, 0.05]], MAR.soga, { x, y: y + k, z, n: 7, ...o }); };
/** Una estación, con la salida de las cabinas hacia -z. `suelo(x, z)`, la altura del terreno desde su piso. `K`: { LADO, CAE, FIERRO }. Devuelve dónde va su farol. */
export function estacion(m, v, suelo, piedra, { LADO, CAE, FIERRO }) {
  const W = 6.4, z0 = -3.5, z1 = 2.7, zm = (z0 + z1) / 2, L = z1 - z0, az = semilla(piedra ? 61 : 62);
  if (piedra) {
    const y0 = Math.min(suelo(-W / 2, z1), suelo(W / 2, z1), suelo(0, z1)) - 0.4; m.bloque(W, -y0 - 0.2, L, ['#d8b796', '#f3dcc0'], { y: (y0 - 0.2) / 2, z: zm, r: 0.22 });
    // La cara: piedras de coral redondas, y entre ellas alguna concha.
    for (let f = 0; f < 4; f++) for (let i = 0; i < 6; i++) { const y = -0.6 - f * 0.6, x = -2.75 + i * 1.08 + (f % 2) * 0.32; if (y < y0 + 0.4 || x > 2.95) continue; if ((i * 3 + f * 5) % 11 === 4) m.en({ x, y: y - 0.2, z: z1 + 0.02 }, () => valva(m, { alto: 0.48, rayos: 7, n: 2, filas: 4, orejas: false, C: [MAR.coral, MAR.cal, MAR.cal, MAR.rosa] })); else m.esfera(1, ['#f7e6d0', '#eacdb0', '#ffd9c8'][(i + f) % 3], { x, y, z: z1, sx: 0.44 + az() * 0.08, sy: 0.25, sz: 0.12, n: 7, m: 5 }); }
  } else for (const x of [-W / 2 + 0.3, 0, W / 2 - 0.3]) for (const z of [z0 + 0.3, zm, z1 - 0.3]) { const y = min(suelo(x, z) - 0.5, -0.3); m.tubo([[x + (az() - 0.5) * 0.3, y, z], [x, y * 0.4, z + 0.05], [x, 0, z]], (t) => 0.23 - 0.05 * t, T1, { n: 7, tramos: 3, tapas: false }); if (y < -1.2) amarre(m, x, y * 0.3, z, 0.21); }
  // El andén, de tablas lavadas.
  m.bloque(W + 0.3, 0.2, L + 0.3, T2, { y: -0.12, z: zm, r: 0.05 }); for (let i = 0; i < 12; i++) m.caja(W + 0.1 + (az() - 0.5) * 0.2, 0.08, L / 12 - 0.06, i % 3 ? T3 : '#b99d78', { y: 0.02, z: z0 + (i + 0.5) * (L / 12) });
  // Barandas de palo con dos sogas; en un lado, la red puesta a secar con sus flotadores.
  for (const s of [-1, 1]) { const x = s * (W / 2 - 0.1); for (let i = 0; i <= 4; i++) { const z = mezcla(z0 + 0.1, z1 - 0.1, i / 4); m.cil(0.075, 0.09, 1.0, T1, { x, y: 0.5, z, n: 7 }).esfera(0.1, T3, { x, y: 1.02, z, n: 7 }); } for (const y of [0.5, 0.9]) m.tubo(Array.from({ length: 9 }, (_, i) => [x, y - 0.07 * abs(sin((i / 2) * PI)), mezcla(z0 + 0.1, z1 - 0.1, i / 8)]), 0.045, MAR.soga2, { n: 4, tramos: 12, tapas: false }); }
  m.en({ x: W / 2 - 0.02, z: zm }, () => red(m, (a, b) => [0.06, 0.94 - b * 0.7, (a - 0.5) * 3.4], 7, 3)); flotador(m, v, W / 2 + 0.16, 0.5, 0.2, 0.2); flotador(m, v, W / 2 + 0.16, 0.42, -1.5, 0.16, '#ffb3a0');
  const H = CAE + 1.35; let se = 1;
  for (const s of [-1, 1]) for (const z of [-0.75, 2.5]) { tronco(m, [[s * 3.05, -0.1, z], [s * 2.93, H * 0.45, z + 0.05], [s * 2.95, H + 0.15, z]], 0.24, { sem: ++se, c: [T2, T1], n: 8 }); m.torno([[0.44, -0.1], [0.4, 0.14], [0.28, 0.3]], '#f3dcc0', { x: s * 3.05, y: 0.06, z, n: 10 }); amarre(m, s * 2.95, H - 0.02, z, 0.24); m.tubo([[s * 2.9, H - 1.05, z], [s * 2.05, H - 0.06, z]], 0.1, T1, { n: 6, tramos: 1 }); }
  for (const z of [-0.75, 2.5]) tronco(m, [[-3.35, H + 0.02, z], [0, H + 0.08, z], [3.35, H, z]], 0.2, { sem: ++se, c: [T2, T1], n: 8 }); for (const s of [-1, 1]) tronco(m, [[s * 2.95, H + 0.12, -1.2], [s * 2.95, H + 0.16, 2.9]], 0.15, { sem: ++se, c: [T2, T3], n: 7, nudos: 0 });
  if (piedra) {
    // Techo de palma, con un abanico de coral en cada hastial.
    m.en({ y: H + 0.1, z: 0.88, ry: PI / 2 }, () => palmaDosAguas(m, 4.1, 6.3, 2.05, { sem: 21, a: 0.5 })); for (const [z, g] of [[3.42, 0], [-1.68, PI]]) m.en({ y: H + 0.32, z, ry: g }, () => valva(m, { alto: 1.25, rayos: 9, n: 3, filas: 6, C: [MAR.coral, MAR.rosa, MAR.cal, MAR.rosa] }));
  } else {
    // Techo de una sola valva: la charnela atrás y la orilla, en ondas, hacia las cabinas.
    m.en({ y: H + 0.42, z: 3.5, rx: -PI / 2 + 0.17 }, () => valva(m, { alto: 5.9, ancho: 0.98, rayos: 9, onda: 0.026, hondo: 0.2, n: 5, filas: 9, grueso: 0.03, orejas: false, C: ['#ff9d8c', '#fff0e2', MAR.cal, '#ffd3e2'] })); m.en({ x: -3.0, y: 0.05, z: 2.75, s: 0.42 }, () => mataDeCoral(m, { C: ['#e0705c', '#ff9d8c', '#fff0e2'] })); m.en({ x: 2.75, y: 0.04, z: 2.75 }, () => abanicoDeMar(m, 1.5));
    for (const s of [-1, 1]) m.tubo([[s * 1.1, H + 0.1, 2.5], [s * 0.5, H + 0.6, 3.3]], 0.12, T1, { n: 6, tramos: 1 });
    // Los puntales que cargan la valva: dos adelante, en V, y dos atrás.
    for (const s of [-1, 1]) for (const [z, x0, x1, h] of [[-0.75, 2.86, 1.95, 1.8], [2.5, 2.86, 1.0, 1.02]]) { m.tubo([[s * x0, H + 0.12, z], [s * x1, H + h, z]], 0.11, T1, { n: 6, tramos: 1 }); amarre(m, s * x0, H + 0.2, z, 0.17); }
  }
  // La polea y su eje, de la viga: de latón y fierro, como siempre.
  m.pon(new T.TorusGeometry(LADO, 0.13, 6, 30), FIERRO, { y: CAE + 0.1, z: 0.8, rx: PI / 2 }); for (let i = 0; i < 4; i++) m.caja(LADO * 2, 0.1, 0.14, '#4b6472', { y: CAE + 0.1, z: 0.8, ry: (i * PI) / 4 }); m.cil(0.24, 0.24, 1.6, '#e0a23c', { y: CAE + 0.6, z: 0.8, n: 14 }); tronco(m, [[0, H + 0.15, -0.9], [0, H + 0.18, 2.7]], 0.17, { sem: 33, c: [T2, T1], nudos: 0 });
  // Un farol: una boya de vidrio colgada.
  m.cil(0.025, 0.025, 0.5, MAR.soga2, { x: 2.1, y: H - 0.36, z: 2.62, n: 5 }); flotador(m, v, 2.1, H - 0.84, 2.62, 0.24, '#ffe6a6');
  void hypot; void atan2; void max; void round; void cos; return [2.1, H - 0.84, 2.62];
}
/** Una torre: cuatro troncos que se juntan, amarrados con soga, y la cruceta con sus poleas. `y`, el alto del cable; `K`: { LADO, ABRE, FIERRO }. */
export function torre(m, y, { LADO, ABRE, FIERRO }) {
  const a = LADO * ABRE; let k = 40;
  for (const s of [-1, 1]) for (const z of [-0.62, 0.62]) tronco(m, [[s * 1.02, -0.7, z * 1.7], [s * 0.56, y * 0.5, z * 0.98], [s * 0.16, y + 0.62, z * 0.34]], 0.2, { sem: ++k, c: [T2, T1], n: 7, nudos: 1 });
  for (const t of [0.24, 0.5, 0.76]) { const w = mezcla(1.02, 0.18, t), d = mezcla(1.05, 0.22, t), h = mezcla(-0.7, y + 0.5, t); for (const s of [-1, 1]) { m.tubo([[-w - 0.22, h - 0.1, d * s], [w + 0.22, h + 0.1, d * s]], 0.085, T3, { n: 6, tramos: 1 }).tubo([[w * s, h - 0.06, -d - 0.16], [w * s, h + 0.06, d + 0.16]], 0.085, T3, { n: 6, tramos: 1 }); for (const q of [-1, 1]) m.torno([[0.2, -0.1], [0.27, 0], [0.2, 0.1]], MAR.soga, { x: w * s, y: h, z: d * q, n: 8 }); } }
  tronco(m, [[-a - 0.75, y + 0.66, 0], [0, y + 0.72, 0], [a + 0.75, y + 0.62, 0]], 0.2, { sem: 47, c: [T2, T1], n: 8 }); m.torno([[0.3, -0.12], [0.36, 0], [0.3, 0.12]], MAR.soga, { y: y + 0.68, n: 10 }).torno([[0.3, -0.12], [0.34, 0], [0.3, 0.14]], MAR.soga, { y: y + 0.44, n: 10 }); m.en({ y: y + 0.78, z: 0.05 }, () => valva(m, { alto: 0.95, rayos: 9, n: 2, filas: 5, C: [MAR.coral, MAR.cal, MAR.cal, MAR.rosa] }));
  for (const s of [-1, 1]) { m.bloque(0.12, 0.5, 0.12, FIERRO, { x: s * (a + 0.24), y: y + 0.32, r: 0.03 }); for (const z of [-0.3, 0.3]) m.cil(0.17, 0.17, 0.12, FIERRO, { x: s * (a + 0.12), y: y - 0.02, z, rz: PI / 2, n: 14 }); m.bloque(0.08, 0.1, 0.8, '#4b6472', { x: s * (a + 0.2), y: y + 0.06, r: 0.02 }); }
  for (let i = 0; i < 6; i++) { const f = i * 1.05 + 0.3; m.pon(new T.IcosahedronGeometry(0.75, 1), ['#f0dcc6', '#e2c6aa', '#f7e8d6'][i % 3], { x: cos(f) * 0.95, y: -0.35, z: sin(f) * 1.1, sy: 0.72, ry: f }); }
}
/** Un pórtico: dos troncos por fuera de las cabinas y la viga. */
export function portico(m, y, pies, { LADO, FIERRO }) {
  const L = 3.62; [-1, 1].forEach((s, i) => { const alto = y + 0.95; tronco(m, [[s * (L + 0.14), pies[i] - 0.5, 0], [s * L, mezcla(pies[i], alto, 0.5), 0.04], [s * L, alto + 0.12, 0]], 0.19, { sem: 50 + i, c: [T2, T1], n: 7 }); m.pon(new T.IcosahedronGeometry(0.5, 1), '#f0dcc6', { x: s * (L + 0.14), y: pies[i] + 0.02, sy: 0.7 }); m.tubo([[s * (L - 0.05), y + 0.1, 0], [s * (L - 0.95), y + 0.82, 0]], 0.09, T3, { n: 6, tramos: 1 }); m.torno([[0.19, -0.14], [0.26, 0], [0.19, 0.14]], MAR.soga, { x: s * L, y: y + 0.84, n: 8 });
    m.bloque(0.12, 0.72, 0.12, FIERRO, { x: s * (LADO + 0.24), y: y + 0.42, r: 0.03 }); for (const z of [-0.3, 0.3]) m.cil(0.17, 0.17, 0.12, FIERRO, { x: s * (LADO + 0.12), y: y - 0.02, z, rz: PI / 2, n: 14 }); m.bloque(0.08, 0.1, 0.8, '#4b6472', { x: s * (LADO + 0.2), y: y + 0.06, r: 0.02 }); });
  tronco(m, [[-L - 0.45, y + 0.9, 0], [0, y + 0.96, 0], [L + 0.45, y + 0.88, 0]], 0.18, { sem: 55, c: [T2, T1], n: 8 });
}
/** El techo de la cabina: un caparazón de placas, como el de ella. */
export function techoDeCabina(m, y, w, d) { const N = 24, C = [MAR.carey2, MAR.carey, '#2f8a9a']; const p = [], c = [], q = new T.Color(); const P = (i, j) => { const f = (j / N) * PI * 2, k = [1, 0.86, 0.52, 0.02][i], h = [0, 0.2, 0.4, 0.46][i]; return [sin(f) * w * k, y + h, cos(f) * d * k]; }; for (let i = 0; i < 3; i++) for (let j = 0; j < N; j++) { const t = i === 2 ? '#3fa39a' : C[(Math.floor(j / 4) + i) % 3], junta = j % 4 === 0; for (const [a, b] of [[i, j], [i, j + 1], [i + 1, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]]) { p.push(...P(a, b)); q.set(junta ? '#f3dca8' : t).toArray(c, c.length); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(Array.from({ length: p.length / 3 }, (_, i) => i)); g.computeVertexNormals(); m.pon(g, new Float32Array(c)); m.torno([[0.9, 0], [1.02, 0.03], [1, 0.1], [0.9, 0.08]], '#f3dca8', { y: y - 0.04, sx: w, sz: d, n: 30 }); }
