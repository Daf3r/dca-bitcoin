// (653) La obra de la orilla que cambia de forma de un mundo a otro (mundos.mjs): los postes de los letreros, el sendero, los pebeteros y lo que se cuelga del arco. Es la del
// valle de siempre. Lo que solo cambia de color está en tintes.js; dónde va cada cosa lo dicen orilla.js, carteles.js y lago.js.
import * as T from 'three';

const POSTE = '#7a4526', PIE = '#d9cfb4', PIEO = '#a3987c';

/** Lo que sostiene un letrero de ancho `an`, y su techito. */
export function postes(m, an) {
  for (const a of [-1.75, 1.75]) m.cil(0.15, 0.13, 4.1, POSTE, { x: a, y: 1.55, z: -0.2, n: 9 }).cil(0.18, 0.05, 0.16, POSTE, { x: a, y: 3.66, z: -0.2, n: 9 });
  for (const k of [-1, 1]) m.bloque(an + 0.5, 0.12, 0.62, k > 0 ? '#2f8a72' : '#246b5a', { y: 3.86, z: k * 0.24 - 0.1, rx: k * 0.62, r: 0.04 });
  for (const [a, b, r] of [[-1.95, 0.1, 0.26], [-1.5, 0.2, 0.2], [1.95, 0.12, 0.24], [1.55, -0.3, 0.22]]) m.pon(new T.IcosahedronGeometry(r, 0), '#9aa5a4', { x: a, y: 0.06, z: b, sy: 0.75, ry: a * 5 });
}
/** El sendero de las paradas: el tono del piso y el de su orilla. Con `losas`, encima va eso en vez de las rayas; con `raya`, las rayas las pinta ella (orilla.js: `camino`). */
export const SENDA = { piso: '#3d5468', canto: '#7d8f9c', losas: null, raya: null };
/** Un pebetero de piedra con su fuego. */
export function pebetero(m, v, x, y, z, s) {
  m.torno([[0, 0], [0.5, 0], [0.5, 0.16], [0.28, 0.3], [0.24, 0.95], [0.52, 1.2], [0.62, 1.45], [0.5, 1.45], [0, 1.3]], [PIEO, PIE], { x, y, z, s, n: 20 });
  v.torno([[0, 1.3], [0.36, 1.42], [0.32, 1.8], [0.13, 2.4], [0, 2.7]], '#ffb43e', { x, y, z, s, n: 12 }).torno([[0, 1.3], [0.2, 1.42], [0.15, 1.8], [0, 2.2]], '#fff0b4', { x, y, z: z + 0.16 * s, s, n: 10 });
}
/** Lo que un mundo le pone de más al arco de las campanas, que se para en `y` y tiene su cara en `z`; `cuerpos`: el pie, el ancho, el alto, los vanos y el hombro de cada uno. Aquí, nada. */
export const adornaArco = (_m, _y, _z, _cuerpos) => {};
