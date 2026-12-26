// (651) La forma del reino: una peña con tres anillos de muralla. Cada puerta es un campamento, el camino las cruza todas y arriba está la capital, con la bandera de siempre. Aparte, en su propio risco, la torre de los libros.
// El cuerpo es una función de distancia: menos que 0, dentro de la roca. Aquí también van el camino, los rellanos y los ríos, en metros.
import { mezcla, paso, ruido, tope } from './util.js';
/** Ruido con volumen, de -0.5 a 0.5. */
const ruido3 = (x, y, z, f) => (ruido(x * f + y * f * 0.31 + 3, z * f - y * f * 0.27) + ruido(y * f + 11, (x + z * 0.7) * f)) / 2 - 0.5;
/** Un pico de caras planas: `caras`, hacia dónde mira cada una (0, a la derecha; 90, a quien mira) y cuánto cae por metro. */
const pico = (cx, cz, y, caras) => { const c = caras.map(([a, m]) => [Math.cos((a * Math.PI) / 180) * m, Math.sin((a * Math.PI) / 180) * m]); return (x, z) => { let q = -1e9; for (const [u, w] of c) q = Math.max(q, (x - cx) * u + (z - cz) * w); return y - q; }; };
const { abs, cos, sin, hypot, PI, max, min } = Math;
/** Cada peldaño de la peña: su centro, medio ancho, medio hondo, cuánto se deforma y a qué altura va su piso. */
export const PENAS = [
  { cx: 22, cz: -6, rx: 40, rz: 35, on: 0.13, s: 3, piso: (x) => mezcla(13, 18.6, tope((x - 5) / 51)) },
  { cx: 13, cz: -6, rx: 27, rz: 21, on: 0.12, s: 21, piso: (x) => mezcla(27.5, 31, tope((x - 9) / 25)) },
  { cx: 17, cz: -12, rx: 17, rz: 12, on: 0.1, s: 47, piso: () => 39 },
  { cx: 53, cz: -6, rx: 9.2, rz: 8.6, on: 0.16, s: 71, piso: (x) => mezcla(33.4, 35.6, tope((x - 46) / 6)) },
  { cx: 14.4, cz: -9.6, rx: 10.4, rz: 5.4, on: 0.1, s: 83, piso: () => 46.2 },
  { cx: 22.8, cz: -10, rx: 6, rz: 5.4, on: 0.08, s: 91, piso: () => 51.45 },
  { cx: 37.4, cz: -16.6, rx: 9.4, rz: 6.4, on: 0.14, s: 105, piso: () => 42.6 }, // la peña del castillo, encima de la cascada
];
/** Hasta dónde llega el piso en esa dirección. */
const llega = (t, c, s) => ((abs(c) / t.rx) ** 2.3 + (abs(s) / t.rz) ** 2.3) ** (-1 / 2.3) * (1 + (ruido(c * 2.1 + t.s, s * 2.1 - t.s) - 0.5) * 2 * t.on) + (t.s === 3 ? 3 * Math.exp(-((((Math.atan2(s, c) * 180) / PI - 101) / 14) ** 2)) : 0); // en el primer anillo, la calle se ensancha junto a la puerta: por ahí pasa «Tú» sin rozar el muro
/** Un punto del borde de la peña `k`, a `g` grados (180, a la izquierda; 90, a quien mira), `entra` metros hacia adentro. */
export const en = (k, g, entra = 0) => { const t = PENAS[k], a = (g * PI) / 180, c = cos(a), s = sin(a), r = llega(t, c, s) - entra; return [t.cx + c * r, t.cz + s * r]; };
// La roca se ensancha hacia abajo, a bocados: la muralla se le para encima.
const pena = (t, x, y, z) => {
  const p = t.piso(x), f = p - y; if (f < -9) return 9; const dx = x - t.cx, dz = z - t.cz, r = hypot(dx, dz) || 1, g = r - llega(t, dx / r, dz / r); if (g > 24) return g - 14;
  const q = paso(3.2, 6.6, f + ruido3(x, 0, z, 0.3) * 3.4), tosco = ruido3(x, y, z, 0.13) * 4.6 + ruido3(x, y, z, 0.36) * 1.7;
  return max((g + 0.75 - q * (1.7 + max(0, f - 5) * 0.26 + tosco)) * 0.8, -f);
};
// Los riscos que mandan: suben más que las murallas y entre ellos se mete el reino.
const RISCOS = [pico(-5, -23, 46, [[-30, 1.7], [12, 2.1], [62, 1.9], [98, 1.6], [140, 1.32], [184, 1.12], [235, 1.2], [300, 1.35]]), pico(27.4, -21, 52.4, [[-20, 1.9], [20, 2.3], [70, 2.2], [120, 2.1], [165, 1.75], [215, 1.45], [262, 1.3], [310, 1.5]]), pico(13, -24, 46.4, [[-20, 1.4], [20, 1.9], [70, 2.2], [120, 2], [165, 1.6], [215, 1.3], [262, 1.2], [310, 1.3]]), pico(-15, -8, 38, [[-10, 1.9], [48, 2.1], [102, 1.8], [160, 1.45], [205, 1.2], [280, 1.4]]), pico(-23, 6, 25.5, [[-10, 1.4], [60, 1.7], [115, 1.5], [185, 1.2], [280, 1.3]]),
  pico(42, -30, 40, [[-8, 1.4], [58, 1.75], [118, 2.1], [190, 1.7], [270, 1.5]]), pico(66.5, -14, 38, [[-14, 1.35], [40, 1.6], [92, 2.1], [150, 2.2], [200, 1.9], [270, 1.5]]), pico(76, -3, 23.5, [[-10, 1.1], [70, 1.4], [130, 1.5], [200, 1.4], [280, 1.3]]),
  // Un peñasco que rompe la muralla de abajo. (656) El que había entre la calle y la rampa tapaba el mercado y la cascada.
  pico(46.6, 25.4, 18.6, [[-20, 1.8], [50, 1.9], [110, 2.2], [190, 1.8], [280, 2.6]]), pico(-0.4, -4, 36.4, [[0, 2.4], [60, 2.6], [120, 2.4], [200, 1.8], [280, 1.6]])];
