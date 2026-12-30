// (834) Lo que crece y lo que deja el mar en la orilla de enfrente de la tortuga: mangle con sus raíces de zancos, uva de playa baja, riñonina rastrera, raicillas que asoman del lodo, piedra de coral, conchas y palitos.
// Cada planta sigue el trato de plantas.js: `(modelo, x, y, z, tamaño, azar, tono, c)`; `c`, si viene, da el alto del suelo en cada punto para lo que se arrastra. Nada de bolas verdes: las copas son hojas, puestas una por una.
import * as T from 'three';
import { roca } from '../camino.js';
import { conNervio, enManta } from './nervios.js';
import { manta, MAR } from './piezas-mar.js';
import { mezcla, Modelo, semilla } from './util.js';

const { PI, sin, cos, abs, hypot, max, min, floor } = Math, ARO = PI * 2, C1 = new T.Color(), V1 = new T.Vector3(), hechas = new Map();
const una = (k, haz) => { let g = hechas.get(k); if (!g) hechas.set(k, (g = haz())); return g; };
const forma = (haz) => { const m = new Modelo(); haz(m); return m.geometria(); };
/** Pone una forma ya hecha con sus colores y con el material que cada parte traía: si no, se le buscaría uno por el color. */
const pega = (m, g, o) => { m.pon(g, new Float32Array(g.attributes.color.array), o); const { piel } = g.attributes; if (piel && m.partes.at(-1).attributes.piel) m.partes.at(-1).setAttribute('piel', piel); return m; };
const toca = (l, az) => l[(az() * l.length) | 0];
/** Triángulos sueltos con su color; la luz les da como si fueran de una copa redonda alrededor de `centro`. */
function hojas(m, l, centro) {
  const P = [], K = [], N = [], L = [];
  const X = new T.Vector3(), Y = new T.Vector3();
  for (const [a, b0, c0, t, en] of l) { // cada hoja, con su cara de frente hacia donde mira la copa: así no sale oscura
    X.set(b0[0] - a[0], b0[1] - a[1], b0[2] - a[2]).cross(Y.set(c0[0] - a[0], c0[1] - a[1], c0[2] - a[2])); const al = X.x * (a[0] - centro[0]) + X.y * ((a[1] - centro[1]) * 1.5 + 0.35) + X.z * (a[2] - centro[2]) < 0, [b, c] = al ? [c0, b0] : [b0, c0]; if (en) L.push(en[0], ...(al ? [en[2], en[1]] : [en[1], en[2]])); else L.push([0.5, 0.5], [0.5, 0.5], [0.5, 0.5]);
    for (const p of [a, b, c]) { P.push(...p); C1.set(t).toArray(K, K.length); V1.set(p[0] - centro[0], (p[1] - centro[1]) * 1.5 + 0.35, p[2] - centro[2]).normalize().toArray(N, N.length); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); m.pon(conNervio(g, 'hoja', (i) => L[i]), new Float32Array(K));
}
/** Una hoja gruesa de mangle, doblada por su nervio: nace en `p`, va hacia `d` y mide `L`. */
function hojaDeMangle(l, p, d, L, w, t, t2) {
  const la = V1.set(-d[2], 0, d[0]).normalize().toArray(), q = (k, a, y = 0) => [p[0] + d[0] * L * k + la[0] * a * w, p[1] + d[1] * L * k + y, p[2] + d[2] * L * k + la[2] * a * w], A = q(0, 0), B = q(1, 0, -0.03), M = q(0.52, 0, -0.045), I = q(0.5, 1, 0.03), D = q(0.5, -1, 0.03);
  const a = [0.5, 0], b = [0.5, 1], n = [0.5, 0.52], i = [1, 0.5], e = [0, 0.5];
  l.push([A, M, I, t, [a, n, i]], [M, B, I, t, [n, b, i]], [A, D, M, t2, [a, e, n]], [M, D, B, t2, [n, e, b]]);
}
const MANGLE = ['#358a5a', '#4ea063', '#74b566', '#a3c964'], RAIZ = ['#6d4636', '#a2705a'];
/** El mangle rojo: raíces de zancos que salen del tronco y se clavan en el agua, y una copa ancha hecha de rosetas de hojas. Mide unos 3.6 m. */
function mangle(k) {
  const m = new Modelo(), az = semilla(k * 71 + 13), alto = 2.0 + az() * 0.3, tuerce = (az() - 0.5) * 0.7;
  m.tubo([[0, 0.75, 0], [tuerce * 0.3, 1.3, 0.05], [tuerce, alto, 0]], (t) => 0.15 - 0.05 * t, RAIZ, { n: 6, tramos: 5 });
  const nr = 9; for (let i = 0; i < nr; i++) { const a = (i / nr) * ARO + az() * 0.4, y0 = 0.8 + (i % 3) * 0.24, r = 0.75 + (i % 3) * 0.26 + az() * 0.2; m.tubo([[0.05 * cos(a) + tuerce * 0.1, y0, 0.05 * sin(a)], [cos(a) * r * 0.45, y0 - 0.02, sin(a) * r * 0.45], [cos(a) * r * 0.85, y0 * 0.4, sin(a) * r * 0.85], [cos(a) * r, -0.75, sin(a) * r]], (t) => 0.075 - 0.022 * t, RAIZ, { n: 5, tramos: 7, tapas: false }); }
  // Las ramas y, en cada punta, su cojín de hojas.
  const cojines = [[0, 0.62, 0, 0.98], [0.95, 0.24, 0.15, 0.8], [-0.95, 0.3, 0.1, 0.84], [0.35, 0.14, 0.72, 0.72], [-0.35, 0.1, -0.7, 0.72], [0.5, 0.4, -0.55, 0.7]], l = [];
  for (const [i, [cx, cy, cz, r]] of cojines.entries()) {
    const x = cx + tuerce, y = alto + cy, z = cz; if (i) m.tubo([[tuerce * 0.8, alto - 0.35, 0], [tuerce + cx * 0.55, alto - 0.05, cz * 0.5], [x, y - 0.05, z]], 0.055, RAIZ[1], { n: 4, tramos: 3, tapas: false });
    m.pon(conNervio(new T.IcosahedronGeometry(1, 1), 'bulto'), ['#286b4a', '#4a9a5c'], { x, y: y + 0.02, z, sx: r * 0.86, sy: r * 0.4, sz: r * 0.8 });
    const n = Math.round(r * 13); for (let j = 0; j < n; j++) {
      const b = (j + 0.5) / n, el = Math.acos(1 - 1.12 * b), a = j * 2.4 + i, px = x + sin(el) * cos(a) * r * 0.8, py = y + 0.03 + cos(el) * r * 0.42, pz = z + sin(el) * sin(a) * r * 0.76, amarilla = az() < 0.07;
      for (let q = 0; q < 6; q++) { const w = (q / 6) * ARO + j, sale = 0.62, dx = cos(w) + sin(el) * cos(a) * sale, dz = sin(w) + sin(el) * sin(a) * sale, dy = 0.42 + cos(el) * 0.25 - 0.3 * sin(el), L = hypot(dx, dy, dz), t = amarilla && q < 2 ? '#e3bf4a' : MANGLE[min(3, floor((0.35 + 0.65 * cos(el)) * 3 + az() * 1.3))]; hojaDeMangle(l, [px, py, pz], [dx / L, dy / L, dz / L], 0.34 + az() * 0.08, 0.1, t, `#${C1.set(t).multiplyScalar(0.8).getHexString()}`); }
    }
  }
  hojas(m, l, [tuerce, alto - 0.2, 0]);
  // Los propágulos: las vainas verdes que cuelgan y se clavan solas al caer.
  for (let i = 0; i < 5; i++) { const [cx, cy, cz, r] = cojines[i], a = i * 1.9; m.pon(new T.CylinderGeometry(0.018, 0.034, 0.36, 5), ['#8fae4e', '#c5cf6a'], { x: cx + tuerce + cos(a) * r * 0.6, y: alto + cy - 0.3, z: cz + sin(a) * r * 0.55 }); }
  return m.geometria();
}
/** Una hoja redonda de uva de playa: plato apenas hondo, con el nervio rojizo. */
function hojaDeUva(l, p, d, r, t) { const N = new T.Vector3(...d).normalize(), A = new T.Vector3(0.3, 1, 0.2).cross(N).normalize(), B = N.clone().cross(A), n = 7, en = (i) => { const a = (i / n) * ARO; return p.map((v, k) => v + (A.getComponent(k) * cos(a) + B.getComponent(k) * sin(a)) * r + N.getComponent(k) * r * 0.16); }, t2 = `#${C1.set(t).multiplyScalar(0.84).getHexString()}`; const de = (i) => { const a = (i / n) * ARO; return [0.5 + 0.5 * sin(a), 0.5 + 0.5 * cos(a)]; }; for (let i = 0; i < n; i++) l.push([p, en(i), en(i + 1), i % 2 ? t : t2, [[0.5, 0.5], de(i), de(i + 1)]]); }
/** La uva de playa: mata baja y ancha, hojas redondas como platitos y un racimo morado. */
const uva = (k) => forma((m) => {
  const az = semilla(k * 37 + 5), l = [], ramas = []; for (let i = 0; i < 6; i++) { const a = i * 1.05 + az(), r = 0.5 + az() * 0.25, h = 0.5 + (i % 3) * 0.17, P = [cos(a) * r, h, sin(a) * r * 0.85]; const pts = [[0, -0.1, 0], [P[0] * 0.45, h * 0.7, P[2] * 0.45], P], cr = new T.CatmullRomCurve3(pts.map((q) => new T.Vector3(...q))); ramas.push(cr); m.tubo(pts, 0.035, ['#8a5a48', '#b98068'], { n: 4, tramos: 4, tapas: false }); for (let j = 0; j < 6; j++) { const w = j * 2.2 + i, n = cr.getPoint(min(1, 0.4 + j * 0.13)).toArray(), q = [n[0] + cos(w) * 0.16, n[1] + 0.07, n[2] + sin(w) * 0.16]; m.tubo([n, q], 0.012, '#b98068', { n: 3, tramos: 1, tapas: false }); /* el rabito: ninguna hoja va suelta */ hojaDeUva(l, q, [cos(w) * 0.5 + P[0] * 0.6, 0.9, sin(w) * 0.5 + P[2] * 0.6 + 0.25], 0.17 + az() * 0.05, az() < 0.12 ? '#d9764c' : toca(['#4f9a62', '#6bb06c', '#86bd6c', '#3f8a5c'], az)); } }
  hojas(m, l, [0, 0.1, 0]);
  for (const g of [1, 3]) { const p = ramas[g].getPoint(0.86); m.tubo([[p.x, p.y, p.z], [p.x, p.y - 0.34, p.z]], 0.012, '#7a4a5a', { n: 3, tramos: 1, tapas: false }); for (let i = 0; i < 6; i++) m.pon(new T.IcosahedronGeometry(0.05, 0), i % 3 ? '#7a4a8a' : '#a872a8', { x: p.x + (i % 2 ? 0.035 : -0.02), y: p.y - 0.1 - i * 0.048, z: p.z + (i % 3) * 0.02 }); }
});
/** La flor de la riñonina: un embudo de cinco lóbulos, con su estrella. Mide 0.48 de boca. */
let embudoG; const embudo = () => { if (embudoG) return embudoG; const [g, c] = manta(3, 10, (i, j) => { const a = (j / 10) * ARO, r = [0.03, 0.07, 0.16, 0.25][i] * (i === 3 && j % 2 ? 0.88 : 1); return [sin(a) * r, [0, 0.12, 0.2, 0.21][i], cos(a) * r, ['#a83a86', '#c25aa4', '#e58cc6', '#f3b3dc'][i]]; }, false); return (embudoG = [enManta(g, 'flor', 3, 10), c]); };
/** La riñonina: guías que se arrastran por la arena, hojas en forma de casco de caballo y flores moradas de embudo. */
function rinonina(m, x, y, z, s, az, _t, c) {
  const l = [], en = (a, b) => (c ? c.y(a, b) : y), dir = az() * ARO, F = [];
  for (let g = 0; g < 3; g++) {
    const p = []; let a = dir + g * 2.1 + az() * 0.6, px = x, pz = z; for (let i = 0; i <= 6; i++) { p.push([px, en(px, pz) + 0.035, pz]); a += (az() - 0.5) * 0.7; px += cos(a) * 0.3 * s; pz += sin(a) * 0.26 * s; }
    m.tubo(p, 0.022, '#9a7a4a', { n: 3, tramos: 8, tapas: false });
    for (let i = 1; i <= 6; i++) for (const k of i % 2 ? [1] : [1, -1]) { const [ax, , az0] = p[i], w = a + k * 1.3 + az() * 0.5, hx = ax + cos(w) * 0.035, hz = az0 + sin(w) * 0.035, R = (0.13 + az() * 0.05) * s, t = toca(['#5da364', '#7fbb68', '#4a9060'], az), N = 9, q = (j) => { const b = (j / N) * ARO, r = R * (1 - 0.42 * max(0, cos(b)) ** 8) * (1.05 + 0.12 * abs(sin(b))), u = cos(b) * r + R * 0.7, e = sin(b) * r; const X = hx + cos(w) * u - sin(w) * e, Z = hz + sin(w) * u + cos(w) * e; return [X, en(X, Z) + 0.058 + 0.05 * abs(e) / R, Z]; }, X0 = hx + cos(w) * R * 0.7, Z0 = hz + sin(w) * R * 0.7, M = [X0, en(X0, Z0) + 0.045, Z0]; const de = (j) => { const b = (j / N) * ARO; return [0.5 + 0.5 * sin(b), 0.5 + 0.5 * cos(b)]; }; for (let j = 0; j < N; j++) l.push([M, q(j), q(j + 1), j % 2 ? t : `#${C1.set(t).multiplyScalar(0.94).getHexString()}`, [[0.5, 0.5], de(j), de(j + 1)]]); }
    F.push(p[2 + (g % 3)], ...(g ? [] : [p[5]]));
  }
  hojas(m, l, [x, y - 1.2, z]);
  for (const [i, [ax, ay, az1]] of F.entries()) { const w = i * 1.9, X = ax, Z = az1; const [g, C] = embudo(); m.pon(g, C, { x: X, y: ay + 0.02 * s, z: Z, rx: 0.4, ry: w, s: s * 0.66 }); }
}
/** Las raicillas del istatén: lápices que asoman del lodo, en grupitos. */
const raicillas = (k) => forma((m) => { const az = semilla(k * 19 + 3); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.13 * i ** 0.62, h = 0.18 + az() * 0.2; m.pon(new T.ConeGeometry(0.045, h + 0.6, 5, 1), RAIZ, { x: cos(a) * r, y: h / 2 - 0.3, z: sin(a) * r, rx: (az() - 0.5) * 0.2, rz: (az() - 0.5) * 0.2 }); } });
/** Una conchita: abanico de cinco rayos, boca abajo. */
const conchita = (k) => forma((m) => { const [A, B] = [['#f7c3b2', '#fff3e0'], ['#fff3e0', '#e9b48a'], ['#c9a4d8', '#fff3e0'], ['#f0a07c', '#ffe3c4']][k], n = 10, P = (r, u) => { const a = u * 1.25, R = 0.16 * r * (1 - 0.14 * abs(u) ** 2.4), q = 0.5 + 0.5 * cos(u * PI * 5); return [sin(a) * R, 0.075 * sin(PI * min(1, r * 0.8 + 0.1)) * cos(u * 1.2) + 0.012 * q * r, cos(a) * R - 0.07]; }, g = new T.BufferGeometry(), p = [], ix = [], c = []; for (const r of [0.08, 0.55, 1]) for (let j = 0; j <= n; j++) { p.push(...P(r, (j / n) * 2 - 1)); C1.set(j % 2 ? A : B).toArray(c, c.length); } for (let i = 0; i < 2; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); m.pon(g, new Float32Array(c)); });
/** Un caracolito acostado. */
const caracolito = (k) => forma((m) => { const [A, B] = [['#f0b088', '#fff3e0'], ['#e98f86', '#ffe3d2'], ['#b9a0cf', '#fff3e0']][k]; m.torno([[0, -0.16], [0.05, -0.15], [0.085, -0.09], [0.066, -0.05], [0.07, -0.02], [0.048, 0.02], [0.05, 0.05], [0.03, 0.08], [0, 0.17]], (_x, y) => (floor((y + 0.2) * 16) % 2 ? A : B), { n: 7, rx: PI / 2, y: 0.06 }); });
/** Piedra de coral: gris crema, con sus agujeros. Es coral muerto, de la que usan aquí para muros. */
const porosa = (k) => forma((m) => {
  const g = new T.IcosahedronGeometry(1, 2), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), ancho = 0.86 + (k % 3) * 0.1, alto = 0.62 + (k % 2) * 0.14;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const l = 0.94 + 0.13 * sin(v.x * 2.7 + k * 1.9) * cos(v.z * 2.3 - k) + 0.07 * sin(v.y * 4.1 + v.x * 3.3 + k * 2.6);
    p.setXYZ(i, v.x * l * ancho, max(v.y * l * alto, -0.4), v.z * l); n.setXYZ(i, v.x / ancho, v.y / alto, v.z); v.fromBufferAttribute(n, i).normalize(); n.setXYZ(i, v.x, v.y, v.z);
  }
  m.es('estrella', () => m.pon(g, (_x, y) => (y > 0.42 ? '#fff3de' : y > 0.05 ? '#eed7b8' : '#c9a688')));
});

