// El teleférico: de la orilla de la laguna al hombro de la montaña, por la ladera de la derecha, donde el cable no cruza el sendero, el río
// ni un rótulo. Van dos cabinas a la vez: mientras una sube, la otra baja.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { brillo, halos } from './camino.js';
import { mate } from './materiales.js';
import { CABLE_ARRIBA as ARRIBA, POSTES } from './mundo.js';
import { estatua, pielYLinea } from './osos.js';
import { altura } from './terreno.js';
import { mezcla, Modelo, paso } from './util.js';

const ABAJO = [51.2, 64.6], DX = ABAJO[0] - ARRIBA[0], DZ = ABAJO[1] - ARRIBA[1], LARGO = Math.hypot(DX, DZ), RUMBO = Math.atan2(DX, DZ);
/** Del pie (0) a lo alto (1), con `l` metros hacia un lado. */
const enLinea = (u, l = 0) => [ABAJO[0] - DX * u + (DZ / LARGO) * l, ABAJO[1] - DZ * u - (DX / LARGO) * l];
/** Distancia en planta al cable: ahí no crece nada alto. */
export const alCable = (x, z) => { const u = Math.min(1.1, Math.max(-0.1, ((ABAJO[0] - x) * DX + (ABAJO[1] - z) * DZ) / LARGO ** 2)), [a, b] = enLinea(u); return Math.hypot(x - a, z - b); };

/** ¿Estorba ahí algo de `r` metros de radio y `alto` de alto? Lo de debajo del cable y lo que taparía una estación desde la portada. */
export function estorba(x, _y, z, r, alto) {
  if (alCable(x, z) < (alto > 1.6 ? 2.9 : 0) + r) return true;
  const frente = alto > 1.6 ? 1.2 : 0.4;
  return [[ABAJO, 9], [ARRIBA, 10]].some(([[a, b], delante]) => { const d = z - b; return d > (alto > 1.6 ? -11 : -4.5) && d < delante && Math.abs(x - a * (1 - d / 190)) < 4.4 + r * frente && Math.hypot(x - a, d) < (alto > 1.6 ? delante + 2 : 4.6) + r; });
}

const LADO = 1.62, CAE = 3.9, PISO_A = altura(...ABAJO) + 2.6 /* más bajo, la roja se metía en la ladera al llegar (561) */, PISO_B = altura(...enLinea(1.05)) + 0.35;
/**
 * Los apoyos del cable: [cuánto del recorrido, altura]. En cada estación va parejo un trecho (561): si no, la cabina llegaba por debajo del
 * andén de arriba y lo atravesaba, y a la de abajo llegaba flotando. TORRES dice cuáles llevan torre y PORTICOS, cuáles un pórtico: ahí la cabina pasa por en medio.
 */
const TORRES = POSTES.map((_, i) => i + 2), PORTICOS = [1, POSTES.length + 2], APOYOS = [[0, PISO_A + CAE + 0.1], [2.7 / LARGO, PISO_A + CAE + 0.45], ...POSTES.map(([u, alto]) => [u, altura(...enLinea(u)) + alto]), [1 - 5.6 / LARGO, PISO_B + CAE + 0.1], [1, PISO_B + CAE + 0.1]];
/** (561) En las torres los cables van más abiertos que en las poleas: con lo ancho de las estaciones, la cabina rozaba las patas. */
const ABIERTO = 1.42, ABRE = [1, 1, ...POSTES.map(() => ABIERTO), 1, 1];
function cable(u, l, p = new T.Vector3()) {
  let i = 1;
  while (i < APOYOS.length - 1 && APOYOS[i][0] < u) i++;
  const [a, ya] = APOYOS[i - 1], [b, yb] = APOYOS[i], t = (u - a) / (b - a), [x, z] = enLinea(u, l * mezcla(ABRE[i - 1], ABRE[i], t));
  return p.set(x, mezcla(ya, yb, t) - 4 * t * (1 - t) * (b - a) * LARGO * 0.035, z);
}
/** Por dónde va una cabina: el carro es largo y pasa las poleas de cada torre redondeando la esquina del cable. */
function carro(u, l, p) {
  let x = 0, y = 0, z = 0;
  for (let i = -3; i <= 3; i++) { cable(Math.min(1, Math.max(0, u + (i * 0.45) / LARGO)), l, p); x += p.x / 7; y += p.y / 7; z += p.z / 7; }
  return p.set(x, y, z);
}
/** (561) La estación de abajo, para quien anda por ella: de sus medidas (x a lo ancho, z hacia el valle) al valle; la altura de las tablas y cuánto está girada. */
export const ANDEN = { y: PISO_A + 0.06, ry: RUMBO, x: -LADO, en: (a, b) => [ABAJO[0] + a * Math.cos(RUMBO) + b * Math.sin(RUMBO), ABAJO[1] - a * Math.sin(RUMBO) + b * Math.cos(RUMBO)] };
export const ESTACION = new T.Vector3(ARRIBA[0], PISO_B, ARRIBA[1]);
/** Un punto del cable: 0 abajo, 1 arriba. `lado`: 0, el del medio; -1 y 1, los que llevan cabina. */
export const enElCable = (u, lado = 0) => cable(u, lado * LADO);