export const cerro = (x, z) => { let h = -99; for (const p of RISCOS) h = max(h, p(x, z)); return h; };
/** (656) Lo alto que queda la peña en ese punto, con sus pisos y sus picos: es lo que le hace sombra a la luz del faro. */
export const tapa = (x, z) => { let h = cerro(x, z); for (const t of PENAS) { const dx = x - t.cx, dz = z - t.cz, r = hypot(dx, dz) || 1; if (r < llega(t, dx / r, dz / r)) h = max(h, t.piso(x)); } return h; };
const risco = (x, y, z) => (y - cerro(x, z)) * 0.5 + ruido3(x, y, z, 0.12) * 2.6 + ruido3(x, y, z, 0.38) * 0.9 + (abs(ruido3(x, y * 0.3, z, 0.19)) - 0.11) * 7; // costillas de canto vivo que bajan del pico
/** La primera cuadra: el hueco en la peña al que da la puerta grande. Adentro van dos casas, las gradas y su luz. */
const cuadra = (x, y, z) => max(max(abs(x - 4.8) - 7.4 + (y - 13) * 0.12, 11.4 - z, z - 30, y - 23.8 + abs(x - 4.8) * 0.3) + ruido3(x, y, z, 0.3) * 0.7, PENAS[0].piso(x) + 0.06 - y);
export const monte = (x, y, z) => { let d = risco(x, y, z); for (const t of PENAS) d = min(d, pena(t, x, y, z)); return max(d, -cuadra(x, y, z)); };
// ── El camino ──
const calle1 = [112, 104, 96, 88, 80, 72, 64, 56, 48, 40, 33].map((g) => { const [x, z] = en(0, g, 3.2); return [x, z, PENAS[0].piso(x) + 0.05, 'rama']; });
export const rampa = [30, 38, 47, 56, 65, 74, 83, 92, 101, 109, 116].map((g, i, l) => { const [x, z] = en(1, g, -3.4); return [x, z, mezcla(20.6, 27.1, i / (l.length - 1)), 'rama']; });
const calle2 = [101, 92, 83, 74, 65, 56, 47, 38, 29].map((g) => { const [x, z] = en(1, g, 2.9); return [x, z, PENAS[1].piso(x) + 0.05, 'rama']; });
export const PUERTAS = [[2.2, 26.4, 12.9, 0.06], [-7.4, 11.2, 27.45, -0.04], [30.6, -2.6, 39.5, 1.05]]; // [x, z, y, hacia dónde mira]
export const sube3 = [[28.6, -2.2, 39.9], [22.6, -1.6, 42], [16, -1.6, 44.1], [9.4, -2, 45.8], [6.4, -4.4, 46.4], [8.6, -6.9, 47], [13.6, -7.2, 49], [18.4, -7.6, 50.9], [22.3, -8, 51.5]].map((q) => [...q, 'rama']);
export const ruta = [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.4, 78.4], [-8.4, 70.6], [-12.4, 62.6], [-11.4, 55.4], [-6, 50.4], [-0.6, 45.6], [1.8, 39.6], [1.8, 33.4], [2.2, 26.4, 12.9, 'rama'], [4, 23, 13, 'rama'], ...calle1,
  ...[[58.6, 6.6, 18.9], [55.4, 3.6, 19.2], [49, 6.4, 19.8]].map((q) => [...q, 'rama']), ...rampa, [-3.6, 17.5, 27.3, 'rama'], [-7, 17, 27.4, 'rama'], [-7.6, 14.2, 27.45, 'rama'], [-7.4, 11.2, 27.45, 'rama'], [-6, 8.2, 27.5, 'rama'], [-2, 7.4, 27.5, 'rama'], [2.6, 9.4, 27.5, 'rama'], ...calle2,
  [37.6, -0.2, 31.6, 'rama'], [42, -0.4, 32.7, 'rama'], [46.4, -0.4, 33.7, 'rama'], [50.4, -1.4, 34.9, 'rama'], [50.8, -4.2, 35.7, 'rama'], [47, -5.6, 36.7, 'rama'], [42, -5.2, 37.9, 'rama'], [37.6, -4.6, 38.9, 'rama'], [33.6, -3.2, 39.05, 'rama'], ...sube3];
