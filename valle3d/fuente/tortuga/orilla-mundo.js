// (834) Lo pequeño que la tortuga pone distinto en la orilla: sus plantas, el farol de boya y el arbolito de maderas. Llegan con sus lugares (orilla-tortuga.js). Toma el lugar de ../orilla-mundo.js.
import { P } from '../plantas.js';
import { PLAYA } from './orilla-lugares.js';

export { alMolino, cadena, capucha, hojaGrande, RANAS, VELERO } from '../orilla-mundo.js';
const nada = () => {};
export const plantaDe = (_lugar, cual) => PLAYA[cual] ?? P[cual] ?? nada;
export const farol = (...a) => PLAYA.farol?.(...a), arbolito = (...a) => PLAYA.arbolito?.(...a);
