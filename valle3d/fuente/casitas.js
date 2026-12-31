// Las dos casitas de «Dónde están tus sats» (505): la de la familia, con su cofre, y la tienda del exchange. Abiertas por delante, como una casa
// de muñecas. No entran en la app: son la foto que saca `postales.mjs` con `casitas.json` y corta `fotos.py`. Medidas del valle (un osito, 3).
import * as T from 'three';
import { tejado } from './aldea.js';
import { brillo, halos } from './camino.js';
import { saco } from './bodega.js';
import { mate } from './materiales.js';
import { maceta, mata } from './pueblo.js';
import { Modelo, semilla } from './util.js';

const { PI, cos, sin } = Math, MAD = '#a8683a', MADO = '#7a4a2e', MADC = '#d39a5b', ORO = '#ffc24a', ORO2 = '#e89a26', HIERRO = '#33484f', CREMA = '#fff4de';
/** Ancho, alto de la pared, alto del hastial y fondo de cada una. */
const W = 6.2, H = 3.5, A = 1.95, D = 3.6;

/** El cuarto: piso, tres paredes, el hastial, las vigas del frente y su tejado. */
function cuarto(m, { pared, lado, zocalo, tejas, orilla, semi }) {
  const az = semilla(semi);
  m.bloque(W + 0.7, 0.5, D + 1.1, '#b9a684', { y: 0.05, z: 0.15, r: 0.1 });
  for (let i = 0; i < 9; i++) m.bloque(W / 9 - 0.02, 0.1, D + 0.5, [MADC, '#c98e59', '#dba568'][(az() * 3) | 0], { x: -W / 2 + ((i + 0.5) * W) / 9, y: 0.32, z: 0.12, r: 0.02 });
  const fondo = new T.Shape([[-W / 2, 0], [W / 2, 0], [W / 2, H], [0, H + A], [-W / 2, H]].map((p) => new T.Vector2(...p)));
  m.placa(fondo, 0.2, pared, { y: 0.3, z: -D / 2 - 0.1 });
  for (const s of [-1, 1]) m.caja(0.2, H, D, lado, { x: s * (W / 2 - 0.1), y: 0.3 + H / 2 });
  m.bloque(W - 0.4, 0.34, 0.08, zocalo, { y: 0.52, z: -D / 2 + 0.14, r: 0.03 });
  for (const s of [-1, 1]) m.bloque(0.08, 0.34, D - 0.2, zocalo, { x: s * (W / 2 - 0.24), y: 0.52, r: 0.03 });
  // El marco de madera de la fachada que falta.
  for (const s of [-1, 1]) m.bloque(0.34, H + 0.1, 0.34, MAD, { x: s * (W / 2 - 0.1), y: 0.3 + H / 2, z: D / 2, r: 0.06 });
  m.bloque(W + 0.3, 0.34, 0.34, MAD, { y: 0.3 + H, z: D / 2, r: 0.06 });
  const an = Math.atan2(A, W / 2), L = Math.hypot(A, W / 2);
  for (const s of [-1, 1]) m.bloque(L + 0.1, 0.28, 0.3, MAD, { x: (s * W) / 4, y: 0.3 + H + A / 2 + 0.02, z: D / 2, rz: -s * an, r: 0.05 });
  m.bloque(0.26, A - 0.2, 0.26, MADO, { y: 0.3 + H + A / 2 - 0.05, z: D / 2, r: 0.05 });
  // El tejado cae a los lados: su cumbrera va del frente al fondo.
  m.en({ y: 0.42 + H, ry: PI / 2 }, () => tejado(m, D + 0.3, W, A, { a: 0.5, tonos: tejas, orilla, semi, elegido: 'casita' + semi }));
}
/** Una ventana del fondo: se ve el cielo del valle. */
function ventanita(m, v, x, y, z, w, h) {
  m.bloque(w + 0.24, h + 0.24, 0.12, CREMA, { x, y, z, r: 0.04 }).bloque(w + 0.5, 0.14, 0.3, MADC, { x, y: y - h / 2 - 0.16, z: z + 0.08, r: 0.04 });
  v.caja(w, h, 0.06, '#a9dff2', { x, y, z: z + 0.05 });
  m.bloque(0.07, h, 0.08, CREMA, { x, y, z: z + 0.07, r: 0.02 }).bloque(w, 0.07, 0.08, CREMA, { x, y, z: z + 0.07, r: 0.02 });
}
/** Un farolito que cuelga de la viga. */
function colgante(m, v, x, y, z) {
  m.tubo([[x, y + 1, z], [x, y + 0.42, z]], 0.025, HIERRO, { n: 6, tramos: 1 }).cil(0.3, 0.08, 0.2, HIERRO, { x, y: y + 0.36, z, n: 18 }).cil(0.2, 0.2, 0.05, HIERRO, { x, y: y - 0.22, z, n: 18 });
  v.esfera(0.2, '#ffe6a6', { x, y: y + 0.03, z, sy: 1.15, n: 18 });
}
/** El cofre lleno, con la tapa hacia atrás. */
function cofre(m) {
  const w = 1.9, h = 0.78, d = 1.12, T1 = '#a8562c', T2 = '#96481f';
  for (let i = 0; i < 3; i++) {
    m.bloque(w, h / 3 - 0.01, 0.1, i % 2 ? T2 : T1, { y: 0.05 + ((i + 0.5) * h) / 3, z: d / 2, r: 0.025 }).bloque(w, h / 3 - 0.01, 0.1, i % 2 ? T2 : T1, { y: 0.05 + ((i + 0.5) * h) / 3, z: -d / 2, r: 0.025 });
    for (const s of [-1, 1]) m.bloque(0.1, h / 3 - 0.01, d, i % 2 ? T1 : T2, { x: (s * w) / 2, y: 0.05 + ((i + 0.5) * h) / 3, r: 0.025 });
  }
  for (const x of [-0.62, 0.62]) { m.bloque(0.17, h + 0.04, 0.05, ORO2, { x, y: 0.05 + h / 2, z: d / 2 + 0.06, r: 0.015 }); for (const y of [0.16, 0.44, 0.72]) m.esfera(0.035, ORO, { x, y, z: d / 2 + 0.09, n: 10 }); }
  for (const x of [-1, 1]) for (const z of [-1, 1]) m.bloque(0.2, 0.16, 0.2, ORO2, { x: x * (w / 2 - 0.05), y: 0.1, z: z * (d / 2 - 0.05), r: 0.03 });
  m.bloque(0.32, 0.34, 0.06, ORO, { y: h - 0.14, z: d / 2 + 0.08, r: 0.04 }).cil(0.05, 0.05, 0.03, '#3b231a', { y: h - 0.12, z: d / 2 + 0.12, rx: PI / 2, n: 14 });
  // Las monedas: un montón redondo, cada una con su giro.
  const az = semilla(77);
  m.esfera(0.5, ORO2, { y: h - 0.12, sx: 1.7, sy: 0.62, sz: 0.92, n: 24 });
  for (let i = 0; i < 95; i++) {
    const a = az() * 2 * PI, r = Math.sqrt(az()), x = cos(a) * r * 0.82, z = sin(a) * r * 0.45, y = h - 0.1 + 0.3 * Math.sqrt(Math.max(0, 1 - r * r)) + az() * 0.05;
    m.en({ x, y, z, rx: (az() - 0.5) * 1.1, rz: (az() - 0.5) * 1.1 }, () => m.cil(0.125, 0.125, 0.035, i % 3 ? ORO : '#f7a934', { n: 18 }).cil(0.09, 0.09, 0.045, i % 3 ? '#ffd676' : ORO, { n: 16 }));
  }
  m.en({ y: 0.05 + h, z: -d / 2, rx: -1.15 }, () => {
    const N = 9, R = d / 2;
    for (let i = 0; i < N; i++) {
      const p = (q) => [R - cos(q) * R, sin(q) * R * 0.8], [z0, y0] = p((i / N) * PI), [z1, y1] = p(((i + 1) / N) * PI), q = { y: (y0 + y1) / 2, z: (z0 + z1) / 2, rx: -Math.atan2(y1 - y0, z1 - z0) }, l = Math.hypot(z1 - z0, y1 - y0) + 0.02;
      m.bloque(w, 0.09, l, i % 2 ? T2 : T1, { ...q, r: 0.02 });
      for (const x of [-0.62, 0.62]) m.bloque(0.17, 0.13, l, ORO2, { ...q, x, r: 0.02 });
    }
    const c = new T.Shape(Array.from({ length: 25 }, (_, i) => new T.Vector2(-(R - cos((i / 24) * PI) * R), sin((i / 24) * PI) * R * 0.8)));
    for (const s of [-1, 1]) m.pon(new T.ExtrudeGeometry(c, { depth: 0.09, bevelEnabled: false }), T2, { x: s * (w / 2 - 0.05) - 0.045, ry: PI / 2 });
  });
}
/** Un paisaje enmarcado: la montaña de la familia. */
function cuadro(m, x, y, z) {
  m.bloque(1.3, 0.98, 0.09, MADO, { x, y, z, r: 0.03 }).bloque(1.1, 0.78, 0.04, '#9fd8ec', { x, y, z: z + 0.05, r: 0.01 });
  const f = (p) => new T.Shape(p.map((q) => new T.Vector2(...q)));
  m.placa(f([[-0.55, -0.39], [0.55, -0.39], [0.55, -0.2], [0.05, 0.26], [-0.55, -0.24]]), 0.01, '#3f7f8a', { x, y, z: z + 0.075 }).placa(f([[-0.09, 0.135], [0.05, 0.26], [0.175, 0.145], [0.08, 0.1], [0.02, 0.14]]), 0.01, '#ffffff', { x, y, z: z + 0.088 }).placa(f([[-0.55, -0.39], [0.55, -0.39], [0.55, -0.26], [0, -0.22], [-0.55, -0.29]]), 0.01, '#5fae62', { x, y, z: z + 0.09 });
}
function toldo(m, x, y, z, w, sal, colores) {
  const n = 11, p = w / n, a = 0.34;
  for (let i = 0; i < n; i++) {
    const cx = x - w / 2 + (i + 0.5) * p, c = colores[i % 2];
    m.caja(p, 0.07, sal, c, { x: cx, y: y - (sal / 2) * sin(a), z: z + (sal / 2) * cos(a), rx: a }).cil(p / 2, p / 2, 0.07, c, { x: cx, y: y - sal * sin(a) - 0.02, z: z + sal * cos(a), rx: PI / 2, n: 16 });
  }
}
/** Un cartel sin letras: una B de bitcoin en su moneda. */
function insignia(m, x, y, z, r) {
  m.cil(r, r, 0.12, '#f7931a', { x, y, z, rx: PI / 2, n: 36 }).pon(new T.TorusGeometry(r, 0.05, 10, 40), ORO, { x, y, z: z + 0.05 });
  m.en({ x, y, z: z + 0.09, s: r / 0.37, rz: -0.2 }, () => {
    m.bloque(0.066, 0.4, 0.03, CREMA, { x: -0.1, r: 0.012 });
    for (const [q, k] of [[0.093, 0.082], [-0.094, 0.094]]) m.pon(new T.TorusGeometry(k, 0.031, 8, 18, PI), CREMA, { x: -0.03, y: q, rz: -PI / 2 }).bloque(0.1, 0.06, 0.03, CREMA, { x: -0.07, y: q + k, r: 0.012 }).bloque(0.1, 0.06, 0.03, CREMA, { x: -0.07, y: q - k, r: 0.012 });
    for (const px of [-0.075, 0.015]) for (const py of [-1, 1]) m.bloque(0.04, 0.09, 0.03, CREMA, { x: px, y: py * 0.235, r: 0.01 });
  });
}
const cierra = (m, v, luces) => {
  const g = new T.Mesh(m.geometria(), mate());
  g.castShadow = g.receiveShadow = true;
  g.add(new T.Mesh(v.geometria(), brillo({ vertexColors: true })), halos(luces, '#ffc070', 0.5));
  return g;
};

