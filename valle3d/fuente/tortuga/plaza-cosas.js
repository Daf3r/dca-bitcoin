// (941) Lo que llevan y lo que hay en las actividades de la plaza (../en-la-plaza.js), en la montaña tortuga: barquitos de concha con su vela de hoja, la rayuela hecha a dedo en la arena, la tina de almeja gigante y los instrumentos que da el mar.
// Con los mismos nombres y medidas que los del valle; lo que no se nombra aquí es el de siempre.
import * as T from 'three';
import { ALMEJA } from './almeja.js';
import { arma, enCapa } from './enseres.js';
import { MAR, caracol, estrella, manta, valva } from './piezas-mar.js';
import { bufanda as tejida, correa, enElSuelo, monton, nudo as nudoTejido, toalla as deTela } from '../plaza-cosas.js';
import { RAYUELA } from './plaza-lugares.js';
import { PISO } from './pueblo.js';
import { mezcla, Modelo, paso, semilla } from './util.js';

export * from '../plaza-cosas.js';

const { PI, abs, cos, floor, max, min, sin } = Math, ARO = 2 * PI, C0 = new T.Color(), C1 = new T.Color(), tono = (a, b, t) => `#${C0.set(a).lerp(C1.set(b), min(1, max(0, t))).getHexString()}`;

// ── La fuente ── Por fuera de las tortuguitas de piedra, entre los chorros y la orilla.
export const BARCO = { gorro: 48, r: () => 1.94, agua: 0.8, mide: 0.92, lugar: 29, alla: { peluche: 8, guia: 39, chiquitin: 301, peque: 274, camisita: 246 }, parte: { chiquitin: 284, peque: 252, camisita: 221 } }, TONOS = ['#7fd6ca', '#ffc95c', '#c7a5f5', '#fff1dc', '#ff8fb0'];
/** Una canoa de concha: larga y baja, con los rayos de proa a popa, el nácar por dentro y el filo claro. */
export function casco(m) {
  const N = 26, K = 20, borda = (d) => 0.15 + 0.1 * d ** 2.4, quilla = (d) => 0.015 + 0.13 * d ** 3.2, manga = (d) => 0.165 * (1 - d * d) ** 0.55;
  const pared = (g) => (i, j) => {
    const x = i / N - 0.5, d = abs(2 * x), a = (j / K - 0.5) * PI, c = cos(a), ralla = g ? 0 : 0.007 * cos(a * 22) * (1 - d ** 4), w = max(0, manga(d) - g) + ralla, y0 = quilla(d) + g * 0.9;
    return [x * (1 - g * 0.6), borda(d) - (borda(d) - y0) * c ** 0.75, sin(a) * w, g ? '#fff6ee' : tono(tono('#ffffff', '#dcbcae', 0.5 - 0.5 * cos(a * 22)), '#fff8f0', paso(0.3, 0, c))];
  };
  m.pon(...manta(N, K, pared(0)), { de: 'concha' }).pon(...manta(N, K, pared(0.02), true), { de: 'concha' });
  for (const l of [-1, 1]) m.tubo(Array.from({ length: 15 }, (_, i) => { const x = i / 14 - 0.5, d = abs(2 * x); return [x * 1.01, borda(d), manga(d) * l]; }), 0.013, '#fffaf2', { n: 6, tramos: 28, de: 'concha' });
}
/** La vela: un triángulo de manta clara en su palo, con una franja de coral, igual que la de papel del valle. */
export function vela(m) {
  m.tubo([[0, 0.04, 0], [0.004, 0.42, 0], [0, 0.8, 0]], 0.017, '#a87a50', { n: 7, tramos: 5, de: 'palo' });
  const pano = (g) => (i, j) => { const v = i / 12, h = (j / 10) * 2 - 1, w = 0.3 * (1 - v) + 0.004; return [h * w, 0.17 + 0.6 * v - 0.03 * (1 - h * h) * (1 - v), 0.022 + 0.07 * (1 - h * h) * sin(PI * min(1, v * 1.15 + 0.08)) + g, i === 2 || i === 3 ? '#ff9d88' : '#fff7e6']; };
  m.pon(...manta(12, 10, pano(0.006), true), { de: 'algodon' }).pon(...manta(12, 10, pano(-0.006)), { de: 'algodon' });
}