const MAD = '#a9683a', MADO = '#6e4026', TEJA = '#1d7f80', FIERRO = '#2b3f4c', CREMA = '#fff4de', ROJO = '#dd4a34';
/** Una estación, con la salida de las cabinas hacia -z. `suelo(x, z)` da la altura del terreno bajo ella, desde su piso. */
export function estacion(m, v, suelo, piedra) {
  const W = 6.4, z0 = -3.5, z1 = 2.7, zm = (z0 + z1) / 2, L = z1 - z0;
  if (piedra) {
    const y0 = Math.min(suelo(-W / 2, z1), suelo(W / 2, z1), suelo(0, z1)) - 0.4;
    m.bloque(W, -y0 - 0.2, L, ['#8f9ea2', '#b9c0b8'], { y: (y0 - 0.2) / 2, z: zm, r: 0.12 });
    // Sillares sueltos en la cara de enfrente.
    for (let i = 0; i < 19; i++) {
      const fila = i < 5 ? 0 : i < 9 ? 1 : i < 14 ? 2 : 3, y = -0.62 - fila * 0.62;
      if (y > y0 + 0.4) m.bloque(0.72 + (i % 3) * 0.16, 0.34, 0.08, i % 2 ? '#a5b0b0' : '#c9ccc0', { x: -2.6 + (i - [0, 5, 9, 14][fila]) * 1.3 + (fila % 2 ? 0.5 : 0), y, z: z1 + 0.02, r: 0.03 });
    }
  } else for (const x of [-W / 2 + 0.3, 0, W / 2 - 0.3]) for (const z of [z0 + 0.3, zm, z1 - 0.3]) {
    const y = Math.min(suelo(x, z) - 0.5, -0.3);
    m.bloque(0.34, -y, 0.34, MADO, { x, y: y / 2, z, r: 0.05 });
  }
  if (!piedra) for (const z of [z0 + 0.3]) for (const s of [-1, 1]) {
    // Las crucetas de los pilotes, solo donde hay altura.
    const h = -suelo(s * 1.45, z);
    if (h > 0.9) for (const g of [-1, 1]) m.bloque(Math.hypot(2.9, h * 0.8), 0.16, 0.14, MADO, { x: s * 1.45, y: -h * 0.5, z: z - 0.1, rz: g * Math.atan2(h * 0.8, 2.9), r: 0.03 });
  }
  // El andén, de tablas, con su canto.
  m.bloque(W + 0.3, 0.2, L + 0.3, MADO, { y: -0.12, z: zm, r: 0.05 });
  for (let i = 0; i < 12; i++) m.bloque(W + 0.1, 0.08, L / 12 - 0.04, i % 2 ? '#c98f56' : '#d5a068', { y: 0.02, z: z0 + (i + 0.5) * (L / 12), r: 0.02 });
  // Barandas a los lados; por enfrente queda libre el paso de las cabinas.
  const baranda = (a, b) => {
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.1));
    for (let i = 0; i <= n; i++) m.bloque(0.13, 0.95, 0.13, MAD, { x: mezcla(a[0], b[0], i / n), y: 0.48, z: mezcla(a[1], b[1], i / n), r: 0.03 });
    for (const y of [0.52, 0.94]) m.bloque(Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.1, 0.09, 0.12, MAD, { x: (a[0] + b[0]) / 2, y, z: (a[1] + b[1]) / 2, ry: Math.atan2(a[1] - b[1], b[0] - a[0]), r: 0.03 });
  };
  for (const s of [-1, 1]) baranda([s * (W / 2 - 0.1), z0 + 0.1], [s * (W / 2 - 0.1), z1 - 0.1]);
  // El techo a dos aguas sobre la polea.
  const H = CAE + 1.35, tz = 0.95, tl = 4.1;
  for (const s of [-1, 1]) for (const z of [-0.75, 2.5]) m.bloque(0.32, H + 0.2, 0.32, MAD, { x: s * 2.95, y: (H + 0.2) / 2, z, r: 0.05 }).bloque(0.5, 0.26, 0.5, MADO, { x: s * 2.95, y: 0.16, z, r: 0.05 });
  for (const z of [-0.75, 2.5]) {
    m.bloque(6.5, 0.3, 0.26, MADO, { y: H, z, r: 0.05 });
    for (const s of [-1, 1]) m.bloque(1.1, 0.18, 0.18, MADO, { x: s * 2.55, y: H - 0.5, z, rz: -s * 0.8, r: 0.03 });
    // El frontón, de tablas claras, con su montaña.
    const f = new T.Shape().moveTo(-3.1, 0).lineTo(3.1, 0).lineTo(0, 1.72).lineTo(-3.1, 0);
    m.placa(f, 0.12, '#f4dfb6', { y: H + 0.12, z: z - 0.06 });
  }
  for (const k of [-1, 1]) {
    const z = k > 0 ? 2.6 : -0.86, a = new T.Shape().moveTo(-1.02, 0).lineTo(-0.3, 0.98).lineTo(0.06, 0.52).lineTo(0.36, 0.82).lineTo(1.02, 0).lineTo(-1.02, 0), b = new T.Shape().moveTo(-0.53, 0.66).lineTo(-0.3, 0.98).lineTo(-0.06, 0.67).lineTo(-0.22, 0.74).lineTo(-0.34, 0.6).lineTo(-0.53, 0.66);
    m.placa(a, 0.05, TEJA, { y: H + 0.24, z: z - (k > 0 ? 0 : 0.05) }).placa(b, 0.03, CREMA, { y: H + 0.24, z: z + (k > 0 ? 0.05 : -0.08) });
  }
  const falda = Math.hypot(3.7, 2.05), incl = Math.atan2(2.05, 3.7);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
    // Cinco hiladas que se montan, como las tejas de la torre.
    const q = (i + 0.5) / 5;
    m.bloque(falda / 5 + 0.14, 0.15, tl + 0.5, i % 2 ? '#1a7274' : '#23908f', { x: s * (3.75 - 3.7 * q), y: H + 0.02 + 2.05 * q, z: tz - 0.08, rz: -s * incl, r: 0.04 });
  }
  m.bloque(0.42, 0.24, tl + 0.7, '#125a5e', { y: H + 2.12, z: tz - 0.08, r: 0.08 });
  // La polea, con sus rayos, y el eje que baja del techo.
  m.pon(new T.TorusGeometry(LADO, 0.13, 8, 40), FIERRO, { y: CAE + 0.1, z: 0.8, rx: Math.PI / 2 });
  for (let i = 0; i < 4; i++) m.bloque(LADO * 2, 0.1, 0.14, '#4b6472', { y: CAE + 0.1, z: 0.8, ry: (i * Math.PI) / 4, r: 0.03 });
  m.cil(0.24, 0.24, 1.6, '#e0a23c', { y: CAE + 0.6, z: 0.8, n: 14 });
  // Un farol colgado de la viga.
  m.cil(0.02, 0.02, 0.5, FIERRO, { x: 2.1, y: H - 0.36, z: 2.62, n: 6 }).cil(0.2, 0.07, 0.16, FIERRO, { x: 2.1, y: H - 0.62, z: 2.62, n: 12 });
  v.esfera(0.17, '#fff3d0', { x: 2.1, y: H - 0.8, z: 2.62, n: 12 });
  return [2.1, H - 0.8, 2.62];
}
/** Una torre: dos patas que se juntan, travesaños y la cruz con sus poleas. */
export function torre(m, y) {
  const C = '#c9553a';
  for (const s of [-1, 1]) for (const z of [-0.62, 0.62]) {
    const b = new T.Vector3(s * 0.86, -0.7, z * 1.5), a = new T.Vector3(s * 0.2, y + 0.5, z * 0.36);
    m.tubo([b.toArray(), a.toArray()], 0.12, C, { n: 7, tramos: 2 });
  }
  for (let i = 1; i < 6; i++) {
    const t = i / 6.4, w = mezcla(0.86, 0.2, t) * 2, d = mezcla(0.93, 0.22, t) * 2, h = mezcla(-0.7, y + 0.5, t);
    for (const s of [-1, 1]) m.bloque(w + 0.1, 0.1, 0.1, C, { y: h, z: (d / 2) * s, r: 0.02 }).bloque(0.1, 0.1, d + 0.1, C, { x: (w / 2) * s, y: h, r: 0.02 });
    if (i < 6) for (const s of [-1, 1]) m.tubo([[-w / 2, h, (d / 2) * s], [w * 0.4, h + (y + 1.2) / 6.4, (d / 2) * 0.84 * s]], 0.05, '#a8432e', { n: 6, tramos: 2 });
  }
  m.bloque(LADO * 2 * ABIERTO + 0.9, 0.3, 0.4, C, { y: y + 0.62, r: 0.06 }).cil(0.2, 0.02, 0.5, '#f0b94e', { y: y + 1.0, n: 12 });
  for (const s of [-1, 1]) {
    m.bloque(0.12, 0.5, 0.12, FIERRO, { x: s * (LADO * ABIERTO + 0.24), y: y + 0.32, r: 0.03 });
    for (const z of [-0.3, 0.3]) m.cil(0.17, 0.17, 0.12, FIERRO, { x: s * (LADO * ABIERTO + 0.12), y: y - 0.02, z, rz: Math.PI / 2, n: 16 });
    m.bloque(0.08, 0.1, 0.8, '#4b6472', { x: s * (LADO * ABIERTO + 0.2), y: y + 0.06, r: 0.02 });
  }
  m.bloque(2.5, 1.2, 2.6, '#aab3ae', { y: -0.72, r: 0.14 });
}
/** Un pórtico: dos postes por fuera de las cabinas, la viga y sus poleas. `y`, la altura del cable; `pies`, la del suelo en cada poste. */
function portico(m, y, pies) {
  const C = '#c9553a', L = 3.62;
  [-1, 1].forEach((s, i) => {
    const alto = y + 0.95 - pies[i];
    m.bloque(0.26, alto + 0.6, 0.26, C, { x: s * L, y: pies[i] + (alto - 0.6) / 2, r: 0.05 }).bloque(0.62, 0.5, 0.62, '#aab3ae', { x: s * L, y: pies[i] + 0.02, r: 0.08 });
    m.bloque(1.25, 0.15, 0.16, C, { x: s * (L - 0.5), y: y + 0.38, rz: -s * 0.8, r: 0.03 });
    m.bloque(0.12, 0.72, 0.12, FIERRO, { x: s * (LADO + 0.24), y: y + 0.42, r: 0.03 });
    for (const z of [-0.3, 0.3]) m.cil(0.17, 0.17, 0.12, FIERRO, { x: s * (LADO + 0.12), y: y - 0.02, z, rz: Math.PI / 2, n: 16 });
    m.bloque(0.08, 0.1, 0.8, '#4b6472', { x: s * (LADO + 0.2), y: y + 0.06, r: 0.02 });
  });
  m.bloque(L * 2 + 0.5, 0.28, 0.32, C, { y: y + 0.86, r: 0.06 });
}
/** Lo que mide una cabina, desde el cable: ancho, fondo y las alturas del piso, del borde y del techo. */
export const CABINA = { W: 2.5, D: 2.3, y0: -CAE + 0.12, y1: -CAE + 1.14, y2: -CAE + 2.12 };
/** Un marco de tablas: por fuera `w` × `d`, de `g` de grueso y `h` de alto, con las esquinas redondeadas. */
function marco(m, w, d, g, h, y, r, color, puerta = 0) {
  if (puerta) {
    // Abierto por delante (la z de la cabina es la -y de la placa): por fuera de un canto al otro, y de vuelta por dentro.
    const a = w / 2, b = d / 2, i = a - g, j = b - g, q = Math.max(0.02, r - g), P = Math.PI;
    const f = new T.Shape().moveTo(puerta, -b).lineTo(a - r, -b).absarc(a - r, -b + r, r, -P / 2, 0).lineTo(a, b - r).absarc(a - r, b - r, r, 0, P / 2).lineTo(-a + r, b).absarc(-a + r, b - r, r, P / 2, P).lineTo(-a, -b + r).absarc(-a + r, -b + r, r, P, P * 1.5).lineTo(-puerta, -b)
      .lineTo(-puerta, -j).lineTo(-i + q, -j).absarc(-i + q, -j + q, q, P * 1.5, P, true).lineTo(-i, j - q).absarc(-i + q, j - q, q, P, P / 2, true).lineTo(i - q, j).absarc(i - q, j - q, q, P / 2, 0, true).lineTo(i, -j + q).absarc(i - q, -j + q, q, 0, -P / 2, true).lineTo(puerta, -j);
    m.placa(f, h, color, { y, rx: -P / 2, curva: 5 });
    return;
  }
  const ruta = (f, a, b, q) => f.moveTo(-a + q, -b).lineTo(a - q, -b).absarc(a - q, -b + q, q, -Math.PI / 2, 0).lineTo(a, b - q).absarc(a - q, b - q, q, 0, Math.PI / 2).lineTo(-a + q, b).absarc(-a + q, b - q, q, Math.PI / 2, Math.PI).lineTo(-a, -b + q).absarc(-a + q, -b + q, q, Math.PI, Math.PI * 1.5);
  const f = ruta(new T.Shape(), w / 2, d / 2, r);
  f.holes.push(ruta(new T.Path(), w / 2 - g, d / 2 - g, Math.max(0.02, r - g)));
  m.placa(f, h, color, { y, rx: -Math.PI / 2, curva: 5 });
}
/** Medio ancho de la puerta. */
export const PUERTA = 0.5;
/** La hoja de la puerta, con su bisagra en el origen: hacia `x`, del ancho del hueco. */
function hoja(color, oscuro) {
  const m = new Modelo('teleferico'), { y0, y1 } = CABINA, w = 2 * PUERTA - 0.03, x = w / 2 + 0.015;
  m.bloque(w, 0.98, 0.08, color, { x, y: y0 + 0.52, z: -0.045, r: 0.02 }).bloque(w, 0.17, 0.05, CREMA, { x, y: y0 + 0.56, z: 0.005, r: 0.015 }).bloque(w, 0.1, 0.2, oscuro, { x, y: y1 - 0.01, z: -0.04, r: 0.03 });
  for (let i = 0; i < 5; i++) m.bloque(w / 5 - 0.015, 0.82, 0.03, i % 2 ? '#f3dfb8' : '#ecd3a4', { x: 0.015 + ((i + 0.5) * w) / 5, y: y0 + 0.53, z: -0.095, r: 0.01 });
  for (const s of [-1, 1]) m.bloque(0.05, 0.84, 0.05, oscuro, { x: x + s * (w / 2 - 0.05), y: y0 + 0.5, z: 0.01, r: 0.01 });
  return m.bloque(0.05, 0.18, 0.06, '#f0b94e', { x: w - 0.14, y: y0 + 0.76, z: 0.03, r: 0.02 });
}
/** La cabina cuelga del origen, que es el cable. `hueca`: por dentro se puede estar (en-cabina.js); si no, abajo es un solo bloque. `puerta`: además se abre
 * (ultimo-viaje.js), y su hoja queda en `userData.hoja`. */
