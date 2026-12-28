// (767) Lo que llevan a sus juegos del prado, pieza por pieza: la pelota, la bandeja, el carrete del barrilete. En medidas de oso.
import * as T from 'three';
import { arma } from './enseres.js';
import { EN_MANO_ANO } from './enseres-ano.js';
import { Modelo } from './util.js';

/** Una pieza, en la capa de lo que se mueve. */
export const pieza = (hazla) => { const m = new Modelo(); hazla(m); const o = arma(m); o.traverse((x) => x.layers.set(1)); return o; };
/** La pelota: de trapo, de seis gajos cosidos. */
export function bola(m) {
  const TONOS = ['#e0483e', '#fff1dc', '#2f9aa6', '#f4b53f', '#e0483e', '#fff1dc'];
  TONOS.forEach((c, i) => { m.pon(new T.SphereGeometry(10, 8, 18, (i * Math.PI) / 3, Math.PI / 3), c); });
  for (const y of [-1, 1]) m.pon(new T.SphereGeometry(2.6, 10, 8), '#2f6fb0', { y: 9 * y, sy: 0.6 });
}
/** La bandeja, con dos tacitas. */
export function charola(m) {
  m.cil(23, 21, 2.4, '#c98a4b').cil(20.5, 20.5, 0.6, '#e5b676', { y: 1.3 });
  for (const [x, z, c] of [[-8, 3, '#e0483e'], [8, -2, '#2f9aa6']]) m.cil(5, 3.8, 7.5, c, { x, y: 5, z }).cil(4.2, 4.2, 0.4, '#6b3f22', { x, y: 8.6, z });
}
export const carrete = () => EN_MANO_ANO.carrete();