// ── La rayuela ──
/** Cuadros de arena de colores, tendida a puños sobre el mosaico, con su orilla de concha molida y una concha en las esquinas; los números, a dedo. */
export function rayuela() {
  const X0 = RAYUELA.casillas[0] - 0.95, X1 = RAYUELA.casillas.at(-1) + 1.35, A = 3.3, L = X1 - X0, E = 120, c = document.createElement('canvas'), x = c.getContext('2d'), az = semilla(43), S = 0.72;
  c.width = Math.round(L * E); c.height = A * E; x.lineCap = x.lineJoin = 'round';
  const px = (v) => (v - X0) * E, pz = (v) => (v + A / 2) * E, traza = (P, col, w, k, dx, dy) => { x.strokeStyle = col; x.lineWidth = w; x.globalAlpha = k; x.beginPath(); P.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a + dx, b + dy)); x.stroke(); };
  // La luz viene de arriba a la izquierda: el bordo claro de un lado, el fondo oscuro del otro.
  const tiembla = (P) => P.flatMap(([a, b], i) => { const [p, q] = P[i + 1] ?? [a, b], n = i < P.length - 1 ? max(1, floor(Math.hypot(p - a, q - b) / 26)) : 1; return Array.from({ length: n }, (_, k) => [a + ((p - a) * k) / n + (az() - 0.5) * 3.4, b + ((q - b) * k) / n + (az() - 0.5) * 3.4]); });
  const surco = (l, w = 12) => { const P = tiembla(l); traza(P, '#fff6e0', w + 5, 0.55, 2, 3); traza(P, '#6e3f1e', w, 0.8, 0, 0); x.globalAlpha = 1; }, orilla = (l) => { const P = tiembla(l); traza(P, '#6e4a2a', 21, 0.35, 2, 4); traza(P, '#fff9ec', 18, 0.97, 0, 0); traza(tiembla(l), '#ffffff', 9, 0.8, -2, -2); x.globalAlpha = 1; };
  const arena = (dibuja, c) => { x.fillStyle = c; x.globalAlpha = 0.93; x.beginPath(); dibuja(); x.fill(); x.globalAlpha = 1; };
  const NUM = { 1: [[[-14, -26], [2, -44], [2, 44]]], 2: [[[-24, -24], [-10, -44], [12, -44], [24, -26], [18, -4], [-26, 44], [26, 44]]], 3: [[[-22, -40], [14, -44], [22, -24], [0, -2], [24, 14], [16, 42], [-24, 40]]], 4: [[[14, 44], [14, -44], [-26, 18], [28, 18]]], 5: [[[22, -44], [-18, -44], [-20, -6], [10, -8], [24, 16], [10, 42], [-22, 38]]], 6: [[[16, -44], [-14, -14], [-22, 20], [-2, 44], [22, 24], [6, 2], [-20, 14]]], 7: [[[-24, -44], [24, -44], [-4, 44]]], 8: [[[2, -2], [-20, -22], [0, -44], [20, -22], [-22, 22], [0, 44], [22, 22], [2, -2]]] };
  const TA = ['#f79a86', '#ffd98a', '#8fdccd', '#f9bfae', '#c9b6f2', '#ffd98a', '#f79a86', '#8fdccd'], caja = (a, b, n) => { const [l, r, t, d] = [px(a - S), px(a + S), pz(b - S), pz(b + S)]; arena(() => x.rect(l, t, r - l, d - t), TA[n - 1]); orilla([[l, t], [r, t], [r, d], [l, d], [l, t]]); for (const p of NUM[n]) surco(p.map(([i, j]) => [(l + r) / 2 + i, (t + d) / 2 + j]), 12); };
  const [a, b, d, e, f, g] = RAYUELA.casillas;
  caja(a, 0, 1); caja(b, 0, 2); caja(d, 0, 3); caja(e, -0.76, 4); caja(e, 0.76, 5); caja(f, 0, 6); caja(g, -0.76, 7); caja(g, 0.76, 8);
  const X = px(g + S) + 6, Y = pz(0), R = 1.12 * E, arco = Array.from({ length: 19 }, (_, i) => { const t = -PI / 2 + (i / 18) * PI; return [X + cos(t) * R, Y + sin(t) * R]; });
  arena(() => { x.moveTo(X, Y - R); arco.forEach((p) => x.lineTo(...p)); }, '#ffe6a6');
  orilla([[X, Y - R], [X, Y + R]]); orilla(arco); for (let i = 0; i < 7; i++) { const t = -1.25 + i * 0.417; orilla([[X + cos(t) * R * 1.13, Y + sin(t) * R * 1.13], [X + cos(t) * R * 1.32, Y + sin(t) * R * 1.32]]); }
  // El grano.
  for (let i = 0; i < 16000; i++) { x.globalAlpha = 0.28 * az(); x.fillStyle = i % 2 ? '#fff4d8' : '#8a5a30'; const p = az() * c.width, q = az() * c.height; if (x.getImageData && i % 4 === 0) x.globalAlpha *= 0.6; x.fillRect(p, q, 1.6, 1.6); }
  const suelo = enElSuelo(c, L, A, (X0 + X1) / 2, RAYUELA.z), G = new T.Group(), m = new Modelo(), pinta = suelo.userData.pinta;
  const T0 = [MAR.coral, MAR.miel, '#8fe0d0', MAR.rosa, '#c9b6f2'];
  [[a - S, -S], [a - S, S], [b - S, S], [d + S, -S * 2.15], [d + S, S * 2.15], [f - S, S * 2.15], [f - S, -S * 2.15], [g - S, -S * 2.15], [g - S, S * 2.15]].forEach(([p, q], i) => m.en({ x: p, y: PISO + 0.05, z: RAYUELA.z + q, ry: i * 2.2, s: 0.36 }, () => (i % 4 === 3 ? estrella(m, 0.62, MAR.coral, MAR.miel) : m.en({ rx: -1.35, z: 0.45 }, () => valva(m, { alto: 1, rayos: 7, n: 2, filas: 4, hondo: 0.24, C: [T0[i % 5], MAR.cal, MAR.cal, MAR.rosa] })))));
  const conchas = enCapa(arma(m));
  G.add(suelo, conchas); G.layers.set(1);
  G.userData.pinta = (k) => { pinta(k); conchas.visible = k > 0.5; };
  return G;
}

