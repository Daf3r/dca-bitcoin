// La biblioteca del pueblo (540): los vecinos la levantan en febrero de 2027, una tarde detrás de otra, y se queda. `biblioteca(k)` la arma
// como está después de `k` tardes: el terreno, los cimientos, las paredes hilada por hilada, el techo, la pintura y los libros. Qué tarde es
// lo dice la app (app/static/en-el-pueblo.js); aquí solo se ve. Quienes la trabajan están en `cuadrilla.js`.
import * as T from 'three';
import { brillo, halos, prisma } from './camino.js';
import { mate } from './materiales.js';
import { arco, faldon, maceta, tejado } from './pueblo.js';
import { altura } from './terreno.js';
import { mezclaColor, Modelo, semilla } from './util.js';

const { PI, sin, cos, sqrt, min, max, floor, round, abs } = Math;
/** Dónde está: junto al arranque del sendero, detrás de la librería. `y`, a qué altura queda el piso. */
export const SOLAR = { x: -10.8, z: 81, ry: 0.1, y: 1.02, an: 8.6, al: 5.4 };
export const TERMINADA = 24;
const { an: W, al: D } = SOLAR, H = 3.3, ALTO = 1.85, G = 0.3, HIL = 0.33, F = D / 2;
/** El cuerpo del centro sale un poco y sube en media luna: ahí va la puerta y, encima, el libro abierto. */
const CEN = { w: 2.9, sale: 0.62, hombro: H + 0.42, r: 1.05 }, PTA = { w: 1.5, h: 2.55 }, VEN = { x: 2.86, w: 1.5, h: 1.85, y: 0.82 };
const ANIL = '#4f78c8', ANILO = '#3c5da3', CAL = '#e6d9c1', BLANCO = '#fff4de', MAD = '#a9683a', MADO = '#6e4026', MADC = '#d39a5b', PUERTA = '#b5562c', TIERRA = '#7a563a', TEJA = ['#d9694a', '#cf5a3e', '#e0785a', '#c9563b'];
const LADRILLO = ['#c9774f', '#bf6b45', '#d1845c', '#c4704a'], LOMOS = ['#e8573c', '#ffd05e', '#2f9ba0', '#f58db0', '#fff0d0', '#7fb552', '#8a5fd0', '#f0812e'];

/** Un punto del solar, de sus medidas a las del valle. */
export const enObra = (x, z) => [SOLAR.x + x * cos(SOLAR.ry) + z * sin(SOLAR.ry), SOLAR.z - x * sin(SOLAR.ry) + z * cos(SOLAR.ry)];
/** A qué altura está la tierra ahí, contada desde el piso. */
export const tierra = (x, z) => altura(...enObra(x, z)) - SOLAR.y;
/** Lo sembrado deja libre el solar, su entrada y el lado de los materiales. */
export const enSolar = (x, z, r = 0) => {
  const a = x - SOLAR.x, b = z - SOLAR.z, u = a * cos(SOLAR.ry) - b * sin(SOLAR.ry), v = a * sin(SOLAR.ry) + b * cos(SOLAR.ry);
  return u > -W / 2 - 3 - r && u < W / 2 + 1.4 + r && v > -F - 1.4 - r && v < F + 5.2 + r;
};

/** Media anchura de un hueco en arco a la altura `y`. */
const hueco = ({ w, h, y: y0 = 0 }, y) => { const u = y - y0, r = w / 2; return u < 0 || u > h ? 0 : u < h - r ? r : sqrt(max(0, r * r - (u - h + r) ** 2)); };
/** Media anchura del cuerpo del centro a esa altura. */
const pecho = (y) => (y < CEN.hombro ? CEN.w / 2 : y < CEN.hombro + CEN.r ? sqrt(max(0, CEN.r ** 2 - (y - CEN.hombro) ** 2)) : 0);

