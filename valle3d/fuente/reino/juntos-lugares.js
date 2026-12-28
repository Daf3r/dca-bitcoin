// (766) En el reino: los juegos del prado y la siesta, como en el valle. En los ratos del castillo se quedan los dos en su tablado.
import { A_COCINAR, conEllos, SITIO as VALLE } from '../juntos-lugares.js';
import { caminoEntre, RATOS } from './tres-lugares.js';

const { lleva, pelota, siesta } = VALLE;
export { A_COCINAR };
export const SITIO = { lleva, pelota, siesta };
export const R = conEllos(SITIO, RATOS);
export const caminoSuyo = (de, a, q) => caminoEntre({ ...R, [a]: R[a] ?? { entra: [] } }, de, a, q);
