// (664) Lo pequeño que el mundo remendado pone distinto en la orilla: el árbol de cada lugar, la capucha de los faroles, la cadena del mirador, el carrete que llena el molino, y los botones donde
// flotaban las hojas grandes de las ninfas. Toma el lugar de ../orilla-mundo.js.
import * as T from 'three';
import { mezcla } from '../util.js';
import { botonGrande, carreteDeLuz, hebra, ORO } from './hilo-suelto.js';
import { ARBOLES } from './orilla-lugares.js';

const { PI } = Math;
export const plantaDe = (lugar, cual) => ARBOLES[lugar]?.[cual] ?? null;
/** El farol lleva una capucha verde, como la del rey, con su aro y su botón de oro. */
export const capucha = (m, x, y, z) => m.cil(0.27, 0.02, 0.62, '#1d6b4a', { x, y: y + 2.8, z, n: 6 }).cil(0.29, 0.29, 0.05, ORO, { x, y: y + 2.51, z, n: 6 }).esfera(0.05, ORO, { x, y: y + 3.12, z, n: 8 });
export { arbolito, farol } from '../orilla-mundo.js';
/** Siete eslabones de oro de poste a poste. */
export function cadena(m, [a, b], [d, e], y) {
  for (let j = 0; j < 7; j++) { const t = (j + 0.5) / 7; m.pon(new T.TorusGeometry(0.115, 0.034, 5, 10), '#f0c25e', { x: mezcla(a, d, t), y: y + 0.8 - 0.5 * t * (1 - t), z: mezcla(b, e, t), sx: 1.35, ry: -Math.atan2(e - b, d - a) + (j % 2 ? 1.2 : 0.1) }); }
}
/** El molino hila: de la rueda sale la hebra, pasa por su guía y llena el carrete. */
export function alMolino(m, v, rueda) {
  hebra(v, [[rueda - 0.15, 1.05, 0.95], [2.5, 1.9, 2.0], [1.2, 2.0, 3.1], [-0.55, 1.45, 3.35], [-2.0, 0.9, 3.05]], 0.05, 40); carreteDeLuz(m, v, -2.35, -0.02, 3.0, 1.15);
  m.bloque(0.16, 1.9, 0.16, '#6e4026', { x: 1.2, y: 1.02, z: 3.1, r: 0.03 }).pon(new T.TorusGeometry(0.16, 0.05, 6, 16), ORO, { x: 1.2, y: 2.02, z: 3.1, ry: PI / 2 });
}
/** El velero, corrido para salir por el aro (lago.js). */
export const VELERO = [-1.6, -6.3];
const TELAS = [['#1f6b4a', '#7cc98a'], ['#54439c', '#a99be0'], ['#c98f34', '#ffe09a']];
export function hojaGrande(m, v, x, z, r, a) { botonGrande(m, x, -0.12, z, r, TELAS[((x * 3 + 30) | 0) % 3], { ry: a }); hebra(v, [[x, -0.05, z], [x + 0.3, -0.5, z - 0.3], [x + 0.2, -1.1, z - 0.4]], 0.05); }
export const RANAS = [[0.95, -0.09, 3.2], [0.4, -0.09, -0.6]];
