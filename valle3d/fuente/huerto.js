// El huerto de la abuela (541), al lado de la biblioteca: cada mes da algo distinto. Qué toca y qué día se corta lo dice la app
// (app/static/en-el-pueblo.js); aquí, cómo se ve, quién lo trabaja y cómo se reparte por la plaza.
import * as T from 'three';
import { hoja as laHoja } from './animales.js';
import { gira, paseo, suelo } from './camina.js';
import { arma, enCapa } from './enseres.js';
import { EN_MANO_ANO } from './enseres-ano.js';
import { TOMA as V } from './gestos.js';
import { mate } from './materiales.js';
import { SUYA } from './flora-suya.js';
import { HUERTO, MIRADOR_HUERTO } from './mundo.js';
import { PISO } from './pueblo.js';
import { altura } from './terreno.js';
import { mezcla, Modelo, paso, semilla, tope } from './util.js';

/** (875) Las hojas del huerto miden dos centímetros de grueso: con seis caras alrededor se ven igual que con diez, y son miles. */
const hoja = (m, largo, perfil, grueso, color, o) => laHoja(m, largo, perfil, grueso, color, { k: 6, ...o });

const { sin, cos, PI, floor, max, min } = Math;
export { MIRADOR_HUERTO };
const { an: W, al: D } = HUERTO, co = cos(HUERTO.ry), se = sin(HUERTO.ry);
/** Un punto del huerto (`u` a lo ancho, `v` hacia quien mira) en el valle. */
const aqui = (u, v) => [HUERTO.x + u * co + v * se, HUERTO.z - u * se + v * co];
/** Lo sembrado al azar no se mete en el huerto. */
export const enHuerto = (x, z, r = 0) => { const a = x - HUERTO.x, b = z - HUERTO.z; return Math.abs(a * co - b * se) < W / 2 + 0.7 + r && a * se + b * co > -D / 2 - 0.6 - r && a * se + b * co < D / 2 + HUERTO.claro + r; };

const VERDE = ['#3f8f3f', '#7cbf52'], VERDE2 = ['#57a043', '#97cf5c'], MAD = '#a9683a', MADC = '#d39a5b';
const HOJA = [[0, 0.02], [0.3, 0.1], [0.62, 0.115], [1, 0]], ANCHA = [[0, 0.03], [0.25, 0.19], [0.6, 0.2], [1, 0.02]];
const FILAS = { frente: 1.65, paso: 0.55, fondo: -0.6, ramada: -1.75 };
const ciclo = (t, c) => t - floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));