export const PLAYA = {
  mangle: (m, x, y, z, s, az) => pega(m, una(`mangle${(az() * 3) | 0}`, () => mangle(floor(az() * 3))), { x, y, z, sx: s, sy: s * (0.92 + az() * 0.2), sz: s, ry: az() * 6.3 }),
  uvaDePlaya: (m, x, y, z, s, az) => pega(m, una(`uva${(az() * 2) | 0}`, () => uva(floor(az() * 9))), { x, y, z, s, ry: az() * 6.3 }),
  rinonina,
  raicillas: (m, x, y, z, s, az) => pega(m, una(`raicillas${(az() * 2) | 0}`, () => raicillas(floor(az() * 9))), { x, y, z, s, ry: az() * 6.3 }),
  concha: (m, x, y, z, s, az) => { const k = (az() * 7) | 0; if (k < 4) pega(m, una(`conchita${k}`, () => conchita(k)), { x, y: y + 0.005, z, s: s * 1.25, ry: az() * 6.3, rx: 0.12 }); else pega(m, una(`caracolito${k - 4}`, () => caracolito(k - 4)), { x, y, z, s: s * 1.15, ry: az() * 6.3 }); },
  coral: (m, x, y, z, s, az) => { const k = (az() * 6) | 0; pega(m, una(`porosa${k}`, () => porosa(k)), { x, y: y + s * 0.1, z, s, ry: az() * 6 }); },
  palito: (m, x, y, z, s, az) => { const a = az() * PI, l = 0.5 * s, d = [cos(a) * l, sin(a) * l]; m.tubo([[x - d[0], y + 0.03, z - d[1]], [x + d[1] * 0.12, y + 0.075 * s, z - d[0] * 0.12], [x + d[0], y + 0.035, z + d[1]]], (t) => (0.055 - 0.02 * t) * s, [MAR.tronco2, MAR.tronco3], { n: 5, tramos: 4 }); },
};

