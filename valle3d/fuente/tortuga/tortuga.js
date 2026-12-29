// (830) La tortuga: su caparazón de carey, las aletas, la cabeza, la panza y la cola. La forma, en forma.js; la piel, en pellejo.js; lo que se mueve, en respira.js.
import * as T from 'three';
import { FORMA } from './forma.js';
import { OJO } from './mirada.js';
import { cuenca, hunde, ojo } from './parpados.js';
import { alDerecho, ARO, cose, manta, pielDeTortuga } from './pellejo.js';
import { pesoDe } from './respira.js';
import { altura, camino, rellanos } from './terreno.js';
import { mezcla, Modelo, paso, semilla, tope } from './util.js';

const { en: enCarey, ALETAS } = FORMA.suyo;
const PIEL = ['#4f6ea6', '#6d8fc2', '#7fa3d2'], PANZA = '#f4e2b8', HONDO = '#34497f', CAREY = [['#f3dca8', '#33190f', '#44230f', '#5a3214'], ['#f3dca8', '#2b1a14', '#3d2413', '#533017'], ['#f3dca8', '#3a1d0e', '#4b2a10', '#613816']];

// ── El caparazón ──
/** Cuánto falta para el camino o un campamento: 0 encima, 1 lejos. Las placas se aplanan ahí. */
const DESPEJA = (() => { const red = new Map(), k = (x, z) => `${Math.floor(x / 5)},${Math.floor(z / 5)}`; let listo = false;
  return (x, y, z, a = 1.5, b = 3.4) => {
    if (!listo) { listo = true; for (const c of camino) { const q = k(c.p.x, c.p.z); if (!red.has(q)) red.set(q, []); red.get(q).push(c.p); } }
    let d = 9; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const p of red.get(k(x + i * 5, z + j * 5)) ?? []) d = Math.min(d, Math.hypot(p.x - x, (p.y - y) * 0.5, p.z - z));
    for (const p of Object.values(rellanos)) if (p.y > 16) d = Math.min(d, Math.hypot(p.x - x, (p.y - y) * 0.5, p.z - z) - 2.2);
    return paso(a, b, d);
  };
})();
/** Un escudo entero, aunque el camino lo cruce y lo deje en pedazos: `pol`, su contorno en [ángulo, cuánto afuera]; `c`, de dónde nació. Da, para un punto, [x, y] desde ese centro: 1 en la orilla. Así los anillos y los rayos siguen de un pedazo al otro. */
function escudo(pol, c = pol.reduce((s, q) => [s[0] + q[0] / pol.length, s[1] + q[1] / pol.length], [0, 0])) {
  const L = ([a, r]) => [(a - c[0]) * 0.0174533 * 34, (r - c[1]) * 43], P = pol.map(L);
  return (a, r) => {
    const [x, y] = L([a, r]), d = Math.hypot(x, y); if (d < 1e-4) return [0, 0];
    let t = 1e3; P.forEach(([x0, y0], i) => { const [x1, y1] = P[(i + 1) % P.length], ex = x1 - x0, ey = y1 - y0, q = (x * ey - y * ex) / d; if (Math.abs(q) < 1e-6) return; const u = (x0 * ey - y0 * ex) / q, w = (x0 * y - y0 * x) / d / q; if (u > 0 && w > -0.001 && w < 1.001) t = Math.min(t, u); });
    return [x / t, y / t];
  };
}
/** Una placa de carey: lisa y abombada. Sus anillos de crecimiento, las vetas de miel, el borde gastado y el musgo de las juntas los pinta su piel (pellejo.js), que para eso sabe dónde queda cada punto dentro de su placa. */
function placaDeCarey(cu, pol, { alto = 1.5, tonos, sem = 1, n = 6, de = escudo(pol) } = {}) {
  const az = semilla(sem * 71 + 3), c0 = pol.reduce((s, q) => [s[0] + q[0] / pol.length, s[1] + q[1] / pol.length], [0, 0]), per = [], K = tonos.map((t) => new T.Color(t)), C = new T.Color(), claro = az() * 0.3;
  pol.forEach((q, i) => { const w = pol[(i + 1) % pol.length]; for (let j = 0; j < n; j++) per.push([mezcla(q[0], w[0], j / n), mezcla(q[1], w[1], j / n)]); });
  const M = per.length, V = (k, h, i) => { const q = per[((i % M) + M) % M], a = mezcla(c0[0], q[0], k), r = mezcla(c0[1], q[1], k), p = new T.Vector3(...enCarey(a, r)), A = new T.Vector3(...enCarey(a + 0.5, r)), B = new T.Vector3(...enCarey(a, r - 0.01)), N = new T.Vector3().crossVectors(A.sub(p), B.sub(p)).normalize(); if (N.y < 0) N.negate(); const d = DESPEJA(p.x, p.y, p.z, 1.3, 2.6), o = p.clone().addScaledVector(N, h * d - (1 - d) * 0.9); if (d < 0.98) o.y = Math.min(o.y, altura(p.x, p.z) + h * d + d - 0.25); o.N = N; return o; };
  // La placa que el camino o el arrecife casi se comen no se pone: de ella solo asomarían astillas.
  { let ve = 0, n0 = 0; for (let k = 0.1; k < 0.95; k += 0.15) for (let j = 0; j < M; j += 2) { const q = V(k, alto, j); n0++; if (q.y > altura(q.x, q.z) + 0.25) ve++; } if (ve < n0 * 0.45) return; }
  const F = [[0.985, -0.7], [0.975, 0.42], [0.93, 0.62], [0.9, 0.66], [0.72, 0.84], [0.45, 0.96], [0.2, 1], [0.001, 1]];
  const g = manta(F.length, M, (j, l) => { const [k, h] = F[l], v = V(k, l ? h * alto : h, j); C.copy(K[l < 1 ? 0 : 1]); if (l < 1) C.multiplyScalar(0.62); else C.lerp(K[2], paso(0.98, 0.5, k)).lerp(K[3], (0.25 + claro) * paso(0.6, 0.05, k)); return [v.x, v.y, v.z, `#${C.getHexString()}`]; });
  alDerecho(g[0], V(0.01, 0, 0).N); cu.pon(...g, { piel: (i) => { const [k] = F[i % F.length], q = per[Math.floor(i / F.length) % M], [x, y] = de(mezcla(c0[0], q[0], k), mezcla(c0[1], q[1], k)); return [sem * 10 + x, y, -1]; } }); PLACAS_T.push({ V, M, F, alto, c: V(0.01, alto, 0) });
}
/** Un racimo de lapas: conitos de cal con su boca, pegados donde nadie los rasca. `M4`, el sitio: su `y` sale de la superficie. */
function lapas(c, M4, sem, n = 5) {
  const az = semilla(sem * 17 + 5), m = c.m; c.m = m.clone().multiply(M4);
  for (let i = 0; i < n; i++) { const a = i * 2.4 + az(), d = i ? 0.34 + 0.13 * i : 0, r = 0.42 - 0.035 * i, Q = 12, F = [[1, -0.12], [0.8, 0.3], [0.52, 0.62], [0.4, 0.66], [0.3, 0.42], [0.02, 0.36]], C = ['#c9b79c', '#efe2cb', '#f6ead6', '#d8c4a4', '#a08a76', '#7d6a5a'], ox = Math.cos(a) * d, oz = Math.sin(a) * d;
    const g = manta(F.length, Q, (k, f) => { const t = (k / Q) * ARO, w = r * F[f][0] * (1 + (f < 3 ? 0.07 * (k % 2 ? 1 : -1) : 0)); return [ox + Math.cos(t) * w, F[f][1] * r * 1.25, oz + Math.sin(t) * w, C[f]]; }); alDerecho(g[0], (k) => (k % F.length < 3 ? { x: g[0].attributes.position.getX(k) - ox, y: 0.4, z: g[0].attributes.position.getZ(k) - oz } : null)); c.pon(...g); }
  c.m = m;
}
const asiento = (p, n) => { const x = new T.Vector3(0.3, 0.1, 1).cross(n).normalize(); return new T.Matrix4().makeBasis(x, n.clone(), new T.Vector3().crossVectors(x, n)).setPosition(p); };
export const PLACAS_T = [], ALA_T = []; // para las fiestas: cada placa y la orilla de los pétalos
export function carey(cu) {
  PLACAS_T.length = ALA_T.length = 0;
  // En el orden de una tortuga marina: en medio, la fila que sigue a la cabeza; a cada lado, los costados; por la cola, la última de la fila de en medio; y alrededor, el borde. El camino corta los del frente en tres pedazos, y cada pedazo sabe de qué escudo es.
  let k = 0; const seis = (a0, a1, f, g, p = 0.012) => { const m0 = (a0 + a1) / 2; return [[a0, f(a0)], [m0, f(m0) + p], [a1, f(a1)], [a1, g(a1)], [m0, g(m0) - p], [a0, g(a0)]]; };
  /** `a0` a `a1`, su ancho; `c`, su centro; `l`, sus pedazos: [de dónde, hasta dónde (números o cuentas), alto, y su ancho si es otro]. */
  const pon = (a0, a1, c, l) => { const de = escudo(seis(a0, a1, () => c[2] ?? 0.955, () => c[3] ?? 0.29), c), sem = ++k; for (const [f, g, alto, b0 = a0, b1 = a1] of l) placaDeCarey(cu, seis(b0, b1, typeof f === 'number' ? () => f : f, typeof g === 'number' ? () => g : g, alto < 1 ? 0 : 0.01), { alto, tonos: CAREY[sem % 3], sem, de }); };
  const T1 = (a) => 0.94 - (118 - a) * 0.0019, T2 = (a) => 0.65 - (a - 42) * 0.0012, abajo = [0.985, (s) => T1(s) + 0.042, 0.9], entre = [(s) => (s > 119 ? 0.93 : T1(s) - 0.05), (s) => T2(s) + 0.055, 1.8], arriba = [(s) => T2(s) - 0.055, 0.36, 1.2];
  pon(73.5, 98.5, [86, 0.735, 1], [[...abajo], [...entre], [...arriba]]);
  pon(47, 72.1, [61, 0.735, 1], [[...abajo], [...entre, 49], [...arriba, 45]]);
  pon(99.9, 129, [112.5, 0.745, 1], [[...entre], [...arriba]]);
  pon(130.4, 153, [140, 0.75], [[0.945, 0.6, 2], [0.53, 0.3, 1.4]]);
  pon(154.4, 177, [165, 0.75], [[0.945, 0.6, 2], [0.58, 0.3, 1.4]]);
  pon(26.4, 45.6, [35, 0.6], [[(s) => (s > 40 ? 0.7 : 0.945), 0.56, 1.9], [0.53, 0.3, 1.4, 26.4, 43]]);
  pon(3.6, 25, [15, 0.7], [[0.945, 0.56, 1.9], [0.53, 0.3, 1.4]]);
  for (const [a0, a1] of [[178.4, 215.3], [216.7, 253.6], [255, 285], [286.4, 323.3], [324.7, 362.2]]) pon(a0, a1, [(a0 + a1) / 2, 0.72, 0.955, 0.42], [[0.945, 0.43, 2.3]]);
  // El borde: placas en punta, como los pétalos de una flor; más grandes atrás. Sobre el cuello van a la mitad de anchas y más cortas, y cada una monta sobre la de afuera, como tejas: así siguen la curva y no parecen tablas.
  const C = new T.Color(), PETALOS = []; for (let i = 0; i < 24; i++) { const a0 = (i / 24) * 360 + 8; if (i < 2 || i > 7) PETALOS.push([a0, a0 + 14, 0]); else for (const q of [0, 7.5]) PETALOS.push([a0 + q - 1.5, a0 + q + 7.7, a0 + q + 3.5 < 86 ? 1 : -1]); }
  for (const [i, [a0, a1, monta]] of PETALOS.entries()) {
    const K = CAREY[(i + 1) % 3].map((t) => new T.Color(t)), F = monta ? [[0.94, 1.3, 1], [0.98, 1.75, 2], [1.025, 1.3, 3], [1.06, 0.2, 2], [1.08, -1.2, 0], [1.05, -2.1, 5], [0.94, -3.6, 5]] : [[0.94, 0.6, 1], [0.985, 1.5, 2], [1.04, 1.4, 3], [1.09, 0.4, 2], [1.12, -0.9, 0], [1.09, -2.1, 5], [0.94, -4.8, 5]], S = 8;
    const g = manta(F.length, S, (j, l) => { const u = j / S, a = mezcla(a0, a1, u), [r, h, t] = F[l], b = Math.sin(Math.PI * u) ** (monta ? 0.6 : 0.7), teja = monta * (u - 0.5) * 1.5, [x, , z] = enCarey(a, l > 1 && l < 6 ? r + 0.035 * b : r), nuca = 3 * Math.exp(-(((((a % 360) - 86) / 17)) ** 2)) * paso(0.94, 1.06, r), y = 14.6 + h * (0.55 + 0.45 * b) + teja - (monta ? (1 - b) * 0.7 : 0) + nuca + (r < 0.96 ? 1.4 : 0), d = l > 5 ? 1 : DESPEJA(x, y, z, 1.4, 2.8); C.copy(t === 5 ? K[1] : t ? K[Math.min(t, 2)] : K[0]); if (l === 4) ALA_T.push({ x, y, z, a: a % 360 > 220 ? (a % 360) - 360 : a % 360 }); if (t === 5) C.lerp(K[0], 0.78).multiplyScalar(0.86); else if (!t) C.multiplyScalar(0.86); return [x, d < 0.98 ? Math.min(y, altura(x, z) - 0.4 + d * 1.8) : y, z, `#${C.getHexString()}`]; });
    const am = ((a0 + a1) / 2) * (Math.PI / 180); alDerecho(g[0], (q) => (q % F.length < 1 || q % F.length > 3 ? null : { x: Math.cos(am), y: 1, z: Math.sin(am) })); cu.pon(...g, { piel: (q) => [400 + i * 10 + (Math.floor(q / F.length) / S - 0.5), [0.3, 0.5, 0.72, 0.86, 0.97, 1, 1][q % F.length], q % F.length > 4 ? 0 : -2] });
  }
  // En las juntas, percebes: conitos con su boca, en familia.
  const az = semilla(909);
  for (const [a, r, n] of [[68.7, 0.8, 5], [109.6, 0.78, 4], [90.6, 0.52, 3], [152.8, 0.8, 5], [177, 0.72, 6], [204, 0.86, 4], [256, 0.8, 5], [308, 0.84, 5], [26.4, 0.84, 6], [12.6, 0.46, 4], [47.8, 0.86, 4], [-1, 0.78, 6]]) for (let i = 0; i < n; i++) {
    const A = a + (az() - 0.5) * 3.4, R1 = r + (az() - 0.5) * 0.07, [x, y, z] = enCarey(A, R1), s = 0.3 + az() * 0.34; if (altura(x, z) > y + 0.5 || DESPEJA(x, y, z, 1.6, 3) < 1) continue; // solo en el carey: ni en el arrecife ni en el camino
    cu.en({ x, y: Math.max(y, altura(x, z)) + 0.5, z, rx: (az() - 0.2) * 0.5, rz: (az() - 0.5) * 0.6, s }, () => { const g = new T.LatheGeometry([[1.06, -1.4], [1, -0.4], [0.52, 1], [0.42, 1.02], [0.16, 0.5]].map((q) => new T.Vector2(...q)), 7), K = ['#a89080', '#cdb8a2', '#f2e6d0', '#fff6e6', '#4b3b45'].map((k) => new T.Color(k)), n1 = g.attributes.position.count, col = new Float32Array(n1 * 3); for (let k = 0; k < n1; k++) K[k % 5].toArray(col, k * 3); cu.pon(g, col); });
  }
}

