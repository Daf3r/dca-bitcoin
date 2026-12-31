// Las calles de «El pueblo» (campamento 494): el mercado, la escuela y la casa, con lo que se les pone encima (la cosecha del trencito, el pino,
// las guirnaldas, los jardines). Solo para fotos (`pueblo.mjs` y `postales.mjs`); no entra en la app. La plaza es la del valle (pueblo.js).
import * as T from 'three';
import { tejado } from './aldea.js';
import { brillo, halos, prisma, ventana } from './camino.js';
import { arma, enCapa, mesa, vapor } from './enseres.js';
import { fuego, tambor } from './enseres-ano.js';
import { mate } from './materiales.js';
import { arbol as arbolDeNavidad, estrella, regalo } from './navidad.js';
import { follaje, hojasMate, maceta, mata, puerta } from './pueblo.js';
import { altura } from './terreno.js';
import { tela } from './tinta.js';
import { mezcla, mezclaColor, Modelo, semilla } from './util.js';

const PI = Math.PI, { cos, sin } = Math;
const MAD = '#a8683a', MADO = '#6b3d22', MADC = '#d39a5b', CREMA = '#fff4de', TEAL = '#1d7f80', ROJO = '#dd4a34', ORO = '#ffce5a', HIERRO = '#22323f', BARRO = '#c9673a';
const TEJAS = { barro: ['#d4573a', '#c84a32', '#dd6a48', '#b9422e', '#e07b56'].map((c) => tela('calles', c)), cafe: ['#8a4a3c', '#7a3d33', '#9a594a', '#6d352c', '#a4685a'], pino: ['#1c8074', '#14695f', '#2b9385', '#0f5a53', '#3ba394'] };
// Los mismos tres, en pizarra: solo cuentan donde el techo es de lajas (pizarra.js). El de siempre es azul.
const LAJAS = { cafe: ['#8a5a3c', '#9a6847', '#774b31', '#a87552', '#855539'], pino: ['#2f6e48', '#3a7c55', '#265e3c', '#478c64', '#32744e'] }, LOMOS = { cafe: '#4f3020', pino: '#17442a' };
const ORILLAS = { barro: tela('calles', '#a83c2a'), cafe: '#5a2b24', pino: '#0d4d47' }, PAREDES = { mango: '#f8bd5c', jade: '#51c9a3', coral: '#ff8c76', lago: '#72bef4' };

/** Lo que un mapa pone distinto alrededor de estas calles: de qué es el solar, y con qué se siembra (tortuga/calles.js). */
export const SUYO = { solar: ['#7fb04e', 'zacate'], arbol: null, pradera: null };

// ── Letras de madera: trazos en una rejilla de 4 × 6 ──
const LETRA = {
  A: [[[0, 0], [2, 6], [4, 0]], [[0.8, 2.2], [3.2, 2.2]]], C: [[[4, 5], [2.9, 6], [1.2, 6], [0, 4.7], [0, 1.3], [1.2, 0], [2.9, 0], [4, 1]]], D: [[[0, 0], [0, 6], [2, 6], [4, 4.4], [4, 1.6], [2, 0], [0, 0]]],
  E: [[[3.6, 6], [0, 6], [0, 0], [3.6, 0]], [[0, 3.1], [3, 3.1]]], F: [[[3.6, 6], [0, 6], [0, 0]], [[0, 3.1], [3, 3.1]]], I: [[[0, 0], [0, 6]]], L: [[[0, 6], [0, 0], [3.4, 0]]], N: [[[0, 0], [0, 6], [4, 0], [4, 6]]],
  P: [[[0, 0], [0, 6], [2.6, 6], [4, 5.1], [4, 3.7], [2.6, 2.8], [0, 2.8]]], S: [[[3.8, 5.1], [2.8, 6], [1.2, 6], [0.1, 5.1], [0.2, 3.9], [3.7, 2.3], [3.9, 1], [2.8, 0], [1.1, 0], [0, 0.9]]], T: [[[0, 6], [4, 6]], [[2, 6], [2, 0]]],
  U: [[[0, 6], [0, 1.4], [1.1, 0], [2.9, 0], [4, 1.4], [4, 6]]], É: [[[3.6, 6], [0, 6], [0, 0], [3.6, 0]], [[0, 3.1], [3, 3.1]], [[1.5, 7.2], [2.7, 8.1]]],
};
/** Un rótulo en relieve, centrado en el origen. `h`, el alto de la letra. */
function rotulo(m, texto, h, color = '#ffe9b8') {
  const k = h / 6, anchos = [...texto].map((c) => (c === 'I' ? 0 : 4)), aire = 2, W = anchos.reduce((s, a) => s + a + aire, -aire) * k;
  let x = -W / 2;
  [...texto].forEach((c, i) => {
    for (const t of LETRA[c]) for (let j = 1; j < t.length; j++) {
      const [a, b] = [t[j - 1], t[j]], dx = b[0] - a[0], dy = b[1] - a[1];
      m.bloque(Math.hypot(dx, dy) * k + 1.25 * k, 1.25 * k, 0.12, color, { x: x + ((a[0] + b[0]) / 2) * k, y: ((a[1] + b[1]) / 2 - 3) * k, z: 0, rz: Math.atan2(dy, dx), r: 0.05 });
    }
    x += (anchos[i] + aire) * k;
  });
}
/** La tabla del rótulo, con su marco. */
function tabla(m, x, y, z, w, h, fondo, marco, texto) {
  m.en({ x, y, z }, () => {
    m.bloque(w, h, 0.2, marco, { r: 0.08 }).bloque(w - 0.24, h - 0.24, 0.1, fondo, { z: 0.09, r: 0.05 });
    m.en({ z: 0.19 }, () => rotulo(m, texto, h * 0.46));
  });
}

