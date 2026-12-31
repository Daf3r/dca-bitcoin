// (830) Lo que un mapa puede cambiar del suelo del valle sin tocar terreno.js: por dónde entra el lago a la playa, cómo baja la arena, qué se pinta en cada punto y dónde para «Tú».
// Aquí, lo del valle de siempre. La montaña no va en este archivo: la pone monte.js.
import { mezcla, paso } from './util.js';

/** Cuántos metros entra el lago en la orilla de acá, a esa altura del valle. */
export const entra = (_x) => 0;
/** El suelo `q` metros más allá de la orilla (antes de ella, negativo); `h`, el que traía. */
export const alLago = (h, q) => mezcla(h, -4.6, paso(-0.6, 8, q));
/** Por dónde sigue la salida de la laguna después de donde acaba en el valle: [x, z]. Aquí acaba donde siempre. @type {number[][]} */
export const sigueArroyo = [];
/** Cuánto baja la falda de la montaña antes de llegar a la orilla. */
/** Hasta dónde llega la tierra por los lados: aquí, hasta el borde. */
export const alCosta = (h, _x, _z) => h;
export const hunde = (_z) => 0;
/** Puntos de la malla que pide la montaña, después de los del camino y los rellanos. */
export const puntosDelMonte = (_m) => {};
/** La orilla de acá, con más puntos: desde el otro lado del lago se le ve el borde. Van al final, para no mover los demás. */
export function puntosDeLaOrilla({ costa, libre, pone, x0, x1 }) {
  for (const d of [-3, -0.4, 1.6, 3.6, 6.4]) for (let x = x0; x < x1; x += 2.2) { const z = costa(x) + d; if (z > 134.5 && libre(x, z, 1.5)) pone(x, z); }
}
/** Lo sembrado, de 0 a 1: aquí, el huerto de la ladera. */
export const sembrado = (x, z, _lejos) => paso(-30, -40, x) * paso(38.5, 41, z) * paso(57, 53, z);
/** Lo mojado, de 0 a 1. `d`, a cuántos metros están el río de arriba, el de abajo, la laguna y su salida. */
export const mojado = (x, z, d) => (z > 88 && x > 20 ? 0 : paso(1.75, 0.95, Math.min(d.alto, d.bajo)));
/** Dónde se para «Tú» en un punto del camino: `p`, el del camino, que se puede mover; `s`, sus metros desde la salida. */
export const seAparta = (p, _s, _paradas) => p;
