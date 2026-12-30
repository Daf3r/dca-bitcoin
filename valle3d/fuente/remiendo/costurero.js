// (663) Lo del costurero, en grande: el botón de cuatro ojos y el carrete con su hilo. Lo usan la playa, la milpa, la laguna y la cueva.
import * as T from 'three';

const PI = Math.PI, OJOS = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
/** Los colores de los botones: uno de cada mundo. */
export const BOTONES = ['#c4574a', '#3d62b4', '#e9a24a', '#2a8a60', '#7a55b0', '#efe2c6'];
/** Un botón acostado de radio `r`. `o`: dónde va y cómo se inclina. */
export const boton = (m, r, c, o = {}) => m.en(o, () => {
  m.cil(r, r, r * 0.26, c, { y: r * 0.13, n: 14 }).pon(new T.TorusGeometry(r * 0.86, r * 0.13, 4, 14), c, { y: r * 0.27, rx: PI / 2 });
  for (const [a, b] of OJOS) m.cil(r * 0.13, r * 0.13, 0.03, '#2b2320', { x: a * r * 0.27, y: r * 0.28, z: b * r * 0.27, n: 5 });
});
/** Un carrete parado, de 1.6 de alto, con el hilo del color `c`. */
export const carrete = (m, c, o = {}) => m.en(o, () => {
  for (const y of [0.1, 1.5]) m.cil(0.72, 0.72, 0.2, ['#b58650', '#e4c08a'], { y, n: 18 });
  m.cil(0.46, 0.46, 1.2, c, { y: 0.8, n: 16 });
  for (let j = 0; j < 6; j++) m.pon(new T.TorusGeometry(0.47, 0.075, 4, 16), c, { y: 0.31 + j * 0.196, rx: PI / 2, sinSombra: true });
  m.cil(0.16, 0.16, 0.06, '#5b3b28', { y: 1.62, n: 8 });
});
