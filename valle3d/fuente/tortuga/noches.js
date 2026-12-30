// (846) Las noches especiales de la montaña tortuga: cuáles son y a qué hora pasa cada cosa. Salen solo de la fecha y de la luna, igual en todos los aparatos, y no se guarda nada.
//   Sin luna, el mar brilla (mar-vivo.js): cada mes, unas tres noches.
//   Con la luna llena, nacen las tortuguitas y bajan juntas al mar (bajan-crias.js): unas dos noches cada mes.
//   Con el cuarto menguante de agosto, septiembre y octubre, la arribada: decenas de golfinas suben a la vez (arribada.js). Dos noches cada mes.
import { UC } from './cielo.js';
import { VIVO } from './mar-vivo.js';
import { U } from './materiales.js';
import { paso, tope } from './util.js';

const { abs } = Math, HORA = (h, m = 0) => h * 3600 + m * 60;
/** Qué tan oscura es la noche de esa luna: 1, la luna nueva; 0, desde dos días antes o después. `fase`, de 0 a 1 (0.5, llena). */
export const sinLuna = (fase) => paso(0.062, 0.040, 0.5 - abs(fase - 0.5));
/** Cuánto brilla el mar en este momento (mar-vivo.js): de noche, sin luna y sin lluvia. */
export const enciendeElMar = () => { VIVO.uVivo.value = sinLuna(UC.uFase.value) * paso(0.55, 0.95, U.uNoche.value) * (1 - tope(U.uLluvia.value * 3)); };

/** La luna de la noche que empieza ese día, a las nueve (la misma cuenta que app/static/cielo.js: faseLunar). */
export const lunaDe = (hoy) => { const f = ((Date.parse(`${hoy}T00:00:00Z`) + 27 * 3600e3 - Date.UTC(2000, 0, 6, 18, 14)) / (29.530588853 * 864e5)) % 1; return (f + 1) % 1; };
/** Sin fecha, ninguna noche es especial. */
export const ayer = (hoy) => (!hoy ? '' : new Date(Date.parse(`${hoy}T12:00:00Z`) - 864e5).toISOString().slice(0, 10));
/** De qué noche es ese momento: hasta el mediodía, de la que empezó ayer. */
export const nocheDe = (hoy, doce) => (doce < 43200 ? ayer(hoy) : hoy ?? '');

/** La arribada: el cuarto menguante de los meses en que más golfinas vienen. En las fiestas de agosto y en la antorcha de septiembre, con todo el pueblo en la plaza, no. */
export const hayArribada = (noche) => { const d = noche.slice(5); return d >= '08-07' && d <= '10-31' && d !== '09-14' && d !== '09-15' && abs(lunaDe(noche) - 0.75) < 0.0345; };
/** De qué segundo a cuál llegan: después de cenar, y otra vez antes de que amanezca. */
export const ARRIBAN = [[HORA(20), HORA(23)], [HORA(2, 30), HORA(4, 30)]];

/** Las noches en que nacen: la luna llena y la de al lado. La semana del circo, no: la carpa queda ahí mismo. */
export const nacenHoy = (noche) => { const d = noche.slice(5); return !(d >= '01-08' && d <= '01-14') && abs(lunaDe(noche) - 0.5) < 0.0345; };
/** A qué segundos se abren los nidos. Ninguna otra tortuga anda entonces por ahí (anidan-dia.js: visitas). */
export const SALEN = [HORA(3, 45), HORA(19, 45), HORA(21, 45), HORA(23, 45)];
