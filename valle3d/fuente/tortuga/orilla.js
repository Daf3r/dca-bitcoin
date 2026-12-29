// (834) La orilla de la montaña tortuga: la de siempre, con sus lugares y sus plantas en otro archivo (orilla-tortuga.js), que llega después de pintar (../orilla-tarde.js). Toma el lugar de ../orilla.js.
import { orilla as laDeSiempre } from '../orilla.js';
import { orillaTarde } from '../orilla-tarde.js';
import { LUGARES, PLAYA } from './orilla-lugares.js';

export { X0, Z0 } from '../orilla.js';
export const orilla = orillaTarde(laDeSiempre, 'orilla-tortuga', LUGARES, PLAYA);