/** Una hilada de ladrillos de `a` a `b`, sobre el eje x o el z, con su mezcla. `cuanto`, qué parte de ella está puesta. */
function hilada(m, a, b, y, fijo, eje, n0, cuanto = 1) {
  const L = b - a, n = max(1, round(L / 0.6)), l = L / n, hasta = floor(n * cuanto);
  if (L < 0.12 || !hasta) return;
  const de = (c, largo, alto, grueso, color) => (eje === 'x' ? m.caja(largo, alto, grueso, color, { x: c, y, z: fijo }) : m.caja(grueso, alto, largo, color, { x: fijo, y, z: c }));
  de(a + (hasta * l) / 2, hasta * l - 0.02, HIL, G - 0.05, '#d8cab0');
  for (let i = 0; i < hasta; i++) de(a + (i + 0.5) * l, l - 0.045, HIL - 0.045, G, LADRILLO[(i * 7 + n0 * 3) % 4]);
}
/** Las paredes hasta `r` hiladas (10, el alero; de ahí en adelante, los hastiales y la media luna del centro). */
function ladrillos(m, r) {
  for (let n = 0; n < Math.ceil(r); n++) {
    const y = (n + 0.5) * HIL, k = min(1, r - n), t = n % 2 ? 0 : G;
    if (y < H) {
      const v = hueco(VEN, y);
      for (const s of [-1, 1]) {
        const tramos = v ? [[CEN.w / 2, VEN.x - v], [VEN.x + v, W / 2 - t]] : [[CEN.w / 2, W / 2 - t]];
        for (const [a, b] of tramos) hilada(m, s < 0 ? -b : a, s < 0 ? -a : b, y, F - G / 2, 'x', n, k);
        hilada(m, -F + (G - t), F - (G - t), y, s * (W / 2 - G / 2), 'z', n + s + 1, k);
      }
      hilada(m, -W / 2 + t, W / 2 - t, y, -F + G / 2, 'x', n + 2, k);
    } else for (const s of [-1, 1]) {
      const l = (D / 2) * (1 - (y + HIL / 2 - H) / ALTO);
      if (l > 0.2) hilada(m, -l, l, y, s * (W / 2 - G / 2), 'z', n, k);
    }
    const p = pecho(y), q = hueco(PTA, y);
    if (p) for (const [a, b] of q ? [[-p, -q], [q, p]] : [[-p, p]]) hilada(m, a, b, y, F + CEN.sale - G / 2, 'x', n + 1, k);
    if (y < CEN.hombro) for (const s of [-1, 1]) hilada(m, F - G, F + CEN.sale - G, y, s * (CEN.w / 2 - G / 2), 'z', n, k);
  }
}
const agujero = ({ w, h, y = 0 }, x = 0) => { const r = w / 2, p = new T.Path(); p.moveTo(x - r, y).lineTo(x + r, y).lineTo(x + r, y + h - r).absarc(x, y + h - r, r, 0, PI, false).lineTo(x - r, y); return p; };
/** El contorno del cuerpo del centro. */
function luneta(crece = 0) {
  const s = new T.Shape(), w = CEN.w / 2 + crece, y = CEN.hombro + crece, r = CEN.r + crece;
  s.moveTo(-w, 0).lineTo(-w, y).lineTo(-r, y).absarc(0, CEN.hombro, r, PI - Math.asin(min(1, crece / r)), Math.asin(min(1, crece / r)), true).lineTo(w, y).lineTo(w, 0).lineTo(-w, 0);
  return s;
}
/** Las paredes repelladas. `color(parte)`: el de cada paño (−1, izquierda; 0, centro y fondo; 1, derecha). */
function panos(m, color) {
  for (const s of [-1, 1]) {
    const f = new T.Shape(), a = CEN.w / 2, b = W / 2, [x0, x1] = s < 0 ? [-b, -a] : [a, b], c = color(s), lado = mezclaColor(c, '#6b4a6e', 0.12);
    f.moveTo(x0, 0).lineTo(x1, 0).lineTo(x1, H).lineTo(x0, H).lineTo(x0, 0);
    f.holes.push(agujero(VEN, s * VEN.x));
    m.placa(f, G, c, { z: F - G, curva: 12 });
    m.caja(G, H, D - G, lado, { x: s * (W / 2 - G / 2), y: H / 2, z: -G / 2 });
    m.pon(prisma(D, ALTO, G), lado, { x: s * (W / 2 - G / 2), y: H - 0.001, ry: PI / 2 });
    m.caja(G, CEN.hombro, CEN.sale, mezclaColor(color(0), '#6b4a6e', 0.12), { x: s * (CEN.w / 2 - G / 2), y: CEN.hombro / 2, z: F + CEN.sale / 2 - G });
  }
  m.caja(W, H, G, color(0), { y: H / 2, z: -F + G / 2 });
  const f = luneta();
  f.holes.push(agujero(PTA));
  m.placa(f, G, color(0), { z: F + CEN.sale - G, curva: 18 });
}
/** El marco de un hueco, por fuera: un arco con su grueso. */
function marco(m, { w, h, y = 0 }, x, z, color, g = 0.17, sale = 0.09) {
  const s = new T.Shape(), a = w / 2 + g, r = a;
  s.moveTo(x - a, y).lineTo(x - a, y + h - w / 2).absarc(x, y + h - w / 2, r, PI, 0, true).lineTo(x + a, y).lineTo(x - a, y);
  s.holes.push(agujero({ w, h, y: y + 0.001 }, x));
  m.placa(s, sale, color, { z, bisel: 0.015, curva: 14 });
}
/** Las tejas ya puestas, de abajo arriba, `cuanto` de 0 a 1 en cada faldón ([el de adelante, el de atrás]). */
function tejas(m, cuanto) {
  const az = semilla(1307), a = 0.42, largo = D / 2 + a, alto = ALTO * (largo / (D / 2)), ancho = W + a * 1.5, cols = round(ancho / 0.4), filas = max(3, round(Math.hypot(largo, alto) / 0.55));
  [1, -1].forEach((s, i) => {
    const { g, col } = faldon(ancho, largo, alto, TEJA, az), van = round(filas * cuanto[i]);
    if (!van) return;
    g.setIndex([...g.index.array.slice((filas - van) * cols * 48)]);
    m.en({ y: H - (alto - ALTO) + 0.08, ry: s > 0 ? 0 : PI }, () => m.pon(g, new Float32Array(col)));
  });
}
/** La armazón del techo: solera, tijeras, cumbrera y varas. */
function armazon(m, todo) {
  const a = 0.42, L = Math.hypot(D / 2 + a, ALTO * (1 + a / (D / 2))), an = Math.atan2(ALTO, D / 2);
  for (const z of [-F + 0.15, F - 0.15]) m.bloque(W + 0.5, 0.16, 0.2, MADC, { y: H + 0.05, z, r: 0.03 });
  const n = todo ? 7 : 4;
  for (let i = 0; i < n; i++) {
    const x = -W / 2 + 0.16 + (i * (W - 0.32)) / (n - 1);
    m.bloque(0.13, 0.15, D, MADC, { x, y: H + 0.1, r: 0.03 });
    for (const s of [-1, 1]) m.bloque(0.13, 0.16, L, MAD, { x, y: H + ALTO / 2 - (ALTO * a) / D + 0.02, z: s * (D / 4 + a / 2), rx: s * an, r: 0.03 });
    m.bloque(0.13, ALTO - 0.2, 0.13, MAD, { x, y: H + ALTO / 2, r: 0.03 });
  }
  if (!todo) return;
  m.bloque(W + 0.6, 0.18, 0.16, MADC, { y: H + ALTO + 0.03, r: 0.03 });
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const u = (i + 0.6) / 5.1; m.bloque(W + 0.6, 0.06, 0.12, MADC, { y: H + ALTO - (ALTO + 0.29) * u + 0.13, z: s * (D / 2 + a) * u, rx: s * an, r: 0.02 }); }
}
/** Las piedras de los cimientos, `k` de 0 a 1, y el piso encima cuando están todas. */
function cimientos(m, k) {
  const az = semilla(540), borde = [], paso = 0.62;
  for (const s of [1, -1]) for (let x = -W / 2; x < W / 2 + 0.1; x += paso) if (s < 0 || abs(x) > CEN.w / 2) borde.push([x, s * F, 0]);
  for (const s of [-1, 1]) for (let z = -F; z < F + 0.1; z += paso) borde.push([s * W / 2, z, 1]);
  for (let x = -CEN.w / 2; x < CEN.w / 2 + 0.1; x += paso) borde.push([x, F + CEN.sale, 0]);
  borde.sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  borde.slice(0, Math.ceil(borde.length * k)).forEach(([x, z, g]) => {
    const h = max(0.24, -tierra(x, z) + 0.12), n = max(1, round(h / 0.3));
    for (let i = 0; i < n; i++) m.bloque(paso * (0.9 + az() * 0.16), h / n + 0.03, 0.44 + az() * 0.1, ['#a7a69c', '#b9b5a6', '#95968f', '#c4bda9'][floor(az() * 4)], { x: x + (g ? 0 : (i % 2) * 0.1), y: -h + (i + 0.5) * (h / n), z: z + (g ? (i % 2) * 0.1 : 0), ry: g ? PI / 2 : 0, r: 0.07 });
  });
  if (k < 1) return;
  m.caja(W + 0.1, 1.5, D + 0.1, '#a89f8d', { y: -0.78 }).caja(CEN.w + 0.1, 1.5, CEN.sale + 0.5, '#a89f8d', { y: -0.78, z: F + CEN.sale / 2 - 0.2 });
  m.caja(W - 0.05, 0.05, D - 0.05, '#cfa27a', { y: -0.005 }).caja(CEN.w - 0.05, 0.05, CEN.sale + 0.3, '#cfa27a', { y: -0.005, z: F + CEN.sale / 2 - 0.16 });
}
/** Las gradas de la entrada. */
function gradas(m) {
  for (let i = 0; i < 4; i++) m.bloque(2.5 + i * 0.36, 0.19, 0.42, i % 2 ? '#e3d3ad' : '#d6c6a2', { y: -0.1 - i * 0.175, z: F + CEN.sale + 0.2 + i * 0.32, r: 0.05 }).caja(2.4 + i * 0.36, 0.9, 0.4, '#b9ae98', { y: -0.6 - i * 0.175, z: F + CEN.sale + 0.18 + i * 0.32 });
}
/** El andamio, con su tabla y su escalera, delante de `x`. */
function andamio(m, { x, z, ancho, piso, lado, baja }) {
  // Para pintar basta una tarima baja con sus dos gradas: desde más arriba se llega al techo y no a la pared.
  if (baja) {
    for (const a of [-1, 1]) for (const b of [-1, 1]) { const X = x + a * (ancho / 2 - 0.1), Z = z + b * 0.38, y = tierra(X, Z) - 0.1; m.cil(0.075, 0.085, piso - y, MAD, { x: X, y: (piso + y) / 2, z: Z, n: 8 }); }
    for (const b of [-0.38, 0.38]) m.cil(0.055, 0.055, ancho, MADC, { x, y: piso - 0.16, z: z + b, rz: PI / 2, n: 7 });
    for (const b of [-0.36, 0, 0.36]) m.bloque(ancho + 0.2, 0.08, 0.33, b ? '#cf9558' : '#dba869', { x, y: piso, z: z + b, r: 0.02 });
    for (const [i, k] of [[1, 0.66], [2, 0.33]]) { const X = x + lado * (ancho / 2 + 0.06 + i * 0.34), s = tierra(X, z) - 0.05, alto = (piso - s) * k; m.bloque(0.36, alto, 0.8, i % 2 ? '#c98d4e' : MADC, { x: X, y: s + alto / 2, z, r: 0.03 }); }
    return;
  }
  const lados = [[-ancho / 2, -0.45], [ancho / 2, -0.45], [-ancho / 2, 0.45], [ancho / 2, 0.45]];
  for (const [a, b] of lados) { const y = tierra(x + a, z + b); m.cil(0.075, 0.085, 4.4 - y - 0.2, MAD, { x: x + a, y: (4.2 + y) / 2, z: z + b, n: 8 }); }
  for (const y of [piso, 3.7]) for (const b of [-0.45, 0.45]) m.cil(0.06, 0.06, ancho + 0.5, MADC, { x, y: y - 0.1, z: z + b, rz: PI / 2, n: 7 });
  for (const a of [-1, 1]) m.cil(0.055, 0.055, 1.2, MADC, { x: x + (a * ancho) / 2, y: piso - 0.16, z, rx: PI / 2, n: 7 });
  m.tubo([[x - ancho / 2, piso - 1.8, z + 0.5], [x + ancho / 2, piso - 0.1, z + 0.5]], 0.05, MADC, { n: 6, tramos: 1 });
  for (const b of [-0.3, 0, 0.3]) m.bloque(ancho + 0.4, 0.07, 0.27, b ? '#cf9558' : '#dba869', { x, y: piso, z: z + b, r: 0.02 });
  for (const [a, b] of lados) m.torno([[0.1, -0.09], [0.12, 0], [0.1, 0.09]], '#e8dcc0', { x: x + a, y: piso - 0.08, z: z + b, n: 9 });
  const pie = tierra(x + lado * (ancho / 2 + 0.95), z + 0.2);
  m.en({ x: x + lado * (ancho / 2 + 0.55), y: (piso + 0.5 + pie) / 2, z: z + 0.2, rz: 0.3 * lado }, () => {
    const L = piso + 0.75 - pie;
    for (const s of [-0.24, 0.24]) m.cil(0.05, 0.05, L, MAD, { z: s, n: 7 });
    for (let i = 0; i < 7; i++) m.cil(0.035, 0.035, 0.5, MADC, { y: -L / 2 + 0.25 + (i * (L - 0.45)) / 6, rx: PI / 2, n: 6 });
  });
}
/** Dónde está el andamio con `k` tardes hechas: del lado de quien coloca y, en la pintura, de un paño a otro. `lado`, el de su escalera. Nulo si no hace falta. */
export const andamioDe = (k) => (k < 8 || k > 20 ? null : k < 17 ? { x: 2.9, z: F + 1.3, ancho: 3.1, piso: k < 11 ? 1.2 : 1.95, lado: 1 } : { x: [-2.55, -5.25, -2.55, 0.33][k - 17], z: F + (k % 2 ? 2.52 : 1.9), ancho: 1.7, piso: 0.62, lado: -1, baja: true });
/** El libro abierto de la fachada, en relieve. */
function libro(m, y, z, s = 1) {
  m.en({ y, z, s }, () => {
    for (const l of [-1, 1]) m.en({ x: 0.3 * l, ry: -0.3 * l, rz: 0.06 * l }, () => {
      m.bloque(0.62, 0.74, 0.06, '#e6533a', { x: 0.02 * l, y: -0.03, z: -0.03, r: 0.03 }).bloque(0.56, 0.68, 0.09, '#fffaf0', { r: 0.03 });
      for (const k of [-0.18, -0.06, 0.06, 0.18]) m.caja(0.4, 0.035, 0.02, '#cf8c4e', { y: k, z: 0.05 });
    });
  });
}
/** El rótulo, en un lienzo con la letra de la app. */
function rotulo() {
  const c = Object.assign(document.createElement('canvas'), { width: 512, height: 72 }), k = c.getContext('2d');
  k.textAlign = 'center';
  k.textBaseline = 'middle';
  k.font = '800 54px Bricolage, "Bricolage reserva", sans-serif';
  if ('letterSpacing' in k) k.letterSpacing = '7px';
  k.fillStyle = '#5a2c1c';
  k.fillText('BIBLIOTECA', 259, 39, 490);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  const o = new T.Mesh(new T.PlaneGeometry(2.42, 0.34), mate({ map: t, vertexColors: false, transparent: true, depthWrite: false }));
  o.position.set(0, 3.06, F + CEN.sale + 0.13);
  o.layers.set(1);
  return o;
}
/** Una fila de libros sobre una tabla, de `a` a `b`. */
function fila(m, a, b, y, z, az, alto = 0.42) {
  for (let x = a + 0.06, i = 0; x < b - 0.05; i++) {
    const g = 0.09 + az() * 0.05, h = alto * (0.72 + az() * 0.28);
    m.bloque(g, h, 0.17, LOMOS[floor(az() * 8)], { x: x + g / 2, y: y + h / 2, z, r: 0.015, rz: i % 6 === 5 ? 0.14 : 0 });
    x += g + 0.012;
  }
}
/** Los vidrios, con sus libros en el antepecho, y las dos hojas de la puerta, abiertas de par en par hacia afuera. */
function ventanas(m, v, conLibros, az) {
  for (const s of [-1, 1]) {
    const x = s * VEN.x;
    v.placa(arco(VEN.w, VEN.h), 0.04, '#35707c', { x, y: VEN.y, z: F - 0.24, curva: 14 });
    m.caja(0.07, VEN.h - 0.03, 0.07, BLANCO, { x, y: VEN.y + VEN.h / 2, z: F - 0.15 }).caja(VEN.w, 0.07, 0.07, BLANCO, { x, y: VEN.y + 1.08, z: F - 0.15 });
    m.bloque(VEN.w + 0.62, 0.15, 0.4, BLANCO, { x, y: VEN.y - 0.07, z: F + 0.06, r: 0.04 });
    if (conLibros) { fila(m, x - VEN.w / 2 + 0.08, x - 0.08, VEN.y, F - 0.05, az, 0.6); fila(m, x + 0.1, x + VEN.w / 2 - 0.2, VEN.y, F - 0.05, az, 0.54); }
    // Las de los lados y el ojo de buey del hastial.
    m.en({ x: s * (W / 2), ry: (s * PI) / 2 }, () => v.en({ x: s * (W / 2), ry: (s * PI) / 2 }, () => {
      for (const z of [-1.15, 1.15]) {
        v.caja(1, 1.35, 0.05, '#35707c', { x: z, y: 1.62, z: 0.02 });
        for (const k of [-1, 1]) m.bloque(0.14, 1.5, 0.14, BLANCO, { x: z + k * 0.52, y: 1.62, z: 0.02, r: 0.03 });
        m.bloque(1.3, 0.14, 0.16, BLANCO, { x: z, y: 2.35, z: 0.02, r: 0.03 }).bloque(1.4, 0.14, 0.28, BLANCO, { x: z, y: 0.9, z: 0.04, r: 0.03 }).caja(0.06, 1.35, 0.08, BLANCO, { x: z, y: 1.62, z: 0.03 }).caja(1, 0.06, 0.08, BLANCO, { x: z, y: 1.75, z: 0.03 });
      }
      m.cil(0.42, 0.42, 0.14, BLANCO, { y: H + 0.62, rx: PI / 2, n: 20 });
      v.cil(0.29, 0.29, 0.06, '#3f7480', { y: H + 0.62, z: 0.06, rx: PI / 2, n: 18 });
      m.caja(0.05, 0.56, 0.03, BLANCO, { y: H + 0.62, z: 0.1 }).caja(0.56, 0.05, 0.03, BLANCO, { y: H + 0.62, z: 0.1 });
    }));
  }
  // Por la puerta se ve la luz de adentro y un estante lleno.
  v.placa(arco(PTA.w - 0.02, PTA.h - 0.02), 0.04, '#3f6f78', { z: F + CEN.sale - G - 0.34, curva: 14 });
  for (const s of [-1, 1]) m.en({ x: s * (PTA.w / 2 - 0.05), z: F + CEN.sale - 0.06, ry: s * 1.95 }, () => {
    const l = PTA.w / 2 - 0.05, f = new T.Shape();
    f.moveTo(0, 0).lineTo(-s * l, 0).lineTo(-s * l, PTA.h - 0.03).absarc(-s * l, PTA.h - 0.03 - l, l, PI / 2, s > 0 ? 0 : PI, s > 0).lineTo(0, 0);
    m.placa(f, 0.08, PUERTA, { z: -0.04, curva: 10, bisel: 0.012 });
    for (const [y, h] of [[0.5, 0.62], [1.35, 0.8]]) for (const k of [-0.055, 0.055]) m.bloque(l * 0.58, h, 0.03, mezclaColor(PUERTA, '#3a160a', 0.28), { x: (-s * l) / 2, y: y + 0.05, z: k, r: 0.02 });
    m.esfera(0.05, '#ffd05e', { x: -s * (l - 0.1), y: 1.06, z: 0.09, n: 8 });
  });
  if (conLibros) for (const y of [0.3, 0.92, 1.54]) { m.caja(PTA.w - 0.5, 0.06, 0.24, MADC, { y: y - 0.03, z: F + CEN.sale - G - 0.2 }); fila(m, -0.48, 0.48, y, F + CEN.sale - G - 0.18, az, 0.46); }
}
/** Lo blanco de la fachada: marcos, cornisa, esquinas y el zócalo oscuro. */
function molduras(m) {
  const z = F + CEN.sale;
  marco(m, PTA, 0, z - 0.02, BLANCO, 0.2, 0.12);
  for (const s of [-1, 1]) {
    marco(m, VEN, s * VEN.x, F - 0.02, BLANCO);
    m.bloque(0.26, H - 0.1, 0.1, BLANCO, { x: s * (W / 2 - 0.12), y: H / 2, z: F + 0.02, r: 0.03 });
    const a = CEN.w / 2 + 0.02, b = W / 2 + 0.05;
    m.caja(b - a, 0.62, 0.1, ANILO, { x: (s * (a + b)) / 2, y: 0.31, z: F + 0.01 }).caja(0.1, 0.62, D + 0.1, ANILO, { x: s * (W / 2 + 0.01), y: 0.31 });
    const c = PTA.w / 2 + 0.2, d = CEN.w / 2 + 0.05;
    m.caja(d - c, 0.62, 0.1, ANILO, { x: (s * (c + d)) / 2, y: 0.31, z: z + 0.01 }).caja(0.1, 0.62, CEN.sale, ANILO, { x: s * (CEN.w / 2 + 0.01), y: 0.31, z: F + CEN.sale / 2 });
  }
  m.caja(W + 0.1, 0.62, 0.1, ANILO, { y: 0.31, z: -F });
  // La cornisa que sigue la media luna, y la repisa que separa el libro del rótulo.
  const r = CEN.r + 0.02, y = CEN.hombro + 0.02, p = [[-CEN.w / 2 - 0.08, y, 0], [-r - 0.06, y, 0]];
  for (let i = 0; i <= 10; i++) { const a = PI - (i * PI) / 10; p.push([cos(a) * r, y + sin(a) * r, 0]); }
  p.push([r + 0.06, y, 0], [CEN.w / 2 + 0.08, y, 0]);
  m.en({ z: z - 0.1 }, () => m.tubo(p, 0.11, BLANCO, { n: 8, tramos: 60 }));
  m.esfera(0.17, '#ffce5a', { y: CEN.hombro + CEN.r + 0.22, z: z - 0.1, n: 14 });
  for (const s of [-1, 1]) m.esfera(0.15, BLANCO, { x: s * (CEN.w / 2 - 0.12), y: CEN.hombro + 0.22, z: z - 0.1, n: 12 });
}
/** El tablero del rótulo. */
const tablero = (m) => m.bloque(2.66, 0.5, 0.12, '#f3c766', { y: 3.06, z: F + CEN.sale + 0.04, r: 0.05 }).bloque(2.78, 0.62, 0.08, MADO, { y: 3.06, z: F + CEN.sale + 0.02, r: 0.05 });