// ── El cuerpo ──
/** Junta las piezas del cuerpo en una sola malla. Cada punto lleva su color y su `cuero`: [a lo largo, a lo ancho, cuántas escamas, a quién obedece]. */
class Cuerpo {
  constructor() { this.g = []; this.m = new T.Matrix4(); }
  en(donde, f) { const a = this.m; this.m = a.clone().multiply(new T.Matrix4().compose(new T.Vector3(donde.x ?? 0, donde.y ?? 0, donde.z ?? 0), new T.Quaternion().setFromEuler(new T.Euler(donde.rx ?? 0, donde.ry ?? 0, donde.rz ?? 0, 'YXZ')), new T.Vector3(donde.s ?? donde.sx ?? 1, donde.s ?? donde.sy ?? 1, donde.s ?? donde.sz ?? 1))); f(); this.m = a; }
  /** `piel(i)` → [u, v, escamas]; `cierra(i)`, en los párpados: 10 más lo que gira al cerrarse, y el signo dice cuál (respira.js). */
  pon(geo, color, { piel = () => [0, 0, 0], cierra = null } = {}) {
    const g = geo.index ? geo : geo.setIndex([...Array(geo.attributes.position.count).keys()]), n = g.attributes.position.count, c = color instanceof Float32Array ? color : new Float32Array(n * 3), s = new Float32Array(n * 4);
    if (c !== color) { const k = new T.Color(color); for (let i = 0; i < n; i++) k.toArray(c, i * 3); }
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.applyMatrix4(this.m); const p = g.attributes.position; for (let i = 0; i < n; i++) s.set([...piel(i), pesoDe(p.getX(i), p.getY(i), p.getZ(i))], i * 4);
    g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('cuero', new T.BufferAttribute(s, 4)); g.setAttribute('cierra', new T.BufferAttribute(Float32Array.from({ length: n }, (_, i) => cierra?.(i) ?? 0), 1)); this.g.push(g);
  }
  esfera(r, color, donde, { n = 16, ...o } = {}) { this.en(donde, () => this.pon(new T.SphereGeometry(r, n, Math.round(n * 0.66)), color, o)); }
  malla(material) {
    const n = this.g.reduce((s, g) => s + g.attributes.position.count, 0), q = this.g.reduce((s, g) => s + g.index.count, 0), G = new T.BufferGeometry(), ix = new (n > 65535 ? Uint32Array : Uint16Array)(q);
    for (const [k, w] of [['position', 3], ['normal', 3], ['color', 3], ['cuero', 4], ['cierra', 1]]) { const a = new Float32Array(n * w); let v = 0; for (const g of this.g) { a.set(g.attributes[k].array, v); v += g.attributes[k].array.length; } G.setAttribute(k, new T.BufferAttribute(a, w)); }
    let v = 0, b = 0; for (const g of this.g) { for (const i of g.index.array) ix[v++] = i + b; b += g.attributes.position.count; } G.setIndex(new T.BufferAttribute(ix, 1));
    return new T.Mesh(G, material);
  }
}
const tinte = (a, b, k) => `#${new T.Color(a).lerp(new T.Color(b), tope(k)).getHexString()}`;
/** Una placa redondeada que descansa en la piel: ahí queda lisa y con su canto. `M4` la pone; `a` y `b`, su medio largo y su medio ancho. */
function placaDePiel(c, M4, a, b, color, canto, { n = 6, alto = 0.24, giro = 0 } = {}) {
  const F = [[1.03, -0.5], [1, 0.3], [0.9, 0.75], [0.62, 1], [0.01, 1.08]], Q = 24, g = manta(F.length, Q, (i, l) => { const t = (i / Q) * ARO + giro, k = Math.cos(Math.PI / n) / Math.cos(((((t - giro) % (ARO / n)) + ARO / n) % (ARO / n)) - Math.PI / n), r = mezcla(1, k, 0.62) * F[l][0]; return [Math.cos(t) * r * a, F[l][1] * alto, Math.sin(t) * r * b, l < 2 ? canto : color]; });
  alDerecho(g[0], (i) => (i % F.length > 2 ? { x: 0, y: 1, z: 0 } : null)); cose2(g[0], F.length, Q); g[0].applyMatrix4(M4);
  // Cada escudo cuenta sus anillos desde su centro, como una placa del carey, pero sin la miel (-0.75: pellejo.js).
  const id = (escudos = (escudos + 1) % 97) * 10; c.pon(...g, { piel: (i) => { const t = (Math.floor(i / F.length) / Q) * ARO, r = Math.min(1, F[i % F.length][0]); return [id + Math.cos(t) * r, Math.sin(t) * r, -0.75]; } });
}
let escudos = 0;
/** Cose el principio y el final de una manta que da la vuelta por columnas. */
function cose2(g, filas, cols) { const N = g.attributes.normal; for (let j = 0; j < filas; j++) { const a = j, b = cols * filas + j, v = [0, 1, 2].map((k) => N.array[a * 3 + k] + N.array[b * 3 + k]), L = Math.hypot(...v) || 1; for (const q of [a, b]) N.setXYZ(q, v[0] / L, v[1] / L, v[2] / L); } }