// ── El baño ──
/** La valva de una almeja gigante, boca arriba, calzada con piedras de coral: el agua tibia con su espuma. Al lado, una piedra con el jabón de coco y la esponja. */
export function tina(m) {
  const N = 90, az = semilla(9), K = ALMEJA, H = 0.86, F = [[0.42, 0.1], [0.86, 0.2], [1.12, 0.46], [1.26, 0.74], [1.34, H]], D = [[1.3, H + 0.02], [1.2, 0.8], [1.14, 0.66]];
  const pliega = (a, k) => { const w = cos(a * 9); return [1 + 0.075 * w * k, 0.14 * w * k * k]; };
  // Por fuera, los pliegues bajan hasta el pie; el filo sube y baja con ellos.
  const punto = ([r, y], k, a) => { const [p, s] = pliega(a, k); return [sin(a) * r * p * 1.03, y + s, cos(a) * r * p]; };
  m.pon(...manta(12, N, (i, j) => { const a = (j / N) * ARO, t = (i / 12) * 4, n = min(3, floor(t)), v = t - n, q = F[n].map((z, l) => mezcla(z, F[n + 1][l], v)), k = t / 4, w = 0.5 + 0.5 * cos(a * 9), banda = 0.5 + 0.5 * cos(k * 17); return [...punto(q, k, a), tono(tono(K.fuera, K.raya, w * 0.8 + 0.2 * banda), K.filo, paso(0.86, 1, k))]; }, true), { de: 'concha' });
  m.pon(...manta(3, N, (i, j) => { const a = (j / N) * ARO; if (!i) return [...punto(F[4], 1, a), K.filo]; const q = D[i - 1]; return [...punto(q, 1 - 0.28 * i, a), i < 2 ? K.nacar : i === 2 ? (j % 6 < 2 ? K.lunar : K.manto) : K.manto2]; }, true), { de: 'concha' });
  m.pon(new T.CircleGeometry(1.2, 32).rotateX(-PI / 2), '#a9ece2', { y: 0.68, sx: 1.03 });
  m.en({ y: 0.7 }, () => monton(m, 46, 1.02, 0.05, 0.2, az)); for (let i = 0; i < 9; i++) { const a = 0.35 + i * 0.13; m.esfera(0.15 * (0.7 + 0.6 * az()), '#ffffff', { x: sin(a) * 1.37, y: H + 0.02 - 0.07 * (i % 3), z: cos(a) * 1.32, n: 9, de: 'algodon' }); }
  for (let i = 0; i < 7; i++) m.esfera(0.13 * (0.6 + 0.6 * az()), '#ffffff', { x: 0.8 + az() * 0.6, y: 0.04, z: 1.3 + az() * 0.3, sy: 0.5, n: 8, de: 'algodon' });
  for (let i = 0; i < 7; i++) { const a = i * 0.898 + 0.3; m.pon(new T.IcosahedronGeometry(0.3, 1), ['#f1ddca', '#e8b9a4', '#f6e6cf'][i % 3], { x: sin(a) * 1.0, y: 0.09, z: cos(a) * 0.92, sx: 1.15, sy: 0.75, ry: a, de: 'estrella' }); }
  m.en({ x: 2.3, z: 0.62, ry: -0.5 }, () => {
    m.pon(new T.IcosahedronGeometry(0.46, 2), '#e8c9ae', { y: 0.22, sx: 1.05, sy: 0.62, sz: 0.86, de: 'estrella' });
    // Medio coco con el jabón adentro, la esponja y una estrellita.
    m.torno([[0, 0], [0.13, 0.02], [0.2, 0.1], [0.215, 0.2], [0.19, 0.2], [0.17, 0.12], [0, 0.07]], (_x, y) => (y > 0.185 ? '#fff6e4' : '#7a4a2a'), { x: -0.14, y: 0.48, n: 18, de: 'corteza' }).esfera(0.13, '#ffd9b0', { x: -0.14, y: 0.63, sy: 0.6, n: 12 }).esfera(0.05, '#ffffff', { x: -0.08, y: 0.71, n: 8 });
    m.esfera(0.15, MAR.miel, { x: 0.24, y: 0.58, z: 0.04, sy: 0.8, n: 12, de: 'cerebro' }); m.en({ x: 0.06, y: 0.47, z: 0.27, rx: 0.5 }, () => estrella(m, 0.13));
  });
}
/** La toalla, con su orilla de mar. El origen, en los hombros. */
export const toalla = (m) => deTela(m, ['#fff6e6', MAR.poza, '#8fe0d0']);
/** La cubeta: un coco grande, con su asa de soga. */
export const CUBETA = { lleno: 9, vacio: 5.4, r: [14.3, 6] };
export function cubeta(m) {
  m.chica = 0;
  m.torno([[0, -17], [6, -16.4], [12.6, -11], [16.6, -1], [16.9, 9], [15.6, 12], [14, 12], [14.6, 7], [0, 6]], (_x, y) => (y > 11 ? '#fff6e4' : y > 9.4 ? '#e8cfa6' : '#7d4d2c'), { n: 26, de: 'corteza' });
  m.tubo([[-16.6, 8.6, 0], [-17.4, 6, 9], [-9.4, 2.4, 18.4], [0, 1.4, 20], [9.4, 2.4, 18.4], [17.4, 6, 9], [16.6, 8.6, 0]], 1.3, MAR.soga2, { n: 7, tramos: 18, de: 'soga' });
  for (const l of [-1, 1]) m.esfera(2.3, MAR.soga, { x: 16.4 * l, y: 8.6, n: 9, de: 'soga' });
}
/** El cepillo: un palo del mar con su mazo de fibra de coco. */
export function cepillo(m) {
  m.chica = 0;
  m.tubo([[0, 0, -10], [0.7, 0.8, 0], [-0.4, -0.4, 13]], (t) => 1.9 + 0.5 * sin(t * 9), MAR.tronco3, { n: 8, tramos: 12, de: 'palo' }).esfera(5, '#a8703f', { y: -1.6, z: 18, sx: 0.95, sy: 0.8, sz: 1.5, n: 12, de: 'corteza' });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) m.cil(0.95, 1.35, 5, i % 2 ? '#d9a566' : '#c48d50', { x: (i - 1) * 2.6, y: -5.4, z: 12.6 + j * 2.7, n: 6, de: 'paja' });
  m.pon(new T.TorusGeometry(2.4, 0.7, 6, 14), MAR.soga, { z: 11 });
}
/** El aro de las pompas: un palito con una ramita de coral hecha rueda. */
export function pompero(m) { m.chica = 0; m.tubo([[0, -8, 0], [0.5, 0, 0], [0, 10, 0]], 1.2, MAR.tronco3, { n: 7, tramos: 6, de: 'palo' }).pon(new T.TorusGeometry(5.6, 1.1, 8, 22), MAR.coral, { y: 15.4, de: 'coral' }); for (let i = 0; i < 5; i++) { const a = -1.2 + i * 0.6; m.esfera(1.3, MAR.rosa, { x: sin(a) * 7, y: 15.4 + cos(a) * 7, n: 7 }); } }

