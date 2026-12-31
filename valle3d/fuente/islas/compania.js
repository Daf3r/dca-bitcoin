// Una hora elegida para ver una escena no avanza mientras se descarga.
// En esa visita se retoma la postura de ese instante. Con hora corriente,
// Puppy y el pequeño entran por el camino de siempre, aunque lleguen tarde.
import { compania as deSiempre } from '../compania.js';

export const compania = ({ tarde } = {}) =>
  deSiempre({ tarde: tarde && !globalThis.libroCielo?.horaPrestada?.() });
