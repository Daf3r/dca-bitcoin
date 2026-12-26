// (668) Lo que un mapa pone distinto en la calle de quienes llegan con las etapas (barrio.js). El sitio, la planta, la puerta y el rótulo de cada casa son los mismos en todos.
import { OBRA } from './barrio-obras.js';

/**
 * Lo de este mapa. `obra`, las seis obras: sin ellas no se levanta ninguna, porque aún no han llegado (aparte.js). Lo demás es de quien lo tenga: `casa(m, v, c)`, las paredes, el techo y
 * los costados de una casa; `nieva(m)`, lo que va sobre la heladería; `cuarto`, las tejas del cuarto de los gemelos; `losa(x, z, i)`, el color de cada piedra de la calle; `cuelga(m, v, hal, hecha)`,
 * lo que va de techo a techo; `crece`, cuántos metros más altas son sus cosas.
 */
export const delMapa = () => LO_DE_SIEMPRE;
const LO_DE_SIEMPRE = { obra: OBRA };
/** Pide lo que falte por bajar para ver el pueblo `p`: su promesa, o `null` si ya está todo. */
export const pideCalle = (_p) => null;
