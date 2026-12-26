// (667) Lo que comparten las paradas propias del mundo remendado. Cada una trae su `gesto(w, c, de)`: dónde está «Tú», hacia dónde mira y su postura a los `w` segundos de haber llegado desde el
// punto `de` del sendero. Quien lo mueve de verdad, y lo devuelve a su metro cuando toca, es detenido.js; aquí solo se dice por dónde anda y sobre qué pisa.
import { arranca, mezcla, paso, tope } from '../util.js';

const { abs, atan2, hypot, min, PI } = Math;
export const HIERRO = ['#33463f', '#5b7168'], ACERO = '#e8eef2', MADO = '#6e4026', MADC = '#d39a5b', FIERRO = '#2b3f4c';
/** Un camino a pie: tramos [desde, hasta, [x, z], [x, z]], en segundos y metros. Entre uno y otro se está quieto. */
export function anda(w, tramos) {
  let p = tramos[0][2], ry = null, va = 0, zanco = 0, antes = 0;
  for (const [a, b, de, al] of tramos) {
    if (w < a) break;
    const l = hypot(al[0] - de[0], al[1] - de[1]), u = tope((w - a) / (b - a)), e = arranca(u, 0.2, 0.22), q = min(0.4, 0.42 / (b - a));
    p = [mezcla(de[0], al[0], e), mezcla(de[1], al[1], e)]; va = u < 1 ? paso(0, q, u) * (1 - paso(1 - q, 1, u)) : 0; ry = atan2(al[0] - de[0], al[1] - de[1]); zanco = antes + e * l; antes += l;
  }
  return { x: p[0], z: p[1], ry, anda: va, zanco: zanco / 1.815 };
}
/** De un ángulo a otro, por el lado corto. */
export const gira = (a, b, k) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return a + d * k; };
/** A qué altura pisa «Tú»: en el sendero, sus losas; fuera, la hierba. */
export const suela = (c, x, z) => mezcla(c.piso(x) + 0.08, c.y(x, z), paso(0.75, 1.6, abs(z - c.senda(x))));
