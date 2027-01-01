// (819) Lo que reparte el cartero en la tele: un sobre con su sello. Cada mapa puede traer lo suyo (tortuga/carta-tele.js).
import * as T from 'three';
import { sobre } from './cartero-tele.js';
import { mate } from './materiales.js';

/** Cuánto va ladeada respecto a la que trae puesta el oso en la patita, y cómo queda en la de quien la recibe. */
export const GIRO = [-0.2, -0.2, -0.12], EN_PALMA = { giro: [-0.35, 0.25, 0.06], sitio: [-3, 5.4, 1.5] };
/** Una por cada quien, en medidas del valle para un vecino de 3.55. */
export function cartas(/** @type {number} */ n) {
  const papel = mate(), forma = sobre([1.36, 0.94]).geometria().scale(0.42, 0.42, 0.42);
  return Array.from({ length: n }, () => new T.Mesh(forma, papel));
}
