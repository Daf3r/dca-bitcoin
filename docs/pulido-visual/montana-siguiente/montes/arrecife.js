// La del arrecife (boceto 56, la tortuga B): una tortuga marina de frente, recién salida del agua, con las aletas abiertas y un arrecife por monte. Se sube por la aleta izquierda, se cruza el caparazón dos veces y el arrecife hace el resto.
const FORMA = (() => {
  const { abs, cos, hypot, max, min, sin, sqrt, PI } = Math, R = PI / 180;
  const CX = 3, CZ = -8, LX = 41, LF = 34, LB = 40, Y0 = 12.6, H = 23;
  /** Un punto del caparazón: `a`, por dónde de la vuelta (0 a la derecha, 90 al frente, 180 a la izquierda); `r`, cuánto afuera. Por detrás se afila. */
  const en = (a, r) => { const c = cos(a * R), s = sin(a * R), w = s < 0 ? 1 - 0.34 * s * s : 1; return [CX + LX * c * r * w, Y0 + H * max(0, 1 - r * r) ** 0.72, CZ + (s < 0 ? LB : LF) * s * r]; };
  const alto = (x, z) => { const v = (z - CZ) / (z < CZ ? LB : LF), u0 = (x - CX) / LX, q0 = hypot(u0, v) || 1, w = v < 0 ? 1 - 0.34 * (v / q0) ** 2 : 1, q = hypot(u0 / w, v); return q >= 1 ? -99 : Y0 + H * (1 - q * q) ** 0.72; };
  const q = (a, r, dy = 0) => { const [x, y, z] = en(a, r); return [x, z, y + dy]; };
  /** Las aletas: [x, z, lo alto, medio ancho]. La izquierda es la rampa; la derecha toca el agua. */
  const ALETAS = [[[-25, 53.4, 9.3, 1.8], [-31.6, 47.4, 9.9, 4.2], [-34.6, 38.6, 11.2, 6], [-31, 29.6, 12.8, 6.6], [-23, 22.4, 14.4, 7], [-14, 15, 15.4, 7]], [[41, 53, 6.4, 1.6], [47.4, 46, 7, 4.2], [48.6, 36.4, 9, 6], [42, 27.4, 11.4, 6.8], [33, 20.4, 13.4, 7], [22, 13, 14.6, 7]]];
  const aleta = (A, x, z) => { let h = -99; for (let i = 0; i < A.length - 1; i++) { const [ax, az, ay, ar] = A[i], [bx, bz, by, br] = A[i + 1], ex = bx - ax, ez = bz - az, t = tope(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez)), d = hypot(ax + ex * t - x, az + ez * t - z), r = mezcla(ar, br, t), y = mezcla(ay, by, t); h = max(h, d < r ? y - r * 0.3 * (1 - sqrt(1 - (d / r) ** 2)) : y - r * 0.3 - (d - r) * 5); } return h; };
  // Los picos del arrecife: [x, z, lo alto, lo ancho]. El del medio es la cumbre.
  const PICOS = [[10, -7, 56.4, 5.6], [-8, -7, 45.6, 5], [25.4, -9, 43.6, 5.4], [-21, -9, 38.4, 4.6], [35, -12, 35, 4]];
  const arrecife = (x, z) => { const d = hypot((x - 7) / 32, (z + 9) / 17.5); return d >= 1 ? -99 : 32 + 19 * (1 - d) ** 0.8; };
  // El agua: por detrás y por la derecha. Ella sale de ahí.
  const mar = [[50, 58], [60, 66], [74, 70], [120, 76], [120, -90], [-90, -90], [-90, -34], [-60, -22], [-44, -4], [-28, -10], [0, -24], [28, -10], [40, 14], [45, 34], [46, 48]];
  return {
    suyo: { en, ALETAS, PICOS, CX, CZ, LX, LF, LB, Y0, alto },
    losas: PICOS.map(([x, z, y, r], i) => ({ ...losa(x, z, r, r * 0.86, y, { n: 9, s: 5 + i, w: 2.2, tuerce: 0.2 }), b: 0.5 })), talud: 0.62,
    claros: [[2, 40, 24, 1.5], [40, 34, 13], [-32, 36, 15], [3, -8, 44, 1.1]],
    suelo(x, z, hoy) {
      const h = max(-suave(-hoy, -mezcla(8, 12, paso(44, 58, z)), 2.4), 5 * paso(34, -10, z) * paso(-60, -30, x)), d = -dentroDe(mar, x, z);
      const playa = d > 0 ? max(-5, mezcla(h, -0.6, tope(d / 3)) - d * 0.5) : min(h, 0.4 - d * 0.55);
      return max(playa, alto(x, z) - 0.4, arrecife(x, z), aleta(ALETAS[0], x, z) - 0.45, aleta(ALETAS[1], x, z) - 0.6);
    },
    ruta: [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.4, 78.4], [-9, 70.6], [-13.4, 63], [-17.4, 57], [-24.4, 53, 9.4], [-31, 47.4, 10], [-34, 38.8, 11.3], [-30.8, 30, 12.9], [-24, 23.6, 14.4], q(118, 0.945, 0.2), ...[108, 97, 86, 75, 64, 53].map((a) => q(a, 0.94 - (118 - a) * 0.0019)), q(43, 0.79), q(38, 0.72), q(42, 0.655), ...[52, 63, 74, 85, 96, 107, 118, 128].map((a) => q(a, 0.65 - (a - 42) * 0.0012)), [-24, 6, 33.4], [-23.6, 1.6, 34.6], [-17, 1.6, 36.2], [-8, 3.4, 38], [2, 4.6, 40], [12, 4.2, 42.2], [20.6, 1.6, 44.4], [24, -2.6, 46], [18.6, -3.4, 47.8], [10, -0.8, 50.2], [2.6, -2.4, 52.6], [2.6, -6.6, 54.6], [8, -6.4]],
    rellanos: { cabana: [-13.4, 45.6, 4.4, 2.2, 1.4], torre: [36.4, 12.6, 2.8, 1, 1.2], cumbre: [10.4, -6.6, 3.4, 1, 1.3], osos: [-8, -6.4, 3, 1, 1.4], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    rioAlto: [[18.4, 32.4], [20, 36], [22.4, 41], [24.6, 46], [26.4, 50.4]],
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