export function cabina(color, oscuro, quienes, hueca = false, alza = 0.12, puerta = 0) {
  const m = new Modelo('teleferico'), v = new Modelo(), { W, D, y0, y1, y2 } = CABINA;
  // El carro con sus dos ruedas y el brazo, que baja por fuera y entra al centro del techo.
  m.bloque(0.2, 0.26, 1.0, FIERRO, { y: 0.12, r: 0.06 });
  for (const z of [-0.36, 0.36]) m.cil(0.18, 0.18, 0.14, '#4b6472', { y: 0.1, z, rz: Math.PI / 2, n: 16 });
  m.tubo([[0, 0.06, 0], [0, -0.5, 0], [0, y2 + 0.36, 0]], 0.085, FIERRO, { n: 9, tramos: 4 }).cil(0.26, 0.16, 0.2, FIERRO, { y: y2 + 0.44, n: 16 });
  // El cuerpo: abajo cerrado y redondeado, arriba abierto entre postes.
  if (hueca) {
    marco(m, W, D, 0.09, 1, y0 + 0.02, 0.24, color, puerta);
    marco(m, W + 0.04, D + 0.04, 0.05, 0.17, y0 + 0.475, 0.25, CREMA, puerta);
    marco(m, W + 0.12, D + 0.12, 0.2, 0.1, y1 - 0.06, 0.26, oscuro, puerta);
    porDentro(m, puerta);
  } else m.bloque(W, 1.02, D, color, { y: (y0 + y1) / 2, r: 0.26 }).bloque(W + 0.04, 0.17, D + 0.04, CREMA, { y: y0 + 0.56, r: 0.07 }).bloque(W + 0.12, 0.12, D + 0.12, oscuro, { y: y1 - 0.02, r: 0.05 });
  for (const s of [-1, 1]) for (const z of [-1, 1]) m.bloque(0.16, 1.06, 0.16, color, { x: s * (W / 2 - 0.12), y: (y1 + y2) / 2, z: z * (D / 2 - 0.12), r: 0.04 });
  m.bloque(W + 0.04, 0.16, D + 0.04, color, { y: y2 - 0.02, r: 0.06 });
  // El techo azul, abombado, con su filo.
  m.pon(new T.SphereGeometry(1, 28, 8, 0, 6.2832, 0, Math.PI / 2), '#2a6fb4', { y: y2 + 0.06, sx: W * 0.64, sy: 0.42, sz: D * 0.65 }).torno([[0, 0], [1, 0], [1.02, 0.05], [1, 0.1], [0, 0.1]], '#1f558e', { y: y2 + 0.01, sx: W * 0.645, sz: D * 0.655, n: 30 });
  // La puerta, con su manija.
  if (!puerta) m.bloque(0.05, 0.84, 0.05, oscuro, { x: 0.42, y: y0 + 0.5, z: D / 2 + 0.01, r: 0.01 }).bloque(0.05, 0.84, 0.05, oscuro, { x: -0.42, y: y0 + 0.5, z: D / 2 + 0.01, r: 0.01 }).bloque(0.05, 0.18, 0.06, '#f0b94e', { x: 0.28, y: y0 + 0.76, z: D / 2 + 0.03, r: 0.02 });
  v.esfera(hueca ? 0.07 : 0.13, '#fff3d0', { y: y2 - (hueca ? 0.22 : 0.16), z: hueca ? FOCO : 0, n: hueca ? 24 : 10 });
  const G = new T.Group(), a = new T.Mesh(m.geometria(), mate()), l = new T.Mesh(v.geometria(), brillo({ vertexColors: true })), [PIEL, LINEA] = pielYLinea(), pieles = [], lineas = [];
  // Las medidas de los osos son de 100 de alto: así el contorno sale del mismo grueso que en los demás.
  const K = 0.018;
  for (const [x, z, alto, ry, tono] of quienes) {
    const [p, c] = typeof tono === 'string' ? estatua(tono) : estatua('chiquitin', ['bufanda', ...tono]), k = alto / 100 / K, M = new T.Matrix4().makeRotationY(ry).scale(new T.Vector3(k, k, k)).setPosition(x / K, (y0 + alza) / K, z / K);
    pieles.push(p.applyMatrix4(M));
    lineas.push(c.applyMatrix4(M));
  }
  a.castShadow = a.receiveShadow = true;
  G.add(a, l);
  if (pieles.length) for (const o of [new T.Mesh(mergeGeometries(pieles), PIEL), new T.Mesh(mergeGeometries(lineas), LINEA)]) { o.scale.setScalar(K); G.add(o); }
  if (puerta) {
    const h = G.userData.hoja = new T.Mesh(hoja(color, oscuro).geometria(), a.material);
    h.position.set(-puerta, 0, D / 2);
    h.castShadow = h.receiveShadow = true;
    G.add(h);
  }
  G.rotation.order = 'YXZ';
  return G;
}

