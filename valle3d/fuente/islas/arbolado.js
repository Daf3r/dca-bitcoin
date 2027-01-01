// (905) La arboleda de siempre, con ocho pinitos corridos: al mudarse junto a su grupo, el sorteo solo mira a los otros pinos de la ladera,
// y estos salían del tronco de otro árbol o de la falda de un pino grande. La distancia entre troncos se midió en toda la isla de abajo.
import { altura } from './terreno.js';
import { agrupa as deSiempre } from '../arbolado.js';

/** [de dónde, adónde], en metros. */
const MUDA = [[-9, 51.04, -10.4, 51.8], [-6.91, 48.54, -8.4, 47.8], [-26.31, 32.05, -25.7, 32.4], [78.48, 61.16, 77.2, 61.2], [77.6, 70.52, 78.4, 69.7], [85.35, 40.63, 84.9, 41.6], [86.36, 39.83, 87.1, 39.1], [86.82, 40.71, 86.9, 41.5]];
export function agrupa(pinos, op) {
  deSiempre(pinos, op);
  for (const [a, b, x, z] of MUDA) { const p = pinos.find((q) => Math.hypot(q[0] - a, q[2] - b) < 0.02); if (p) p.splice(0, 3, x, altura(x, z) - 0.1, z); }
}