// ── La obra: lo que levantaron encima. ──
/** Lo macizo que va debajo de un tramo del camino, hasta `y0`; `ojos`: los arcos de un puente, [de 0 a 1, medio ancho, cuánto baja la clave]. */
const bajo = (l, y0, medio, ojos = null) => { const L = []; let s = 0; for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], d = hypot(b[0] - a[0], b[1] - a[1]); L.push([a, b, s, d]); s += d; }
  return (x, y, z) => { let m = 99, yy = 0, u = 0; for (const [a, b, de, d] of L) { const ex = b[0] - a[0], ez = b[1] - a[1], t = tope(((x - a[0]) * ex + (z - a[1]) * ez) / (d * d)), h = hypot(x - a[0] - ex * t, z - a[1] - ez * t); if (h < m) { m = h; yy = mezcla(a[2], b[2], t); u = de + d * t; } }
    let q = max(m - medio, y - yy + 0.25, y0 - y); if (ojos) for (const [c, w, k] of ojos) q = max(q, w - hypot(u - c * s, max(0, y - (yy - k - w)))); return q; }; };
/** El muro que sostiene una subida: macizo hasta `y0`. `arcos`: [en qué x, medio ancho, cuánto baja la clave]; `hondo`: cuánto entra el arco (sin él, lo pasa de lado a lado). */
const muro = (l, y0, medio, arcos = [], hondo = 0) => (x, y, z) => {
  let m = 99, yy = 0, lado = 0; for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], ex = b[0] - a[0], ez = b[1] - a[1], t = tope(((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez)), h = hypot(x - a[0] - ex * t, z - a[1] - ez * t); if (h < m) { m = h; yy = mezcla(a[2], b[2], t); lado = z > a[1] + ez * t ? h : -h; } }
  let q = max(m - medio - max(0, yy - 1 - y) * 0.045, y - yy + 0.25, y0 - y); for (const [c, w, k] of arcos) { const o = hypot(x - c, max(0, y - (yy - k - w))) - w; q = max(q, -(hondo ? max(o, medio - hondo - lado) : o)); } return q; };