// ── Lo que da ── con el tamaño que tiene en la patita, en metros, y el centro en el origen.
export const FRUTO = {
  tomate: (m) => { m.esfera(0.2, ['#d8321f', '#f2553a'], { sy: 0.86, n: 18 }); for (let i = 0; i < 5; i++) hoja(m, 0.15, [[0, 0.02], [0.4, 0.035], [1, 0]], 0.012, '#4c9a3f', { y: 0.155, ry: i * 1.257, rx: 1.25, n: 4 }); m.cil(0.018, 0.022, 0.09, '#4c9a3f', { y: 0.2, n: 6 }); },
  chile: (m) => { for (const [x, r, c] of [[-0.07, 0.16, ['#2f8a3a', '#58b34a']], [0.08, -0.2, ['#c9301f', '#e8553a']]]) m.en({ x, rz: r }, () => m.tubo([[0, 0.2, 0], [0.01, 0.06, 0.02], [0, -0.12, 0.03], [0.05, -0.26, 0.05]], (t) => 0.078 * (1 - t) ** 0.6 + 0.012, c, { n: 11, tramos: 12 }).cil(0.02, 0.045, 0.1, '#6fae45', { y: 0.24, n: 7 })); },
  rabano: (m) => { for (const [x, z, r, s] of [[-0.12, 0, 0.35, 1], [0.12, 0.03, -0.35, 0.95], [0, 0.1, 0, 1.05]]) m.en({ x, z, rz: r, s }, () => { m.torno([[0, -0.32], [0.02, -0.2], [0.1, -0.12], [0.135, 0], [0.09, 0.1], [0, 0.13]], (_x, y) => (y < -0.13 ? '#fff4ee' : '#e23a63'), { n: 16 }); for (let i = 0; i < 4; i++) hoja(m, 0.36, HOJA, 0.012, VERDE2, { y: 0.1, ry: i * 1.57 + x * 9, rx: 0.35, dobla: 0.25, n: 5 }); }); },
  izote: (m) => { m.tubo([[0, -0.3, 0], [0, 0, 0], [0.02, 0.36, 0]], 0.03, '#a9c46c', { n: 7, tramos: 5 }); for (let i = 0; i < 26; i++) { const y = -0.1 + (i / 26) * 0.5, r = 0.2 * (1 - (i / 26) ** 2) + 0.04, a = i * 2.4; m.torno([[0, 0.03], [0.045, 0.015], [0.062, -0.05], [0.05, -0.1], [0.03, -0.07]], ['#fffdf2', '#f4eed0'], { x: cos(a) * r, y, z: sin(a) * r, rz: -cos(a) * 0.5, rx: sin(a) * 0.5, n: 7 }); } },
  ejote: (m) => { for (let i = 0; i < 7; i++) m.tubo([[(i - 3) * 0.035, 0.26, (i % 2) * 0.04], [(i - 3) * 0.05, 0.02, 0.03 + (i % 2) * 0.04], [(i - 3) * 0.075, -0.27 - (i % 3) * 0.03, 0.02]], (t) => 0.03 * sin(PI * mezcla(0.14, 0.94, t)) + 0.006, i % 2 ? ['#4f9f3c', '#86c855'] : ['#62ab41', '#a0d468'], { n: 7, tramos: 9 }); m.torno([[0.13, -0.025], [0.15, 0], [0.13, 0.025]], '#d9b36a', { y: 0.13, sz: 0.62, n: 14 }); },
  pipian: (m) => { for (let i = 0; i < 10; i++) { const a = i * 0.628; m.esfera(1, i % 2 ? ['#6fa845', '#a9d468'] : ['#a4c95e', '#e0efa0'], { x: cos(a) * 0.11, z: sin(a) * 0.11, sx: 0.12, sy: 0.17, sz: 0.12, n: 10 }); } m.tubo([[0, 0.13, 0], [0.01, 0.22, 0], [0.05, 0.27, 0.01]], 0.03, '#7a9a45', { n: 6, tramos: 4 }); },
  guisquil: (m) => { m.torno([[0, -0.24], [0.13, -0.22], [0.19, -0.1], [0.165, 0.06], [0.1, 0.17], [0.05, 0.215], [0, 0.22]], ['#8fc052', '#cfe88f'], { sz: 0.86, n: 18 }); for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.3; m.tubo([[cos(a) * 0.12, -0.21, sin(a) * 0.1], [cos(a) * 0.188, -0.09, sin(a) * 0.162], [cos(a) * 0.1, 0.165, sin(a) * 0.085]], 0.012, '#7fae48', { n: 5, tramos: 6 }); } m.cil(0.018, 0.024, 0.1, '#6f9a40', { y: 0.25, n: 6 }); },
};
/** Una mata de lo que toca, de `f`: 0 creciendo, 1 cargada, 2 ya cortada (le quedan un par). */
const MATA = {
  tomate(m, f, az) {
    m.cil(0.035, 0.04, 1.5, MADC, { y: 0.7, n: 6 });
    const h = f ? 1.3 : 0.75;
    m.tubo([[0.03, 0, 0.03], [-0.03, h * 0.5, 0.04], [0.02, h, 0]], 0.035, '#5b9a42', { n: 6, tramos: 6 });
    for (let i = 0; i < 13; i++) hoja(m, 0.5 - i * 0.012, ANCHA, 0.018, i % 3 ? VERDE : VERDE2, { y: 0.18 + (i / 13) * (h - 0.1), ry: i * 2.4, rx: 0.95 + az() * 0.3, dobla: 0.35, n: 5 });
    const n = [3, 7, 2][f];
    for (let i = 0; i < n; i++) { const a = -0.9 + (i % 4) * 0.62 + az() * 0.2, y = 0.38 + floor(i / 2) * 0.24; m.en({ x: sin(a) * 0.34, y, z: cos(a) * 0.34, s: f ? 0.82 : 0.5 }, () => (f ? FRUTO.tomate(m) : m.esfera(0.2, ['#7fb347', '#b5d86a'], { sy: 0.86, n: 12 }))); }
  },
  chile(m, f, az) {
    const h = f ? 1.0 : 0.65;
    m.tubo([[0, 0, 0], [0.02, h * 0.5, 0], [0, h, 0.02]], 0.04, '#5b9a42', { n: 6, tramos: 5 });
    for (let i = 0; i < 16; i++) hoja(m, 0.42, HOJA, 0.018, i % 3 ? ['#2f7f38', '#5fae48'] : VERDE, { y: h * (0.35 + (i / 16) * 0.65), ry: i * 2.4, rx: 1.05 - (i / 16) * 0.55, dobla: 0.3, n: 5 });
    for (let i = 0; i < [2, 6, 2][f]; i++) { const a = -1.1 + i * 0.44, c = i % 3 === 1 ? ['#b81f1a', '#dc3b2a'] : ['#2a7d35', '#55ad47']; m.en({ x: sin(a) * 0.34, y: h * 0.66 - (i % 2) * 0.14 + az() * 0.05, z: cos(a) * 0.34, s: f ? 1 : 0.6, ry: a, rz: ((i % 3) - 1) * 0.3 }, () => m.tubo([[0, 0.16, 0], [0.01, 0.02, 0.03], [0.05, -0.14, 0.05], [0.13, -0.24, 0.04]], (t) => 0.052 * (1 - t) ** 0.5 + 0.008, c, { n: 9, tramos: 9 }).cil(0.018, 0.035, 0.07, '#6fae45', { y: 0.18, n: 6 })); }
  },
  rabano(m, f, az) {
    if (f === 2 && az() < 0.62) { m.torno([[0, -0.03], [0.09, -0.01], [0.17, 0.05], [0.2, 0.02]], '#5f3f2b', { n: 10 }); return; }
    if (f) m.torno([[0, -0.05], [0.17, 0], [0.2, 0.1], [0.13, 0.22], [0, 0.26]], ['#c92c56', '#ef5a80'], { n: 16 });
    for (let i = 0; i < 9; i++) hoja(m, f ? 0.62 : 0.4, HOJA, 0.018, i % 2 ? VERDE2 : VERDE, { y: f ? 0.2 : 0, ry: i * 2.4, rx: 0.25 + (i % 3) * 0.22, dobla: 0.4, n: 6 });
  },
  ejote(m, f, az) {
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; m.tubo([[cos(a) * 0.36, 0, sin(a) * 0.36], [0, 1.72, 0]], 0.028, MADC, { n: 5, tramos: 1 }); }
    const h = f ? 1.6 : 0.85;
    m.tubo(Array.from({ length: 12 }, (_, i) => { const y = (i / 11) * h, r = 0.34 * (1 - y / 1.75); return [cos(i * 1.1) * r, y, sin(i * 1.1) * r]; }), 0.024, '#5b9a42', { n: 5, tramos: 30 });
    for (let i = 0; i < 15; i++) { const y = 0.12 + (i / 15) * (h - 0.1), r = 0.3 * (1 - y / 1.9); hoja(m, 0.36, ANCHA, 0.016, i % 3 ? VERDE2 : VERDE, { x: cos(i * 2.4) * r, y, z: sin(i * 2.4) * r, ry: PI / 2 - i * 2.4, rx: 1.15, dobla: 0.3, n: 5 }); }
    for (let i = 0; i < [0, 9, 2][f]; i++) { const a = -1.2 + (i % 5) * 0.58, y = 0.62 + floor(i / 3) * 0.32 + az() * 0.08; m.tubo([[sin(a) * 0.32, y + 0.1, cos(a) * 0.32], [sin(a) * 0.4, y - 0.1, cos(a) * 0.4], [sin(a) * 0.38, y - 0.36, cos(a) * 0.38]], (t) => 0.036 * sin(PI * mezcla(0.14, 0.94, t)) + 0.006, ['#5aa640', '#a8da6c'], { n: 6, tramos: 7 }); }
  },
  pipian(m, f, az) {
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.18 + (i % 3) * 0.17, y = 0.34 + (i % 2) * 0.16; m.tubo([[0, 0, 0], [cos(a) * r * 0.6, y * 0.7, sin(a) * r * 0.6], [cos(a) * r, y, sin(a) * r]], 0.02, '#7db350', { n: 5, tramos: 4 }).torno([[0, -0.03], [0.13, 0], [0.24, 0.05], [0.27, 0.03], [0.24, 0.08], [0.12, 0.03], [0, 0]], i % 2 ? ['#3f8f3f', '#6cb24a'] : VERDE2, { x: cos(a) * r, y, z: sin(a) * r, rx: sin(a) * 0.4, rz: -cos(a) * 0.4, n: 9 }); }
    for (let i = 0; i < [3, 2, 1][f]; i++) { const a = 0.3 + i * 1.3; m.torno([[0, 0], [0.04, 0.06], [0.15, 0.17], [0.13, 0.17], [0.03, 0.07]], '#ffb52e', { x: sin(a) * 0.4, y: 0.42, z: cos(a) * 0.4, rx: 0.5, n: 8 }); }
    for (let i = 0; i < [0, 3, 1][f]; i++) { const a = -0.7 + i * 0.75; m.en({ x: sin(a) * 0.52, y: 0.2 + az() * 0.03, z: cos(a) * 0.46, s: 1.25, ry: a }, () => FRUTO.pipian(m)); }
  },
  brote(m, f, az) {
    if (!f) return;
    for (let i = 0; i < 4; i++) hoja(m, 0.24 + az() * 0.08, HOJA, 0.014, VERDE2, { ry: i * 1.57 + az(), rx: 0.5, dobla: 0.3, n: 5 });
  },
};
/** Qué hay en los dos surcos y cuánto ha trepado el güisquil a la ramada, por mes: [al frente, al fondo, la guía de 0 a 1]. Al fondo crece lo del mes que viene. */
const SURCOS = [['chile', 'tomate', 0], ['tomate', 'rabano', 0], ['rabano', '', 0], ['', '', 0], ['brote', 'brote', 0.12], ['ejote', 'pipian', 0.35], ['ejote', 'pipian', 0.6], ['pipian', 'chile', 0.85], ['chile', '', 1], ['tomate', '', 1], ['tomate', 'rabano', 0.7], ['rabano', 'chile', 0]];

