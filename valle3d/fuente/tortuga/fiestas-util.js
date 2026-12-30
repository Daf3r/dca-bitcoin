// (837) Con qué se arma una fiesta de la tortuga: lo que se cuelga, lo que flota, lo que se prende y dónde está cada placa del caparazón. La montaña no se toca: todo va encima, sale de la fecha y se guarda al terminar.
import * as T from 'three';
import { MAR, manta, tinta } from './piezas-mar.js';
import { altura, camino } from './terreno.js';
import { ALA_T, PLACAS_T } from './tortuga.js';
import { hecho, mezcla, Modelo, paso, tope } from './util.js';

const { abs, cos, floor, hypot, max, PI, round, sin } = Math;
export const ARO = PI * 2, ORO = '#ffc94d', ROJO = '#d93a32', CREMA = '#fff3e0', VERDEO = '#1c5a3c', MORADO = '#6b3fa0', LILA = '#b48ae0', AZUL = '#2f6fd6', NARANJA = '#ff8a2b';
/** Los colores de una fiesta alegre: papel picado, banderines y lanchas. */
export const TONOS = ['#ff7a2a', '#17a89c', '#ffc22e', '#ef4f8c', '#5cb85c', '#8a5bd0', '#ff5a48', '#3f8fe0'];
const C0 = new T.Color();
export const entre = (a, b, t) => `#${C0.set(a).lerp(new T.Color(b), tope(t)).getHexString()}`;

// ── Cómo entra cada pieza (y cómo se va, al revés). `cuando`, de 0 a 1: a qué altura de la entrada le toca ──
/** Lo de `f` nace en un punto y crece desde ahí. */
export const nace = (m, en, cuando, f) => { const de = m.partes.length, l = m.lu?.length ?? 0; f(); for (const g of m.partes.slice(de)) g.userData.nace = [...en, cuando]; if (m.lu) for (const q of m.lu.slice(l)) q[6] = en; };
/** Lo de `f` se desenrolla: cada punto se ve cuando le toca. `cuando(x, y, z, hueso, i)`. */
export const cae = (m, cuando, f) => { const de = m.partes.length; f(); for (const g of m.partes.slice(de)) g.userData.cae = cuando; };
/** Lo de `f` lleva ese `hueso`: hasta 1.5, tela que se mece; 3, con luz de noche; 7, flota en el agua. */
export const con = (m, h, f) => { const antes = m.hueso; m.hueso = h; f(); m.hueso = antes; };

// ── El caparazón ──
/** Las placas que miran al pueblo, de abajo hacia arriba y de izquierda a derecha: así se encienden. */
export const placas = (z = 4) => PLACAS_T.filter((p) => p.c.z > z && p.c.N.z > 0.05).sort((a, b) => (abs(a.c.y - b.c.y) > 2.4 ? a.c.y - b.c.y : a.c.x - b.c.x));
/** Puntos parejos por la orilla de una placa: `f(x, y, z, i, N)`. */
export function porElFilo(p, cada, f, { k = 0.952, alza = 0.12 } = {}) {
  let s = cada * 0.5, ant = null, i = 0;
  const n = p.M * 3, V = (j) => { const a = p.V(k, p.alto * 0.62, floor(j)), t = j - floor(j), q = a.clone().lerp(p.V(k, p.alto * 0.62, floor(j) + 1), t); q.N = a.N; return q; };
  for (let j = 0; j <= n; j++) {
    const q = V((j / n) * p.M);
    if (ant) s += ant.distanceTo(q);
    ant = q;
    if (s < cada) continue;
    s = 0;
    if (altura(q.x, q.z) <= q.y + 0.5) f(q.x + q.N.x * alza, q.y + q.N.y * alza, q.z + q.N.z * alza, i++, q.N);
  }
}
/** Por la orilla de abajo del caparazón, la de los pétalos. En grados: 0 a la derecha, 90 al frente, 180 a la izquierda; `salta`, lo que queda sobre la cabeza. */
export function porElAla(cada, f, salta = [62, 112]) {
  let s = cada * 0.5, ant = null, i = 0;
  for (const q of ALA_T) {
    if (q.a < -20 || q.a > 200) continue;
    if (ant) { const d = hypot(q.x - ant.x, q.z - ant.z); s += d > 4 ? cada : d; }
    ant = q;
    if (s < cada) continue;
    s = 0;
    if (q.a <= salta[0] || q.a >= salta[1]) f(q.x, q.y, q.z, i++);
  }
}
/** El sendero, de un metro a otro: `f(p, w, i, s)` con el centro, el ancho y los metros andados. */
export function porElSendero(cada, f, { de = 0, a = 1e9 } = {}) {
  let s = 0, u = cada, ant = null, i = 0;
  for (const q of camino) {
    if (ant) { const d = q.p.distanceTo(ant); s += d; u += d; }
    ant = q.p;
    if (s < de || s > a || u < cada) continue;
    u = 0;
    f(q.p, q.w, i++, s);
  }
}
/** De qué lado del sendero cae la ladera: 1 o -1. */
export const afuera = (p, w) => (altura(p.x + w.x * 3, p.z + w.z * 3) < altura(p.x - w.x * 3, p.z - w.z * 3) ? 1 : -1);
/** Dónde pisa algo junto al sendero. Sobre la aleta manda su piel, que va más alta que el terreno. */
export const pisa = (x, z, p, s) => (s > 63 && s < 114 ? max(altura(x, z), p.y - 0.17) : altura(x, z));
/** La normal del suelo en un punto. */
export const normalDe = (x, z, d = 0.6) => new T.Vector3(altura(x - d, z) - altura(x + d, z), 2 * d, altura(x, z - d) - altura(x, z + d)).normalize();

