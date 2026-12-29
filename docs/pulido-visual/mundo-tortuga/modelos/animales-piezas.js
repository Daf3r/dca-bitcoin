// Los animales de la costa, sueltos y quietos en un buen momento, para la hoja de piezas. Cada nombre es el del animal nuevo.
import * as T from 'three';
import { animal } from './animales.js';
const de = (k, alto, t, extra) => () => { const a = animal(k, { alto }); a.anima(t, extra); a.obj.updateMatrixWorld(true); const g = new T.Group(); g.add(a.obj); return g; };
/** [nombre, a quién reemplaza, alto, instante, pose] */
export const QUIENES = [
  ['iguanaVerde', 'garrobo', 2.6, 3.1], ['ermitano', 'cusuco', 2.9, 6], ['cangrejoRojo', 'rana', 1.75, 1.5], ['pelicano', 'gallo', 2.15, 5.2], ['ibisBlanco', 'gallina', 2, 5.6, { pica: 0 }], ['gaviotaReidora', 'zanate', 1.45, 5.6, { pica: 0 }],
  ['charrancitos', 'bandada', 2.3, 1.2], ['espatulaRosada', 'venada', 4.1, 5], ['pichonDeEspatula', 'cria', 2.55, 5], ['nutria', 'conejo', 2.1, 1.8], ['mapache', 'ardilla', 1.75, 1.7], ['garzaNocturna', 'buho', 1.75, 2.4], ['torogoz', 'torogoz', 2.6, 1],
];
export const PIEZAS = Object.fromEntries(QUIENES.map(([n, k, h, t, x]) => [n, de(k, h, t, x)]));
/** En movimiento: lo que hace cada uno en su recorrido. */
Object.assign(PIEZAS, { ibisPica: de('gallina', 2, 1.0, { pica: 1 }), pelicanoCanta: de('gallo', 2.15, 1, { canta: 1 }), gaviotaVuela: de('zanate', 1.45, 0.35, { vuela: 1, bate: 1 }), garzaVuela: de('buho', 1.75, 0.6, { vuela: 1, bate: 0.3 }), espatulaBarre: de('venada', 4.1, 0.6, { pasta: 1 }), nutriaCorre: de('conejo', 2.1, 1, { salto: 0.4 }), mapacheCorre: de('ardilla', 1.75, 1, { corre: 1, salto: 0.4 }), cangrejoBrinca: de('rana', 1.75, 1, { salto: 0.5, calla: 1 }) });
