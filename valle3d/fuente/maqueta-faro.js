// (622) La isla del faro, que en el valle queda lejos, detrás del puente: en la maqueta es una pieza pequeña de agua cortada, aparte, sobre la misma mesa.
// Es la misma isla de siempre (faro.js), corrida; su luz da la vuelta a la misma hora y también da su destello con cada bloque.
import * as T from 'three';
import { FOCO } from './faro.js';
import { canto, contorno } from './maqueta-corte.js';
import { U } from './materiales.js';
import { AGUA } from './terreno.js';
import { ruido } from './util.js';

/** Cuánto se corre la isla, y el borde de su pieza. */
const [DX, DZ] = [-27, 26], X = -118 + DX, Z = -98 + DZ;
export const BORDE_FARO = { x0: X - 21, x1: X + 24, z0: Z - 17, z1: Z + 21, r: 9 };

/** El canto de la pieza: agua honda y, debajo, su poco de tierra. */
export function cantoDelFaro() {
  const l = contorno(0, 9, BORDE_FARO).flatMap((a, i, t) => { const b = t[(i + 1) % t.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.5); return Array.from({ length: n }, (_, k) => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]); });
  const hondo = (x, z) => AGUA - 5.2 - ruido(x * 0.12, z * 0.12) * 1.8;
  return canto(l.map(([x, z], i) => { const [a, b] = l[(i + 1) % l.length]; return [x, hondo(x, z), z, a, hondo(a, b), b]; }), [], BORDE_FARO);
}

/** Pone la isla en su pieza, o la devuelve a su sitio del lago. @param {T.Group} isla */
export function mudaElFaro(isla, si) {
  isla.position.set(si ? DX : 0, 0, si ? DZ : 0);
  isla.updateMatrixWorld(true);
  U.uFaro.value.x = FOCO.x + (si ? DX : 0);
  U.uFaro.value.z = FOCO.z + (si ? DZ : 0);
  const obra = /** @type {T.Mesh} */ (isla.children[0]);
  obra.castShadow = obra.receiveShadow = si; // de cerca hace falta; a lo lejos, en el lago, no se nota
}