// ── Piezas de la calle ──
let adoquin;
/** El suelo: una tira de adoquines con su bordillo y el pasto que la rodea. */
function empedrado(G, m, W, D, { tierra = false } = {}) {
  if (!adoquin) {
    const c = document.createElement('canvas'), az = semilla(8), filas = 12, alto = 512 / filas, w = 512 / 7;
    c.width = c.height = 512;
    const k = c.getContext('2d');
    k.fillStyle = '#c79560';
    k.fillRect(0, 0, 512, 512);
    for (let f = 0; f < filas; f++) for (let i = 0; i < 8; i++) {
      const x = i * w - (f % 2 ? w / 2 : 0), tono = i === 7 ? k.fillStyle : ['#e4b57f', '#dcab74', '#e9bf8b', '#d8a56c', '#e6ba84', '#cf9d68'][Math.floor(az() * 6)];
      for (const q of i ? [x] : [x, x + 512]) {
        k.fillStyle = tono; k.beginPath(); k.roundRect(q + 2.5, f * alto + 2.5, w - 5, alto - 5, 9); k.fill();
        k.fillStyle = 'rgba(255,240,210,.22)'; k.beginPath(); k.roundRect(q + 5, f * alto + 5, w - 12, 5, 3); k.fill(); k.fillStyle = tono;
      }
    }
    adoquin = new T.CanvasTexture(c);
    adoquin.wrapS = adoquin.wrapT = T.RepeatWrapping;
    adoquin.colorSpace = T.SRGBColorSpace;
    adoquin.anisotropy = 8;
  }
  const g = new T.PlaneGeometry(W, D, 1, 1).rotateX(-PI / 2), u = g.attributes.uv;
  for (let i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) * W) / 6.4, (u.getY(i) * D) / 5.6);
  const s = new T.Mesh(g, tierra ? mate({ vertexColors: false, color: '#d8b37c' }) : mate({ vertexColors: false, map: adoquin }));
  s.receiveShadow = true;
  s.position.y = 0.02;
  G.add(s);
  const az = semilla(12), n = Math.round(W / 0.95);
  for (let i = 0; i < n; i++) m.bloque(W / n - 0.02, 0.5, 0.5, az() < 0.5 ? '#cdbb98' : '#b9a684', { x: -W / 2 + ((i + 0.5) * W) / n, y: -0.12 + az() * 0.05, z: D / 2, r: 0.1 });
}
/** El pasto de delante: mechones y flores sueltas, para que la calle salga de la pradera. */
function pradera(m, W, z, semi) {
  if (SUYO.pradera) return SUYO.pradera(m, W, z, semi);
  const az = semilla(semi);
  for (let i = 0; i < 34; i++) {
    const x = -W / 2 + ((i + az()) * W) / 34, zz = z + 0.45 + az() * 1.1, alto = 0.45 + az() * 0.45;
    if (i % 6 === 2) mata(m, x, -0.3, zz, 0.5 + az() * 0.25, az, ['#ffd05e', '#fff4de', '#ff9f8a'], 5);
    for (let j = 0; j < 6; j++) { const b = az() * 2 * PI, t = 0.16 + az() * 0.2; m.tubo([[x + cos(b) * 0.1, -0.4, zz + sin(b) * 0.1], [x + cos(b) * t * 0.6, -0.4 + alto * 0.7, zz + sin(b) * t * 0.6], [x + cos(b) * t * 1.5, -0.4 + alto, zz + sin(b) * t * 1.5]], (q) => 0.055 * (1 - q) + 0.008, j % 2 ? '#5f9e3f' : '#7cb84c', { n: 4, tramos: 4, tapas: false }); }
  }
}
/** Un farol de pie, como los de la plaza. */
function farol(m, v, hal, x, z) {
  m.torno([[0.34, 0], [0.34, 0.16], [0.2, 0.3], [0.15, 0.7], [0.085, 0.85], [0.075, 4.35], [0.16, 4.45], [0.16, 4.55], [0, 4.55]], HIERRO, { x, z, n: 12 }).cil(0.05, 0.05, 0.85, HIERRO, { x, y: 4.05, z, rz: PI / 2, n: 6 });
  m.cil(0.2, 0.32, 0.08, HIERRO, { x, y: 4.58, z, n: 6 }).cil(0.46, 0.1, 0.36, HIERRO, { x, y: 5.5, z, n: 6 }).esfera(0.09, ORO, { x, y: 5.75, z, n: 8 });
  for (let i = 0; i < 6; i++) m.tubo([[x + cos(i * 1.047) * 0.2, 4.62, z + sin(i * 1.047) * 0.2], [x + cos(i * 1.047) * 0.35, 5.34, z + sin(i * 1.047) * 0.35]], 0.025, HIERRO, { n: 4, tramos: 1, tapas: false });
  v.cil(0.17, 0.31, 0.68, '#fff3d0', { x, y: 4.98, z, n: 6 });
  hal.push([x, 4.98, z, 3]);
}
/** Una guirnalda de luces de colores entre dos puntos. */
const BOMBILLA = ['#ff6b5e', '#ffd45e', '#6fd0ff', '#8be08a', '#ff9a3a'];
function guirnalda(m, v, a, b, cae, n, color = 0) {
  const en = (t) => [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - cae * 4 * t * (1 - t), mezcla(a[2], b[2], t)];
  m.tubo(Array.from({ length: 11 }, (_, i) => en(i / 10)), 0.024, '#2b3a44', { n: 5, tramos: 22, tapas: false });
  for (let i = 0; i < n; i++) { const [x, y, z] = en((i + 0.5) / n); m.cil(0.055, 0.055, 0.09, '#2b3a44', { x, y: y - 0.05, z, n: 7 }); v.esfera(0.125, BOMBILLA[(i + color) % 5], { x, y: y - 0.2, z, sy: 1.2, n: 12 }); }
}
/** Un ramal de pino con sus luces, de punta a punta: los aleros y las puertas de diciembre. */
function ramal(m, v, a, b, cae, n, az) {
  const en = (t) => [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - cae * 4 * t * (1 - t), mezcla(a[2], b[2], t)];
  m.tubo(Array.from({ length: 13 }, (_, i) => en(i / 12)), 0.12, '#2c6b41', { n: 6, tramos: 30 });
  const k = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.13);
  for (let i = 0; i <= k; i++) { const [x, y, z] = en(i / k); for (let j = 0; j < 3; j++) { const q = az() * 2 * PI; m.cil(0.05, 0.004, 0.34, j % 2 ? '#3b8a50' : '#2f7646', { x: x + cos(q) * 0.13, y: y + sin(q) * 0.13, z: z + 0.05, rz: q - PI / 2 + (az() - 0.5), rx: (az() - 0.5) * 0.8, n: 5 }); } }
  for (let i = 0; i < n; i++) { const [x, y, z] = en((i + 0.5) / n); v.esfera(0.1, BOMBILLA[i % 5], { x, y: y - 0.07, z: z + 0.17, n: 10 }); }
}
/** La corona de la puerta. */
function corona(m, x, y, z, r) {
  const az = semilla(4);
  for (let i = 0; i < 46; i++) { const a = (i / 46) * 2 * PI; m.cil(0.055, 0.005, 0.32, i % 2 ? '#3b8a50' : '#2c6b41', { x: x + cos(a) * r, y: y + sin(a) * r, z: z + 0.06, rz: a + (az() - 0.5) * 1.4, rx: (az() - 0.5) * 0.7, n: 5 }); }
  for (let i = 0; i < 8; i++) m.esfera(0.06, i % 2 ? ORO : '#d9382f', { x: x + cos(i * 0.785) * r, y: y + sin(i * 0.785) * r, z: z + 0.16, n: 8 });
  for (const s of [-1, 1]) m.tubo([[x, y - r, z + 0.18], [x + s * 0.2, y - r + 0.14, z + 0.2], [x + s * 0.26, y - r - 0.06, z + 0.2], [x, y - r, z + 0.18]], 0.045, '#d9382f', { n: 6, tramos: 14 }).tubo([[x, y - r, z + 0.18], [x + s * 0.12, y - r - 0.3, z + 0.2]], 0.045, '#d9382f', { n: 6, tramos: 3 });
  m.esfera(0.075, '#b8281f', { x, y: y - r, z: z + 0.22, n: 9 });
}
/** Una fachada de cal con su zócalo, sus hastiales y las puntas de las vigas. */
function cuerpo(m, w, h, d, alto, color, zoc) {
  const lado = mezclaColor(color, '#6b4a6e', 0.16);
  m.pon(new T.BoxGeometry(w, h, d), (x) => (Math.abs(x) > w / 2 - 0.02 ? lado : color), { y: h / 2 }).caja(w + 0.09, 0.8, d + 0.09, zoc, { y: 0.4 });
  for (const s of [-1, 1]) m.pon(prisma(d, alto, 0.02), lado, { x: (s * (w - 0.02)) / 2, y: h - 0.001, ry: PI / 2 });
  for (let i = 0; i < 8; i++) m.caja(0.16, 0.17, 0.26, MADO, { x: -w / 2 + 0.4 + (i * (w - 0.8)) / 7, y: h - 0.52, z: d / 2 + 0.1 });
}
/** Ventana grande con su alféizar florido. */
function balcon(m, v, x, y, z, w, h, marco, az, flores = true) {
  ventana(m, v, x, y, z, w, h, marco);
  if (!flores) return;
  m.bloque(w + 0.5, 0.36, 0.46, '#a8512f', { x, y: y - h / 2 - 0.28, z: z + 0.28, r: 0.06 });
  mata(m, x, y - h / 2 - 0.18, z + 0.3, 0.74, az, undefined, 7);
}
/** Toldo de franjas con ondas; cuelga desde (y, z) hacia delante. */
function toldo(m, x, y, z, w, sal, colores) {
  const n = Math.round(w / 0.5) | 1, pw = w / n, a = 0.42;
  for (let i = 0; i < n; i++) {
    const cx = x - w / 2 + (i + 0.5) * pw, c = colores[i % 2];
    m.caja(pw, 0.07, sal, c, { x: cx, y: y - (sal / 2) * sin(a), z: z + (sal / 2) * cos(a), rx: a });
    m.cil(pw / 2, pw / 2, 0.07, c, { x: cx, y: y - sal * sin(a) - 0.02, z: z + sal * cos(a), rx: PI / 2, n: 14 });
  }
  for (const s of [-1, 1]) m.tubo([[x + s * (w / 2 - 0.1), y - 1.15, z + 0.05], [x + s * (w / 2 - 0.1), y - sal * sin(a) + 0.02, z + sal * cos(a) - 0.12]], 0.035, HIERRO, { n: 5, tramos: 1 });
}
/** Un árbol redondo. */
function arbol(m, h, x, z, k, tonos = ['#3d7f3f', '#7fb552']) {
  if (SUYO.arbol) return SUYO.arbol(m, x, z, k);
  m.tubo([[x, -0.2, z], [x + 0.1 * k, 1.7 * k, z], [x - 0.06 * k, 3.4 * k, z]], (t) => (0.42 - 0.16 * t) * k, '#8f7760', { n: 9, tramos: 8 });
  for (const s of [-1, 1]) m.tubo([[x, 2.3 * k, z], [x + s * 0.8 * k, 3.3 * k, z + 0.2], [x + s * 1.3 * k, 4.1 * k, z + 0.2]], (t) => (0.22 - 0.12 * t) * k, '#8f7760', { n: 7, tramos: 6 });
  [[0, 5.0, 0, 1.75], [-1.5, 4.4, 0.2, 1.25], [1.5, 4.5, 0.1, 1.3], [-0.7, 5.9, -0.2, 1.2], [0.8, 5.9, 0.1, 1.15], [0.1, 4.2, 1.0, 1.1]].forEach(([a, b, c, r], i) => follaje(h, x + a * k, b * k, z + c * k, r * k, tonos, i));
}
const junta = (G, m, v, h, hal, halo = 0.42) => {
  G.add(arma(m, v));
  if (h.partes.length) { const g = new T.Mesh(h.geometria(), hojasMate()); g.castShadow = g.receiveShadow = true; G.add(g); }
  if (hal.length) G.add(halos(hal, '#ffbe62', halo));
  return G;
};

