// (661) La forma del mundo remendado: un rey de hierro, un oso sentado en su trono. Su capa cae hasta el valle y es una colcha, y cada remiendo es un mundo. Se sube por la tela, el regazo, la manga y
// la palma, y arriba, en la punta de la capucha, está la bandera de siempre. El cuerpo es una función de distancia: menos que 0, dentro. Aquí también van el camino, los rellanos y los ríos, en metros.
import { ruido3, relieve } from './tela.js';
import { fbm, mezcla, paso, suave, tabla, tope } from './util.js';

/** Junta dos volúmenes con una curva de `k` metros; `resta` quita el segundo. */
const une = (a, b, k) => { const h = tope(0.5 + (0.5 * (b - a)) / k); return mezcla(b, a, h) - k * h * (1 - h); };
const resta = (a, b, k) => -une(-a, b, k);
/** Un elipsoide girado `g` radianes de lado (en el plano de quien mira). */
const huevo = (cx, cy, cz, rx, ry, rz, g = 0) => { const c = Math.cos(g), s = Math.sin(g), r = Math.min(rx, ry, rz); return (x, y, z) => { const a = x - cx, b = y - cy, u = (a * c + b * s) / rx, v = (b * c - a * s) / ry, w = (z - cz) / rz, k = Math.hypot(u, v, w); return k < 1e-4 ? -r : (k * (k - 1)) / Math.hypot(u / rx, v / ry, w / rz); }; };
/** Una cápsula de `a` a `b`, con su grueso en cada punta. */
const hueso = (a, b, ra, rb = ra) => { const d = b.map((q, i) => q - a[i]), L = d.reduce((s, q) => s + q * q, 0); return (x, y, z) => { const t = tope(((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / L); return Math.hypot(x - a[0] - d[0] * t, y - a[1] - d[1] * t, z - a[2] - d[2] * t) - mezcla(ra, rb, t); }; };
const { abs, atan2, cos, hypot, max, min, sign, sin, sqrt } = Math;
/** El eje del rey: alrededor de él caen los pliegues. */
export const CX = 27, CZ = -5;
/** Una caja de aristas vivas, girada: `o` son [vuelta, cabeceo, ladeo]. */
const cajaD = (cx, cy, cz, hx, hy, hz, r = 0.2, [a, b, c] = [0, 0, 0]) => { const ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b), cc = cos(c), sc = sin(c); return (x, y, z) => { let u = x - cx, v = y - cy, w = z - cz; [u, w] = [u * ca - w * sa, u * sa + w * ca]; [v, w] = [v * cb + w * sb, w * cb - v * sb]; [u, v] = [u * cc + v * sc, v * cc - u * sc]; const p = abs(u) - hx + r, q = abs(v) - hy + r, s = abs(w) - hz + r; return hypot(max(p, 0), max(q, 0), max(s, 0)) + min(max(p, q, s), 0) - r; }; };
// ── La capa: de las rodillas y los hombros al prado, y ahí se vuelve tierra. ──
const caida = tabla([[0, 17], [21, 17.4], [25, 17], [28.6, 15.6], [33, 14.4], [40, 13.8], [50, 13.2], [57, 12.4], [64, 10.8], [70, 8.4], [75, 6], [78, 4], [79.6, 0], [81, -8]]);
const orilla = tabla([[-3.15, 52], [-2, 56], [-1.57, 60], [-1.05, 66], [-0.7, 76], [-0.3, 80], [0, 77], [0.3, 73], [0.62, 68], [1.05, 64], [1.57, 60], [2, 56], [3.15, 52]]);
const radio = (x, z) => { const dx = x - CX, dz = z - CZ, a = atan2(dx, dz), r = hypot(dx, dz), k = 79 / (orilla(a) + sin(a * 11 + 1) * 1.8), cerca = hypot(dx, dz * (dz > 0 ? 0.8 : 1.2)); return mezcla(cerca, r * k, paso(26, 52, r)); };
/** Los pliegues: bajan de los hombros, se abren y en el ruedo son quebradas. */
const pliegue = (x, z) => { const a = atan2(x - CX, z - CZ), r = hypot(x - CX, z - CZ), u = a * 2.1 + sin(a * 2.3 + 1) * 0.42 + (r - 30) * 0.005 + (fbm(x * 0.05 + 3, z * 0.05, 2) - 0.5) * 0.5 * paso(38, 60, r), f = abs(u - Math.round(u)) * 2; return (0.5 - f) * mezcla(0.8, 5.2, paso(20, 40, r)) * mezcla(1, 0.62, paso(52, 74, r)) + (fbm(x * 0.12, z * 0.12, 3) - 0.5) * 2.6 * paso(36, 56, r); };
/** El cauce: el agua del regazo baja por el pliegue de en medio. */
const cauce = (x, z) => z < 22 || z > 74 ? 0 : Math.exp(-(((x - 26.8) / 2.5) ** 2)) * paso(22, 27, z) * paso(74, 62, z);
const capa = (x, z) => { const k = cauce(x, z), c = caida(radio(x, z)); return c + pliegue(x, z) * (1 - k) - 1.5 * k; };
/** Pliegues que cuelgan: arrugan una tela alrededor del eje (cx, cz). */
const arruga = (x, z, cx, cz, n, g, f = 0) => (abs(sin(atan2(x - cx, z - cz) * n + f)) - 0.5) * g;
// Los faldones de la capa: salen de los hombros y caen por fuera de los brazos del trono.
const FALDON = [hueso([11, 33, -8.4], [-3, 12, -6], 6.4, 11), hueso([43, 33, -8.4], [57, 12, -6], 6.4, 11)];
// Las piernas bajo la colcha: muslos, rodillas y espinillas; en medio, el regazo.
const PIERNAS = [-1, 1].flatMap((l) => [hueso([CX + l * 7, 20.4, 0], [CX + l * 11.4, 21, 18.4], 6, 5.6), hueso([CX + l * 11.4, 21, 18.4], [CX + l * 12.2, 9, 23], 5.6, 6.6)]);
const SUBIDA = huevo(CX, 20.4, 1.6, 9.6, 5.4, 6.4); // la colcha, subida hasta el cinturón
const REGAZO = cajaD(CX, 15.8, 10, 9, 5.2, 11.4, 1.6), colcha = (x, y, z) => { if (y > 36) return y - 27; let d = (y - capa(x, z)) * 0.5; for (let i = 0; i < 4; i++) d = une(d, PIERNAS[i](x, y, z) - arruga(x, z, CX + (i < 2 ? -11.8 : 11.8), 12, 3.5, 1, 0.4) * paso(20, 13, y), 2.6); return une(une(d, REGAZO(x, y, z), 2.4), SUBIDA(x, y, z), 2.6); };
// El cuerpo: la túnica corta, el cinturón y el pecho.
const TORSO = huevo(CX, 31, -5, 11.6, 13.6, 8.4), FALDA = (x, y, z) => max(hypot((x - CX) / 1.3, z + 4.4) - 8.6 - tope((27 - y) / 7) * 2.6 - (abs(sin(atan2((x - CX) / 1.3, z + 4.4) * 9)) - 0.5) * 0.7 * paso(27, 23, y), y - 27, 17 - y) * 0.8, tunica = (x, y, z) => une(TORSO(x, y, z), FALDA(x, y, z), 0.6);
const cinto = (x, y, z) => { const r = hypot((x - CX) / 1.3, z + 4.4) - 9.2; return max(abs(r) - 0.9, abs(y - 27 - max(0, z) * 0.02) - 1.5) * 0.8; }, HEBILLA = cajaD(CX, 26.6, 6.1, 3.2, 2.4, 0.7, 0.3), HUECO = cajaD(CX, 26.4, 6.6, 2.2, 1.6, 1, 0.1), hebilla = (x, y, z) => max(HEBILLA(x, y, z), -HUECO(x, y, z));
// La esclavina, abierta en el pecho, y las mangas.
const ESCLAVINA = huevo(CX, 36.6, -4, 18.4, 5.6, 9.6), esclavina = (x, y, z) => max(ESCLAVINA(x, y, z) - arruga(x, z, CX, -4, 4.5, 1.1, 0.5) * paso(40, 34, y), -max(abs(x - CX) - 3.4 - max(0, 39 - y) * 0.7, 1 - z) * 0.8);
const MANGA_I = [hueso([12.4, 36, -4], [5.6, 29.6, 0.6], 6.6, 6), hueso([5.6, 30, 0.6], [7.6, 30.2, 7], 5.6, 5)], MANGA_D = [hueso([41.6, 36, -4], [49.6, 30, 1.6], 6.6, 6.6), hueso([49.8, 27.4, 3], [52, 35.6, 5.4], 9.2, 6.4)];
const mangas = (x, y, z) => { let d = une(MANGA_I[0](x, y, z), MANGA_I[1](x, y, z), 2.6) - arruga(x, z, 11, -6, 5, 1.1, 0.4); const e = une(MANGA_D[0](x, y, z), MANGA_D[1](x, y, z), 1.8) - arruga(x, z, 51, 4, 4.5, 1.3, 0.8); d = min(d, max(e, x > 44 ? y - 35.4 : -9)); return d; };
// ── La cabeza. ──
const HX = 27, HY = 47, HZ = -0.6, GIRA = -0.24, BAJA = 0.14, LADEA = 0.04, cg = cos(GIRA), sg = sin(GIRA), cb = cos(BAJA), sb = sin(BAJA), cl = cos(LADEA), sl = sin(LADEA);
/** De un punto del valle a la cabeza: x hacia su izquierda, y hacia arriba, z hacia donde mira. Y al revés. */
const enCabeza = (x, y, z) => { const a = x - HX, b = y - HY, c = z - HZ, u = a * cg - c * sg, w = a * sg + c * cg, v = b * cb + w * sb, q = w * cb - b * sb; return [u * cl + v * sl, v * cl - u * sl, q]; };
const alMundo = (U0, V0, q) => { const u = U0 * cl - V0 * sl, v = U0 * sl + V0 * cl, w = v * sb + q * cb; return [HX + u * cg + w * sg, HY + v * cb - q * sb, HZ - u * sg + w * cg]; };
// La capucha: cae en pico sobre la frente, con peso a los lados. Debajo de la tela, dos bultos bajos: las orejas.
const G0 = huevo(0, -0.6, -1.6, 9.8, 10, 10.6), PUNTA = hueso([0, -1, -3], [0, 9, -1.4], 9.6, 4.1), PICO = (u, v, w) => max(PUNTA(u / 1.14, v, w), (v - 10.4 - max(0, -1.6 - w) * 1.25) * 0.62), VISERA = hueso([0, 4.6, -1], [0, 6.5, 5], 5.4, 2.05), LOMO = huevo(-4.7, 6, 0.4, 4, 3, 4.4), CAE = huevo(0, -9.4, -2.6, 13, 7.6, 9.4), OREJAS = [-1, 1].map((l) => huevo(l * 8.5, 3.9, -4.6, 3.6, 3.6, 3, -l * 0.5));
/** La boca de la capucha: una ojiva honda. */
const ojiva = (x, y, z) => { const w = y > -2 ? 7 * tope(1 - ((y + 2) / 9) ** 1.7) ** 0.72 : 7 - 0.03 * (y + 2) ** 2; return max(abs(x) - w, -3 - z, y - 7.2, -13 - y) * 0.75; };
const capuchaDe = (u, v, w) => { let d = une(une(une(G0(u, v, w), PICO(u, v, w), 3), VISERA(u, v, w), 2.4), CAE(u, v, w), 3); d = une(d, LOMO(u, v, w), 1.6); for (const o of OREJAS) d = une(d, o(u, v, w), 2); d -= (abs(sin(atan2(u, w) * 4.5 + v * 0.05)) - 0.5) * 0.9 * paso(-1, -9, v); return resta(d, ojiva(u, v, w), 0.5); };
// La máscara: una sola plancha, lisa y convexa, con el ceño en V, las cuencas hondas y el hocico corto. Las juntas y la sombra de las cuencas las pinta el sombreador; la rejilla, la nariz y los remaches van aparte (remiendo-a-piezas.js).
const PLANCHA = huevo(0, -0.8, -2.5, 7.9, 8.2, 7), QUIJADA = (u, v, w) => { const a = 5.9 + (v + 5) * 0.16; return (((abs(u) / a) ** 5 + (abs(v + 5) / 4.1) ** 5 + (abs(w + 2.6) / 6.5) ** 5) ** 0.2 - 1) * 4.1; }, MORRO = huevo(0, -4, 1.1, 4.1, 3.2, 4.5), CENO = [-1, 1].map((l) => hueso([l * 0.3, 1, 4.5], [l * 6, 3.5, 1.9], 1.15, 0.95));
const ceno = (u) => 0.1 + 0.37 * (abs(u) - 1.1), cuenca = (u, v) => { const a = abs(u) - 3.15, b = v + 0.2, p = a * 0.94 + b * 0.342, q = b * 0.94 - a * 0.342; return max((hypot(p / 2.1, q / 1.08) - 1) * 1.08, (v - ceno(u)) * 0.92); }, boca = (u, v) => max(abs(u) - 3.3 + (v + 5.3) * 0.16, abs(v + 5.3 + u * u * 0.03) - 1.12);
const lisa = (u, v, w) => { let d = une(une(PLANCHA(u, v, w), QUIJADA(u, v, w), 1), MORRO(u, v, w), 1.8); for (const p of CENO) d = une(d, p(u, v, w), 1.2); return d; };
const mascaraDe = (u, v, w) => { let d = lisa(u, v, w); if (w > 0 && d < 3) { d = resta(d, max(cuenca(u, v), 1.7 - w), 0.22); d = resta(d, max(boca(u, v), -0.75 - d), 0.12); } return d; };
const capucha = (x, y, z) => { const q = enCabeza(x, y, z); let d = q[0] ** 2 + q[1] ** 2 + q[2] ** 2 > 560 ? 9 : capuchaDe(...q); d = une(d, esclavina(x, y, z), 1.6); return d < 3 && y > 36 ? resta(d, max(abs(q[0]) - 6.5 + tope((-6 - q[1]) / 4) * 1.6, -9.3 - q[1], q[1] - 3, 1.2 - q[2]) * 0.8, 0.5) : d; };
const cara = (x, y, z) => { const q = enCabeza(x, y, z), e = q[0] ** 2 + q[1] ** 2 + q[2] ** 2; return e > 220 ? sqrt(e) - 11 : mascaraDe(...q); };
// ── Los guanteletes: puño acampanado, dorso de placa, nudillos y dedos de tres piezas. ──
/** Un dedo de armadura por sus puntos: cada tramo, una placa de ocho lados; en cada junta, su nudillo. `lado`, el ancho de la mano. */
const dedo = (P, r, lado = [1, 0, 0]) => { const S = P.slice(1).map((q, i) => { const a = P[i], e = q.map((n, k) => n - a[k]), L = hypot(...e), u = e.map((n) => n / L), s0 = lado.map((n, k) => n - u[k] * (lado[0] * u[0] + lado[1] * u[1] + lado[2] * u[2])), l = hypot(...s0), s = s0.map((n) => n / l), n = [u[1] * s[2] - u[2] * s[1], u[2] * s[0] - u[0] * s[2], u[0] * s[1] - u[1] * s[0]], g = r * (1.02 - i * 0.07); return (x, y, z) => { const A = x - a[0], B = y - a[1], C = z - a[2], h = A * u[0] + B * u[1] + C * u[2], p = abs(A * s[0] + B * s[1] + C * s[2]), o = abs(A * n[0] + B * n[1] + C * n[2]); return max(max(p, o, (p + o) * 0.74) - g * (1 - 0.1 * tope(h / L)), abs(h - L / 2) - L / 2 + 0.1); }; }), N = P.map((q, i) => huevo(...q, r * (1.08 - i * 0.07), r * (1.08 - i * 0.07), r * (1.08 - i * 0.07))); return (x, y, z) => { let d = 99; for (const s of S) d = min(d, s(x, y, z)); for (const n of N) d = min(d, n(x, y, z)); return d; }; };
/** Un dedo que se afina: tres falanges redondas y, en cada junta, su nudillo, que sobresale poco. */
const huesos = (P, r) => { const R = [1, 0.92, 0.8, 0.6].map((k) => k * r), S = [0, 1, 2].map((i) => hueso(P[i], P[i + 1], R[i], R[i + 1])), N = [1, 2].map((i) => huevo(...P[i], R[i] * 1.13, R[i] * 1.13, R[i] * 1.13)); return (x, y, z) => { let d = min(S[0](x, y, z), S[1](x, y, z), S[2](x, y, z)); for (const n of N) d = min(d, n(x, y, z)); return d; }; };
const AGARRA = [-3.5, -1.2, 1.1, 3.4].map((q) => dedo([[7.8 + q, 29.2, 15.4], [7.7 + q * 1.06, 29, 19.2], [7.6 + q * 1.06, 25.8, 20.8], [7.6 + q * 1.02, 23.2, 19.4]], 1.12)), PULGAR_I = dedo([[11.6, 28.8, 11.6], [13.4, 27.4, 14.6], [13, 25, 16.8]], 1.2, [0, 0, 1]), DORSO_I = cajaD(7.8, 29.6, 12.4, 4.7, 1.7, 3.6, 0.7, [0, 0.06, 0]);
const PUNO_I = (x, y, z) => { const r = mezcla(3.4, 6, tope((9.4 - z) / 6)); return max(hypot(x - 7.6, y - 30) - r, z - 9.6, 3.6 - z) * 0.8; };
// La mano que ofrece: la palma es una plaza; los dedos se abren en abanico por la orilla de atrás y de afuera, finos hacia la punta y apenas curvados.
const PALMA = (x, y, z) => { const u = (x - 52.4) / 5.3, w = (z - 7.4) / 4.9, r = hypot(u, w); return max((r - 1) * 4.9, y - 47.1, 44 + 1.7 * r * r - y) * 0.85; }, DEDOS = [[14, 6.6, 1.12, 0.1], [39, 8, 1.2, 0], [64, 8.4, 1.22, 0], [89, 7.6, 1.14, 0], [128, 5.2, 1.5, 0]].map(([g, L, r, k]) => { const a = (g * Math.PI) / 180, ux = cos(a), uz = -sin(a), P = [[0, 0], [0.32, 0.17], [0.52, 0.5], [0.44, 0.86]].map(([o, h]) => [52.4 + ux * (4.5 + o * L), 45.9 + h * L, 7.4 + uz * (4.1 + o * L) + k * h * 3]); return huesos(P, r); });
const PUNO_D = (x, y, z) => { const t = tope((44.6 - y) / 8.6), r = mezcla(3.4, 6.6, t * t * 0.6 + t * 0.4); return max(hypot(x - mezcla(52.4, 52, t), z - mezcla(7.4, 5.6, t)) - r, y - 45, 35.6 - y) * 0.8; };
const manos = (x, y, z) => { let d; if (x < 28) { d = hypot(x - 8, y - 27, z - 13) - 11; if (d > 2) return d; d = min(DORSO_I(x, y, z), PUNO_I(x, y, z), PULGAR_I(x, y, z)); for (const e of AGARRA) d = min(d, e(x, y, z)); return d; } d = hypot(x - 54, y - 45, z - 6) - 14.5; if (d > 2) return d; d = min(PALMA(x, y, z), PUNO_D(x, y, z)); for (const e of DEDOS) d = min(d, e(x, y, z)); return d; };
// Los broches y su cadena.
const BROCHES = [-1, 1].map((l) => ({ x: CX + l * 11.6, y: l < 0 ? 38.8 : 41, z: 4.6, a: l * 0.34 })), broches = (x, y, z) => { let d = max(hypot(y - 39.9, z - 4.6) - 6.2, abs(x - CX) - 17); if (d > 2) return d; d = 99; for (const { x: a, y: b, z: c, a: g } of BROCHES) { const u = (x - a) * cos(g) - (z - c) * sin(g), w = (x - a) * sin(g) + (z - c) * cos(g), v = (y - b) * 0.96 + w * 0.26, q = w * 0.96 - (y - b) * 0.26, r = hypot(u, v); d = min(d, max(r - 3.9, abs(q) - 0.9), max(abs(r - 3.5) - 0.5, abs(q) - 1.3), max(r - 1.5, abs(q) - 1.5)); } return d; };
/** La cadena, tensa de broche a broche: sube siempre, y por encima se camina. */
const CUELGA = Array.from({ length: 8 }, (_, i) => { const s = i / 7; return [mezcla(18.6, 36.4, s), 8.6, 35.95 + 2.2 * s - 2.1 * s * (1 - s)]; }), cadena = () => 9;
// ── El trono: asiento, brazos con su remate, respaldo de aguja y contrafuertes. ──
const AGUJAS = [[CX - 17.6, -15, 2, 43, 54], [CX + 17.6, -15, 2, 43, 54], [CX - 11, -16.4, 1.8, 54, 66], [CX + 11, -16.4, 1.8, 54, 66], [CX - 23.4, -13.4, 1.6, 32, 42], [CX + 23.4, -13.4, 1.6, 32, 42]];
const BRAZOS = [7.8, 46.2].flatMap((x) => [cajaD(x, 17, 3.6, 4.2, 9.4, 14.6, 0.3), cajaD(x, 26, 3.8, 5, 1.3, 15.4, 0.3), cajaD(x, 16, 18, 5, 9, 1.6, 0.3), cajaD(x, 9, 4, 5.4, 2.4, 16, 0.3)]), ASIENTO = cajaD(CX, 13, -2, 18, 6.4, 13, 0.4);
const trono = (x, y, z) => {
  let d = max(abs(x - CX) - 26, abs(z + 5) - 27, y - 67); if (d > 3) return d; d = max(abs(x - CX) - 18.4, abs(z + 15.6) - 1.7, y - 59 + abs(x - CX) * 0.95, 4 - y); const n = abs(((((x - CX) / 4.6) % 1) + 1.5) % 1 - 0.5) * 4.6; d = min(d, max(n - 0.6, abs(z + 15.6) - 2.5, y - 57 + abs(x - CX) * 0.95, abs(x - CX) - 17, 4 - y));
  for (const b of BRAZOS) d = min(d, b(x, y, z)); d = min(d, ASIENTO(x, y, z)); for (const [a, c, g, h, p] of AGUJAS) d = min(d, max(max(abs(x - a), abs(z - c), (abs(x - a) + abs(z - c)) * 0.75) - g * (1 - tope((y - h) / (p - h))), y - p, 4 - y));
  for (const l of [-1, 1]) d = min(d, max(abs(x - CX - l * 11) - 1.1, -16 - 14 * tope((46 - y) / 40) ** 1.6 - z, z + 14, y - 46, 4 - y)); // los contrafuertes de atrás
  // El rosetón, en lo alto de la espalda: un aro, sus ocho radios y el ojo; el hueco lo llena un vitral.
  if (z < -14) { const u = x - CX, v = y - 46, r = hypot(u, v), g = abs(((atan2(u, v) / 0.7854 + 8.5) % 1) - 0.5) * 0.7854 * r; d = max(d, -max(r - 5.4, z + 16.6)); d = min(d, max(abs(r - 5.7) - 0.7, abs(z + 17.2) - 1.2), max(min(g - 0.3, abs(r - 2) - 0.4), r - 5.4, abs(z + 17) - 0.7)); }
  return d * 0.8;
};
const COLA = hueso([CX, 32, -18], [CX, 11, -26], 7.6, 14);
const tela = (x, y, z) => { let d = colcha(x, y, z); for (const f of FALDON) d = une(d, f(x, y, z) - arruga(x, z, CX, 0, 7, 1.6) * paso(34, 24, y), 3); return z < -8 ? une(d, COLA(x, y, z) - arruga(x, z, CX, -14, 7, 1.8) * paso(38, 26, y), 3) : d; };
const verde = (x, y, z) => min(capucha(x, y, z), mangas(x, y, z)), hierro = (x, y, z) => min(cara(x, y, z), manos(x, y, z), broches(x, y, z), cadena(x, y, z), hebilla(x, y, z)), cuero = (x, y, z) => cinto(x, y, z);
const piel = (x, y, z) => { const d = min(tela(x, y, z), verde(x, y, z)); return min(d > 4 ? d - 2.4 : d - relieve(x, y, z), tunica(x, y, z)) + ruido3(x, y, z, 0.16) * 0.35; }, solido = (x, y, z) => min(piel(x, y, z), hierro(x, y, z), cuero(x, y, z), trono(x, y, z));
/** Un punto de la falda de la punta: hacia dónde mira (grados; 0, al frente; +, a la derecha), a qué altura y cuánto se mete en la tela. */
const falda = (g, y, mete = 0.55) => { const s = sin((g * Math.PI) / 180), c = cos((g * Math.PI) / 180), en = (r) => [HX + s * r, y + 0.5, -1.6 + c * r]; let r = 16; for (let i = 0; i < 400 && capucha(...en(r)) > 0.03; i++) r -= max(0.05, capucha(...en(r)) * 0.6); const [x, , z] = en(r - mete); return [x, z, y, 'rama']; };
/** Un punto de una lista, con lo que se pisa ahí. */
const de = (que, l) => l.map((p) => [p[0], p[1], p[2], p[3] ?? 'rama', que]);
const SALE = [...de('losa', [[-17.8, 102.9], [-9.6, 95.6]]), ...de('calle', [[-3.4, 87], [-3.4, 78.4, 1.05], [-8.4, 70.6, 1.8], [-13.4, 62.6, 4.8], [-15.4, 55.4, 7], [-14.2, 48.4, 9.5]])].map(([x, z, y, , q]) => [x, z, y, undefined, q]);
/** La vuelta por fuera del puño: de la izquierda a la derecha, por delante, a `r` metros del eje. */
const FAJA = Array.from({ length: 8 }, (_, i) => { const t = i / 7, a = mezcla(-0.98, 0.62, t); return [52.2 + sin(a) * mezcla(8.6, 7.7, t), 6.2 + cos(a) * 9.6, mezcla(39.1, 45.1, t)]; });
/** La vuelta por la falda de la punta, sin copiar cada bulto de la tela. */
const VUELTA_ = [[52, 52.2], [33, 52.9], [12, 53.6], [-10, 54.2], [-32, 54.7], [-56, 55.2]].map((q) => falda(...q)); for (let v = 0; v < 3; v++) for (let i = 1; i < 5; i++) for (const e of [0, 1]) VUELTA_[i][e] = (VUELTA_[i - 1][e] + VUELTA_[i][e] * 2 + VUELTA_[i + 1][e]) / 4;
// El trazado: ciudad, desierto, noche, hielo, el lago del regazo, el cinturón, la mano que descansa, el broche, la cadena bajo la máscara, el otro broche, el puño, la palma, el hilo de luz y la capucha.
const SUBE = [
  ...de('grada', [[-10.6, 43.4, 12.4], [-5.4, 42.4, 14.2], [0, 43.6, 15.6], [4.6, 42.6, 16.2], [9, 39.6, 16.45], [12.4, 38, 16.6]]), ...de('roca', [[15.4, 37.8, 16.7], [20, 37.6, 16.9], [27, 37.4, 17.15, 'puente'], [32.6, 36.8, 17.4, 'puente']]), ...de('hielo', [[36, 35.8, 17.6], [41, 34, 17.95], [45.8, 31.4, 18.3], [49.8, 28.6, 18.65], [51.6, 25.8, 18.95], [50.6, 23.4, 19.25], [47.8, 23, 19.5], [44.2, 25, 19.8], [40.2, 26.4, 20.15], [36.4, 25.7, 20.5]]), ...de('tabla', [[33.4, 23, 20.9], [31.4, 20, 21.45], [30.7, 16.8, 21.9], [30.8, 13.4, 22.25]]),
  ...de('cuero', [[29.9, 10.6, 22.9], [27, 9.2, 23.75], [22.4, 8.8, 25.2], [18, 10, 26.9]]), ...de('hierro', [[14.6, 12.4, 28.6], [11.6, 14.3, 30], [8.2, 15, 31.1], [5, 14.8, 31.9], [2.6, 13.2, 32.5], [1.4, 10.8, 33.4], [2.4, 8.4, 34.3]]), ...de('tela', [[5.4, 7.4, 35.1], [9, 7.6, 35.6], [12, 8.1, 35.8]]), ...de('hierro', [[15.4, 8.5, 35.9], [17.6, 8.6, 35.95]]),
  ...de('cadena', CUELGA.map((p, i) => (i ? [...p, 'puente'] : p))), ...de('hierro', [[37.4, 8.6, 38.2], [40.2, 8.5, 38.5], [42.8, 9.4, 38.8], ...FAJA, [59, 12.7, 45.55], [60.3, 11, 45.9], [59.8, 9.3, 46.25], [57.6, 8.9, 46.55], [54.4, 9.8, 46.9], [50.6, 10.4, 47.2], [48.2, 8.9, 47.3], [46.7, 6.7, 47.5]]),
  ...de('luz', [[43.8, 4.8, 48.6, 'puente'], [40, 4.0, 50, 'puente'], [36.6, 4.0, 51.1, 'puente']]), ...de('tela', [...VUELTA_, [22.1, 0, 55.75], [22.3, -1.4, 56.25], [23.4, -2.3, 56.8], [25.2, -2, 57.3], [26.8, -1.5, 57.5], [28.3, -1, 57.5]]),
];

/** El suelo del valle bajo la capa: el ruedo, con el prado de siempre, y arriba, hasta donde la tapa la tela, once metros. `hoy`, la montaña de siempre. */
export const pie = (x, z, hoy) => { const r = radio(x, z), c = r < 82 ? capa(x, z) - 3.4 * paso(56, 50, r) - 0.02 : -9; return max(-suave(-hoy, -9, 2.4), c < 15 ? c : 11); };
export const ruta = [...SALE, ...SUBE];
/** Qué se pisa en cada punto del trazado: [x, z, y, qué]. */
export const pisos = ruta.map(([x, z, y, , q]) => [x, z, y, q]);
/** Dónde queda cada campamento: [x, z, radio, orla, largo]. Los de `PISO` van sobre la tela o el hierro, a esa altura; la poza, en el suelo. */
export const RELLANOS = { cabana: [27, 8.4, 1.6, 0.6, 1.4], torre: [52.4, 7, 3.2, 1, 1.3], cumbre: [26.7, -1.2, 3.2, 0.8, 1.3], osos: [13.4, -1, 3, 0.8, 1.4], poza: [26.2, 55.8, 3.2, 1.6, 1.2] };
export const PISO = { cabana: 23.75, torre: 47.1, cumbre: 57.5, osos: 41.6 };
/** Dónde se detiene «Tú» en cada campamento, [x, y, z]: en 100k y en 1M, a un lado, para no tapar el taller ni la esfera. */
export const PARA = { cabana: [22.9, 25.1, 8.8], torre: [58.8, 45.5, 12.8], cumbre: [28.3, 57.5, -1] };
/** Donde no crece nada: [x, z, radio, cuánto más ancho que hondo]. */
export const CLAROS = [[27, 24, 24, 1.5], [27, 42, 9, 1], [50.8, 59, 2.2, 1] /* por donde salen las cabinas */];
export const RIO_ALTO = [[27, 29], [26.8, 33], [26.8, 38], [26.6, 43], [26.4, 47], [26.4, 50.4]].map(([x, z]) => [x, z, capa(x, z) + 0.35]);
export const RIO_BAJO = [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]];
export { AGUJAS, alMundo, BROCHES, broches, capa, capuchaDe, cara, CUELGA, enCabeza, lisa, manos, piel, radio, solido, trono };
