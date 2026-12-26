// (661) El carrete de la abuela, a la salida de la plaza: de aquí sale el hilo de luz que cose el mundo. A su lado, clavada en el pasto, su aguja grande; la otra la lleva «Tú» (ropa-mundo.js).
import { altura } from './terreno.js';
import { mezcla } from './util.js';

/** Dónde está. El hilo que lleva enrollado y el que sale de él alumbran con los demás (rey.js: `brasas`). */
export const CARRETE = [-15.6, 100.6];
/** Los dos discos y el eje, de madera; y la aguja, de acero, con su ojo largo por donde pasa el hilo. */
export function carrete(m, halos) {
  const [x, z] = CARRETE, y = altura(x, z) + 0.02;
  m.en({ x, y, z, ry: 0.5 }, () => {
    for (const h of [0.14, 2.5]) m.cil(1.12, 1.12, 0.24, '#b98f52', { y: h, n: 22 }).cil(0.86, 0.86, 0.08, '#e9c98a', { y: h + (h > 1 ? 0.15 : 0.14), n: 22 });
    m.cil(0.4, 0.4, 2.4, '#8a5f3a', { y: 1.3, n: 12 });
  });
  const A = [x + 2.7, y - 0.5, z - 0.5], B = [x + 3.4, y + 7.2, z - 0.86], D = [x + 3.58, y + 8.9, z - 0.94];
  const ojo = (k, s) => { const t = k / 10, f = Math.sin(t * Math.PI) * 0.34 * s; return [mezcla(B[0], D[0], t) + f, mezcla(B[1], D[1], t), mezcla(B[2], D[2], t) + f * 0.35]; };
  m.tubo([A, A.map((a, i) => mezcla(a, B[i], 0.5)), B], (t) => 0.05 + 0.22 * Math.min(1, t * 2.6), ['#8fa3a6', '#f1f6f5'], { n: 9, tramos: 14 });
  for (const s of [-1, 1]) m.tubo(Array.from({ length: 11 }, (_, k) => ojo(k, s)), 0.15, '#e3ecea', { n: 7, tramos: 14 });
  m.esfera(0.2, '#e3ecea', { x: D[0], y: D[1], z: D[2], n: 9 }).esfera(0.27, '#e3ecea', { x: B[0], y: B[1], z: B[2], n: 9 });
  halos.push([x, y + 1.4, z, 4.2]);
}
