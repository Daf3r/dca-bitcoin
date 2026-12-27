// ── Las terrazas de los pinares (boceto 56). Se cose en terreno.js, delante de `ANCHO`: la loma de hoy, cortada en escalones por sus propias curvas de nivel, con muro de piedra en cada canto. ──
// El sendero y el río se trazan antes, sobre la loma lisa (`HAY_T` en 0); por eso suben parejos y las terrazas llegan hasta ellos.
export const NIVEL = [0.4, 1.75, 3.3, 4.95, 6.72, 8.6, 10.6, 12.6, 14.6, 16.4];
const TT = NIVEL.map((y, i) => (i ? (y + NIVEL[i - 1]) / 2 : -99)), MURO_T = 0.34;
let HAY_T = 0, CAMPO_T = null, LADO_T = null;
/** La escalera de la escuela: del prado al patio, derecha. */
export const ESCALERA = { a: [8.7, 95.4], b: [14.6, 83.7], ya: 0.62, yb: 6.72, ancho: 1.35 };
const enEscalera = (x, z) => { const { a, b } = ESCALERA, dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), t = ((x - a[0]) * dx + (z - a[1]) * dz) / (L * L); return { t, l: Math.abs((x - a[0]) * dz - (z - a[1]) * dx) / L }; };
const cajaT = (x, z, x0, x1, z0, z1, m) => paso(-m, 0, x - x0) * paso(m, 0, x - x1) * paso(-m, 0, z - z0) * paso(m, 0, z - z1);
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
    let q = new Float32Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const a = X0 + i, b = Z0 + j, k = Math.max(cajaT(a, b, 10, 20.6, 69, 83.4, 3.4), cajaT(a, b, 19, 28, 68.4, 74.4, 3)); q[j * W + i] = mezcla(base0(a, b), 6.95, k); }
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
