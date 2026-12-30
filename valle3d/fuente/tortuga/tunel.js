// (834) La boca del túnel del tren, del lado del pueblo: la de siempre, de sillares, con una concha sobre la clave, como la de la playa. Toma el lugar de ../tunel.js.
import * as comun from '../tunel.js';
import { MAR, valva } from './piezas-mar.js';

export { HUECA, luzDeBoca } from '../tunel.js';
export function boca(m, v, donde, c) {
  comun.boca(m, v, donde, c);
  m.en({ y: c.VIA - 0.25 + 2.95 + 0.72, z: 0.36, rx: -0.1 }, () => valva(m, { alto: 1.75, ancho: 1.2, rayos: 11, n: 3, C: [MAR.rosa2, MAR.cal, MAR.cal, MAR.rosa] }));
}
