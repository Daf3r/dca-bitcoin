// (904) La maqueta de las islas es un barco en su frasco: lo que tiene que caber al llegar cuenta también el vidrio y el corcho. Lo demás, como en el valle.
import { SUYA as COMUN } from '../maqueta-suya.js';
import { CENTRO, HONDO } from './maqueta-corte.js';

/** [x, medio alto, medio fondo, qué tan cuadrado]: el asiento, la panza, el hombro, el cuello y el corcho (botella.js). */
const AROS = [[-122, 48, 109, 0.56], [-50, 56, 119, 0.56], [94, 56, 119, 0.56], [118, 46, 95, 0.7], [171, 20, 20, 1]], lomo = (c, k) => Math.sign(c) * Math.abs(c) ** k;
const caben = () => AROS.flatMap(([x, y, z, k]) => Array.from({ length: 12 }, (_, i) => [x, HONDO + 49.6 + y * lomo(Math.cos(i * Math.PI / 6), k), CENTRO[1] + z * lomo(Math.sin(i * Math.PI / 6), k)]));
export const SUYA = { ...COMUN, get cabe() { return caben(); } }; // al pedirlo: los dos archivos se necesitan uno al otro
