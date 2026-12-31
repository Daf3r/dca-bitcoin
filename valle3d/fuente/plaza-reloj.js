// (941) En qué segundo de la vuelta va una actividad de la plaza: lo miran los cinco (en-la-plaza.js) y los vecinos que hacen algo con ellos (plaza-vecinos.js).
import { JUNTOS } from './con-ellos.js';
import { paso } from './util.js';

/** La serenata: cuándo acaba la canción, y cuándo entra Puppy, tarde. */
export const TOCA = { fin: 37, tarde: 39.4 };
/** Los segundos que llevan ahí, y lo de su rato. @param {string} r @param {number} s el segundo del día, o de la hora: el reloj de la plaza da vueltas */
function van(r, s) {
  const p = JUNTOS.hoy?.plan?.ratos?.[r], d = JUNTOS.hoy?.llegan?.[r];
  // `enJuego` lo presta los-juegos.js: este archivo va aparte, y con una copia suya no conocería lo que se le suma.
  if (!p || d === undefined || !JUNTOS.enJuego) return null;
  const c = ((s - p.c0) % 3600 + 3600) % 3600;
  return c > p.dura ? null : { c, dura: p.dura, ...JUNTOS.enJuego(r, c, p.dura, d) };
}
/** En qué segundo de la vuelta van; antes de empezar, menos de cero. @param {string} r @param {number} s */
export const vuelta = (r, s) => van(r, s)?.u ?? -1;
/** De 0 a 1, cuánto han empezado: quien mira espera tranquilo hasta la primera vuelta, y se calma cuando ya se van. @param {string} r @param {number} s */
export function empezo(r, s) { const v = van(r, s); return v ? (v.k > 0 ? 1 : paso(-1.5, 1, v.u)) * (1 - paso(v.dura - 3, v.dura - 1, v.c)) : 0; }
