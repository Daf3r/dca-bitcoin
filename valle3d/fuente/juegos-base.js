// (766) Lo que comparten los juegos del prado: los pasos de quien corre, el óvalo por donde dan la vuelta, dónde se para cada uno y unas poses. No se dibuja nada.
import { TOMA as V } from './gestos.js';
import { capas, entre, TALLA } from './tres-lugares.js';
import { mezcla, paso, tope } from './util.js';

/** Las cuentas de Math, sacadas una sola vez: los archivos de los juegos van juntos y cada copia pesa. */
export const { PI, abs, atan2, ceil, cos, floor, hypot, max, min, round, sin } = Math;
export const L = { ...TALLA.abajo, peluche: 2.05, peque: 2.05 }, CINCO = ['guia', 'peque', 'camisita', 'peluche', 'chiquitin'];
export const corto = (a) => a - 2 * PI * round(a / (2 * PI));
/** Lo que avanza en una vuelta de paso, en partes de lo que mide: al correr, la zancada se alarga. */
const zancada = (v, l) => 0.577 + 0.42 * paso(1.3, 2.6, (v * 2.4) / l);

/** Los pasos de quien va por `sitio(u)`: [x, z, hacia dónde mira si está quieto], de 0 a `T`. Se apuntan una vez: por dónde va, hacia dónde queda (voltea sin prisa, y al andar mira por donde va) y cuántos pasos lleva. */
const CADA = 0.05;
export function pasos(sitio, T, l, cierra = true) {
  const n = ceil(T / CADA), P = Array.from({ length: n + 1 }, (_, i) => sitio(min(T, i * CADA))), va = (i) => { const a = P[max(0, i - 1)], b = P[min(n, i + 1)]; return hypot(b[0] - a[0], b[1] - a[1]) / (CADA * (min(n, i + 1) - max(0, i - 1))); }, R = [], S = [], G = [];
  let r = P[0][2];
  for (let i = 0; i <= n; i++) { const a = P[max(0, i - 3)], b = P[min(n, i + 3)], k = paso(0.12, 0.6, va(i)), hacia = k ? atan2(b[0] - a[0], b[1] - a[1]) : 0, q = k ? P[i][2] + corto(hacia - P[i][2]) * k : P[i][2]; r += corto(q - r); R.push(r); }
  // Voltea parejo: cada rumbo es el de su medio segundo.
  const suave = (A) => A.map((_, i) => { let s = 0, p = 0; for (let j = -9; j <= 9; j++) { const w = 1 - abs(j) / 10; s += A[tope(i + j, 0, n)] * w; p += w; } return s / p; });
  const Q = suave(suave(R)), sobra = corto(Q[n] - P[0][2]), falta = corto(P[0][2] - Q[0]);
  if (cierra) for (let i = 0; i <= n; i++) Q[i] += falta * (1 - paso(0, 1, (i * CADA) / 1.5)) - sobra * paso(0, 1, (i - n) * CADA / 1.5 + 1); // acaba mirando a donde empezó
  let z = 0;
  for (let i = 0; i <= n; i++) { const v = va(i), g = i ? abs(Q[i] - Q[i - 1]) / CADA : 0; if (i) z += (v * CADA) / (zancada(v, l) * l) + (g * CADA * 0.5 * (1 - paso(0.2, 0.8, v))) / (0.577 * l); G.push(z); S.push(max(tope(v / 0.9), 0.42 * tope(g / 1.1))); }
  const en = (A, u) => { const f = tope(u / CADA, 0, n - 0.001), i = floor(f); return mezcla(A[i], A[i + 1], f - i); }, X = P.map((p) => p[0]), Z = P.map((p) => p[1]);
  return { T, zanco: z, giro: Q[n] - Q[0], en: (u) => ({ x: en(X, u), z: en(Z, u), ry: en(Q, u), anda: en(S, u), zanco: en(G, u) }) };
}
/** De `A` a `B` metros entre los segundos `a` y `b`, arrancando y frenando suave. */
export const tramo = (A, B, a, b, u) => { const D = B - A, T = b - a, r = min(1, T / 3), v = D / (T - r), w = tope(u - a, 0, T); return A + (w < r ? (v * w * w) / (2 * r) : w > T - r ? D - (v * (T - w) ** 2) / (2 * r) : v * (w - r / 2)); };

