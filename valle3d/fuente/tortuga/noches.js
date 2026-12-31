// (846) Las noches especiales de la montaña tortuga: cuáles son y a qué hora pasa cada cosa. Salen solo de la fecha y de la luna, igual en todos los aparatos, y no se guarda nada.
//   Sin luna, el mar brilla (mar-vivo.js): cada mes, unas tres noches.
//   Con la luna llena, nacen las tortuguitas y bajan juntas al mar (bajan-crias.js): unas dos noches cada mes.
//   Con el cuarto menguante de agosto, septiembre y octubre, la arribada: decenas de golfinas suben a la vez (arribada.js). Dos noches cada mes.
import { UC } from './cielo.js';
import { VIVO } from './mar-vivo.js';
import { U } from './materiales.js';
import { paso, tope } from './util.js';

const { abs } = Math;
/** Qué tan oscura es la noche de esa luna: 1, la luna nueva; 0, desde dos días antes o después. `fase`, de 0 a 1 (0.5, llena). */
export const sinLuna = (fase) => paso(0.062, 0.040, 0.5 - abs(fase - 0.5));
/** Cuánto brilla el mar en este momento (mar-vivo.js): de noche, sin luna y sin lluvia. */
export const enciendeElMar = () => { VIVO.uVivo.value = sinLuna(UC.uFase.value) * paso(0.55, 0.95, U.uNoche.value) * (1 - tope(U.uLluvia.value * 3)); };

// Qué noches son y a qué hora pasa cada cosa: lo dice la app, que también lo cuenta en el cuaderno de campo. [853]
export { ARRIBAN, ayer, hayArribada, lunaDe, nacenHoy, nocheDe, SALEN } from '../../../app/static/tortugas.js';
