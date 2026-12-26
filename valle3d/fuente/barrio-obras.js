// (632) Las obras del pueblo, una cada seis paradas de la orilla, y el árbol de los años. Cada una se arma por partes: `k` va de 1, recién empezada, a 6, terminada; lo que
// ya está hecho se queda, y mientras falte algo hay material al lado. Las piezas van en la malla del barrio (barrio.js); lo que se mueve, los caballitos y el columpio, aparte.
import * as T from 'three';
import { mate } from './materiales.js';
import { maceta } from './pueblo.js';
import { tela } from './tinta.js';
import { mezcla, Modelo, semilla } from './util.js';

const { PI, sin, cos, min, floor } = Math;
const MAD = '#a9683a', MADO = '#6e4026', MADC = '#d39a5b', CREMA = '#fff4de', CAL = '#f3e6cc', ORO = '#ffc94d', ROJO = '#d93a32', HIERRO = '#26364a', TEJA = ['#d4573a', '#c84a32', '#dd6a48', '#b9422e'], PIEDRA = ['#a7a69c', '#b9b5a6', '#95968f', '#c4bda9'];

/** Un anillo de piedras de radio `r` a la altura `y`. */
function anillo(m, r, y, n, alto, grueso, az, giro = 0) { for (let i = 0; i < n; i++) { const a = ((i + giro) / n) * 6.283; m.bloque((6.4 * r) / n - 0.04, alto, grueso, PIEDRA[floor(az() * 4)], { x: sin(a) * r, y, z: cos(a) * r, ry: a, r: min(alto, grueso) * 0.22 }); } }
/** Lo que espera al lado mientras se trabaja: tablas y un bote. */
function material(m, x, z, y) { for (let f = 0; f < 3; f++) for (let i = 0; i < 3 - (f > 1); i++) m.bloque(0.24, 0.11, 1.8, ['#d9a561', '#c98a4a', '#e6bb7c'][(i + f) % 3], { x: x + i * 0.27, y: y + 0.06 + f * 0.12, z, r: 0.02 }); m.cil(0.2, 0.17, 0.34, '#8f9aa5', { x: x - 0.45, y: y + 0.17, z: z + 0.5, n: 12 }); }
/** Un techo cónico de tejas, en gajos. */
const cono = (m, r, alto, y, n = 14) => { for (let f = 0; f < 5; f++) { const a = r * (1 - f / 5), b = r * (1 - (f + 1) / 5); m.torno([[a + 0.07, y + (alto * f) / 5 - 0.05], [a + 0.07, y + (alto * f) / 5 + 0.05], [b, y + (alto * (f + 1)) / 5 + 0.02]], TEJA[f % 4], { n }); } m.esfera(0.12, ORO, { y: y + alto + 0.08, n: 10 }); };
const paloma = (m, x, y, z, ry, c = '#ffffff') => m.en({ x, y, z, ry }, () => { m.esfera(0.17, c, { sx: 0.8, sy: 0.85, sz: 1.35, n: 12 }).esfera(0.1, c, { y: 0.16, z: 0.17, n: 10 }).bloque(0.13, 0.04, 0.28, c, { y: 0.02, z: -0.27, rx: 0.2, r: 0.01 }).pon(new T.ConeGeometry(0.03, 0.09, 6).rotateX(PI / 2), '#ffb03a', { y: 0.15, z: 0.29 }); for (const s of [-1, 1]) m.esfera(0.015, '#2a1c1e', { x: s * 0.07, y: 0.19, z: 0.23, n: 6 }); });

