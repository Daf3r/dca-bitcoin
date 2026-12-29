// (830) La forma de la montaña tortuga: una tortuga marina de frente, recién salida del agua, con un arrecife por monte. Aquí solo hay números y cuentas: el terreno
// (monte.js), su cuerpo (tortuga.js) y lo que crece encima (arrecife.js) preguntan lo mismo. Metros: [x, z] en planta y, si lo lleva, lo alto.
import { mezcla, paso, semilla, suave, tope } from './util.js';

/** Una losa: un pedazo de roca de paredes casi a plomo. `p`, su planta; `y`, lo alto (o una función); `w`, cuánto cae por cada metro que se aleja. */
export function losa(cx, cz, rx, rz, y, o = {}) {
  const { n = 7, s = 1, giro = 0, w = 9, tuerce = 0.24, cae = [0, 0], b = 0.9 } = o, az = semilla(s * 97 + 13), p = [];
  for (let i = 0; i < n; i++) { const a = giro + ((i + (az() - 0.5) * 0.7) / n) * Math.PI * 2, q = 1 - az() * tuerce; p.push([cx + Math.cos(a) * rx * q, cz + Math.sin(a) * rz * q]); }
  return cierra({ p, w, b, s, c: [cx, cz], arriba: typeof y === 'function' ? y : (x, z) => y + (x - cx) * cae[0] + (z - cz) * cae[1] });
}
/** Una losa con su planta dada punto a punto. */
const cierra = (l) => { const X = l.p.map((q) => q[0]), Z = l.p.map((q) => q[1]); return { ...l, caja: [Math.min(...X) - 9, Math.max(...X) + 9, Math.min(...Z) - 9, Math.max(...Z) + 9] }; };
export function dentroDe(p, x, z) {
  let m = 1e9, dentro = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [ax, az] = p[j], [bx, bz] = p[i], ex = bx - ax, ez = bz - az, t = tope(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1));
    m = Math.min(m, (ax + ex * t - x) ** 2 + (az + ez * t - z) ** 2);
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) dentro = !dentro;
  }
  return Math.sqrt(m) * (dentro ? -1 : 1);
}
/** Lo alto de una losa en ese punto: plana arriba; por fuera, una pared que cae `w` metros por metro. */
export const altoDe = (l, x, z) => {
  if (x < l.caja[0] || x > l.caja[1] || z < l.caja[2] || z > l.caja[3]) return -99;
  const d = dentroDe(l.p, x, z), b = l.b ?? 0;
  if (l.pie && d > 0 && l.arriba(x, z) - b * 0.85 - d * l.w < l.pie) return -99; // el arrecife se corta donde empieza el carey: no baja en rampa hasta el mar
  // El filo de arriba va chaflanado (`b`, cuánto): ahí asoma el musgo.
  return d <= -b ? l.arriba(x, z) : d <= 0 ? l.arriba(x, z) - (d + b) * 0.85 : l.arriba(x, z) - b * 0.85 - d * l.w;
};
// La del arrecife (boceto 56, la tortuga B): una tortuga marina de frente, recién salida del agua, con las aletas abiertas y un arrecife por monte. Se sube por la aleta izquierda, se cruza el caparazón dos veces y el arrecife hace el resto.
export const FORMA = (() => {
  const { cos, hypot, max, min, sin, sqrt, PI } = Math, R = PI / 180;
  const CX = 3, CZ = -8, LX = 41, LF = 34, LB = 40, Y0 = 12.6, H = 23;
  /** Un punto del caparazón: `a`, por dónde de la vuelta (0 a la derecha, 90 al frente, 180 a la izquierda); `r`, cuánto afuera. Por detrás se afila. */
  const en = (a, r) => { const c = cos(a * R), s = sin(a * R), w = s < 0 ? 1 - 0.34 * s * s : 1; return [CX + LX * c * r * w, Y0 + H * max(0, 1 - r * r) ** 0.72, CZ + (s < 0 ? LB : LF) * s * r]; };
  const alto = (x, z) => { const v = (z - CZ) / (z < CZ ? LB : LF), u0 = (x - CX) / LX, q0 = hypot(u0, v) || 1, w = v < 0 ? 1 - 0.34 * (v / q0) ** 2 : 1, q = hypot(u0 / w, v); return q >= 1 ? -99 : Y0 + H * (1 - q * q) ** 0.72; };
  /** Hasta dónde llega el suelo por debajo del carey: en el frente, donde pasa el camino, hasta el filo; en lo demás se corta antes, y así ningún triángulo asoma por fuera de la panza. */
  const filo = (a) => { a = ((a % 360) + 360) % 360; return mezcla(0.955, 1, min(paso(52, 60, a), paso(172, 164, a))); };
  const bajoElCarey = (x, z) => { const v = (z - CZ) / (z < CZ ? LB : LF), u0 = (x - CX) / LX, q0 = hypot(u0, v) || 1, w = v < 0 ? 1 - 0.34 * (v / q0) ** 2 : 1, u = u0 / w; return hypot(u, v) > filo(Math.atan2(v, u) / R) ? -99 : alto(x, z) - 0.4; };
  const q = (a, r, dy = 0) => { const [x, y, z] = en(a, r); return [x, z, y + dy]; };
  /** Las aletas: [x, z, lo alto, medio ancho]. La izquierda descansa en la arena y es la rampa; la derecha va en alto, a medio paso. */
  const ALETAS = [[[-23.6, 55, 9.4, 1.6], [-31, 48.6, 10.8, 4.6], [-35.4, 39, 12.4, 7], [-32, 29.6, 13.8, 7.8], [-23, 22.4, 15, 7.6], [-14, 15, 15.6, 7]], [[53.4, 13, 38.6, 1.5], [53, 15, 32.6, 4.8], [49.4, 17.4, 25.6, 7], [42, 18.6, 20.4, 7.6], [32, 16.6, 17.6, 7.4], [21, 12, 16, 7]]];
  const aleta = (A, x, z) => { let h = -99; for (let i = 0; i < A.length - 1; i++) { const [ax, az, ay, ar] = A[i], [bx, bz, by, br] = A[i + 1], ex = bx - ax, ez = bz - az, t = tope(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez)), d = hypot(ax + ex * t - x, az + ez * t - z), r = mezcla(ar, br, t), y = mezcla(ay, by, t), k = min(d / r, 0.78); h = max(h, y - r * 0.4 * (1 - sqrt(1 - k * k)) - max(0, d - r * 0.78) * 6); } return h; };
  // Los picos del arrecife: [x, z, lo alto, lo ancho]. El del medio es la cumbre.
  const PICOS = [[10, -7, 56.4, 5.6], [-11, -7.4, 47.3, 5.4], [25.4, -9, 43.6, 5.4], [-21, -9, 38.4, 4.6], [30.6, -11.4, 35, 4]], CAE = [2.2, 2.2, 3.2, 2.2, 4.6];
  const arrecife = (x, z) => { const d = hypot((x - 7) / (x < 7 ? 32 : 26), (z + 9) / 17.5); if (d >= 1) return -99; const e = (19 * (1 - d) ** 0.8) / 3.9, i = Math.floor(e); return 31.6 + 3.9 * (i + paso(0.2, 0.8, e - i)); };
  // El agua: por detrás y por la derecha. Ella sale de ahí.
  // Al poniente, la punta de las pozas: pasada ella, el tren va sobre el agua hasta su túnel, como en el valle.
  const PUNTA = [[-160, 33.5], [-141, 31], [-130, 25.5], [-120, 21], [-113, 11], [-111, -1], [-114, -14], [-110, -27], [-99, -36], [-86, -35], [-74, -29], [-60, -22]];
  const NACIENTE = [[74, 70], [88, 73.5], [104, 71], [117, 74], [131, 74.5], [142, 81], [147.5, 93], [145, 108], [149, 124], [146, 141], [148, 158], [144, 176], [147, 200]];
  const mar = [[50, 58], [60, 66], ...NACIENTE, [260, 200], [260, -90], [-160, -90], ...PUNTA, [-44, -4], [-28, -10], [0, -24], [28, -10], [44, 12], [54, 30], [53, 46]];
  return {
    suyo: { en, filo, COSTAS: [PUNTA, NACIENTE], ALETAS, PICOS, CX, CZ, LX, LF, LB, Y0, alto },
    losas: PICOS.map(([x, z, y, r], i) => ({ ...losa(x, z, r, r * 0.86, y, { n: 9, s: 5 + i, w: CAE[i], tuerce: 0.2 }), b: 0.5, pie: 30.5 })), talud: 0.62,
    claros: [[2, 40, 24, 1.5], [42, 38, 17], [-32, 38, 17], [3, -8, 44, 1.1]],
    suelo(x, z, hoy) {
      // La cañada del arroyo: de su nacimiento, junto a la cabeza, a la poza de la cueva el suelo siempre baja.
      const honda = paso(12, 6.5, Math.abs(x - 24)) * paso(27, 32, z), tapa = mezcla(mezcla(8, 12, paso(44, 58, z)), mezcla(10.4, 8.2, tope((z - 31) / 24)), honda);
      const h = max(-suave(-hoy, -tapa, 2.4), 5 * paso(34, -10, z) * paso(-60, -30, x)), d = -dentroDe(mar, x + (x < -62 ? 1.5 * Math.sin(z * 0.31) : 0), z + (x < -62 ? 1.7 * Math.sin(x * 0.27 + 1) : 0));
      const playa = d > 0 ? max(-5, mezcla(min(h, 0.4), -0.6, tope(d / 3)) - d * 0.5) : min(h, 0.4 - d * 0.55);
      // La duna donde apoya la barbilla.
      const duna = 1.5 * paso(1, 0.25, hypot((x - 8.6) / 9.5, (z - 44.5) / 7.5));
      return max(playa + duna, bajoElCarey(x, z), arrecife(x, z), aleta(ALETAS[0], x, z) - 0.45);
    },
    ruta: [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.4, 78.4], [-9, 70.6], [-13.4, 63], [-17.4, 57, 2.5], [-24.4, 53.6, 9.7], [-30.6, 48, 10.9], [-34.6, 39, 12.5], [-31.4, 30.4, 13.9], [-24, 23.6, 15], q(118, 0.945, 0.2), ...[108, 97, 86, 75, 64, 53].map((a) => q(a, 0.94 - (118 - a) * 0.0019)), q(43, 0.79), q(38, 0.72), q(42, 0.655), ...[52, 63, 74, 85, 96, 107, 118, 128].map((a) => q(a, 0.65 - (a - 42) * 0.0012)), [-24, 6, 33.4], [-23.6, 1.6, 34.6], [-17, 1.6, 36.2], [-8, 3.4, 38], [2, 4.6, 40], [12, 4.2, 42.2], [20.6, 1.6, 44.4], [24, -2.6, 46], [18.6, -3.4, 47.8], [10, -0.8, 50.2], [2.6, -2.4, 52.6], [2.6, -6.6, 54.6], [8, -6.4]],
    sueltos: ['torre'], piso: { torre: 26.6 },
    // Dónde se detiene «Tú» en los dos primeros campamentos: ahí se le ve de cuerpo entero desde el monitor y desde el teléfono (tests/la_subida.mjs).
    para: { cabana: [-22.1, 7.6, 54.8], torre: [24.8, 27.2, 7.5] },
    rellanos: { cabana: [-13.4, 45.6, 4.4, 2.2, 1.4], torre: [35, 6, 2.8, 1, 1.2], cumbre: [10.4, -6.6, 3.4, 1, 1.3], osos: [-11, -6.6, 3.6, 1, 1.2], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    rioAlto: [[18.6, 32.4], [21.6, 34.8], [21.9, 38], [19.9, 41], [21.2, 44.4], [24.9, 46.2], [26.4, 50.4]],
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
