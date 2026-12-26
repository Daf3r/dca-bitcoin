// Tres sombreros para el «Tú» del mundo remendado, para elegir uno: la boina de retazos, el dedal de plata y la capucha corta. El que no se quede se borra.
import * as T from 'three';
import { CABEZA, metal, mezcla, tope } from './tu-comun.js';

const HILO = '#1fa866', HILOC = '#63f0ae', MOSTAZA = '#e0a22e', CIRUELA = '#7d4a8c', TEJA = '#c9543a', PETROL = '#23808c', MUSGO = '#6c8f45', CREMA = '#f6e6c4', CUERO = '#7a4526', { sin, cos, PI, sqrt, abs, exp } = Math;
/** Puntadas a lo largo de una costura: `en(t)` da el punto y `al`, hacia dónde cruza cada una. */
const cose = (m, n, en, r = 0.75) => m.sin(() => { for (let i = 0; i < n; i++) m.tubo(en((i + 0.5) / n), r, i % 2 ? HILO : HILOC, { n: 4, tramos: 2 }); });

/** La boina: siete gajos de otro color, inflados, cosidos con el hilo del camino; cae hacia su izquierda. */
function boina(m, { sabana }) {
  m.hueso = CABEZA;
  const P = new T.CatmullRomCurve3([[26, -0.4], [32.6, 2.2], [35.4, 7.2], [32.6, 12.6], [24, 16.6], [12, 18.8], [0, 19.4]].map(([r, y]) => new T.Vector3(r, y, 0))), q = new T.Vector3(), N = 7;
  const en = (a, v, mas = 0) => { P.getPoint(v, q); const g = abs(sin((a * N) / 2)), r = q.x * (1 + 0.035 * g * (1 - v)) + mas; return [sin(a) * r, q.y + 1.3 * g * v * (1 - v) * 2 + mas * v, cos(a) * r * 0.93]; };
  m.en({ x: 0.6, y: 84.2, z: -1, rx: -0.12, rz: 0.17 }, () => {
    m.torno([[26.2, -2], [28.4, -1.2], [28.7, 2.2], [27, 3.2]], CUERO, { sz: 0.92, n: 26 });
    m.en({ x: -2.6, y: 2.6 }, () => {
      [MOSTAZA, TEJA, PETROL, MOSTAZA, CIRUELA, MUSGO, TEJA].forEach((color, i) => { const a = (i / N) * 2 * PI; m.pon(sabana(5, 7, (u, v) => en(a + (1 - u) * ((2 * PI) / N), v)), color); });
      for (let i = 0; i < N; i++) { const a = (i / N) * 2 * PI; cose(m, 3, (t) => { const v = 0.08 + 0.6 * t, d = 0.055 / (1 - v * 0.75); return [en(a - d, v - 0.012, 0.3), en(a, v, 0.8), en(a + d, v + 0.012, 0.3)]; }); }
      m.torno([[2.6, -0.8], [3, 0.6], [1.6, 1.8], [1.3, 5], [0, 5.4]], CREMA, { y: 19, n: 10 });
    });
  });
}
/** El dedal: de plata, bajo, con el borde liso y ancho y los hoyuelos finos y juntos. */
function dedal(m) {
  m.hueso = CABEZA;
  const S = 0.93, P = [[28.2, -2.4], [31.2, -2.2], [32, -0.8], [31, 0.6], [30.2, 1.4], [29.7, 8.4], [29.9, 9.2], [28.9, 9.8], [28.2, 13], [27, 18], [25, 22.4], [21, 25.8], [14, 27.8], [7, 28.5], [0, 28.7]];
  const hoyo = new T.CircleGeometry(1, 6), cuerpo = [[12, 28.45], [14.9, 27.85], [17.8, 27.1], [20.6, 26]];
  m.en({ y: 82, z: -0.8, rx: -0.12, rz: -0.07 }, () => {
    metal(m, () => m.torno(P, '#fff', { sz: S, n: 34 }), ['#77868f', '#a9b7bd', '#d5dfe2', '#ffffff']);
    m.sin(() => {
      cuerpo.forEach(([y, r], k) => { for (let i = 0; i < 30; i++) { const a = ((i + (k % 2) / 2) / 30) * 2 * PI; m.pon(hoyo, '#7b8b94', { x: sin(a) * (r + 0.25), y, z: cos(a) * (r + 0.25) * S, ry: a, rx: -0.2 - 0.09 * k, sx: 1.15, sy: 1.15 }); } });
      for (const [r, y, n] of [[20.6, 26.3, 22], [16, 27.6, 18], [11, 28.35, 13], [6, 28.85, 7], [0, 29, 1]]) for (let i = 0; i < n; i++) { const a = ((i + r / 9) / n) * 2 * PI; m.pon(hoyo, '#7b8b94', { x: sin(a) * r, y, z: cos(a) * r * S, ry: a, rx: -PI / 2 + r * 0.026, sx: 1.15, sy: 1.15 }); }
    });
  });
}
/** La capucha: corta, de diez retazos, con las orejas por fuera y la cara libre. */
function capucha(m, { sabana }) {
  m.hueso = CABEZA;
  const orilla = (u) => 13 + 7 * exp(-(((u - 0.5) / 0.2) ** 2));
  const f = (u, z, k = 1) => { const A = mezcla(3.1, 2.42, tope((z + 14) / 30)), a = mezcla(-A, A, u), b = abs(a), r = sqrt(Math.max(0, 1 - (Math.min(z, 0) / 35) ** 2)) * mezcla(1, 0.83, tope(z / 20) ** 1.6) * k, pico = 7 * exp(-((a / 0.3) ** 2)) * tope(1 - abs(z + 12) / 26); return [35 * r * sin(a), 71 + (30.6 + pico) * r * cos(a) - 3 * tope(b - 1.5), z - 1.2]; };
  const U = [0, 0.24, 0.41, 0.59, 0.76, 1], C = [[PETROL, MOSTAZA], [TEJA, CIRUELA], [MOSTAZA, PETROL], [MUSGO, TEJA], [CIRUELA, MOSTAZA]], medio = -9;
  C.forEach(([d, t], i) => {
    const u = (s) => mezcla(U[i], U[i + 1], s);
    m.pon(sabana(7, 4, (s, v) => f(u(s), mezcla(medio, orilla(u(s)), v))), d).pon(sabana(7, 6, (s, v) => f(u(s), mezcla(-35, medio, v ** 0.8))), t);
    if (i) cose(m, 4, (s) => { const z = mezcla(medio + 2, orilla(U[i]) - 2, s); return [f(U[i] - 0.018, z - 0.6, 1.008), f(U[i], z, 1.025), f(U[i] + 0.018, z + 0.6, 1.008)]; });
  });
  m.sin(() => m.pon(sabana(24, 3, (u, v) => f(1 - u, mezcla(-26, orilla(1 - u) - 0.2, v), 0.965)), '#5b3a5f'));
  m.tubo(Array.from({ length: 29 }, (_, i) => f(i / 28, orilla(i / 28) + 0.3, 0.985)), 1.8, CREMA, { n: 6, tramos: 34 });
  for (const l of [-1, 1]) m.en({ x: 21.6 * l, y: 90.6, z: -3, rz: -0.5 * l, ry: 0.12 * l }, () => m.torno([[7.4, -1.6], [9.6, -0.4], [9.2, 1.4], [7.6, 1.8]], CREMA, { sz: 0.8, n: 13 }));
}
/** Cada uno, con dónde van las orejas. */
export const SOMBREROS = { boina: [boina, { orejas: 'lado' }], dedal: [dedal, { orejas: 'lado' }], capucha: [capucha, { orejas: 'capucha', sinMechones: true }] };
