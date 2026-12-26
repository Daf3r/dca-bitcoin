// (664) La obra de la orilla en el mundo remendado: el letrero bajo un techito de tela verde, cosido y con un botón en cada poste, y el sendero con su costura de luz en medio. Toma el lugar de
// ../ribera.js.
import * as T from 'three';
import { entera, ORO, VERDE } from './hilo-suelto.js';

export { adornaArco, pebetero } from '../ribera.js';
const POSTE = '#6e4026';
export function postes(m, an) {
  for (const a of [-1.75, 1.75]) { m.cil(0.15, 0.13, 4.1, POSTE, { x: a, y: 1.55, z: -0.2, n: 9 }).cil(0.18, 0.05, 0.16, POSTE, { x: a, y: 3.66, z: -0.2, n: 9 }).cil(0.19, 0.19, 0.07, ORO, { x: a, y: 3.44, z: 0.0, rx: Math.PI / 2, n: 14 }); for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.cil(0.024, 0.024, 0.02, '#4a3416', { x: a + p * 0.055, y: 3.44 + q * 0.055, z: 0.04, rx: Math.PI / 2, n: 5 }); }
  for (const k of [-1, 1]) m.bloque(an + 0.5, 0.12, 0.62, k > 0 ? '#2f9468' : '#1d6b4a', { y: 3.86, z: k * 0.24 - 0.1, rx: k * 0.62, r: 0.04 });
  for (let i = 0; i < 9; i++) m.cil(0.03, 0.03, 0.26, '#f4e6c4', { x: -1.9 + i * 0.475, y: 3.79, z: 0.42, rz: 0.4, rx: 0.62, n: 5 });
  for (const [a, b, r] of [[-1.95, 0.1, 0.26], [-1.5, 0.2, 0.2], [1.95, 0.12, 0.24], [1.55, -0.3, 0.22]]) m.pon(new T.IcosahedronGeometry(r, 0), '#8f86ad', { x: a, y: 0.06, z: b, sy: 0.75, ry: a * 5 });
}
export const SENDA = { piso: '#6b7f78', canto: '#e6d9b6', losas: null, raya: (v, g) => v.pon(g, entera(g, VERDE)) };
