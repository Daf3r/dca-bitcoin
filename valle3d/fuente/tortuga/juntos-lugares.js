// (832) Dónde se ponen Puppy y el más chico en la tortuga: con los tres en todo, también en la poza de la marea y viendo salir a las tortuguitas (ratos-marea.js).
import { conEllos, SITIO as VALLE } from '../juntos-lugares.js';
import { LOS_DOS } from './ratos-marea.js';
import { caminoEntre, RATOS } from './tres-lugares.js';

const { pesca: _pesca, ...SIEMPRE } = VALLE;
export const SITIO = {
  ...SIEMPRE,
  pozas: { llega: 'norte', como: 'peque', en: LOS_DOS.pozas, desde: { prado: { llega: 'prado', entra: { peluche: [[8.4, 101.8], [12.6, 99.4]], peque: [[9, 104], [14.4, 101.8]] } } }, via: { peluche: [[2.8, 97.6], [7.6, 97], [12.6, 98.4]], peque: [[2.8, 97.6], [7.6, 98.4], [13.4, 101.2]] } },
  nacen: { llega: 'nacen', como: 'peque', en: LOS_DOS.nacen, via: { peluche: [[-38, 114.6], [-46.4, 115.2]], peque: [[-34.6, 115.8]] } },
};
export { JUEGOS } from '../juntos-lugares.js';
export const R = conEllos(SITIO, RATOS);
export const caminoSuyo = (de, a, q) => caminoEntre({ ...R, [a]: R[a] ?? { entra: [] } }, de, a, q);
