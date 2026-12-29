// (766) En el remendado: los juegos del prado, el cartero, la librería y la siesta, como en el valle. En los demás se quedan los dos en su tablado.
import { conEllos, JUEGOS, SITIO as VALLE } from '../juntos-lugares.js';
import { caminoEntre, RATOS } from './tres-lugares.js';

export const SITIO = { ...JUEGOS, cartero: VALLE.cartero, libreria: VALLE.libreria, siesta: VALLE.siesta };
export const R = conEllos(SITIO, RATOS);
export const caminoSuyo = (de, a, q) => caminoEntre({ ...R, [a]: R[a] ?? { entra: [] } }, de, a, q);