/** Espera en la estación, tarda en llegar, y las dos cosas dos veces: la vuelta entera cabe justo en una hora, y así el minuto en punto la encuentra siempre donde mismo. */
const ESPERA = 6, VIAJE = 34, CICLO = 2 * (ESPERA + VIAJE);
/** Cuánto del camino lleva a los `x` segundos: arranca y frena en tres, sin tirón. */
function camino(x) {
  const a = 3, k = Math.min(VIAJE, Math.max(0, x)), v = 1 / (VIAJE - a), sube = (q) => v * a * (q ** 3 - q ** 4 / 2);
  return k < a ? sube(k / a) : k > VIAJE - a ? 1 - sube((VIAJE - k) / a) : v * (k - a / 2);
}
/** Los tres de la roja: [x, z, alto, giro, los colores de su bufanda], sentados en alto para que se asomen; ninguno toca a otro. */
export const LLENA = [[-0.66, 0.36, 1.5, 0.1, ['#d9382f', CREMA]], [0.66, 0.42, 1.4, -0.12, ['#2f8f5b', CREMA]], [0, -0.44, 1.6, 0, ['#f0a23a', CREMA]]], ASIENTO = 0.37;
/** Dónde va el vecino en la amarilla, y su alto. */
export const SITIO = [-0.5, -0.5], TALLA = 1.66;