export const TERRAPLEN = [-7.4, 17.2, 4.5, 27.3], redondo = (x, y, z) => { const [a, b, r, h] = TERRAPLEN; return max(hypot(x - a, z - b) - r - max(0, h - 1 - y) * 0.05, y - h + 0.1, 11 - y); };
const VANOS = [[[36, -0.2, 31.3], [42, -0.4, 32.7], [47.6, -0.6, 34]], [[48.6, -5, 36.3], [42, -5.2, 37.9], [36, -4, 39]]];
/** Los arcos de las subidas: [en qué x, medio ancho, cuánto baja la clave], y los dos puentes del castillo, con su camino. murallas.js les pone sus dovelas. */
export const ARCOS = { abajo: [[4.9, 7.4, 1.5], [15.2, 1.75, 1.5], [31.4, 1.5, 1.3], [35.4, 1.3, 1.2]], arriba: [[25.8, 1.2, 0.9], [21.6, 1.5, 1.1], [17.2, 1.4, 1.2]], puentes: [[VANOS[0], [41.8, 3.4, 1.5]], [VANOS[1], [42.25, 3.6, 1.5]]] };
const PUENTES = [muro([...rampa, [-3.6, 17.5, 27.3], [-7, 17, 27.4]], 12, 2.45, ARCOS.abajo), redondo, muro([[33.6, -3.2, 39.05], ...sube3.slice(0, 5), [7, -6.4, 46.8]], 27.3, 2.45, ARCOS.arriba, 1.2), muro(sube3.slice(5), 42, 2.45),
  bajo(VANOS[0], 19, 2.6, [[0.5, 3.4, 1.5]]), bajo(VANOS[1], 22, 2.55, [[0.5, 3.6, 1.5]])];
export const obra = (x, y, z) => { let d = 99; for (const f of PUENTES) d = min(d, f(x, y, z)); return d; };
export const cuerpo = (x, y, z) => min(obra(x, y, z), monte(x, y, z));
/** Dónde queda cada campamento: [x, z, radio, orla, largo]. Los de `PISO` van sobre la obra o la peña, a esa altura; los demás se posan en el suelo. */
export const RELLANOS = { cabana: [-10.4, 36.4, 4, 2.2, 1.4], torre: [-7.4, 17.3, 2.6, 0.8, 1.3], cumbre: [23, -8.4, 3.2, 0.8, 1.3], osos: [57.6, 1.6, 3, 0.8, 1.4], poza: [28.2, 62.6, 3.2, 1.6, 1.2] };
export const PISO = { torre: 27.4, cumbre: 51.5, osos: 35.8 };
/** (656) El río sale por el arco de la muralla, cruza el llano y salta a la poza donde el cerro empieza a bajar: así la caída tapa la boca de la cueva. Va casi derecho hacia quien mira: de lado, en lo llano, la orilla tapaba el agua. */
export const RIO_ALTO = [[36.6, 25.2], [36.6, 28.6], [35.9, 32.4], [34.7, 36.4], [33.1, 40.6], [31.3, 44.8], [29.7, 49], [28.6, 53.2], [27.9, 57]];
export const RIO_BAJO = [[28.7, 65.2], [29.7, 67.4], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]];
