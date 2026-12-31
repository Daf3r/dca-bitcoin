// (830) Los faroles del camino de la montaña tortuga. Toma el lugar de ../postes.js.
import { OCULTOS } from './monte.js';
import { camino, largos } from './terreno.js';
import { Modelo } from './util.js';

const CUANTOS = 62;
/** Metros de camino donde un farol quedaría detrás de algo, en cualquiera de los dos lados, y donde se ve de uno solo (-1, el de adentro; 1, el de afuera). Lo comprueba tests/la_subida.mjs. */
const TAPA = [...OCULTOS, [55.8, 62], [233.6, 236.6], [283.4, 286.2]], DE_UN_LADO = [];
/** Sobre el borde del camino, uno a cada lado por turno, a distancia pareja. Los que caerían en una vuelta o detrás de algo se corren al recto más cercano: cada uno es una semana, y se tiene que ver. */
export function sitios() {
  const en = (i) => camino[Math.max(0, Math.min(camino.length - 1, i))];
  const curva = (i) => { const a = en(i - 2), b = en(i + 2); return Math.hypot(b.t.x - a.t.x, b.t.z - a.t.z) / (b.p.distanceTo(a.p) || 1); };
  const cabe = (i) => i > 2 && i < camino.length - 3 && !TAPA.some(([a, b]) => largos[i] > a && largos[i] < b) && curva(i) < 0.24;
  /** Los metros de camino donde sí cabe uno: se reparten parejos sobre eso. */
  const rectos = []; let R = 0;
  camino.forEach((_, i) => { if (cabe(i)) { R += i ? largos[i] - largos[i - 1] : 0; rectos.push([R, i]); } });
  return Array.from({ length: CUANTOS }, (_, k) => {
    const i = rectos.find(([m]) => m >= ((k + 0.5) / CUANTOS) * R)?.[1] ?? rectos.at(-1)[1], q = camino[i], l = DE_UN_LADO.find(([a, b]) => largos[i] > a && largos[i] < b)?.[2] ?? (k % 2 ? 1 : -1), d = 1.04 * q.a + 0.2;
    return { x: q.p.x + q.w.x * d * l, y: q.p.y + q.k * d * l + 0.06, z: q.p.z + q.w.z * d * l, s: largos[i] };
  });
}
/** Un farolito de muelle: su pie, el poste, el platito, el vidrio apagado y su techito. Apagado también se ve que es un farol. */
export const poste = () => new Modelo().cil(0.15, 0.12, 0.16, '#33424e', { y: 0.06, n: 7 }).cil(0.055, 0.07, 0.72, '#3c4d5a', { y: 0.44, n: 6 }).cil(0.08, 0.17, 0.09, '#33424e', { y: 0.79, n: 7 }).cil(0.12, 0.12, 0.27, '#c3ced1', { y: 0.96, n: 7 }).cil(0.24, 0.04, 0.17, '#33424e', { y: 1.17, n: 7 }).geometria();