/** Por dentro: piso de duelas, tablas en las paredes, el pasamanos de latón y el techo con sus vigas. */
function porDentro(m, puerta = 0) {
  const { W, D, y0, y1, y2 } = CABINA, a = W / 2 - 0.1, b = D / 2 - 0.1, n = 9;
  m.bloque(W - 0.12, 0.1, D - 0.12, MADO, { y: y0 + 0.05, r: 0.03 });
  for (let i = 0; i < n; i++) m.bloque(((W - 0.2) / n) - 0.02, 0.05, D - 0.2, i % 2 ? '#c98f56' : '#d5a068', { x: -a + ((i + 0.5) * (W - 0.2)) / n, y: y0 + 0.105, r: 0.01 });
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const c = i % 2 ? '#f3dfb8' : '#ecd3a4';
      m.bloque(0.04, 0.82, (D - 0.34) / 8 - 0.015, c, { x: s * (a - 0.01), y: y0 + 0.53, z: -b + 0.07 + ((i + 0.5) * (D - 0.34)) / 8, r: 0.01 });
      const x = -a + 0.07 + ((i + 0.5) * (W - 0.34)) / 8;
      if (!puerta || s < 0 || Math.abs(x) > puerta + 0.1) m.bloque((W - 0.34) / 8 - 0.015, 0.82, 0.04, c, { x, y: y0 + 0.53, z: s * (b - 0.01), r: 0.01 });
    }
    // El zócalo, y el pasamanos a la altura de las patitas.
    m.bloque(0.06, 0.12, D - 0.3, MADO, { x: s * (a - 0.04), y: y0 + 0.19, r: 0.015 });
    if (!puerta || s < 0) m.bloque(W - 0.3, 0.12, 0.06, MADO, { y: y0 + 0.19, z: s * (b - 0.04), r: 0.015 });
    else for (const k of [-1, 1]) m.bloque(0.5, 0.12, 0.06, MADO, { x: k * (puerta + 0.27), y: y0 + 0.19, z: b - 0.04, r: 0.015 });
    m.cil(0.028, 0.028, D - 0.44, '#e8b14a', { x: s * (a - 0.12), y: y0 + PASAMANOS, rx: Math.PI / 2, n: 12 });
    for (const z of [-0.7, 0, 0.7]) m.bloque(0.12, 0.05, 0.05, '#c08a30', { x: s * (a - 0.06), y: y0 + PASAMANOS - 0.02, z, r: 0.015 });
  }
  for (let i = 0; i < 7; i++) m.bloque(W - 0.3, 0.03, (D - 0.3) / 7 - 0.02, i % 2 ? '#f6e6c6' : '#efdab0', { y: y2 - 0.115, z: -b + 0.05 + ((i + 0.5) * (D - 0.3)) / 7, r: 0.01 });
  m.bloque(0.12, 0.07, D - 0.28, MAD, { y: y2 - 0.14, r: 0.02 }).cil(0.05, 0.12, 0.06, FIERRO, { y: y2 - 0.19, z: FOCO, n: 14 });
}
/** A qué altura del piso va el pasamanos, y en qué punto de la viga cuelga el foco: en medio, desde la esquina, le quedaba de pompón a quien va al lado. */
export const PASAMANOS = 0.86, FOCO = 0.74;

