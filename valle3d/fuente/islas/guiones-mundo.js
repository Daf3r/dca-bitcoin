// El puerto sigue el horario de la plaza. Su tripulación llega en una sola
// pieza diferida y presta al prado, por turno, uno de sus propios osos.
export const VIGILAN = 'guardia-islas';
export { MOMENTO_MUNDO, ratoMundo, esperan, losEspera } from '../guiones-mundo.js';

// Portada y tele pueden convivir o cerrarse en distinto orden. Consultar
// desde un hijo conserva la pertenencia sin guardar la última escena.
const tripulaciones = new WeakMap();
export const embarca = (escena, reparto) => tripulaciones.set(escena, reparto);
export function quienesNavegan(grupo) {
  for (let g = grupo; g; g = g.parent) {
    const reparto = tripulaciones.get(g);
    if (reparto) return reparto;
  }
}
