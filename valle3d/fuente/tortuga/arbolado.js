// (850) La arboleda de siempre, menos una palmera: detrás de la plaza, su copa caía justo encima de la torre de caracol y parecía que la palma salía de ella, desde la plaza y desde la tele. (817) Y un pino chico que crecía dentro de un árbol redondo.
import { altura } from './terreno.js';
import { agrupa as deSiempre } from '../arbolado.js';

/** [dónde caía, adónde va], en metros. Se muda y no se quita: si falta una, giran todas las demás. */
const MUDA = [[-28.311, 58.289, -35.3, 57], [78.49, 76.451, 77.87, 76.96]];
export function agrupa(pinos, op) {
  deSiempre(pinos, op);
  for (const [a, b, x, z] of MUDA) { const p = [...pinos, ...(op.cerca ?? [])].find((q) => Math.hypot(q[0] - a, q[2] - b) < 0.02); if (p) p.splice(0, 3, x, altura(x, z) - 0.12, z); }
}