export const CASITAS = {
  casita() {
    const m = new Modelo(), v = new Modelo(), az = semilla(9);
    cuarto(m, { pared: '#ffeab8', lado: '#fbe0ae', zocalo: '#c98e59', tejas: ['#d4573a', '#c84a32', '#dd6a48', '#b9422e', '#e07b56'], orilla: '#a83c2a', semi: 3 });
    m.cil(1.75, 1.75, 0.04, '#3f8f86', { y: 0.39, z: 0.3, n: 44 }).cil(1.52, 1.52, 0.05, '#fff0d0', { y: 0.39, z: 0.3, n: 44 }).cil(1.3, 1.3, 0.06, '#d9573f', { y: 0.39, z: 0.3, n: 44 });
    m.en({ y: 0.4, z: 0.1, s: 1.18 }, () => cofre(m));
    ventanita(m, v, -1.95, 2.25, -D / 2 + 0.16, 1.05, 1.05);
    cuadro(m, 1.75, 2.5, -D / 2 + 0.16);
    maceta(m, 2.25, 0.36, -0.85, 1.05, az);
    // La cómoda con su lámpara, bajo la ventana.
    m.bloque(1.3, 0.95, 0.62, MAD, { x: -2.1, y: 0.86, z: -1.25, r: 0.05 }).bloque(1.42, 0.1, 0.72, MADC, { x: -2.1, y: 1.36, z: -1.25, r: 0.03 });
    for (const y of [0.68, 1.06]) m.bloque(1.08, 0.31, 0.05, MADC, { x: -2.1, y, z: -0.93, r: 0.03 }).esfera(0.05, ORO, { x: -2.1, y, z: -0.88, n: 10 });
    colgante(m, v, 0, 3.05, 0.2);
    for (const [x, k] of [[-3.1, 0.75], [3.25, 0.62]]) mata(m, x, 0, D / 2 + 0.5, k, az);
    return cierra(m, v, [[0, 3.05, 0.2, 3]]);
  },
  /** Las lajas que van de una puerta a la otra. */
  lajas(largo = 11) {
    const m = new Modelo(), az = semilla(5), n = Math.round(largo / 1.05);
    for (let i = 0; i < n; i++) m.torno([[0, 0], [0.5, 0], [0.52, 0.06], [0.46, 0.1], [0, 0.11]], ['#d9c7a2', '#cbb68d', '#e2d3b3'][i % 3], { x: -largo / 2 + ((i + 0.5) * largo) / n, z: (i % 2 ? 0.22 : -0.22) + (az() - 0.5) * 0.2, sx: 0.92 + az() * 0.2, sz: 0.6 + az() * 0.16, ry: az() * 3, n: 9 });
    const g = new T.Mesh(m.geometria(), mate());
    g.castShadow = g.receiveShadow = true;
    return g;
  },
  tienda() {
    const m = new Modelo(), v = new Modelo(), az = semilla(21);
    cuarto(m, { pared: '#c6ecf5', lado: '#9fd3e4', zocalo: '#2f6f93', tejas: ['#2f7fa8', '#276f98', '#3b8fb6', '#205f86', '#55a2c4'], orilla: '#1c4f73', semi: 8 });
    // Dos estantes con cajas y saquitos, el mostrador con su balanza de latón y el toldo.
    const COL = ['#e4573d', '#f2a33a', '#3f8f86', '#8a5cb0', '#ffd05e', '#3a78b5', '#e27a9a'];
    for (const y of [2.1, 2.95]) {
      m.bloque(W - 1.1, 0.1, 0.62, MADC, { y, z: -D / 2 + 0.42, r: 0.03 });
      for (const s of [-1, 1]) m.bloque(0.1, 0.3, 0.5, MADO, { x: s * 2.1, y: y - 0.18, z: -D / 2 + 0.38, r: 0.03 });
    }
    for (let i = 0; i < 8; i++) { const h = 0.34 + az() * 0.2; if (i !== 3 && i !== 4) m.bloque(0.42, h, 0.4, COL[(i * 3) % 7], { x: -2.15 + i * 0.61, y: 2.15 + h / 2, z: -D / 2 + 0.44, r: 0.04 }).bloque(0.43, 0.07, 0.41, CREMA, { x: -2.15 + i * 0.61, y: 2.15 + h / 2, z: -D / 2 + 0.44, r: 0.02 }); }
    for (const [x, t] of [[-0.32, '#efd09c'], [0.29, '#e8c48a']]) saco(m, { x, y: 2.15, z: -D / 2 + 0.46, s: 0.0085, tela: t });
    m.bloque(4.4, 1.12, 0.95, '#b9743f', { x: 0.1, y: 0.92, z: 0.35, r: 0.05 });
    for (let i = 0; i < 9; i++) m.bloque(0.44, 0.92, 0.06, i % 2 ? '#c98448' : '#d39a5b', { x: -1.86 + i * 0.49, y: 0.9, z: 0.86, r: 0.03 });
    m.bloque(4.7, 0.14, 1.2, MADC, { x: 0.1, y: 1.53, z: 0.38, r: 0.05 });
    for (const [x, s, t] of [[-1.55, 0.013, '#efd09c'], [-0.75, 0.0105, '#f3d8a9']]) saco(m, { x, y: 1.6, z: 0.42, s, ry: 0.15, tela: t });
    // La balanza.
    m.en({ x: 1.15, y: 1.6, z: 0.4 }, () => {
      m.torno([[0, 0], [0.34, 0], [0.34, 0.07], [0.08, 0.13], [0.045, 0.2], [0.045, 0.92], [0, 0.95]], ORO2, { n: 24 }).tubo([[-0.55, 0.82, 0], [0, 0.88, 0], [0.55, 0.82, 0]], 0.035, ORO, { n: 8 });
      for (const s of [-1, 1]) { for (const q of [-0.16, 0.16]) m.tubo([[s * 0.55, 0.82, 0], [s * 0.55 + q, 0.4, 0]], 0.012, HIERRO, { n: 5, tramos: 1 }); m.torno([[0, 0], [0.14, 0.02], [0.24, 0.1], [0.22, 0.1], [0, 0.04]], ORO, { x: s * 0.55, y: 0.32, n: 22 }); }
    });
    toldo(m, 0, 0.3 + H + 0.12, D / 2 + 0.12, W + 0.1, 0.72, ['#dd4a34', CREMA]);
    insignia(m, 0, 0.3 + H + 0.9, D / 2 + 0.24, 0.5);
    colgante(m, v, 1.7, 2.95, 0.9);
    for (const [x, k] of [[-3.2, 0.55], [3.2, 0.7]]) mata(m, x, 0, D / 2 + 0.5, k, az, ['#ffd05e', '#fff4de', '#72bef4']);
    return cierra(m, v, [[1.7, 2.95, 0.9, 3]]);
  },
};
