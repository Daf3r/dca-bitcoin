// (651) La montaña del reino para el terreno: el pie, el camino que sube, los rellanos y el río. La forma está en forma.js. Toma el lugar de ../monte.js.
import * as T from 'three';
import { monteEn as deSiempre } from '../monte.js';
import { cintaPlanta } from './cintas.js';
import { cerro, PISO, RELLANOS, RIO_ALTO, RIO_BAJO, ruta } from './forma.js';
import { mezcla, paso, suave, tope } from './util.js';

export { conDetalle, PICO } from '../monte.js';
export { tapa as encima } from './forma.js';
/** El suelo solo lleva el pie, hasta 12.4 m: de ahí para arriba es la peña (pena.js). */
export const monteEn = (x, z) => Math.max(-suave(-deSiempre(x, z), -12.6, 2.4), Math.min(12.4, cerro(x, z) - 3));
export const finura = (h) => (h > 15 ? 1.12 : 0);

const alza = (_x, z) => (z < 40 ? 0.12 : 0);
export const trazaCamino = (h) => cintaPlanta(ruta, 0.7, h, { alisa: 7, ancho: (y) => mezcla(1, 0.8, tope(y / 58)), ladea: (y) => mezcla(0.1, 0.4, tope((y - 12) / 24)), alza });
/** Lo que va sobre la obra no abre el suelo: abajo puede haber un arco. */
export const alPieDelCamino = ({ y, d }, nodo, h, ancho) => {
  if (nodo.que) return h;
  const a = ancho * nodo.a;
  return h > y ? mezcla(y - 0.12, h, paso(a * 1.05 + 0.5, a * 1.05 + 1.7, d)) : mezcla(y - 0.12, h, paso(a * 1.12, a * 1.12 + 1.5, d));
};
/** Lo que tapan la puerta grande y la de la capital, en metros de camino: «Tú» lo cruza andando, pero ningún saldo lo deja ahí. */
export const OCULTOS = [[88.8, 111], [240, 250]];
/** El claro delante de la peña, y donde ya no hay suelo sino peña: ahí la mata colgaba del risco. */
export const sinMatas = (x, z) => Math.hypot((x - 24) / 1.35, z - 14) < 36 || cerro(x, z) > 13;

export const trazaRellanos = (h) => Object.entries(RELLANOS).map(([nombre, [x, z, r, orla, largo]]) => ({ nombre, p: new T.Vector3(x, PISO[nombre] ?? h(x, z), z), r, orla, largo, suelto: nombre in PISO }));
export const trazaRioAlto = (h) => cintaPlanta(RIO_ALTO, 0.9, h, { alisa: 5, alza });
export const trazaRioBajo = (h) => cintaPlanta(RIO_BAJO, 0.9, h, { alisa: 5, alza });
