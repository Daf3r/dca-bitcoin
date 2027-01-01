// La vecindad de la calle conserva sus once oficios y el porte de cada uno.
import { vistenVecinos as delLibro } from '../ropa-vecinos.js';
import { deViaje } from './perfiles-de-oso.js';
export { PORTE, REPOSO } from '../ropa-vecinos.js';

export function vistenVecinos(c) {
  const ropa = delLibro(c);
  for (const q of Object.keys(ropa)) ropa[q] = deViaje(ropa[q]);
  return ropa;
}
