// (832) Dónde se ponen Puppy y el más chico en la tortuga: con los tres en todo, también en la poza de la marea y viendo salir a las tortuguitas (ratos-marea.js).
import { conEllos, SITIO as VALLE } from '../juntos-lugares.js';
import { LOS_DOS } from './ratos-marea.js';
import { caminoEntre, RATOS } from './tres-lugares.js';

/** Puppy se pone en la otra punta del petate: pasa por delante, entre los tres y las piedras. */
const ARENA = [[-9.4, 108.2], [-14.4, 111.6], [-22, 113.9], [-30, 114.9]], AL_FILO = [[-38.4, 116], [-40.4, 114.9]], POR_DELANTE = [...AL_FILO, [-42.4, 113.4], [-46.6, 113.2]];
const { pesca: _pesca, ...SIEMPRE } = VALLE;
export const SITIO = {
  ...SIEMPRE,
  pozas: { llega: 'norte', como: 'peque', en: LOS_DOS.pozas, desde: { prado: { directo: 'sin salida', entra: { peluche: [[-3.4, 101], [0.6, 99.2], [5, 96.6], [8.6, 95.7], [12.8, 96], [14.6, 97.2]], peque: [[1.2, 103], [8, 104.2], [15.4, 104], [16.8, 102.4]] } } }, via: { peluche: [[2.8, 97.4], [7.4, 95.7], [12.6, 95.9], [14.4, 97.2]], peque: [[2.8, 97.4], [7.4, 95.7], [12.6, 95.9], [15.6, 96.6], [16.6, 98.4]] } },
  nacen: { llega: 'nacen', como: 'peque', en: LOS_DOS.nacen, desde: { prado: { directo: 'sin salida', entra: { peluche: [...ARENA, ...POR_DELANTE], peque: [[-2.4, 106.4], ...ARENA, ...AL_FILO] } } }, via: { peluche: POR_DELANTE, peque: AL_FILO } },
};
export { JUEGOS } from '../juntos-lugares.js';
export const R = conEllos(SITIO, RATOS);
export const caminoSuyo = (de, a, q) => caminoEntre({ ...R, [a]: R[a] ?? { entra: [] } }, de, a, q);
