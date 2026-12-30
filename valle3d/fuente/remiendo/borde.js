// (661) El borde del mundo: donde el mar se acaba sube un banco de nubes, blanco arriba y del color del aire abajo.
import { algodon } from './algodon.js';
import { mezcla } from './util.js';

// ── El borde del mundo (se cose en camino.js): donde el mar se acaba sube un banco de nubes, blanco arriba y del color del aire abajo. Se mueve despacio y es una sola llamada ──
/** La misma curva con la que se corta el agua (remiendo.mjs, 'agua.js'). */
const BORDE = 215, orilla3 = (a) => { let r = BORDE; const p = () => [Math.sin(a) * r * 1.5, 60 - Math.cos(a) * r]; for (let k = 0; k < 3; k++) { const [x] = p(); r = BORDE + 5 * Math.sin(x * 0.041 + 1) + 2.4 * Math.sin(x * 0.13 + 2) + 1.2 * Math.sin(x * 0.31); } return p(); };
export function bancoDelBorde() {
  const n = 90, P = [], V = [];
  let s = 0, de = null;
  for (let i = 0; i <= n; i++) {
    const [x, z] = orilla3(mezcla(-1.5, 1.5, i / n));
    if (de) s += Math.hypot(x - de[0], z - de[1]);
    de = [x, z];
    for (const y of [-26, 14]) { P.push(x, y, z - (y < 0 ? 7 : 2)); V.push(s, y); }
  }
  const o = algodon({ P, V, copo: 13, alza: 7, base: 12, pie: [-26, -10], vaho: [0, 7], bruma: 0, viento: 0.22, s: 2 });
  o.renderOrder = -1;
  return o;
}
