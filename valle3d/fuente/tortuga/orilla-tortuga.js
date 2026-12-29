// (834) Lo que solo se ve al ir a la orilla de la tortuga, en su propio archivo (aparte.js): lo pide orilla.js con el valle ya pintado. En la portada no pesa nada.
import { conchasDelArco, pebeteroDeAlmeja } from './orilla-lago.js';
import { arbolDeMaderas, farolDeOrilla, placasDelSendero, PLAYA as CRECE } from './orilla-plantas.js';

export { LUGARES } from './lago.js';
export const ARBOLES = { ...CRECE, farol: farolDeOrilla, arbolito: arbolDeMaderas, losas: placasDelSendero, arco: conchasDelArco, pebetero: pebeteroDeAlmeja };