/** El prado donde corren: el medio, y cuánto a cada lado. Libre en los tres mapas. */
export const EL = { x: 4.2, z: 105.3, a: 9.2, b: 2.7 }, N = 720;
const ARCO = [0];
for (let i = 1; i <= N; i++) { const t = (2 * PI * i) / N, s = (2 * PI * (i - 1)) / N; ARCO.push(ARCO[i - 1] + hypot(EL.a * (sin(t) - sin(s)), EL.b * (cos(t) - cos(s)))); }
export const VUELTA = ARCO[N];
/** El metro `s` de la vuelta, corrido `n` hacia afuera. El cero queda enfrente. */
export function enVuelta(s, n = 0) { const e = ((s % VUELTA) + VUELTA) % VUELTA; let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (ARCO[m] <= e) a = m; else b = m; } const t = (2 * PI * (a + (e - ARCO[a]) / (ARCO[b] - ARCO[a]))) / N, nx = EL.b * sin(t), nz = EL.a * cos(t), l = hypot(nx, nz); return [EL.x + EL.a * sin(t) + (nx / l) * n, EL.z + EL.b * cos(t) + (nz / l) * n]; }
/** Por dónde va quien pasa por esos puntos: sin esquinas, y a tantos metros de haber salido. */
export const porVia = (P) => { const l = [0]; for (let v = 0; v < 2; v++) P = P.flatMap((p, i) => (i ? [[mezcla(P[i - 1][0], p[0], 0.25), mezcla(P[i - 1][1], p[1], 0.25)], [mezcla(P[i - 1][0], p[0], 0.75), mezcla(P[i - 1][1], p[1], 0.75)], ...(i === P.length - 1 ? [p] : [])] : [p])); for (let i = 1; i < P.length; i++) l.push(l[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { largo: l.at(-1), en(d) { let i = 1; while (i < l.length - 1 && l[i] < d) i++; const k = tope((d - l[i - 1]) / (l[i] - l[i - 1] || 1)); return [mezcla(P[i - 1][0], P[i][0], k), mezcla(P[i - 1][1], P[i][1], k)]; } }; };
/** De pie en la ronda: así llegan al prado, así empieza y acaba cada juego y desde ahí se van (tres-lugares.js: `RATOS`). Van en el óvalo, a un brazo uno de otro. @type {Record<string, number[]>} */
export const FILA = { guia: [1.29, 102.74, -0.26], peque: [-1.29, 103.13, -0.24], camisita: [-3.49, 103.82, -0.21], peluche: [-5, 105.38, 0.02], chiquitin: [4.06, 102.6, -0.28] };
/** Lo que anda `q`, contado como un libreto: `[desde qué segundo, hasta cuál, [x, z]…]`, cada tramo desde donde acabó el otro; y `mira`, hacia dónde queda si está parado: `[desde, rumbo]`. */
export function libreto(q, T, anda, mira = []) {
  let p = FILA[q];
  const l = anda.map(([a, b, ...P]) => { const via = porVia([p, ...P]); p = P.at(-1); return { a, b, via }; });
  return pasos((u) => { const g = l.findLast((x) => u >= x.a), [x, z] = g ? g.via.en(tramo(0, g.via.largo, g.a, g.b, u)) : FILA[q]; return [x, z, mira.findLast(([a]) => u >= a)?.[1] ?? FILA[q][2]]; }, T, L[q]);
}
/** Aplaude. */
export const APLAUDE = (u) => [V.junta, V.abre, 0.24 + 0.24 * sin(u * 7.2)];
/** Con los brazos por delante, para alcanzarlo; y tapándose los ojos, para contar. */
export const ALCANZA = { en: [15, 47, 41], dedos: [0.05, 0.2, 1], palma: [0, -1, 0.2], polo: [38, 30, 6] }, TAPA = { en: [12.5, 62, 34], dedos: [-0.45, 0.85, -0.1], palma: [-0.2, 0, -1], polo: [42, 40, 10] }, SUDA = { en: [20, 74, 25], dedos: [-0.8, 0.5, 0], palma: [-0.2, -0.2, -1], polo: [46, 50, 4] };
export const bota = (a, n, w) => (w > a && w < a + 0.62 * n ? ((w - a) % 0.62) / 0.62 : 0);
/** Por qué metro del óvalo va cada uno en la ronda (`FILA`): así dan la vuelta todos juntos sin cambiar de lugar. */
export const METRO = (() => { const l = [-17.2], a = (p, q) => 0.4704 * (L[p] + L[q]); for (let i = 1; i < 4; i++) l[i] = l[i - 1] + a(CINCO[i - 1], CINCO[i]); return { ...Object.fromEntries(CINCO.map((q, i) => [q, l[i]])), chiquitin: l[0] - a('chiquitin', 'guia') }; })();
/** Lo que hace el cuerpo, contado como una lista: `[qué, desde, hasta, cuánto, con cuál mano]`. `qué`: una pose (o quién la da en ese segundo), un número del cuerpo (`gira`, `baja`…), `baila`, o `brinca` (desde cuándo y cuántas veces). */
export function actua(u, l, H = { cola: 1 }) {
  const m = [[], []];
  for (const [que, a, b, n = 1, cual] of l) {
    if (que === 'brinca') { H.brinca ||= bota(a, b, u); continue; }
    const k = n * entre(a, a + 0.5, b - 0.5, b, u);
    if (!k) continue;
    if (que === 'baila') H.mece = (H.mece ?? 0) + 0.5 * k * sin(u * 7);
    else if (typeof que === 'string') H[que] = (H[que] ?? 0) + k;
    else for (const i of cual === undefined ? [0, 1] : [cual]) m[i].push([typeof que === 'function' ? que(u, i) : que, k]);
  }
  H.manos = m.map((c) => (c.length ? capas(...c) : null));
  return H;
}
/** Entre una vuelta y otra toman aire: se ríen, se secan la frente, y el que sigue alza la mano. `u`: menos de cero, todavía no empieza; `resto`, lo que descansan. */
export function respira(q, u, T, resto) {
  const i = CINCO.indexOf(q), c = u < 0 ? -u : u - T, cansa = u < 0 ? 0 : entre(0.2, 1.1, resto - 3.4, resto - 2, c), listo = u < 0 ? 1 - paso(1.2, 2, c) : paso(resto - 1.8, resto - 0.8, c), s = c + i * 1.7, seca = cansa * entre(1.4 + i * 0.5, 2.2 + i * 0.5, 3.6 + i * 0.5, 4.4 + i * 0.5, c);
  return { cola: 1, prepara: 0.25 * cansa * (0.5 + 0.5 * sin(s * 5)), baja: 0.22 * cansa, mece: 0.3 * sin(s * 1.1) * (1 - cansa) + 0.4 * listo * sin(c * 7), cielo: 0.1 * listo, gira: 0.35 * sin(s * 0.6), manos: [capas([V.panza, 0.85 * cansa], [V.sube, 0.8 * listo * (i % 2)]), capas([V.panza, 0.85 * cansa * (1 - seca)], [SUDA, seca], [V.sube, listo * (i ? 0.7 : 1)])] };
}
/** Un juego: lo que dura, por dónde van y qué hacen. `anda` y `mira`, como los pide `libreto`; `hace`, como la pide `actua`: una lista, o una función del segundo que la da. */
export const juego = (T, R) => ({ T, va: Object.fromEntries(CINCO.map((q) => [q, libreto(q, T, R[q].anda, R[q].mira)])), hace: (q, u, resto) => (u < 0 || u >= T ? respira(q, u, T, resto) : actua(u, typeof R[q].hace === 'function' ? R[q].hace(u) : R[q].hace)) });
/** Una postura a medio camino entre dos. */
export const posa = (A, B, k) => Object.fromEntries(Object.keys(A).map((n) => [n, typeof A[n] === 'number' ? mezcla(A[n], B[n] ?? A[n], k) : A[n]?.map((v, i) => mezcla(v, B[n][i], k))]));
/** Se agacha a tomar algo del pasto, o a dejarlo, a los `a` segundos. */
export const agacha = (a) => [['prepara', a - 0.8, a + 0.8, 0.9], ['baja', a - 0.8, a + 0.8, 0.6]];
/** El radio de la pelota. */
export const RADIO = 0.36;
/** Lo que sostiene una pelota: a qué altura de su cuerpo y qué tan adelante le queda, y las dos patitas que la aprietan. `y`, en medidas de oso. */
export const LEJOS = (l) => 21 + (RADIO * 90) / l;
export const ABRAZA = (l, y = 37) => ({ en: [min(17.5, (RADIO * 94) / l + 1.4), y, LEJOS(l) - 1], dedos: [-0.08, 0.15, 1], palma: [-1, 0, 0], polo: [40, y - 14, 0] });
