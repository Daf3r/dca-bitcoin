// (575) Lo que cada meta deja en el estante de tu casa. No entran en la app: `retratos.mjs` les saca la foto con `recuerdos.json` y `fotos.py` las junta
// en una hoja por estante. Cada uno se apoya en y = 0, mira hacia delante y cabe en 38 de ancho por 46 de alto (un oso mide 100).
import * as T from 'three';
import { mate } from './materiales.js';
import { Modelo, semilla } from './util.js';

const { PI, cos, sin, sqrt } = Math;
const NARANJA = '#f7931a', ORO = '#ffc24a', ORO2 = '#e79a2c', CREMA = '#fff4de', TEAL = '#1d7f80', TEAL2 = '#145f66', ROJO = '#d8482f', ROJO2 = '#a5341f', AZUL = '#2f6cab', NOCHE = '#17344a', MAD = '#a9683a', MAD2 = '#7a4628', MAD3 = '#c98e59', HIERRO = '#2b3a42', HOJA = '#4f9a48', NIEVE = '#ffffff';
const forma = (l) => new T.Shape(l.map(([x, y]) => new T.Vector2(x, y)));
const suave = (p, n = 30) => new T.SplineCurve(p.map(([x, y]) => new T.Vector2(x, y))).getPoints(n).map((q) => [Math.max(0, q.x), q.y]);
const aro = (m, r, g, c, o) => m.pon(new T.TorusGeometry(r, g, 12, 40), c, o);
/** Una silueta cerrada y suave, con grosor. */
const tabla = (m, p, g, c, o = {}) => m.placa(new T.Shape(new T.SplineCurve([...p, p[0]].map(([x, y]) => new T.Vector2(x, y))).getPoints(70)), g, c, { bisel: 0.7, curva: 4, ...o });
const base = (m, w, d, c = MAD2, h = 4) => m.bloque(w, h, d, c, { y: h / 2, r: 1.2 }).bloque(w - 4, 1.4, d - 3, MAD3, { y: h + 0.3, r: 0.5 });
const corona = (n, f) => { for (let i = 0; i < n; i++) f((i / n) * PI * 2, i); };
const cerro = (m, w, h, d, c = TEAL, o = {}) => m.en(o, () => {
  m.placa(forma([[-w / 2, 0], [-w * 0.16, h * 0.78], [-w * 0.05, h * 0.7], [w * 0.05, h], [w * 0.2, h * 0.62], [w * 0.29, h * 0.66], [w / 2, 0]]), d, c, { bisel: 0.8, curva: 2 });
  m.placa(forma([[-w * 0.1, h * 0.74], [-w * 0.05, h * 0.7], [w * 0.05, h * 1.01], [w * 0.16, h * 0.72], [w * 0.09, h * 0.64], [w * 0.04, h * 0.74], [-w * 0.02, h * 0.62]]), d + 1.4, NIEVE, { z: -0.7, bisel: 0.5 });
});

function taza(m) {
  // La de peltre del campamento, con el borde azul.
  m.torno([[0, 0], [11.4, 0], [13, 1.6], [13.8, 22], [14.8, 23.4], [14, 24.4], [12.8, 23.4], [12.2, 20], [0, 20]], (_x, y) => (y > 22.4 ? AZUL : y > 19.4 && y < 20.4 ? '#5a2f1c' : CREMA), { n: 48 });
  aro(m, 6.4, 1.8, AZUL, { x: 18, y: 12.6, sy: 1.2 });
  cerro(m, 17, 9.6, 1.4, TEAL, { y: 5.4, z: 13 });
  const az = semilla(4);
  for (let i = 0; i < 16; i++) { const a = -0.2 + az() * 3.6; m.esfera(0.5, AZUL, { x: cos(a) * 13.3, y: 3 + az() * 17, z: sin(a) * 13.3, n: 8 }); }
  for (const [x, z, a] of [[-4, 2, 0.4], [4, -3, 1.2]]) m.bloque(6.4, 6, 6.4, NIEVE, { x, y: 21, z, ry: a, rx: 0.2, r: 2.2 });
}

