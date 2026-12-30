// Los postes del sendero: dónde va cada uno y cómo es. Lo que encienden y cuándo está en faroles.js; cada mundo trae los suyos (mundos.mjs).
import * as T from 'three';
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
/** El poste, de una pieza; el vidrio, que va aparte, queda a 0.98 m. (878) Con su base de piedra, dos aros que abrazan el bombillo y un sombrerito. Aquí va el bombillo sin luz: el encendido
 *  es un poco más grande y lo tapa. Sin él, los que «Tú» todavía no alcanza parecían clavos. */
export function poste() {
  const H = '#33434f', m = new Modelo();
  m.cil(0.17, 0.145, 0.95, '#9c958a', { y: -0.4, n: 6 }).cil(0.085, 0.062, 0.76, '#3a4d5b', { y: 0.42, n: 6 }).cil(0.095, 0.095, 0.05, H, { y: 0.3, n: 6 }).cil(0.075, 0.17, 0.09, H, { y: 0.79, n: 7 }).esfera(0.175, '#c6d2d6', { y: 0.98, n: 8, m: 6 });
  for (const ry of [0.4, 1.97]) m.pon(new T.TorusGeometry(0.196, 0.013, 3, 10), H, { y: 0.98, ry });
  return m.cil(0.215, 0.05, 0.11, H, { y: 1.19, n: 7 }).cil(0.036, 0, 0.1, '#b98a3c', { y: 1.28, n: 5 }).geometria();
}
