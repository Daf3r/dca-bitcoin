// (842) Los corales del arrecife, cada uno como crece de verdad: esponjas de tubo huecas y acanaladas, gorgonias que se abren en ramas, cuernos de ciervo, cerebros, dedos, repisas que salen de la pared,
// anémonas y algas que cuelgan. Todos nacen en el origen y crecen hacia +y; quien los pone dice dónde. Lo blando se mece apenas, y más cuanto más lejos de su pie (`hueso`: tramos.js).
import * as T from 'three';
import { hecho, mezcla, paso, semilla, tope } from './util.js';

const { PI, sin, cos, abs, max, hypot, round } = Math, ARO = PI * 2, A = new T.Color(), B = new T.Color(), O = new T.Vector3(), P = new T.Vector3();
export const mez = (a, b, t) => `#${A.set(a).lerp(B.set(b), tope(t)).getHexString()}`;
/** Una piel que da toda la vuelta, sin costura: `f(i, a)` da el punto de la fila `i` al ángulo `a`, y su color. De abajo hacia arriba. */
export function funda(filas, N, f) {
  const p = [], c = [], ix = [], q = new T.Color();
  for (let i = 0; i <= filas; i++) for (let j = 0; j < N; j++) { const [x, y, z, k] = f(i, (j / N) * ARO, j); p.push(x, y, z); q.set(k).toArray(c, c.length); }
  for (let i = 0; i < filas; i++) for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + ((j + 1) % N), d = a + N, e = b + N; ix.push(a, d, b, b, d, e); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return [g, new Float32Array(c)];
}
/** Lo que ponga `f` se mece: nada en su pie, `k` a `R` metros de él. */
export function semece(m, R, k, f) {
  const de = m.partes.length; O.set(0, 0, 0).applyMatrix4(m.m); const o = O.clone(), L = R * P.setFromMatrixColumn(m.m, 1).length(); f();
  for (let q = de; q < m.partes.length; q++) { const p = m.partes[q].attributes.position.array, h = m.partes[q].attributes.hueso.array; for (let i = 0; i < h.length; i++) h[i] = k * tope(hypot(p[i * 3] - o.x, p[i * 3 + 1] - o.y, p[i * 3 + 2] - o.z) / L) ** 1.6; }
}
/** Un puñado de esponjas de tubo. Cada una es hueca: el labio grueso y claro da la vuelta y baja a lo oscuro. `v`, lo que de noche alumbra adentro; `raiz`, lo que baja por debajo del suelo. */
export const esponjas = hecho('coral', function esponjas(m, v, s, [c, c2], n = 6, sem = 1, suelo = null, raiz = 0.9) {
  const az = semilla(sem * 41 + 7);
  m.en({ s }, () => v.en({ s }, () => { for (let k = 0; k < n; k++) {
    const g = k * 2.4 + az() * 0.7, d = k ? 0.72 + 0.17 * k : 0, h = (3.7 - k * 0.36) * (0.84 + az() * 0.36), r = (0.62 - k * 0.035) * (0.9 + az() * 0.2), X = cos(g) * d, Z = sin(g) * d * 0.82, inc = k ? 0.13 + 0.05 * az() : 0.02, ca = 6 + (k % 2), tw = (az() - 0.5) * 1.4, on = az() * 6, b = suelo ? suelo(X, Z) : 0;
    const eje = (t) => [X + cos(g) * inc * h * t * (0.6 + 0.7 * t), b - raiz + (h + raiz) * t, Z + sin(g) * inc * h * t * (0.6 + 0.7 * t)];
    // De fuera, del pie al labio; y por dentro, del labio al fondo.
    const F = [[0, 0.62], [0.14, 0.74], [0.3, 0.93], [0.46, 1.02], [0.62, 0.97], [0.78, 0.9], [0.9, 0.95], [0.965, 1.1], [1, 1.12], [1.012, 0.98], [0.985, 0.78], [0.9, 0.66], [0.72, 0.6]];
    m.pon(...funda(F.length - 1, m.redondo(24), (i, a) => {
      const [t, q] = F[i], dentro = i > 9, lomo = 0.5 + 0.5 * cos(a * ca + tw * t * 3), R = r * q * (1 + (dentro ? 0.02 : 0.085 * (i < 8 ? 1 : 0.4)) * (lomo - 0.5) * 2 + 0.035 * sin(t * 15 + on) * (i < 8 ? 1 : 0)), e = eje(t);
      return [e[0] + cos(a) * R, e[1] + (i > 6 && i < 11 ? 0.05 * r * sin(a * 5 + on) : 0), e[2] + sin(a) * R, dentro ? mez(mez(c, '#2a1230', 0.5), '#1c0d26', (i - 10) / 2) : i === 9 ? mez(c2, c, 0.3) : i > 6 ? mez(c2, '#fff6e4', i === 8 ? 0.55 : 0.2) : mez(mez(mez(c, '#3a1540', 0.42), c, paso(0, 0.32, t)), c2, paso(0.42, 0.95, t) * 0.5 + lomo * 0.24)];
    }));
    const [x, y, z] = eje(0.735); v.pon(new T.CircleGeometry(r * 0.62, 12), '#3fd6c0', { x, y, z, rx: -PI / 2 });
    // Los pólipos: estrellitas claras que se asoman por el lomo de cada tubo.
    if (k < 4) for (let i = 0; i < 7; i++) { const a = az() * ARO, t = 0.3 + az() * 0.55, e = eje(t), R = r * (t > 0.7 ? 0.9 : 0.97); m.esfera(r * 0.1, mez(c2, '#fffaf0', 0.4), { x: e[0] + cos(a) * R, y: e[1], z: e[2] + sin(a) * R, sx: 1, sy: 1, sz: 1, n: 5, m: 3 }); }
  } }));
});
/** Una gorgonia: se abre en abanico, rama por rama, con su velo entre medio y un pólipo claro en cada punta. De frente a +z; mide `s` × 4.3. */
export const gorgonia = hecho('coral', function gorgonia(m, s, [c, c2], sem = 1, abre = 1.12) {
  const az = semilla(sem * 67 + 5), hondo = mez(c, '#3a1540', 0.4), R = 4.3, anillos = [[0.2, 4], [0.38, 7], [0.56, 12], [0.76, 17], [0.96, 21]], N = [[{ r: 0.02, f: 0 }]], Q = ({ r, f }, z = 0) => [sin(f) * r * R, cos(f) * r * R, 0.16 * sin(f * 5 + r * 7 + sem) + z];
  anillos.forEach(([r, n], k) => N.push(Array.from({ length: n }, (_, i) => { const u = n > 1 ? (i / (n - 1)) * 2 - 1 : 0; return { r: r * (1 + (az() - 0.5) * 0.09) * (1 - 0.13 * abs(u) ** 2.6), f: (u + ((az() - 0.5) * 0.55) / n) * abre * mezcla(0.76, 1, r) }; })));
  m.en({ s }, () => semece(m, R, 0.5, () => {
    // El velo: hojas en ondas que se montan una sobre otra, más claras hacia la orilla.
    for (let q = 0; q < 7; q++) { const f0 = ((q + 0.5) / 7) * 2 * abre - abre, w = (abre / 7) * 1.12, z = q % 2 ? -0.05 : -0.13, hoja = (i, j) => { const u = (j / 5) * 2 - 1, v = i / 6, r = 0.05 + 0.82 * v * (1 - 0.16 * u * u) * (1 - 0.1 * abs(f0 / abre) ** 2.4), f = f0 * mezcla(0.8, 1, v) + u * w * (0.5 + 0.5 * v), [x, y, zz] = Q({ r, f }); return [x, y, zz + z + 0.05 * sin(v * 8 + u * 4), mez(hondo, mez(c, c2, 0.25), v * 1.1 - abs(u) * 0.18)]; };
      const p = [], k = [], ix = [], T0 = new T.Color(); for (let i = 0; i <= 6; i++) for (let j = 0; j <= 5; j++) { const [x, y, zz, t] = hoja(i, j); p.push(x, y, zz); T0.set(t).toArray(k, k.length); if (i && j) { const a = i * 6 + j; ix.push(a - 7, a - 6, a - 1, a - 6, a, a - 1); } }
      for (const da of [0, 1]) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p.map((e, i) => (i % 3 === 2 && da ? e - 0.05 : e)), 3)); g.setIndex(da ? ix.map((_, i) => ix[i - (i % 3) + 2 - (i % 3)]) : ix); g.computeVertexNormals(); m.pon(g, new Float32Array(k)); } }
    const gr = [0.24, 0.17, 0.12, 0.09, 0.07, 0.055];
    for (let k = 1; k < N.length; k++) for (const [i, q] of N[k].entries()) {
      const de = N[k - 1].reduce((b, p) => (abs(p.f - q.f) < abs(b.f - q.f) ? p : b)), p = Q(de, 0.04), e = Q(q, 0.04), me = Q({ r: mezcla(de.r, q.r, 0.5), f: mezcla(de.f, q.f, 0.68) }, 0.06);
      m.tubo([p, me, e], (u) => mezcla(gr[k - 1], gr[k], u), mez(c, c2, (k - 1) / 4), { n: k < 3 ? 6 : 4, tramos: 3, tapas: false });
      if (k > 2) m.esfera(gr[k] * (k === 5 ? 1.9 : 1.3), mez(c2, '#fffaf0', 0.6), { x: e[0], y: e[1], z: e[2], n: 5, m: 3 });
      const w = N[k][i + 1]; if (w && k > 1 && k < 5 && az() < 0.5) m.tubo([e, Q({ r: (q.r + w.r) / 2 - 0.02, f: (q.f + w.f) / 2 }, 0.05), Q(w, 0.04)], gr[k] * 0.7, mez(c, c2, 0.5), { n: 4, tramos: 2, tapas: false });
    }
  }));
  m.en({ s }, () => m.torno([[0.62, -0.5], [0.5, -0.06], [0.3, 0.22], [0.2, 0.5]], [hondo, c], { n: 10 }));
});
/** Cuernos de ciervo: ramas que se parten y se parten, y acaban en punta redonda y clara. */
export const astas = hecho('coral', function astas(m, s, [c, c2], sem = 1, veces = 3, pies = 4) {
  const az = semilla(sem * 53 + 11), cal = '#fff3e0', rama = (p, d, l, r, k) => {
    const q = p.map((e, i) => e + d[i] * l), me = [mezcla(p[0], q[0], 0.5) + d[0] * 0.12, mezcla(p[1], q[1], 0.5) - 0.08 * l, mezcla(p[2], q[2], 0.5) + d[2] * 0.05], t0 = 1 - k / veces;
    m.tubo([p, me, q], (t) => r * (1 - 0.24 * t), (x, y, z) => mez(mez(c, c2, t0 * 0.8), k ? mez(c, c2, t0 + 0.3) : cal, tope(hypot(x - p[0], y - p[1], z - p[2]) / l) ** 1.4), { n: k > 1 ? 7 : 5, tramos: k > 1 ? 3 : 2, tapas: false });
    if (!k) { m.esfera(r * 0.8, cal, { x: q[0], y: q[1], z: q[2], n: 6, m: 5 }); return; }
    const n = k === veces ? 3 : 2, g0 = az() * ARO; for (let i = 0; i < n; i++) { const a = g0 + (i / n) * ARO + (az() - 0.5) * 0.7, ab = 0.56 + az() * 0.2, b = [d[0] * 0.9 + cos(a) * ab, d[1] + 0.34, d[2] * 0.9 + sin(a) * ab * 0.8], L = hypot(...b); rama(q, b.map((e) => e / L), l * (0.72 + az() * 0.12), r * 0.74, k - 1); }
    // Los nudos donde nacerá la próxima rama.
    if (k > 1) for (let i = 0; i < 2; i++) { const a = az() * ARO, t = 0.3 + 0.4 * i; m.esfera(r * 0.42, c2, { x: mezcla(p[0], q[0], t) + cos(a) * r * 0.8, y: mezcla(p[1], q[1], t), z: mezcla(p[2], q[2], t) + sin(a) * r * 0.8, n: 5, m: 3 }); }
  };
  m.en({ s }, () => { for (let i = 0; i < pies; i++) { const a = i * (ARO / pies) + az() * 0.8; rama([cos(a) * 0.26, -0.3, sin(a) * 0.26], [cos(a) * 0.5, 0.84, sin(a) * 0.42], 1.35, 0.25, veces - (i > 1 ? 1 : 0)); } });
});
/** Un coral cerebro: los surcos se tuercen sin cruzarse. */
export const cerebro = hecho('cerebro', function cerebro(m, r, [c, c2], sem = 1) {
  const f = sem * 1.7, onda = (x, y, z) => sin(x * 5.2 + 2.3 * sin(z * 3.1 + f) + f) * cos(z * 4.6 + 2.1 * sin(x * 3.4 + y * 2.6 - f));
  m.pon(...funda(12, m.redondo(36), (i, a) => { const b = PI * 0.56 * (1 - i / 12) + 0.001, x = cos(a) * sin(b), y = cos(b), z = sin(a) * sin(b), o = 1 - 2 * paso(0.02, 0.42, abs(onda(x, y, z))), R = r * (1 - 0.075 * tope(o) + 0.02 * sin(a * 3 + f)); return [x * R, y * R * 0.84, z * R, mez(c2, mez(c, '#4a2038', 0.3), paso(-0.7, 0.8, o))]; }));
});
/** Coral de dedos: un montón apretado que crece hacia la luz, con la yema clara. `r`, lo ancho del montón. */
export const dedos = hecho('coral', function dedos(m, r, [c, c2], sem = 1, n = 15) {
  const az = semilla(sem * 29 + 3);
  for (let k = 0; k < n; k++) { const q = r * 0.86 * Math.sqrt(k / n), a = k * 2.4, x = cos(a) * q, z = sin(a) * q, h = r * (1.5 - 0.7 * (q / r) ** 2) * (0.76 + az() * 0.48), g = r * (0.145 + az() * 0.05), F = [[-0.3, 0.8], [0.3, 0.92], [0.62, 1.06], [0.86, 0.94], [0.97, 0.6], [1.01, 0.02]];
    m.pon(...funda(5, 8, (i, b) => { const [t, w] = F[i], y = h * t; return [x + (x / r) * 0.62 * y + cos(b) * g * w, y, z + (z / r) * 0.62 * y + sin(b) * g * w, mez(mez(c, '#3a1540', 0.3 * (1 - tope(t * 2))), mez(c2, '#fff6e4', 0.5), paso(0.45, 1, t))]; })); }
});
/** Una repisa: un abanico grueso que sale de la pared, con la orilla clara en ondas. La pared queda detrás, en -z. */
export const repisa = hecho('estrella', function repisa(m, R, [c, c2], sem = 1) {
  const f = sem * 2.3, pr = [[0.12, -0.62], [0.42, -0.36], [0.8, -0.13], [0.99, -0.02], [1, 0.04], [0.9, 0.06], [0.55, 0], [0.02, -0.04]], N = m.redondo(26);
  m.pon(...funda(7, N, (i, a) => { const [q, y] = pr[i], on = i > 1 && i < 6 ? 1 + 0.06 * sin(a * 5 + f) + 0.035 * sin(a * 12 + f) : 1; return [cos(a) * q * R * on, y * R + (i > 1 && i < 6 ? 0.05 * R * sin(a * 4 + f) : 0) + 0.1 * R * q * max(0, sin(a)), sin(a) * q * R * on * 0.86, i > 2 && i < 6 ? mez(c2, '#fff6e8', i === 5 ? 0.25 : 0.65) : i > 5 ? mez(c, c2, 0.35 + 0.25 * sin(a * 9 + i)) : mez(mez(c, '#3a1540', 0.32 - i * 0.06), c2, 0.18 * (0.5 + 0.5 * sin(a * 13)))]; }));
});
/** La costra de donde nace un coral: un lomo bajo de orilla suelta, pegado a la roca. Crece hacia +y. */
export const costra = hecho('estrella', function costra(m, r, [c, c2], sem = 1) { const f = sem * 1.9, F = [[1.06, -0.3], [1, -0.02], [0.8, 0.13], [0.45, 0.22], [0.01, 0.26]]; m.pon(...funda(4, 22, (i, a) => { const k = i < 3 ? 1 + 0.13 * sin(a * 3 + f) + 0.08 * sin(a * 7 + f * 2) : 1, q = F[i][0] * r * k; return [cos(a) * q, F[i][1] * r, sin(a) * q, i < 1 ? mez(c, '#3a1540', 0.3) : i < 2 ? c2 : mez(c, c2, 0.3)]; })); });
/** Una anémona: el pie gordo y una corona de dedos blandos, con la yema de otro color. */
export const anemona = hecho('coral', function anemona(m, r, [c, c2, yema = '#fff0d8'], sem = 1, n = 26) {
  const az = semilla(sem * 37 + 1);
  m.torno([[r * 0.62, -0.3 * r], [r * 0.5, 0.12 * r], [r * 0.58, 0.42 * r], [r * 0.5, 0.52 * r], [0, 0.46 * r]], [mez(c, '#3a1540', 0.25), c2], { n: 14 });
  semece(m, r * 1.7, 0.42, () => { for (let k = 0; k < n; k++) { const q = Math.sqrt((k + 0.5) / n), a = k * 2.4, x = cos(a) * q * r * 0.5, z = sin(a) * q * r * 0.5, h = r * (1.05 - 0.38 * q) * (0.82 + az() * 0.3), s = 0.35 + 0.95 * q, g = r * 0.085; const e = [x + cos(a) * h * s * 0.9, 0.46 * r + h * (1 - 0.42 * q), z + sin(a) * h * s * 0.9];
    m.tubo([[x, 0.4 * r, z], [x + cos(a) * h * s * 0.36, 0.46 * r + h * 0.6, z + sin(a) * h * s * 0.36], e], (t) => g * (1 - 0.3 * t), mez(c, c2, 0.3 + q * 0.5), { n: 5, tramos: 3, tapas: false }); m.esfera(g * 1.15, yema, { x: e[0], y: e[1], z: e[2], n: 5, m: 3 }); } });
});
/** Algas que cuelgan: cintas con su onda que bajan pegadas a la pared. `pared(k, y)` da el punto a `k` metros a lo ancho y a esa altura, y hacia dónde mira; `y0`, de dónde cuelgan; `L`, el largo. */
export const algas = hecho('hoja', function algas(m, pared, y0, ancho, L, [c, c2], sem = 1, n = 7) {
  const az = semilla(sem * 19 + 2);
  for (let k = 0; k < n; k++) {
    const x = ((k + 0.5) / n - 0.5) * ancho + (az() - 0.5) * 0.4, l = L * (0.45 + az() * 0.55), w = 0.2 + az() * 0.14, f = az() * 6, p = [], q = [], h = [], ix = [], T0 = new T.Color(), H = max(5, round(l * 1.5));
    for (let i = 0; i <= H; i++) { const t = i / H, g = w * (t < 0.2 ? 0.45 + t * 2.75 : 1) * (1 - 0.8 * t ** 3) * (1 + 0.2 * sin(t * 13 + f)), o = pared(x + 0.18 * sin(t * 5 + f), y0 - l * t), s = sin(o.ry), e = cos(o.ry), fu = -0.35 * (1 - t) ** 6 + 0.14 + 0.2 * t + 0.1 * sin(t * 8 + f);
      for (const u of [-1, 0, 1]) { const d = fu + (u ? 0 : 0.08); p.push(o.x + e * u * g + s * d, o.y, o.z - s * u * g + e * d); h.push(0.3 * t * t); T0.set(mez(c, c2, 0.1 + 0.7 * t + (u ? 0 : 0.25))).toArray(q, q.length); } if (i) { const b = i * 3; ix.push(b - 3, b, b - 2, b - 2, b, b + 1, b - 2, b + 1, b - 1, b - 1, b + 1, b + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); m.pon(g, new Float32Array(q)); m.partes.at(-1).attributes.hueso.array.set(h);
  }
});
