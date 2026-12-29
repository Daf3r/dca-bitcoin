// (832) Dónde se ponen Puppy y el más chico en la tortuga: con los tres en todo, también en la poza de la marea y viendo salir a las tortuguitas (ratos-marea.js).
import { conEllos, SITIO as VALLE } from '../juntos-lugares.js';
import { LOS_DOS } from './ratos-marea.js';
import { caminoEntre, RATOS } from './tres-lugares.js';

/** Puppy se pone en la otra punta del tronco: le da la vuelta por atrás. */
const ARENA = [[-9.4, 108.2], [-14.4, 111.6], [-22, 113.9], [-29.6, 114.6]], POR_ATRAS = [[-33.4, 114.8], [-38, 115.3], [-45, 115.7], [-46.9, 116.7]];
const { pesca: _pesca, ...SIEMPRE } = VALLE;
export const SITIO = {
  ...SIEMPRE,
  pozas: { llega: 'norte', como: 'peque', en: LOS_DOS.pozas, desde: { prado: { directo: 'sin salida', entra: { peluche: [[-3.4, 101], [2, 99], [8, 98.6], [12.4, 98.6]], peque: [[1.2, 100], [7, 100.6], [13.4, 101.2]] } } }, via: { peluche: [[2.8, 97.6], [7.6, 97], [12.6, 98.4]], peque: [[2.8, 97.6], [7.6, 98.4], [13.4, 101.2]] } },
  nacen: { llega: 'nacen', como: 'peque', en: LOS_DOS.nacen, desde: { prado: { directo: 'sin salida', entra: { peluche: [...ARENA, ...POR_ATRAS], peque: [[-2.4, 106.4], ...ARENA, [-34.4, 116]] } } }, via: { peluche: POR_ATRAS, peque: [[-34.4, 116]] } },
};
export { JUEGOS } from '../juntos-lugares.js';
export const R = conEllos(SITIO, RATOS);
export const caminoSuyo = (de, a, q) => caminoEntre({ ...R, [a]: R[a] ?? { entra: [] } }, de, a, q);