export const RECUERDOS = {
  // ── El bosque ──
  pina(m) {
    // La piña del pino: las escamas, en espiral.
    m.torno(suave([[0, 1], [10, 3], [14.5, 11], [13.4, 21], [8, 31], [0, 37]]), MAD2, { n: 30 });
    for (let i = 0; i < 78; i++) {
      const t = i / 77, y = 3 + t * 32, r = 14.8 * sin(PI * (0.16 + 0.8 * t)) ** 0.75, a = i * 2.39996;
      m.en({ x: cos(a) * r, y, z: sin(a) * r, ry: -a, rz: 0.72 - t * 1.25 }, () => m.esfera(1, i % 3 ? MAD : MAD3, { sx: 4.4 - t * 1.6, sy: 1.25, sz: 4 - t * 1.6, n: 14 }).esfera(0.9, '#e3b684', { x: 3.6 - t * 1.4, y: 0.4, n: 8 }));
    }
    for (const [x, rz] of [[-9, 0.9], [9, -0.95]]) m.en({ x, y: 1.6, z: 11, rz }, () => { for (let k = -3; k <= 3; k++) m.tubo([[0, 0, 0], [k, 5, 1], [k * 1.9, 10.4, 0]], (t) => 0.9 - t * 0.5, k % 2 ? HOJA : '#2f7a45', { n: 6, tramos: 6 }); });
  },
  brujula(m) {
    // Abierta, con su tapa de pie detrás.
    m.torno([[0, 0], [16, 0], [17.4, 1.6], [17.4, 5], [16, 6.6], [14, 6.6], [13.4, 5.4], [0, 5.4]], ORO, { n: 50, z: 5 }).cil(13.4, 13.4, 1, CREMA, { y: 5.2, z: 5, n: 50 });
    m.en({ y: 19.5, z: -8, rx: -0.24 }, () => {
      m.torno([[0, -2], [15.6, -2], [17.2, -0.4], [17.2, 1.6], [15.4, 2.8], [13.8, 2], [0, 1.4]], ORO, { rx: PI / 2, n: 54 }).cil(13.8, 13.8, 1, NOCHE, { z: 1.2, rx: PI / 2, n: 54 });
      corona(8, (a, i) => m.placa(forma([[0, 0], [2.6, 3], [0, i % 2 ? 7.6 : 12.6], [-2.6, 3]]), 1.2, i % 2 ? TEAL : i ? CREMA : ROJO, { z: i % 2 ? 1.6 : 2.2, rz: -a, bisel: 0.3 }));
      m.esfera(2.2, ORO, { z: 3.8, n: 18 });
    });
    aro(m, 4, 1.1, ORO2, { y: 40, z: -12.4 });
    m.cil(2.6, 2.6, 8, ORO2, { y: 4.6, z: -11.4, rz: PI / 2, n: 16 });
  },
  pajarera(m) {
    m.cil(1.7, 2.1, 12, MAD2, { y: 7, n: 14 }).torno([[0, 0], [11, 0], [11.6, 1.4], [10, 3], [0, 3]], MAD2, { n: 34 });
    m.placa(forma([[-10, 0], [10, 0], [10, 15], [0, 24], [-10, 15]]), 17, '#f2b95c', { y: 12, z: -8.5, bisel: 0.7 });
    for (const s of [-1, 1]) m.en({ x: s * 7.6, y: 33.2, rz: -s * 0.74 }, () => { m.bloque(21, 2.4, 24, ROJO, { r: 0.9 }); for (let i = 0; i < 3; i++) m.bloque(6.2, 1.2, 25, i % 2 ? ROJO : ROJO2, { x: -7 + i * 7, y: 1.2, r: 0.5 }); });
    m.cil(4.2, 4.2, 2, '#3b2216', { y: 26, z: 8.6, rx: PI / 2, n: 28 });
    aro(m, 4.8, 1, CREMA, { y: 26, z: 9.2 });
    m.cil(0.9, 0.9, 7, MAD2, { y: 18.4, z: 11, rx: PI / 2, n: 10 });
    // El pajarito, en su percha.
    m.en({ x: 0, y: 20.8, z: 13, ry: -0.5 }, () => m.esfera(3.4, AZUL, { sy: 1.05, sz: 1.2, n: 20 }).esfera(2.5, AZUL, { y: 3.6, z: 1.6, n: 18 }).esfera(2.4, '#ffd9a0', { y: -0.4, z: 1.9, n: 16 }).cil(0, 0.9, 2.4, ORO2, { y: 3.4, z: 4.8, rx: PI / 2, n: 10 }).esfera(0.5, '#141414', { x: 1.3, y: 4.3, z: 3.6, n: 8 }).esfera(0.5, '#141414', { x: -1.3, y: 4.3, z: 3.6, n: 8 }).bloque(2.4, 1, 6, '#255a92', { y: -0.4, z: -5, rx: 0.4, r: 0.4 }));
  },
  taza(m) {
    m.en({ x: -4 }, () => taza(m));
  },
  farol(m) {
    m.torno([[0, 0], [13, 0], [14, 2], [13, 4], [10.6, 5.4], [0, 5.4]], HIERRO, { n: 40 }).torno([[0, 5.4], [8.2, 5.8], [10, 16], [8.6, 26], [0, 27]], ['#ff9d33', '#fff1b8'], { n: 36 });
    for (let i = 0; i < 6; i++) { const a = PI / 6 + (i * PI) / 3; m.tubo([[cos(a) * 9.6, 5, sin(a) * 9.6], [cos(a) * 11.4, 16, sin(a) * 11.4], [cos(a) * 9.8, 27, sin(a) * 9.8]], 0.9, ORO2, { n: 8, tramos: 10 }); }
    m.torno([[0, 38], [2.4, 37.6], [4, 34], [12.4, 29], [13, 27], [10, 26.4], [0, 26.4]], HIERRO, { n: 40 });
    aro(m, 5, 1.1, ORO2, { y: 41 });
  },
  // ── El pueblo ──
  pan(m) {
    const az = semilla(9);
    m.torno([[0, 0], [12.4, 0], [16.6, 12.4], [18, 13], [18, 15], [15.6, 15], [14, 11], [0, 11]], MAD3, { n: 40, sz: 0.8 });
    for (let j = 0; j < 4; j++) corona(22, (a, i) => { const r = 12.9 + j * 1.15; m.bloque(3.4, 2.4, 1.6, (i + j) % 2 ? '#e2b57e' : MAD, { x: cos(a) * r, y: 2 + j * 3, z: sin(a) * r * 0.8, ry: PI / 2 - a, r: 0.7 }); });
    corona(26, (a) => m.esfera(1.5, '#e2b57e', { x: cos(a) * 17.4, y: 14.4, z: sin(a) * 13.9, n: 10 }));
    m.bloque(26, 2, 19, CREMA, { y: 13, r: 0.9 });
    // El pan dulce y dos barras.
    for (const [x, rz, l] of [[-6, 0.34, 34], [3, 0.12, 36]]) m.en({ x, y: 25, z: -4, rz }, () => { m.esfera(1, ['#c87a34', '#eaa85a'], { sx: 4.8, sy: l / 2, sz: 4.6, n: 26 }); for (let i = -2; i <= 2; i++) m.bloque(6, 1.3, 2, '#ffe0a8', { y: i * 5.4, z: 4, rz: 0.5, r: 0.6 }); });
    for (const [x, y, z, c] of [[-8.4, 17, 6, '#f7c6a0'], [2, 17.6, 7, '#fff0c4'], [10.6, 17.4, 4, '#e98f6f']]) { m.esfera(6, '#d98f45', { x, y, z, sy: 0.72, n: 26 }); for (let i = 0; i < 5; i++) m.esfera(2.1, c, { x: x + cos(i * 1.257) * 2.7, y: y + 3.3 + (az() - 0.5) * 0.2, z: z + sin(i * 1.257) * 2.7, sy: 0.6, n: 12 }); }
  },
  trompo(m) {
    m.en({ y: 21, rz: 0.26, rx: 0.06 }, () => {
      m.torno(suave([[0, -20], [1.6, -18], [4, -14], [12, -4], [15.4, 5], [12.6, 12], [5, 15.4], [3.4, 17.6], [3.6, 20], [2.6, 22], [0, 22.4]], 44), (_x, y) => (y < -15 ? '#b9c3c9' : y > 14.6 ? MAD3 : y > 9 ? ORO : y > 4.4 ? ROJO : y > 0.4 ? CREMA : y > -4.4 ? TEAL : NARANJA), { n: 50 });
    });
    m.tubo([[-15, 1, 9], [-6, 1, 14], [6, 1, 12], [14, 1, 13], [17, 1, 8], [11, 1, 4]], 0.9, CREMA, { n: 8, tramos: 40 });
  },
  ovillo(m) {
    m.esfera(14, ROJO, { y: 14, n: 40 });
    for (const [rx, rz, c] of [[0.3, 0.2, '#e8674f'], [1.1, 0.7, ROJO2], [0.7, -0.9, '#e8674f'], [1.6, 0.1, ROJO2]]) m.en({ y: 14, rx, rz }, () => { for (let i = -3; i <= 3; i++) m.pon(new T.TorusGeometry(sqrt(14.2 ** 2 - (i * 2.6) ** 2), 1.05, 8, 48), c, { z: i * 2.6 }); });
    for (const [rz, x, c] of [[0.62, -5, TEAL], [-0.62, 5, TEAL]]) m.en({ x, y: 22, z: -5, rz }, () => m.cil(1, 1, 38, MAD3, { n: 12 }).esfera(2.6, c, { y: 19.6, n: 18 }));
    m.tubo([[8, 3, 11], [14, 1.2, 14], [18, 1.1, 9], [15, 1.1, 5], [19, 1.1, 2]], 1.05, ROJO, { n: 8, tramos: 30 });
  },
  guitarra(m) {
    m.en({ y: 1, rz: 0.1, rx: -0.12 }, () => {
      tabla(m, [[0, 1], [9, 2], [12.4, 9], [9.4, 15], [8.6, 18], [9.4, 22], [5, 26], [0, 26.6], [-5, 26], [-9.4, 22], [-8.6, 18], [-9.4, 15], [-12.4, 9], [-9, 2]], 6, '#e08a3a', { z: -3, bisel: 1 });
      tabla(m, [[0, 2.6], [8, 3.4], [11, 9], [8.2, 15], [7.4, 18], [8, 21.6], [4.4, 24.8], [0, 25.2], [-4.4, 24.8], [-8, 21.6], [-7.4, 18], [-8.2, 15], [-11, 9], [-8, 3.4]], 0.8, '#ffbe6b', { z: 3.6, bisel: 0.3 });
      m.cil(3.6, 3.6, 0.8, '#3b2216', { y: 16.4, z: 4.8, rx: PI / 2, n: 28 });
      aro(m, 4.2, 0.6, ROJO2, { y: 16.4, z: 5 });
      m.bloque(9, 2, 1.6, MAD2, { y: 7.4, z: 5, r: 0.6 }).bloque(3.8, 24, 2.4, MAD2, { y: 31, z: 4.2, r: 0.7 }).bloque(6.4, 8, 2.2, MAD, { y: 44, z: 3.6, r: 0.9 });
      for (let i = 0; i < 6; i++) m.bloque(3.9, 0.4, 2.8, ORO, { y: 23 + i * 3, z: 4.3, r: 0.1 });
      for (const x of [-1.2, 0, 1.2]) m.bloque(0.3, 35, 0.3, CREMA, { x, y: 25, z: 5.9, r: 0.1 });
      for (const s of [-1, 1]) for (const y of [42, 46]) m.esfera(1.2, CREMA, { x: s * 4.2, y, z: 3.6, n: 12 });
    });
    for (const s of [-1, 1]) m.tubo([[s * 8, 0.8, 7], [s * 7, 8, 0], [s * 3, 21, -9]], 1, HIERRO, { n: 8, tramos: 12 });
  },
  buzon(m) {
    m.bloque(3.6, 18, 3.6, MAD2, { y: 9, r: 0.7 }).torno([[0, 0], [10, 0], [10.4, 1.4], [8, 2.6], [0, 2.6]], HOJA, { n: 32 });
    m.en({ y: 18, ry: -0.42 }, () => {
      m.placa(new T.Shape([[-9, 0], [9, 0], [9, 9], ...Array.from({ length: 13 }, (_, i) => [cos((i / 12) * PI) * 9, 9 + sin((i / 12) * PI) * 9]), [-9, 9]].map(([x, y]) => new T.Vector2(x, y))), 24, ROJO, { z: -12, bisel: 0.8 });
      m.placa(new T.Shape([[-7.4, 1.4], [7.4, 1.4], [7.4, 9], ...Array.from({ length: 13 }, (_, i) => [cos((i / 12) * PI) * 7.4, 9 + sin((i / 12) * PI) * 7.4]), [-7.4, 9]].map(([x, y]) => new T.Vector2(x, y))), 1.4, ROJO2, { z: 12.4, bisel: 0.4 });
      m.bloque(9, 1.6, 1.8, '#3b1712', { y: 11, z: 13.6, r: 0.5 }).bloque(12, 8, 1, CREMA, { x: 0.6, y: 14.6, z: 13.4, rz: 0.12, r: 0.3 }).esfera(1.2, ROJO, { x: 0.6, y: 14.2, z: 14.2, sz: 0.5, n: 14 });
      m.bloque(1.6, 13, 1.6, ORO2, { x: 10, y: 14, z: 2, r: 0.4 }).bloque(1.4, 5, 7, ORO, { x: 10.2, y: 18.6, z: 5, r: 0.5 });
    });
  },
  campana(m) {
    base(m, 34, 16);
    for (const s of [-1, 1]) m.bloque(3.6, 36, 5, MAD2, { x: s * 14.6, y: 21, r: 1 });
    m.bloque(36, 4.6, 6.4, MAD, { y: 40, r: 1.4 });
    m.en({ y: 37 }, () => {
      m.torno([[0, 0], [2.4, 0], [3, -2], [6.4, -4.6], [7.8, -11], [9.6, -19], [12.4, -23], [12, -24.8], [10, -24.4], [0, -20]].reverse(), (_x, y) => (y > -5 || (y < -18.4 && y > -20.4) ? ORO2 : ORO), { n: 48 });
      m.cil(0.9, 0.9, 6, HIERRO, { y: -24, n: 10 }).esfera(2.5, HIERRO, { y: -27.6, n: 18 });
    });
  },
  // ── El lago ──
  velero(m) {
    for (const x of [-7, 7]) m.placa(forma([[-3, 0], [3, 0], [2, 5], [-2, 5]]), 12, MAD2, { x, z: -6, bisel: 0.5 });
    m.en({ y: 4 }, () => {
      const casco = new T.Shape([[-15, 9], [-12, 2.6], [-7, 0], [8, 0], [14, 3.4], [18, 9.6]].map(([x, y]) => new T.Vector2(x, y)));
      m.placa(casco, 7, ROJO, { z: -3.5, bisel: 1.6, curva: 5 }).bloque(33, 1.6, 9.4, CREMA, { x: 1.4, y: 9.6, r: 0.7 }).bloque(11, 3.6, 6, MAD3, { x: -5, y: 11.6, r: 1 });
      m.cil(0.9, 1.1, 32, MAD2, { x: 1, y: 25, n: 12 });
      m.placa(forma([[-0.6, 0], [-14, 0.6], [-7, 13], [-0.6, 26]]), 1.2, CREMA, { x: 0, y: 13, z: -0.6, bisel: 0.4 }).placa(forma([[0.8, 1], [13.4, 1], [5, 12], [0.8, 22]]), 1.2, NARANJA, { x: 1.4, y: 13, z: -0.6, bisel: 0.4 });
      cerro(m, 6.6, 4.4, 0.8, TEAL, { x: -5, y: 17, z: 0.8 });
      m.placa(forma([[0, 0], [7, -1.8], [0, -4]]), 0.8, ROJO, { x: 1.4, y: 41.4, bisel: 0.2 });
    });
  },
  caracol(m) {
    // Una espiral que crece hasta la boca, de pie sobre la arena.
    const n = 160, P = (t) => { const a = 0.5 - t * PI * 5, r = 1 + 11 * t ** 1.35; return [cos(a) * r, sin(a) * r, 5 * (1 - t)]; }, G = (t) => 1.5 + 6.4 * t ** 1.2;
    m.torno([[0, 0], [17, 0], [18, 1.4], [14, 3], [0, 3.6]], '#f0d9a4', { n: 40, sz: 0.62 });
    m.en({ x: -2, y: 20.4 }, () => {
      m.tubo(Array.from({ length: n + 1 }, (_, i) => P(i / n)), G, '#f3b98c', { n: 26, tramos: 260 });
      for (const [g, k, c] of [[0.3, 0.9, '#fff0d8'], [-0.62, 0.7, '#e07f62']]) m.tubo(Array.from({ length: n + 1 }, (_, i) => { const t = i / n, [x, y, z] = P(t), r = Math.hypot(x, y) || 1, q = G(t); return [x + (x / r) * q * g, y + (y / r) * q * g, z + q * k]; }), (t) => 0.4 + 1.1 * t, c, { n: 10, tramos: 260 });
      const [x, y, z] = P(1);
      m.en({ x, y, z, rz: 0.5 - PI * 5 }, () => m.torno([[0, 1], [6, 1.4], [8.6, 0], [9.4, 1.4], [8, 2.8], [5, 2], [0, 1.6]], '#ffd9c0', { rx: PI, n: 34 }).cil(6.2, 6.2, 0.8, '#d9694f', { y: -1.6, n: 30 }));
    });
    m.en({ x: 13, y: 3.4, z: 9, s: 0.86 }, () => corona(5, (a) => m.tubo([[0, 0.6, 0], [cos(a) * 3, 0.6, sin(a) * 3], [cos(a) * 6, 0, sin(a) * 6]], (t) => 1.8 - t * 1.1, NARANJA, { n: 8, tramos: 6 })));
  },
  pez(m) {
    // Tallado, en su varita.
    m.torno([[0, 0], [10, 0], [10.6, 1.6], [8.6, 3.4], [0, 3.4]], MAD2, { n: 34 }).cil(0.9, 0.9, 14, ORO2, { y: 9, n: 12 });
    m.en({ y: 25, ry: 0.18 }, () => {
      m.esfera(1, (x) => (x > 0.5 ? ORO : x > 0.38 ? CREMA : TEAL), { sx: 14, sy: 9, sz: 5, n: 60 });
      m.placa(new T.Shape(new T.SplineCurve([[-11, 0], [-19, 8.6], [-17.4, 0], [-19, -8.6], [-11, 0]].map(([x, y]) => new T.Vector2(x, y))).getPoints(40)), 2.4, NARANJA, { z: -1.2, bisel: 0.6 });
      m.placa(forma([[-6, 7], [1, 14], [6, 12], [5, 7]]), 2.2, NARANJA, { z: -1.1, bisel: 0.6 }).placa(forma([[-3, -7.6], [-5, -13], [1, -11.4], [3, -8]]), 2.2, NARANJA, { z: -1.1, bisel: 0.6 });
      m.en({ x: 1.6, y: -1.6, z: 4.6, ry: -0.3 }, () => m.placa(forma([[2, 0], [-6, 3.6], [-7, -1], [-4, -4]]), 1.2, NARANJA, { bisel: 0.4 }));
      m.esfera(1.9, NIEVE, { x: 9, y: 2.2, z: 3.4, n: 18 }).esfera(1.1, '#181818', { x: 9.6, y: 2.3, z: 4.8, n: 14 });
      m.tubo([[12.6, -1.6, 2.4], [11.6, -3.4, 2.8], [9.6, -3.6, 3.4]], 0.5, '#7a4628', { n: 8, tramos: 8 });
      for (const [x, y] of [[-3.6, 2.6], [-5.4, -1.8], [3.4, 3.2], [3, -2.8]]) aro(m, 1.8, 0.4, '#0f5a60', { x, y, z: 4.4 });
    });
  },
  salvavidas(m) {
    m.en({ y: 18.6, rx: -0.12 }, () => {
      m.pon(new T.TorusGeometry(12.8, 5, 20, 60), (x, y) => (Math.floor((Math.atan2(y, x) / PI) * 4 + 0.5 + 8) % 2 ? CREMA : ROJO));
      for (let i = 0; i < 4; i++) { const a = PI / 4 + (i * PI) / 2; m.tubo(Array.from({ length: 9 }, (_, k) => { const b = a - PI / 4 + (k / 8) * (PI / 2), r = 18.4 + 1.3 * sin((k / 8) * PI); return [cos(b) * r, sin(b) * r, 0]; }), 0.8, ORO, { n: 8, tramos: 20 }).en({ x: cos(a) * 12.8, y: sin(a) * 12.8, rz: a }, () => 0); }
    });
    for (const s of [-1, 1]) m.bloque(4, 5, 9, MAD2, { x: s * 9, y: 2.5, r: 1 });
  },
  faro(m) {
    m.torno(suave([[0, 0], [14, 0], [16, 3], [13, 7], [0, 8]]), '#8a9298', { n: 24 });
    for (const [a, r] of [[0.4, 3], [1.3, 3.8], [2.3, 3]]) m.esfera(r, '#76808a', { x: cos(a) * 13, y: 2.4, z: sin(a) * 13, n: 12 });
    m.torno([[0, 6], [8.6, 6], [6.2, 30], [0, 30]], (_x, y) => ((y > 11.6 && y < 17) || (y > 22.6 && y < 27) ? ROJO : CREMA), { n: 44, y: 0 });
    for (const [y0, y1, r0, r1] of [[11.6, 17, 8.2, 7.7], [22.6, 27, 7.1, 6.7]]) m.torno([[0, y0], [r0, y0], [r1, y1], [0, y1]], ROJO, { n: 44 });
    m.torno([[0, 30], [9, 30], [9.4, 31.4], [8.4, 32.4], [0, 32.4]], HIERRO, { n: 40 }).cil(4.4, 4.4, 7, '#ffe99a', { y: 35.8, n: 26 });
    corona(8, (a) => m.cil(0.4, 0.4, 7, HIERRO, { x: cos(a) * 5, y: 35.8, z: sin(a) * 5, n: 6 }).cil(0.35, 0.35, 3.4, HIERRO, { x: cos(a) * 8.6, y: 34, z: sin(a) * 8.6, n: 6 }));
    aro(m, 8.6, 0.45, HIERRO, { y: 35.6, rx: PI / 2 });
    m.torno([[0, 39.2], [6.8, 39.2], [7, 40.4], [2, 44.4], [0, 45]], ROJO, { n: 36 }).esfera(1.2, ORO, { y: 46, n: 12 });
    m.placa(new T.Shape([[-1.8, 0], [1.8, 0], [1.8, 4], [0, 5.8], [-1.8, 4]].map(([x, y]) => new T.Vector2(x, y))), 1, MAD2, { y: 7.4, z: 8, bisel: 0.3 });
  },
  // ── La altura ──
  tren(m) {
    // Sobre un trocito de vía.
    m.bloque(40, 2, 16, '#8a7560', { y: 1, r: 0.6 });
    for (let i = -4; i <= 4; i++) m.bloque(2.4, 1.4, 14, MAD2, { x: i * 4.4, y: 2.4, r: 0.4 });
    for (const z of [-5, 5]) m.bloque(40, 1.2, 1.2, '#b9c3c9', { y: 3.6, z, r: 0.3 });
    m.en({ y: 4.2, ry: 0 }, () => {
      m.bloque(32, 3, 11, HIERRO, { x: 0, y: 6, r: 0.8 }).cil(6.4, 6.4, 19, TEAL, { x: 5.4, y: 13.6, rz: PI / 2, n: 32 });
      for (const x of [-1, 6, 13]) m.cil(6.8, 6.8, 1.2, ORO, { x, y: 13.6, rz: PI / 2, n: 32 });
      m.cil(5, 5.8, 1.6, HIERRO, { x: 15.6, y: 13.6, rz: -PI / 2, n: 30 }).esfera(1.8, '#ffe99a', { x: 16.6, y: 13.6, n: 16 });
      m.torno([[0, 0], [2, 0], [2.2, 5], [4.2, 9], [4, 10], [0, 9.4]], HIERRO, { x: 11, y: 18.6, n: 24 }).torno([[0, 0], [2.8, 0], [2.6, 3], [0, 4.6]], ORO, { x: 4, y: 19.4, n: 22 });
      m.bloque(12, 17, 12, ROJO, { x: -9.4, y: 15.6, r: 1.6 }).bloque(15, 2.4, 14.6, HIERRO, { x: -9.4, y: 25, r: 1 });
      m.bloque(7, 6.4, 12.8, '#ffe7a8', { x: -9.4, y: 18.4, r: 0.7 });
      for (const [x, r] of [[-10, 5], [0.6, 5], [10.6, 3.8]]) for (const z of [-6, 6]) m.cil(r, r, 1.8, ROJO2, { x, y: r - 1, z, rx: PI / 2, n: 28 }).cil(r * 0.42, r * 0.42, 2.4, ORO, { x, y: r - 1, z, rx: PI / 2, n: 18 });
      m.bloque(13, 1.6, 1.2, '#c9d2d8', { x: -4.6, y: 3.6, z: 7.6, r: 0.5 });
      m.placa(forma([[0, 0], [6, 0], [0, 6]]), 11, ORO2, { x: 15, y: 0, z: -5.5, bisel: 0.5 });
      for (const [x, y, r] of [[8, 32, 3.4], [3.4, 35.4, 4.2], [-2.4, 37, 3.2]]) m.esfera(r, '#f3efe8', { x, y, n: 20 });
    });
  },
  cabina(m) {
    base(m, 34, 14);
    for (const s of [-1, 1]) m.tubo([[s * 15, 4, 0], [s * 14, 26, 0], [s * 13, 43, 0]], 1.5, HIERRO, { n: 10, tramos: 10 });
    m.tubo([[-15, 41.4, 0], [0, 40, 0], [15, 41.4, 0]], 0.8, '#6b7a84', { n: 8, tramos: 16 });
    m.cil(2.6, 2.6, 2, ORO, { y: 41.4, rx: PI / 2, n: 22 }).tubo([[0, 41, 1], [4, 37, 0.6], [0, 32.4, 0]], 1.1, HIERRO, { n: 10, tramos: 14 });
    m.bloque(22, 19, 14, ROJO, { y: 22, r: 4.4 }).bloque(23, 2.4, 15, ORO, { y: 18, r: 1 }).bloque(20, 3, 12, ROJO2, { y: 32, r: 1.4 }).bloque(18, 2, 11, HIERRO, { y: 11.6, r: 0.8 });
    for (const x of [-7, 0, 7]) m.bloque(5.8, 8, 1.4, ['#4c8ba0', '#cdeff2'], { x, y: 24.6, z: 7, r: 0.7 });
    cerro(m, 9, 4.6, 0.8, CREMA, { y: 12.8, z: 7 });
  },
  botas(m) {
    for (const [x, ry, z] of [[-9.4, 0.36, 2], [8.6, -0.1, -3]]) m.en({ x, z, ry }, () => {
      m.bloque(13.6, 3.6, 25, '#3b2a22', { y: 1.8, z: 3.4, r: 1.3 });
      for (let i = 0; i < 5; i++) m.bloque(14.4, 1.6, 2.4, '#3b2a22', { y: 0.8, z: -6 + i * 5, r: 0.4 });
      m.esfera(1, MAD, { y: 7, z: 9.4, sx: 6.6, sy: 6.4, sz: 7.6, n: 28 }).bloque(12.4, 9, 14, MAD, { y: 7.4, z: -0.6, r: 3.6 }).torno([[0, 0], [6.4, 0], [6, 12], [6.6, 20], [5.6, 21], [4.8, 18], [0, 17]], MAD, { y: 6, z: -2.6, sz: 1.1, n: 32 });
      aro(m, 5.8, 1.9, CREMA, { y: 27, z: -2.6, rx: PI / 2, sy: 1.1 });
      m.bloque(7, 13, 2.4, MAD2, { y: 17.4, z: 4, rx: -0.1, r: 1 }).bloque(8.4, 2, 3, ROJO, { y: 10.6, z: 6.6, rx: -0.7, r: 0.8 });
      for (let i = 0; i < 4; i++) m.tubo([[-3.4, 12.4 + i * 3.6, 5.6 - i * 0.24], [3.4, 14.2 + i * 3.6, 5.6 - i * 0.24]], 0.6, ROJO, { n: 7, tramos: 4 }).tubo([[3.4, 12.4 + i * 3.6, 5.6 - i * 0.24], [-3.4, 14.2 + i * 3.6, 5.6 - i * 0.24]], 0.6, ROJO, { n: 7, tramos: 4 });
      for (const s of [-1, 1]) m.tubo([[0, 26, 5.4], [s * 3, 28, 7], [s * 5, 25, 7.4], [s * 0.6, 25.6, 6]], 0.6, ROJO, { n: 7, tramos: 16 });
    });
  },
  catalejo(m) {
    for (const a of [0.5, 2.6, 4.7]) m.tubo([[cos(a) * 2, 23, sin(a) * 2], [cos(a) * 12, 0.8, sin(a) * 12]], (t) => 1.7 - 0.4 * t, MAD2, { n: 10, tramos: 4 }).esfera(1.6, ORO, { x: cos(a) * 12, y: 1.2, z: sin(a) * 12, n: 12 });
    m.torno([[0, 20], [4, 20], [4.4, 24], [2, 26], [0, 26]], ORO2, { n: 24 });
    m.en({ y: 29.6, rz: 0.42 }, () => {
      const c = (x0, x1, r0, r1, t) => m.torno([[0, x0], [r0, x0], [r1, x1], [0, x1]].map(([r, y]) => [r, -y]).reverse(), t, { rz: PI / 2, n: 34 });
      c(-19, -9, 3, 3.2, ORO); c(-10, 2, 4, 4.2, MAD); c(1, 18, 5.2, 6, MAD2);
      for (const [x, r] of [[-19, 3.8], [-9.6, 4.6], [1.4, 5.8], [17.6, 6.8]]) c(x - 1, x + 1, r, r, ORO);
      m.esfera(1, ['#7fe0d6', '#e9fffb'], { x: 18.6, sx: 1, sy: 5.8, sz: 5.8, n: 24 });
    });
  },
  maqueta(m) {
    // La montaña entera bajo su campana de cristal, con la bandera en la cima.
    m.torno([[0, 0], [19, 0], [19.6, 1.6], [18.4, 4], [16.6, 5.6], [0, 5.6]], MAD2, { n: 48 }).torno([[0, 5.6], [15.4, 5.6], [15, 7], [0, 7]], HOJA, { n: 44 });
    const az = semilla(3);
    m.torno(suave([[0, 34], [2.4, 31], [6, 22], [10, 13], [13.4, 7], [0, 6.8]].reverse(), 26), (_x, y) => (y > 24 ? NIEVE : y > 15 ? '#6f8ea0' : '#4c7f86'), { n: 11 });
    m.tubo([[11.4, 8, 8], [3, 12, 11.4], [-7, 15.4, 6.4], [-1, 19.4, 7.4], [5, 23, 3.4], [1.4, 28, 3.4], [0.6, 33, 1]], 0.8, ORO, { n: 8, tramos: 50 });
    for (let i = 0; i < 12; i++) { const a = az() * 7, r = 12.6 + az() * 1.8; m.cil(2, 0, 5.4, i % 2 ? '#2f7a45' : HOJA, { x: cos(a) * r, y: 9.4, z: sin(a) * r, n: 9 }); }
    m.cil(0.4, 0.4, 8, MAD2, { y: 37, n: 8 }).placa(forma([[0, 0], [7, -2], [0, -4.4]]), 0.8, NARANJA, { x: 0.3, y: 41, bisel: 0.2 });
    aro(m, 17, 0.7, ORO, { y: 6, rx: PI / 2 });
    // La campana de cristal: apenas se ve, con un reflejo a cada lado.
    const perfil = suave([[17, 6], [17, 24], [14, 36], [7, 43], [0, 45]], 40);
    m.vidrio = new T.LatheGeometry(perfil.map(([x, y]) => new T.Vector2(x, y)), 48);
    for (const [s, a, b] of [[-1, 6, 27], [1, 20, 29]]) m.tubo(perfil.slice(a, b).map(([x, y]) => [s * x * 0.9, y, x * 0.44]), 0.42, NIEVE, { n: 8, tramos: 24 });
    m.torno([[0, 44.6], [2, 44.8], [1.6, 46.6], [0, 47]], ORO, { n: 18 });
  },
  // ── Lo lejos: el segundo estante ──
  globo(m) {
    m.torno([[0, 0], [11, 0], [11.6, 1.6], [6, 3.6], [2, 5], [1.8, 9], [0, 9]], MAD2, { n: 36 });
    m.en({ y: 26, rz: -0.4 }, () => {
      m.esfera(14, (x, y, z) => { const a = Math.atan2(z, x), b = Math.asin(y / 14), k = sin(a * 2.1 + 1.2) + 0.7 * sin(a * 3.7 + b * 4) + 0.6 * cos(b * 5 + a); return Math.abs(b) > 1.3 ? NIEVE : k > 0.55 ? HOJA : k > 0.42 ? '#e2cf8e' : '#2d8fb3'; }, { n: 96 });
      m.cil(0.9, 0.9, 34, ORO2, { n: 10 }).esfera(1.6, ORO, { y: 17.2, n: 14 }).esfera(1.6, ORO, { y: -17.2, n: 14 });
      m.pon(new T.TorusGeometry(16.6, 1, 12, 50, PI), ORO2, { rz: -PI / 2 });
    });
  },
  camara(m) {
    m.bloque(34, 21, 13, MAD, { y: 11, r: 2.6 }).bloque(35, 5, 13.8, '#d6c7ac', { y: 20.4, r: 1.8 }).bloque(13, 6, 10, '#d6c7ac', { y: 25, r: 1.8 }).bloque(7, 3.4, 1.4, NOCHE, { y: 25, z: 5, r: 0.7 });
    m.cil(9, 9, 4, HIERRO, { y: 11, z: 8, rx: PI / 2, n: 40 }).cil(7.8, 7.8, 5, ORO2, { y: 11, z: 10.6, rx: PI / 2, n: 40 }).cil(6.4, 6.4, 5.4, NOCHE, { y: 11, z: 11, rx: PI / 2, n: 36 }).esfera(5, ['#0f4a55', '#58b7c0'], { y: 11, z: 13.4, sz: 0.4, n: 28 }).esfera(1.4, NIEVE, { x: -1.8, y: 13, z: 15.2, sz: 0.4, n: 12 });
    m.cil(2.4, 2.4, 2.4, ROJO, { x: -12, y: 24, n: 20 }).cil(3, 3, 2, HIERRO, { x: 12, y: 23.6, n: 24 }).bloque(5, 3.4, 1.4, '#ffe99a', { x: 12.4, y: 18, z: 6.8, r: 0.6 });
    for (const s of [-1, 1]) m.tubo([[s * 17.4, 18, 0], [s * 20, 8, 5], [s * 16, 1, 10], [s * 8, 0.9, 14]], 1, MAD2, { n: 8, tramos: 26 });
  },
  radio(m) {
    for (const s of [-1, 1]) m.bloque(5, 2.4, 11, HIERRO, { x: s * 12, y: 1.2, r: 0.8 });
    m.bloque(38, 24, 15, TEAL, { y: 14, r: 5 }).bloque(34, 20, 2, CREMA, { y: 14, z: 7, r: 0.9 });
    m.cil(7.6, 7.6, 1.6, MAD3, { x: -7.6, y: 14, z: 8, rx: PI / 2, n: 36 });
    for (let i = -3; i <= 3; i++) m.bloque(2 * sqrt(48 - (i * 2) ** 2), 0.8, 1, MAD2, { x: -7.6, y: 14 + i * 2, z: 9, r: 0.3 });
    m.bloque(13, 7, 1.4, '#ffe0a0', { x: 9, y: 19, z: 8, r: 0.7 }).bloque(0.8, 5.4, 1, ROJO, { x: 11, y: 19, z: 9, r: 0.2 });
    for (let i = 0; i < 5; i++) m.bloque(0.5, i % 2 ? 1.6 : 2.6, 0.8, MAD2, { x: 4.4 + i * 2.3, y: 20.4, z: 8.8, r: 0.1 });
    for (const x of [5.4, 12.6]) m.cil(2.7, 2.7, 2.6, ROJO, { x, y: 9.4, z: 8.8, rx: PI / 2, n: 24 }).bloque(0.8, 2.4, 0.8, CREMA, { x, y: 10.2, z: 10.2, r: 0.2 });
    m.tubo([[14, 25, -3], [19, 44, -4]], 0.6, '#b9c3c9', { n: 8, tramos: 2 }).esfera(1.3, ROJO, { x: 19, y: 44, z: -4, n: 14 });
    m.tubo([[-14, 25, 0], [-12, 30, 0], [6, 30, 0], [8, 25, 0]], 1.3, MAD2, { n: 10, tramos: 26 });
  },
  marimba(m) {
    for (const x of [-15, 15]) for (const s of [-1, 1]) m.tubo([[x, 17, s * 3], [x * 1.1, 0.6, s * 7]], 1.2, MAD2, { n: 9, tramos: 2 });
    m.bloque(39, 2.4, 2.4, MAD, { y: 18, z: 5.4, r: 0.8 }).bloque(39, 2.4, 2.4, MAD, { y: 18, z: -5.4, r: 0.8 }).bloque(33, 1.8, 1.8, MAD2, { y: 5.6, z: 0, r: 0.6 });
    for (let i = 0; i < 9; i++) {
      const x = -16 + i * 4, l = 18 - i * 0.9, h = 12 - i * 0.85;
      m.bloque(3.3, 1.5, l, i % 2 ? '#e08a3a' : '#c8703a', { x, y: 20.4, r: 0.6 }).cil(1.5, 1.7, h, i % 2 ? ORO2 : ORO, { x, y: 17 - h / 2, z: 2, n: 18 });
    }
    m.tubo([[-7, 22, 4], [-13, 38, 0]], 0.7, MAD3, { n: 8, tramos: 2 }).tubo([[7, 22, 4], [14, 38, 0]], 0.7, MAD3, { n: 8, tramos: 2 }).esfera(2.6, ROJO, { x: -7, y: 23, z: 4, n: 20 }).esfera(2.6, TEAL, { x: 7, y: 23, z: 4, n: 20 });
  },
  tambor(m) {
    m.torno([[0, 1], [15, 1], [15.4, 13], [15, 25], [0, 25]], ROJO, { n: 50 });
    for (const y of [2.6, 23.6]) m.torno([[0, y - 2.4], [16.4, y - 2.4], [17, y], [16.4, y + 2.4], [0, y + 2.4]], ORO, { n: 50 });
    m.torno([[0, 25], [15, 25.8], [15, 26.4], [0, 26.8]], CREMA, { n: 46 });
    corona(10, (a) => { const b = a + PI / 10, c = a + PI / 5; m.tubo([[cos(a) * 16.4, 21, sin(a) * 16.4], [cos(b) * 16.2, 5, sin(b) * 16.2]], 0.7, CREMA, { n: 7, tramos: 2 }).tubo([[cos(b) * 16.2, 5, sin(b) * 16.2], [cos(c) * 16.4, 21, sin(c) * 16.4]], 0.7, CREMA, { n: 7, tramos: 2 }); });
    for (const [x, rz] of [[-3, 1.16], [4, -1.02]]) m.en({ x, y: 28, z: 2, rz }, () => m.cil(0.9, 1.1, 26, MAD3, { y: 5, n: 12 }).esfera(2.1, CREMA, { y: -8.6, n: 16 }));
  },
  reloj(m) {
    // Un despertador, a las siete menos diez: la hora de siempre.
    for (const s of [-1, 1]) m.tubo([[s * 8, 8, 0], [s * 12, 0.8, 1]], 1.7, HIERRO, { n: 10, tramos: 3 });
    m.cil(16, 16, 11, TEAL, { y: 19, rx: PI / 2, n: 54 }).cil(14, 14, 1.4, CREMA, { y: 19, z: 5.6, rx: PI / 2, n: 50 });
    aro(m, 15, 1.5, ORO, { y: 19, z: 5.6 });
    for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; m.bloque(i % 3 ? 0.9 : 1.6, i % 3 ? 1.8 : 3, 0.8, NOCHE, { x: sin(a) * 11.4, y: 19 + cos(a) * 11.4, z: 6.4, rz: -a, r: 0.2 }); }
    m.en({ y: 19, z: 7, rz: -((6 + 50 / 60) * PI) / 6 }, () => m.bloque(1.7, 7, 0.8, NOCHE, { y: 3, r: 0.3 })).en({ y: 19, z: 7.6, rz: -((50 * PI) / 30) }, () => m.bloque(1.2, 10, 0.8, NARANJA, { y: 4.4, r: 0.3 })).cil(1.3, 1.3, 1.6, ORO, { y: 19, z: 7.8, rx: PI / 2, n: 16 });
    for (const s of [-1, 1]) m.en({ x: s * 9.4, y: 36.4, rz: -s * 0.5 }, () => m.torno([[0, 5], [3, 4.6], [6, 2], [6.6, 0], [0, 0]].reverse(), ORO, { n: 30 }).esfera(1, HIERRO, { y: 5.4, n: 12 }));
    m.cil(0.9, 0.9, 7, HIERRO, { y: 37.6, n: 10 }).bloque(5, 2.6, 2.6, HIERRO, { y: 41, r: 0.8 });
  },
  avion(m) {
    m.torno([[0, 0], [10, 0], [10.4, 1.6], [6, 3], [0, 3]], MAD2, { n: 34 }).cil(0.9, 0.9, 15, ORO2, { y: 10, n: 12 });
    m.en({ y: 25, rz: 0.16, ry: -0.5 }, () => {
      m.torno(suave([[0, -17], [1.6, -15], [3.4, -8], [5.2, 2], [5.4, 9], [3.6, 13], [0, 13.6]], 40), (_x, y) => (y > 9 ? ORO : y < -10 ? ORO : ROJO), { rz: -PI / 2, n: 32 });
      m.bloque(9, 1.5, 40, CREMA, { x: 4, y: 5.4, r: 0.7 }).bloque(9, 1.5, 40, CREMA, { x: 4, y: -3.4, r: 0.7 });
      for (const z of [-17, -9, 9, 17]) for (const x of [1.4, 6.6]) m.cil(0.5, 0.5, 9, MAD2, { x, y: 1, z, n: 8 });
      for (const s of [-1, 1]) m.bloque(9.1, 1.6, 4, NARANJA, { x: 4, y: 5.5, z: s * 17, r: 0.6 });
      m.bloque(5, 1.2, 15, CREMA, { x: -14.4, y: 1, r: 0.5 }).placa(forma([[-17, 1], [-11, 1], [-14.6, 9], [-17.4, 9]]), 1.4, TEAL, { z: -0.7, bisel: 0.4 });
      m.esfera(1.9, ORO2, { x: 14, n: 18 });
      for (const a of [0.7, 0.7 + PI]) m.bloque(1, 11, 2.6, MAD2, { x: 14.4, y: cos(a) * 5.4, z: sin(a) * 5.4, rx: a, r: 0.5 });
      for (const z of [-4, 4]) m.tubo([[6, -3.6, z], [7, -8, z]], 0.6, HIERRO, { n: 8, tramos: 2 }).cil(2.4, 2.4, 1.6, HIERRO, { x: 7, y: -8.4, z, rx: PI / 2, n: 22 });
    });
  },
  aerostato(m) {
    base(m, 22, 14);
    m.tubo([[9, 4, -4], [16, 20, -6], [10, 42, -6], [0, 46, -2]], 0.9, ORO2, { n: 9, tramos: 30 });
    m.en({ y: 30 }, () => m.torno(suave([[0, -13], [3, -12.4], [8.6, -5], [12.4, 4], [10.4, 12], [5, 15.6], [0, 16]], 50), (x, _y, z) => [ROJO, CREMA, NARANJA, TEAL][Math.floor(((Math.atan2(z, x) + PI) / (PI * 2)) * 12 + 0.02) % 4], { n: 96 }));
    m.torno([[0, 16.6], [3.4, 16.6], [3.4, 18], [0, 18]], ORO, { n: 26 });
    corona(4, (a) => m.tubo([[cos(a + 0.78) * 3.2, 17, sin(a + 0.78) * 3.2], [cos(a + 0.78) * 3.6, 11.6, sin(a + 0.78) * 3.6]], 0.35, MAD2, { n: 6, tramos: 2 }));
    m.torno([[0, 6], [3.6, 6], [4.6, 11], [4.8, 12], [3.8, 12], [0, 10.6]], MAD3, { n: 24 }).torno([[4, 9], [4.7, 9], [4.7, 10], [4, 10]], MAD2, { n: 24 });
  },
  piscucha(m) {
    // La cometa, apoyada, con su cola de lacitos y el carrete delante.
    m.en({ y: 23, rx: -0.16, rz: 0.1 }, () => {
      const P = { a: [0, 22], d: [15, 6], b: [0, -21], i: [-15, 6] };
      for (const [q, c] of [[[P.a, P.i, [0, 6]], NARANJA], [[P.a, P.d, [0, 6]], CREMA], [[P.i, P.b, [0, 6]], TEAL], [[P.d, P.b, [0, 6]], ROJO]]) m.placa(forma(q), 0.9, c, { bisel: 0.3 });
      m.cil(0.7, 0.7, 43, MAD2, { y: 0.4, z: 1.6, n: 9 }).tubo([[-15, 6, 1.6], [0, 7.6, 2.4], [15, 6, 1.6]], 0.6, MAD2, { n: 8, tramos: 14 });
      m.tubo([[0, -21, 1], [5, -21.6, 5], [10, -19, 8], [16, -21.4, 8]], 0.5, CREMA, { n: 7, tramos: 24 });
      for (const [x, y, z, c, a] of [[5, -21, 5.6, ROJO, 0.2], [10.6, -18.8, 8.6, ORO, 0.5], [16, -21, 8.6, TEAL, -0.2]]) m.en({ x, y, z, rz: a }, () => { for (const s of [-1, 1]) m.placa(forma([[0, 0], [s * 4, 2.2], [s * 4, -2.2]]), 0.8, c, { bisel: 0.3 }); m.esfera(0.9, c, { z: 0.6, n: 10 }); });
    });
    m.en({ x: -12, y: 3.4, z: 10 }, () => m.cil(3.2, 3.2, 6.4, AZUL, { rz: PI / 2, n: 24 }).cil(4, 4, 1.2, MAD3, { x: -4, rz: PI / 2, n: 24 }).cil(4, 4, 1.2, MAD3, { x: 4, rz: PI / 2, n: 24 }));
  },
  ancla(m) {
    base(m, 28, 14);
    m.en({ y: 5 }, () => {
      m.bloque(4, 31, 4, AZUL, { y: 17, r: 1.4 }).bloque(19, 3.6, 4.4, AZUL, { y: 27, r: 1.4 });
      for (const s of [-1, 1]) m.esfera(2.5, ORO, { x: s * 9.6, y: 27, n: 18 });
      aro(m, 4.2, 1.4, ORO, { y: 36.4 });
      m.tubo(Array.from({ length: 21 }, (_, i) => { const a = -PI * 0.92 + (i / 20) * PI * 0.84; return [cos(a) * 14, 16.6 + sin(a) * 14.4, 0]; }), (t) => 1.5 + 1.1 * sin(t * PI), AZUL, { n: 14, tramos: 50 });
      for (const s of [-1, 1]) m.placa(forma([[0, 0], [s * 5.4, -1.4], [s * 1.6, 8]]), 3, AZUL, { x: s * 11.6, y: 11, z: -1.5, bisel: 0.7 });
      m.tubo(Array.from({ length: 60 }, (_, i) => { const t = i / 59, a = t * PI * 5; return [cos(a) * 3.8 + (t > 0.94 ? 3 : 0), 32 - t * 27, sin(a) * 3.8]; }), 0.9, CREMA, { n: 8, tramos: 120 });
    });
  },
  cofre(m) {
    m.bloque(34, 16, 21, MAD, { y: 8, r: 1.6 });
    for (const y of [4.4, 9, 13]) m.bloque(34.4, 0.7, 21.4, MAD2, { y, r: 0.2 });
    m.en({ y: 16, z: -9.6, rx: -0.62 }, () => m.en({ z: 10.4 }, () => {
      m.placa(new T.Shape(Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * PI; return new T.Vector2(cos(a) * 10.5, sin(a) * 9); })), 34, MAD, { x: -17, ry: PI / 2, bisel: 0.7 });
      for (const x of [-12, 12]) m.placa(new T.Shape(Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * PI; return new T.Vector2(cos(a) * 11.2, sin(a) * 9.8); })), 4, ORO2, { x: x - 2, ry: PI / 2, bisel: 0.5 });
    }));
    const az = semilla(6);
    for (let i = 0; i < 46; i++) m.cil(2.6, 2.6, 0.9, i % 4 ? ORO : NARANJA, { x: (az() - 0.5) * 28, y: 15.6 + az() * 3.6 * (1 - i / 80), z: (az() - 0.5) * 15 + 1, rx: az() * 0.9, rz: (az() - 0.5) * 1.2, n: 18 });
    for (const x of [-12, 12]) m.bloque(4, 17, 22.4, ORO2, { x, y: 8.4, r: 0.8 });
    m.bloque(8, 9, 2.4, ORO, { y: 11, z: 10.8, r: 1.2 }).cil(1.2, 1.2, 1, HIERRO, { y: 12, z: 12.2, rx: PI / 2, n: 14 }).bloque(1.1, 3, 1, HIERRO, { y: 10, z: 12.2, r: 0.3 });
  },
  telescopio(m) {
    m.torno([[0, 0], [12, 0], [12.6, 1.6], [7, 3.4], [3, 5], [2.6, 14], [4.4, 16], [0, 17]], HIERRO, { n: 38 });
    m.en({ y: 19 }, () => m.bloque(3, 11, 9, ORO2, { x: 0, y: 1, r: 1.2 }).cil(3, 3, 11, ORO, { y: 3, rx: PI / 2, n: 24 }));
    m.en({ y: 27, rz: 0.72 }, () => {
      const c = (x0, x1, r0, r1, t) => m.torno([[0, x0], [r0, x0], [r1, x1], [0, x1]].map(([r, y]) => [r, -y]).reverse(), t, { rz: PI / 2, n: 36 });
      c(-20, -14, 2, 2.2, HIERRO); c(-15, 15, 5.4, 5.4, AZUL); c(13, 20, 6.4, 6.6, NOCHE);
      for (const x of [-14.6, -3, 5, 13]) c(x - 1, x + 1, 6, 6, ORO);
      m.cil(1.3, 1.3, 11, ORO2, { x: 0, y: 7.4, rz: PI / 2, n: 14 }).esfera(1, ['#7fe0d6', '#e9fffb'], { x: 20, sx: 0.8, sy: 6, sz: 6, n: 24 });
      for (const [x, y] of [[-9, 1.6], [0.8, -1.6], [9, 1]]) m.esfera(0.9, ORO, { x, y, z: 5.2, n: 10 });
    });
  },
  caballo(m) {
    m.torno([[0, 0], [13, 0], [14, 2], [12.6, 5], [10.4, 6.4], [10.8, 8.4], [8.6, 10.6], [0, 11]], CREMA, { n: 46 }).torno([[0, 5.6], [11.6, 5.6], [11.6, 7], [0, 7]], ORO, { n: 44 });
    m.en({ y: 9.6 }, () => {
      tabla(m, [[8.4, 0], [8.6, 7], [5, 14], [7.6, 15], [12.6, 13.2], [14.8, 16.4], [12, 21.4], [7, 27.4], [2.6, 31], [-0.4, 34.4], [-2.4, 31], [-7.4, 26], [-10.4, 17], [-10, 8], [-8.6, 0]], 7.6, CREMA, { z: -3.8, bisel: 1.8, curva: 6 });
      // La crin, por detrás del cuello.
      for (let i = 0; i < 7; i++) { const t = i / 6; m.en({ x: -5.4 - 5.6 * sin(t * 2.1), y: 31 - t * 25, rz: 0.7 + t * 0.7 }, () => m.bloque(10, 3.6, 11.4, ORO2, { r: 1.5 })); }
      m.esfera(1.4, NOCHE, { x: 6, y: 23.4, z: 5.4, n: 16 }).esfera(0.8, NOCHE, { x: 12.6, y: 16.6, z: 4.4, n: 12 });
      m.tubo([[6.4, 15.4, 5.4], [9.4, 17, 5.6], [12.6, 14.6, 4.6]], 0.5, ORO2, { n: 8, tramos: 12 });
    });
  },
  planetario(m) {
    m.torno([[0, 0], [12, 0], [12.6, 2], [7, 4], [2.4, 6], [1.8, 20], [0, 20]], ORO2, { n: 38 });
    m.esfera(6.4, ['#ff9a2b', '#ffd35a'], { y: 25, n: 34 });
    m.en({ y: 25, rx: 0.34, rz: 0.12 }, () => {
      for (const [r, a, q, c] of [[10.6, 0.7, 1.7, '#c98e59'], [14.6, 2.6, 2.5, '#2d8fb3'], [18, 4.9, 2.1, ROJO]]) { aro(m, r, 0.45, ORO, { rx: PI / 2 }); m.esfera(q, c, { x: cos(a) * r, z: sin(a) * r, n: 20 }); }
      m.en({ x: cos(3.6) * 18, z: sin(3.6) * 18, rz: 0.4 }, () => m.esfera(2.4, '#f2d08a', { n: 20 }).torno([[3.2, -0.2], [4.8, -0.2], [4.8, 0.2], [3.2, 0.2]], CREMA, { n: 30 }));
    });
  },
  cohete(m) {
    m.torno([[0, 0], [12, 0], [12.4, 1.6], [0, 2]], HIERRO, { n: 34 });
    m.en({ y: 6 }, () => {
      m.torno(suave([[0, 0], [5, 0.4], [8.4, 8], [8.6, 18], [6, 29], [2, 37], [0, 39.6]], 50), (_x, y) => (y > 28 ? ROJO : y < 4 ? ROJO : CREMA), { n: 48 });
      m.torno([[0, -3.6], [5.4, -3.6], [4, 0.6], [0, 0.6]], HIERRO, { n: 30 });
      m.cil(4, 4, 1.4, ORO, { y: 20.6, z: 7.8, rx: PI / 2 - 0.07, n: 32 }).esfera(3, ['#2d8fb3', '#bfe9ee'], { y: 20.6, z: 8.2, sz: 0.36, n: 24 });
      cerro(m, 7.4, 4.6, 0.9, TEAL, { y: 8.6, z: 7.9 });
      corona(3, (a) => m.en({ ry: a + PI / 6 + PI / 3 }, () => m.placa(new T.Shape(new T.SplineCurve([[7, 13], [13, 5], [14, -4.6], [10.4, -2], [6.4, 1]].map(([x, y]) => new T.Vector2(x, y))).getPoints(40)), 2.2, ROJO, { z: -1.1, bisel: 0.6 })));
    });
  },
  moneda(m) {
    // Cien millones de sats: un bitcoin entero, en su atril.
    m.bloque(28, 3.4, 13, MAD2, { y: 1.7, r: 1.2 }).bloque(26, 5, 3, MAD, { y: 5, z: 5, r: 1.2 });
    for (const s of [-1, 1]) m.tubo([[s * 9, 3, -3], [s * 7, 22, -7]], 1.5, MAD, { n: 9, tramos: 3 });
    m.en({ y: 23.4, z: 0.6, rx: -0.14 }, () => {
      m.cil(19, 19, 4.4, ORO2, { rx: PI / 2, n: 64 }).cil(16.4, 16.4, 5, NARANJA, { rx: PI / 2, n: 60 });
      aro(m, 17.6, 1.4, ORO, { z: 1.8 });
      m.en({ rz: -0.2, z: 2.6 }, () => {
        const P = (d) => new T.Path(d.map(([x, y]) => new T.Vector2(x, y))), arco = (x, y, r, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = -PI / 2 + (i / n) * PI; return [x + cos(a) * r, y + sin(a) * r]; });
        const b = new T.Shape([[-6.6, -9], ...arco(2, -4.4, 4.6), ...arco(1.4, 4.4, 4.6), [-6.6, 9]].map(([x, y]) => new T.Vector2(x, y)));
        b.holes.push(P([[-2.6, -5.8], ...arco(1.4, -4, 1.8), [-2.6, -2.2]].reverse()), P([[-2.6, 2.2], ...arco(1, 4, 1.8), [-2.6, 5.8]].reverse()));
        m.placa(b, 1.6, CREMA, { bisel: 0.3 });
        for (const x of [-2.6, 1.6]) for (const s of [-1, 1]) m.bloque(2, 3.4, 1.8, CREMA, { x, y: s * 10.4, z: 0.8, r: 0.4 });
      });
    });
  },
};

/** Una pieza sola, con su material. */
export const recuerdo = (k) => {
  const m = new Modelo();
  RECUERDOS[k](m);
  const g = new T.Mesh(m.geometria(), mate());
  g.castShadow = g.receiveShadow = true;
  if (m.vidrio) g.add(new T.Mesh(m.vidrio, new T.MeshBasicMaterial({ color: '#dff5ff', transparent: true, opacity: 0.2, depthWrite: false })));
  return g;
};
