// El paisaje de costa que rodea al pueblo: riñonina (bejuco de playa), uva de playa baja, mangle con sus zancos, piedra de coral, conchas sueltas, zacate de duna, las pozas en gradas por donde baja el agua,
// y lo que hay en el claro de enfrente (tres pilotes, una piedra cerebro, lirios de playa) más la tortuga de arena. Lo que se repite va en instancias; cada forma dice cuánto pesa.
import * as T from 'three';
import { MAR, manta } from './piezas-mar.js';
import { abanico, ronda, sombra } from './casas.js';
import { conNervio, enManta, LAMINA } from './nervios.js';
import { hecho, mezcla, mezclaColor as entre, Modelo, paso, semilla } from './util.js';

const { PI, sin, cos, abs, max, min, hypot, floor } = Math, ARO = PI * 2;
/** Una hoja redonda (de uva o de riñonina): un abanico de `n` triángulos, hundido en el nervio. Mira hacia +y y nace en (0, 0, 0) hacia +z. */
const redondas = new Map();
function redonda(n = 8, muesca = 0) {
  const k = `${n},${muesca}`; if (redondas.has(k)) return redondas.get(k);
  const p = [0, 0.05, 0.42], ix = []; for (let i = 0; i <= n; i++) { const a = -PI + (i / n) * ARO, r = 0.5 * (1 - muesca * max(0, cos(a)) ** 14); p.push(sin(a) * r * 1.06, 0.1 - 0.14 * cos(a) - 0.06 * cos(a * 2), 0.48 + cos(a) * r); if (i < n) ix.push(0, i + 1, i + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); redondas.set(k, conNervio(g, 'hoja', (i) => [0.5 + p[i * 3] / 1.08, min(1, max(0, p[i * 3 + 2] / 0.98))])); return g;
}
/** Lo de adentro de una copa, sin caras: la luz de cada punto es la de una bola. */
function bulto(r) { const g = new T.IcosahedronGeometry(r, 1), p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r, k = 1 + 0.09 * sin(x * 7.1 + 1) * sin(z * 6.3 + y * 5.7); n.setXYZ(i, x, y, z); p.setXYZ(i, x * r * k, y * r * k, z * r * k); } return conNervio(g, 'bulto'); }
/** Un color para el nervio y otro para la orilla de la hoja. */
const nervio = (a, b) => (_x, _y, _z, i) => (i ? b : a);
/** (845) Por donde suben las que anidan en la playa de adelante (anidan-dia.js): ahí no crece nada ni deja sargazo la marea. [x, z, radio] */
export const DONDE_SUBEN = [[12.5, 115.9, 3.2], [17.6, 120.6, 3.9], [18.2, 126.4, 4.4], [15, 133, 4.4]];
/** La riñonina: guías que corren por la arena, hojas redondas partidas en dos y campanas lilas. Mide unos 2.6 m de punta a punta; 330 triángulos. En claro: la instancia le da su verde. */
export function rinonina() {
  const m = new Modelo(), az = semilla(19), G = 6;
  for (let g = 0; g < G; g++) {
    const a = (g / G) * ARO + az() * 0.5, L = 0.95 + az() * 0.5, dobla = (az() - 0.5) * 1.1, en = (t) => { const b = a + dobla * t; return [sin(b) * L * t, 0.0 + 0.02 * sin(t * 9), cos(b) * L * t]; };
    m.tubo([en(0), en(0.5), en(1)], 0.022, '#c9c08a', { n: 3, tramos: 2, tapas: false });
    for (let i = 0; i < 4; i++) { const t = 0.2 + i * 0.25, [x, y, z] = en(t), l = i % 2 ? 1 : -1; m.pon(redonda(8, 0.2), nervio('#fffbe0', i % 3 ? '#ffffff' : '#dfe8d2'), { de: 'hoja', x, y: y - 0.01 + az() * 0.02, z, ry: a + dobla * t + l * (1.0 + az() * 0.5), rx: -0.25 - az() * 0.35, s: 0.5 + az() * 0.15 }); }
  }
  for (let i = 0; i < 3; i++) { const a = i * 1.7 + 0.5, r = 0.35 + 0.22 * i; m.en({ x: sin(a) * r, y: 0.13, z: cos(a) * r, rx: 0.35, rz: (i - 1.5) * 0.15, s: 1.25 }, () => campana(m)); }
  return m.geometria();
}
/** La campana de la riñonina: un embudo lila de cinco lóbulos. 30 triángulos. La instancia tiñe de verde, así que el lila va pasado de rosa. */
function campana(m, C = ['#7a2f9a', '#ff9cff', '#ffd0ff']) { const [g] = manta(2, 10, (i, j) => { const a = (j / 10) * ARO, r = [0.03, 0.12, 0.24][i] * (i === 2 && j % 2 ? 0.88 : 1); return [sin(a) * r, [0, 0.165, 0.2][i], cos(a) * r, '#fff']; }, false); const c = new Float32Array(33 * 3), q = new T.Color(); for (let i = 0; i < 33; i++) { q.set(C[[0, 1, 2][floor(i / 11)]]); if (i > 10) q.multiply(LILA); q.toArray(c, i * 3); } m.pon(enManta(g, 'flor', 2, 10), c); }
const LILA = new T.Color(1.9, 1.0, 2.6); // deshace el verde que pone la instancia
/** El mismo color, visto a través del verde de la instancia: para tallos y raíces. */
const VER = new T.Color('#86ad66'), palo = new Map(), leno = (c) => { if (!palo.has(c)) { const q = new T.Color(c); q.r = min(3, q.r / VER.r); q.g = min(3, q.g / VER.g); q.b = min(3, q.b / VER.b); palo.set(c, q); } return palo.get(c); };
/** Un tubo de madera de color parejo. */
const rama = (m, l, r, c, o) => { const antes = m.partes.length; m.tubo(l, r, '#ffffff', o); const q = leno(c); for (const g of m.partes.slice(antes)) { const a = g.attributes.color.array, p = g.attributes.piel.array; for (let i = 1; i < p.length; i += 4) p[i] = LAMINA.tronco; for (let i = 0; i < a.length; i += 3) { a[i] = q.r; a[i + 1] = q.g; a[i + 2] = q.b; } } };
/** La uva de playa: mata baja y ancha, varios tallos claros y hojas redondas y grandes, unas rojizas; sus racimos morados. Mide 3 × 1.35 m con s = 1; unos 430 triángulos. */
export function uvaBaja(semi = 1, { hojas = 28, ancho = 1.35, alto = 0.98, lados = 9 } = {}) {
  const m = new Modelo(), az = semilla(semi * 7 + 3); for (let i = 0; i < 4; i++) { const a = i * 1.6 + az(); rama(m, [[sin(a) * 0.12, -0.15, cos(a) * 0.12], [sin(a) * 0.4, 0.35, cos(a) * 0.4], [sin(a) * 0.8, 0.72, cos(a) * 0.8]], (t) => 0.075 - 0.035 * t, '#c9ab8c', { n: 4, tramos: 2, tapas: false }); }
  m.pon(bulto(1), ['#55654c', '#93a083'], { de: 'hoja', y: 0.36, sx: ancho * 0.9, sy: alto * 0.76, sz: ancho * 0.85 });
  // Las hojas: en espiral sobre un domo achatado, cada una mirando hacia afuera; adentro se ve la sombra.
  for (let i = 0; i < hojas; i++) { const u = (i + 0.5) / hojas, a = i * 2.39996 + semi, b = 1.52 * u ** 0.62, bulto = 1 + 0.13 * sin(a * 3 + semi), r = sin(b) * ancho * bulto, y = 0.3 + cos(b) * alto * 0.78 * bulto, roja = az() < 0.13; m.en({ x: sin(a) * r * 0.86, y, z: cos(a) * r * 0.84, ry: a }, () => m.pon(redonda(lados), nervio(roja ? '#ffd9a8' : '#fff2c8', roja ? '#ffb28a' : ['#ffffff', '#e6ece0', '#f4fbe6'][i % 3]), { de: 'hoja', rx: b * 0.72 - 0.42 + (az() - 0.5) * 0.4, rz: (az() - 0.5) * 0.4, s: 0.58 + az() * 0.18 })); }
  for (const a of [0.5, 2.7]) for (let i = 0; i < 4; i++) m.pon(new T.OctahedronGeometry(0.075, 0), '#8a5a8f', { x: sin(a) * ancho * 0.9 + (i % 2) * 0.06, y: 0.56 - i * 0.09, z: cos(a) * ancho * 0.86 });
  return m.geometria();
}
/** El mangle: el tronco va en el aire sobre un manojo de raíces en zancos, y la copa es baja y abierta. Mide 2.6 × 2.7 m con s = 1; 640 triángulos. */
export function mangle(semi = 2) {
  const m = new Modelo(), az = semilla(semi * 13 + 5), R = '#a98a78';
  for (let i = 0; i < 8; i++) { const a = (i / 8) * ARO + az() * 0.4, r = 0.72 + az() * 0.45, h = 0.75 + (i % 3) * 0.24; rama(m, [[sin(a) * 0.06, h, cos(a) * 0.06], [sin(a) * r * 0.55, h * 0.92, cos(a) * r * 0.55], [sin(a) * r * 0.93, h * 0.4, cos(a) * r * 0.93], [sin(a) * r, -0.7, cos(a) * r]], (t) => 0.062 - 0.02 * t, i % 2 ? R : '#8f7264', { n: 4, tramos: 5, tapas: false }); }
  rama(m, [[0, 0.7, 0], [0.06, 1.25, 0.02], [-0.05, 1.8, 0]], (t) => 0.13 - 0.05 * t, R, { n: 6, tramos: 3, tapas: false });
  const P = [[0, 2.15, 0, 0.62], [0.72, 1.78, 0.2, 0.52], [-0.7, 1.86, 0.25, 0.54], [0.12, 1.78, 0.68, 0.5], [-0.1, 1.9, -0.66, 0.52]];
  for (const [k, [x, y, z, r]] of P.entries()) { if (k) rama(m, [[0, 1.3, 0], [x * 0.55, y - 0.26, z * 0.55], [x, y, z]], 0.045, R, { n: 4, tramos: 2, tapas: false }); m.pon(bulto(r * 0.98), ['#3c4a3a', '#6f8068'], { de: 'hoja', x, y: y - 0.03, z, sy: 0.5 }); const n = k ? 22 : 27; for (let i = 0; i < n; i++) { const u = (i + 0.4) / n, a = i * 2.4 + k, b = 1.72 * u ** 0.62; m.en({ x: x + sin(a) * sin(b) * r * 0.74, y: y + cos(b) * r * 0.47, z: z + cos(a) * sin(b) * r * 0.74, ry: a + (az() - 0.5) * 0.9 }, () => m.pon(lanza(), ['#ffffff', '#e2ecc8', '#cfe0c4', '#f6f6d2'][i % 4], { de: 'hoja', rx: b * 0.66 - 0.42 + (az() - 0.5) * 0.3, rz: (az() - 0.5) * 0.5, s: 0.5 + az() * 0.13 })); } }
  // Las vainas que cuelgan, y con las que se siembra.
  for (let i = 0; i < 5; i++) { const a = i * 1.3 + 0.4; m.pon(new T.CylinderGeometry(0.018, 0.034, 0.46, 4, 1), '#c9b27a', { x: sin(a) * 0.75, y: 1.45, z: cos(a) * 0.72 }); }
  return m.geometria();
}
/** Una hoja de mangle: lanza ancha de 12 triángulos, doblada en el nervio. */
let lanzaG; const lanza = () => (lanzaG ??= enManta(manta(3, 2, (i, j) => { const w = [0.03, 0.22, 0.2, 0.012][i], s = j - 1, t = [0, 0.32, 0.68, 1][i]; return [s * w, 0.07 * abs(s) + 0.05 * sin(t * PI), t, '#fff']; })[0], 'hoja', 3, 2));
/** Zacate de duna: seis hojas largas que se doblan con el viento. 36 triángulos. */
export function zacate(brizna) { const m = new Modelo(), az = semilla(4); for (let i = 0; i < 6; i++) m.pon(brizna(0.045, 0.62 + az() * 0.42, 0.3 + az() * 0.24), ['#d8c98a', i % 2 ? '#f2e8b0' : '#e8e2a4'], { ry: 0.9 + (i - 2.5) * 0.5 + (i % 2) * 2.4, rx: 0.1 + az() * 0.24, x: (az() - 0.5) * 0.3, z: (az() - 0.5) * 0.3 }); return m.geometria(); }
/** Una concha tirada en la arena, de 28 triángulos. La instancia le da el color. */
export function conchaTirada() { const m = new Modelo(); m.en({ rx: -1.3, y: -0.015, z: 0.1 }, () => m.pon(...manta(2, 14, (i, j) => { const u = (j / 14) * 2 - 1, r = 0.08 + (i / 2) * 0.92, k = cos(u * PI * 7); return [sin(u * 1.2) * r * 0.24, cos(u * 1.2) * r * 0.25, 0.075 * sin(r * 2.7) + 0.012 * k * r, i === 2 ? '#fffaf0' : k > 0 ? '#ffffff' : '#c9b6a8']; }, true))); return m.geometria(); }
/** Piedra de coral: redonda, con poros. 80 triángulos (180 si `fina`). */
export function piedraDeCoral(semi = 1, fina = false) {
  const g = new T.IcosahedronGeometry(1, fina ? 2 : 1), p = g.attributes.position, c = [], q = new T.Color(), m = new Modelo(), f = (x, y, z) => sin(x * 5.1 + semi * 2) * sin(y * 4.7 + semi) * sin(z * 5.3 - semi);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), h = f(x, y, z), k = 0.92 + 0.13 * sin(x * 2.2 + semi) * cos(z * 1.9) - 0.1 * max(0, h); p.setXYZ(i, x * k, max(y * k * 0.74, -0.5), z * k); q.set(h > 0.12 ? '#c9a593' : y > 0.4 ? '#ffffff' : '#f0e2d6').toArray(c, i * 3); }
  // Normales de bola: que se vea gastada por el mar y no facetada.
  const n = g.attributes.normal, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.set(p.getX(i), p.getY(i) * 1.25, p.getZ(i)).normalize(); n.setXYZ(i, v.x, v.y, v.z); } m.pon(g, new Float32Array(c), { de: 'estrella' }); return m.geometria();
}
/** El maguey de playa, de hojas gordas y redondas: 13 hojas de 48 triángulos. */
export function magueyGordo() {
  const m = new Modelo(), az = semilla(14), H = manta(5, 4, (i, j) => { const t = i / 5, a = (j / 4) * PI, w = 0.17 * sin(PI * (0.2 + 0.74 * t)) ** 0.8 * (i === 5 ? 0.1 : 1); return [cos(a) * w, t * 1.2 * (1 - 0.1 * t), t * t * 0.42 - sin(a) * 0.09 * (1 - t * 0.7), '#fff']; })[0]; enManta(H, 'penca', 5, 4);
  const dorso = manta(5, 2, (i, j) => { const t = i / 5, s = 1 - j, w = 0.17 * sin(PI * (0.2 + 0.74 * t)) ** 0.8 * (i === 5 ? 0.1 : 1); return [s * w, t * 1.2 * (1 - 0.1 * t), t * t * 0.42 + 0.035 * (1 - abs(s)) * -1 + 0.012, '#fff']; }, true)[0]; enManta(dorso, 'penca', 5, 2);
  for (let i = 0; i < 13; i++) { const o = { ry: i * 2.4, rx: 0.1 + (i / 13) * 0.92, sx: 1.1, sy: 1.12 - (i / 13) * 0.2 + az() * 0.12, sz: 0.85 }, C = i % 3 ? ['#5f9a84', '#8fc3a4'] : ['#6fa890', '#b4d8b4']; m.pon(H, C, o).pon(dorso, C, o); }
  return m.geometria();
}
/** El maquilishuat de la playa: el viento lo peinó hacia el mar, y así ni su copa ni sus ramas llegan al solar de la biblioteca (856). Copas sueltas, con las ramas a la vista. */
export function peinado() {
  const m = new Modelo(), az = semilla(12); rama(m, [[0, -0.62, 0], [0.01, 0.1, 0], [0.02, 0.6, 0], [0.3, 1.25, 0], [0.8, 1.75, 0.05]], (t) => 0.19 - 0.08 * t, '#b09c86', { n: 7, tramos: 7 });
  for (const [k, [x, y, z, r]] of [[0.35, 2.15, 0.1, 0.5], [1.0, 2.42, 0.22, 0.55], [1.72, 2.2, 0.12, 0.52], [1.3, 2.05, 0.68, 0.46], [1.25, 2.12, -0.55, 0.48], [2.2, 1.88, 0.0, 0.36]].entries()) {
    rama(m, [[0.3 + 0.06 * k, 1.25 + 0.06 * k, 0], [mezcla(0.4, x, 0.6), y - 0.32, z * 0.6], [x, y - 0.06, z]], (t) => 0.075 - 0.035 * t, '#b09c86', { n: 5, tramos: 3, tapas: false });
    m.pon(bulto(r * 0.94), ['#4c5648', '#93a08c'], { x, y: y - 0.02, z, sy: 0.55 }); const n = 34; for (let i = 0; i < n; i++) { const u = (i + 0.4) / n, a = i * 2.4 + k, b = 1.7 * u ** 0.62; m.en({ x: x + sin(a) * sin(b) * r * 0.98, y: y + cos(b) * r * 0.62, z: z + cos(a) * sin(b) * r * 0.98, ry: a }, () => m.pon(redonda(7), nervio('#fff6d6', ['#ffffff', '#dfe6d6', '#f2f6dc'][i % 3]), { rx: b * 0.66 - 0.36 + (az() - 0.5) * 0.4, rz: (az() - 0.5) * 0.5, z: -0.08, s: 0.3 + az() * 0.1 })); }
  }
  return m.geometria().rotateY(1.45).translate(0, 0.42, 0); // por debajo pasan los hermanos camino al patio
}