// ── El sendero ──
const LOSA = ['#57989a', '#4c8a92', '#67a8a4', '#5b93a0'], LOSA_L = ['#86bdb3', '#7bb1ae', '#93c6b8'];
/** Un trozo de sendero: el lomo de una tortuga puesto en la arena. En medio, una fila de placas de seis lados; a los lados, medias placas. Todo de piedra. */
export function placasDelSendero(m, pts, a, b, x0, _paso, K) {
  const F = [[1, 0.0], [0.9, 0.05], [0.74, 0.062]], pone = (i, l, forma2, t) => { const q = pts[min(b, max(a, Math.round(i)))], n = forma2.length, P = [], ix = [], c = [], A = C1.set(t).toArray(), B = C1.set(t).lerp(new T.Color('#f6ead0'), 0.42).toArray(); let mx = 0, mz = 0; for (const [u, w] of forma2) { mx += u / n; mz += w / n; } for (const [k, h] of F) for (const [u, w] of forma2) { const U = mx + (u - mx) * k, W = (mz + (w - mz) * k) * K + l; P.push(q.p.x + q.t.x * U + q.w.x * W, q.p.y + 0.05 * K + h, q.p.z + q.t.z * U + q.w.z * W); c.push(...(k > 0.95 ? B : A)); } P.push(q.p.x + q.t.x * mx + q.w.x * (mz * K + l), q.p.y + 0.05 * K + 0.068, q.p.z + q.t.z * mx + q.w.z * (mz * K + l)); c.push(...A.map((v) => v * 1.12)); for (let j = 0; j < 2; j++) for (let e = 0; e < n; e++) { const f = (e + 1) % n; ix.push(j * n + e, (j + 1) * n + e, j * n + f, j * n + f, (j + 1) * n + e, (j + 1) * n + f); } for (let e = 0; e < n; e++) ix.push(2 * n + e, 3 * n, 2 * n + (e + 1) % n); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); { const [i0, i1, i2] = ix.slice(-3).map((q) => q * 3), s = (P[i1 + 2] - P[i0 + 2]) * (P[i2] - P[i0]) - (P[i1] - P[i0]) * (P[i2 + 2] - P[i0 + 2]); if (s < 0) for (let e = 0; e < ix.length; e += 3) [ix[e], ix[e + 1]] = [ix[e + 1], ix[e]]; } g.setIndex(ix); g.computeVertexNormals(); m.pon(g, new Float32Array(c)); };
  // Dos pasos y medio de curva por placa: 1 m. El dibujo sigue de un lugar a otro porque cuenta desde el metro 0 del paseo.
  const L = 2.5, n0 = Math.ceil(x0 - 0.001), h = 0.4; for (let k = n0; ; k++) { const i = (k - x0) / 0.4; if (i > b + 0.01) break; if (i < a - 0.01) continue; pone(i, 0, [[-0.47, 0], [-0.27, h], [0.27, h], [0.47, 0], [0.27, -h], [-0.27, -h]], LOSA[((k % 4) + 4) % 4]); if (i + L / 2 <= b) for (const s of [1, -1]) { const f = [[0.32, 0.44], [0.53, 0.05], [0.73, 0.44], [0.73, 0.68], [0.32, 0.68]].map(([u, w]) => [u - 0.02, w * s]); pone(i, 0, s > 0 ? f : f.reverse(), LOSA_L[(((k * 2 + s) % 3) + 3) % 3]); } }
}