// ── Lo que hay alrededor mientras se trabaja ──
const cerro = (m, x, z, r, h, tono) => { const az = semilla(round(x * 90 + z * 7)); m.pon((() => { const g = new T.ConeGeometry(r, h, 18, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = 1 + (az() - 0.5) * 0.16; p.setXYZ(i, p.getX(i) * q, p.getY(i) - (p.getY(i) > h * 0.45 ? h * 0.1 : 0), p.getZ(i) * q); } g.computeVertexNormals(); return g; })(), tono, { x, y: tierra(x, z) + h * 0.4, z }); };
function pila(m, x, z, n, porFila, [l, h, g], tonos, ry = 0) {
  m.en({ x, y: tierra(x, z) + 0.03, z, ry }, () => {
    m.bloque(l * porFila + 0.2, 0.09, g * 2 + 0.2, MADC, { y: 0, r: 0.02 });
    for (let i = 0; i < n; i++) { const f = floor(i / (porFila * 2)), c = i % (porFila * 2); m.caja(l - 0.03, h - 0.02, g - 0.03, tonos[(i * 5 + f) % tonos.length], { x: ((c % porFila) - (porFila - 1) / 2) * l + (f % 2) * 0.05, y: 0.06 + (f + 0.5) * h, z: (floor(c / porFila) - 0.5) * g }); }
  });
}
function carretilla(m, x, z, ry, carga) {
  m.en({ x, y: tierra(x, z), z, ry }, () => {
    m.pon(new T.TorusGeometry(0.24, 0.07, 8, 20), '#3b4450', { x: 0.98, y: 0.3 }).cil(0.06, 0.06, 0.2, '#c9d2d6', { x: 0.98, y: 0.3, rx: PI / 2, n: 8 });
    for (const s of [-1, 1]) m.tubo([[1, 0.3, s * 0.12], [0.3, 0.5, s * 0.3], [-1.05, 0.72, s * 0.36]], 0.045, MAD, { n: 7, tramos: 8 }).tubo([[-0.35, 0.58, s * 0.32], [-0.45, 0.02, s * 0.36]], 0.045, '#3b4450', { n: 6, tramos: 1 });
    // La tolva: cuatro tablas abiertas hacia arriba.
    m.bloque(0.95, 0.07, 0.62, '#2f9ba0', { x: 0.2, y: 0.62, r: 0.02 });
    for (const s of [-1, 1]) m.bloque(1.12, 0.42, 0.06, '#36aab0', { x: 0.2, y: 0.8, z: s * 0.39, rx: s * 0.35, r: 0.02 }).bloque(0.06, 0.42, 0.78, '#36aab0', { x: 0.2 + s * 0.56, y: 0.8, rz: -s * 0.35, r: 0.02 });
    if (carga) m.esfera(0.5, carga, { x: 0.2, y: 0.78, sx: 1.05, sy: 0.5, sz: 0.76, n: 14 });
  });
}
export function bote(m, x, y, z, tono) {
  m.torno([[0, 0], [0.2, 0], [0.22, 0.36], [0.24, 0.38], [0.21, 0.4], [0.19, 0.33], [0, 0.33]], '#d7dde0', { x, y, z, n: 16 }).cil(0.19, 0.19, 0.02, tono, { x, y: y + 0.335, z, n: 16 }).tubo([[x - 0.22, y + 0.36, z], [x - 0.13, y + 0.56, z + 0.05], [x + 0.13, y + 0.56, z + 0.05], [x + 0.22, y + 0.36, z]], 0.015, '#8b9499', { n: 5, tramos: 10, tapas: false });
}
/** Las estacas con su cuerda: de esquina a esquina, por donde va a ir cada pared. */
function estacas(m) {
  const a = W / 2 + 0.5, b = F + 0.5, q = [[-a, -b], [a, -b], [a, b + 0.4], [-a, b + 0.4]];
  q.forEach(([x, z], i) => {
    const y = tierra(x, z), [u, w] = q[(i + 1) % 4], y2 = tierra(u, w);
    m.cil(0.06, 0.03, 1, MADC, { x, y: y + 0.36, z, n: 7 }).cil(0.075, 0.075, 0.12, '#e0452f', { x, y: y + 0.82, z, n: 7 });
    m.tubo([[x, y + 0.6, z], [(x + u) / 2, max((y + y2) / 2 + 0.56, tierra((x + u) / 2, (z + w) / 2) + 0.3), (z + w) / 2], [u, y2 + 0.6, w]], 0.02, '#fff4de', { n: 4, tramos: 14, tapas: false });
  });
}
/** La tabla que dice qué va a haber aquí: una casa con un libro. */
function aviso(m) {
  const x = 7.1, z = F + 0.4, y = tierra(x, z);
  m.en({ x, y, z, ry: -0.12 }, () => {
    for (const s of [-0.62, 0.62]) m.cil(0.065, 0.075, 2.1, MAD, { x: s, y: 0.9, z: -0.1, n: 8 });
    m.bloque(1.85, 1.25, 0.1, MADO, { y: 1.45, r: 0.04 }).bloque(1.7, 1.1, 0.1, '#fff4de', { y: 1.45, z: 0.03, r: 0.04 });
    m.pon(prisma(1.3, 0.4, 0.05), '#d9694a', { y: 1.52, z: 0.1 });
    libro(m, 1.24, 0.11, 0.62);
  });
}

