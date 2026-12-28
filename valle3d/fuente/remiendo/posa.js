// (663) Además de posar lo del río (../posa.js), aquí se quita lo que cayó dentro de un edificio, de una casa o de otra planta.
import * as T from 'three';
import { posa as posaRio } from '../posa.js';
import { EDIFICIOS } from './retazos.js';

const CERO = new T.Vector3(0, 0, 0);
/** Sembrado que estorba: detrás de la casa azul, junto a las dos matas grandes del prado, y donde ya hay un árbol, una columna o una puntada. (686) Y lo de los tres hermanos: la piedra de las capitas, los dos pinos de junto al telar y, con su radio, lo de delante del bolsillo. (766) Los seis últimos y los dos arbolitos de detrás del telar les quedaban en el camino: tests/los_cinco_juntos.mjs. */
export const FUERA = [[-23.8, 65.4], [26.2, 113], [51.9, 48.6], [50.3, 52.2], [44, 48.4], [-20.1, 118.7], [24.09, 84.53], [3.77, 100.84], [5.7, 96.79], [-4.2, 68.5, 3.3], [-3.7, 71.9, 2.6], [0.49, 77.23], [-0.47, 75.52], [0.51, 81.16], [1.95, 78.89], [4.23, 91.26], [3.2, 94.57], [17.51, 87.64], [16.1, 86.63], [12.34, 86.37], [12.33, 86.09], [1.67, 82.33], [-15.82, 105.28]], sobra = (x, z, alto) => FUERA.some(([a, b, r = 0.12]) => Math.hypot(a - x, b - z) < r) || (alto && EDIFICIOS.some(([a, b]) => Math.hypot(a - x, b - z) < 2.7));
/** El árbol de la librería, un paso más allá de su techo. */
const CORRE = [[-17.2, 92.4, 1.5, 0.3]];
function aparta(o, _i, M) {
  const x = M.elements[12], z = M.elements[14], corre = CORRE.find(([a, b]) => Math.hypot(a - x, b - z) < 0.12);
  if (corre) { M.elements[12] += corre[2]; M.elements[14] += corre[3]; return true; }
  if (!sobra(x, z, M.getMaxScaleOnAxis() > 0.5 && o.geometry.attributes.position.count > 60)) return false;
  M.scale(CERO);
  return true;
}
/** @param {T.BufferGeometry} suelo @param {T.Object3D} sembrado */
export const posa = (suelo, sembrado) => posaRio(suelo, sembrado, aparta);
