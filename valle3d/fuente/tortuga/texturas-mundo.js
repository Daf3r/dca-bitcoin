// (869, 835) Lo que este mapa le dice al juego de materiales (texturas.js): `fuerza`, cuánto se nota todo; `capas`, los materiales que solo hay aquí; `capaDe`, de qué material es una
// pieza de tal color, si no es el de siempre. La tortuga: escama, carey, coral, arena mojada, palma, concha, madera de mar, soga y pintura comida por la sal.
// Quién es de qué lo dice cada pieza (`m.es('coral', …)`: util.js de esta carpeta).
const { sin, cos, abs, min, max, PI, atan2, exp } = Math;
const paso = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const ONDA = 2 * PI;

const CAPAS = {
  /** La piel, dentro de cada escama: granitos redondos y pliegues suaves. Nada con filo: una raya oscura aquí se lee como grieta. */
  escama: { lado: 1.9, color: 0.62, relieve: 0.9, haz: ({ nube, celdas, de }) => {
    const m = nube(3, 3, 3), g = celdas(17, 17, (a, _, k) => (1 - paso(0.1, 0.62, a)) * (0.55 + 0.45 * k[0]), 0.7), p = nube(4, 11, 2);
    return [de((i) => 0.5 + (m[i] - 0.5) * 0.75 + (g[i] - 0.4) * 0.3), de((i) => g[i] * 0.4 + p[i] * 0.3 + m[i] * 0.3)];
  } },
  /** (844) La piel sin escamas, la de abajo: cojincitos entre arrugas que se cruzan, y poros. Las arrugas son hondas pero de orilla suave. */
  arruga: { lado: 3.4, color: 0.7, relieve: 1, haz: ({ nube, celdas, de }) => {
    const m = nube(3, 3, 3), g = celdas(7, 11, (a, b) => paso(0.02, 0.3, b - a), 1.6), f = celdas(19, 25, (a, b) => paso(0.0, 0.34, b - a), 1.1), v = nube(5, 5, 2), p = celdas(37, 37, (a, _, k) => (k[0] < 0.45 ? 1 - paso(0.1, 0.34, a) : 0), 0.5), F = de((i) => f[i] * paso(0.35, 0.62, v[i]) + 1 - paso(0.35, 0.62, v[i]));
    return [de((i) => 0.4 + (m[i] - 0.5) * 0.5 + g[i] * 0.16 + F[i] * 0.12 - p[i] * 0.2), de((i) => g[i] * 0.42 + F[i] * 0.24 + m[i] * 0.3 - p[i] * 0.14)];
  } },
  /** (844) El agua quieta de una poza: la red de luz del fondo, clara y de hilos que se juntan, y encima unas olitas. */
  charca: { lado: 2.6, color: 1, relieve: 0.55, haz: ({ nube, celdas, de }) => {
    const m = nube(3, 3, 3), a = celdas(5, 5, (x, y) => 1 - paso(0.0, 0.2, y - x), 1.9), b = celdas(8, 8, (x, y) => 1 - paso(0.0, 0.16, y - x), 1.7), o = nube(7, 13, 3), f = nube(16, 16, 2);
    return [de((i) => 0.36 + (m[i] - 0.5) * 0.4 + a[i] * 0.4 * paso(0.3, 0.6, m[i]) + b[i] * 0.26 * paso(0.6, 0.35, m[i]) - paso(0.6, 0.75, f[i]) * 0.1), de((i) => o[i] * 0.8)];
  } },
  /** (844) La tela de un traje de buzo: hoyitos parejos sobre una esponja que hace ondas. */
  neopreno: { lado: 22, color: 0.8, relieve: 0.9, haz: ({ nube, celdas, de }) => {
    const m = nube(4, 4, 4), w = nube(6, 3, 2), h = celdas(24, 28, (a) => 1 - paso(0.12, 0.46, a), 0.12);
    return [de((i) => 0.5 + (m[i] - 0.5) * 0.34 + (w[i] - 0.5) * 0.2 - h[i] * 0.2), de((i) => 0.6 - h[i] * 0.42 + w[i] * 0.22)];
  } },
  /** (844) Hule de aleta: granitos en relieve, y rayones claros. */
  hule: { lado: 20, color: 0.8, relieve: 1, haz: ({ nube, celdas, ruido, de }) => {
    const m = nube(3, 3, 4), g = celdas(15, 15, (a) => 1 - paso(0.1, 0.4, a), 0.1), r = ruido(6, 90), v = nube(5, 5, 2);
    return [de((i) => 0.48 + (m[i] - 0.5) * 0.9 - g[i] * 0.3 + paso(0.66, 0.86, r[i]) * paso(0.45, 0.6, v[i]) * 0.35), de((i) => g[i] * 0.9 + m[i] * 0.3)];
  } },
  /** El carey: llamas de miel, largas y de orilla suave. */
  carey: { lado: 3.6, color: 1, relieve: 0.55, haz: ({ nube, de }) => {
    const a = nube(5, 2, 4), b = nube(9, 4, 3);
    const v = de((i) => paso(0.5, 0.72, a[i] * 0.7 + b[i] * 0.3));
    return [de((i) => v[i] * 0.75 + (b[i] - 0.5) * 0.35), de((i) => b[i] * 0.4 + a[i] * 0.3)];
  } },
  /** Coral de cuerno, de tubo y de abanico: los hoyitos donde vive cada pólipo, con su borde levantado. */
  coral: { lado: 1.5, color: 1, relieve: 1.15, haz: ({ nube, celdas, de }) => {
    const m = nube(4, 4, 3), g = nube(28, 28, 2), q = celdas(11, 11, (a, _, k) => a / (0.19 + k[0] * 0.12), 0.4, 0.8), h = de((i) => 1 - paso(0.45, 1, q[i])), b = de((i) => exp(-(((q[i] - 1.2) / 0.4) ** 2)));
    return [de((i) => 0.5 + (m[i] - 0.5) * 0.7 - h[i] * 0.34 + b[i] * 0.12 + (g[i] - 0.5) * 0.2), de((i) => 0.4 + m[i] * 0.3 - h[i] * 0.42 + b[i] * 0.24 + g[i] * 0.12)];
  } },
  /** Coral cerebro: lomos que se tuercen y no se cruzan. */
  cerebro: { lado: 2.3, color: 0.6, relieve: 0.55, haz: ({ nube, ruido, de }) => {
    const a = ruido(11), b = ruido(13), g = nube(26, 26, 2), l = de((i) => 1 - paso(0.02, 0.16, abs(a[i] * 0.55 + b[i] * 0.45 - 0.5)));
    return [de((i) => 0.62 - l[i] * 0.42 + (g[i] - 0.5) * 0.3), de((i) => 0.7 - l[i] * 0.6 + g[i] * 0.16)];
  } },
  /** Coral de estrella: copitas redondas, cada una con sus rayos. Es la piel del arrecife. */
  estrella: { lado: 2.2, color: 1.15, relieve: 1.35, haz: ({ nube, celdas, de }) => {
    const m = nube(3, 3, 4), c = celdas(9, 9, (a, b, k, x, y) => { const p = paso(0.02, 0.3, b - a), hueco = 1 - paso(0.08, 0.34, a), rayo = 0.5 + 0.5 * cos(atan2(y, x) * 9); return (1 - p) * 0.5 + p * (0.62 - hueco * (0.42 + 0.2 * k[0]) + rayo * 0.12 * (1 - hueco)); }, 0.7), g = nube(22, 22, 2);
    return [de((i) => 0.5 + (m[i] - 0.5) * 0.8 + (c[i] - 0.5) * 0.42 + (g[i] - 0.5) * 0.34), de((i) => c[i] * 0.75 + m[i] * 0.3 + g[i] * 0.16)];
  } },
  /** Hoja gruesa, de las que aguantan el sol y la sal: venas claras que se reparten desde el nervio, y el verde a manchas. */
  hoja: { lado: 1.05, color: 1.15, relieve: 0.8, haz: ({ nube, celdas, de }) => {
    const m = nube(4, 4, 4), v = celdas(7, 7, (a, b) => 1 - paso(0.02, 0.13, b - a), 0.7), w = celdas(19, 19, (a, b) => 1 - paso(0.02, 0.2, b - a), 0.5);
    return [de((i) => 0.42 + (m[i] - 0.5) * 0.8 + v[i] * 0.34 + w[i] * 0.12), de((i) => 0.6 - v[i] * 0.45 - w[i] * 0.14 + m[i] * 0.2)];
  } },
  /** Arena seca: el grano, que brinca al sol, y restos de concha. Los rizos del viento los pone el suelo (mundo.js), que sabe por dónde sopla. */
  seca: { lado: 1.8, color: 0.8, relieve: 0.7, haz: ({ nube, ruido, celdas, de }) => {
    const m = nube(4, 4, 4), g = ruido(120), h = ruido(64), r = celdas(13, 13, (a, _, k) => (k[0] < 0.14 ? 1 - paso(0.05, 0.1 + k[1] * 0.1, a) : 0), 0.5);
    return [de((i) => 0.45 + (m[i] - 0.5) * 0.3 + (g[i] - 0.5) * 0.5 + (h[i] - 0.5) * 0.25 + r[i] * 0.4), de((i) => m[i] * 0.45 + g[i] * 0.16 + h[i] * 0.14 + r[i] * 0.25)];
  } },
  /** Arena apretada del camino: huellas que otros pasos fueron borrando, piedritas y trocitos de concha. */
  pisada: { lado: 2.6, color: 0.9, relieve: 0.9, haz: ({ nube, ruido, celdas, de }) => {
    const m = nube(4, 4, 4), g = ruido(110), p = celdas(9, 9, (a, _, k) => (k[0] < 0.62 ? (1 - paso(0.12, 0.42, a)) * (0.4 + 0.6 * k[1]) : 0), 0.9), r = celdas(26, 26, (a, _, k) => (k[0] < 0.2 ? 1 - paso(0.12, 0.24 + k[1] * 0.12, a) : 0), 0.7), t = celdas(26, 26, (a, _, k) => (k[0] < 0.2 && a < 0.36 ? k[1] - 0.45 : 0), 0.7);
    return [de((i) => 0.5 + (m[i] - 0.5) * 0.6 - p[i] * 0.2 + (g[i] - 0.5) * 0.28 + r[i] * t[i] * 0.8), de((i) => 0.4 + m[i] * 0.4 - p[i] * 0.42 + r[i] * 0.34 + g[i] * 0.06)];
  } },
  /** Arena mojada: lisa, apenas ondulada, con algún hoyito de burbuja. */
  mojada: { lado: 4.2, color: 0.6, relieve: 0.6, haz: ({ nube, ruido, celdas, de }) => {
    const a = nube(9, 4, 3), m = nube(3, 3, 3), g = ruido(110), b = celdas(15, 15, (d, _, k) => (k[0] < 0.1 ? 1 - paso(0.05, 0.13, d) : 0), 0.4);
    return [de((i) => 0.5 + (m[i] - 0.5) * 0.6 + (a[i] - 0.5) * 0.3 + (g[i] - 0.5) * 0.16 - b[i] * 0.3), de((i) => m[i] * 0.45 + a[i] * 0.4 - b[i] * 0.25)];
  } },
  /** Techo de palma: hojas largas, una encima de otra, con el canto de cada tanda más claro y su sombra debajo. */
  palma: { lado: 1.5, color: 1.15, relieve: 1.2, haz: ({ nube, ruido, de, n }) => {
    const f = ruido(54, 3), h = ruido(104, 5), m = nube(4, 3, 3), F = 3, t = de((i, x, y) => { const q = (y * F) / n + (f[i] - 0.5) * 0.34 + (h[i] - 0.5) * 0.12 + (m[i] - 0.5) * 0.4; return q - Math.floor(q); });
    return [de((i) => 0.36 + (f[i] - 0.5) * 0.75 + (h[i] - 0.5) * 0.3 + (m[i] - 0.5) * 0.3 + (1 - t[i]) * 0.3 - 0.2 * paso(0.8, 0.97, t[i])), de((i) => f[i] * 0.5 + h[i] * 0.2 + (1 - t[i]) * 0.22)];
  } },
  /** Concha: el tornasol del nácar en manchones de orilla suave, y apenas las rayas con que fue creciendo. Sin rumbo: en un abanico, unas rayas derechas se ven puestas encima. */
  concha: { lado: 1.7, color: 0.8, relieve: 0.9, haz: ({ nube, celdas, de }) => {
    const m = nube(3, 3, 3), c = celdas(7, 7, (a, b, k) => 0.5 + (k[0] - 0.5) * paso(0, 0.5, b - a), 1.4), w = nube(9, 9, 3), g = nube(34, 34, 2), r = de((i) => 0.5 + 0.5 * sin((m[i] * 1.3 + w[i] * 0.3) * ONDA * 5));
    return [de((i) => 0.5 + (m[i] - 0.5) * 0.8 + (c[i] - 0.5) * 0.4 + (r[i] - 0.5) * 0.16 + (g[i] - 0.5) * 0.26), de((i) => c[i] * 0.3 + w[i] * 0.35 + r[i] * 0.12 + g[i] * 0.2)];
  } },
  /** Madera que trajo el mar: gris, lavada, con rajaduras largas en el sentido de la veta. */
  palo: { lado: 1.4, color: 1.15, relieve: 1.15, haz: ({ nube, ruido, de }) => {
    const o = nube(4, 2, 3), f = ruido(44, 2), g = ruido(96, 6), a = ruido(13, 1), w = nube(9, 3, 2), r = de((i) => (1 - paso(0.0, 0.055, abs(a[i] - 0.5 + (g[i] - 0.5) * 0.05))) * paso(0.42, 0.62, w[i]));
    return [de((i) => 0.52 + (f[i] - 0.5) * 0.6 + (g[i] - 0.5) * 0.25 + (o[i] - 0.5) * 0.4 - r[i] * 0.5), de((i) => f[i] * 0.45 + g[i] * 0.2 + o[i] * 0.2 - r[i] * 0.5 + 0.2)];
  } },
  /** La lona de los toldos y las sombrillas, y la ropa: el hilo y nada más. Es clara y se mira de lejos: con las manchas de siempre se veía sucia. */
  tela: { lado: 0.5, color: 0.34, relieve: 0.9, haz: ({ nube, de, n }) => {
    const m = nube(5, 5, 3), H = 20, t = de((i, x, y) => { const u = (x * H) / n, v = (y * H) / n, s = (Math.floor(u) + Math.floor(v)) % 2, a = sin((u - Math.floor(u)) * PI), b = sin((v - Math.floor(v)) * PI); return s ? a * (0.55 + 0.45 * b) : b * (0.55 + 0.45 * a); });
    return [de((i) => 0.42 + t[i] * 0.34 + (m[i] - 0.5) * 0.12), de((i) => t[i] * 0.9 + m[i] * 0.1)];
  } },
  /** Soga y red: los cabos, torcidos. */
  soga: { lado: 0.42, color: 1, relieve: 1.2, haz: ({ ruido, de, n }) => { const g = ruido(60), t = de((i, x, y) => abs(sin(((x * 3 + y * 3) / n) * PI + (g[i] - 0.5) * 0.3))); return [de((i) => 0.25 + t[i] * 0.55 + (g[i] - 0.5) * 0.25), de((i) => t[i] * 0.8 + g[i] * 0.06)]; } },
  /** Cal y pintura que se comió la sal: brochazos suaves y, a trozos, la capa de arriba levantada, con su filo. */
  salitre: { lado: 2.7, color: 0.85, relieve: 0.85, haz: ({ nube, ruido, de }) => {
    const m = nube(3, 4, 4), a = nube(6, 5, 5), b = ruido(7, 34), z = nube(2, 3, 2), s = de((i) => paso(0.57, 0.6, a[i] * 0.72 + z[i] * 0.28)), g = ruido(80);
    return [de((i) => 0.45 + (m[i] - 0.5) * 0.6 + (b[i] - 0.5) * 0.22 + s[i] * (0.24 + (g[i] - 0.5) * 0.2)), de((i) => b[i] * 0.28 + m[i] * 0.25 + 0.3 - s[i] * 0.16 + g[i] * 0.04)];
  } },
};
/** Lo que no se puede decir en la pieza porque la hace el juego común: la cama del camino (ladera.js). */
const capaDe = (color) => (color === 0xe9cf9c ? 'pisada' : undefined);
export const DEL_MUNDO = { fuerza: 0.75, capas: CAPAS, capaDe };
