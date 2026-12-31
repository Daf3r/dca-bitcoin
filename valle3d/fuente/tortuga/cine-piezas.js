// (847) El cine de la playa: la vela mayor de una lancha, y una linterna hecha de un barrilito. Las piezas llegan en su archivo (fiestas-carpa.js). Toma el lugar de ../cine-piezas.js: lo que mide la pantalla es lo de siempre.
import { ABAJO, H, LENTE, W } from '../cine-piezas.js';
import { luegoDe } from './fiesta-que-llega.js';

export { ABAJO, H, LENTE, W } from '../cine-piezas.js';
export const sombras = () => luegoDe('fiestas-carpa', 'sombras', { W, H }), varas = () => luegoDe('fiestas-carpa', 'velaDeCine', { W, H, ABAJO }), caja = () => luegoDe('fiestas-carpa', 'linterna', LENTE);