/** La biblioteca después de `k` tardes de trabajo (de 1 a 24). */
export function biblioteca(k) {
  const m = new Modelo(), v = new Modelo(), az = semilla(77), GR = new T.Group(), listo = k >= TERMINADA;
  // Primera semana: el terreno, la zanja y los cimientos.
  if (k <= 5) {
    estacas(m);
    for (let i = 0; i < 26; i++) { const x = (az() - 0.5) * (W + 0.6), z = (az() - 0.5) * (D + 0.6); m.esfera(0.34 + az() * 0.3, i % 2 ? TIERRA : '#8a6446', { x, y: tierra(x, z) - 0.02, z, sy: 0.16, sx: 2.1, sz: 1.5, n: 9 }); }
  }
  if (k >= 3 && k < 5) for (const [x, z, a, b] of [[0, F, W, 0.7], [0, -F, W, 0.7], [-W / 2, 0, 0.7, D], [W / 2, 0, 0.7, D]].slice(0, k === 3 ? 2 : 4)) {
    const n = round(max(a, b) / 0.7);
    for (let i = 0; i <= n; i++) { const u = x + (a > b ? (i / n - 0.5) * a : 0), w = z + (b > a ? (i / n - 0.5) * b : 0), f = [a > b ? 0 : Math.sign(x) * 0.62, a > b ? Math.sign(z) * 0.62 : 0]; m.esfera(0.42, '#4f3626', { x: u, y: tierra(u, w) - 0.02, z: w, sy: 0.14, n: 10 }).esfera(0.3 + az() * 0.12, i % 2 ? TIERRA : '#8f6a4b', { x: u + f[0], y: tierra(u + f[0], w + f[1]) + 0.03, z: w + f[1], sy: 0.6, n: 8 }); }
  }
  if (k >= 4) cimientos(m, k === 4 ? 0.5 : 1);
  if (k >= 6) gradas(m);
  // Segunda semana: las paredes.
  if (k >= 6 && k < 18) ladrillos(m, [1, 2.6, 4.4, 6.2, 8.3, 10.6, 20][min(6, k - 6)]);
  if (k >= 8 && k < 18) {
    // Los moldes de madera que aguantan los arcos hasta que fragua la mezcla.
    if (k >= 9 && k < 15) { marco(m, { ...VEN, w: VEN.w - 0.2, h: VEN.h - 0.1 }, -VEN.x, F - G, MADC, 0.1, G); marco(m, { ...VEN, w: VEN.w - 0.2, h: VEN.h - 0.1 }, VEN.x, F - G, MADC, 0.1, G); marco(m, { ...PTA, w: PTA.w - 0.2, h: PTA.h - 0.1 }, 0, F + CEN.sale - G, MADC, 0.1, G); }
  }
  // Tercera: el techo y el repello.
  if (k >= 13 && k < 17) armazon(m, k >= 14);
  if (k === 15) tejas(m, [0.45, 0.7]);
  if (k === 16) tejas(m, [0.8, 1]);
  if (k >= 17) m.en({ y: H - 0.02 }, () => tejado(m, W, D, ALTO, { semi: 13, tonos: TEJA }));
  // Cuarta: la pintura, los marcos, los vidrios, los libros y el rótulo.
  if (k >= 18) panos(m, (p) => (k >= 21 + (p > 0 ? 0 : p < 0 ? -2 : -1) ? ANIL : CAL));
  if (k >= 22) { molduras(m); ventanas(m, v, k >= 23, az); }
  if (listo) {
    tablero(m);
    GR.add(rotulo());
    libro(m, CEN.hombro + 0.36, F + CEN.sale + 0.07, 0.98);
    for (const [x, z, s] of [[-1.95, F + 1.05, 0.95], [1.95, F + 1.05, 0.95], [-W / 2 + 0.3, F + 0.75, 0.75], [W / 2 - 0.3, F + 0.75, 0.75]]) maceta(m, x, tierra(x, z) + 0.02, z, s, az);
    // La banca para leer al sol, con un libro que alguien dejó.
    m.en({ x: -2.95, y: tierra(-2.95, F + 1.5), z: F + 1.5 }, () => {
      for (const q of [0, 1]) m.bloque(1.9, 0.1, 0.24, '#c07a42', { y: 0.6, z: -0.14 + q * 0.28, r: 0.03 }).bloque(1.9, 0.22, 0.08, '#c07a42', { y: 0.92 + q * 0.3, z: -0.36 - q * 0.06, rx: -0.18, r: 0.03 });
      for (const s of [-1, 1]) m.bloque(0.12, 0.6, 0.58, '#22323f', { x: s * 0.72, y: 0.3, z: -0.02, r: 0.03 }).bloque(0.1, 0.95, 0.1, '#22323f', { x: s * 0.72, y: 0.9, z: -0.41, rx: -0.16, r: 0.03 });
      m.bloque(0.4, 0.09, 0.3, '#e8573c', { x: 0.4, y: 0.7, z: 0.02, ry: 0.4, r: 0.02 }).bloque(0.36, 0.06, 0.27, '#fffaf0', { x: 0.4, y: 0.71, z: 0.025, ry: 0.4, r: 0.02 });
    });
    // Las losas que llegan al sendero.
    for (let i = 0; i < 6; i++) { const x = 0.15 + i * i * 0.065 + sin(i * 1.7) * 0.16, z = F + 2.35 + i * 0.94; m.bloque(1.25, 0.2, 0.72, i % 2 ? '#e3d3ad' : '#d3c19a', { x, y: tierra(x, z) - 0.02, z, ry: sin(i * 2.3) * 0.16, r: 0.07 }); }
  } else {
    aviso(m);
    if (k >= 2 && k <= 18) { cerro(m, -W / 2 - 1.7, 0.4, 1.25, 0.95, ['#c9a874', '#e2c48f']); carretilla(m, -W / 2 - 1.4, -0.9, 0.3, k < 19 ? '#d8b884' : ''); }
    if (k >= 2 && k <= 14) for (let i = 0; i < 9; i++) m.bloque(3.4, 0.09, 0.3, i % 2 ? '#d39a5b' : '#c98d4e', { x: -W / 2 - 1.5, y: tierra(-W / 2 - 1.5, -F - 0.1) + 0.12 + floor(i / 3) * 0.1, z: -F + 0.1 + (i % 3) * 0.33, ry: (i % 4) * 0.03, r: 0.02 });
    if (k >= 2 && k <= 5) for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.24 * sqrt(i); m.pon(new T.DodecahedronGeometry(0.27, 0), ['#a7a69c', '#b9b5a6', '#95968f'][i % 3], { x: -W / 2 - 2 + cos(a) * r, y: tierra(-W / 2 - 2, F + 2.1) + 0.16 + (i < 5 ? 0.28 : 0), z: F + 2.1 + sin(a) * r, ry: a, sy: 0.8 }); }
    if (k >= 5 && k <= 11) pila(m, -W / 2 - 2.1, F + 2.1, 48 - max(0, k - 6) * 7, 4, [0.42, 0.2, 0.3], LADRILLO, 0.16);
    if (k >= 5 && k <= 18) for (const [x, y, r] of [[0, 0.2, 0.1], [0.75, 0.2, -0.1], [0.36, 0.5, 0.05]].slice(0, k < 12 ? 3 : 2)) m.bloque(0.72, 0.32, 0.46, '#e9e0cc', { x: -4.1 + x, y: tierra(-3.7, F + 1) + y, z: F + 1, ry: r, r: 0.12 });
    if (k >= 13 && k <= 15) pila(m, -W / 2 - 2.1, F + 2.1, 40 - (k - 13) * 14, 5, [0.36, 0.2, 0.42], TEJA, 0.1);
    if (k >= 18 && k <= 22) [[4.3, 2.35, ANIL], [4.85, 2.7, '#fffaf0'], [4.2, 2.85, ANILO]].forEach(([x, z, c]) => bote(m, x, tierra(x, F + z), F + z, c));
    const a = andamioDe(k);
    if (a) andamio(m, a);
    if (k === 23) for (const [x, z] of [[3.1, 1.5], [3.95, 1.6], [3.5, 2.15]]) m.en({ x, y: tierra(x, F + z), z: F + z, ry: x }, () => { m.bloque(0.72, 0.5, 0.52, '#c98d4e', { y: 0.26, r: 0.03 }); fila(m, -0.3, 0.3, 0.36, 0, az, 0.34); });
  }
  const pared = new T.Mesh(m.geometria(), mate());
  pared.castShadow = pared.receiveShadow = true;
  GR.add(pared);
  if (v.partes.length) GR.add(new T.Mesh(v.geometria(), brillo({ vertexColors: true })));
  GR.position.set(SOLAR.x, SOLAR.y, SOLAR.z);
  GR.rotation.y = SOLAR.ry;
  if (!v.partes.length) return GR;
  // Los resplandores van en las medidas del valle, no en las de la casa: así se apagan con sus ventanas, también la noche que se va la luz.
  const casa = new T.Group(), hal = [[0, 1.5, F + 1.1, 3], [-VEN.x, 1.7, F + 0.4, 2.2], [VEN.x, 1.7, F + 0.4, 2.2]].map(([x, y, z, r]) => { const [a, b] = enObra(x, z); return [a, SOLAR.y + y, b, r]; });
  casa.add(GR, halos(hal, '#ffb04a', 0.42));
  return casa;
}

/** El solar en el valle: `pon(k)` lo deja como está hoy. */
export function solar() {
  const G = new T.Group();
  let van = 0;
  return {
    grupo: G,
    /** @param {number} [k] cuántas tardes de trabajo lleva; 0, aún no hay nada */
    pon(k = 0) {
      if (k === van) return false;
      van = k;
      for (const o of [...G.children]) { o.removeFromParent(); o.traverse((h) => { h.geometry?.dispose(); h.material?.map?.dispose(); h.material?.dispose(); }); }
      if (k > 0) G.add(biblioteca(k));
      return true;
    },
    get van() { return van; },
  };
}
