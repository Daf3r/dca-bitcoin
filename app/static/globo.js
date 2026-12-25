// (562) Un paseo en globo: qué mañanas sale. Tres o cuatro por semana, según la fecha: ese día lo ven todos y no se guarda nada. Se infla en el
// prado a las 6:24, a las 6:30 sale a dar vueltas y a las 9:30 se recoge. Lo que se ve lo hace el valle (valle3d/fuente/globo.js).
import { semanaDelCirco } from './en-el-pueblo.js';

/** De 0 a 1, siempre el mismo para ese día. @param {string} f */
function suerte(f) {
  let n = 562;
  for (const c of f) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  n ^= n >>> 15;
  return ((Math.imul(n, 2246822519) >>> 0) % 1000) / 1000;
}
const HORAS = [6.4, 7, 8, 9, 9.6];
/** @type {Map<string, boolean>} */
const vistos = new Map();
/**
 * Si esa mañana hay globo. No sale con lluvia ni viento, en la semana del circo (la carpa ocupa el prado), los días de silencio de Semana
 * Santa, ni los días en que ya anda otro globo por el pueblo: el de la historia o los del vendedor.
 * @param {string} f AAAA-MM-DD
 */
export function hayGlobo(f) {
  const C = window.libroCielo;
  if (suerte(f) >= 0.5 || semanaDelCirco(f) || ['jueves', 'viernes'].includes(C.fiestaDelAnio(f)) || C.historiaDelDia(f)?.id === 'globo') return false;
  return HORAS.every((h) => { const a = C.tiempo(f, h); return ['despejado', 'nubes'].includes(a.estado) && a.viento !== 'fuerte' && C.turno(f, h) !== 'vi-globos'; });
}
/** A qué segundos del día se infla, sale, vuelve y se guarda; nulo si hoy no hay. @param {string} f */
export function globoDelDia(f) {
  if (!vistos.has(f)) { if (vistos.size > 40) vistos.clear(); vistos.set(f, hayGlobo(f)); }
  return vistos.get(f) ? { infla: 23040, sale: 23400, vuelve: 34200, guarda: 34560 } : null;
}