/** El izote de la esquina: el tronco, las rosetas de espadas y, de mayo a julio, su flor. */
function izote(m, flor) {
  m.tubo([[0, -0.1, 0], [0.06, 0.8, 0], [-0.02, 1.7, 0.02]], (t) => 0.2 - 0.07 * t, ['#8a6a4a', '#b39468'], { n: 10, tramos: 8 }).tubo([[0.05, 0.85, 0], [0.4, 1.25, 0.08], [0.46, 1.6, 0.1]], 0.1, ['#8a6a4a', '#b39468'], { n: 8, tramos: 6 });
  for (const [x, y, z, s] of [[-0.02, 1.7, 0.02, 1], [0.46, 1.6, 0.1, 0.72]]) for (let i = 0; i < 20; i++) hoja(m, 0.92 * s, [[0, 0.05], [0.3, 0.07], [1, 0]], 0.02, i % 2 ? ['#3d8a4a', '#7fbf5e'] : ['#4c9a50', '#93cc68'], { x, y, z, ry: i * 2.4, rx: 0.25 + (i / 20) * 1.25, dobla: 0.12, n: 5 });
  if (flor) m.en({ x: -0.02, y: 2.35, z: 0.04, s: flor === 2 ? 0.7 : 1.75 }, () => FRUTO.izote(m));
}
/** La tierra, la cerca, la ramada y lo sembrado. @param {{ mes: number, fase: number }} d */
function parcela({ mes, fase }) {
  const m = new Modelo(), az = semilla(mes * 17 + 3), NX = 34, NZ = 26, p = [], ix = [], [frente, fondo, guia] = SURCOS[mes - 1];
  const lomo = (v) => SUYA ? 0 : max(0, 0.17 - (v - FILAS.frente) ** 2 * 0.9) + max(0, 0.17 - (v - FILAS.fondo) ** 2 * 0.9), y0 = (u, v) => altura(...aqui(u, v)), pon = (u, v, f) => { const [x, z] = aqui(u, v); m.en({ x, y: altura(x, z), z, ry: HUERTO.ry }, f); };
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    const u = (i / NX - 0.5) * W, v = (j / NZ - 0.5) * D, borde = min(1, (1 - (Math.abs(u / (W / 2)) ** 6 + Math.abs(v / (D / 2)) ** 6) ** (1 / 6) + 0.02 * sin(u * 3 + v * 2)) * 7), [x, z] = aqui(u, v);
    p.push(x, altura(x, z) + (borde <= 0.02 ? -0.14 : 0.05 * borde + (lomo(v) * (1 - paso(W / 2 - 0.8, W / 2 - 0.35, Math.abs(u))) + (az() - 0.5) * 0.04) * borde), z);
  }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  m.pon(g, (_x, _y, _z, i) => (SUYA?.huerto.tierra ?? ['#7a5136', '#855a3c', '#6f4a31'])[(i * 7 + (i >> 3)) % 3]);
  if (SUYA) SUYA.huerto.cerca(m, pon, { W, D, FILAS, y0, aqui });
  else {
    // La cerca, por detrás y a los lados; a la derecha queda la entrada. Al frente, piedras de río.
    const palos = [];
    for (let u = -W / 2; u <= W / 2 + 0.01; u += 0.5) palos.push([u, -D / 2]);
    for (let v = -D / 2 + 0.5; v <= D / 2; v += 0.5) { palos.push([-W / 2, v]); if (Math.abs(v - FILAS.paso) > 0.75) palos.push([W / 2, v]); }
    for (const [i, [u, v]] of palos.entries()) pon(u, v, () => m.bloque(0.17, 0.95, 0.07, i % 2 ? '#fff4de' : '#f3e4c4', { y: 0.42 + (i % 3) * 0.03, ry: Math.abs(u) > W / 2 - 0.01 && v > -D / 2 ? PI / 2 : 0, r: 0.03 }));
    const vara = (a, b, h) => { const [x, z] = aqui(...a), [x2, z2] = aqui(...b), n = 6; m.tubo(Array.from({ length: n + 1 }, (_, i) => { const k = i / n, X = mezcla(x, x2, k), Z = mezcla(z, z2, k); return [X, altura(X, Z) + h, Z]; }), 0.04, MADC, { n: 6, tramos: 8 }); };
    for (const h of [0.28, 0.62]) { vara([-W / 2, -D / 2 - 0.05], [W / 2, -D / 2 - 0.05], h); vara([-W / 2 - 0.05, -D / 2], [-W / 2 - 0.05, D / 2], h); vara([W / 2 + 0.05, -D / 2], [W / 2 + 0.05, FILAS.paso - 0.8], h); vara([W / 2 + 0.05, FILAS.paso + 0.8], [W / 2 + 0.05, D / 2], h); }
    for (let i = 0; i < 15; i++) pon(-W / 2 + 0.2 + i * 0.4, D / 2 + sin(i * 2) * 0.05, () => m.pon(new T.DodecahedronGeometry(0.2, 1), ['#b9b5a6', '#a7a69c', '#cfc8b4'][i % 3], { y: 0.06, sy: 0.7, sx: 1.05 + (i % 3) * 0.1, ry: i }));
  }
  // Los surcos.
  const mata = (que, v, f, n, k = 1) => { for (let i = 0; i < n; i++) pon((i - (n - 1) / 2) * (4.7 / n) + (az() - 0.5) * 0.14 + 0.15, v, () => m.en({ y: 0.2, ry: (az() - 0.5) * 0.7, s: k * (0.94 + az() * 0.12) }, () => MATA[que](m, f, az))); };
  const cuantas = { rabano: 7, brote: 8, pipian: 4 };
  const enPunto = mes === 6 || mes === 10 ? 0 : fase;
  if (frente) mata(frente, FILAS.frente, mes === 5 ? (fase === 2 ? 1 : 0) : enPunto, cuantas[frente] ?? 5);
  if (fondo) mata(fondo, FILAS.fondo, mes === 5 ? (fase === 2 ? 1 : 0) : 0, cuantas[fondo] ?? 5, 0.9);
  // En abril, la tierra descansa bajo la hojarasca.
  if (mes === 4) for (let i = 0; i < 44; i++) pon((az() - 0.5) * 5, (az() - 0.5) * 3.8, () => hoja(m, 0.3, HOJA, 0.016, i % 2 ? '#c99a4e' : '#a8743a', { y: 0.2, ry: az() * 6.28, rx: 1.35, dobla: 0.2, n: 4 }));
  // La ramada del güisquil: cuatro horcones, sus varas y la guía, que trepa conforme pasan los meses.
  const A = 2.35, RX = 1.55, base = max(y0(-W / 2 + 1.7, FILAS.ramada), y0(W / 2 - 0.3, FILAS.ramada)), alto = base + A, C = 1.05;
  for (const u of [C - RX, C + RX]) for (const v of [-0.42, 0.42]) { const y = y0(u, FILAS.ramada + v), [x, z] = aqui(u, FILAS.ramada + v); m.cil(0.06, 0.075, alto - y + 0.1, MAD, { x, y: (alto + y) / 2, z, n: 8 }); }
  const [cx, cz] = aqui(C, FILAS.ramada);
  m.en({ x: cx, y: alto, z: cz, ry: HUERTO.ry }, () => {
    for (const v of [-0.42, 0.42]) m.cil(0.05, 0.05, 2 * RX + 0.5, MADC, { z: v, rz: PI / 2, n: 7 });
    for (let i = 0; i < 7; i++) m.cil(0.035, 0.035, 1.25, MADC, { x: (i / 3 - 1) * RX, y: 0.07, rx: PI / 2, n: 6 });
    if (guia) {
      const verde = mes === 11 ? [['#8f9a42', '#c9c062'], ['#a8a04a', '#d9c76a']] : [VERDE2, VERDE], sube = tope(guia / 0.35), cubre = tope((guia - 0.3) / 0.6);
      for (const s of [-1, 1]) {
        m.tubo(Array.from({ length: 10 }, (_, i) => [s * RX + cos(i * 1.6) * 0.09, -A + (i / 9) * A * sube, 0.42 + sin(i * 1.6) * 0.09]), 0.03, '#6aa044', { n: 5, tramos: 22 });
        for (let i = 0; i < 9 * sube; i++) hoja(m, 0.36, ANCHA, 0.016, verde[i % 2], { x: s * RX + cos(i * 2.4) * 0.12, y: -A + 0.2 + i * 0.25, z: 0.44, ry: i * 2.4, rx: 1.1, dobla: 0.3, n: 5 });
      }
      for (let i = 0; i < 62 * cubre; i++) { const l = i % 2 ? 1 : -1, x = l * RX * (1.12 - (floor(i / 2) / 31) * 1.12); hoja(m, 0.44, ANCHA, 0.018, verde[i % 3 ? 0 : 1], { x: x + (az() - 0.5) * 0.3, y: 0.1 + az() * 0.12, z: (az() - 0.5) * 1.15, ry: az() * 6.28, rx: 1.0 + az() * 0.5, dobla: 0.4, n: 5 }); }
      if (mes >= 9 && mes <= 11) for (let i = 0; i < (mes === 10 ? [5, 11, 3][fase] : mes === 9 ? 4 : 2); i++) { const x = (((i * 7) % 11) / 10 - 0.5) * 2 * RX * 0.94, z = 0.42 - (i % 3) * 0.32, k = mes === 9 ? 0.6 : fase || mes === 11 ? 1.15 : 0.8; m.tubo([[x, 0, z], [x, -0.16 - (i % 2) * 0.12, z]], 0.015, '#6f9a40', { n: 5, tramos: 1 }).en({ x, y: -0.16 - (i % 2) * 0.12 - 0.27 * k, z, s: k }, () => FRUTO.guisquil(m)); }
    }
  });
  pon(-W / 2 + 0.75, FILAS.ramada + 0.05, () => izote(m, mes === 5 || mes === 7 ? 1 : mes === 6 ? (fase === 2 ? 2 : 1) : 0));
  const o = new T.Mesh(m.geometria(), mate());
  o.castShadow = o.receiveShadow = true;
  return o;
}
/** El huerto en el valle: `pon(d)` lo deja como está hoy; dice si cambió. */
export function huerto(alQuitar) {
  const G = new T.Group();
  let van = '';
  return {
    grupo: G,
    /** @param {{ mes: number, fase: number }} [d] */
    pon(d) {
      const k = d ? `${d.mes} ${d.fase}` : '';
      if (k === van) return false;
      van = k;
      for (const o of [...G.children]) { alQuitar?.(o); o.removeFromParent(); o.geometry.dispose(); o.material.dispose(); }
      if (d) G.add(parcela(d));
      return true;
    },
  };
}

