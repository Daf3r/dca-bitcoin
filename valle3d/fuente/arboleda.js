// (868) Los árboles, rama por rama y hoja por hoja, en vez de conos lisos y de bolas: el pino con sus ramas en pisos, el árbol redondo con su copa de hojas y el que florece.
// Cada especie es una sola forma que se repite (vegetacion.js: `siembra`) y pesa menos que la de antes. El mundo remendado trae los suyos (remiendo/arboleda.js).
import * as T from 'three';
import { hojasMate } from './pueblo.js';
import { DE_CUENTO } from './mundo.js';
import { mezcla, mezclaColor, Modelo, semilla } from './util.js';

const { PI, cos, sin, sqrt, max, min, hypot } = Math, A = new T.Color(), B = new T.Color();
/** Muchas hojas en una sola pieza. Cada una es un rombo doblado por el nervio: un lado le da al sol y el otro queda a la sombra. */
export class Hojas {
  P = []; N = []; C = []; I = [];
  /** `o`: de dónde nace; `d`, hacia dónde crece; `n`, hacia dónde mira; `dobla`, cuánto se le caen los lados; `tonos`: [raíz, punta]. */
  hoja(o, d, n, largo, ancho, dobla, [r, p]) {
    const l = [n[1] * d[2] - n[2] * d[1], n[2] * d[0] - n[0] * d[2], n[0] * d[1] - n[1] * d[0]], b = this.P.length / 3;
    const a = A.set(r).toArray(), q = B.set(p).toArray();
    for (const [u, w] of [[0, 0], [1, 0], [0.5, 1], [0.5, -1]]) for (let i = 0; i < 3; i++) {
      this.P.push(o[i] + d[i] * largo * u + l[i] * ancho * w - (w ? n[i] * dobla : 0)); this.N.push(n[i] + l[i] * w * 1.1);
      this.C.push(mezcla(a[i], q[i], u));
    }
    this.I.push(b, b + 1, b + 2, b, b + 3, b + 1);
    return this;
  }
  en(m) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.N, 3)); g.setIndex(this.I);
    return m.pon(g, new Float32Array(this.C));
  }
}
/** Las hojas de una mata, repartidas en espiral de arriba abajo. `pon(i, o, d, n, luz)`: de dónde nace, hacia dónde crece y mira, y cuánta luz le toca; `sale`, si esa queda a la vista. */
function reparte(k, az, abajo, chato, r, pon, sale = null) {
  for (let i = 0; i < k; i++) {
    const v = 1 - (1 - abajo) * ((i + 0.5) / k), a = i * 2.4 + az() * 0.8, c = sqrt(max(0, 1 - v * v)), X = cos(a) * c, Z = sin(a) * c, e = r * (0.86 + az() * 0.1), o = [X * e, v * e * chato, Z * e];
    if (sale && !sale(o)) continue;
    // Hacia abajo por la mata, un poco de lado y un poco hacia afuera, como las tejas de un techo.
    const g = (az() - 0.5) * 1.9, C1 = cos(g), S1 = sin(g), d = [C1 * X * v - S1 * Z + X * 0.13, -C1 * c + v * 0.13, C1 * Z * v + S1 * X + Z * 0.13], L = hypot(...d), s = d.map((w) => w / L);
    const w = [X + (az() - 0.5) * 0.3, v + 0.3, Z + (az() - 0.5) * 0.3], k1 = w[0] * s[0] + w[1] * s[1] + w[2] * s[2], u = w.map((t, j) => t - s[j] * k1), M = hypot(...u) || 1;
    pon(o, s, u.map((j) => j / M), min(1, max(0, 0.42 + v * 0.5 + (az() - 0.5) * 0.55)));
  }
}
const bolas = [];
/** El bulto oscuro de adentro de una copa: hace la sombra y tapa los huecos. */
const bulto = (m, x, y, z, r, tonos, n, chato) => {
  if (!bolas[n]) { const g = bolas[n] = new T.IcosahedronGeometry(1, n), p = g.attributes.position; g.setAttribute('normal', p.clone()); }
  m.pon(bolas[n], tonos, { x, y, z, sx: r, sy: r * chato, sz: r, ry: x * 5 + z });
};
/**
 * Una copa hecha de matas: `matas`, [x, y, z, radio]…; las hojas caen unas sobre otras, claras donde les da el sol y oscuras por debajo, y la que quedaría dentro de otra mata no se hace.
 * `n`, hojas por metro cuadrado; `talla`, lo que mide una; `tonos`, [sombra, media, sol].
 */
