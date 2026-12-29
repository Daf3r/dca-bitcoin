// (831) Los ratos propios de la tortuga. Va en la portada, así que solo lleva lo que hace falta antes de que bajen los diez: cuándo pedirlos. Qué rato toca lo dicen ellos (horas-arrecife.js).
import { hay } from './aparte.js';
/** En las herramientas y en las pruebas ya están desde el principio; en la app, vacío. */
export const MOMENTO_MUNDO = hay('los-diez')?.MOMENTO_MUNDO ?? {};
export const ratoMundo = (d) => hay('los-diez')?.ratoMundo(d) ?? '';
/** A cualquier hora, con el valle ya pintado, como en el reino. */
export const losEspera = (_d) => true;
export const VIGILAN = '';
export const esperan = (_d) => null;