// ── El mercado ──
/** Una caja de fruta inclinada, llena. */
function fruta(m, x, y, z, w, colores, az) {
  m.en({ x, y, z, rx: 0.42 }, () => {
    m.bloque(w, 0.1, 1.0, MADC, { r: 0.03 });
    for (const s of [-1, 1]) m.bloque(w, 0.3, 0.08, MAD, { y: 0.13, z: s * 0.48, r: 0.03 }).bloque(0.08, 0.3, 1.0, MAD, { x: (s * (w - 0.06)) / 2, y: 0.13, r: 0.03 });
    const n = Math.floor((w - 0.16) / 0.3);
    for (let f = 0; f < 3; f++) for (let i = 0; i < n; i++) m.esfera(0.17, colores[(i + f) % colores.length], { x: -w / 2 + 0.24 + (i + (f % 2) * 0.25) * ((w - 0.36) / n), y: 0.24 + az() * 0.05, z: -0.3 + f * 0.3, sy: 0.94, n: 11 });
    for (let i = 0; i < 4; i++) m.esfera(0.17, colores[i % colores.length], { x: -w / 2 + 0.42 + i * ((w - 0.7) / 4), y: 0.48, z: -0.12 + (i % 2) * 0.2, sy: 0.94, n: 11 });
  });
}
export function mercado() {
  const m = new Modelo(), v = new Modelo(), h = new Modelo(), hal = [], G = new T.Group(), az = semilla(41);
  empedrado(G, m, 40, 13.4);
  G.children[0].position.z = 0.6;
  pradera(m, 34, 6.7, 5);
  // Tres tiendas pegadas, cada una de su color, con su rótulo, su toldo y su mostrador.
  const Z = -3.6, D = 4.4, F = Z + D / 2;
  [[-6.7, '#ef8f63', '#a5492f', ROJO, 'PUPUSAS', 2], [0, '#6bc2ab', '#1d7f80', TEAL, 'CAFÉ', 3], [6.7, '#ffcf7d', '#c97434', '#e58a2c', 'TIENDA', 5]].forEach(([x, color, zoc, tol, texto, semi], i) => {
    m.en({ x, z: Z }, () => {
      cuerpo(m, 6.3, 5.2, D, 2.5, color, zoc);
      m.en({ y: 5.18 }, () => tejado(m, 6.3, D, 2.5, { a: 0.5, semi, orilla: '#a83c2a' }));
    });
    const antes = v.m;
    v.en({}, () => {
      if (i === 1) { puerta(m, x + 1.5, F, 1.5, 2.9, '#8a5230', { enArco: true }); balcon(m, v, x - 1.35, 2.35, F + 0.02, 1.7, 1.5, CREMA, az); }
      else for (const s of [-1, 1]) balcon(m, v, x + s * 1.6, 2.6, F + 0.02, 1.35, 1.35, CREMA, az, false);
    });
    v.m = antes;
    toldo(m, x, 4.35, F, 5.7, 1.7, [tol, CREMA]);
    tabla(m, x, 5.18, F + 0.75, 5.0, 1.12, i === 1 ? '#14585b' : i ? '#8f4a1e' : '#8c2a1e', i ? MADC : '#e0a350', texto);
    for (const s of [-1, 1]) m.bloque(0.12, 0.12, 0.75, HIERRO, { x: x + s * 2.1, y: 5.18, z: F + 0.36, r: 0.03 });
    hal.push([x, 3.2, F + 0.9, 2.6]);
  });
  // La cocina de barro de las pupusas: el comal arriba y la lumbre en su boca.
  m.en({ x: -6.7, z: 1.15 }, () => {
    m.bloque(4.5, 1.42, 1.7, '#c9673a', { y: 0.71, r: 0.12 }).bloque(4.8, 0.2, 1.95, '#8c4229', { y: 1.5, r: 0.07 });
    for (let f = 0; f < 3; f++) for (let i = 0; i < 9; i++) if (Math.abs(-2 + i * 0.5 + (f % 2) * 0.25) > 0.9 || f > 1) m.bloque(0.43, 0.32, 0.06, az() < 0.5 ? '#d97a49' : '#b85a33', { x: -2.05 + i * 0.5 + (f % 2) * 0.12, y: 0.3 + f * 0.4, z: 0.85, r: 0.03 });
    m.torno([[0, 0], [0.82, 0], [0.82, 0.05], [0, 0.05]], '#2c1c1a', { x: 0, y: 0.52, z: 0.87, rx: PI / 2, n: 26 }).caja(1.64, 0.52, 0.05, '#2c1c1a', { y: 0.27, z: 0.88 });
    m.tubo(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * PI; return [cos(a) * 0.92, 0.52 + sin(a) * 0.86, 0.9]; }), 0.13, '#8c4229', { n: 8, tramos: 26 });
    // El comal con sus pupusas; una falta: la voltea la cocinera.
    m.torno([[0, 0], [1.35, 0], [1.6, 0.13], [1.56, 0.18], [1.3, 0.09], [0, 0.08]], '#4a3430', { x: -0.75, y: 1.6, n: 34, sz: 0.56 });
    for (const [a, b] of [[-1.55, 0.05], [-0.95, 0.3], [-0.85, -0.3], [-0.2, 0.1]]) m.torno([[0, 0], [0.33, 0], [0.35, 0.05], [0.3, 0.1], [0, 0.11]], ['#e9bd74', '#f6dba0'], { x: a, y: 1.68, z: b, n: 20 }).esfera(0.12, '#b06a34', { x: a - 0.06, y: 1.78, z: b, sy: 0.12, n: 10 });
    m.torno([[0, 0], [0.4, 0], [0.58, 0.3], [0.55, 0.32], [0.36, 0.12]], '#3f8fc0', { x: 1.25, y: 1.6, z: 0.1, n: 22 }).esfera(0.44, '#fff0cf', { x: 1.25, y: 1.82, z: 0.1, sy: 0.6, n: 14 });
    m.cil(0.26, 0.26, 0.56, '#dff0ea', { x: 2.0, y: 1.88, z: -0.2, n: 16 }).cil(0.29, 0.29, 0.1, ROJO, { x: 2.0, y: 2.2, z: -0.2, n: 16 });
  });
  G.add(fuego(-6.7, 0.04, 2.2, 0.66));
  hal.push([-6.7, 0.75, 2.5, 1.5]);
  // El café: la mesita con su taza y su banco.
  m.en({ x: -1.75, z: 1.7 }, () => {
    m.torno([[0, 0], [0.62, 0], [0.62, 0.08], [0.14, 0.2], [0.11, 1.3], [0.3, 1.42], [1.05, 1.44], [1.05, 1.56], [0, 1.56]], MAD, { n: 30 }).torno([[0.98, 1.56], [1.07, 1.57], [1.07, 1.62], [0, 1.6]], CREMA, { n: 30 });
    m.torno([[0, 0], [0.42, 0], [0.5, 0.06], [0.46, 0.07], [0, 0.05]], '#ffffff', { y: 1.62, n: 24 }).torno([[0, 0], [0.2, 0], [0.31, 0.2], [0.33, 0.46], [0.29, 0.46], [0.25, 0.2], [0, 0.1]], '#fff6e2', { y: 1.66, n: 24 }).cil(0.28, 0.28, 0.03, '#5a3018', { y: 2.06, n: 20 });
    m.pon(new T.TorusGeometry(0.15, 0.045, 7, 16), '#fff6e2', { x: -0.38, y: 1.9 });
  });
  m.en({ x: 2.7, z: 0.6 }, () => maceta(m, 0, 0, 0, 1.35, az));
  // La tienda: dos gradas de cajas.
  m.en({ x: 6.7, z: 1.2 }, () => {
    m.bloque(5.0, 1.1, 1.5, '#b9703c', { y: 0.55, z: -0.1, r: 0.06 });
    for (let i = 0; i < 10; i++) m.bloque(0.05, 1.0, 0.04, '#8a4e24', { x: -2.25 + i * 0.5, y: 0.55, z: 0.67, r: 0.01 });
    [[-1.65, ['#e8573c', '#d8402c']], [0, ['#ffb53d', '#ffa02e', '#f7c65a']], [1.65, ['#7fb552', '#a4cf62']]].forEach(([x, c]) => fruta(m, x, 1.36, 0.12, 1.55, c, az));
    // Un racimo de guineos y una piña, en la orilla.
    m.esfera(0.3, '#e0a030', { x: 2.7, y: 0.36, z: 1.0, sy: 1.4, n: 14 });
    for (let i = 0; i < 9; i++) m.cil(0.07, 0.01, 0.6, '#3f8a4c', { x: 2.7 + cos(i * 0.7) * 0.12, y: 0.98, z: 1.0 + sin(i * 0.7) * 0.12, rz: -cos(i * 0.7) * 0.5, rx: sin(i * 0.7) * 0.5, n: 5 });
    for (const [x, c, d] of [[-2.9, '#c98a4a', ['#f2dfae', '#e6c98a']], [3.35, '#b5763c', ['#c8322a', '#e04a3a']]]) { m.torno([[0, 0], [0.5, 0], [0.66, 0.6], [0.6, 0.66], [0, 0.5]], c, { x, z: 0.9, n: 22 }); for (let i = 0; i < 26; i++) { const r = Math.sqrt(i / 26) * 0.52; m.esfera(0.12, d[i % 2], { x: x + cos(i * 2.4) * r, y: 0.74 - r * 0.25, z: 0.9 + sin(i * 2.4) * r, n: 8 }); } }
  });
  farol(m, v, hal, 10.6, 2.4);
  farol(m, v, hal, -10.7, 2.4);
  arbol(m, h, -12.6, -4.4, 1.25);
  arbol(m, h, 12.8, -4.8, 1.3, ['#c9702a', '#f2ae45']);
  return junta(G, m, v, h, hal);
}
/** El humito del comal y de la taza. */
export const vaporcito = () => { const G = new T.Group(); G.add(vapor(-7.6, 1.9, 1.2, 8), vapor(-1.75, 2.2, 1.7, 6)); return G; };
/** El horno de barro del pan, encendido, con las hogazas de la mañana. */
export function horno() {
  const m = new Modelo(), G = new T.Group(), D = Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * (PI / 2); return [1.3 * cos(a), 1.0 + 1.3 * sin(a)]; });
  m.bloque(3.0, 1.0, 2.2, '#b9a684', { y: 0.5, r: 0.12 }).bloque(3.2, 0.16, 2.4, '#d9c69f', { y: 1.02, r: 0.05 }).torno([[0, 1.0], ...D], ['#a9512f', '#d9794a'], { n: 34 });
  m.torno([[0, 0], [0.56, 0], [0.56, 0.05], [0, 0.05]], '#2b1a18', { y: 1.5, z: 1.17, rx: PI / 2 - 0.12, n: 24 }).tubo(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * PI; return [cos(a) * 0.62, 1.42 + sin(a) * 0.62, 1.24 - sin(a) * 0.12]; }), 0.12, '#8c4229', { n: 8, tramos: 26 });
  m.cil(0.24, 0.2, 0.7, '#8c4229', { y: 2.5, z: -0.4, n: 14 });
  for (const [x, z] of [[-1.15, 0.95], [1.15, 0.95], [1.05, 0.55]]) m.pon(new T.SphereGeometry(0.34, 16, 10), ['#c9762f', '#f0b868'], { x, y: 1.2, z, sy: 0.6, sx: 1.25 });
  G.add(arma(m), fuego(0, 1.12, 1.42, 0.4), halos([[0, 1.6, 1.7, 1.2]], '#ff9a3a', 0.5));
  return G;
}
/** La bicicleta del pan, con su canasto lleno. */
export function bicipan() {
  const m = new Modelo(), R = '#e0452f', t = (a, b, r = 0.06, c = R) => m.tubo([a, b], r, c, { n: 7, tramos: 1 });
  m.en({ s: 1.45 }, () => {
    for (const s of [-1, 1]) {
      m.pon(new T.TorusGeometry(0.5, 0.055, 8, 32), '#33404c', { x: s * 0.86, y: 0.55 }).cil(0.06, 0.06, 0.14, '#c9d2d6', { x: s * 0.86, y: 0.55, rx: PI / 2, n: 10 });
      for (let i = 0; i < 7; i++) m.caja(0.014, 0.94, 0.014, '#dfe6e8', { x: s * 0.86, y: 0.55, rz: (i * PI) / 7 });
    }
    t([-0.86, 0.55, 0], [-0.12, 0.5, 0]); t([-0.86, 0.55, 0], [-0.32, 1.22, 0]); t([-0.12, 0.5, 0], [-0.36, 1.34, 0]); t([-0.12, 0.5, 0], [0.6, 1.24, 0]); t([-0.32, 1.2, 0], [0.6, 1.24, 0]); t([0.86, 0.55, 0], [0.56, 1.52, 0]);
    t([0.56, 1.52, -0.32], [0.56, 1.52, 0.32], 0.04, '#3b2a22');
    m.bloque(0.48, 0.12, 0.24, '#3b2a22', { x: -0.36, y: 1.4, r: 0.05 });
    m.torno([[0, 0], [0.32, 0], [0.42, 0.42], [0.38, 0.42], [0.29, 0.06]], '#c98a4a', { x: 0.98, y: 1.14, n: 20 });
    for (let i = 0; i < 6; i++) m.en({ x: 0.98 + cos(i * 1.05) * 0.18, y: 1.6, z: sin(i * 1.05) * 0.18, rz: -cos(i * 1.05) * 0.3, rx: sin(i * 1.05) * 0.3 }, () => m.pon(new T.CapsuleGeometry(0.085, 0.42, 5, 10), ['#c9762f', '#f0b868']));
  });
  return arma(m);
}
/** Diciembre en el mercado: ramales en los aleros y el chocolate caliente junto al café. */
export function mercadoDiciembre() {
  const m = new Modelo(), v = new Modelo(), G = new T.Group(), az = semilla(9);
  for (const x of [-6.7, 0, 6.7]) ramal(m, v, [x - 2.75, 4.42, 0.32], [x + 2.75, 4.42, 0.32], 0.24, 12, az);
  corona(m, 1.5, 2.2, -1.2, 0.42);
  m.en({ x: 2.55, z: 2.3 }, () => {
    m.bloque(1.9, 0.12, 1.2, MADC, { y: 1.05, r: 0.05 }).bloque(1.94, 0.06, 1.24, '#c8322a', { y: 1.13, r: 0.03 });
    for (const a of [-0.75, 0.75]) for (const b of [-0.42, 0.42]) m.cil(0.07, 0.07, 1.0, MAD, { x: a, y: 0.5, z: b, n: 8 });
    m.torno([[0, 0], [0.34, 0], [0.44, 0.3], [0.32, 0.72], [0.36, 0.86], [0.3, 0.86], [0, 0.8]], ['#a9512f', '#d9794a'], { x: -0.42, y: 1.16, n: 24 }).pon(new T.TorusGeometry(0.2, 0.05, 7, 16), '#a9512f', { x: -0.86, y: 1.6 });
    for (const [x, z] of [[0.25, 0.22], [0.62, -0.08]]) m.torno([[0, 0], [0.16, 0], [0.21, 0.36], [0.18, 0.36], [0, 0.3]], '#d9382f', { x, y: 1.16, z, n: 18 }).torno([[0, 0], [0.18, 0], [0.12, 0.08], [0, 0.1]], CREMA, { x, y: 1.48, z, n: 16 });
  });
  G.add(arma(m, v), vapor(2.13, 2.1, 2.3, 6));
  return G;
}

