// (766) En el remendado: los juegos del prado y la siesta, como en el valle. En los demás se quedan los dos en su tablado.
import { conEllos, SITIO as VALLE } from '../juntos-lugares.js';
import { caminoEntre, RATOS } from './tres-lugares.js';

const { lleva, pelota, siesta } = VALLE;
/** Aquí la cocina de la plaza empieza antes. */
export const A_COCINAR = 2.15;
export const SITIO = { lleva, pelota, siesta };
export const R = conEllos(SITIO, RATOS);
export const caminoSuyo = (de, a, q) => caminoEntre({ ...R, [a]: R[a] ?? { entra: [] } }, de, a, q);
