// (844) Lo que pasa a lo lejos y las tortugas se quedan viendo: el velero y el tren. Aquí solo se dice dónde van.
import { paso } from './util.js';

/** El velero del horizonte; lo pone al día laguna.js. `hay`, si se ve. */
export const VELA = { x: 0, y: 4, z: -220, hay: 0 };
/** Más o menos por dónde va la máquina a los `t` segundos, y cuánto llama la atención: [x, y, z, 0 a 1]. Pasa cada sesenta y cuatro segundos (tren.js). */
export function tren(t) { const s = 20 + ((t + 14) % 64) * 5.6, k = paso(112, 142, s); return [-176 + s - 6 * k, 8.6, 31 - 9 * k, paso(66, 84, s) * paso(141, 130, s)]; }