// ── Lo que se cuelga ──
/** Una hoja de tela escrita a mano: posiciones, caras, color (o uno por punto) y cuánto se mueve cada punto. */
export function hoja(m, P, ix, c, H, N) {
  const g = new T.BufferGeometry(), n = P.length / 3;
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setIndex(ix);
  if (N) g.setAttribute('normal', new T.Float32BufferAttribute(Array.from({ length: n }, () => N).flat(), 3)); else g.computeVertexNormals();
  m.pon(g, c, { de: 'tela' });
  const h = m.partes.at(-1).attributes.hueso.array;
  for (let i = 0; i < n; i++) h[i] = (m.hueso > 6 ? 7 : 0.001) + (typeof H === 'number' ? H : H[i]); // lo que va en una lancha flota con ella
}
/** Una cuerda que cuelga entre dos puntos: `f(x, y, z, i, t)` a cada paso. */
export function cuerda(m, a, b, baja, cada, f, { r = 0.03, c = MAR.soga, tramos = 14 } = {}) {
  const en = (t) => [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - baja * 4 * t * (1 - t), mezcla(a[2], b[2], t)], n = max(1, round(hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / cada));
  m.es('soga', () => m.tubo(Array.from({ length: 9 }, (_, i) => en(i / 8)), r, c, { n: 4, tramos, tapas: false }));
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; f(...en(t), i, t); }
}
const DIBUJO = ['1110111 1101011 1011101 1101011 1110111', '1101011 1011101 1110111 1011101 1101011', '1111111 1010101 1101011 1010101 1111111'].map((s) => s.split(' '));
/** Un papel picado: su orilla en ondas y los huecos del dibujo, que son de verdad. Cuelga de (x, y, z), a lo ancho de `dx, dz`; `ox, oz`, lo que se separa abajo. */
export function papelPicado(m, x, y, z, dx, dz, w, h, c, k = 0, ox = 0, oz = 0) {
  const D = DIBUJO[k % 3], NX = 7, NY = 5, P = [], ix = [], H = [];
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const u = i / NX - 0.5, v = j / NY, on = j === NY ? 0.1 * (i % 2) : 0; P.push(x + dx * u * w + ox * v, y - v * h + on * h, z + dz * u * w + oz * v); H.push(v * (ox || oz ? 0.4 : 1)); }
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) if (D[j][i] === '1') { const a = j * (NX + 1) + i, b = a + NX + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
  hoja(m, P, ix, c, H, [-dz, 0.4 * hypot(ox, oz), dx]);
}
/** Un triángulo o una cola de golondrina de tela. */
export function banderin(m, x, y, z, dx, dz, w, h, c, golondrina = false) {
  const p = (u, v) => [x + dx * u * w, y - v * h, z + dz * u * w], P = golondrina ? [...p(-0.5, 0), ...p(0.5, 0), ...p(0.5, 1), ...p(0, 0.74), ...p(-0.5, 1)] : [...p(-0.5, 0), ...p(0.5, 0), ...p(0, 1)];
  hoja(m, P, golondrina ? [0, 3, 1, 1, 3, 2, 0, 4, 3] : [0, 2, 1], c, golondrina ? [0, 0, 1, 0.8, 1] : [0, 0, 1], [-dz, 0, dx]);
}

