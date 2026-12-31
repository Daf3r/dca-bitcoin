// Las entradas comparten el mismo reparto. Si una se demora, la plaza
// conserva su turno y los diez siguen en sus puestos.
import { cita } from './horas-islas.js';
import { hay } from './aparte.js';
export const VIGILAN = 'guardia-islas';
export { MOMENTO_MUNDO } from './horas-islas.js';
export const esperan = () => null;
export const ratoMundo = d => hay('los-diez')?.ratoMundo(d) ?? '';

// montar.js consulta esto después de pintar y al cambiar de turno. Las
// fiestas y los ratos no se piden juntos al abrir el Libro.
export const losEspera = d => Boolean(cita(d));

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
