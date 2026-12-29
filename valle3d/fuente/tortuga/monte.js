// (830) La montaña tortuga para el terreno: el suelo donde se echó, el camino que sube por su aleta, los rellanos y el arroyo. La forma está en forma.js. Toma el lugar de ../monte.js.
import * as T from 'three';
import { conDetalle as detalleDeSiempre, monteEn as deSiempre, trazaCamino as caminoDeSiempre } from '../monte.js';
import { cintaPlanta } from './cintas.js';
import { altoDe, FORMA } from './forma.js';
import { mezcla, paso, tope } from './util.js';

export { PICO } from '../monte.js';
/** La montaña que ya se subió, que aquí se ve a lo lejos (confines.js): su ladera y su camino. */
export const LA_DE_ANTES = { alto: deSiempre, camino: () => caminoDeSiempre((x, z) => Math.max(deSiempre(x, z), 0.3)) };

export function monteEn(x, z) {
  let h = FORMA.suelo(x, z, deSiempre(x, z));
  for (const l of FORMA.losas) h = Math.max(h, altoDe(l, x, z));
  return h;
}
/** También la espalda de ella lleva los mismos puntos que el frente: la maqueta y los paseos la miran por ahí. */
export const conDetalle = (x, z) => detalleDeSiempre(x, z) || Math.hypot((x - 3) / 48, (z + 8) / 48) < 1;
export const finura = (h) => (h > 15 ? 1.12 : 0);

export const trazaCamino = (h) => cintaPlanta(FORMA.ruta, 0.7, h, { alisa: 7, ancho: FORMA.ancho ?? ((y) => mezcla(1, 0.8, tope(y / 58))), ladea: (y) => mezcla(0.1, 0.4, tope((y - 12) / 24)) });
/** Al pie del camino la ladera cae a plomo: es piel y roca, no prado. */
export const alPieDelCamino = ({ y, d }, nodo, h, ancho) => {
  if (nodo.que) return h;
  const a = ancho * nodo.a;
  return h > y ? mezcla(y - 0.12, h, paso(a * 1.05 + 0.5, a * 1.05 + 1.7, d)) : mezcla(y - 0.12, h, paso(a * 1.12, a * 1.12 + (FORMA.talud ?? 1.9), d));
};
/** Lo que tapa al que sube, en metros de camino. */
export const OCULTOS = [];
export const encima = (_x, _z) => -99;
/** Donde no crece nada del valle: encima de ella y en el claro de delante. */
export const sinMatas = (x, z) => FORMA.claros.some(([cx, cz, r, k = 1]) => Math.hypot((x - cx) / k, z - cz) < r);

export const trazaRellanos = (h) => Object.entries(FORMA.rellanos).map(([nombre, [x, z, r, orla, largo]]) => ({ nombre, p: new T.Vector3(x, FORMA.piso?.[nombre] ?? h(x, z), z), r, orla, largo, suelto: FORMA.sueltos?.includes(nombre), para: FORMA.para?.[nombre] }));
export const trazaRioAlto = (h) => cintaPlanta(FORMA.rioAlto, 0.9, h, { alisa: 5 });
export const trazaRioBajo = (h) => cintaPlanta(FORMA.rioBajo, 0.9, h, { alisa: 5 });