/** Una aleta: larga, con el canto de adelante grueso, piel por las dos caras y sus placas grandes en hilera, también por debajo. `cara`: hacia dónde mira su lado de arriba. */
function aleta(c, A, cara = [0, 1, 0], { placas = 14, debajo = false, conLapas = [] } = {}) {
  const NA = new T.Vector3(...cara).normalize(), K = new T.CatmullRomCurve3(A.map(([x, z, y, r]) => new T.Vector3(x, y - r * 0.4, z))), largo = K.getLength(), N = 44, S = 30;
  const eje = (t) => { const q = K.getPoint(t), d = K.getTangent(t), l = new T.Vector3().crossVectors(d, NA).normalize(), n = new T.Vector3().crossVectors(l, d).normalize(); return { q, d, l, n }; };
  const W = (t) => { const s = t * (A.length - 1), i = Math.min(A.length - 2, Math.floor(s)), k = suaveT(s - i); return mezcla(A[i][3], A[i + 1][3], k) * Math.sqrt(tope(t / 0.05 + 0.001) * tope((1 - t) / 0.055 + 0.001)); }, uv = [];
  const g = manta(S + 1, N, (i, j) => {
    const t = i / N, { q, l, n } = eje(t), a = (j / S) * ARO, u = Math.cos(a), v = Math.sin(a), w = W(t), h = v * w * 0.4;
    q.addScaledVector(l, u * w * 1.02).addScaledVector(n, h + 0.04); uv.push([t * largo, u * w, 1]);
    // Arriba, azul; por debajo, más clara; en los dos cantos, un filo crema.
    return [q.x, q.y, q.z, tinte(v > 0 ? tinte(PIEL[0], PIEL[1], v * 0.5) : tinte(PIEL[0], '#8fb0d6', -v * 1.1), PANZA, paso(0.3, 0.02, Math.abs(v + 0.1)) * 0.72)];
  });
  const P = g[0].attributes.position.array; alDerecho(g[0], (i) => { const q = K.getPoint(Math.floor(i / (S + 1)) / N); return { x: P[i * 3] - q.x, y: P[i * 3 + 1] - q.y, z: P[i * 3 + 2] - q.z }; }); cose(g[0], S + 1); c.pon(...g, { piel: (i) => uv[i] });
  for (const [t, u, s] of conLapas) { const e = eje(t), w = W(t), h = Math.sqrt(1 - u * u), n = e.n.clone().multiplyScalar(s * h).addScaledVector(e.l, u * 0.5).normalize(); lapas(c, asiento(e.q.clone().addScaledVector(e.l, u * w).addScaledVector(e.n, s * w * 0.4 * h), n), Math.round(t * 90 + u * 30 + s), 5); }
  for (const s of debajo ? [1, -1] : [1]) for (let i = 0; i < placas; i++) for (const l of [-1, 1]) {
    const t = 0.07 + (i + (l > 0 ? 0.35 : 0)) * (0.9 / placas), e = eje(t), w = W(t), u = 0.66 * l, k = w * 0.235, n = e.n.clone().multiplyScalar(s * Math.sqrt(1 - u * u)).addScaledVector(e.l, u * 0.4).normalize(), q = e.q.clone().addScaledVector(e.l, u * w).addScaledVector(e.n, s * w * 0.4 * Math.sqrt(1 - u * u) + 0.04), d = e.d.clone().addScaledVector(n, -e.d.dot(n)).normalize();
    placaDePiel(c, new T.Matrix4().makeBasis(d, n, new T.Vector3().crossVectors(d, n)).setPosition(q), k * 1.2, k, i % 3 === 1 ? '#f0dca6' : HONDO, i % 3 === 1 ? '#d9bd7c' : '#26386a', { alto: 0.2, giro: i * 0.4 });
  }
}
const suaveT = (k) => k * k * (3 - 2 * k);

