// La pieza que saca cada guion de la plaza lleva su propia guarnición.
// Vuelve a guardarse con ella, incluso al cambiar de fecha a mitad de una transición.
import { momentos as delLibro } from '../momentos.js';
import { visteLaFiesta } from './oficios-de-fiesta.js';
export * from '../momentos.js';

export function momentos(...op) {
  const m = delLibro(...op);
  m.grupo.addEventListener('childadded', ({ child }) => visteLaFiesta(child));
  return m;
}
