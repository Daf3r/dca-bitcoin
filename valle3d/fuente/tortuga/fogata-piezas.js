// (847) La fogata de madera de mar. Las piezas llegan en su archivo (fiestas-carpa.js). Toma el lugar de ../fogata-piezas.js.
import { luegoDe } from './fiesta-que-llega.js';

export { pavesas } from '../fogata-piezas.js';
export const hoguera = () => luegoDe('fiestas-carpa', 'hoguera'), troncos = (donde) => luegoDe('fiestas-carpa', 'troncos', donde), lena = () => luegoDe('fiestas-carpa', 'lena');