// ── La escuela ──
export function escuela() {
  const m = new Modelo(), v = new Modelo(), h = new Modelo(), hal = [], G = new T.Group(), az = semilla(43);
  empedrado(G, m, 40, 13.4);
  G.children[0].position.z = 0.6;
  pradera(m, 34, 6.7, 9);
  const X = -5.6, Z = -3.6, D = 4.6, F = Z + D / 2, W = 9.2;
  m.en({ x: X, z: Z }, () => {
    cuerpo(m, W, 4.6, D, 2.5, '#ffe59d', '#c9562f');
    m.en({ y: 4.58 }, () => tejado(m, W, D, 2.5, { a: 0.5, semi: 7, de: 'escuela' }));
  });
  puerta(m, X, F, 1.7, 3.0, TEAL, { enArco: true });
  for (const s of [-1, 1]) balcon(m, v, X + s * 2.95, 2.5, F + 0.02, 1.7, 1.5, CREMA, az);
  // El campanario: el frontón con su arco y la campana.
  m.en({ x: X, z: F + 0.42 }, () => {
    const s = new T.Shape(), a = 1.75;
    s.moveTo(-a, 0).lineTo(a, 0).lineTo(a, 1.9).lineTo(a * 0.72, 2.0).quadraticCurveTo(a * 0.6, 3.05, 0, 3.3).quadraticCurveTo(-a * 0.6, 3.05, -a * 0.72, 2.0).lineTo(-a, 1.9).closePath();
    const o = new T.Path();
    o.moveTo(-0.72, 0.75).lineTo(0.72, 0.75).lineTo(0.72, 1.6).absarc(0, 1.6, 0.72, 0, PI, false).closePath();
    s.holes.push(o);
    m.placa(s, 0.5, '#fff0cb', { y: 4.3, z: -0.25, bisel: 0.03, curva: 20 });
    m.bloque(a * 2 + 0.3, 0.2, 0.75, '#e2a63c', { y: 4.62, r: 0.05 }).bloque(a * 2 + 0.2, 0.18, 0.7, '#e2a63c', { y: 6.22, r: 0.05 });
    m.bloque(1.5, 0.12, 0.14, MADO, { y: 6.48, z: 0, r: 0.03 }).torno([[0, 0.02], [0.46, 0], [0.5, 0.08], [0.36, 0.3], [0.3, 0.62], [0.2, 0.8], [0, 0.86]], '#f0b440', { y: 5.56, n: 28 }).esfera(0.1, '#8a5a1c', { y: 5.54, n: 10 });
    m.torno([[0, 0], [0.24, 0], [0.12, 0.14], [0.2, 0.34], [0, 0.56]], '#e2a63c', { y: 7.6, n: 18 });
  });
  tabla(m, X, 3.98, F + 0.85, 5.2, 1.12, '#14585b', '#e0a350', 'ESCUELA');
  for (const s of [-1, 1]) m.bloque(0.12, 0.12, 0.8, HIERRO, { x: X + s * 2.0, y: 3.98, z: F + 0.42, r: 0.03 });
  hal.push([X, 2.4, F + 0.8, 2.6]);
  // El árbol del patio y la biblioteca, con sus tres repisas.
  arbol(m, h, 1.5, -4.6, 1.42);
  m.en({ x: 2.35, z: -0.2 }, () => {
    const c = ['#e8573c', '#ffd05e', '#2f9ba0', '#f58db0', '#4f7fc4', '#fff0d0', '#7fb552', '#b04263'];
    m.bloque(2.7, 3.3, 0.9, MAD, { y: 1.95, r: 0.06 }).bloque(0.14, 3.2, 0.5, MAD, { x: -1.28, y: 1.95, z: 0.62, r: 0.03 }).bloque(0.14, 3.2, 0.5, MAD, { x: 1.28, y: 1.95, z: 0.62, r: 0.03 }).bloque(2.4, 2.96, 0.5, '#5a3018', { y: 1.95, z: 0.24, r: 0.03 });
    for (const y of [0.55, 1.5, 2.45]) {
      m.bloque(2.5, 0.12, 0.8, MADC, { y, z: 0.42, r: 0.03 });
      let x = -1.1;
      while (x < 1.05) { const w = 0.13 + az() * 0.09, hh = 0.5 + az() * 0.22, cae = az() < 0.12 ? 0.2 : 0; m.bloque(w, hh, 0.42, c[(az() * 8) | 0], { x: x + w / 2 + cae * 0.2, y: y + 0.06 + hh / 2, z: 0.6, rz: -cae, r: 0.025 }); x += w + 0.015 + cae * 0.6; }
    }
    for (const s of [-1, 1]) m.bloque(0.2, 0.5, 0.2, MADO, { x: s * 1.15, y: 0.15, z: 0.25, r: 0.03 });
    m.en({ y: 3.6, z: 0.2 }, () => tejado(m, 2.9, 1.5, 0.95, { a: 0.4, semi: 3 }));
  });
  // El molino: la torre con su sombrero y su puerta. Las aspas van aparte.
  m.en({ x: 7.5, z: -3.4 }, () => {
    m.torno([[0, 0], [2.3, 0], [2.3, 0.4], [2.15, 0.46], [1.45, 6.1], [1.6, 6.16], [1.6, 6.4], [0, 6.4]], (_x, y) => (y < 0.43 ? '#c9562f' : y > 6.12 ? '#e2a63c' : '#fff0cb'), { n: 40 });
    m.torno([[1.75, 0], [1.62, 0.3], [0.9, 1.5], [0.12, 2.1], [0, 2.12]], (_x, y) => TEJAS.barro[Math.floor(y * 5) % 5], { y: 6.38, n: 40 }).esfera(0.16, ORO, { y: 8.55, n: 14 });
    puerta(m, 0, 2.18, 1.25, 2.5, '#8a5230', { enArco: true });
    m.en({ z: -0.06 }, () => ventana(m, v, 0, 4.1, 1.76, 0.75, 0.85, '#e2a63c'));
    m.cil(0.16, 0.16, 1.1, MADO, { y: 5.75, z: 1.7, rx: PI / 2, n: 14 });
  });
  // La rayuela, pintada en el patio.
  m.en({ x: 6.0, z: 3.9, ry: -0.5 }, () => {
    const caja = (x, z, c) => { m.bloque(0.94, 0.03, 0.94, c, { x, y: 0.035, z, r: 0.01 }); for (const s of [-1, 1]) m.bloque(1.04, 0.04, 0.08, '#fffaf0', { x, y: 0.045, z: z + s * 0.5, r: 0.01 }).bloque(0.08, 0.04, 1.04, '#fffaf0', { x: x + s * 0.5, y: 0.045, z, r: 0.01 }); };
    caja(-2.0, 0, '#ec8863'); caja(-1, 0, '#f7c65a'); caja(0, -0.5, '#69afb4'); caja(0, 0.5, '#f58db0'); caja(1, 0, '#7fb552'); caja(2, -0.5, '#ffb53d'); caja(2, 0.5, '#6fa8dc');
  });
  // Un balón junto a la biblioteca y las macetas de la puerta.
  m.pon(new T.SphereGeometry(0.42, 24, 16), (x, y, z) => ['#e8573c', CREMA, '#4f9fd6', CREMA, '#ffce5a', CREMA][Math.floor(((Math.atan2(z, x) / 6.2832 + 1) * 6)) % 6], { x: 4.4, y: 0.42, z: 0.9, rz: 0.4, rx: 0.3 });
  for (const s of [-1, 1]) maceta(m, X + s * 1.5, 0, F + 0.7, 1.2, az);
  farol(m, v, hal, 11, 2.2);
  arbol(m, h, -12.6, -4.2, 1.3, ['#c9702a', '#f2ae45']);
  return junta(G, m, v, h, hal);
}
/** Las cuatro aspas del molino, con su lona. El eje queda en el origen. */
export function aspas() {
  const m = new Modelo();
  for (let i = 0; i < 4; i++) m.en({ rz: (i * PI) / 2 + 0.35 }, () => {
    m.bloque(0.16, 3.5, 0.14, MADO, { y: 1.8, r: 0.04 }).bloque(0.86, 2.6, 0.05, '#fff6e2', { x: 0.5, y: 2.15, r: 0.02 });
    for (let j = 0; j < 6; j++) m.bloque(0.94, 0.07, 0.09, MAD, { x: 0.49, y: 0.88 + j * 0.51, r: 0.02 });
    m.bloque(0.07, 2.62, 0.09, MAD, { x: 0.93, y: 2.15, r: 0.02 });
  });
  m.cil(0.34, 0.34, 0.24, '#e79846', { rx: PI / 2, n: 24 }).esfera(0.19, ORO, { z: 0.14, n: 14 });
  return arma(m);
}
/** Diciembre en la escuela: el ramal del alero, la corona y las estrellas de papel del patio. */
export function escuelaDiciembre() {
  const m = new Modelo(), v = new Modelo(), o = new Modelo(), az = semilla(15);
  ramal(m, v, [-10, 4.42, -0.72], [-7.5, 4.42, -0.72], 0.14, 6, az);
  ramal(m, v, [-3.7, 4.42, -0.72], [-1.2, 4.42, -0.72], 0.14, 6, az);
  corona(m, -5.6, 2.1, -1.1, 0.46);
  ramal(m, v, [0.75, 3.5, 1.12], [3.95, 3.5, 1.12], 0.14, 8, az);
  // El cordel con las estrellas que recortaron los pequeños, de la escuela al molino.
  const P = (t) => [mezcla(-1.15, 3.7, t), mezcla(5.5, 5.25, t) - 0.4 * 4 * t * (1 - t), 1.35];
  m.tubo(Array.from({ length: 12 }, (_, i) => P(i / 11)), 0.025, '#4a3026', { n: 5, tramos: 24 });
  for (let i = 0; i < 5; i++) { const [x, y, z] = P((i + 0.5) / 5); m.tubo([[x, y, z], [x, y - 0.2, z]], 0.014, '#4a3026', { n: 4, tramos: 1 }); o.en({ x, y: y - 0.52, z, ry: (i % 2 ? 1 : -1) * 0.2, rz: (i % 3) * 0.08 }, () => estrella(o, 0.42, 0.19, 0.1, {})); }
  const G = new T.Group();
  G.add(arma(m, v, o));
  return G;
}