// ── La cara ──
const CAB = { x: 8, y: 13.82, z: 41.2, ry: -0.22, rx: -0.05, s: 1.1 };
/** La cabeza por anillos: [alto del centro, z, medio ancho, hacia arriba, hacia abajo]. La nariz es corta y redonda. */
const ANILLOS = [[0.3, -7.2, 2.4, 2.2, 2], [0.6, -5.3, 4.9, 4.2, 3.8], [1, -2.4, 6.6, 5.6, 5.1], [0.8, 0.8, 6.9, 5.7, 5], [0.2, 3.5, 6.3, 4.5, 4.6], [-0.35, 5.7, 5.2, 3.05, 3.8], [-0.85, 7.5, 3.75, 2.05, 2.75], [-1.1, 8.6, 2.3, 1.32, 1.72], [-1.18, 9.02, 1.2, 0.72, 0.9], [-1.2, 9.16, 0.004, 0.004, 0.004]];
const anillo = (() => { const c = [0, 2, 3, 4].map((k) => new T.CatmullRomCurve3(ANILLOS.map((a) => new T.Vector3(a[1], a[k], 0)), false, 'centripetal')); return (t) => { const [y, w, a, b] = c.map((q) => q.getPoint(t)); return [y.y, y.x, w.y, Math.max(0.003, a.y), Math.max(0.003, b.y)]; }; })();
/** Dónde toca la cara quien viene de frente por (x, y): su z. */
function frente(x, y) {
  const dentro = (t) => { const [cy, , w, a, b] = anillo(t), v = (y - cy) / (y > cy ? a : b); return (x / w) ** 2 + v * v <= 1; };
  for (let i = 100; i > 0; i--) if (dentro(i / 100)) { let a = i / 100, b = Math.min(1, a + 0.01); for (let k = 0; k < 12; k++) { const m = (a + b) / 2; if (dentro(m)) a = m; else b = m; } return anillo(a)[1]; }
  return 0;
}
/** Un punto de la cara y hacia dónde mira ahí su piel. */
function enCara(x, y) { const e = 0.12, z = frente(x, y), n = new T.Vector3(-(frente(x + e, y) - frente(x - e, y)) / (2 * e), -(frente(x, y + e) - frente(x, y - e)) / (2 * e), 1).normalize(); return { p: new T.Vector3(x, y, z), n }; }
const enMundo = (() => { const m = new T.Matrix4().compose(new T.Vector3(CAB.x, CAB.y, CAB.z), new T.Quaternion().setFromEuler(new T.Euler(CAB.rx, CAB.ry, 0, 'YXZ')), new T.Vector3(CAB.s, CAB.s, CAB.s)); return m; })();
/** El anillo de la cabeza que pasa por ese z. */
const anilloEn = (() => { const T = Array.from({ length: 601 }, (_, i) => anillo(i / 600)); return (z) => { let a = 0, b = 600; while (b - a > 1) { const m = (a + b) >> 1; if (T[m][1] < z) a = m; else b = m; } const k = tope((z - T[a][1]) / (T[b][1] - T[a][1] || 1)); return T[a].map((v, i) => mezcla(v, T[b][i], k)); }; })();
const dentro = (p) => { if (p.z < ANILLOS[0][1] || p.z > ANILLOS.at(-1)[1]) return 1; const [cy, , w, a, b] = anilloEn(p.z), v = (p.y - cy) / (p.y > cy ? a : b); return (p.x / w) ** 2 + v * v - 1; };
const CUENCA = cuenca(OJO, dentro);
/** Lo que necesita saber quien los mueve (respira.js): de cada ojo, su centro y el eje sobre el que gira su párpado. */
const OJOS = [-1, 1].map((l) => ({ c: new T.Vector3(OJO.x * l, OJO.y, OJO.z).applyMatrix4(enMundo).toArray(), eje: new T.Vector3(CUENCA.X.x, CUENCA.X.y * l, CUENCA.X.z * l).transformDirection(enMundo).toArray() }));
/** El color y la piel de la cara en un punto: abajo, crema; el pico, miel; en los cachetes, un rubor. Entre un color y otro no hay corte. `s`, de -1 abajo a 1 arriba; `t`, la vuelta. */
function pielDeCara(x, y, z, s, t) {
  const R = new T.Vector3(), panza = paso(-0.2, -0.42, s + 0.02 * z), R1 = R.set(x * 0.62, (y + 1.55) * 1.02, 0).length(), pico = paso(3.45, 2.6, R1) * paso(4.6, 5.4, z) * (1 - panza), rubor = 0.85 * paso(1.7, 0.5, R.set(Math.abs(x) - 5.5, (y + 1.35) * 1.25, z - 4.3).length());
  return { piel: [z + 30, t * 6, (1 - panza) * (1 - paso(0, 0.45, pico)) * (1 - rubor) * paso(7, 4.6, z)], color: tinte(tinte(tinte(tinte(PIEL[1], PIEL[2], s), PANZA, panza), '#f8ecd0', pico), '#ff9d92', rubor) };
}
/** Lo mismo, para un punto suelto de la piel de la cabeza (el que queda debajo de un párpado). */
const pielEn = (l) => (p) => { const [cy, , w, a, b] = anilloEn(p.z), s0 = (p.y - cy) / (p.y > cy ? a : b), c0 = (p.x * l) / w; let t = Math.atan2(s0, c0); if (t < -Math.PI / 2) t += ARO; return pielDeCara(p.x * l, p.y, p.z, Math.sin(t), t); };
function cara(c) {
  const N = 34, S = 60, uv = [];
  const g = manta(S + 1, N, (i, j) => {
    const [cy, z, w, a, b] = anillo(i / N), t = (j / S) * ARO - Math.PI / 2, x = Math.cos(t) * w, s = Math.sin(t), y = cy + s * (s > 0 ? a : b), k = pielDeCara(x, y, z, s, t), p = hunde(CUENCA, new T.Vector3(Math.abs(x), y, z));
    uv.push(k.piel);
    return [Math.sign(x) * p.x, p.y, p.z, k.color];
  });
  const P = g[0].attributes.position.array; alDerecho(g[0], (i) => ({ x: P[i * 3], y: P[i * 3 + 1] - 0.4, z: 0 })); cose(g[0], S + 1); c.pon(...g, { piel: (i) => uv[i] });
  for (const l of [-1, 1]) {
    ojo(CUENCA, l, (...q) => c.pon(...q), pielEn(l));
    { const { p, n } = enCara(0.66 * l, -0.35); c.en({ x: p.x, y: p.y, z: p.z }, () => { const e = new T.SphereGeometry(0.23, 12, 8); e.scale(0.85, 1.1, 0.5); e.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), n)); c.pon(e, '#5c5478'); }); }
  }
  // La sonrisa: un surco en la piel, ancho al medio y cada vez más fino hacia las comisuras, con el piquito apenas marcado. Abajo, el labio recoge la luz.
  { const M = 56, F = 5, C = ['#5a4658', '#2f2540', '#3b2f4a', '#fff8ea', '#f4e2b8'], L = Array.from({ length: M + 1 }, (_, i) => { const k = (i / M) * 2 - 1, x = 5.15 * k; return [k, x, -2.95 + 0.2 * Math.exp(-((k / 0.09) ** 2)) + 2.0 * Math.abs(k) ** 1.9]; });
    const g = manta(F, M, (i, f) => { const [k, x, y] = L[i], a = L[Math.max(0, i - 1)], b = L[Math.min(M, i + 1)], h = Math.hypot(b[1] - a[1], b[2] - a[2]), nx = -(b[2] - a[2]) / h, ny = (b[1] - a[1]) / h, fino = Math.max(0, 1 - Math.abs(k) ** 2.4) ** 0.8, d = [0.17, 0.05, -0.13, -0.15, -0.5][f] * fino + (f < 3 ? 0.02 * (1 - f) : 0), { p, n } = enCara(x + nx * d, y + ny * d); p.addScaledVector(n, f > 3 ? 0.012 : 0.045); return [p.x, p.y, p.z, C[f]]; });
    alDerecho(g[0], { x: 0, y: 0, z: 1 }); c.pon(...g); }
  // Las placas de la frente, y su estrella de mar.
  const arriba = (z, a) => { const t = (() => { let m = 0; for (let i = 0; i < 200; i++) if (Math.abs(anillo(i / 200)[1] - z) < Math.abs(anillo(m)[1] - z)) m = i / 200; return m; })(), at = (T0, A0) => { const [cy, Z, w, u] = anillo(T0); return new T.Vector3(Math.sin(A0) * w, cy + Math.cos(A0) * u, Z); }, p = at(t, a), d = at(t + 0.01, a).sub(at(t - 0.01, a)).normalize(), e = at(t, a + 0.02).sub(at(t, a - 0.02)).normalize(), n = new T.Vector3().crossVectors(d, e).normalize(); if (n.y < 0) n.negate(); return new T.Matrix4().makeBasis(d, n, new T.Vector3().crossVectors(d, n)).setPosition(p); };
  for (const [z, a, A, B, k] of [[0.7, 0, 1.75, 1.7, 1], [-2.9, 0, 1.6, 1.6, 0], [-1.3, 0.42, 1.6, 1.25, 0], [-4.6, 0.4, 1.4, 1.2, 0], [-4.6, -0.4, 1.4, 1.2, 0], [3.4, 0.2, 1.05, 0.85, 0], [3.4, -0.2, 1.05, 0.85, 0]]) placaDePiel(c, arriba(z, a), A, B, k ? '#34508f' : '#40609f', '#2c4179', { alto: 0.2 });
  for (const [z, a, n] of [[-4.9, -0.95, 5], [-3.6, 1.0, 4]]) { const M = arriba(z, a), p = new T.Vector3().setFromMatrixPosition(M), y = new T.Vector3().setFromMatrixColumn(M, 1); lapas(c, asiento(p, y), 7 + n, n); }
  { const m = new Modelo(); m.detalle = 1; estrella(m, '#ff8a4c'); const e = m.geometria(0), M4 = arriba(-0.1, -0.66).multiply(new T.Matrix4().makeRotationY(0.5)).scale(new T.Vector3(1.2, 1.2, 1.2)); e.applyMatrix4(M4); c.pon(e, e.attributes.color.array); }
}
export function estrella(m, c = '#ff7f9c') { for (let i = 0; i < 5; i++) { const a = (i / 5) * ARO; m.tubo([[0, 0.1, 0], [Math.sin(a) * 0.7, 0.16, Math.cos(a) * 0.7], [Math.sin(a) * 1.35, 0.02, Math.cos(a) * 1.35]], (t) => 0.46 * (1 - t * 0.72), c, { n: 7, tramos: 5 }); } m.esfera(0.42, '#ffd9a8', { y: 0.32, sy: 0.4, n: 8 }); }

