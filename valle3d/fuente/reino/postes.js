// (651) Los faroles del camino del reino. Toma el lugar de ../postes.js.
import { OCULTOS } from './monte.js';
import { camino, largos } from './terreno.js';
import { Modelo, obra } from './util.js';

const CUANTOS = 76;
// (773) Asientos medidos sobre las losas de ambas mallas, en milímetros. Por número de farol (desde 1):
// cuánto baja en detalle entero y ligero y, si pisa justo un borde, cuánto se corre en X y Z. No cambia su semana.
const ASIENTOS = {
  63: [116, 108], 64: [123, 171],
};
/** Metros de camino donde un farol quedaría detrás de algo, desde el monitor o desde el teléfono: las puertas, un torreón o las almenas de más abajo. */
const TAPA = [...OCULTOS, [81.5, 88.8], [111, 112.6], [121, 134.6], [141, 153.5], [172.4, 186.5], [272.4, 278.4], [282, 288], [290.6, 293.4], [325, 330]];
/** Y donde el antepecho tapa un lado: ahí van todos del otro (-1, el de adentro; 1, el de afuera). Lo comprueba tests/la_subida.mjs. */
const DE_UN_LADO = [[90, 153.5, -1], [153.5, 160, 1], [160, 165, -1], [165, 168.5, 1], [168.5, 171, -1], [253, 294, -1], [313, 317, 1], [330, 342, 1], [366, 1e3, -1]];
/** Sobre el borde del camino, uno a cada lado por turno, a distancia pareja. Los que caerían en una vuelta, un puente, un túnel o detrás de una puerta se corren al recto más cercano: cada uno es una semana, y se tiene que ver. */
export function sitios() {
  const en = (i) => camino[Math.max(0, Math.min(camino.length - 1, i))];
  const curva = (i) => { const a = en(i - 2), b = en(i + 2); return Math.hypot(b.t.x - a.t.x, b.t.z - a.t.z) / (b.p.distanceTo(a.p) || 1); };
  const cabe = (i) => i > 2 && !TAPA.some(([a, b]) => largos[i] > a && largos[i] < b) && i < camino.length - 3 && [i - 1, i, i + 1].every((k) => !en(k).que || en(k).que === 'rama') && curva(i) < 0.2;
  /** Los metros de camino donde sí cabe uno: se reparten parejos sobre eso. */
  const rectos = []; let R = 0;
  camino.forEach((_, i) => { if (cabe(i)) { R += i ? largos[i] - largos[i - 1] : 0; rectos.push([R, i]); } });
  return Array.from({ length: CUANTOS }, (_, k) => {
    const i = rectos.find(([m]) => m >= ((k + 0.5) / CUANTOS) * R)?.[1] ?? rectos.at(-1)[1], q = camino[i], l = DE_UN_LADO.find(([a, b]) => largos[i] > a && largos[i] < b)?.[2] ?? (k % 2 ? 1 : -1), d = 1.04 * q.a + 0.2;
    const [entero = 0, ligero = 0, dx = 0, dz = 0] = ASIENTOS[k + 1] ?? [];
    return { x: q.p.x + q.w.x * d * l + dx / 1000, y: q.p.y + q.k * d * l + 0.06 - (obra.detalle < 1 ? ligero : entero) / 1000, z: q.p.z + q.w.z * d * l + dz / 1000, s: largos[i] };
  });
}
/** Un farolito de verdad: su pie, el poste, el platito, el vidrio apagado y su techito. Apagado también se ve que es un farol. */
export const poste = () => new Modelo().cil(0.15, 0.12, 0.16, '#33424e', { y: 0.06, n: 7 }).cil(0.055, 0.07, 0.72, '#3c4d5a', { y: 0.44, n: 6 }).cil(0.08, 0.17, 0.09, '#33424e', { y: 0.79, n: 7 }).cil(0.12, 0.12, 0.27, '#c3ced1', { y: 0.96, n: 7 }).cil(0.24, 0.04, 0.17, '#33424e', { y: 1.17, n: 7 }).geometria();