// ── Mi casa ──
const CASA = { x: 0.2, z: -3.8, w: 10.4, h: 4.5, d: 5 }, FC = CASA.z + CASA.d / 2;
/** El solar: la pradera, el camino de losas, el buzón, los árboles y el seto. La casa va aparte. */
export function solar() {
  const m = new Modelo(), h = new Modelo(), v = new Modelo(), hal = [], G = new T.Group(), az = semilla(47);
  m.pon(new T.PlaneGeometry(44, 14, 44, 14).rotateX(-PI / 2), SUYO.solar[0], { y: 0.01, z: 0.4, de: SUYO.solar[1] });
  pradera(m, 36, 5.2, 13);
  // El camino de losas, de la puerta a la calle.
  for (let f = 0; f < 6; f++) for (let i = 0; i < 2; i++) m.bloque(1.25 + az() * 0.3, 0.16, 0.95 + az() * 0.12, az() < 0.5 ? '#e3d3ad' : '#d3c19a', { x: CASA.x - 0.68 + i * 1.4 + (f % 2) * 0.12 + f * 0.05, y: 0.06, z: FC + 1.25 + f * 1.12, ry: (az() - 0.5) * 0.16, r: 0.09 });
  // El buzón rojo, con su banderita levantada.
  m.en({ x: -4.9, z: 1.5, ry: 0.25 }, () => {
    m.bloque(0.26, 1.7, 0.26, MAD, { y: 0.8, r: 0.04 });
    const s = new T.Shape();
    s.moveTo(-0.52, 0).lineTo(0.52, 0).lineTo(0.52, 0.5).absarc(0, 0.5, 0.52, 0, PI, false).closePath();
    m.placa(s, 1.35, '#d9382f', { y: 1.62, z: -0.65, bisel: 0.03, curva: 18 }).placa(s, 0.05, '#f25a44', { y: 1.66, z: 0.72, sx: 0.88, sy: 0.9, bisel: 0.02, curva: 18 });
    m.bloque(0.5, 0.07, 0.05, '#7a1d18', { y: 2.12, z: 0.8, r: 0.02 }).esfera(0.06, ORO, { y: 1.98, z: 0.82, n: 9 });
    m.bloque(0.07, 0.75, 0.07, ORO, { x: 0.6, y: 2.4, z: 0.2, r: 0.02 }).bloque(0.07, 0.3, 0.5, ORO, { x: 0.6, y: 2.68, z: 0.42, r: 0.03 });
  });
  arbol(m, h, -11.7, -2.6, 1.42);
  arbol(m, h, 12.4, -1.6, 1.5);
  // El seto de atrás y la cerca blanca a los lados.
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) m.bloque(0.2, 1.15, 0.08, '#fffaf0', { x: s * (6.6 + i * 0.62), y: 0.6, z: -1.6, r: 0.03 });
  for (const s of [-1, 1]) for (const y of [0.42, 0.9]) m.bloque(4.4, 0.11, 0.06, '#f1e3c6', { x: s * 8.5, y, z: -1.65, r: 0.02 });
  for (const s of [-1, 1]) mata(m, CASA.x + s * 4.3, 0, FC + 0.5, 1.25, az, ['#f2584e', '#ffd05e', '#f58db0'], 9);
  farol(m, v, hal, 7.9, 1.0);
  return junta(G, m, v, h, hal);
}
/** Las paredes, con su puerta y sus ventanas. */
export function paredes(color = 'mango') {
  const m = new Modelo(), v = new Modelo(), G = new T.Group(), az = semilla(48), { x, z, w, h, d } = CASA, c = PAREDES[color];
  m.en({ x, z }, () => cuerpo(m, w, h, d, 2.7, c, mezclaColor(c, '#7a3b2a', 0.55)));
  puerta(m, x, FC, 1.8, 3.1, '#8a5230', { enArco: true });
  for (const s of [-1, 1]) {
    balcon(m, v, x + s * 3.25, 2.55, FC + 0.02, 2.0, 1.65, CREMA, az);
    // Las cortinas, recogidas a los lados.
    for (const k of [-1, 1]) m.pon(new T.CylinderGeometry(0.05, 0.3, 1.5, 12), '#fff4de', { x: x + s * 3.25 + k * 0.8, y: 2.62, z: FC + 0.05, sz: 0.25 });
  }
  G.add(arma(m, v), halos([[x, 2.6, FC + 0.9, 2.4], [x - 3.25, 2.5, FC + 0.6, 2.1], [x + 3.25, 2.5, FC + 0.6, 2.1]], '#ffbe62', 0.42));
  return G;
}
/** El tejado, con su chimenea. */
export function techo(color = 'barro') {
  const m = new Modelo(), { x, z, w, h, d } = CASA;
  m.en({ x, y: h - 0.02, z }, () => {
    tejado(m, w, d, 2.7, { a: 0.62, tonos: TEJAS[color], orilla: ORILLAS[color], lajas: LAJAS[color], lomo: LOMOS[color], semi: 6, elegido: color });
    m.bloque(1.05, 2.6, 1.05, '#c9714c', { x: 3.1, y: 2.5, z: -0.6, r: 0.07 }).bloque(1.35, 0.26, 1.35, '#8f4530', { x: 3.1, y: 3.8, z: -0.6, r: 0.06 }).cil(0.28, 0.24, 0.4, '#5d2f22', { x: 3.1, y: 4.05, z: -0.6, n: 12 });
  });
  return arma(m);
}
/** El patio de delante: diez matas en fila, de izquierda a derecha, separadas para poder enseñar solo las que ya crecieron. */
export const MATAS = 10;
export function jardin(cual) {
  const m = new Modelo(), az = semilla(cual === 'huerto' ? 51 : 52);
  for (let i = 0; i < MATAS; i++) {
    const x = -10.35 + i * 0.99, z = 3.05 + (i % 2) * 0.75;
    m.en({ x, z }, () => {
      if (cual === 'huerto') {
        // Tomates en su surco, amarrados a la vara.
        m.torno([[0, -0.05], [0.44, -0.05], [0.4, 0.07], [0.24, 0.19], [0, 0.23]], ['#6b3f25', '#94603a'], { n: 18 }).cil(0.03, 0.03, 1.5, MADC, { y: 0.8, n: 6 });
        for (let j = 0; j < 9; j++) { const a = j * 2.4, y = 0.4 + j * 0.1, r = 0.27 - j * 0.013; m.pon(new T.SphereGeometry(1, 9, 6), j % 2 ? '#3f8a4c' : '#5aa65a', { x: cos(a) * r * 0.75, y, z: sin(a) * r, sx: 0.2, sy: 0.07, sz: 0.13, ry: -a, rz: 0.35 }); }
        for (const [a, y] of [[0.4, 0.5], [2.3, 0.66], [1.3, 0.92], [3.6, 0.86], [1.9, 1.16]]) m.esfera(0.125, (i + y * 10) % 3 < 1 ? '#ffa43a' : '#e8452f', { x: cos(a) * 0.24, y, z: 0.16 + sin(a) * 0.12, n: 12 });
      } else {
        // Flores altas, cada mata de su color.
        const c = [['#ff6f91', '#ffd9e2'], ['#ffc22e', '#fff0b0'], ['#ff7a4a', '#ffe1c2'], ['#c86bd0', '#f7d9fa'], ['#fffaf0', '#ffe9a8']][i % 5];
        for (let j = 0; j < 11; j++) { const a = az() * 2 * PI, r = 0.15 + az() * 0.18; m.pon(new T.SphereGeometry(1, 8, 6), j % 2 ? '#3f8a4c' : '#5aa65a', { x: cos(a) * r, y: 0.18 + az() * 0.2, z: sin(a) * r, sx: 0.2, sy: 0.08, sz: 0.12, ry: -a, rz: 0.5 }); }
        for (const [a, b, y] of [[-0.24, 0.06, 0.78], [0.22, 0.1, 0.92], [0.0, -0.1, 1.2]]) {
          m.tubo([[a * 0.3, 0.1, b * 0.3], [a, y, b]], 0.028, '#4d9a4f', { n: 5, tramos: 3 });
          m.en({ x: a, y, z: b + 0.02, rx: 1.0 }, () => { for (let k = 0; k < 7; k++) m.esfera(0.105, c[0], { x: cos(k * 0.9) * 0.125, y: 0, z: sin(k * 0.9) * 0.125, sy: 0.5, n: 9 }); m.esfera(0.085, c[1] === '#fff0b0' ? '#c9762f' : '#ffce3a', { y: 0.05, n: 9 }); });
        }
      }
    });
  }
  return arma(m);
}
/** Una de las cinco casitas que van llegando a la loma. */
export function caserio(cual, [x, z, k = 1], base) {
  const m = new Modelo(), v = new Modelo(), G = new T.Group(), C = ['#f2bd4c', '#fbeedb', '#7fcdb4', '#e98f6f', '#8fc3d8'];
  const i = cual;
  m.en({ x, y: Math.max(...[-2, 2].flatMap((a) => [-2, 2].map((b) => altura(base[0] + x + a, base[2] + z + b)))) - base[1], z, s: k, ry: x > 0 ? -0.18 : 0.14 }, () => {
    cuerpo(m, 5.2, 2.9, 4.2, 1.9, C[i], ['#b0683a', '#4c8f8a', '#8a6242', '#8f4a3a', '#4f6f8a'][i]);
    m.caja(5.3, 3, 4.3, '#a89f8d', { y: -1.5 });
    m.en({ y: 2.88 }, () => tejado(m, 5.2, 4.2, 1.9, { semi: i + 3 }));
    puerta(m, 0, 2.1, 1, 1.9, '#8a5230', {});
    for (const s of [-1, 1]) ventana(m, v, s * 1.6, 1.7, 2.11, 0.95, 0.95, CREMA);
  });
  G.add(arma(m, v));
  return G;
}
/** Los dos farolitos de papel que cuelgan junto a la puerta cuando en la casa vive más de uno. */
export function farolitos() {
  const m = new Modelo(), v = new Modelo(), l = [];
  for (const [s, c] of [[-1, '#e8573c'], [1, '#ffb53d']]) {
    const x = CASA.x + s * 1.55, y = 3.05, z = FC + 0.75;
    m.tubo([[x, 3.95, z], [x, y + 0.42, z]], 0.02, '#4a3026', { n: 4, tramos: 1 }).cil(0.16, 0.16, 0.08, MADO, { x, y: y + 0.4, z, n: 14 }).cil(0.16, 0.16, 0.08, MADO, { x, y: y - 0.4, z, n: 14 });
    v.torno([[0.15, -0.37], [0.34, -0.2], [0.4, 0], [0.34, 0.2], [0.15, 0.37]], c, { x, y, z, n: 24 });
    for (let i = 0; i < 3; i++) m.tubo([[x + (i - 1) * 0.05, y - 0.44, z], [x + (i - 1) * 0.07, y - 0.72, z]], 0.018, ORO, { n: 4, tramos: 1 });
    l.push([x, y, z + 0.3, 1.1]);
  }
  const G = new T.Group();
  G.add(arma(m, v), halos(l, '#ffb04a', 0.5));
  return G;
}
/** Diciembre en casa: el ramal del alero, la corona y el tren de madera junto a los regalos. */
export function casaDiciembre() {
  const m = new Modelo(), v = new Modelo(), az = semilla(19), { x, w, h } = CASA, z = FC + 0.78;
  for (let i = 0; i < 3; i++) ramal(m, v, [x - w / 2 - 0.2 + (i * (w + 0.4)) / 3, h - 0.52, z], [x - w / 2 - 0.2 + ((i + 1) * (w + 0.4)) / 3, h - 0.52, z], 0.26, 9, az);
  corona(m, x, 2.15, FC + 0.16, 0.5);
  regalo(m, 8.1, 0, 2.7, 1.3, 1.1, 1.1, '#d9382f', '#ffe08a', 0.2);
  regalo(m, 9.4, 0, 2.5, 1.0, 1.5, 0.95, '#1d7f80', '#fff4de', -0.15);
  regalo(m, 8.6, 1.1, 2.7, 0.8, 0.6, 0.7, '#ffb53d', '#c8322a', 0.5);
  const G = new T.Group();
  G.add(arma(m, v));
  return G;
}
/** El árbol de la plaza en diciembre: el mismo del valle, con sus luces y tres regalos al pie. */
export function pinoDePlaza() {
  const m = new Modelo(), v = new Modelo(), lu = [];
  arbolDeNavidad(m, v, lu, [0, 0, 0], 9.4);
  for (const [x, y, z, r, c] of lu) v.esfera(r * 1.15, c, { x, y, z, n: 8 });
  regalo(m, -1.9, 0.1, 1.5, 1.1, 0.9, 0.95, '#3f8fe0', '#fff1dc', 0.3);
  regalo(m, 0.2, 0.1, 2.1, 1.25, 0.65, 0.9, '#d9382f', '#ffe08a', -0.12);
  regalo(m, 1.9, 0.1, 1.4, 0.9, 1.1, 0.85, '#ffb53d', '#c8322a', 0.2);
  return arma(m, v);
}
/** El tren de madera: la máquina y dos vagones. */
export function juguete() {
  const m = new Modelo();
  m.en({ x: 7.9, z: 4.7, ry: 0.12, s: 0.85 }, () => {
    const rueda = (x, r) => { for (const s of [-1, 1]) m.cil(r, r, 0.12, '#ffce5a', { x, y: r, z: s * 0.4, rx: PI / 2, n: 18 }).cil(r * 0.4, r * 0.4, 0.16, '#d9382f', { x, y: r, z: s * 0.4, rx: PI / 2, n: 12 }); };
    m.bloque(1.6, 0.2, 0.7, MADC, { x: -1.7, y: 0.36, r: 0.05 }).cil(0.32, 0.32, 0.95, '#d9382f', { x: -1.95, y: 0.76, rz: PI / 2, n: 22 }).bloque(0.55, 0.85, 0.7, TEAL, { x: -1.15, y: 0.88, r: 0.06 }).bloque(0.75, 0.12, 0.85, ORO, { x: -1.15, y: 1.36, r: 0.04 }).cil(0.1, 0.16, 0.34, MADO, { x: -2.2, y: 1.2, n: 12 });
    rueda(-2.15, 0.22); rueda(-1.25, 0.22);
    for (const [k, c] of [[0, '#ffb53d'], [1, '#7fb552']]) { m.bloque(1.2, 0.2, 0.7, MADC, { x: -0.1 + k * 1.45, y: 0.36, r: 0.05 }).bloque(1.1, 0.5, 0.66, c, { x: -0.1 + k * 1.45, y: 0.68, r: 0.06 }); rueda(-0.45 + k * 1.45, 0.2); rueda(0.28 + k * 1.45, 0.2); }
    for (let i = 0; i < 4; i++) m.esfera(0.2, ['#e8573c', '#ffce5a', '#6fa8dc', '#f58db0'][i], { x: -0.35 + (i % 2) * 0.45 + (i > 1 ? 1.45 : 0), y: 1.0, n: 14 });
  });
  return arma(m);
}

