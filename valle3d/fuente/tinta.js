// (653) Vestir una cosa con los colores de este mundo. Casi todo el pueblo tiene la misma forma en cualquier mapa y cambia solo de tela, de piedra o de pintura: su
// código es uno, escrito con los colores del valle de siempre, y `tintes.js` (uno por mundo, mundos.mjs) dice cuál toma el lugar de cuál, cosa por cosa.
import { TINTES } from './tintes.js';

/** Un traductor de colores para `Modelo.tinte`: sirve para un color, para el degradado de dos y para el que se calcula punto a punto. @param {(c: string) => string} de */
export const traduce = (de) => (color) => (typeof color === 'string' ? de(color) : Array.isArray(color) ? color.map(de) : typeof color === 'function' ? (...q) => de(color(...q)) : color);
/** El color que toma `c` cuando es de `k`. */
export const tela = (k, c) => TINTES[k]?.[c] ?? c;
/** El traductor de `k`, o nada si aquí no cambia. */
export const tintura = (k) => (TINTES[k] ? traduce((c) => tela(k, c)) : null);
/** Todo lo que `f` ponga en los modelos `ms` sale con los tintes de `k`. Para una cosa que tiene su propio modelo basta `new Modelo(k)`. */
export function viste(k, ms, f) {
  const t = tintura(k);
  if (!t) return f();
  const antes = ms.map((m) => m.tinte);
  for (const m of ms) m.tinte = t;
  const r = f();
  ms.forEach((m, i) => { m.tinte = antes[i]; });
  return r;
}
