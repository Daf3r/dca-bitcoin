// (841) La cría de la montaña: una tortuga recién nacida del tamaño de una casa del pueblo. La misma familia que su mamá —los ojos, las escamas y los rayos del carey—, con otras proporciones: la cabeza
// grande y redonda, el pico corto, el lomo alto con su quilla, y las aletas con el filo crema de las recién nacidas. Aquí van sus medidas; cómo se arma, en cuerpo-de-tortuga.js.
import { BOCAS } from './boca.js';
import { cuerpoDe } from './cuerpo-de-tortuga.js';
import { lomoDe } from './tortugas-de-orilla.js';

const PIEL = ['#5fa3dc', '#83c0ec', '#a9daf6'], PANZA = '#fff1cd', S = 4;
/** Cuántos metros mide de largo y de ancho su lomo: por dónde el agua le hace el ruedo (cria-agua.js). */
export const LOMO = { largo: 0.98 * S, ancho: 0.86 * S };
/** Lo que mide y de qué color es. Las medidas de la cara son las de su mamá; `CAB` la lleva a su tamaño. */
export const CRIA = {
  S, H: 0.66, forma: lomoDe(), CAREY: { junta: '#fff0c8', orilla: '#b8743a', medio: '#dc9b4c', centro: '#f6c877', panza: PANZA }, PIEL, PANZA, HONDO: '#4d86c9', CREMA: '#fff3cf', enves: '#d3ecf8', canto: ['#dc9a4c', '#fff0c8'], quilla: 1, fino: true,
  CAB: { x: 0, y: 2.02, z: 5.85, rx: -0.12, s: 0.35 },
  ANILLOS: [[-0.6, -8.6, 3.0, 2.2, 2.4], [-0.3, -6.6, 4.7, 3.6, 3.6], [0.4, -3.6, 6.7, 5.6, 5.0], [0.8, -0.4, 7.6, 6.5, 5.7], [0.4, 2.5, 7.3, 5.8, 5.5], [-0.3, 4.7, 6.1, 4.1, 4.7], [-0.9, 6.4, 4.6, 2.55, 3.5], [-1.3, 7.6, 3.0, 1.6, 2.2], [-1.45, 8.12, 1.6, 0.9, 1.1], [-1.5, 8.28, 0.004, 0.004, 0.004]],
  OJO: { x: 4.35, y: 1.55, z: 2.62, ry: 0.5, rx: -0.08, r: 2.75, abre: [0.92, 0.84, 0.82], punta: 1, cae: -0.05, cierra: 0.56, canto: 0.1, funde: 1.5, pliegues: 1.4, liso: true, centro: [-0.27, 0], linea: '#22386f' },
  SONRISA: BOCAS.cria, pico: '#fff4d8', rubor: ['#ff9f95', 0.9], nariz: '#7a6f94', pliegue: '#e6c48f',
  /** Las placas de la frente: las recién nacidas ya las traen, grandes y blandas. [z, ángulo, medio largo, medio ancho, si es la del medio] */
  frente: [[0.2, 0, 2.0, 1.95, 1], [-3.6, 0, 1.7, 1.8, 0], [-1.6, 0.46, 1.7, 1.4, 0], [-1.6, -0.46, 1.7, 1.4, 0], [3.1, 0.2, 1.15, 0.95, 0], [3.1, -0.2, 1.15, 0.95, 0]], escudos: ['#6cace4', '#7fbcec', '#5a94d2'],
  cuello: [[0, 0.02, 1.6], [0, 0.28, 3.0], [0, 1.1, 4.0], [0, 1.85, 5.1]], gordo: [1.62, 1.42], nuca: [3.2, 5.0], tira: ['#fff0c4', '#ecd296', '#3f74b8'],
  /** `hombro`, dónde nacen; `L`, lo largo; `W`, medio ancho; `atras`, cuánto se curvan; `de`, su número para quien las mueve (3, 5: las de adelante; 7, 9: las de atrás). */
  ALETAS: { frente: { hombro: [1.7, -0.24, 1.75], L: 5.9, W: 1.02, atras: 2.3, de: 3 }, timon: { hombro: [1.5, -0.42, -2.7], L: 2.6, W: 0.82, atras: 1.5, de: 7 } },
};
const F = cuerpoDe(CRIA);
/** De cada ojo, su centro, el eje de su párpado y hacia dónde mira, para quien los cierra; su boca, para quien la pinta y la abre; y sus aletas. */
export const { OJOS, BOCA, ALETAS, arma: cria } = F;
