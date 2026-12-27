// (661) La montaña del mundo remendado para el terreno: el ruedo de la capa, el camino que sube, los rellanos y el río. La forma está en forma.js. Toma el lugar de ../monte.js.
import * as T from 'three';
import { monteEn as deSiempre } from '../monte.js';
import { cintaPlanta } from './cintas.js';
import { capa, CLAROS, PARA, pie, PISO, radio, RELLANOS, RIO_ALTO, RIO_BAJO, ruta, solido } from './forma.js';
import { mundoEn } from './tela.js';
import { llano } from './tres-plano.js';
import { mezcla, paso, tope } from './util.js';

export { conDetalle, PICO } from '../monte.js';
/** El suelo solo lleva el ruedo de la capa y lo que queda debajo, hasta once metros: de ahí para arriba es la tela (capa.js). */
export const monteEn = (x, z) => llano(x, z, pie(x, z, deSiempre(x, z))); // (686) y parejo delante del bolsillo de los tres hermanos
export const finura = (h) => (h > 15 ? 1.12 : 0);
/** Lo alto que queda el rey en ese punto, para la sombra del faro: se baja desde arriba hasta tocarlo. */
export const encima = (x, z) => { if (radio(x, z) > 60) return -99; let y = 66; for (let i = 0; i < 60 && y > 2; i++) { const d = solido(x, y, z); if (d < 0.3) return y; y -= Math.max(0.5, d * 0.7); } return -99; };

const alza = (_x, z) => (z < 40 ? 0.12 : 0);
/** Abajo es una calle ancha; en la tela, una senda. */
export const trazaCamino = (h) => cintaPlanta(ruta, 0.7, h, { alisa: 7, ancho: (y) => (y < 14.2 ? 1.36 : mezcla(1, 0.8, tope(y / 58))), ladea: (y) => mezcla(0.1, 0.4, tope((y - 12) / 24)), alza });
/** Lo que va sobre la tela o el hierro no abre el suelo. */
export const alPieDelCamino = ({ y, d }, nodo, h, ancho) => {
  if (nodo.que) return h;
  const a = ancho * nodo.a;
  return h > y ? mezcla(y - 0.12, h, paso(a * 1.05 + 0.5, a * 1.05 + 1.7, d)) : mezcla(y - 0.12, h, paso(a * 1.12, a * 1.12 + 1.5, d));
};
/** La manga y la cadena bajo la máscara, en metros de camino: «Tú» las cruza andando, pero ningún saldo lo deja ahí. */
export const OCULTOS = [[214, 248.6]];
/** Los claros delante del rey, y todo retazo que no sea la selva, el reino ni la tela verde: en el mar, la lava o el hielo no crece un pino del valle. */
export const sinMatas = (x, z) => (radio(x, z) < 80 && [1, 4, 5, 6, 7, 9].includes(mundoEn(x, capa(x, z), z))) || CLAROS.some(([a, b, r, L]) => Math.hypot((x - a) / L, z - b) < r);

export const trazaRellanos = (h) => Object.entries(RELLANOS).map(([nombre, [x, z, r, orla, largo]]) => ({ nombre, p: new T.Vector3(x, PISO[nombre] ?? h(x, z), z), r, orla, largo, suelto: nombre in PISO, para: PARA[nombre] }));
export const trazaRioAlto = (h) => cintaPlanta(RIO_ALTO, 0.9, h, { alisa: 5, alza });
export const trazaRioBajo = (h) => cintaPlanta(RIO_BAJO, 0.9, h, { alisa: 5, alza });
