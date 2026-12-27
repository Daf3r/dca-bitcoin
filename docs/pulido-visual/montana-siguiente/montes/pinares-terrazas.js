// ── Las terrazas de los pinares (boceto 56). Se cose en terreno.js, delante de `ANCHO`: la loma de hoy, cortada en escalones por sus propias curvas de nivel, con muro de piedra en cada canto. ──
// El sendero y el río se trazan antes, sobre la loma lisa (`HAY_T` en 0); por eso suben parejos y las terrazas llegan hasta ellos.
export const NIVEL = [0.4, 1.75, 3.3, 4.95, 6.72, 8.6, 10.6, 12.6, 14.6, 16.4];
const TT = NIVEL.map((y, i) => (i ? (y + NIVEL[i - 1]) / 2 : -99)), MURO_T = 0.34;
let HAY_T = 0, CAMPO_T = null, LADO_T = null;
/** La escalera de la escuela: del prado al patio, derecha. */
export const ESCALERA = { a: [8.7, 95.4], b: [14.6, 83.7], ya: 0.62, yb: 6.72, ancho: 1.35 };
const enEscalera = (x, z) => { const { a, b } = ESCALERA, dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), t = ((x - a[0]) * dx + (z - a[1]) * dz) / (L * L); return { t, l: Math.abs((x - a[0]) * dz - (z - a[1]) * dx) / L }; };
const cajaT = (x, z, x0, x1, z0, z1, m) => paso(-m, 0, x - x0) * paso(m, 0, x - x1) * paso(-m, 0, z - z0) * paso(m, 0, z - z1);
/** (Parte 2) Los estanques: del sendero a la escalera la ladera va casi llana y se empina arriba, para que el agua sea ancha hacia el fondo y se vea el cielo en ella. [fondo → alto]: por dónde pasa el canto de cada nivel. */
const PERFIL_T = tabla([[46, 17.4], [51, 15.5], [52.7, 13.6], [54.4, 11.6], [56.4, 9.6], [61, 7.66], [67.4, 5.835], [75.6, 4.125], [83.4, 2.525], [91, 1.075], [95, 0.55], [99, 0.35]]);
export const ESTANQUES = [1, 2, 3, 4];
/** Hasta dónde llega el agua por la derecha: la escalera y, más arriba, el patio de la escuela. Metros que faltan. */
export const orillaDe = (x, z) => { const { a, b, ancho } = ESCALERA, p = a[0] + ((a[1] - z) * (b[0] - a[0])) / (a[1] - b[1]) - ancho - 0.75; return mezcla(8.3, p, paso(80.5, 84.5, z)) - x; };
const comba = (x, z) => 1.15 * Math.cos((x - 3.4) * 0.3) + 0.42 * Math.sin(x * 0.85 + z * 0.4);
/** El huerto de la abuela: la terraza de más abajo, delante de los estanques. */
export const BANCAL = { x: -1.5, z: 96.7, an: 8.6, al: 7, y: 0.86 };
/** Los claros: por donde el agua queda sin sembrar. */
const CLARO_T = { 1: [[8.2, 87.4, 3.7], [1.2, 89.8, 2.1]], 2: [[0.4, 79.6, 3.7], [8.2, 81.6, 2]], 3: [[5.4, 72, 3.9], [-3.8, 71.4, 1.8]], 4: [[1.8, 64.6, 4]] };
export const enClaroDeAgua = (i, x, z) => CLARO_T[i].some(([a, b, r]) => Math.hypot((x - a) / 1.25, z - b) < r + 0.35 * Math.sin(x * 2.1 + z * 1.3));
/** El bordo que parte cada estanque en dos, de su canto al muro. */
export const BORDO_T = { 1: 3.8, 2: 4.2, 3: 0.4 };
export const bordoEn = (i, z) => { const zc = { 1: 87.4, 2: 79.6, 3: 71.6 }[i], s = i === 2 ? -1 : 1; return BORDO_T[i] + s * ((zc - z) * 0.62 + 0.35 * Math.sin((z - zc) * 0.7)); };
export const enBordo = (i, x, z) => BORDO_T[i] !== undefined && Math.abs(x - bordoEn(i, z)) < 0.72;
const BORDES = new Map();
export const bordeDe = (i, cada = 0.5) => { const k = `${i} ${cada}`; if (!BORDES.has(k)) BORDES.set(k, cantoDe(i, 3.4, { 1: 91, 2: 83.4, 3: 75.6, 4: 67.4 }[i], { cada, libre: (a, b) => mascaraT(a, b) > 0.4 && orillaDe(a, b) > 0 })); return BORDES.get(k); };
/** Dónde hay terrazas, de 0 a 1: entre el sendero y el río, y un trozo del otro lado. Junto al camino, al agua, a la poza y a la estación manda la loma. */
function mascaraT(x, z) {
  if (x < -9 || x > 53 || z < 50 || z > 96) return 0;
  LADO_T ??= tabla(camino.filter((n) => n.p.z > 49.5).map((n) => [n.p.z, n.p.x]).sort((p, q) => p[0] - q[0]));
  if (x < LADO_T(z)) return 0;
  return paso(1.9, 3.3, caminoCerca(x, z)?.d ?? 9) * paso(1.6, 3.4, bajoCerca(x, z)?.d ?? 9) * paso(50, 53.5, z) * paso(96, 93.5, z) * paso(4.6, 6.6, Math.hypot((x - 26.2) / 1.2, z - 55.8)) * paso(53, 47, x) * paso(5.4, 8, Math.hypot(x - 51.2, z - 64.6));
}
/** La loma suavizada, y su pendiente, en una cuadrícula de un metro: de ahí salen las curvas. El patio de la escuela y el del mural van a su nivel. */
function curvaT(x, z) {
  const X0 = -12, Z0 = 46, W = 70, H = 54;
  if (!CAMPO_T) {
    let q = new Float32Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const a = X0 + i, b = Z0 + j, k = Math.max(cajaT(a, b, 10, 20.6, 69, 83.4, 3.4), cajaT(a, b, 19, 28, 68.4, 74.4, 3)); let g = mezcla(base0(a, b), 6.95, k);
      // Entre el sendero y la escalera, el perfil de los estanques; junto al sendero vuelve a la loma.
      const v = b - comba(a, b); g = mezcla(g, PERFIL_T(v), paso(0, 1.7, orillaDe(a, b) + 1.5) * paso(2.2, 6.4, caminoCerca(a, b)?.d ?? 9) * paso(99, 96, b)); q[j * W + i] = g; }
    for (let v = 0; v < 3; v++) { const n = q.slice(); for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const c = j * W + i; n[c] = (q[c] * 4 + (q[c - 1] + q[c + 1] + q[c - W] + q[c + W]) * 2 + q[c - W - 1] + q[c - W + 1] + q[c + W - 1] + q[c + W + 1]) / 16; } q = n; }
    CAMPO_T = q;
  }
  const u = Math.min(W - 2.01, Math.max(0, x - X0)), w = Math.min(H - 2.01, Math.max(0, z - Z0)), i = u | 0, j = w | 0, a = u - i, b = w - j, c = j * W + i, q = CAMPO_T, p = q[c], r = q[c + 1], s = q[c + W], t = q[c + W + 1];
  const gx = (r - p) * (1 - b) + (t - s) * b, gz = (s - p) * (1 - a) + (t - r) * a;
  return { g: (p * (1 - a) + r * a) * (1 - b) + (s * (1 - a) + t * a) * b, gx, gz, k: Math.max(0.09, Math.hypot(gx, gz)) };
}
/** En qué terraza cae el punto: su nivel, cuánto le falta al canto de delante (`f`) y cuánto al muro de atrás (`d`). */
export function enTerraza(x, z) {
  const m = mascaraT(x, z); if (m <= 0) return null;
  const { g, k } = curvaT(x, z); let i = 0; while (i < NIVEL.length - 1 && g >= TT[i + 1]) i++;
  return { i, m, y: NIVEL[i], f: i ? (g - TT[i]) / k : 9, d: i < NIVEL.length - 1 ? (TT[i + 1] - g) / k : 9 };
}
function terraza(x, z, h) {
  const e = enEscalera(x, z), T0 = enTerraza(x, z); let y = h;
  { const { an, al } = BANCAL, a = Math.abs(x - BANCAL.x) / (an / 2), b = Math.abs(z - BANCAL.z) / (al / 2), d = (1 - (a ** 5 + b ** 5) ** 0.2) * (al / 2); if (d > -0.6) h = y = mezcla(h, BANCAL.y, paso(-0.16, 0.2, d)); }
  if (T0) { const { i, f, d, m } = T0; y = NIVEL[i] + (i ? 0.17 * paso(0, 0.08, f) * paso(0.56, 0.44, f) : 0); if (d < MURO_T) y = mezcla(NIVEL[i + 1], y, paso(0, MURO_T, d)); y = mezcla(h, y, m); }
  if (e.t > -0.12 && e.t < 1.06 && e.l < 1.8) y = mezcla(mezcla(ESCALERA.ya, ESCALERA.yb, tope(e.t)) - 0.14, y, Math.max(paso(ESCALERA.ancho - 0.1, ESCALERA.ancho + 0.3, e.l), paso(-0.02, -0.12, e.t), paso(1, 1.06, e.t)));
  return y;
}
/** El canto de una terraza, de punta a punta, empezando cerca de (x, z). Devuelve [x, z, hacia adentro x, hacia adentro z]. */
export function cantoDe(i, x, z, { cada = 0.5, hasta = 60, libre = (a, b) => mascaraT(a, b) > 0.55 } = {}) {
  const aqui = (a, b) => { for (let v = 0; v < 6; v++) { const q = curvaT(a, b), e = (TT[i] - q.g) / (q.k * q.k); a += q.gx * Math.max(-3, Math.min(3, e)); b += q.gz * Math.max(-3, Math.min(3, e)); } return [a, b]; };
  const o = aqui(x, z), lados = [1, -1].map((s) => { const l = []; let [a, b] = o; for (let L = 0; L < hasta; L += cada) { const q = curvaT(a, b); l.push([a, b, q.gx / q.k, q.gz / q.k]); [a, b] = aqui(a + (s * -q.gz * cada) / q.k, b + (s * q.gx * cada) / q.k); if (!libre(a, b)) break; } return l; });
  return [...lados[1].reverse(), ...lados[0].slice(1)];
}
/** Los puntos de la malla: el canto y el pie de cada muro, seguidos, para que la piedra salga limpia. */
function puntosDeTerrazas(pone, libre) {
  const visto = new Set();
  for (let i = 1; i < NIVEL.length; i++) for (let z = 51; z < 96; z += 0.7) for (let x = -9; x < 53; x += 0.7) {
    if (mascaraT(x, z) < 0.05) continue; const q = curvaT(x, z), e = (TT[i] - q.g) / q.k; if (Math.abs(e) > 0.5) continue;
    const a = x + (q.gx / q.k) * e, b = z + (q.gz / q.k) * e, c = `${i}|${Math.round(a / 0.62)}|${Math.round(b / 0.62)}`; if (visto.has(c)) continue; visto.add(c);
    for (const d of [0.03, -MURO_T, 0.5]) { const X = a + (q.gx / q.k) * d, Z = b + (q.gz / q.k) * d; if (libre(X, Z, d === 0.5 ? 0.5 : 0.3)) pone(X, Z); }
  }
  const { a, b } = ESCALERA, L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L; for (let t = -0.05; t <= 1.04; t += 0.05) for (const l of [-1.7, -1.25, 0, 1.25, 1.7]) { const X = mezcla(a[0], b[0], t) + nx * l, Z = mezcla(a[1], b[1], t) + nz * l; if (libre(X, Z, 0.28)) pone(X, Z); }
}
