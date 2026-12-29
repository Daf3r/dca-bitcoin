// (834) La obra de la orilla en la tortuga: el letrero, de tablas del mar con techito de palma y una concha, y el sendero, con las placas de un caparazón. Toma el lugar de ../ribera.js.
import * as T from 'three';
import { PLAYA } from './orilla-lugares.js';
import { MAR, palmaDosAguas, valva } from './piezas-mar.js';

export const adornaArco = (...a) => PLAYA.arco?.(...a), pebetero = (...a) => PLAYA.pebetero?.(...a);
export function postes(m, an) {
  for (const a of [-1.75, 1.75]) m.cil(0.15, 0.13, 4.1, '#8a6c50', { x: a, y: 1.55, z: -0.2, n: 9 }).cil(0.18, 0.05, 0.16, '#8a6c50', { x: a, y: 3.66, z: -0.2, n: 9 });
  // El alero va por encima de la tabla: la cámara mira de arriba, y el nombre del lugar es lo primero que se lee.
  m.en({ y: 3.9, z: -0.1 }, () => palmaDosAguas(m, an + 0.3, 0.76, 0.52, { a: 0.1, capas: 2, sem: 3, fleco: 0.13, comba: 0.06 }));
  m.en({ y: 4.12, z: 0.32, rx: -0.2 }, () => valva(m, { alto: 0.72, rayos: 7, n: 3, filas: 5, C: [MAR.coral, MAR.cal, MAR.cal, MAR.rosa] }));
  for (const [a, b, r] of [[-1.95, 0.1, 0.26], [-1.5, 0.2, 0.2], [1.95, 0.12, 0.24], [1.55, -0.3, 0.22]]) m.pon(new T.IcosahedronGeometry(r, 0), '#e3cdb0', { x: a, y: 0.06, z: b, sy: 0.75, ry: a * 5 });
}
export const SENDA = {
  piso: '#f0dcb4', canto: '#e3c493', losas: (...a) => PLAYA.losas?.(...a),
  cama: [[-1.2, -0.7], [-1.16, 0.06], [-1.02, 0.17], [-0.74, 0.13], [-0.7, 0.05], [0, 0.05], [0.7, 0.05], [0.74, 0.13], [1.02, 0.17], [1.16, 0.06], [1.2, -0.7]],
};
