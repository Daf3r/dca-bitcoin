// (654) Las cosas de las fiestas de todo el año que en el reino son de otra hechura: el brasero, el toldo de las pupusas, la Cruz de Mayo y el arco de flores. Toma el lugar de
// ../enseres-ano.js, que sigue debajo con todo lo demás.
import * as T from 'three';
import { brasero as deLadrillo, comal as deRayas } from '../enseres-ano.js';
import { arma, enCapa, R, telaDe, toldo } from './enseres.js';
import { mezcla, Modelo, semilla } from './util.js';

export * from '../enseres-ano.js';

const { PI, sin, cos, floor } = Math, FLORES = ['#e76aa8', '#ffd35a', '#fff3dc', '#e0574a', '#8a5fd0', '#f39a1e'];

/** El brasero de hierro en su rueda de piedra. La leña, el fuego y la cafetera quedan a la altura de siempre. */
export const brasero = () => deLadrillo((m, v) => {
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI; m.bloque(0.68, 0.36, 0.42, i % 2 ? R.piedra : R.piedraO, { x: cos(a) * 1.05, y: 0.18, z: sin(a) * 1.05, ry: PI / 2 - a, r: 0.09 }); }
  for (let i = 0; i < 3; i++) { const a = (i / 3) * 2 * PI + 0.4; m.tubo([[cos(a) * 0.74, 0, sin(a) * 0.74], [cos(a) * 0.42, 0.36, sin(a) * 0.42], [cos(a) * 0.66, 0.66, sin(a) * 0.66]], 0.055, R.hierro, { n: 6, tramos: 10 }); }
  m.torno([[0, 0.34], [0.42, 0.37], [0.7, 0.66], [0.66, 0.67], [0.38, 0.43], [0, 0.42]], R.hierro, { n: 22 }).pon(new T.TorusGeometry(0.68, 0.045, 6, 26).rotateX(PI / 2), R.oro, { y: 0.67 });
  for (let i = 0; i < 6; i++) m.cil(0.09, 0.1, 1.05, i % 2 ? '#6b4022' : '#7d4d2a', { x: sin(i * 1.047) * 0.24, y: 0.66, z: cos(i * 1.047) * 0.24, rz: 0.9, ry: i * 1.047 + 1.57, n: 8 });
  for (let i = 0; i < 12; i++) v.pon(new T.DodecahedronGeometry(0.12 + (i % 3) * 0.03, 0), i % 2 ? '#ff7a2c' : '#ffc04a', { x: sin(i * 2.4) * 0.13 * i ** 0.6, y: 0.56, z: cos(i * 2.4) * 0.13 * i ** 0.6 });
});
/** El puesto de pupusas, bajo el toldo de feria. (725) Más ancho por la izquierda: en el teléfono, que mira de lado, el poste de esa esquina le cruzaba la cara a la panadera. */
export const comal = () => deRayas((m) => m.en({ x: -0.23 }, () => toldo(m, { alto: 4.75, cumbre: 5.6, ancho: 2.28 })));

/** El arco de flores sobre dos pedestales de piedra. El hueco es el de siempre: caben los dos sin taparlo. */
export function arco() {
  const m = new Modelo(), az = semilla(12), W = 2.35, Y = 2.4;
  for (const l of [-1, 1]) m.bloque(0.62, 0.9, 0.62, R.piedra, { x: l * W, y: 0.45, r: 0.06 }).bloque(0.76, 0.14, 0.76, R.piedraO, { x: l * W, y: 0.95, r: 0.04 }).cil(0.08, 0.08, Y - 0.9, R.robleC, { x: l * W, y: (Y + 0.95) / 2, n: 8 });
  const en = (t) => [-cos(PI * t) * W, Y + sin(PI * t) * 2.3, 0];
  m.tubo(Array.from({ length: 17 }, (_, i) => en(i / 16)), 0.08, R.robleC, { n: 7, tramos: 32 });
  const mata = (x, y, r) => {
    m.pon(new T.IcosahedronGeometry(r * 1.25, 0), ['#3f8f4c', '#6fb15a'], { x: x + (az() - 0.5) * 0.18, y: y + (az() - 0.5) * 0.18, z: (az() - 0.5) * 0.2, rx: az() * 6 });
    if (az() < 0.85) m.pon(new T.IcosahedronGeometry(r * mezcla(0.7, 1, az()), 1), FLORES[floor(az() * 5)], { x: x + (az() - 0.5) * 0.3, y: y + (az() - 0.5) * 0.3, z: 0.18 });
  };
  for (let i = 0; i <= 42; i++) { const [x, y] = en(i / 42); mata(x, y, 0.21); }
  for (const l of [-1, 1]) for (let i = 0; i < 6; i++) mata(l * W, 1.2 + i * 0.24, 0.17);
  return enCapa(arma(m));
}
/** La Cruz de Mayo en sus gradas de piedra, con las flores de papel, el paño y la fruta al pie. */
export function cruzDeMayo() {
  const m = new Modelo(), papel = (k, x, y) => m.pon(new T.IcosahedronGeometry(0.15, 0), FLORES[k % 6], { x, y, z: 0.16 });
  for (const [w, h, y] of [[2.6, 0.32, 0.16], [1.8, 0.3, 0.47], [1.1, 0.3, 0.77]]) m.bloque(w, h, w * 0.8, R.piedra, { y, r: 0.05 });
  m.bloque(0.24, 3, 0.2, R.roble, { y: 2.4, r: 0.04 }).bloque(1.7, 0.24, 0.2, R.roble, { y: 3, r: 0.04 });
  for (let i = 0; i < 12; i++) papel(i, (i % 2) * 0.1 - 0.05, 1.1 + i * 0.25);
  for (let i = 0; i < 8; i++) papel(12 + i, -0.8 + i * 0.23, 3.02 + (i % 2) * 0.06);
  telaDe(m, 14, 1, (u, w) => [mezcla(-0.95, 0.95, u), 2.85 - 0.75 * sin(PI * u) - w * 0.2, 0.22], R.granate);
  for (let i = 0; i < 9; i++) m.esfera(0.17, ['#e88a2c', '#7fb552', '#ffd35a'][i % 3], { x: -1 + (i % 5) * 0.5, y: 0.47 + (i > 4 ? 0.24 : 0), z: 0.84 - (i > 4 ? 0.2 : 0), n: 9 });
  return enCapa(arma(m));
}
