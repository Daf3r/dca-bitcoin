// (661) Los faroles del camino del mundo remendado. Toma el lugar de ../postes.js.
import { OCULTOS } from './monte.js';
import { camino, largos } from './terreno.js';
import { Modelo, obra } from './util.js';

const CUANTOS = 76;
// (773) Asientos medidos sobre las losas de ambas mallas, en milímetros. Por número de farol (desde 1):
// cuánto baja en detalle entero y ligero y cuánto se corre en X y Z. El 41 y el 55 libran también el borde que ocultaba su vidrio.
const ASIENTOS = {
  31: [99, 97], 33: [103, 103], 34: [123, 123],
  39: [137, 183, -42, 42], 40: [132, 198, -14, 14], 41: [104, 104, 270, -56],
  43: [117, 184, -8, 18], 46: [166, 231, 18, -8], 48: [157, 145],
  54: [188, 147], 55: [207, 206, -42, 202], 57: [103, 68],
  58: [311, 322], 60: [267, 297], 61: [378, 375],
  68: [541, 373, -42, 42], 69: [299, 299], 74: [416, 314],
};
/** Metros de camino donde un farol quedaría detrás de algo, desde el monitor o desde el teléfono, en cualquiera de los dos lados: la manga, la rodilla de arena o el puño. */
const TAPA = [...OCULTOS, [126.5, 127.9], [179.1, 184], [185.4, 186.9], [190.4, 193.9], [196, 196.7], [257.6, 258.3], [265.3, 266], [275.8, 276.5], [277.2, 277.9], [282.8, 283.5], [284.1, 284.8], [289.1, 289.8], [291.2, 294.7], [326.2, 326.9]];
/** Y donde se ve de un solo lado (-1, el de adentro; 1, el de afuera): ahí van todos en ese. Lo comprueba tests/la_subida.mjs. */
const DE_UN_LADO = [[22.8, 27.7, 1], [28.4, 29.1, -1], [43.1, 43.8, 1], [48.8, 53.7, 1], [92.3, 99.9, -1], [100.6, 101.3, 1], [108.3, 109, 1], [125.1, 126.5, -1], [127.9, 129.3, 1], [149, 150.4, -1], [151.1, 151.8, 1], [178.4, 179.1, -1], [184, 185.4, 1], [186.9, 196, -1], [196.7, 197.3, 1], [208.6, 209.3, 1], [248.4, 251.3, -1], [251.3, 265.3, 1], [266.7, 275.8, -1], [276.5, 277.2, 1], [280.6, 281.3, -1], [281.3, 282, 1], [283.5, 286.3, -1], [286.3, 287, 1], [287, 308, -1], [315.7, 317.1, 1], [323.4, 330.4, -1]];
/** Sobre el borde del camino, uno a cada lado por turno, a distancia pareja. Los que caerían en una vuelta, un puente, bajo la máscara o detrás de algo se corren al recto más cercano: cada uno es una semana, y se tiene que ver. */
export function sitios() {
  const en = (i) => camino[Math.max(0, Math.min(camino.length - 1, i))];
  const curva = (i) => { const a = en(i - 2), b = en(i + 2); return Math.hypot(b.t.x - a.t.x, b.t.z - a.t.z) / (b.p.distanceTo(a.p) || 1); };
  const cabe = (i) => i > 2 && i < camino.length - 3 && !TAPA.some(([a, b]) => largos[i] > a && largos[i] < b) && [i - 1, i, i + 1].every((k) => !en(k).que || en(k).que === 'rama') && curva(i) < 0.2;
  /** Los metros de camino donde sí cabe uno: se reparten parejos sobre eso. */
  const rectos = []; let R = 0;
  camino.forEach((_, i) => { if (cabe(i)) { R += i ? largos[i] - largos[i - 1] : 0; rectos.push([R, i]); } });
  return Array.from({ length: CUANTOS }, (_, k) => {
    const i = rectos.find(([m]) => m >= ((k + 0.5) / CUANTOS) * R)?.[1] ?? rectos.at(-1)[1], q = camino[i], l = DE_UN_LADO.find(([a, b]) => largos[i] > a && largos[i] < b)?.[2] ?? (k % 2 ? 1 : -1), d = 1.04 * q.a + 0.2;
    const [entero = 0, ligero = 0, dx = 0, dz = 0] = ASIENTOS[k + 1] ?? [];
    return { x: q.p.x + q.w.x * d * l + dx / 1000, y: q.p.y + q.k * d * l + 0.06 - (obra.detalle < 1 ? ligero : entero) / 1000, z: q.p.z + q.w.z * d * l + dz / 1000, s: largos[i] };
  });
}
/** Un farol de costurera: el pie es un carrete con su hilo; el fuste, una aguja; el platito, un botón, y el sombrero, un dedal. */
export function poste() {
  const m = new Modelo(), P = '#a8773f', A = '#b9c4cc';
  // (876) Son setenta y seis: lo que tapa la pieza de al lado no lleva tapas, y de lejos lo redondo no pide más caras.
  const sin = { abierto: true };
  m.cil(0.155, 0.115, 0.08, P, { y: 0.02, n: 11 }).cil(0.085, 0.085, 0.17, '#25a672', { y: 0.13, n: 8, ...sin }).cil(0.105, 0.105, 0.05, '#3cc98d', { y: 0.13, n: 8 }).cil(0.135, 0.12, 0.06, P, { y: 0.24, n: 9 }); // el pie, no más ancho que el de siempre: así asienta en cada losa (ASIENTOS)
  m.cil(0.026, 0.05, 0.56, A, { y: 0.52, n: 6, ...sin }).cil(0.12, 0.17, 0.06, '#e9b95a', { y: 0.79, n: 9 }).cil(0.12, 0.12, 0.27, '#c3ced1', { y: 0.96, n: 8, ...sin });
  m.cil(0.2, 0.21, 0.05, '#e9b95a', { y: 1.1, n: 10 });
  return m.torno([[0.175, 0], [0.165, 0.07], [0.178, 0.08], [0.16, 0.15], [0.135, 0.25], [0.05, 0.27]], ['#5d6d7a', '#a9b7c1'], { y: 1.12, n: 10 }).cil(0.055, 0.055, 0.012, '#a9b7c1', { y: 1.39, n: 6 }).geometria();
}
