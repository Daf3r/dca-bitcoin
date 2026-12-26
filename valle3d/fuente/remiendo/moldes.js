// (661) Lo que se esculpe una vez y viaja ya hecho en remiendo.bin (cuece.mjs): la capa en dos mallas (el cuerpo y, más fina, la capucha con sus hombros), la máscara y las dos manos.
import { conRepisa, cuaja } from './cuaja.js';
import { broches, cara, manos, piel, trono } from './forma.js';
import { altura, rellanos } from './terreno.js';

/** Los triángulos que nunca se ven: bajo tierra o metidos en otra pieza. */
const bajoTierra = (x, y, z) => altura(x, z) > y + 0.5;
const enElRey = (x, y, z) => bajoTierra(x, y, z) || trono(x, y, z) < -0.4 || Math.min(cara(x, y, z), manos(x, y, z), broches(x, y, z)) < -0.4;
const enLaTela = (x, y, z) => bajoTierra(x, y, z) || piel(x, y, z) < -0.5;
export function moldes() {
  // El camino va cavado en la tela; en la mano abierta no, que ahí ya hay plaza.
  const con = conRepisa(piel, { quieta: [[rellanos.cumbre, 2.2, 6, false], [rellanos.osos, 4.6, 8]], alto: 3.4, medio: 1.5, grueso: 1.1, baja: 0.5 }), capa = (x, y, z) => (x > 41 && y > 35 ? piel(x, y, z) : con(x, y, z));
  // De lejos, cuatro centímetros no se ven; la cara se mira de cerca.
  return [
    { ...cuaja(capa, [-36, 6, -48, 90, 38.8, 49], 0.8), aparta: 0.22, fino: 24, gira: 31, escondido: enElRey },
    { ...cuaja(capa, [-2, 38, -20, 58, 63, 18], 0.42), aparta: 0.08, fino: 48, gira: 31, escondido: enElRey },
    { ...cuaja(cara, [16.4, 35.4, -6, 38, 56, 11.4], 0.24), aparta: 0.05, fino: 96, gira: 63, escondido: enLaTela },
    ...[[0.4, 20.6, 2.6, 16, 33.6, 23], [43.4, 34.6, -8, 67, 57, 16.6]].map((c) => ({ ...cuaja(manos, c, 0.26), aparta: 0.06, fino: 48, gira: 40, escondido: enLaTela })),
  ];
}