export const OBRA = {
  /** El palomar: una torrecita encalada que asoma sobre el tejado de la panadería. */
  palomar({ m, k, baja }) {
    const az = semilla(5), H = [0, 0.5, 2.4, 4.4, 6.2, 6.2, 6.2][k], r = (y) => mezcla(1.25, 0.95, y / 6.2);
    anillo(m, 1.32, 0.05, 14, 0.5, 0.42, az);
    m.cil(1.3, 1.3, 2, '#a89f8d', { y: -1.02, n: 20 });
    if (k > 1) m.torno([[0, 0], [r(0), 0], [r(H), H], [0, H]], k < 5 ? '#c9774f' : CAL, { n: 26 });
    if (k > 1 && k < 5) for (let y = 0.3; y < H; y += 0.3) m.torno([[r(y) + 0.005, y - 0.02], [r(y) + 0.02, y], [r(y) + 0.005, y + 0.02]], '#d8cab0', { n: 26 });
    if (k > 4) { cono(m, 1.5, 1.7, 6.3, 18); m.torno([[1.0, 3.5], [1.2, 3.55], [1.2, 3.7], [1.0, 3.75]], '#e27a3f', { n: 26 }); }
    if (k > 5) {
      for (let f = 0; f < 2; f++) for (let i = 0; i < 6; i++) { const a = i * 1.047 + f * 0.52, y = 4.35 + f * 0.95; m.en({ ry: a }, () => { m.en({ y, z: r(y) - 0.03 }, () => m.cil(0.2, 0.2, 0.1, '#3a2430', { rx: PI / 2, n: 14 }).bloque(0.4, 0.24, 0.1, '#3a2430', { y: -0.12, r: 0.02 }).bloque(0.56, 0.08, 0.3, MADC, { y: -0.27, z: 0.13, r: 0.02 })); }); }
      paloma(m, 0.55, 4.31, 1.13, 0.4); paloma(m, -0.62, 5.27, 0.98, -0.9, '#d9dde4'); paloma(m, 1.2, 5.26, -0.1, 1.9); paloma(m, 0, 8.28, 0, 0.7);
      m.bloque(0.72, 1.3, 0.12, '#1f8f8c', { y: 0.7, z: r(0.6) - 0.02, r: 0.04 }).esfera(0.05, ORO, { x: 0.24, y: 0.7, z: r(0.6) + 0.07, n: 8 });
    } else material(m, 1.75, 0.8, baja(1.9, 0.8));
  },
  /** El horno de todos: la bóveda de barro sobre su mesa, con su techito de teja. */
  horno({ m, v, k, baja, hal }) {
    const az = semilla(9);
    m.caja(2.7, 2, 2.5, '#a89f8d', { y: -0.95 });
    for (let f = 0; f < (k > 1 ? 3 : 1); f++) for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { m.bloque(0.64, 0.3, 0.36, PIEDRA[floor(az() * 4)], { x: -0.98 + i * 0.65, y: 0.15 + f * 0.3, z: s * 1.06, r: 0.07 }); if (i < 3) m.bloque(0.36, 0.3, 0.66, PIEDRA[floor(az() * 4)], { x: s * 1.13, y: 0.15 + f * 0.3, z: -0.65 + i * 0.65, r: 0.07 }); } }
    if (k > 1) m.bloque(2.7, 0.14, 2.5, CREMA, { y: 0.95, r: 0.05 }).caja(2.1, 0.85, 1.9, '#8a8478', { y: 0.45 });
    if (k > 2) {
      const h = k > 3 ? 1 : 0.55, p = Array.from({ length: 8 }, (_, i) => { const a = (i / 7) * (PI / 2) * h; return [1.06 * cos(a), 1.0 + 1.0 * sin(a)]; });
      m.torno([...p, [0, p.at(-1)[1]]], ['#c98a5c', '#e2ab7c'], { z: -0.1, n: 28 });
    }
    if (k > 3) { m.bloque(0.86, 0.74, 0.42, '#b06a48', { y: 1.36, z: 0.92, r: 0.12 }).bloque(0.56, 0.5, 0.1, '#2a1a18', { y: 1.3, z: 1.1, r: 0.08 }).cil(0.17, 0.14, 0.8, '#b06a48', { y: 2.2, z: -0.45, n: 12 }); }
    if (k > 4) for (const a of [-1, 1]) for (const b of [-1, 1]) m.bloque(0.16, 4, 0.16, MADO, { x: a * 1.6, y: 1.3, z: b * 1.35, r: 0.03 });
    if (k > 5) {
      // El techo, partido en dos aguas, y la chimenea que sale por la cumbrera.
      for (const s of [-1, 1]) for (let i = 0; i < 9; i++) for (let f = 0; f < 4; f++) m.cil(0.21, 0.23, 0.52, TEJA[(i * 3 + f) % 4], { x: -1.68 + i * 0.42, y: 4.05 - f * 0.2 - 0.06, z: s * (0.26 + f * 0.44), rx: s * (PI / 2 + 0.43), n: 7 });
      m.bloque(3.7, 0.14, 0.14, MADO, { y: 4.02, r: 0.03 }).cil(0.18, 0.18, 2.1, '#b06a48', { y: 3.4, z: -0.45, n: 12 }).cil(0.24, 0.24, 0.12, '#8f4530', { y: 4.45, z: -0.45, n: 12 });
      v.bloque(0.44, 0.3, 0.06, '#ff9a3a', { y: 1.24, z: 1.15, r: 0.02 });
      for (let i = 0; i < 5; i++) m.cil(0.12, 0.12, 0.7, i % 2 ? '#8a5a34' : '#a06c40', { x: 1.62, y: 0.12 + floor(i / 3) * 0.23, z: -0.9 + (i % 3) * 0.27 + floor(i / 3) * 0.13, rz: PI / 2, n: 8 });
      m.cil(0.035, 0.035, 2.4, MADC, { x: -1.42, y: 1.3, z: 1.35, rx: -0.12, rz: -0.1, n: 7 }).bloque(0.4, 0.5, 0.05, MADC, { x: -1.3, y: 2.6, z: 1.2, rx: -0.12, rz: -0.1, r: 0.02 });
      for (const x of [-0.75, 0.8]) m.esfera(0.19, '#e0a052', { x, y: 1.12, z: 0.95, sy: 0.7, n: 12 });
      hal(0, 1.4, 1.7, 2.4);
    } else material(m, 2.1, 0.4, baja(2.2, 0.4));
  },
  /** El pozo, con su techito, su cubeta y sus macetas. */
  pozo({ m, k, baja }) {
    const az = semilla(3);
    m.cil(1.05, 1.05, 1.6, '#8a8478', { y: -0.82, n: 20 }).cil(0.98, 0.98, 0.05, '#24485a', { y: k > 1 ? 0.24 : 0.02, n: 22 });
    for (let f = 0; f < [0, 1, 2, 3, 3, 3, 3][k]; f++) anillo(m, 1.12, 0.17 + f * 0.33, 13, 0.33, 0.36, az, f % 2 ? 0.5 : 0);
    if (k > 2) m.torno([[0.92, 1.0], [1.34, 1.0], [1.34, 1.14], [0.92, 1.14], [0.92, 1.0]], CREMA, { n: 28 });
    if (k > 3) { for (const s of [-1, 1]) m.bloque(0.18, 3.3, 0.18, MADO, { x: s * 1.12, y: 1.6, r: 0.03 }); m.cil(0.09, 0.09, 2.5, MADC, { y: 2.3, rz: PI / 2, n: 10 }); }
    if (k > 4) for (const s of [-1, 1]) for (let i = 0; i < 8; i++) for (let f = 0; f < 3; f++) m.cil(0.18, 0.2, 0.46, TEJA[(i + f * 2) % 4], { x: -1.26 + i * 0.36, y: 3.62 - f * 0.24, z: s * (0.18 + f * 0.36), rx: s * (PI / 2 + 0.58), n: 7 });
    if (k > 5) {
      m.tubo([[0.05, 2.3, 0.1], [0.05, 1.66, 0.1]], 0.025, CREMA, { n: 5, tramos: 1 }).torno([[0, 0], [0.18, 0], [0.24, 0.36], [0.21, 0.36], [0, 0.3]], MADC, { x: 0.05, y: 1.24, z: 0.1, n: 14 }).torno([[0.215, 0.12], [0.235, 0.15], [0.225, 0.2]], HIERRO, { x: 0.05, y: 1.24, z: 0.1, n: 14 });
      for (const [q, a] of [[-0.2, 0], [0.12, 0.6], [0.4, 1.2]]) m.torno([[0.09, -0.1], [0.12, 0], [0.09, 0.1]], CREMA, { x: q * 0.6, y: 2.3, rz: PI / 2, rx: a, n: 10 });
      m.bloque(0.07, 0.42, 0.07, HIERRO, { x: 1.27, y: 2.13, r: 0.02 }).bloque(0.3, 0.07, 0.07, HIERRO, { x: 1.4, y: 1.95, r: 0.02 });
      maceta(m, -1.75, baja(-1.75, 0.5), 0.5, 0.7, az); maceta(m, 1.7, baja(1.7, 0.7), 0.7, 0.6, az);
    } else material(m, 1.7, 0.5, baja(1.8, 0.5));
  },
  /** Los juegos de los oseznos: el resbaladero y el subibaja, en su arenal. */
  juegos({ m, k, baja }) {
    const g = new T.BufferGeometry(), q = [], ix = [], N = 32; // la arena, que sigue el terreno
    for (let a = 0; a < 5; a++) for (let i = 0; i <= N; i++) { const x = (sin((i / N) * 6.283) * 3.2 * a) / 4, z = (cos((i / N) * 6.283) * 2.45 * a) / 4; q.push(x, baja(x, z) + 0.07, z); if (a < 4 && i < N) { const b = a * (N + 1) + i; ix.push(b, b + N + 1, b + 1, b + 1, b + N + 1, b + N + 2); } }
    g.setAttribute('position', new T.Float32BufferAttribute(q, 3)); g.setIndex(ix); g.computeVertexNormals();
    m.pon(g, '#e6cf98');
    for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283, x = sin(a) * 3.2, z = cos(a) * 2.45; m.esfera(0.24, PIEDRA[i % 4], { x, y: baja(x, z) + 0.06, z, sy: 0.7, n: 8 }); }
    if (k > 1) { // la escalerita y la torre
      for (const a of [-1, 1]) for (const b of [-1, 1]) m.bloque(0.12, 2.9, 0.12, k > 5 ? '#e8573c' : MADC, { x: -2.1 + a * 0.4, y: 1.3, z: -0.6 + b * 0.4, r: 0.02 });
      m.bloque(1, 0.1, 1, MAD, { x: -2.1, y: 1.85, z: -0.6, r: 0.02 });
      for (let i = 0; i < 5; i++) m.bloque(0.7, 0.07, 0.1, MADC, { x: -2.1, y: 0.35 + i * 0.32, z: -1.42 + i * 0.09, r: 0.02 });
      for (const s of [-1, 1]) m.bloque(0.08, 2, 0.1, MADC, { x: -2.1 + s * 0.38, y: 0.95, z: -1.26, rx: 0.27, r: 0.02 });
    }
    if (k > 2) { // el resbaladero: una canal que baja y se endereza
      const c = ['#3f8fd0', '#5fa8dc'], P = Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [mezcla(-0.05, 2.35, u), 1.88 - 1.72 * (u * u * (3 - 2 * u))]; });
      for (let i = 0; i < 8; i++) { const [a, y0] = P[i], [b, y1] = P[i + 1], L = Math.hypot(b - a, y1 - y0) + 0.03, rx = Math.atan2(y0 - y1, b - a); m.en({ x: -2.1, y: (y0 + y1) / 2, z: (a + b) / 2, rx }, () => { m.caja(0.72, 0.06, L, k > 5 ? c[0] : '#c9ced4'); for (const s of [-1, 1]) m.caja(0.06, 0.24, L, k > 5 ? c[1] : '#b9bec4', { x: s * 0.36, y: 0.09 }); }); }
    }
    if (k > 3) { m.bloque(0.3, 0.75, 0.5, k > 5 ? '#2f8f5b' : MADO, { x: 1.2, y: 0.38, r: 0.05 }).cil(0.08, 0.08, 0.7, HIERRO, { x: 1.2, y: 0.76, rx: PI / 2, n: 8 }); }
    if (k > 4) m.en({ x: 1.2, y: 0.84, rz: 0.17 }, () => { m.bloque(3.3, 0.12, 0.42, k > 5 ? ORO : MADC, { r: 0.03 }); for (const s of [-1, 1]) m.cil(0.035, 0.035, 0.5, HIERRO, { x: s * 1.05, y: 0.5, rx: PI / 2, n: 6 }).bloque(0.06, 0.5, 0.06, HIERRO, { x: s * 1.05, y: 0.28, r: 0.01 }); });
    if (k > 5) { // el techito de lona y la cubeta con su palita
      m.pon(new T.ConeGeometry(0.86, 0.7, 4, 1), (x, _y, z) => (floor((Math.atan2(z, x) + PI) / 1.5708) % 2 ? '#ffd05e' : CREMA), { x: -2.1, y: 3.08, z: -0.6, ry: PI / 4 });
      m.torno([[0, 0], [0.13, 0], [0.18, 0.28], [0.15, 0.28], [0, 0.2]], '#e8573c', { x: 0.3, y: 0.06, z: 1.3, n: 14 }).torno([[0, 0.3], [0.34, 0]], '#dcc286', { x: 0.75, y: 0.04, z: 1.5, n: 12 }).bloque(0.05, 0.3, 0.05, '#3f8fd0', { x: 0.72, y: 0.4, z: 1.5, rz: 0.3, r: 0.01 });
    } else material(m, 2.9, -1.4, baja(3, -1.4));
  },
  /** La pérgola: vigas de madera cubiertas de veraneras, con su banca. */
  pergola({ m, h, k, baja, follaje }) {
    const az = semilla(21), H = 2.9, P = [[-1.7, -1], [1.7, -1], [-1.7, 1], [1.7, 1]];
    P.slice(0, k > 1 ? 4 : 2).forEach(([x, z]) => m.bloque(0.24, H + 1, 0.24, CREMA, { x, y: H / 2 - 0.5, z, r: 0.04 }).bloque(0.42, 0.3, 0.42, '#d6c6a2', { x, y: baja(x, z) + 0.1, z, r: 0.05 }));
    if (k > 2) for (const s of [-1, 1]) m.bloque(4.4, 0.2, 0.18, MADC, { y: H + 0.08, z: s, r: 0.03 });
    if (k > 3) for (let i = 0; i < 9; i++) m.bloque(0.12, 0.16, 2.9, MAD, { x: -1.9 + i * 0.475, y: H + 0.24, r: 0.02 });
    if (k > 4) { m.bloque(2.4, 0.12, 0.6, '#c07a42', { y: 0.62, z: -0.5, r: 0.03 }).bloque(2.4, 0.42, 0.09, '#c07a42', { y: 1.05, z: -0.82, rx: -0.14, r: 0.03 }); for (const s of [-1, 1]) m.bloque(0.12, 0.9, 0.56, HIERRO, { x: s * 0.95, y: 0.16, z: -0.52, r: 0.03 }); }
    if (k > 5) {
      // Las veraneras suben tupidas por cada poste y se echan sobre las vigas.
      const F = [['#c92a78', '#f05aa6'], ['#d8408c', '#f58ac0'], ['#b8246c', '#e85a9e']].map((q) => q.map((c) => tela('veraneras', c))), V = ['#3f7f45', '#6fae55'];
      for (const [x, z] of P) for (let i = 0; i < 9; i++) { const y = 0.25 + i * 0.32; follaje(h, x + cos(i * 2.2) * 0.13, y, z + sin(i * 2.2) * 0.13, 0.22 + az() * 0.08 + i * 0.012, i % 3 === 1 ? V : F[i % 3], i, true); }
      for (let i = 0; i < 26; i++) follaje(h, -2 + (i % 9) * 0.5 + (az() - 0.5) * 0.3, H + 0.36 + az() * 0.1, (floor(i / 9) - 1) * 1.05 + (az() - 0.5) * 0.4, 0.42 + az() * 0.14, i % 4 === 2 ? V : F[i % 3], i, true);
      for (let i = 0; i < 9; i++) follaje(h, -1.95 + i * 0.49, H - 0.02 - (i % 3) * 0.12, 1.2, 0.2 + az() * 0.07, F[i % 3], i, true);
    } else material(m, 2.4, 0.2, baja(2.5, 0.2));
  },
  /** Los caballitos: la rueda de los oseznos. Terminada, da vueltas despacio; ya hecha, lo que gira va en su propia malla. */
  caballitos({ m, v, k, G, baja, hal, charco }) {
    const R = 2.3, C = ['#f4f0e6', '#d99a6c', '#8fb7d9', '#f2a7b8', '#f4f0e6', '#c98a5c'], S = [ROJO, '#3f8fd0', '#ffc94d', '#2f8f5b', '#8a5fd0', '#e8573c'];
    m.cil(R + 0.25, R + 0.35, 0.3, '#d6c6a2', { y: 0.1, n: 34 }).cil(R + 0.3, R + 0.3, 1.2, '#a89f8d', { y: -0.6, n: 34 });
    const gira = (g, q) => {
      g.cil(R + 0.1, R + 0.1, 0.12, '#c98a4a', { y: 0.31, n: 34 });
      if (q > 1) g.cil(0.34, 0.4, 3.3, CREMA, { y: 2, n: 18 }).torno([[0.42, 1.2], [0.5, 1.26], [0.42, 1.34]], ORO, { n: 18 });
      if (q > 2) for (let i = 0; i < 12; i++) g.en({ ry: (i / 12) * 6.283 }, () => g.bloque(1.24, 0.42, 0.07, i % 2 ? ROJO : CREMA, { y: 3.42, z: R + 0.02, r: 0.03 }).esfera(0.09, ORO, { y: 3.18, z: R + 0.06, n: 8 }));
      if (q > 3) { const n = 12; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, b = ((i + 1) / n) * 6.283, t = new T.BufferGeometry(); t.setAttribute('position', new T.Float32BufferAttribute([sin(a) * R, 3.62, cos(a) * R, sin(b) * R, 3.62, cos(b) * R, 0, 4.75, 0], 3)); t.setIndex([0, 1, 2]); t.computeVertexNormals(); g.pon(t, i % 2 ? ROJO : CREMA); } g.cil(R, R, 0.05, '#e9d9b8', { y: 3.6, n: 34 }).esfera(0.17, ORO, { y: 4.85, n: 12 }); }
      if (q > 4) for (let i = 0; i < 6; i++) g.en({ ry: i * 1.0472 }, () => g.cil(0.035, 0.035, 3.2, ORO, { x: 1.62, y: 1.95, n: 6 }));
      if (q > 5) for (let i = 0; i < 6; i++) g.en({ ry: i * 1.0472 }, () => g.en({ x: 1.62, y: 1.2 + (i % 2) * 0.32 }, () => {
        const c = C[i], t = '#5a3a2a';
        g.esfera(0.3, c, { sz: 1.75, sy: 0.95, n: 14 }).tubo([[0, 0.1, 0.36], [0, 0.42, 0.56], [0, 0.62, 0.62]], (u) => 0.19 - u * 0.05, c, { n: 9, tramos: 6 }).esfera(0.15, c, { y: 0.62, z: 0.74, sz: 1.7, rx: 0.35, n: 12 });
        for (const s of [-1, 1]) g.bloque(0.05, 0.13, 0.05, c, { x: s * 0.07, y: 0.82, z: 0.62, r: 0.02 }).esfera(0.025, '#2a1c1e', { x: s * 0.13, y: 0.68, z: 0.74, n: 6 });
        for (const [s, z, r] of [[-1, 0.34, 0.5], [1, 0.34, -0.1], [-1, -0.36, -0.4], [1, -0.36, 0.2]]) g.en({ x: s * 0.14, y: -0.16, z, rx: r }, () => g.cil(0.075, 0.055, 0.5, c, { y: -0.24, n: 8 }).cil(0.065, 0.07, 0.09, t, { y: -0.5, n: 8 }));
        for (let j = 0; j < 5; j++) g.esfera(0.08, t, { y: 0.78 - j * 0.12, z: 0.5 - j * 0.07, n: 7 });
        g.tubo([[0, 0.12, -0.5], [0, 0.05, -0.72], [0, -0.25, -0.78]], (u) => 0.09 - u * 0.04, t, { n: 7, tramos: 5 }).bloque(0.5, 0.1, 0.46, S[i], { y: 0.27, z: -0.05, r: 0.04 }).bloque(0.62, 0.22, 0.3, S[i], { y: 0.12, z: -0.05, r: 0.05 }).cil(0.03, 0.03, 0.4, ORO, { y: 0.5, z: 0.5, rz: PI / 2, n: 6 });
      }));
    };
    if (k < 6) { gira(m, k); material(m, 3.1, 0.2, baja(3.2, 0.2)); return; }
    const g = new Modelo('obras');
    gira(g, 6);
    for (let i = 0; i < 12; i++) v.esfera(0.08, ['#ffd27a', '#fff0c0'][i % 2], { x: sin(i * 0.5236) * (R + 0.2), y: 0.42, z: cos(i * 0.5236) * (R + 0.2), n: 8 });
    // De noche, una vuelta de foquitos arriba y otra en el borde del piso, con su resplandor.
    for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, x = sin(a), z = cos(a); v.esfera(0.1, ['#ffd27a', '#fff0c0'][i % 2], { x: x * (R + 0.12), y: 3.68, z: z * (R + 0.12), n: 8 }); hal(x * (R + 0.14), 3.68, z * (R + 0.14), 1.1); if (i % 2) hal(x * (R + 0.22), 0.44, z * (R + 0.22), 0.8); }
    hal(0, 2.4, 0, 6);
    charco?.(3.9);
    const o = new T.Mesh(g.geometria(), mate()), q = new T.Vector3().applyMatrix4(m.m);
    o.position.copy(q);
    o.castShadow = o.receiveShadow = true;
    // Una vuelta cada veintiséis segundos.
    o.userData.mueve = (t) => { o.rotation.y = (t * 0.2417) % 6.283; };
    G.add(o);
  },
};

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
