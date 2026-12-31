// (834) La piel del letrero de la tele y del prado en la tortuga: postes de tronco lavado por el mar, amarrados con soga y calzados con piedra de coral; un alero de palma con
// su concha, y tablas pintadas de mar. Qué es cada cosa, en ../piel-letrero.js.
import * as T from 'three';
import { capaDePalma, caracol, MAR, tronco, valva } from './piezas-mar.js';
import { hecho } from './util.js';

const { PI, sin } = Math, FIERRO = '#2f4a52', TABLA = ['#1f646e', '#1b5963'], CANTO = '#174c55';

export const TONO = { pata: MAR.tronco, fierro: FIERRO, oro: MAR.miel, farol: FIERRO, pasto: ['#8fae5e', '#a9b86a', '#7d9c52'], flor: '#d98fd0', cifra: '#fff3dc', palabra: '#e6f1e4' };
export const LACRE = { borde: '#25a79c', sello: '#c94f45', sello2: '#f0705a', cinta: '#fff0cc' };
export const HONDO = { fija: 0.15, gira: 0.13 };

/** Unas vueltas de soga alrededor de un palo parado en (x, y). */
const vueltas = (m, x, y, n = 4, r = 0.31) => { for (let i = 0; i < n; i++) m.pon(new T.TorusGeometry(r, 0.055, 5, 14).rotateX(PI / 2), i % 2 ? MAR.soga2 : MAR.soga, { x, y: y + i * 0.1, rx: 0.05 * sin(i * 2) }); };

/** El brazo de la carta: un tronco delgado, amarrado al poste. */
export const brazo = hecho('palo', function brazo(m, x0, x1, y) {
  tronco(m, [[x1, y - 0.03, 0.115], [(x0 + x1) / 2, y + 0.03, 0.115], [x0, y, 0.115]], 0.14, { sem: 4, n: 8, nudos: 0 });
  for (const x of [x0 + 0.12, x1 - 0.12]) for (const d of [0, 0.09]) m.pon(new T.TorusGeometry(0.14, 0.04, 5, 12).rotateY(PI / 2), d ? MAR.soga2 : MAR.soga, { x: x + d, y, z: 0.115 });
});
export const poste = hecho('palo', function poste(m, x) {
  const s = x > 0 ? 1 : -1;
  tronco(m, [[x, -0.25, 0], [x + 0.03 * s, 1.5, 0], [x - 0.02 * s, 3, 0], [x, 4.24, 0]], 0.3, { sem: 3 + s, n: 10, nudos: 2 });
  vueltas(m, x, 2.18);
  vueltas(m, x, 3.98, 2, 0.28);
  for (const [a, z, r] of [[-0.36, 0.2, 0.3], [0.3, 0.3, 0.24], [0.42, -0.14, 0.26], [-0.2, -0.36, 0.24]]) m.pon(new T.IcosahedronGeometry(r, 1), a > 0 ? '#e3cdb0' : '#dcb7a2', { x: x + a, y: 0.04, z, sy: 0.72, ry: a * 7 });
});
/** (697) La punta de un poste solo; con `solo`, la rodaja donde asienta su farolito. */
export function cabeza(m, solo) {
  if (solo) m.cil(0.4, 0.36, 0.16, [MAR.tronco3, MAR.tronco], { x: 0.001, y: 4.27, n: 14 });
  else m.esfera(0.29, MAR.tronco3, { x: 0.001, y: 4.22, sy: 0.4, n: 12 });
  return solo ? 4.36 : 4.3;
}
/** El alero: dos capas de palma a cada lado, que no llegan a tapar las tablas, la vara de arriba con sus amarres y una concha al centro. */
export function remate(m, P) {
  const W = P + 0.62, n = 58;
  m.bloque(2 * P + 0.8, 0.14, 0.3, MAR.tronco2, { y: 4.2, r: 0.04 });
  for (const s of [1, -1]) for (let k = 0; k < 2; k++) {
    const en = (z, y) => (u) => [(u * 2 - 1) * W, y - 0.05 * sin(u * PI), s * z];
    capaDePalma(m, en(k ? 0.05 : 0.24, k ? 4.62 : 4.46), en(k ? 0.32 : 0.5, k ? 4.4 : 4.27), { n, fleco: 0.13, sem: 7 + k + (s > 0 ? 20 : 0), voltea: s < 0 });
  }
  m.tubo([[-W - 0.12, 4.68, 0], [0, 4.62, 0], [W + 0.12, 4.68, 0]], 0.1, MAR.palma2, { n: 8, tramos: 10 });
  for (let i = 0; i < 11; i++) m.cil(0.13, 0.13, 0.12, MAR.soga, { x: -W + 0.5 + (i * (2 * W - 1)) / 10, y: 4.65 - 0.03 * sin((i / 10) * PI), rz: PI / 2, n: 8 });
  m.en({ y: 4.3, z: 0.52, rx: -0.12 }, () => valva(m, { alto: 0.72, rayos: 9, n: 3, filas: 6, C: [MAR.coral, MAR.cal, MAR.cal, MAR.rosa] }));
  // De la punta cuelga un caracol.
  m.en({ x: W - 0.1, y: 4.02, z: 0.42, rz: PI, s: 0.24 }, () => caracol(m, { R: 0.7, H: 1.4, n: 6, porVuelta: 10 }));
}
/** Tres tablas a lo largo, con los bordes gastados. */
const tablas = (m, x, y, w, h, z) => { for (let i = 0; i < 3; i++) m.bloque(w - (i === 1 ? 0 : 0.08), h / 3 - 0.015, z, TABLA[i % 2], { x, y: y + h / 2 - (h / 3) * (i + 0.5), r: 0.06 }); };
/** Los clavos de cobre de una orilla. */
const clavos = (m, x, y, h, zs) => { for (const q of [-0.32, 0.32]) for (const z of zs) m.esfera(0.055, MAR.miel, { x, y: y + q * h, z, sz: 0.5, n: 7, m: 4 }); };
export function fija(m, [x, w, y, h]) {
  tablas(m, x, y, w, h, 0.26);
  for (const s of [-1, 1]) { m.bloque(0.16, h + 0.02, 0.3, CANTO, { x: x + s * (w / 2 - 0.16), y, r: 0.05 }); clavos(m, x + s * (w / 2 - 0.16), y, h, [0.155]); }
}
export function gira(m, w, h) {
  tablas(m, 0, 0, w, h, 0.22);
  for (const s of [-1, 1]) { m.bloque(0.18, h + 0.02, 0.27, CANTO, { x: s * (w / 2 - 0.26), r: 0.05 }); clavos(m, s * (w / 2 - 0.26), 0, h, [-0.14, 0.14]); }
}
