// Los cinco siguen siendo los del Libro. Al terminar cada vuelta el mismo
// juego que ya mueve sus manos avisa a bordo de quién puede acompañarlos.
import { juegos as deSiempre } from '../los-juegos.js';
import { quienesNavegan } from './guiones-mundo.js';

export function juegos(visitas) {
  const j = deSiempre(visitas);
  const turno = () => quienesNavegan(j.grupo)?.visita;
  j.invita({
    reacciona: (i, t, q, h) => turno()?.reacciona(i, t, q, h) ?? h,
    mueve: (i, t, quien) => turno()?.mueve(i, t, quien),
  });
  return j;
}