// ── La gente ──
const enGrupo = (hace) => { const m = new Modelo(); hace(m); return arma(m); };
/** Un fruto en la patita: las manos miden en centésimas de oso. */
const enPatita = (que, k = 28) => enCapa(enGrupo((m) => m.en({ y: 1.5, z: 1.5, s: k }, () => FRUTO[que](m))));
/** El canasto de asa, colgado de la patita, con lo cortado hasta el borde. */
const canasto = (que, lleno) => () => enCapa(enGrupo((m) => m.en({ y: -1 }, () => {
  m.tubo([[-9.4, -14, 0], [-8, -3, 0], [0, 1, 0], [8, -3, 0], [9.4, -14, 0]], 0.9, '#a26c38', { n: 7, tramos: 18 });
  m.torno([[0, -25], [7.4, -25], [9.6, -19], [10.4, -13.6], [11.2, -13], [10.6, -12], [9.4, -13], [0, -15]], (_x, y) => (floor(y * 0.62) % 2 ? '#d8a25e' : '#bb8443'), { n: 26 });
  const n = que === 'izote' ? 3 : que === 'pipian' ? 5 : 7;
  if (lleno) for (let i = 0; i < n; i++) { const a = i * 2.4, r = i ? 5.4 : 0; m.en({ x: cos(a) * r, y: -11.4 + (i ? 0 : 1.6), z: sin(a) * r, s: que === 'izote' ? 16 : 19, rz: cos(a) * 0.5, rx: -sin(a) * 0.5, ry: a }, () => FRUTO[que](m)); }
})));
const chuzo = () => enCapa(enGrupo((m) => m.cil(1.5, 1.3, 58, ['#8a5a34', '#b07c4a'], { y: -4, n: 9 }).cil(0.2, 1.5, 9, '#5d6a72', { y: -37, n: 9 })));

