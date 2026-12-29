// (653) La orilla del reino: los letreros van entre dos mojones de piedra, el sendero es de losas, los pebeteros son los braseros de la puerta grande y el arco de las campanas
// lleva sus sillares y sus pendones. Los lugares, sus nombres y su orden son los de siempre. Toma el lugar de ../ribera.js.
import * as T from 'three';
import { ORO, pendon, sillar, SILLAR } from './pizarra.js';
import { caraPlana } from './canteria.js';
import { semilla } from './util.js';

const { PI, abs, floor } = Math;
const ANIL = '#2c4796', ANIL2 = '#35539f', HIERRO = '#4a4048', LOSA = ['#d8cbb0', '#c7b897', '#e7dcc4', '#d0c2a4'].map((c) => new T.Color(c));

/** Lo que sostiene un letrero de ancho `an`: dos mojones con su punta añil, y el tejadillo entre ellos. */
export function postes(m, an) {
  // (782) Las dos agujas sobresalían por encima del tejadillo hasta la cara de quien estaba detrás.
  // Los mismos seis sillares, con la bola de oro justo por encima del caballete.
  const hilada = 0.53, base = 0.2 + 6 * hilada, punta = 0.42;
  for (const l of [-1, 1]) m.en({ x: l * (an / 2 - 0.02), z: -0.24 }, () => {
    m.bloque(0.72, 0.34, 0.62, SILLAR[1], { y: 0.08, r: 0.05 });
    for (let i = 0; i < 6; i++) sillar(m, 0.5 - (i % 2) * 0.04, hilada, 0.44, SILLAR[[0, 2, 1, 0, 3, 2][l > 0 ? i : 5 - i]], { y: 0.2 + (i + 0.5) * hilada, r: 0.05 });
    m.bloque(0.66, 0.16, 0.6, SILLAR[2], { y: base + 0.08, r: 0.04 })
      .pon(new T.ConeGeometry(0.42, punta, 4, 1).rotateY(PI / 4), ANIL2, { y: base + 0.16 + punta / 2 })
      .esfera(0.08, ORO, { y: base + 0.2 + punta, n: 8 });
  });
  for (const k of [-1, 1]) m.bloque(an - 0.4, 0.1, 0.5, k > 0 ? ANIL2 : ANIL, { y: 3.8, z: k * 0.19 - 0.12, rx: k * 0.62, r: 0.03 });
}
/** Las losas del sendero, en tres hileras trabadas. `pts` son sus puntos, cada `paso` metros; el lugar empieza en el metro `x0`, y `k` es lo ancho que va aquí. */
function losas(m, pts, a, b, x0, paso, k) {
  const pos = [], col = [], c = new T.Color(), g = floor(x0 / paso + 0.5), y = 0.1 * k + 0.02, aire = 0.025;
  const punto = (u, s) => { const i = Math.min(b - 1, floor(u)), t = u - i, p = pts[i], q = pts[i + 1], w = p.w; return [p.p.x + (q.p.x - p.p.x) * t + w.x * s, p.p.y + (q.p.y - p.p.y) * t + y, p.p.z + (q.p.z - p.p.z) * t + w.z * s]; };
  for (let l = 0; l < 3; l++) for (let i = a - 2; i < b; i++) {
    const n = g + i;
    if ((((n + l) % 2) + 2) % 2) continue; // cada losa ocupa dos pasos, y la hilera de al lado empieza a la mitad
    const u0 = Math.max(a, i) + aire / paso, u1 = Math.min(b, i + 2) - aire / paso, s0 = (l - 1.5) * 0.45 * k + aire, s1 = (l - 0.5) * 0.45 * k - aire, az = semilla(abs(n * 7 + l * 131) + 1);
    if (u1 - u0 < 0.3) continue;
    const A = punto(u0, s0), B = punto(u1, s0), C = punto(u1, s1), D = punto(u0, s1), sube = (B[0] - A[0]) * (D[2] - A[2]) - (B[2] - A[2]) * (D[0] - A[0]) < 0;
    az();
    c.copy(LOSA[floor(az() * 4)]).multiplyScalar(0.92 + az() * 0.12);
    pos.push(...(sube ? [...A, ...B, ...C, ...A, ...C, ...D] : [...A, ...C, ...B, ...A, ...D, ...C]));
    for (let q = 0; q < 6; q++) c.toArray(col, col.length);
  }
  if (!pos.length) return;
  const h = new T.BufferGeometry();
  h.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  h.setIndex([...Array(pos.length / 3).keys()]);
  h.computeVertexNormals();
  m.pon(h, new Float32Array(col));
}
/** El sendero de las paradas: las juntas, el bordillo y sus losas, como el camino de la montaña. */
export const SENDA = { piso: '#a39677', canto: '#e6d8b8', losas };
/** Un brasero: el pilar de piedra, su plato de hierro y el fuego. */
export function pebetero(m, v, x, y, z, s) {
  m.pon(caraPlana(0.34, 0.5, 0.92, 8), SILLAR[0], { x, y: y + 0.46 * s, z, s }).cil(0.56, 0.6, 0.16, SILLAR[1], { x, y: y + 0.08 * s, z, s, n: 8 }).cil(0.42, 0.38, 0.12, SILLAR[2], { x, y: y + 0.94 * s, z, s, n: 8 });
  m.torno([[0, 1], [0.2, 1], [0.52, 1.2], [0.64, 1.46], [0.56, 1.45], [0, 1.3]], HIERRO, { x, y, z, s, n: 16 });
  v.torno([[0, 1.3], [0.36, 1.42], [0.32, 1.8], [0.13, 2.4], [0, 2.7]], '#ffb43e', { x, y, z, s, n: 12 }).torno([[0, 1.3], [0.2, 1.42], [0.15, 1.8], [0, 2.2]], '#fff0b4', { x, y, z: z + 0.16 * s, s, n: 10 });
}
/** Los sillares y los pendones del arco de las campanas. `cuerpos`: [altura del pie, ancho, alto, vanos, hombro] de cada uno. */
export function adornaArco(m, y, z, cuerpos) {
  const az = semilla(41);
  for (const [pie, w, h, vanos, hombro = 0] of cuerpos) for (let f = 0; f < floor((h - 0.3) / 0.62); f++) for (let i = 0; i < w / 1.1; i++) {
    const x = -w / 2 + 0.75 + i * 1.1 + (f % 2) * 0.5, b = 0.42 + f * 0.62;
    if (az() < 0.42 || abs(x) > w / 2 - 0.55 - (b > h - hombro ? hombro * 0.85 : 0) || vanos.some(([c, an, al, de = 0]) => abs(x - c) < an / 2 + 0.85 && b < de + al + 0.75)) continue;
    sillar(m, 0.78 + az() * 0.24, 0.44, 0.12, SILLAR[floor(az() * 4)], { x, y: pie + b, z: z + 0.02, r: 0.05 });
  }
  for (const l of [-1, 1]) { pendon(m, l * 2.75, y + 5.3, z + 0.5, 0.74, 2.5); pendon(m, l * 4.75, y + 9.3, z + 0.14, 0.7, 1.9); }
}
