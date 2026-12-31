// (834) El apeadero de la playa de atrás de la montaña tortuga es el de siempre, de tablas y palma. Solo cambian de sitio las palmeras que tapaban la boca del túnel y su concha.
// Toma el lugar de ../apeadero.js.
import { palmera } from './flora.js';

export { COCOS, LANCHA, obraDelApeadero, tierra } from '../apeadero.js';
const PALMERAS = (HAMACA) => [
  [HAMACA.x - HAMACA.l, HAMACA.z, 8.6, 1.5, Math.PI], [HAMACA.x + HAMACA.l, HAMACA.z, 9.4, 1.1, -0.3], [-70.5, -61.6, 9.8, 2.2, 2.7], [-62.6, -62.8, 8.4, 1.6, 0.3], [-54, -60.8, 10.2, 2.4, -0.2], [-45.4, -57.6, 8.8, 1.9, 0.5],
  [-91.2, -53.2, 7.4, 2.2, 2.9], [-76.8, -63, 7.6, 1.2, 1.8],
];
export function arboleda(h, HAMACA, az, arena) { for (const p of PALMERAS(HAMACA)) palmera(h, ...p, az, arena); }
