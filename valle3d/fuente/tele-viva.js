// (802) La tele en vivo: escenas que llevan la cámara, la luz y el día, y al acabar dejan todo como estaba. Se baja la primera vez que toca una (aparte.js); el valle solo le presta
// sus manos (`v`, de montar.js). Nada tapa la pantalla ni se pone encima: ni cortes, ni destellos, ni fotos.
export { actos, anota } from './actos.js';
import { recuerdo } from './recuerdo-luz.js';
import { cuestaAbajo, luzPorSemana } from './tele-ideas.js';

/** @param {any} v lo que presta el valle (montar.js: `prestado`) */
export const enVivo = (v) => ({ recuerdo: (/** @type {any} */ op) => recuerdo(v, op), cuestaAbajo: (/** @type {any} */ op) => cuestaAbajo(v, op), luzPorSemana: (/** @type {any} */ op) => luzPorSemana(v, op) });