// ── Lo que se prende y lo que flota ──
/** Una velita en su concha, abierta hacia arriba. `s`, medio ancho. Devuelve dónde queda la llama. */
export function velaEnConcha(m, x, y, z, s = 0.3, c = [MAR.rosa2, MAR.cal], alta = 1) {
  const y1 = 0.24 * s + 0.85 * s * alta;
  m.en({ x, y, z }, () => {
    m.es('concha', () => { for (const d of [false, true]) m.pon(...manta(2, 14, (i, j) => { const a = (j / 14) * ARO, r = [0.12, 0.66, 1][i] * s * (i > 1 ? 1 + 0.09 * cos(a * 7) : 1); return [sin(a) * r * 1.12, [0, 0.12, 0.38][i] * s, cos(a) * r, i === 2 ? c[1] : j % 2 ? c[0] : c[1]]; }, d)); });
    m.cil(0.26 * s, 0.3 * s, 0.85 * s * alta + 0.16 * s, '#fff8e6', { y: 0.12 * s + 0.42 * s * alta, n: 7 });
    con(m, 3, () => m.torno([[0, 0], [0.13 * s, 0.14 * s], [0.12 * s, 0.32 * s], [0, 0.72 * s]], '#ffd98a', { y: y1, n: 6 }));
  });
  return [x, y + y1 + 0.36 * s, z];
}
/** El corte de una boya: las dos orillas de la franja van dobles, para que la pintura termine en raya y no difuminada. */
const PERFIL = [-1.57, -1.05, -0.6, -0.25, -0.24, 0.24, 0.25, 0.6, 1.05, 1.57];
/** Una boya redonda de red: su franja y su ojal. */
export const boya = (m, x, y, z, r, c, c2 = CREMA, n = 9) => (n < 10 ? m.esfera(r, (_x, yy) => (abs(yy) < r * 0.24 ? c2 : c), { x, y, z, n, m: 6 }) : m.torno(PERFIL.map((a) => [cos(a) * r, sin(a) * r]), (_x, yy) => (abs(yy) < r * 0.245 ? c2 : c), { x, y, z, n })).cil(r * 0.2, r * 0.2, r * 0.36, MAR.soga2, { x, y: y + r * 1.08, z, n: 5 });
/** Una flor de pétalos redondos, acostada en la normal que se le dé. `capas`: una, silvestre; tres, un cempasúchil. */
export const flor = hecho('hoja', function flor(m, x, y, z, r, c, cen = ORO, { n = 6, rx = 0, ry = 0, copa = 0.35, capas = 1 } = {}) {
  m.en({ x, y, z, rx, ry }, () => {
    for (let q = 0; q < capas; q++) {
      const R = r * (1 - q * 0.27), h = q * 0.15 * r, P = [0, h, 0], ix = [], g = new T.BufferGeometry(), N4 = n * 4, alza = copa * (1 + q * 0.55);
      // Cada pétalo: el valle, un hombro, la punta y el otro hombro.
      for (let i = 0; i < N4; i++) { const k = [0.5, 0.9, 1, 0.9][i % 4], a = ((floor(i / 4) + [-0.5, -0.3, 0, 0.3][i % 4] + q * 0.5) / n) * ARO; P.push(sin(a) * R * k, h + alza * R * [0.12, 0.82, 1, 0.82][i % 4], cos(a) * R * k); ix.push(0, 1 + i, 1 + ((i + 1) % N4)); }
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
      g.setIndex(ix);
      g.computeVertexNormals();
      const N = g.attributes.normal.array;
      for (let i = 0; i < N.length; i += 3) { N[i] *= 0.4; N[i + 2] *= 0.4; N[i + 1] = abs(N[i + 1]) + 0.6; }
      m.pon(g, (_a, yy) => entre(entre(c, cen, 0.55), c, (yy - h) / (0.7 * alza * R)));
    }
    m.esfera(r * 0.2, cen, { y: r * (0.13 + 0.15 * (capas - 1)), sy: 0.7, n: 6, m: 4 });
  });
});

export { PUNTA } from './saludo.js';
export { altura, camino, MAR, manta, mezcla, Modelo, paso, T, tinta, tope };
