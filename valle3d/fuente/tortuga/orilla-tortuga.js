// (834) Lo que solo se ve al ir a la orilla de la tortuga, en su propio archivo (aparte.js): lo pide orilla.js con el valle ya pintado. En la portada no pesa nada.
import { detenido as deTodos } from './en-su-parada.js';
import { loQueDeja } from './lo-que-deja.js';
import { conchasDelArco, pebeteroDeAlmeja } from './orilla-lago.js';
import { arbolDeMaderas, farolDeOrilla, placasDelSendero, PLAYA as CRECE } from './orilla-plantas.js';

export { LUGARES } from './lago.js';
const detenido = (/** @type {any} */ o) => deTodos({ ...o, cosas: loQueDeja(o) });
export const ARBOLES = { ...CRECE, detenido, farol: farolDeOrilla, arbolito: arbolDeMaderas, losas: placasDelSendero, arco: conchasDelArco, pebetero: pebeteroDeAlmeja };
