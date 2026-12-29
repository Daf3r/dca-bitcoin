// (861) Lo que crece junto a la puerta grande: la hiedra, hoja por hoja, los robles viejos, los cipreses y las amapolas. Usa las cintas y la brisa de ../hierbas-vivas.js.
import * as T from 'three';
import { Cintas, poco } from './hierbas-vivas.js';
import { mezcla } from './util.js';

const { PI, cos, sin, max, min } = Math, A = new T.Color(), B = new T.Color();
/**
 * Hiedra pegada a una pared. `pared(u, v)`: el punto y hacia dónde mira. `tallos`: por dónde sube cada uno, [[u, v]…]. `ancho`: cuánto se abre la mata; `n`, hojas por metro.
 * De la base sale tupida y verde oscuro; las puntas, ralas y tiernas.
 */
export function hiedra(m, pared, tallos, az, { ancho = 0.5, n = 34, talla = 0.24, tonos = ['#1f4a26', '#4f8a35', '#9cc653'], flor = null } = {}) {
  for (const t of tallos) {
    const c = new T.CatmullRomCurve3(t.map(([u, v]) => new T.Vector3(u, v, 0))), L = c.getLength(), k = poco(L * n), medio = c.getPointAt(0.5).y, h = new Cintas();
    m.hueso = 0;
    m.tubo(Array.from({ length: 7 }, (_, i) => { const p = c.getPointAt(i / 6), [q, w] = pared(p.x, p.y); return q.map((v, j) => v + w[j] * 0.03); }), (s) => 0.07 * (1 - s * 0.75), '#5a4632', { n: 5, tramos: 14, tapas: false });
    for (let i = 0; i < k; i++) {
      const s = (i + az()) / k, p = c.getPointAt(min(1, s)), a = ancho * mezcla(1, 0.35, s) * (az() + az() - 1), [o, w] = pared(p.x + a, p.y + (az() - 0.5) * 0.5), g = -PI / 2 + (az() - 0.5) * 2.6, tx = [w[2], 0, -w[0]], fuera = 0.12 + az() * 0.3;
      A.set(tonos[0]).lerp(B.set(tonos[1]), min(1, az() * 1.3)); if (az() < 0.2 + 0.5 * s) A.lerp(B.set(tonos[2]), 0.3 + az() * 0.5);
      const d = [tx[0] * cos(g) + w[0] * fuera, sin(g), tx[2] * cos(g) + w[2] * fuera], z = talla * (0.7 + az() * 0.6), r = 0.05 + az() * 0.13;
      h.hoja(o.map((v, j) => v + w[j] * r), d, [w[0] * 0.85 + (az() - 0.5) * 0.5, 0.42 + az() * 0.3, w[2] * 0.85 + (az() - 0.5) * 0.5], z, z * 0.52, `#${A.getHexString()}`, true);
      if (flor && az() < 0.1) for (let j = 0; j < 5; j++) { const b = (j / 5) * 2 * PI; h.hoja(o.map((v, e) => v + w[e] * (r + 0.09)), [tx[0] * cos(b), sin(b), tx[2] * cos(b)], w, 0.13, 0.06, flor[Math.floor(az() * flor.length)]); }
    }
    m.hueso = -10 - (medio + 0.9); m.pegado(() => h.en(m)); // la sombra ya la hace la pared
  }
  m.hueso = 0;
}
/** Un bulto de copa: hojas anchas que caen unas sobre otras, claras donde les da el sol y oscuras por debajo. */
function mata(m, c, [x, y, z], r, az, tonos, talla) {
  const antes = m.hueso, n = poco(r * r * 190);
  m.hueso = 0; m.esfera(r * 0.86, [tonos[0], tonos[1]], { x, y, z, sy: 0.82, n: 11 }); m.hueso = antes;
  for (let i = 0; i < n; i++) {
    const v = 1 - 1.9 * ((i + 0.5) / n), a = i * 2.4 + az() * 0.7, h = Math.sqrt(max(0, 1 - v * v)), X = cos(a) * h, Z = sin(a) * h, q = r * (0.84 + az() * 0.14), g = a + (az() - 0.5) * 1.6, b = -h * 0.85 - 0.1;
    A.set(tonos[0]).lerp(B.set(tonos[1]), min(1, max(0, 0.4 + v * 0.42 + (az() - 0.5) * 0.5)));
    c.hoja([x + X * q, y + v * q * 0.82 + 0.03, z + Z * q], [cos(g) * (0.35 + 0.6 * max(v, 0)) + X * 0.42, b * (1 - max(v, 0)) + 0.1, sin(g) * (0.35 + 0.6 * max(v, 0)) + Z * 0.42], [X + (az() - 0.5) * 0.7, v + 0.35 + (az() - 0.5) * 0.5, Z + (az() - 0.5) * 0.7], talla * (0.75 + az() * 0.5), talla * 0.3, `#${A.getHexString()}`);
  }
}
const CORTEZA = ['#4a3728', '#8a7258'];
/** Un roble viejo: tronco torcido con raíces a la vista, brazos y una copa de matas, con huecos por donde se ven las ramas. */
export function roble(m, x, y, z, s, az, tonos = ['#2a5526', '#7f9f43']) {
  const en = (a, b, d) => [x + a * s, y + b * s, z + d * s], c = new Cintas(), copa = [];
  m.hueso = PIEL;
  m.tubo([en(-0.12, -0.5, 0), en(0.05, 0.7, 0.06), en(-0.12, 1.7, 0), en(0.14, 2.7, -0.06)], (t) => (0.5 - 0.2 * t + 0.26 * (1 - t) ** 6) * s, CORTEZA, { n: 11, tramos: 14 });
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + az() * 0.4, r = 0.9 + az() * 0.4; m.tubo([en(cos(a) * 0.22, 0.55, sin(a) * 0.22), en(cos(a) * 0.6, 0.1, sin(a) * 0.6), en(cos(a) * r, -0.3, sin(a) * r)], (t) => (0.24 - 0.15 * t) * s, CORTEZA[0], { n: 6, tramos: 5, tapas: false }); }
  const K = 6;
  for (let i = 0; i < K; i++) {
    const a = (i / K) * 2 * PI + az() * 0.5, R = 1.3 + az() * 0.6, h = 3.4 + az() * 0.9, sale = 1.9 + (i % 3) * 0.35, fin = [cos(a) * R, h, sin(a) * R];
    m.tubo([en(0.05, sale, 0), en(cos(a) * R * 0.45, mezcla(sale, h, 0.35), sin(a) * R * 0.45), en(...fin)], (t) => (0.22 - 0.13 * t) * s, CORTEZA, { n: 7, tramos: 7, tapas: false });
    copa.push([...fin, 0.95 + az() * 0.2], [cos(a + 0.5) * R * 0.72, h + 0.75 + az() * 0.3, sin(a + 0.5) * R * 0.72, 0.85 + az() * 0.2]);
  }
  copa.push([0.1, 5.15, 0, 1.05], [-0.5, 4.5, 0.5, 0.95], [0.6, 4.4, -0.3, 0.95]);
  m.hueso = 10 + y + 2.4 * s;
  for (const [a, b, d, r] of copa) mata(m, c, en(a, b, d), r * s, az, tonos, 0.4 * s);
  c.en(m); m.hueso = 0;
}
/** Un ciprés: una llama de hojas finas pegadas al tronco. */
export function cipres(m, x, y, z, h, az) {
  const r = h * 0.115, c = new Cintas(), n = poco(h * 62), ancho = (t) => r * (0.55 + 0.45 * sin(min(1, t * 2.4) * PI / 2)) * (1 - t) ** 0.62 + 0.02;
  m.hueso = PIEL; m.cil(0.13, 0.17, 1.2, CORTEZA, { x, y: y + 0.2, z, n: 7 });
  m.hueso = 10 + y; m.torno(Array.from({ length: 9 }, (_, i) => [ancho(i / 8) * 0.82, 0.55 + (i / 8) * (h - 0.6)]), ['#17351f', '#2c5a2c'], { x, y, z, n: 10 });
  for (let i = 0; i < n; i++) {
    const t = ((i + az()) / n) ** 1.15, a = i * 2.4 + az() * 0.6, w = ancho(t), X = cos(a), Z = sin(a);
    A.set('#1f4726').lerp(B.set('#6f9a3f'), min(1, az() * 0.75 + t * 0.25));
    c.hoja([x + X * w * 0.86, y + 0.5 + t * (h - 0.9), z + Z * w * 0.86], [X * 0.24, 0.95, Z * 0.24], [X, 0.35, Z], (0.42 + az() * 0.3) * (1 - t * 0.35), 0.085, `#${A.getHexString()}`);
  }
  c.en(m); m.hueso = 0;
}
/** Una mata de amapolas o de margaritas entre su zacate. */
export function florecitas(m, x, y, z, s, az, tono) {
  const c = new Cintas(); m.hueso = 10 + y;
  for (let i = 0; i < poco(5); i++) {
    const a = az() * 6.3, r = az() * 0.3 * s, h = (0.34 + az() * 0.3) * s, px = x + cos(a) * r, pz = z + sin(a) * r, p = tono === 'blanca' ? 7 : 5, l = tono === 'blanca' ? 0.1 : 0.12;
    c.cinta((t) => [px + 0.05 * t * t, y - 0.03 + h * t, pz], [1, 0], () => 0.012, ['#4c7f34', '#7fae4a'], 2);
    for (let j = 0; j < p; j++) { const b = (j / p) * 2 * PI + a; c.hojita([px + 0.05, y + h - 0.02, pz], [cos(b) * 0.92, tono === 'blanca' ? 0.1 : 0.4, sin(b) * 0.92], l * s, l * 0.42 * s, tono === 'blanca' ? '#fffaf0' : ['#d9382f', '#e8553a'][i % 2], 1.2); }
    c.hojita([px + 0.02, y + h + 0.012, pz - 0.03], [0.3, 0.1, 0.9], 0.07 * s, 0.035 * s, tono === 'blanca' ? '#ffc93f' : '#2b1a20', 1.4);
  }
  for (let i = 0; i < poco(5); i++) { const a = i * 2.4 + az(), h = (0.26 + az() * 0.2) * s, dx = cos(a), dz = sin(a); c.cinta((t) => [x + dx * 0.16 * t * t, y - 0.03 + h * (t - 0.2 * t ** 3), z + dz * 0.16 * t * t], [-dz, dx], (t) => 0.024 * (1 - t * t) + 0.002, ['#467a33', '#a9cc5c'], 3); }
  c.en(m); m.hueso = 0;
}
/** Una mata de lavanda: hojas grises y finas, y sus espigas, que se abren hacia la orilla. */
export function lavanda(m, x, y, z, s, az) {
  const c = new Cintas(), otra = new Cintas(), n = poco(22);
  m.hueso = 10 + y;
  for (let i = 0; i < poco(11); i++) { const a = i * 2.4 + az(), dx = cos(a), dz = sin(a), h = (0.24 + az() * 0.12) * s; c.cinta((t) => [x + dx * 0.34 * s * t, y - 0.03 + h * (t - 0.25 * t ** 3), z + dz * 0.34 * s * t], [-dz, dx], (t) => 0.026 * (1 - t * t) + 0.003, ['#48684a', '#93ab84'], 2); }
  for (let i = 0; i < n; i++) {
    const r = Math.sqrt((i + 0.4) / n), a = i * 2.4 + az() * 0.4, h = (0.72 - r * 0.16 + az() * 0.14) * s, X = cos(a) * r * 0.42 * s, Z = sin(a) * r * 0.42 * s, g = az() * 3, k = az(), eje = (t) => [x + X * (0.25 + 0.75 * t), y + h * t, z + Z * (0.25 + 0.75 * t)];
    otra.cinta(eje, [cos(g), sin(g)], () => 0.009, ['#5d7f55', '#7c8f7a'], 1);
    // La espiga son dos láminas cruzadas; la sombra la hace una.
    for (const q of [g, g + 1.57]) (q > g ? otra : c).cinta((t) => eje(0.52 + 0.5 * t), [cos(q), sin(q)], (t) => 0.056 * s * (0.35 + sin(min(1, t * 1.15) * PI) * 0.65) * (1 - t * 0.3), k < 0.3 ? ['#5b46a0', '#a78fe6'] : k < 0.75 ? ['#6a52b4', '#c0a9f6'] : ['#7d63c6', '#dccbff'], 3);
  }
  c.en(m); m.pegado(() => otra.en(m)); m.hueso = 0;
}
/** La corteza, para el sombreador del rincón. */
export const PIEL = 2.2;