// ── Las pozas en gradas ──
/** Dónde queda cada poza del estero: [cuánto del cauce, medio ancho, medio fondo, giro]. */
export const GRADAS = [[0.2, 2.5, 1.75, 0.2], [0.36, 2.15, 1.6, -0.35], [0.51, 2.75, 1.85, 0.15], [0.655, 2.3, 1.7, -0.2], [0.79, 2.9, 1.95, 0.1]];
/** Una poza de marea con su labio de piedra de coral, y las piedras del borde. `m`, la piedra; `agua(geo)`, el agua viva; `suelo(x, z)`. */
export const pozasEnGradas = hecho('estrella', function pozasEnGradas(m, agua, cauce, suelo, cuantas = 5) {
  const az = semilla(61), C = ['#f0d6bc', '#e2b9a0', '#fbeedb'];
  for (const [k, [t, A, B, giro]] of GRADAS.slice(0, cuantas).entries()) {
    const p = cauce[floor(t * (cauce.length - 1))].p, [X, Z] = [p.x, p.z], y = p.y + 0.02, onda = (a) => 1 + 0.07 * sin(a * 3 + k * 2) + 0.045 * sin(a * 7 + k), en = (a, r) => { const u = sin(a) * A * onda(a) * r, v = cos(a) * B * onda(a) * r; return [X + u * cos(giro) + v * sin(giro), Z - u * sin(giro) + v * cos(giro)]; };
    // El labio: sube desde la arena, se redondea y baja al agua. Río abajo queda como un muro bajo; río arriba, casi a ras.
    ronda(m, 6, 40, (a, i) => { const [r, h, c] = [[1.5, null, MAR.arena2], [1.24, 0.0, '#dcb497'], [1.13, 0.13, C[0]], [1.05, 0.17, C[2]], [0.98, 0.08, C[2]], [0.93, -0.12, '#bfe9da'], [0.86, -0.3, '#7fd6c6']][i], [x, z] = en(a, r + 0.02 * sin(a * 11)); return [x, h === null ? min(suelo(x, z), y) - 0.35 : max(y + h, i < 3 ? min(suelo(x, z) + 0.03, y + 0.2) : -99), z, c]; });
    const g = new T.CircleGeometry(1, 30).rotateX(-PI / 2), q = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), r = hypot(x, z), a = Math.atan2(x, z), [x1, z1] = r < 1e-5 ? [X, Z] : en(a, 1.0 * r); q.setXYZ(i, x1, y + 0.03, z1); u.setXY(i, r * 0.93, a * 1.4 + k * 3); } agua(g);
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + az() * 0.4, [x, z] = en(a, 1.17 + az() * 0.16), s = 0.24 + az() * 0.3; if (abs(sin(a / 2)) < 0.2) continue; m.pon(piedraDeCoral(i % 3), null ?? ((_x, yy) => (yy > 0.2 ? C[i % 3] : sombra(C[i % 3], 0.86))), { x, y: max(y - 0.02, suelo(x, z)) - 0.04, z, ry: az() * 6, s, sy: s * 0.8 }); }
  }
});
// ── El claro de enfrente ──
/** Tres pilotes de muelle amarrados con soga: donde se paran los pájaros. Las tres puntas quedan donde estaban las ramas del palo seco. */
export const pilotes = hecho('palo', function pilotes(m, [x, z], ramas) {
  m.en({ x, y: -0.06, z }, () => {
    for (const [i, [a, b, c]] of ramas.entries()) {
      const r = [0.17, 0.21, 0.18][i]; m.tubo([[a * 0.62, -0.4, c + (i - 1) * 0.1], [a * 0.85, b * 0.5, c], [a, b - 0.05, c]], (t) => r * (1.08 - 0.12 * t), (_x, y) => (y < 0 ? MAR.tronco2 : [MAR.tronco3, MAR.tronco, '#b99b78'][i]), { n: 9, tramos: 5, tapas: false });
      m.cil(r * 0.9, r * 1.02, 0.12, MAR.cal, { x: a, y: b - 0.02, z: c, n: 10 }).cil(r * 1.12, r * 1.12, 0.16, i === 1 ? MAR.coral : MAR.poza, { x: a, y: b - 0.32, z: c, n: 10 });
      for (let k = 0; k < 5; k++) { const g = k * 1.4 + i; m.esfera(0.07, k % 2 ? '#fbeedb' : '#e2c8b4', { x: a * 0.66 + sin(g) * r, y: 0.12 + (k % 3) * 0.13, z: c + cos(g) * r, n: 6, m: 4 }); }
    }
    for (const [h, k] of [[1.05, 1], [1.28, 1], [1.17, 1]]) m.tubo([[-0.95, h, 0.3], [0, h + 0.03, 0.27], [1.05, h - 0.02, 0.32], [1.1, h, -0.02], [0, h, -0.22], [-0.95, h, 0]], 0.05 * k, MAR.soga, { n: 5, tramos: 18, cerrado: true });
    m.en({ x: 0.32, y: 0.98, z: 0.42, rz: 0.12 }, () => m.esfera(0.19, MAR.coral, { sy: 1.2, n: 10 }).cil(0.2, 0.2, 0.09, MAR.cal, { n: 10 }).cil(0.04, 0.04, 0.16, MAR.soga2, { y: 0.26, n: 5 }));
  });
});
/** La piedra cerebro, en el sitio del tocón: plana por arriba, a la misma altura. */
export const piedraCerebro = hecho('cerebro', function piedraCerebro(m, x, z, alto) {
  m.pon(...manta(8, 56, (i, j) => { const a = (j / 56) * ARO, t = i / 8, s = sin(a * 8 + sin(t * 8) * 1.5), r = i === 8 ? 0.01 : [0.86, 0.9, 0.88, 0.82, 0.72, 0.56, 0.38, 0.2][i], y = [-0.1, 0.16, 0.4, 0.6, 0.72, 0.775, 0.79, 0.79, 0.79][i] * (alto / 0.78); return [x + sin(a) * r * (1 + 0.035 * s), y - (i > 4 ? 0.012 * (1 - s) : 0), z + cos(a) * r * 0.94 * (1 + 0.035 * s), s > 0.1 ? '#f3d8bd' : i > 4 ? '#e2b79c' : '#d6a890']; }, true));
  for (const [a, b, s, c] of [[0.86, 0.5, 0.3, MAR.coral], [-0.8, 0.62, 0.24, MAR.rosa2]]) m.en({ x: x + a, y: 0, z: z + b, rx: -0.9, ry: a }, () => abanico(m, s, [c, MAR.cal]));
});
/** Un lirio de playa, blanco, de pétalos largos y finos. En el sitio y a la altura de cada flor de antes. */
export function lirio(m, { x, y, z, ry = 0, rx = 0.55, c = '#fff8ee', k = 1 }) { m.en({ x, y, z, ry, rx, s: k }, () => { for (let i = 0; i < 6; i++) m.pon(petalo(), [entre(c, '#ffe9b0', 0.3), c], { ry: i * 1.0472 + (i % 2) * 0.12, rx: -0.12 + (i % 2) * 0.1 }); m.torno([[0.02, 0], [0.05, 0.1], [0.12, 0.2], [0.1, 0.19]], (_x, yy) => (yy > 0.15 ? '#fff3c8' : '#cfe0a0'), { n: 8 }); for (let i = 0; i < 3; i++) m.tubo([[0, 0.1, 0], [sin(i * 2.1) * 0.13, 0.32, cos(i * 2.1) * 0.13]], 0.012, MAR.miel, { n: 3, tramos: 1, tapas: false }); }); }
let petaloG; const petalo = () => { if (petaloG) return petaloG; const f = (s) => manta(4, 2, (i, j) => { const t = i / 4, w = 0.062 * sin(PI * (0.14 + 0.8 * t)), l = j - 1; return [l * w, 0.03 + 0.14 * sin(t * 2.2) - 0.1 * t * t + 0.02 * abs(l), 0.03 + t * 0.4, '#fff']; }, s < 0)[0], a = f(1), b = f(-1), g = new T.BufferGeometry(), N = a.attributes.position.count; for (const k of ['position', 'normal']) g.setAttribute(k, new T.Float32BufferAttribute([...a.attributes[k].array, ...b.attributes[k].array], 3)); g.setIndex([...a.index.array, ...[...b.index.array].map((i) => i + N)]); return (petaloG = g); };
/** La mata de lirios: hojas de cinta y las flores de `F` [[x, z, alto], …]. */
export function mataDeLirios(m, F, giro = 0) {
  F.forEach(([a, b, h, , gi], j) => { m.tubo([[a * 0.1, 0, b * 0.1], [a * 0.6, h * 0.55, b * 0.7], [a, h, b]], 0.03, '#8fb878', { n: 5, tramos: 4, tapas: false }); lirio(m, { x: a, y: h, z: b, ry: gi - giro, c: ['#fff8ee', '#ffe3ee', '#fff8ee', '#ffeedd'][j % 4], k: 1.05 }); });
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2, L = 0.75 + (i % 3) * 0.16; for (const s of [1, -1]) m.pon(...manta(4, 2, (q, j) => { const t = q / 4, l = j - 1, w = 0.075 * (1 - t ** 3 * 0.92); return [l * w, L * (1.15 * t - 0.62 * t * t) + 0.03 * abs(l), 0.06 + L * 0.75 * t ** 1.2, i % 2 ? '#7fae6c' : '#9cc27e']; }, s < 0), { ry: a }); }
}
/** El monte donde se meten los animales: uva de playa ancha y tupida alrededor de una caracola vieja, vacía y medio enterrada. No pasa de metro y medio: así no tapa la plaza. */
export function monteDeUva(m, [x, z, k], semi, y) {
  const V = [['#5f8f52', '#9cc070'], ['#6c9a58', '#b0c878'], ['#58895a', '#8fb872']];
  for (const [i, [a, b, s]] of [[-1.35, -0.2, 0.92], [1.3, -0.3, 0.98], [0.1, -0.75, 1.02], [2.15, 0.35, 0.6], [-2.1, 0.45, 0.62]].entries()) { const g = uvaBaja(semi + i, { hojas: 30, lados: 10 }), c = g.attributes.color, q = new T.Color(), va = new T.Color(V[i % 3][1]); for (let j = 0; j < c.count; j++) q.fromBufferAttribute(c, j).multiply(va).toArray(c.array, j * 3); m.pon(g, c.array, { x: x + a * k, y: y - 0.06, z: z + b * k, ry: i * 1.9 + semi, s: s * k }); }
  m.en({ x: x + 0.05 * k, y: y - 0.18, z: z + 0.62 * k, ry: 0.5, s: k }, () => caracolVacio(m));
}
/** Una caracola gigante medio enterrada, de labio rosado. Mide 2.1 × 1.2 m. */
export const caracolVacio = hecho('concha', function caracolVacio(m) {
  m.pon(...manta(22, 14, (i, j) => { const s = i / 22, a = (j / 14) * ARO, g = s < 0.62 ? 0.56 * (s / 0.62) ** 1.15 : 0.56 * (1 - 0.72 * paso(0.62, 1, s)), v = cos(s * 4.6 * ARO - a), nudo = max(0, v) ** 6 * max(0, cos(a * 6)) ** 2 * paso(0.68, 0.5, s), r = 0.015 + g * (1 + 0.1 * v * paso(0.7, 0.5, s) + 0.22 * nudo), boca = paso(0.5, 0.62, s) * paso(1, 0.9, s) * paso(0.3, 0.75, a) * paso(2.2, 1.8, a); return [(s - 0.5) * 2.1, 0.42 + cos(a) * r * 1.02, sin(a) * r, boca > 0.3 ? entre('#f9a596', '#d8685c', boca) : entre(MAR.cal, '#e3b48e', (0.5 - 0.5 * v) ** 2 * 0.9)]; }, true));
  const labio = Array.from({ length: 9 }, (_, i) => { const t = i / 8, s = 0.56 + 0.4 * t; return [(s - 0.5) * 2.1, 0.1 + 0.18 * sin(PI * t), 0.5 + 0.34 * sin(PI * t) ** 0.7 - 0.12 * t]; }); m.tubo(labio, 0.075, '#ffd3c4', { n: 6, tramos: 12 });
});
/** La tortuga de arena que alguien hizo enfrente de la plaza: el lomo lleva conchas por placas, y los ojos son dos piedritas. Mide 4.4 × 0.95 × 3.6 m, mirando a +x. */
export const tortugaDeArena = hecho('seca', function tortugaDeArena(m, suelo = () => 0) {
  const A = ['#cf9f69', '#e2b985', '#b98652'], arena = (x, y, z) => entre(A[2], A[1], 0.3 + 0.5 * paso(0, 0.8, y) + 0.2 * sin(x * 7 + z * 5));
  // El montón: el lomo, y un ruedo de arena removida que lo funde con el piso.
  ronda(m, 7, 36, (a, i) => { const [r, h] = [[1.85, -0.14], [1.62, 0.03], [1.42, 0.12], [1.3, 0.34], [1.05, 0.62], [0.66, 0.82], [0.3, 0.9], [0.01, 0.92]][i], x = sin(a) * r * 1.14, z = cos(a) * r * 0.92 * (1 - 0.1 * sin(a)); return [x, h + suelo(x, z) + (i < 2 ? 0.03 * sin(a * 9) : 0), z, i < 2 ? A[1] : arena(x, h, z)]; });
  const alto = (x, z) => { const r = hypot(x / 1.14, z / 0.92); return r > 1.42 ? 0.1 : [[1.42, 0.12], [1.3, 0.34], [1.05, 0.62], [0.66, 0.82], [0.3, 0.9], [0, 0.92]].reduce((h, [q, y], i, l) => (i && r <= l[i - 1][0] && r >= q ? mezcla(y, l[i - 1][1], (r - q) / (l[i - 1][0] - q)) : h), 0.92); };
  // Las conchas del lomo: una grande en medio, seis alrededor, y piedritas en las juntas y en el filo.
  const pone = (x, z, s, c, g) => { const h = alto(x, z), nx = (alto(x + 0.1, z) - alto(x - 0.1, z)) / 0.2, nz = (alto(x, z + 0.1) - alto(x, z - 0.1)) / 0.2; m.en({ x, y: h + 0.01, z }, () => m.en({ rx: Math.atan(nz) * -1, rz: Math.atan(nx) }, () => m.en({ ry: g, rx: -PI / 2 }, () => m.en({ y: -s * 0.45 }, () => abanico(m, s, c, { n: 2, filas: 4, hondo: 0.22 }))))); };
  pone(0, 0, 0.98, [MAR.poza, MAR.cal], PI / 2); for (let i = 0; i < 6; i++) { const a = (i / 6) * ARO + 0.52; pone(sin(a) * 0.86, cos(a) * 0.74, 0.7, i % 2 ? [MAR.coral, MAR.cal] : [MAR.rosa2, MAR.cal], a); }
  for (let i = 0; i < 26; i++) { const a = (i / 26) * ARO, x = sin(a) * 1.5, z = cos(a) * 1.2; m.esfera(0.105, [MAR.cal, MAR.carey, MAR.cal2, MAR.poza][i % 4], { x, y: 0.2 + suelo(x, z), z, sy: 0.7, n: 7, m: 5 }); }
  // La cabeza y las aletas, de arena alisada.
  m.esfera(0.52, arena, { x: 2.02, y: 0.34 + suelo(2, 0), sx: 1.1, sy: 0.9, sz: 0.94, n: 16 }).esfera(0.36, arena, { x: 1.5, y: 0.26, sy: 0.8, n: 10 });
  for (const s of [-1, 1]) { m.esfera(0.075, MAR.tinta, { x: 2.33, y: 0.5, z: s * 0.3, n: 8 }).esfera(0.1, MAR.cal, { x: 2.29, y: 0.5, z: s * 0.275, n: 8 }); m.esfera(1, arena, { x: 1.05, y: 0.13 + suelo(1, s * 1.5), z: s * 1.5, sx: 0.98, sy: 0.2, sz: 0.36, ry: s * 0.75, n: 14 }).esfera(1, arena, { x: -1.42, y: 0.1, z: s * 1.02, sx: 0.55, sy: 0.17, sz: 0.27, ry: s * -0.7, n: 10 }); }
  m.tubo([[2.5, 0.3, -0.22], [2.58, 0.27, 0], [2.5, 0.3, 0.22]], 0.028, '#8f6844', { n: 4, tramos: 5 });
});
/** Cerca de duna: palitos con dos sogas, para que el viento deje la arena. `l`, los puntos [x, z]. */
export const cercaDeDuna = hecho('palo', function cercaDeDuna(m, l, suelo) { const az = semilla(9), P = l.map(([x, z]) => new T.Vector3(x, 0, z)), c = new T.CatmullRomCurve3(P), n = Math.round(c.getLength() / 0.62), q = c.getSpacedPoints(n); q.forEach((p, i) => { p.y = suelo(p.x, p.z); m.cil(0.045, 0.06, 1.25, i % 3 ? MAR.tronco3 : MAR.tronco, { x: p.x, y: p.y + 0.42, z: p.z, rz: (az() - 0.5) * 0.22, rx: (az() - 0.5) * 0.16, n: 5 }); }); for (const h of [0.42, 0.8]) m.tubo(q.map((p) => [p.x, p.y + h, p.z]), 0.026, MAR.soga2, { n: 3, tramos: n, tapas: false }); });

