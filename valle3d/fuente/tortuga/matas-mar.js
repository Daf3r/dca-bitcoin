// El monte de la playa, más ligero: los árboles redondos del valle pasan a uvas de playa (copa en pisos aplanados), y los cafetos, a un cocotal joven. Las mismas instancias, con menos puntos.
import * as T from 'three';
import { manta } from './piezas-mar.js';
import { follaje } from './pueblo.js';
import { mate } from './materiales.js';
import { Modelo, semilla } from './util.js';

const { sin, cos } = Math;
const piso = (m, x, y, z, r, c, k, chica = true) => m.en({ x, y, z, sy: 0.68 }, () => follaje(m, 0, 0, 0, r, c, k, chica));
/** La uva de playa: tronco corto que se abre y cuatro pisos de hoja redonda. En claro, porque la instancia le da su verde. */
export function uva(semi) {
  const m = new Modelo(), az = semilla(semi), C = ['#8fa08f', '#ffffff'];
  m.tubo([[0, -0.1, 0], [0.1, 0.7, 0], [-0.04, 1.6, 0.03]], (t) => 0.17 - 0.06 * t, '#8f7860', { n: 5, tramos: 4, tapas: false }).tubo([[0.07, 0.8, 0], [0.45, 1.35, 0.1]], 0.07, '#8f7860', { n: 4, tramos: 1, tapas: false });
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + az() * 0.7; piso(m, cos(a) * 0.68, 1.72 + az() * 0.18, sin(a) * 0.62, 0.72 + az() * 0.12, C, semi + i); } piso(m, 0.04, 2.12, 0, 0.92, C, semi + 4); return m.geometria();
}
/** El maquilishuat (y el árbol de fuego de abril), con la copa en sombrillas, como los árboles que crecen con viento de mar. */
export function floridoDePlaya() {
  const m = new Modelo(), C = ['#c9b6c4', '#ffffff']; m.tubo([[0, -0.2, 0], [0.1, 0.7, 0], [-0.03, 1.5, 0], [0.02, 2.0, 0]], (t) => 0.2 - 0.09 * t, '#97866f', { n: 8, tramos: 8 });
  for (const [k, [x, y, z, r]] of [[0.95, 2.2, 0.15, 0.72], [-0.95, 2.28, 0.1, 0.74], [0.1, 2.2, 0.8, 0.72], [-0.05, 2.35, -0.75, 0.7], [0.5, 2.6, 0.1, 0.78], [-0.42, 2.68, 0, 0.8]].entries()) { m.tubo([[0, 1.1 + k * 0.12, 0], [x * 0.5, y - 0.4, z * 0.5], [x, y - 0.1, z]], (t) => 0.09 - 0.05 * t, '#97866f', { n: 5, tramos: 4, tapas: false }); m.en({ x, y, z, sy: 0.66 }, () => follaje(m, 0, 0, 0, r, C, k)); }
  return m.geometria();
}
/** Un cocotero joven, a ras del suelo: siete palmas en arco. */
export function cocoChico() {
  const m = new Modelo(); for (let i = 0; i < 7; i++) m.pon(...manta(3, 2, (a, b) => { const t = a / 3, s = b - 1, w = 0.17 * sin(Math.PI * (0.14 + 0.8 * t)); return [s * w, 0.15 + 0.95 * t - 0.62 * t * t - Math.abs(s) * 0.07, 0.95 * t, b === 1 ? '#ffffff' : '#a9bda4']; }), { ry: i * 0.898, rx: (i % 2) * -0.42 }); return m.geometria();
}
void cos; void T; const pieza = (g, c) => { const o = new T.Mesh(g, mate({ color: c })); o.castShadow = o.receiveShadow = true; return o; };
export const PIEZAS = { uvaDePlaya: () => pieza(uva(1), '#6fae58'), maquilishuat: () => pieza(floridoDePlaya(), '#ff93c4'), cocoteroJoven: () => pieza(cocoChico(), '#62ab55') };