// ── Lo de abajo ──
/** Los costados: debajo de los pétalos sigue su cuerpo, de piel con pliegues, que sale en barriga y se mete en la arena o en el agua; encima, dos hileras de placas crema, redondas y alternadas (el puente y el peto). Donde sale una aleta, el cuello o la cola queda la piel sola. Se ve tortuga por las ocho caras. */
function costados(c) {
  const PIELES = [[12, 47], [62, 111], [122, 166], [236, 253], [287, 306]], dePiel = (a) => { a = ((a % 360) + 360) % 360; return Math.max(...PIELES.map(([d, h]) => Math.min(paso(d - 5, d + 3, a), paso(h + 5, h - 3, a)))); };
  const VIENTRE = [[14.2, 1.012], [11, 1.034], [7.4, 1.064], [4, 1.06], [1.4, 1.034], [-0.6, 1.008], [-3.6, 0.985]], barriga = (y) => { const i = Math.max(0, VIENTRE.findIndex(([h], k) => k < VIENTRE.length - 1 && y >= VIENTRE[k + 1][0])), [y0, r0] = VIENTRE[i], [y1, r1] = VIENTRE[i + 1]; return mezcla(r0, r1, paso(y0, y1, y)); };
  const en = (a, y, sale = 0) => { const q = enCarey(a, barriga(y) + sale); return [q[0], y, q[2]]; };
  // La piel de abajo: los pliegues van a lo largo, más hondos arriba, donde el cuerpo se mete bajo el carey.
  { const N = 144, L = 17, uv = [], g = manta(L, N, (i, j) => { const a = (i / N) * 360, y = mezcla(14.2, -3.6, j / (L - 1)), surco = (1 - Math.abs(Math.sin(y * 0.86 + 0.5 * Math.sin(a * 0.09) + 0.3 * Math.sin(a * 0.31)))) ** 1.6; uv.push([(a / 360) * 240, y, 1]); return [...en(a, y, -0.012 * surco), tinte(tinte(PIEL[0], PIEL[1], 0.35 + 0.3 * Math.sin(a * 0.12)), HONDO, 0.55 * surco + 0.3 * paso(9, 14, y))]; }), P = g[0].attributes.position.array;
    alDerecho(g[0], (i) => ({ x: P[i * 3] - 3, y: 0, z: P[i * 3 + 2] + 8 })); c.pon(...g, { piel: (i) => uv[i] }); }
  // Cada placa sube de la piel con el canto redondo y lleva su anillo; las de abajo, con el verdín de la marea.
  const N = 25, CANTO = [[1, -0.35], [0.955, 0.3], [0.86, 0.58], [0.79, 0.55], [0.5, 0.74], [0, 0.84]], G = 30, paso1 = 360 / N;
  for (const [fila, yc, alto] of [[0, 9.95, 3.95], [1, 2.2, 4.1]]) for (let i = 0; i < N; i++) {
    const az = Math.abs(Math.sin(i * 91.7 + fila * 37.3) * 4375.5) % 1, am = (i + 0.5 * fila + (az - 0.5) * 0.1) * paso1; if (Math.max(dePiel(am), dePiel(am - paso1 * 0.4), dePiel(am + paso1 * 0.4)) > 0.3) continue;
    const ha = paso1 * (0.468 + 0.024 * az), hy = alto * (0.93 + 0.1 * az), giro = (az - 0.5) * 0.16, uv = [], g = manta(CANTO.length, G, (j, k) => {
      const f = (j / G) * ARO, [q, sale] = CANTO[k], cu = Math.cos(f), cv = Math.sin(f), m = (Math.abs(cu) ** 3.1 + Math.abs(cv) ** 3.1) ** (-1 / 3.1) * q, a = am + m * cu * ha * (1 - 0.1 * m * cv * (fila ? -1 : 1)), y = yc + m * cv * hy + m * cu * giro * 3; uv.push([(a / 360) * 240, y, 0]);
      return [...en(a, y, sale / 40), tinte(tinte(['#a98a5c', '#d2b680', '#e6cf9d', '#dfc793', '#f0dcb0', '#f7e8c4'][k], '#a8875a', 0.22 * az), '#7f9a68', 0.6 * paso(1.9, -0.6, y + az))];
    });
    const t = (am * Math.PI) / 180; alDerecho(g[0], { x: Math.cos(t), y: 0, z: Math.sin(t) }); cose(g[0], 1); c.pon(...g, { piel: (q) => uv[q] });
  }
}
/** La tortuga entera, menos lo que crece encima. */
export function tortuga() {
  const c = new Cuerpo();
  carey(c);
  // El cuello, con sus pliegues: sale chato por debajo del borde, como en las de verdad, y así el camino le pasa por encima.
  { const K = new T.CatmullRomCurve3([[3, 11.8, 4], [4, 12, 16], [5.4, 12, 25], [6.8, 12.6, 31.5], [8, 14, 38.4]].map((p) => new T.Vector3(...p))), N = 78, S = 34, uv = [], g = manta(S + 1, N, (i, j) => { const t = i / N, q = K.getPoint(t), d = K.getTangent(t), l = new T.Vector3(d.z, 0, -d.x).normalize(), n = new T.Vector3().crossVectors(d, l).normalize(), a = (j / S) * ARO - Math.PI / 2, s = Math.sin(a), surco = (1 - Math.abs(Math.sin(t * 40 + 0.4 * Math.sin(a * 2)))) ** 1.7 * paso(0.55, 0.66, t), r = mezcla(mezcla(9.4, 6, tope(t / 0.72)), 4.9, tope((t - 0.72) / 0.28)) * (1 - 0.13 * surco), b = paso(-0.2, -0.55, s); const chato = s > 0 ? mezcla(0.62, 1, paso(29.5, 38, q.z)) : mezcla(0.66, 0.78, paso(24, 33, q.z)); // la papada queda dentro de la cabeza
  q.addScaledVector(l, Math.cos(a) * r).addScaledVector(n, s * r * chato); uv.push([t * 30 + 70, a * 7, b > 0.5 ? 1 - b : 1 + paso(0.2, 0.7, t) * (1 - b * 2)]); return [q.x, q.y, q.z, tinte(tinte(tinte(PIEL[0], PIEL[1], t), PANZA, b), b > 0.5 ? '#c9a877' : HONDO, surco * 0.6)]; }); const P = g[0].attributes.position.array; alDerecho(g[0], (i) => { const q = K.getPoint(Math.floor(i / (S + 1)) / N); return { x: P[i * 3] - q.x, y: P[i * 3 + 1] - q.y, z: P[i * 3 + 2] - q.z }; }); cose(g[0], S + 1); c.pon(...g, { piel: (i) => uv[i] }); }
  c.en(CAB, () => cara(c));
  aleta(c, [[-26, 57, 8.7, 1.5], ...ALETAS[0].slice(1)], [0, 1, 0], { conLapas: [[0.34, 0.2, 1], [0.6, -0.3, 1], [0.8, 0.25, 1]] }); aleta(c, ALETAS[1], [-0.1, 0.55, 0.84], { debajo: true, conLapas: [[0.42, 0.15, 1], [0.7, -0.3, 1], [0.5, -0.2, -1]] });
  // Atrás, las dos chicas, que hacen de timón, y la colita. La izquierda va más cerrada, para no tapar el túnel del tren.
  for (const l of [-1, 1]) aleta(c, l > 0 ? [[40, -57, 1, 1.8], [35, -53, 2, 4.4], [28, -45, 4.6, 5.4], [18, -34, 8, 5.4]] : [[-17, -66, 1, 1.8], [-16.4, -60, 2, 4.4], [-14, -51, 4.6, 5.4], [-9, -38, 8, 5.4]], [0, 1, 0], { placas: 9 });
  { const K = new T.CatmullRomCurve3([[3, 9, -42], [3, 6, -52], [3, 1.6, -60]].map((p) => new T.Vector3(...p))), N = 16, S = 18, uv = [], g = manta(S + 1, N, (i, j) => { const t = i / N, q = K.getPoint(t), a = (j / S) * ARO, r = mezcla(3.4, 0.35, t); uv.push([t * 20, a * 3, 1]); return [q.x + Math.cos(a) * r, q.y + Math.sin(a) * r, q.z, PIEL[0]]; }); alDerecho(g[0], (i) => ({ x: Math.cos(((i % (S + 1)) / S) * ARO), y: Math.sin(((i % (S + 1)) / S) * ARO), z: 0 })); cose(g[0], S + 1); c.pon(...g, { piel: (i) => uv[i] }); c.esfera(0.4, PIEL[0], { x: 3, y: 1.6, z: -60 }, { n: 10 }); }
  costados(c);
  const a = c.malla(pielDeTortuga(OJOS)); a.castShadow = a.receiveShadow = true;
  a.userData.refleja = true; // desde la otra orilla, su aleta y su cara se ven en el agua (montar.js)
  return a;
}