// ── La plaza: lo que no es del valle ──
/** El paradero: cuatro horcones y su alero rojo, con la banca. Ahí se reúnen cuando llueve. */
export function alero() {
  const m = new Modelo(), W = 7.6, D = 3.2;
  for (const s of [-1, 1]) for (const k of [-1, 1]) { m.bloque(0.3, 4.3, 0.3, MAD, { x: s * (W / 2 - 0.5), y: 2.15, z: k * (D / 2 - 0.35), r: 0.05 }).bloque(0.5, 0.3, 0.5, '#cdbb98', { x: s * (W / 2 - 0.5), y: 0.15, z: k * (D / 2 - 0.35), r: 0.06 }); m.bloque(0.16, 1.1, 0.16, MAD, { x: s * (W / 2 - 0.86), y: 3.95, z: k * (D / 2 - 0.35), rz: s * 0.8, r: 0.03 }); }
  for (const k of [-1, 1]) m.bloque(W, 0.26, 0.26, MADO, { y: 4.36, z: k * (D / 2 - 0.35), r: 0.04 });
  m.en({ y: 4.42 }, () => tejado(m, W, D, 1.5, { a: 0.55, semi: 11 }));
  for (const s of [-1, 1]) m.pon(prisma(D, 1.5, 0.06), '#f2bd4c', { x: s * (W / 2 - 0.2), y: 4.4, ry: PI / 2 });
  return arma(m);
}
/** El trencito de la plaza, sobre ruedas: la máquina, el vagón abierto de los pasajeros y la plataforma de la carga. Mira hacia +x. */
export function trencito(carga) {
  const m = new Modelo(), v = new Modelo(), A = '#1d6f7e', AO = '#17303d', R = '#e0452f', az = semilla(23);
  const ruedas = (xs, r) => { for (const x of xs) for (const s of [-1, 1]) { m.cil(r, r, 0.22, '#2b3440', { x, y: r, z: s * 0.86, rx: PI / 2, n: 22 }).cil(r * 0.62, r * 0.62, 0.26, ORO, { x, y: r, z: s * 0.86, rx: PI / 2, n: 18 }).cil(r * 0.2, r * 0.2, 0.3, R, { x, y: r, z: s * 0.86, rx: PI / 2, n: 10 }); } };
  m.en({ x: 4.6 }, () => {
    ruedas([-1.35], 0.62); ruedas([0.35, 1.25], 0.42);
    m.bloque(4.6, 0.3, 1.5, AO, { y: 0.86, r: 0.06 }).cil(0.78, 0.78, 2.5, A, { x: 0.75, y: 1.78, rz: PI / 2, n: 30 }).cil(0.86, 0.86, 0.24, AO, { x: 2.0, y: 1.78, rz: PI / 2, n: 30 }).cil(0.64, 0.54, 0.12, ORO, { x: 2.16, y: 1.78, rz: -PI / 2, n: 26 });
    for (const x of [0.0, 0.7, 1.4]) m.cil(0.81, 0.81, 0.11, ORO, { x, y: 1.78, rz: PI / 2, n: 30 });
    m.torno([[0.26, 0], [0.22, 0.6], [0.3, 0.76], [0.48, 1.02], [0.48, 1.14], [0.36, 1.14], [0.3, 0.86]], AO, { x: 1.5, y: 2.44, n: 22 }).torno([[0.36, 0], [0.34, 0.28], [0.17, 0.5], [0, 0.54]], ORO, { x: 0.6, y: 2.46, n: 20 });
    // La cabina, abierta: se ve quién maneja.
    m.bloque(1.9, 1.15, 1.62, R, { x: -1.55, y: 1.5, r: 0.08 }).bloque(1.98, 0.14, 1.7, ORO, { x: -1.55, y: 2.08, r: 0.04 });
    for (const a of [-0.8, 0.8]) for (const s of [-1, 1]) m.bloque(0.14, 1.95, 0.14, AO, { x: -1.55 + a, y: 3.0, z: s * 0.72, r: 0.03 });
    m.bloque(2.35, 0.18, 2.05, AO, { x: -1.55, y: 4.0, r: 0.07 }).bloque(2.0, 0.12, 1.7, A, { x: -1.55, y: 4.13, r: 0.05 });
    m.cil(0.26, 0.26, 0.26, ORO, { x: 2.0, y: 2.8, rz: PI / 2, n: 18 });
    v.cil(0.2, 0.2, 0.06, '#fff6d8', { x: 2.15, y: 2.8, rz: PI / 2, n: 16 });
    for (let i = 0; i < 5; i++) m.tubo([[2.25, 0.85, -0.7 + i * 0.35], [2.75, 0.22, (-0.7 + i * 0.35) * 1.15]], 0.07, R, { n: 6, tramos: 1 });
  });
  m.en({ x: -0.75 }, () => {
    ruedas([-1.35, 1.35], 0.46);
    m.bloque(4.9, 0.24, 1.6, AO, { y: 0.8, r: 0.05 }).bloque(4.8, 0.95, 0.12, '#1f8f8c', { y: 1.35, z: 0.78, r: 0.04 }).bloque(4.8, 0.95, 0.12, '#1f8f8c', { y: 1.35, z: -0.78, r: 0.04 }).bloque(4.9, 0.12, 0.2, ORO, { y: 1.86, z: 0.78, r: 0.03 });
    for (const s of [-1, 1]) m.bloque(0.12, 0.95, 1.6, '#1f8f8c', { x: s * 2.36, y: 1.35, r: 0.04 });
    for (let i = 0; i < 4; i++) m.bloque(0.9, 0.5, 0.03, CREMA, { x: -1.75 + i * 1.17, y: 1.34, z: 0.85, r: 0.01 }).torno([[0, 0], [0.16, 0], [0.16, 0.03], [0, 0.03]], i % 2 ? ORO : R, { x: -1.75 + i * 1.17, y: 1.34, z: 0.86, rx: PI / 2, n: 16 });
    for (const a of [-2.3, 0, 2.3]) for (const s of [-1, 1]) m.bloque(0.12, 2.15, 0.12, AO, { x: a, y: 2.95, z: s * 0.76, r: 0.03 });
    for (let i = 0; i < 12; i++) m.bloque(0.44, 0.12, 2.1, i % 2 ? CREMA : R, { x: -2.42 + i * 0.44, y: 4.05, r: 0.02 }).cil(0.22, 0.22, 0.07, i % 2 ? CREMA : R, { x: -2.42 + i * 0.44, y: 3.99, z: 1.05, rx: PI / 2, n: 12 });
    m.bloque(0.6, 0.12, 0.2, AO, { x: 2.65, y: 0.8, r: 0.03 }).bloque(0.6, 0.12, 0.2, AO, { x: -2.65, y: 0.8, r: 0.03 });
  });
  m.en({ x: -5.7 }, () => {
    ruedas([-1.1, 1.1], 0.46);
    m.bloque(4.2, 0.24, 1.6, AO, { y: 0.8, r: 0.05 });
    for (let i = 0; i < 2; i++) for (const s of [-1, 1]) m.bloque(4.1, 0.28, 0.1, i ? '#d99a58' : '#b9703c', { y: 1.1 + i * 0.34, z: s * 0.76, r: 0.03 });
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) m.bloque(0.1, 0.28, 1.55, i ? '#d99a58' : '#b9703c', { x: s * 2.02, y: 1.1 + i * 0.34, r: 0.03 });
    for (const a of [-1.9, -0.63, 0.63, 1.9]) m.bloque(0.14, 0.95, 0.14, MADO, { x: a, y: 1.32, z: 0.84, r: 0.03 });
    if (carga === 'cafe') for (const [x, z, y, r] of [[-1.35, 0.1, 0.95, 0], [-0.4, -0.1, 0.95, 0.5], [0.55, 0.12, 0.95, -0.4], [1.4, -0.05, 0.95, 0.2], [-0.9, 0, 1.95, 0.3], [0.1, 0.05, 1.95, -0.2], [1.0, 0, 1.95, 0.5]]) {
      m.en({ x, y, z, ry: r }, () => { m.torno([[0, 0], [0.4, 0.03], [0.52, 0.35], [0.48, 0.8], [0.22, 1.02], [0.3, 1.16], [0.1, 1.14], [0, 1.08]], ['#c79a5c', '#ecd09a'], { n: 22 }).tubo(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 2 * PI; return [cos(a) * 0.235, 1.02, sin(a) * 0.235]; }), 0.04, R, { n: 6, tramos: 20 }); m.pon(new T.SphereGeometry(0.14, 12, 8), '#6b3a1e', { y: 0.52, z: 0.5, sz: 0.25, sy: 1.25 }); });
    }
    if (carga === 'milpa') {
      for (let i = 0; i < 40; i++) { const x = -1.75 + ((i * 0.37) % 3.5), z = -0.5 + ((i * 0.61) % 1.05), y = 1.25 + 0.55 * (1 - Math.abs(x) / 2.4) * ((i % 5) / 4 + 0.3); m.en({ x, y, z, ry: az() * 6, rz: 1.2 + az() * 0.5 }, () => { m.pon(new T.CapsuleGeometry(0.13, 0.5, 5, 10), ['#f6b42c', '#ffdf72']); for (const s of [-1, 1]) m.pon(new T.SphereGeometry(1, 8, 6), '#6fae4c', { x: s * 0.1, y: -0.22, sx: 0.08, sy: 0.36, sz: 0.13, rz: s * -0.3 }); }); }
      for (let i = 0; i < 9; i++) { const x = -1.8 + i * 0.45; m.tubo([[x, 1.1, -0.45], [x + 0.05, 2.3, -0.45], [x + 0.3 * (i % 2 ? 1 : -1), 3.0, -0.4]], (t) => 0.07 - 0.05 * t, '#5f9e3f', { n: 5, tramos: 8 }); for (const s of [-1, 1]) m.tubo([[x, 1.7 + (i % 3) * 0.2, -0.42], [x + s * 0.4, 2.2, -0.3], [x + s * 0.62, 1.95, -0.25]], (t) => 0.07 * (1 - t) + 0.01, '#79b84e', { n: 5, tramos: 7, tapas: false }); }
    }
    if (carga === 'flor') for (let i = 0; i < 46; i++) {
      const x = -1.75 + ((i * 0.41) % 3.55), z = -0.52 + ((i * 0.67) % 1.1), y = 1.45 + 0.75 * (1 - (x / 2.3) ** 2) * (0.5 + ((i * 7) % 10) / 20), c = ['#f58db0', '#ff6f91', '#ffd9e2', '#ffc22e', '#fffaf0', '#c86bd0'][i % 6];
      m.tubo([[x, 1.0, z], [x, y, z]], 0.03, '#4d9a4f', { n: 4, tramos: 1 }).pon(new T.SphereGeometry(1, 7, 5), '#3f8a4c', { x: x + 0.12, y: y - 0.2, z, sx: 0.18, sy: 0.06, sz: 0.1, rz: 0.5 });
      m.en({ x, y, z: z + 0.04, rx: 0.8, rz: (az() - 0.5) * 0.8 }, () => { for (let k = 0; k < 6; k++) m.esfera(0.11, c, { x: cos(k * 1.047) * 0.13, z: sin(k * 1.047) * 0.13, sy: 0.5, n: 8 }); m.esfera(0.085, '#ffce3a', { y: 0.05, n: 8 }); });
    }
    if (carga === 'regalos') {
      [[-1.3, 0, 1.0, 1.0, 1.0, '#d9382f', '#ffe08a'], [-0.2, 0.05, 1.0, 1.25, 0.95, '#1d7f80', '#fff4de'], [0.95, 0, 1.15, 0.85, 1.0, '#ffb53d', '#c8322a']].forEach(([x, z, w, hh, d, c, k], i) => regalo(m, x, 0.95, z, w, hh, d, c, k, i * 0.12 - 0.1));
      regalo(m, -0.8, 1.95, 0, 0.8, 0.65, 0.75, '#4f7fc4', '#fff4de', 0.3); regalo(m, 0.85, 1.8, 0, 0.7, 0.7, 0.65, '#d9382f', '#fff4de', -0.3);
      for (let i = 0; i < 4; i++) m.cil(0.55 - i * 0.12, 0.16, 0.6, i % 2 ? '#2f7646' : '#3b8a50', { x: 1.75, y: 1.45 + i * 0.4, n: 14 });
    }
  });
  const G = new T.Group();
  G.add(arma(m, v), halos([[6.9, 2.8, 0.3, 1.6]], '#ffd98a', 0.5));
  return G;
}
/** El tablón de la fiesta: el marco de madera con su tejadillo. El cartel lo pone la app, con la foto de la fiesta de hoy. */
export function tablon() {
  const m = new Modelo(), W = 4.5, H = 3.0;
  for (const s of [-1, 1]) m.bloque(0.26, 4.6, 0.26, MAD, { x: s * (W / 2 + 0.1), y: 2.2, r: 0.05 }).bloque(0.2, 1.2, 0.2, MADO, { x: s * (W / 2 + 0.1), y: 0.45, z: 0.45, rx: -0.6, r: 0.04 }).esfera(0.2, ORO, { x: s * (W / 2 + 0.1), y: 4.62, n: 14 });
  m.bloque(W + 0.3, H + 0.3, 0.16, MADC, { y: 2.75, z: 0.02, r: 0.06 }).bloque(W - 0.02, H - 0.02, 0.06, '#fff4de', { y: 2.75, z: 0.11, r: 0.02 });
  m.en({ y: 4.45 }, () => tejado(m, W + 0.6, 0.9, 0.62, { a: 0.35, semi: 2 }));
  return arma(m);
}
/** El barquito de papel de la fuente. */
export function barquito() {
  const m = new Modelo(), s = new T.Shape([[-0.75, 0.32], [0.75, 0.32], [0.45, -0.12], [-0.45, -0.12]].map(([a, b]) => new T.Vector2(a, b)));
  for (const k of [-1, 1]) m.placa(s, 0.04, k > 0 ? '#ff7a4a' : '#d9552c', { z: k * 0.17, rx: k * 0.32, bisel: 0.01 });
  m.placa(new T.Shape([[-0.42, 0], [0.42, 0], [0, 0.85]].map(([a, b]) => new T.Vector2(a, b))), 0.04, '#fff8ea', { y: 0.12, bisel: 0.01 }).placa(new T.Shape([[0, 0], [0.42, 0], [0, 0.85]].map(([a, b]) => new T.Vector2(a, b))), 0.05, '#ffe3a8', { y: 0.12, z: 0.01, bisel: 0.01 });
  return arma(m);
}
/** El pino de la plaza, con su estrella; sus luces siguen a las de la torre. */
export function pino() {
  const m = new Modelo(), v = new Modelo(), o = new Modelo(), az = semilla(61), G = new T.Group();
  m.cil(0.45, 0.36, 1.2, '#7a4f30', { y: 0.6, n: 14 }).torno([[0, 0], [1.0, 0], [1.15, 0.6], [1.05, 0.66], [0, 0.5]], '#c8322a', { n: 28 });
  const L = 7;
  for (let f = 0; f < L; f++) {
    const y = 1.3 + f * 0.98, r = 2.75 * (1 - f / (L + 0.4)) + 0.28;
    m.torno([[0.05, 1.35], [r * 0.45, 0.62], [r * 0.95, 0.04], [r, -0.06], [r * 0.8, -0.02], [0, 0.1]], (x, yy, z) => mezclaColor('#1f5f3c', '#4fa060', Math.max(0, yy / 1.4) * 0.6 + 0.25 + 0.2 * sin(Math.atan2(z, x) * 11 + f)), { y, n: 44 });
    const n = Math.round(r * 10);
    for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI + f; m.cil(0.09, 0.005, 0.5, i % 2 ? '#3b8a50' : '#2c6b41', { x: cos(a) * r * 0.98, y: y - 0.12, z: sin(a) * r * 0.98, rz: -cos(a) * 2.0, rx: sin(a) * 2.0, n: 5 }); }
    const k = Math.round(r * 3.6);
    for (let i = 0; i < k; i++) { const a = (i / k) * 2 * PI + f * 0.7, q = r * 0.86; (i % 3 ? v : m).esfera(i % 3 ? 0.12 : 0.17, i % 3 ? BOMBILLA[(i + f) % 5] : ['#d9382f', '#ffce5a'][(i + f) % 2], { x: cos(a) * q, y: y + 0.06 + az() * 0.18, z: sin(a) * q, n: 12 }); }
  }
  o.en({ y: 1.3 + L * 0.98 + 0.75 }, () => estrella(o, 0.8, 0.36, 0.22, {}));
  regalo(m, -2.1, 0, 1.5, 1.1, 0.9, 0.9, '#d9382f', '#ffe08a', 0.3); regalo(m, 1.9, 0, 1.6, 1.0, 1.15, 0.9, '#1d7f80', '#fff4de', -0.2); regalo(m, 0.6, 0, 2.3, 0.85, 0.7, 0.8, '#ffb53d', '#c8322a', 0.1);
  G.add(arma(m, v, o), halos([[0, 9.0, 0.6, 2.4], [0, 4, 2.4, 3.6]], '#ffd27a', 0.42));
  return G;
}
/** El caballete del pintor, con el volcán a medio hacer. */
export function caballete() {
  const m = new Modelo(), W = 2.2, H = 1.7;
  for (const s of [-1, 1]) m.tubo([[s * 1.0, 0, 0.35], [s * 0.18, 3.7, -0.1]], 0.07, MAD, { n: 7, tramos: 1 });
  m.tubo([[0, 0, -1.1], [0, 3.6, -0.12]], 0.07, MADO, { n: 7, tramos: 1 }).bloque(2.5, 0.12, 0.3, MAD, { y: 1.35, z: 0.28, r: 0.03 });
  m.en({ y: 2.3, z: 0.26, rx: -0.12 }, () => {
    m.bloque(W, H, 0.1, '#fffaf0', { r: 0.02 }).caja(W - 0.12, H - 0.12, 0.03, '#8fd3dc', { z: 0.05 });
    const pico = (p, c, z) => m.placa(new T.Shape(p.map(([a, b]) => new T.Vector2(a, b))), 0.02, c, { z });
    m.torno([[0, 0], [0.16, 0], [0.16, 0.02], [0, 0.02]], '#fff3b0', { x: 0.62, y: 0.5, z: 0.065, rx: PI / 2, n: 18 });
    pico([[-1.02, -0.45], [-0.18, 0.5], [0.04, 0.46], [0.16, 0.54], [1.02, -0.45]], '#3f7f8a', 0.066);
    pico([[-0.42, 0.23], [-0.18, 0.5], [0.04, 0.46], [0.16, 0.54], [0.42, 0.24], [0.2, 0.32], [0.02, 0.2], [-0.16, 0.33]], '#fffaf0', 0.09);
    m.caja(W - 0.12, 0.42, 0.03, '#6fae4c', { y: -0.58, z: 0.075 });
    for (const [x, c] of [[-0.6, '#e8573c'], [-0.2, '#ffce5a'], [0.3, '#ff8fb0'], [0.72, '#e8573c']]) m.esfera(0.05, c, { x, y: -0.52, z: 0.1, sz: 0.4, n: 8 });
  });
  return arma(m);
}
/** Las burbujas del osezno, que suben en fila. */
export function burbujas() {
  const G = new T.Group(), mt = new T.MeshBasicMaterial({ color: '#dff8ff', transparent: true, opacity: 0.34, depthWrite: false }), br = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95 });
  for (const [x, y, z, r] of [[0.2, 0, 0.1, 0.2], [0.75, 0.45, 0, 0.3], [1.15, 1.15, 0.2, 0.22], [0.5, 1.5, 0, 0.16], [1.75, 1.75, 0, 0.38], [2.3, 1.1, 0.1, 0.2], [2.5, 2.4, 0, 0.26]]) {
    const b = new T.Mesh(new T.SphereGeometry(r, 26, 18), mt), a = new T.Mesh(new T.TorusGeometry(r, 0.018, 6, 36), br), k = new T.Mesh(new T.SphereGeometry(r * 0.17, 10, 8), br);
    b.position.set(x, y, z); a.position.set(x, y, z); k.position.set(x - r * 0.42, y + r * 0.45, z + r * 0.75);
    b.renderOrder = a.renderOrder = k.renderOrder = 12;
    G.add(b, a, k);
  }
  return G;
}
/** El globo del millón, con su letrero, que sobrevuela la plaza. */
export function globoDelMillon() {
  const m = new Modelo(), P = Array.from({ length: 19 }, (_, i) => { const a = (i / 18) * PI, r = sin(a) * (1 - 0.18 * (1 - cos(a)) * 0.5); return [Math.max(r * 2.6, 0.001) * (i > 14 ? 1 - (i - 14) * 0.06 : 1), 2.6 * cos(a)]; }).reverse();
  m.torno(P, (x, _y, z) => (Math.floor((Math.atan2(z, x) / 6.2832 + 1) * 12) % 2 ? '#ff8a24' : '#fff1d0'), { y: 4.4, n: 72 });
  m.torno([[0.55, 0], [0.7, 0.1], [0.78, 0.8], [0.7, 0.84], [0.5, 0.2], [0, 0.16]], '#b9703c', { y: -0.1, n: 24 }).torno([[0.72, 0], [0.82, 0.05], [0.72, 0.1]], ORO, { y: 0.74, n: 24 });
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.78; m.tubo([[cos(a) * 0.7, 0.8, sin(a) * 0.7], [cos(a) * 0.85, 2.15, sin(a) * 0.85]], 0.03, MADO, { n: 5, tramos: 1 }); }
  // Una ₿ en relieve, al frente.
  m.en({ y: 4.5, z: 2.6, rx: 0.02 }, () => { const s = (x, y, w, h) => m.bloque(w, h, 0.14, '#7a3b12', { x, y, r: 0.05 }); s(-0.45, 0, 0.24, 1.7); s(0, 0.74, 0.9, 0.22); s(0, 0, 0.95, 0.22); s(0, -0.74, 0.9, 0.22); s(0.5, 0.38, 0.24, 0.62); s(0.56, -0.38, 0.24, 0.62); for (const x of [-0.18, 0.18]) { s(x, 1.02, 0.17, 0.36); s(x, -1.02, 0.17, 0.36); } });
  return arma(m);
}
/** Los ocho faroles del halving, en rueda, para poner la luna en medio. */
export function ruedaDeFaroles() {
  const m = new Modelo(), v = new Modelo(), l = [];
  for (const s of [-1, 1]) m.en({ x: s * 0.26, rz: s * -0.12 }, () => { m.pon(new T.SphereGeometry(1.35, 26, 20, s > 0 ? PI / 2 : -PI / 2, PI), '#fff3cf').cil(1.33, 1.33, 0.04, '#ffd98a', { rz: PI / 2, n: 32 }); for (const [y, z, r] of [[0.5, 1.0, 0.26], [-0.35, 1.15, 0.2], [0.05, 0.75, 0.15]]) m.pon(new T.SphereGeometry(r, 12, 8), '#efdca6', { x: s * 0.55, y, z, sz: 0.4 }); });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * PI + 0.39, x = cos(a) * 2.9, y = sin(a) * 2.9;
    m.cil(0.15, 0.15, 0.08, MADO, { x, y: y + 0.4, n: 12 }).cil(0.15, 0.15, 0.08, MADO, { x, y: y - 0.4, n: 12 });
    v.torno([[0.14, -0.37], [0.33, -0.2], [0.39, 0], [0.33, 0.2], [0.14, 0.37]], i % 2 ? '#ffc24a' : '#ff9a3a', { x, y, n: 22 });
    l.push([x, y, 0.35, 1.2]);
  }
  const G = new T.Group();
  G.add(arma(m, v), halos(l, '#ffb04a', 0.6));
  return G;
}
/** La luna llena, con sus mares y sus cráteres. */
export function lunaLlena() {
  const m = new Modelo(), R = 2;
  m.pon(new T.SphereGeometry(R, 64, 48), '#fff1c4');
  for (const [lon, lat, r, c] of [[-0.5, 0.42, 0.62, '#efd99c'], [-0.1, 0.12, 0.42, '#efd99c'], [0.42, 0.38, 0.4, '#efd99c'], [0.62, -0.02, 0.32, '#efd99c'], [-0.72, -0.18, 0.36, '#efd99c'], [0.1, -0.52, 0.3, '#f4e2ae'], [-0.36, -0.62, 0.2, '#f4e2ae'], [0.56, -0.56, 0.22, '#f4e2ae'], [0.12, 0.72, 0.2, '#f4e2ae'], [0.9, 0.34, 0.18, '#f4e2ae']])
    m.en({ ry: lon }, () => m.en({ rx: -lat }, () => m.pon(new T.SphereGeometry(r, 28, 18), c, { z: R - 0.05, sz: 0.16 })));
  return arma(m);
}
/** El mapa de metas: la brújula de latón, su aguja y la medalla que marca por dónde va el libro. Se miran de frente. */
export function brujula() {
  const m = new Modelo(), R = 2;
  m.cil(R, R * 1.02, 0.5, '#8a5a24', { rx: PI / 2, n: 64 }).pon(new T.TorusGeometry(R - 0.12, 0.24, 16, 72), ORO, { z: 0.24 }).pon(new T.TorusGeometry(R - 0.44, 0.07, 10, 64), '#fff1c4', { z: 0.27 });
  m.cil(R - 0.3, R - 0.3, 0.08, '#14505c', { rx: PI / 2, z: 0.24, n: 64 });
  for (let i = 0; i < 24; i++) { const a = (i / 24) * 2 * PI, g = i % 6 === 0; m.bloque(g ? 0.15 : 0.07, g ? 0.4 : 0.2, 0.07, g ? '#fff4de' : '#7fc4c4', { x: sin(a) * (g ? 1.3 : 1.4), y: cos(a) * (g ? 1.3 : 1.4), z: 0.3, rz: -a, r: 0.02 }); }
  return arma(m);
}
export function aguja() {
  const m = new Modelo(), punta = (y, c, d) => { for (const s of [-1, 1]) { const f = new T.Shape(); f.moveTo(0, 0); f.lineTo(s * 0.4, 0); f.lineTo(0, y); f.closePath(); m.placa(f, 0.16, s < 0 ? c : d, { z: 0.42, bisel: 0.02 }); } };
  punta(1.62, '#ff9a4d', '#ef6426'); punta(-1.62, '#fff6e2', '#bcd9d6');
  m.cil(0.33, 0.36, 0.24, ORO, { rx: PI / 2, z: 0.62, n: 28 }).cil(0.16, 0.18, 0.12, '#14505c', { rx: PI / 2, z: 0.78, n: 22 });
  return arma(m);
}
export function medallaDeRuta() {
  const m = new Modelo(), R = 2, f = new T.Shape();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * PI, k = i % 2 ? 0.58 : 1.24; f[i ? 'lineTo' : 'moveTo'](sin(a) * k, cos(a) * k); }
  f.closePath();
  m.cil(R, R, 0.5, '#e09a2e', { rx: PI / 2, n: 64 }).pon(new T.TorusGeometry(R - 0.2, 0.26, 16, 72), '#fff1cf', { z: 0.22 }).cil(R - 0.36, R - 0.36, 0.08, '#153f52', { rx: PI / 2, z: 0.26, n: 64 }).placa(f, 0.26, ORO, { z: 0.3, bisel: 0.08 });
  return arma(m);
}
/** El aro de las burbujas, con su palito; va en la mano. */
export function aro() {
  const m = new Modelo();
  m.cil(1.3, 1.3, 20, '#ffce5a', { y: -2, n: 9 }).pon(new T.TorusGeometry(5.4, 1.1, 8, 26), '#e8573c', { y: 13.4 });
  return enCapa(arma(m));
}
/** La corona de los Reyes, para la cabeza de un osito. */
export function coronaRey(a = ORO, b = '#c8322a') {
  const m = new Modelo(), n = 40, R = 17;
  for (let i = 0; i < n; i++) { const q = (i / n) * 2 * PI, h = 7 + 6.5 * Math.abs(cos(q * 4)) ** 2.4; m.bloque(2.95, h, 1.5, a, { x: sin(q) * R, y: h / 2, z: cos(q) * R, ry: q, r: 0.4 }); }
  m.pon(new T.TorusGeometry(R, 1.5, 8, 48), '#fff4de', { y: 0.6, rx: PI / 2 });
  for (let i = 0; i < 8; i++) { const q = (i / 8) * 2 * PI; m.esfera(1.9, i % 2 ? b : '#fff4de', { x: sin(q) * (R + 0.2), y: 14.4, z: cos(q) * (R + 0.2), n: 12 }).esfera(1.5, b, { x: sin(q + PI / 8) * (R + 0.9), y: 4.2, z: cos(q + PI / 8) * (R + 0.9), n: 10 }); }
  return arma(m);
}
/** El regalo grande que se carga con las dos manos. */
export function paquete(c = '#d9382f', k = '#ffe08a') {
  const m = new Modelo();
  regalo(m, 0, -9, 0, 25, 18, 17, c, k);
  return enCapa(arma(m));
}
/** Un tamal en su hoja, sobre su plato. */
export function tamal() {
  const m = new Modelo();
  m.torno([[0, 0], [10, 0], [15.5, 2.2], [15, 3], [9.6, 1.2], [0, 1]], '#fff6e2', { n: 30 }).bloque(17, 5.4, 9.4, ['#2f7646', '#5aa65a'], { y: 4, r: 2 });
  for (const x of [-4, 4]) m.bloque(1.1, 5.8, 9.8, '#ffe08a', { x, y: 4, r: 0.4 });
  m.pon(new T.SphereGeometry(1, 10, 6), '#3f8a4c', { x: 9.6, y: 4.4, sx: 4.6, sy: 0.8, sz: 2.6, rz: 0.35 });
  return enCapa(arma(m));
}
/** Todas las piezas, por su nombre. */
export const CALLES = { pinoDePlaza, lunaLlena, brujula, aguja, medallaDeRuta, vaporcito, humito: () => vapor(CASA.x + 3.1, CASA.h + 4.4, CASA.z - 0.6, 9), juguete, aro, coronaRey, paquete, tamal, tambor, mesa, mercado, horno, bicipan, mercadoDiciembre, escuela, aspas, escuelaDiciembre, solar, paredes, techo, jardin, caserio, farolitos, casaDiciembre, alero, trencito, tablon, barquito, pino, caballete, burbujas, globoDelMillon, ruedaDeFaroles };
