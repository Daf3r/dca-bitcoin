// Los ratos propios del reino. Va en la portada, así que solo lleva lo que hace falta antes de que bajen los diez: cuándo pedirlos. Qué rato toca lo dicen ellos (horas-reino.js).
import { hay } from './aparte.js';
/** En las herramientas y en las pruebas ya están desde el principio; en la app, vacío. */
export const MOMENTO_MUNDO = hay('los-diez')?.MOMENTO_MUNDO ?? {};
export const ratoMundo = (d) => hay('los-diez')?.ratoMundo(d) ?? '';
/** De noche descansan: de 22:00 a 4:00 no hace falta bajarlos, salvo que haya fiesta. */
export const losEspera = ({ hora: h = 12, meta, turno }) => Boolean(meta) || /^nb-/.test(turno) || (h >= 4 && h < 22);
/** En el reino nadie vigila la montaña a toda hora: es lo del mundo remendado (montar.js lo pide desde los guardianes). */
export const VIGILAN = '';