export function teleferico() {
  const G = new T.Group(), m = new Modelo('teleferico'), v = new Modelo(), focos = [];
  for (const [u, y, giro, piedra] of [[0, PISO_A, RUMBO, true], [1, PISO_B, RUMBO + Math.PI, false]]) {
    const [x, z] = enLinea(u), c = Math.cos(giro), s = Math.sin(giro), alMundo = (a, b) => [x + a * c + b * s, z - a * s + b * c];
    let f;
    m.en({ x, y, z, ry: giro }, () => v.en({ x, y, z, ry: giro }, () => { f = estacion(m, v, (a, b) => altura(...alMundo(a, b)) - y, piedra); }));
    const [fx, fz] = alMundo(f[0], f[2]);
    focos.push([fx, y + f[1], fz]);
  }
  // La escalera de la estación de abajo, hasta el suelo.
  m.en({ x: ABAJO[0], y: PISO_A, z: ABAJO[1], ry: RUMBO }, () => {
    const c = Math.cos(RUMBO), s = Math.sin(RUMBO), suelo = (a, b) => altura(ABAJO[0] + a * c + b * s, ABAJO[1] - a * s + b * c) - PISO_A;
    for (let i = 0; i < 18; i++) {
      const z = 2.98 + i * 0.36, y = -0.12 - i * 0.24, abajo = Math.min(suelo(-2.4, z), suelo(-0.6, z)) - 0.2;
      if (y < abajo) break;
      m.bloque(1.9, y - abajo, 0.42, i % 2 ? '#b9c0b8' : '#a5b0b0', { x: -1.5, y: (y + abajo) / 2, z, r: 0.05 });
    }
    // El andén va en alto: por enfrente también lleva baranda, menos donde está la escalera.
    for (const [a, b] of [[-0.45, 3.1], [-3.1, -2.55]]) {
      const n = Math.max(1, Math.round((b - a) / 1.1));
      for (let i = 0; i <= n; i++) m.bloque(0.13, 0.95, 0.13, MAD, { x: mezcla(a, b, i / n), y: 0.48, z: 2.6, r: 0.03 });
      for (const y of [0.52, 0.94]) m.bloque(b - a + 0.1, 0.09, 0.12, MAD, { x: (a + b) / 2, y, z: 2.6, r: 0.03 });
    }
  });
  for (const i of TORRES) { const [x, z] = enLinea(APOYOS[i][0]), y = altura(x, z); m.en({ x, y, z, ry: RUMBO }, () => torre(m, APOYOS[i][1] - y)); }
  for (const i of PORTICOS) { const [x, z] = enLinea(APOYOS[i][0]); m.en({ x, y: 0, z, ry: RUMBO }, () => portico(m, APOYOS[i][1], [-1, 1].map((s) => altura(...enLinea(APOYOS[i][0], s * 3.62))))); }
  // Los dos cables.
  for (const l of [-LADO, LADO]) m.tubo(Array.from({ length: 61 }, (_, i) => cable(i / 60, l).toArray()), 0.05, '#3a4650', { n: 5, tramos: 90, tapas: false });
  const quieto = new T.Mesh(m.geometria(), mate()), luz = new T.Mesh(v.geometria(), brillo({ vertexColors: true }));
  quieto.castShadow = quieto.receiveShadow = true;
  const AMARILLO = ['#f0b04a', '#b8742a'], ROJA = [ROJO, '#9d2f24'];
  // La roja va llena; en la amarilla va un vecino, y ahí es donde uno se sube (561).
  const cab = [cabina(...ROJA, LLENA, false, ASIENTO), cabina(...AMARILLO, [])], tres = cab[0].children.slice(2);
  G.add(quieto, luz, ...cab, halos(focos.map((f) => [...f, 3]), '#ffb04a', 0.6));
  const INI = 2 / LARGO, FIN = 1 - 2 / LARGO, P = new T.Vector3(), Q = new T.Vector3();
  const tramo = (x) => (x < ESPERA + VIAJE ? camino(x - ESPERA) : 1 - camino(x - 2 * ESPERA - VIAJE));
  let s = 0, anda = false, sola = null, conQuien = '', va = 0, llena = true;
  const pon = (u, t) => cab.forEach((c, i) => {
    // Una sube por un cable mientras la otra baja por el suyo.
    const q = mezcla(INI, FIN, i ? 1 - u : u), mueve = Math.min(1, Math.min(u, 1 - u) * 12);
    c.position.copy(carro(q, i ? LADO : -LADO, P));
    c.rotation.set(0.035 * Math.sin(t * 1.1 + i) * mueve, RUMBO, 0.03 * Math.sin(t * 0.9 + i * 2) * (0.25 + 0.75 * mueve));
  });
  Object.defineProperties(G.userData, Object.getOwnPropertyDescriptors({
    focos, cabinas: cab,
    /** La misma cabina amarilla, hueca, para ir dentro. */
    hueca: () => cabina(...AMARILLO, [], true),
    /** La roja (0) o la amarilla (1), hueca y con puerta que se abre, para subir y bajar a pie (ultimo-viaje.js). */
    conPuerta: (i) => cabina(...(i ? AMARILLO : ROJA), [], true, 0.12, PUERTA),
    /** Quién se ve sentado en cada una, y si llevan la luz encendida. Cuando el teleférico para van vacías y a oscuras. */
    ocupa(roja, amarilla, luz = true) {
      for (const o of tres) o.visible = roja;
      for (const o of sola ?? []) o.visible = amarilla;
      llena = amarilla;
      for (const c of cab) c.children[1].visible = luz;
    },
    /** Si se ve a alguien sentado en la roja y en la amarilla. */
    get sentados() { return [tres.some((o) => o.visible), Boolean(sola?.some((o) => o.visible))]; },
    /** En qué va la amarilla: `sube`, `baja`, `abajo` o `arriba`; cuánto lleva de ese tramo (0 a 1) y cuántos segundos le faltan. */
    get viaje() {
      const m = CICLO / 2, k = s % m, arriba = s < m;
      if (k < ESPERA) return { en: arriba ? 'arriba' : 'abajo', u: k / ESPERA, falta: anda ? ESPERA - k : Infinity };
      return { en: arriba ? 'baja' : 'sube', u: (k - ESPERA) / VIAJE, falta: m - k };
    },
    get anda() { return anda; },
    /** Dónde estará una cabina dentro de `tau` segundos (0, la roja; 1, la amarilla). */
    estara(i, tau, p) { const x = anda ? (s + tau) % CICLO : s, u = tramo(x); return carro(mezcla(INI, FIN, i ? 1 - u : u), i ? LADO : -LADO, p); },
    /** ¿Hay algo del teleférico en el punto `p` dentro de `tau` segundos? Los cables, las torres, las estaciones y la otra cabina. */
    choca(p, tau) {
      const a = ((ABAJO[0] - p.x) * DX + (ABAJO[1] - p.z) * DZ) / LARGO, u = a / LARGO, l = ((p.x - ABAJO[0] + (DX * a) / LARGO) * DZ - (p.z - ABAJO[1] + (DZ * a) / LARGO) * DX) / LARGO;
      if (u > -0.02 && u < 1.02) for (const lado of [-LADO, LADO]) { cable(Math.min(1, Math.max(0, u)), lado, Q); if (Math.abs(Q.y - p.y) < 0.45 && Math.hypot(Q.x - p.x, Q.z - p.z) < 0.45) return true; }
      for (const i of TORRES) { const alto = APOYOS[i][1]; if (Math.abs(u - APOYOS[i][0]) * LARGO < 1.4 && p.y < alto + 1.7 && Math.abs(l) < (p.y > alto - 0.6 ? 3.2 : 1.25)) return true; }
      for (const i of PORTICOS) { const alto = APOYOS[i][1]; if (Math.abs(u - APOYOS[i][0]) * LARGO < 0.7 && Math.abs(l) < 4.2 && p.y < alto + 1.4 && (Math.abs(l) > 3.1 || p.y > alto - 0.4)) return true; }
      // En cada estación, el paso de las cabinas queda libre: entre los postes, por encima de la baranda y por debajo de la polea.
      for (const [q, piso, d] of [[0, PISO_A, -a], [1, PISO_B, a - LARGO]]) if (d > -4 && d < 3.4 && Math.abs(l) < 4.3 && p.y < piso + 7.9 && p.y > piso - 1) {
        const y = p.y - piso, paso = Math.abs(l) < 2.55 && y > 0.9 && y < (d > 2.7 ? CAE + 0.6 : CAE - 0.25), afuera = d < -1.3 && y < CAE && Math.abs(l) < 3.1;
        if (!paso && !afuera) return true;
      }
      this.estara(0, tau, Q);
      return Math.hypot(Q.x - p.x, Q.z - p.z) < 2.1 && p.y < Q.y + 0.6 && p.y > Q.y - 4.3;
    },
    get quien() { return conQuien; },
    /** Quién va en la amarilla: el mismo que te acompaña si te subes. */
    lleva(quien) {
      if (!quien || quien === conQuien) return null;
      conQuien = quien;
      const c = cabina(...AMARILLO, [[...SITIO, TALLA, -Math.PI / 2, quien]]);
      sola?.forEach((o) => { cab[1].remove(o); o.geometry.dispose(); });
      sola = c.children.slice(2);
      for (const o of sola) o.visible = llena;
      cab[1].add(...sola);
      return sola;
    },
    /** `viaja` lo dice el director; si no toca, termina el viaje y espera en la estación. `seg`, los segundos de la hora: todos ven las cabinas en el mismo sitio. */
    mueve(t, dt, viaja, seg = t) {
      const ahora = ((seg % CICLO) + CICLO) % CICLO, espera = ahora < ESPERA;
      if (dt === 0 || !va) { anda = Boolean(viaja); s = anda ? ahora : 0; va = dt === 0 ? 0 : 1; } else if (anda) { s = ahora; if (!viaja && espera) { anda = false; s = 0; } } else if (viaja && espera) { anda = true; s = ahora; }
      pon(tramo(s), t);
    },
  }));
  G.userData.mueve(0, 0, false);
  return G;
}
