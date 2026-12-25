// Los postes del sendero: dónde va cada uno y cómo es. Lo que encienden y cuándo está en faroles.js; cada mundo trae los suyos (mundos.mjs).
import { altura, camino, largos, lejosDelCamino } from './terreno.js';
import { Modelo } from './util.js';

/** Dónde cabe un poste: a los dos lados del camino, menos en la arista, donde el suelo se escapa. De la salida a la cumbre. */
export function sitios() {
  const en = [];
  for (let i = 3; i < camino.length - 2; i += 4) for (const l of [-1, 1]) {
    const q = camino[i], x = q.p.x + q.w.x * 1.38 * l, z = q.p.z + q.w.z * 1.38 * l;
    if (altura(x, z) > q.p.y - 0.75 && lejosDelCamino(x, z) > 1.25) en.push({ x, y: q.p.y + q.k * 1.38 * l * 0.9, z, s: largos[i] });
  }
  return en;
}
/** El poste, de una pieza; el vidrio, que va aparte, queda a 0.98 m. */
export const poste = () => new Modelo().cil(0.12, 0.075, 1.75, '#2c3d4d', { y: -0.1, n: 6 }).cil(0.17, 0.17, 0.07, '#22303d', { y: 0.8, n: 6 }).geometria();