// ── El farol, el arbolito y el letrero ──
/** El farol de la orilla: una rama que dejó la marea y, colgada de una soga, una boya de vidrio en su red. La luz queda donde siempre, a 2.32 del suelo. */
export function farolDeOrilla(m, v, x, y, z) {
  const l = x < 0 ? 1 : -1; m.en({ x, y, z }, () => v.en({ x, y, z }, () => {
    m.tubo([[-0.34 * l, -0.2, 0], [-0.4 * l, 0.9, 0.02], [-0.32 * l, 2.0, 0], [-0.16 * l, 2.74, 0], [0.08 * l, 2.92, 0], [0.2 * l, 2.86, 0]], (t) => 0.1 - 0.05 * t, [MAR.tronco2, MAR.tronco3], { n: 7, tramos: 12 }).tubo([[-0.36 * l, 1.5, 0], [-0.54 * l, 1.8, 0.04], [-0.6 * l, 2.02, 0.08]], (t) => 0.05 - 0.025 * t, MAR.tronco, { n: 5, tramos: 4 });
    for (let i = 0; i < 3; i++) m.pon(new T.TorusGeometry(0.105, 0.028, 5, 10), MAR.soga, { x: (-0.33 + i * 0.005) * l, y: 1.98 + i * 0.05, rx: PI / 2 });
    m.cil(0.014, 0.014, 0.3, MAR.soga2, { y: 2.74, n: 4 }); v.esfera(0.205, '#fff3d0', { y: 2.32, n: 11, m: 8 }); for (const r of [0, PI / 2]) m.pon(new T.TorusGeometry(0.215, 0.014, 4, 14), MAR.soga2, { y: 2.32, ry: r }); for (const [h, r] of [[0, 0.215], [0.12, 0.18], [-0.12, 0.18]]) m.pon(new T.TorusGeometry(r, 0.013, 4, 14), MAR.soga2, { y: 2.32 + h, rx: PI / 2 }); m.cil(0.085, 0.06, 0.09, MAR.carey, { y: 2.54, n: 8 });
    for (const [a, b, s] of [[-0.55, 0.1, 0.2], [-0.2, 0.16, 0.17], [-0.36, -0.16, 0.2]]) m.pon(roca((s * 30) | 0), ['#c9a98a', '#efdfc4'], { x: a * l, y: 0.03, z: b, s });
  }));
}
/** El arbolito de diciembre: palitos lavados por el mar, del más largo al más corto, en un palo. Las luces las pone la app. */
export function arbolDeMaderas(m, x, y, z, s) { m.en({ x, y, z, s }, () => { m.cil(0.09, 0.06, 4.3, MAR.tronco2, { y: 2.0, n: 6 }); for (let i = 0; i < 13; i++) { const t = i / 13, r = mezcla(1.08, 0.2, t), a = i * 2.05; m.tubo([[-cos(a) * r, 0.62 + t * 3.1 - 0.04, -sin(a) * r], [0, 0.66 + t * 3.1, 0], [cos(a) * r, 0.6 + t * 3.1, sin(a) * r]], (u) => 0.075 - 0.02 * sin(u * 9 + i), i % 2 ? [MAR.tronco, MAR.tronco3] : [MAR.tronco2, MAR.tronco], { n: 5, tramos: 5 }); } }); }