/** El chuzo, casi derecho y al lado del cuerpo; al hincarlo baja. */
const CLAVA = (k) => ({ en: [31, 43 - 11 * k, 25], dedos: [-0.2, 0.15, 1], palma: [-1, 0, 0.1], polo: [42, 24, -4] });
const QUE = ['chile', 'tomate', 'rabano', '', 'siembra', 'izote', 'ejote', 'pipian', 'chile', 'guisquil', 'tomate', 'rabano'];
/** Los tres momentos del huerto. @param {{ lleva: Function }} con */
export function delHuerto({ lleva }) {
  const en = (u, v, ry, hace, mas) => { const [x, z] = aqui(u, v); return [x, z, ry, hace, { y: suelo(x, z), ...mas }]; };
  const entrada = { sube: aqui(W / 2 + 0.4, FILAS.paso) }; // se entra por el hueco de la cerca, no por encima de los surcos
  const riega = (t) => { const u = ciclo(t, 8), e = entre(u, 1, 2, 5.6, 6.6); return { propio: true, manos: [null, { capas: [[V.vara, 1], [V.agarra, 0.55 * e]] }], baja: 0.55 * e, mece: 0.3 * sin(t * 1.2), gira: 0.12 * sin(t * 0.9) * e, brinca: u > 7.2 && u < 7.8 ? (u - 7.2) / 0.6 : 0 }; };
  const RIEGA = [3.75, D / 2 + 0.35, -1.2, riega]; // en la esquina, a un par de pasos de donde ella llega
  const andaDeLado = (t, cada, sitios) => { const n = floor(t / cada), u = t - n * cada, a = sitios[n % sitios.length], b = sitios[(n + 1) % sitios.length], k = paso(cada - 1.4, cada, u); return { u, x: mezcla(a, b, k), va: k * (1 - k) * 4, hacia: Math.sign(b - a) }; };
  const mueveA = (s, u, v) => { const [x, z] = aqui(u, v); s.obj.position.set(x, suelo(x, z) + 0.05, z); };

  function cosecha(dato) {
    const que = QUE[(Number(dato) || 1) - 1] || 'tomate', alto = que === 'guisquil' || que === 'izote', fila = que === 'guisquil' ? -0.75 : que === 'izote' ? -0.6 : FILAS.paso, C = 7.4;
    const sitios = que === 'izote' ? [-1.35, -1.35] : que === 'guisquil' ? [0.1, 1.2, 0.7] : [-1.5, -0.3, 0.9, 0.2], l = que === 'izote' ? 0 : 1, con = (a, b) => (l ? [a, b] : [b, a]), pieza = lleva('abuela', `corta ${que}`, l, () => enPatita(que, que === 'izote' ? 22 : 28), V.agarra), ajena = lleva('osezna', `mira ${que}`, 1, () => enPatita(que, que === 'izote' ? 26 : 34), V.vaso);
    /** Corta, lo mira, lo echa al canasto y da un paso a la siguiente mata. */
    const corta = (t, s) => {
      const { u, x, va, hacia } = andaDeLado(t, C, sitios), baja = entre(u, 0.3, 1.1, 1.7, 2.5), ve = entre(u, 1.9, 2.7, 3.7, 4.3), echa = entre(u, 3.9, 4.6, 4.9, 5.7), arriba = alto ? baja : 0;
      mueveA(s, x, fila);
      s.obj.rotation.y = HUERTO.ry + (alto ? (que === 'izote' ? -0.7 : 0.75) * baja : 0.1) + 0.6 * hacia * va;
      return { propio: true, anda: 0.5 * va, zanco: x * 1.2, manos: con(V.vara, { capas: [[V.reposa, 1], [alto ? V.brindis : V.agarra, baja], [V.vaso, ve], [V.cruzada, echa]] }), baja: (alto ? -0.1 : 0.62) * baja + 0.35 * echa, cielo: 0.55 * arriba + 0.12 * ve, gira: (l ? 1 : -1) * (0.35 * echa - 0.12 * ve), mece: 0.2 * sin(t * 1.1) };
    };
    const ensena = (t) => { const u = ciclo(t + 3, 10), o = entre(u, 2, 2.9, 6.2, 7.2); return { propio: true, manos: [V.reposa, { capas: [[V.vaso, 1], [V.brindis, o]] }], cielo: 0.4 * o, baja: 0.25 * (1 - o), mece: 0.4 * sin(t * 1.8), brinca: u > 3.2 && u < 4.4 ? ((u - 3.2) % 0.6) / 0.6 : 0 }; };
    return {
      estan: { abuela: en(sitios[0], fila, 0.1, corta, entrada), osezna: en(-2.05, D / 2 + 1.15, 0.35, ensena), osezno: en(...RIEGA) },
      lleva: () => [pieza, ajena, lleva('abuela', `canasto ${que}`, 1 - l, canasto(que, true), V.vara), lleva('osezno', 'regadera', 1, EN_MANO_ANO.regadera, V.vara)],
      mueve(t) { const u = ciclo(t, C); pieza.children[0].scale.setScalar(max(0.001, paso(1.1, 1.5, u) * (1 - paso(4.5, 4.9, u)))); },
    };
  }

  /** Mayo: la abuela abre el hoyo con el chuzo, la osezna echa la semilla y el osezno riega. */
  function siembra() {
    const hinca = (t, s) => { const { u, x, va, hacia } = andaDeLado(t, 5.4, [-1.6, -0.75, 0.1, 0.95, 0.1, -0.75]), k = entre(u, 0.6, 1.2, 1.4, 2) + entre(u, 2.2, 2.8, 3, 3.6); mueveA(s, x, FILAS.paso); s.obj.rotation.y = HUERTO.ry + 0.12 + 0.6 * hacia * va; return { propio: true, anda: 0.5 * va, zanco: x * 1.2, manos: [V.reposa, CLAVA(k)], baja: 0.4 + 0.3 * k, mece: 0.25 * sin(t * 1.1) }; };
    const echa = (t) => { const u = ciclo(t + 2, 5.4), k = entre(u, 1.4, 2.1, 3.2, 4); return { propio: true, manos: [V.cuna, { capas: [[V.junta, 1], [V.pizca, k]] }], baja: 0.35 + 0.4 * k, mece: 0.35 * sin(t * 1.5), gira: 0.15 * sin(t * 0.8) }; };
    return {
      estan: { abuela: en(-1.6, FILAS.paso, 0.12, hinca), osezna: en(-1.6, D / 2 + 1.3, 0.75, echa), osezno: en(...RIEGA) },
      lleva: () => [lleva('abuela', 'chuzo', 1, chuzo, CLAVA(0)), lleva('osezno', 'regadera', 1, EN_MANO_ANO.regadera, V.vara)],
    };
  }

  /** Por la plaza, uno por uno: se para al lado de cada vecino, le da lo suyo de patita a patita y conversan un rato. */
  const FILA = [['panadera', -39.8], ['cartero', -35.2], ['maestra', -30.6], ['globero', -26]], Z = 100.9, C = 10.7, VUELTA = C * FILA.length + 11, // a paso de abuela
    LLEGA = 4.5, A_SU_LADO = 2.4;
  function reparte(dato) {
    const que = QUE[(Number(dato) || 1) - 1] || 'tomate', k = que === 'izote' ? 22 : 28, da = lleva('abuela', `da ${que}`, 0, () => enPatita(que, k), V.recibe), tienen = FILA.map(([q]) => lleva(q, `tiene ${que}`, 1, () => enPatita(que, k), V.recibe)), CAMBIA = 3.9;
    const donde = (i) => FILA[i][1] + A_SU_LADO;
    // Rodea al vecino por delante, mirando hacia donde pisa, y de regreso pasa frente a toda la fila. Empieza a la derecha de la fuente: los oseznos le dan vueltas.
    const ENTRA = [-38.2, 104.3], Z0 = Z + 0.35, tramo = (i) => { if (!i) return paseo([ENTRA, [donde(0), Z0]], 1.7); const x = donde(i - 1); return paseo([[x, Z0], [x + 0.2, Z0 + 2], [x + 2, Z0 + 2.6], [x + 3.6, Z0 + 1.5], [donde(i), Z0]], 2.05); };
    const TRAMOS = FILA.map((_, i) => tramo(i)), FIN = donde(FILA.length - 1), REGRESO = paseo([[FIN, Z0], [FIN - 0.4, Z0 + 2], [FIN - 2.4, Z0 + 2.9], [ENTRA[0] + 2, ENTRA[1]], ENTRA], 2);
    const pasea = (t, s) => {
      const u = ciclo(t, VUELTA), i = min(FILA.length - 1, floor(u / C)), w = u - i * C, v = w - LLEGA + 2.3, vuelve = u > C * FILA.length ? u - C * FILA.length : 0;
      const va = vuelve ? REGRESO : TRAMOS[i], en = vuelve ? vuelve - 0.3 : i || t > C ? w - max(0, LLEGA - va.dura) : 99, [x, z, rumbo, andado, anda] = va.en(en), k = paso(0, 0.8, en) * (1 - paso(va.dura - 0.8, va.dura + 0.5, en));
      s.obj.position.set(x, PISO, z);
      s.obj.rotation.y = gira(-0.5, rumbo, k); // al llegar se vuelve hacia el vecino
      const o = vuelve ? 0 : entre(v, 2.7, 3.5, 4.4, 5.2), charla = vuelve ? 0 : entre(v, 5, 5.6, 7.6, 8.2);
      return { propio: true, anda, zanco: andado * 0.72, manos: [{ capas: [[V.reposa, 1], [V.recibe, o]] }, V.vara], gira: -0.35 * (o + 0.7 * charla), baja: 0.2 * o + 0.18 * charla * max(0, sin(t * 4)), mece: 0.3 * sin(t * 1.2) };
    };
    const recibe = (i) => (t) => {
      const u = ciclo(t, VUELTA), w = u - i * C - LLEGA + 2.3, o = entre(w, 2.9, 3.6, 4.3, 5.1), mira = entre(w, 5, 5.7, 7, 7.8), tiene = paso(4, 4.6, w) * (1 - paso(VUELTA - 1.6, VUELTA - 0.8, u)), ya = w > CAMBIA ? 1 : 0;
      return { propio: true, manos: [{ capas: [[V.reposa, 1], [V.junta, 0.5 * tiene * (1 - mira)]] }, { capas: [[V.reposa, 1], [V.caja, tiene], [V.recibe, o], [V.vaso, 0.7 * mira]] }], gira: 0.4 * entre(w, 0.6, 1.6, 7.8, 8.6), baja: 0.3 * o + 0.25 * entre(w, 4.4, 4.7, 4.9, 5.3), cielo: 0.25 * mira, mece: (0.2 + 0.2 * ya) * sin(t * 1.3 + i), brinca: ya && w > 5.8 && w < 6.4 && i % 2 === 0 ? (w - 5.8) / 0.6 : 0 };
    };
    return {
      estan: { abuela: [donde(0), Z + 0.35, -0.5, pasea], ...Object.fromEntries(FILA.map(([q, x], i) => [q, [x, Z, 0.32, recibe(i)]])) },
      lleva: () => [da, ...tienen, lleva('abuela', `canasto ${que}`, 1, canasto(que, true), V.vara)],
      mueve(t) {
        const u = ciclo(t, VUELTA), i = floor(u / C), w = u - i * C - LLEGA + 2.3;
        da.children[0].scale.setScalar(max(0.001, i < FILA.length ? paso(2.4, 2.9, w) * (w < CAMBIA ? 1 : 0) : 0));
        tienen.forEach((o, j) => { const w2 = u - j * C - LLEGA + 2.3; o.children[0].scale.setScalar(max(0.001, (w2 >= CAMBIA ? 1 : 0) * (1 - paso(VUELTA - 1.6, VUELTA - 0.8, u)))); });
      },
    };
  }
  return { cosecha, siembra, reparte };
}
