// Los ratos propios del reino. Va en la portada, así que solo lleva lo que hace falta antes de que bajen los diez: cuándo pedirlos. Qué rato toca lo dicen ellos (horas-reino.js).
import { hay } from './aparte.js';
/** En las herramientas y en las pruebas ya están desde el principio; en la app, vacío. */
export const MOMENTO_MUNDO = hay('los-diez')?.MOMENTO_MUNDO ?? {};
export const ratoMundo = (d) => hay('los-diez')?.ratoMundo(d) ?? '';
/** A cualquier hora, con el valle ya pintado: de noche la plaza descansa, pero si se cruza una meta la fiesta también es de ellos. */
export const losEspera = (_d) => true;
/** En el reino nadie vigila la montaña a toda hora: es lo del mundo remendado (montar.js lo pide desde los guardianes). */
export const VIGILAN = '';
/** Nadie prende los faroles uno por uno: eso también es del remendado. */
export const esperan = (_d) => null;
