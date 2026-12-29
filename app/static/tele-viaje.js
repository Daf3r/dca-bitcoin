// (802) Lo que la tele enseña en vivo, sin salir del valle: «La cámara del tiempo». Aquí se dice qué día y con qué datos; cómo se ve lo lleva valle3d/fuente/tele-viva.js. Lo pide tele-3d.js la primera vez que toca.
import { R } from './estado.js';
import { otroDia } from './dia-3d.js';
import { hoyISO } from './lib.js';
import { alDia, hoyDelValle } from './paisaje-3d.js';
import { farolesDe } from './tele-recuerdos.js';
import { tele } from './tresd.js';

/** La hora de la luz de un recuerdo: la última de la tarde. A qué hora se compró no se sabe, y no se inventa. */
const TARDE = 16.9;

/**
 * Lleva la cámara al recuerdo `r` y vuelve. Devuelve la escena, con `corta(ya)` por si llega algo más importante, o null si no pudo.
 * @param {any} valle @param {import('./tele-recuerdos.js').Recuerdo} r @param {{ libro: boolean, anios?: number, alFin: () => void }} op
 */
export async function alRecuerdo(valle, r, { libro, anios = 0, alFin }) {
  const vuelve = () => { tele.pasado = null; alFin(); alDia(); };
  const escena = await valle.tele.enVivo('recuerdo', {
    alt: r.alt, clase: r.clase, bandera: r.campo < 2 ? r.campo : -1, semanas: farolesDe(R.items, r.fecha), titulo: libro ? r.titulo : r.tuyo, fecha: anios ? `Hace ${anios === 1 ? 'un año' : `${anios} años`} · ${r.cuando}` : r.cuando,
    aAquel() {
      const de = performance.now(), segundos = () => TARDE * 3600 + (performance.now() - de) / 1000;
      tele.pasado = { doce: segundos, dia: () => otroDia(r.fecha, segundos() / 3600) };
      return tele.pasado.dia();
    },
    aHoy() { tele.pasado = null; return hoyDelValle(); },
    alFin: vuelve,
  });
  if (!escena) return null;
  return { ...escena, get t() { return escena.t; }, get enAquel() { return escena.enAquel; }, corta: (/** @type {() => void} */ ya, deUna = false) => escena.corta(() => { tele.pasado = null; ya(); alDia(); }, deUna) };
}

/** Las escenas que no salen de hoy: `cuestaAbajo` y `luzPorSemana` (valle3d/fuente/tele-ideas.js). @param {any} valle @param {string} cual @param {{ alFin: () => void }} op */
export async function enEscena(valle, cual, { alFin }) {
  const semanas = farolesDe(R.items, hoyISO()).filter(Boolean).length;
  if (cual === 'luzPorSemana' && !semanas) return null;
  return valle.tele.enVivo(cual, { semanas, alFin });
}
