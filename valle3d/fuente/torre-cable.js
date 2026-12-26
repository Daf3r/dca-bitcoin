// (659) Una torre del teleférico, aparte de su viaje (teleferico.js), que no cambia: cada mapa la levanta de lo suyo. Aquí, de fierro.
import * as T from 'three';
import { mezcla } from './util.js';

export const FIERRO = '#2b3f4c';
/** A cuánto del medio va cada cable. */
export const LADO = 1.62;
/** (561) En las torres los cables van más abiertos que en las poleas: con lo ancho de las estaciones, la cabina rozaba las patas. */
export const ABIERTO = 1.42;
/** Una torre: dos patas que se juntan, travesaños y la cruz con sus poleas. */
export function torre(m, y) {
  const C = '#c9553a';
  for (const s of [-1, 1]) for (const z of [-0.62, 0.62]) {
    const b = new T.Vector3(s * 0.86, -0.7, z * 1.5), a = new T.Vector3(s * 0.2, y + 0.5, z * 0.36);
    m.tubo([b.toArray(), a.toArray()], 0.12, C, { n: 7, tramos: 2 });
  }
  for (let i = 1; i < 6; i++) {
    const t = i / 6.4, w = mezcla(0.86, 0.2, t) * 2, d = mezcla(0.93, 0.22, t) * 2, h = mezcla(-0.7, y + 0.5, t);
    for (const s of [-1, 1]) m.bloque(w + 0.1, 0.1, 0.1, C, { y: h, z: (d / 2) * s, r: 0.02 }).bloque(0.1, 0.1, d + 0.1, C, { x: (w / 2) * s, y: h, r: 0.02 });
    if (i < 6) for (const s of [-1, 1]) m.tubo([[-w / 2, h, (d / 2) * s], [w * 0.4, h + (y + 1.2) / 6.4, (d / 2) * 0.84 * s]], 0.05, '#a8432e', { n: 6, tramos: 2 });
  }
  m.bloque(LADO * 2 * ABIERTO + 0.9, 0.3, 0.4, C, { y: y + 0.62, r: 0.06 }).cil(0.2, 0.02, 0.5, '#f0b94e', { y: y + 1.0, n: 12 });
  for (const s of [-1, 1]) {
    m.bloque(0.12, 0.5, 0.12, FIERRO, { x: s * (LADO * ABIERTO + 0.24), y: y + 0.32, r: 0.03 });
    for (const z of [-0.3, 0.3]) m.cil(0.17, 0.17, 0.12, FIERRO, { x: s * (LADO * ABIERTO + 0.12), y: y - 0.02, z, rz: Math.PI / 2, n: 16 });
    m.bloque(0.08, 0.1, 0.8, '#4b6472', { x: s * (LADO * ABIERTO + 0.2), y: y + 0.06, r: 0.02 });
  }
  m.bloque(2.5, 1.2, 2.6, '#aab3ae', { y: -0.72, r: 0.14 });
}