// ── La serenata ──
export const MARACAS = ['#ffd9c9', '#c6f0e2'];
/** El tambor de tronco lavado, con su cuero amarrado; va en el cuerpo del osito. */
export function tambor(y = 27, z = 37) {
  const m = new Modelo();
  m.en({ y, z, rx: 0.16 }, () => {
    m.torno([[0, -10], [14.6, -10], [16.4, -7], [15, 0], [16.4, 7], [15, 9.6], [0, 9.8]], (_x, y) => (y > 9 ? '#fff1d6' : MAR.tronco3), { n: 26, de: 'palo' });
    for (const y of [-6.6, 6.6]) m.pon(new T.TorusGeometry(16.7, 1.2, 7, 26).rotateX(PI / 2), MAR.soga, { y, de: 'soga' });
    for (let i = 0; i < 10; i++) { const a = i * 0.6283, w = 0.314; m.tubo([[cos(a) * 16.9, 6, sin(a) * 16.9], [cos(a + w) * 15.9, 0, sin(a + w) * 15.9], [cos(a + 2 * w) * 16.9, -6, sin(a + 2 * w) * 16.9]], 0.6, i % 2 ? MAR.coral : MAR.poza, { n: 5, tramos: 4 }); }
  });
  for (const k of [-1, 1]) m.tubo([[15 * k, y + 6, z - 4], [19 * k, 42, 19], [14 * k, 50, 8]], 1.5, MAR.soga, { n: 6, tramos: 10, de: 'soga' });
  return enCapa(arma(m));
}
export const baqueta = (m) => { m.chica = 0; m.tubo([[0, 0, -6], [0.5, 0.3, 6], [0, 0, 19]], 1.05, MAR.tronco3, { n: 7, tramos: 6, de: 'palo' }).esfera(3, MAR.coral, { z: 20.5, n: 10, de: 'soga' }); };
/** La maraca de coco, con su cinto de caracolitos. */
export function maraca(m) {
  m.chica = 0;
  m.tubo([[0, -15, 0], [0.4, 0, 0], [0, 8, 0]], 1.35, '#c9a878', { n: 8, tramos: 5, de: 'palo' }).esfera(8, '#a9744c', { y: 14.6, sy: 1.08, n: 18, de: 'corteza' });
  for (let i = 0; i < 9; i++) { const a = (i / 9) * ARO; m.esfera(1.7, '#ffffff', { x: sin(a) * 7.9, y: 14.6 + 0.8 * (i % 2 ? 1 : -1), z: cos(a) * 7.9, sy: 1.25, n: 8, de: 'concha' }); }
  m.pon(new T.TorusGeometry(2.2, 0.8, 6, 12).rotateX(PI / 2), '#ffffff', { y: 6.4 });
}
/** El pandero: un aro de palo con conchas por sonajas. */
export function pandero(m) {
  m.chica = 0;
  m.en({ y: 13 }, () => {
    m.pon(new T.CylinderGeometry(14, 14, 5, 30, 1, true).rotateX(PI / 2), MAR.tronco3, { de: 'palo' }); for (const z of [-2.5, 2.5]) m.pon(new T.TorusGeometry(14, 0.95, 7, 30), MAR.soga, { z, de: 'soga' });
    m.pon(new T.CylinderGeometry(13.6, 13.6, 0.8, 28).rotateX(PI / 2), '#fff1d6', { z: 2.2, de: 'cuero' }); m.en({ z: 2.7, rx: PI / 2 }, () => estrella(m, 7.4, MAR.poza, '#c9f6e6'));
    for (let i = 0; i < 9; i++) { const a = (i / 9) * ARO + 0.35; m.en({ x: sin(a) * 14.6, y: cos(a) * 14.6, rz: -a, s: 5.2 }, () => valva(m, { alto: 1, rayos: 5, n: 2, filas: 3, hondo: 0.2, orejas: false, C: [i % 2 ? MAR.rosa2 : MAR.miel, MAR.cal, MAR.cal, MAR.rosa] })); }
  });
}
/** La marimba de palos lavados: en vez de tecomates, caracoles colgados. El origen, en el suelo. */
export function marimba(m) {
  m.chica = 0;
  const N = 9, Y = 34, C = [MAR.tronco3, '#d9c3a0', '#b89a72'];
  for (const l of [-1, 1]) for (const z of [-1, 1]) m.tubo([[l * 40, 0, z * 13], [l * 35.4, Y - 1, z * 7]], 1.9, MAR.tronco, { n: 7, tramos: 3, de: 'palo' });
  for (const z of [-7.6, 7.6]) m.tubo([[-42, Y - 2.4, z], [0, Y - 3, z], [42, Y - 2.4, z]], 1.8, MAR.tronco2, { n: 7, tramos: 6, de: 'palo' });
  for (let i = 0; i < N; i++) {
    const x = -32 + i * 8, l = 27 - i * 1.5;
    m.tubo([[x, Y + 1.4, -l / 2], [x + 0.4, Y + 1.8, 0], [x, Y + 1.4, l / 2]], 3.1, C[i % 3], { n: 9, tramos: 4, de: 'palo' }); for (const z of [-7.6, 7.6]) m.pon(new T.TorusGeometry(3.4, 0.6, 5, 12), MAR.soga, { x, y: Y + 1.4, z });
    m.en({ x, y: Y - 4, z: 1, rx: PI, ry: i }, () => caracol(m, { R: 3.4 - i * 0.12, H: 13 - i * 0.6, n: 6, porVuelta: 9, boca: false, C: i % 2 ? [MAR.cal, MAR.miel, '#d98a5a'] : [MAR.cal, MAR.rosa2, MAR.rosa] }));
  }
  m.en({ y: Y - 6, z: 9.6 }, () => { for (let i = 0; i < 8; i++) m.en({ x: -30 + i * 8.6, y: 2, rx: PI, rz: PI, ry: 0, s: 6.4 }, () => valva(m, { alto: 1, rayos: 5, n: 2, filas: 3, hondo: 0.2, orejas: false, C: [i % 2 ? MAR.coral : MAR.poza, MAR.cal, MAR.cal, MAR.rosa] })); });
}
/** Los platillos: dos conchas de abanico grandes, con la patita detrás, metida en su lazo de soga. */
export function platillo(m) {
  m.chica = 0;
  m.en({ y: -13.6, z: 5.4, ry: PI }, () => valva(m, { alto: 29, ancho: 1.2, rayos: 11, n: 3, filas: 7, hondo: 0.14, onda: 0.022, C: [MAR.coral, '#ffd9cb', MAR.cal, '#ffe4da'] }));
  correa(m, MAR.soga2, 'soga');
}
// ── Con Puppy ──
/** La bufanda del mar: de espuma, coral y poza, con conchitas en lugar de fleco. */
const DEL_MAR = [MAR.poza, '#fff6e2', MAR.coral, '#fff6e2'];
export const bufanda = (m, t = DEL_MAR) => tejida(m, t), nudo = (m, t = DEL_MAR) => nudoTejido(m, t);
export function fleco(m) {
  m.chica = 0;
  m.bloque(9, 1.6, 3, DEL_MAR[0], { r: 0.7, de: 'algodon' });
  for (let k = 0; k < 3; k++) { const x = -3.1 + k * 3.1; m.cil(0.32, 0.32, 2.4, MAR.soga, { x, y: -1.8, n: 5 }); m.en({ x, y: -2.6, rx: PI, s: 3.9 }, () => valva(m, { alto: 1, rayos: 5, n: 2, filas: 3, hondo: 0.24, orejas: false, C: [k % 2 ? MAR.rosa2 : MAR.miel, MAR.cal, MAR.cal, MAR.rosa] })); }
}
/** La pelota de palma tejida, con su estrella de mar a cada lado. */
export function pelota(m) {
  m.chica = 0;
  const T6 = ['#e9c98a', '#d9ab62'];
  for (let i = 0; i < 12; i++) m.pon(new T.SphereGeometry(10, 6, 18, (i * PI) / 6, PI / 6), T6[i % 2], { de: 'mimbre' });
  for (let k = 0; k < 3; k++) m.en({ ry: (k * PI) / 3 + PI / 12 }, () => m.pon(new T.TorusGeometry(10.05, 0.75, 6, 40), k ? MAR.poza : MAR.coral, { de: 'soga' }));
  m.pon(new T.TorusGeometry(10.05, 0.75, 6, 40).rotateX(PI / 2), MAR.poza, { de: 'soga' });
  for (const l of [-1, 1]) m.en({ y: 9.7 * l, rz: l > 0 ? 0 : PI }, () => estrella(m, 4.4, MAR.coral, '#ffe0d2'));
}