export function copa(m, matas, az, { n = 34, talla = 0.4, ancho = 0.36, tonos = ['#6d7d6d', '#c3cdc0', '#ffffff'], fino = 0, sombra = false, abajo = -0.5, chato = 0.84 } = {}) {
  const h = new Hojas(), D = tonos.map((c) => new T.Color(c)), q = new T.Color();
  for (const [x, y, z, r] of matas) {
    bulto(m, x, y, z, r * 0.88, [tonos[0], tonos[1]], fino, chato);
    reparte(Math.round(n * r * r * 4), az, abajo, chato, r, ([a, b, c], d, u, luz) => {
      q.copy(D[0]).lerp(D[1], min(1, luz * 2)); if (luz > 0.5) q.lerp(D[2], luz * 2 - 1);
      const punta = `#${q.getHexString()}`, t = talla * (0.75 + az() * 0.5); q.lerp(D[0], 0.5);
      h.hoja([x + a, y + b, z + c], d, u, t, t * ancho, t * 0.12, [`#${q.getHexString()}`, punta]);
    }, ([a, b, c]) => !matas.some(([p, s, t, w]) => (p !== x || s !== y || t !== z) && hypot(x + a - p, (y + b - s) / chato, z + c - t) < w * 0.93));
  }
  if (sombra) h.en(m); else m.pegado(() => h.en(m)); // si no, la sombra la hace el bulto
}
const matas = [];
/** Una mata suelta de radio `r`, la de los jardines, las macetas y los arcos: cinco formas grandes y cinco `chica`. `colores`: uno solo o [sombra, sol]. */
export function follaje(m, x, y, z, r, colores, semi = 0, chica = false) {
  semi = (Math.abs(semi) % 5) + (chica ? 5 : 0);
  if (!matas[semi]) {
    const b = new Modelo(), h = new Hojas(), az = semilla(semi + 40), L = []; // la luz de cada punto, en ocho pasos: así un color se mezcla ocho veces y no cien
    b.detalle = 1; bulto(b, 0, 0, 0, 0.9, '#fff', 0, 0.84);
    const { position: P } = b.partes[0].attributes, k = P.count;
    for (let i = 0; i < k; i++) L.push(Math.round(max(0, P.getY(i) * 0.4 + 0.3) * 7));
    reparte(chica ? 30 : 80, az, -0.6, 0.84, 1, (o, d, n, luz) => { const t = (chica ? 0.62 : 0.44) * (0.75 + az() * 0.5), a = Math.round(luz * 7); h.hoja(o, d, n, t, t * 0.46, t * 0.12, ['#fff', '#fff']); L.push(a >> 1, a, (a * 0.8) | 0, (a * 0.8) | 0); });
    h.en(b); matas[semi] = { g: b.geometria(0), L };
  }
  const [a, b] = [colores].flat(), { g, L } = matas[semi], T0 = Array.from({ length: 8 }, (_, i) => mezclaColor(b ? a : mezclaColor(a, '#1c3a2a', 0.45), b ?? a, i / 7));
  m.pon(g, (_x, _y, _z, i) => T0[L[i]], { x, y, z, s: r, ry: semi * 1.3 });
}
/** Un pino: el tronco, el corazón en sombra y seis pisos de ramas que se vencen por su peso. En el reino, un abeto: más delgado y más alto. */
export function pino(n = 9, hondo = 0.1, tonos = [['#2a5c42', '#8cc79b'], ['#24523c', '#79b78c'], ['#2a5c42', '#8cc79b']]) {
  const m = new Modelo(), az = semilla(9), h = new Hojas(), flaco = DE_CUENTO ? 0.84 : 1, alto = DE_CUENTO ? 1.1 : 1, K = n > 8 ? 6 : 5;
  m.cil(0.17, 0.11, 0.9 + hondo, '#6b4630', { y: 0.45 - hondo / 2, n: 5, abierto: true });
  m.pon(new T.ConeGeometry(0.6 * flaco, 2.62 * alto, 7).translate(0, 1.31 * alto + 0.66, 0), ['#1f4c39', '#3d7f58'], {}); // el corazón, más corto que las ramas: de cerca no se le ve el corte
  for (let k = 0; k < K; k++) {
    const t = k / (K - 1), R = mezcla(1.06, 0.33, t ** 0.92) * flaco, y = (0.5 + 2.66 * t) * alto, c = Math.max(5, Math.round(mezcla(n, 5, t)));
    for (let i = 0; i < c; i++) {
      const a = ((i + (k % 2) / 2) / c) * 2 * PI + (az() - 0.5) * 0.3, X = cos(a), Z = sin(a), q = R * (i % 2 ? 1.06 : 0.84) * (0.94 + az() * 0.12), sube = R * 0.5 + 0.1 + az() * 0.12, o = (az() - 0.5) * 0.2, L = hypot(q - 0.06, sube), dx = (q - 0.06) / L, dy = -sube / L;
      h.hoja([X * 0.06, y + sube + o, Z * 0.06], [X * dx, dy, Z * dx], [-X * dy, dx, -Z * dy], L, q * sin(PI / c) * 0.94, 0.13 * R + 0.02, tonos[i % 3]);
    }
  }
  m.pon(new T.ConeGeometry(0.1, 0.62, 4, 1, true), tonos[0], { y: 3.42 * alto });
  h.en(m);
  const g = m.geometria(); if (n > 8) g.userData.deMesa = () => pino(7, hondo, tonos); // (876) en la maqueta caben cientos y se miran de más lejos (maqueta-corte.js)
  return g;
}
const chicos = [];
/** Uno de los pinos sueltos de los riscos, ya en su sitio: el mismo con menos ramas y el tronco más hondo, que en lo empinado se le veía el corte. Con `nieve`, las puntas blancas. */
export function pinito(m, x, y, z, s, az, nieve = 0) {
  const g = chicos[+!!nieve] ??= pino(5, 0.9, nieve ? [['#2f6a5f', '#e6f2f6'], ['#2f6a5f', '#cfe3ea'], ['#3f7d72', '#f4fbff']] : [['#1b4a38', '#5aa56a'], ['#1f5540', '#468f58'], ['#1b4a38', '#66b072']]);
  m.pon(g, g.attributes.color.array, { x, y, z, s, ry: az() * 6 });
}
/** La forma de una mata de radio `r`, sin color (canteria.js). */
export const bolaDeHojas = (r, i) => { follaje(new Modelo(), 0, 0, 0, 1, '#fff', i, true); return matas[5 + (i % 5)].g.clone().scale(r, r, r); };
/** Un árbol redondo. Con `semi` impar bajo, la copa ancha de una sola pieza; con los demás, en dos pisos, con el hueco por donde se ve la rama. En el reino son robles chicos, de tronco torcido. */
export function redondo(semi) {
  const m = new Modelo(), az = semilla(semi), dos = semi % 4 === 3, tuerce = DE_CUENTO ? 0.16 : 0.05;
  m.tubo([[0, -0.12, 0], [tuerce, 0.55, 0.03], [-tuerce, 1.1, 0], [0.02, 1.7, 0.03]], (t) => 0.17 - 0.08 * t + 0.1 * (1 - t) ** 6, '#7a5438', { n: 6, tramos: 5, tapas: false });
  const matas = dos
    ? [[-0.48, 1.78, 0.1, 0.7], [0.16, 2.4, -0.06, 0.74], [0.68, 1.86, 0.16, 0.6]]
    : [[0, 2.12, 0, 0.98], [0.72, 1.82, 0.26, 0.6], [-0.64, 1.78, -0.3, 0.62]];
  for (const [x, y, z] of matas.slice(1)) m.tubo([[0, 1.0, 0], [x * 0.8, y - 0.1, z * 0.8]], 0.05, '#7a5438', { n: 4, tramos: 1, tapas: false });
  copa(m, matas, az, { sombra: true, n: 25, talla: 0.36, ancho: 0.46, tonos: ['#7d8d7d', '#cdd6ca', '#ffffff'] });
  return m.geometria();
}
/** El maquilishuat (y en abril el árbol de fuego): tronco de varias ramas y copa ancha, casi toda flor. */
export function florido() {
  const m = new Modelo(), az = semilla(12), matas = [[0, 2.92, 0, 0.62]];
  m.tubo([[0, -0.2, 0], [0.06, 0.7, 0], [0.02, 1.35, 0]], (t) => 0.21 - 0.07 * t + 0.1 * (1 - t) ** 6, '#8a6a58', { n: 9, tramos: 7, tapas: false });
  for (let i = 0; i < 6; i++) {
    const a = i * 1.047 + 0.3, r = 0.86 + az() * 0.2, y = 2.3 + az() * 0.36;
    m.tubo([[0.02, 1.1 + i * 0.05, 0], [cos(a) * r * 0.45, 1.72, sin(a) * r * 0.45], [cos(a) * r, y, sin(a) * r]], (t) => 0.1 - 0.06 * t, '#8a6a58', { n: 5, tramos: 5, tapas: false });
    matas.push([cos(a) * r, y, sin(a) * r, 0.54 + az() * 0.1], [cos(a + 0.5) * r * 0.6, y + 0.4, sin(a + 0.5) * r * 0.6, 0.44 + az() * 0.08]);
  }
  copa(m, matas, az, { sombra: true, n: 44, talla: 0.27, ancho: 0.46, tonos: ['#a08c9c', '#dccbd6', '#ffffff'] });
  return m.geometria();
}
/** De qué están hechos: hojas que se mecen y que en la época seca se doran un poco. */
export const deHojas = (seco, nervio = 'copa') => hojasMate({ seco, luna: true, nervio });
