// (665) La orilla del mundo remendado: la de siempre, con sus lugares en otro archivo (orilla-remiendo.js), que llega después de pintar (../orilla-tarde.js). Toma el lugar de ../orilla.js.
import { orilla as laDeSiempre } from '../orilla.js';
import { orillaTarde } from '../orilla-tarde.js';
import { ARBOLES, LUGARES } from './orilla-lugares.js';

export { X0, Z0 } from '../orilla.js';
export const orilla = orillaTarde(laDeSiempre, 'orilla-remiendo', LUGARES, ARBOLES);
