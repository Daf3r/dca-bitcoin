// El cachorrito, chef de las pupusas: su uniforme, su carrito de la plaza, la charola con la que sube a la cumbre y el tazón de cada quien. Lo de la mano va en medidas de oso; el carrito, en metros. En otro mapa, lo suyo:
// `<mundo>/chef.js`, con los mismos nombres.
import * as T from 'three';
import { halos } from './camino.js';
import { BLANCO, boca, cuchara as deMadera, HIERRO, MAD, MAD_O, ORO, VERDE } from './chef-comun.js';
import { arma } from './enseres.js';
import { Modelo } from './util.js';

export { cucharon } from './chef-comun.js';

const { PI, cos, sin } = Math, CELESTE = '#7cc1df', CELESTE_O = '#4d97bb', MASA = '#f1d9a2', DORADO = '#d79a4c', SOPA = '#e88f3c';
/** El mandil y el limpión. El mandil es de cintura: el bordado se queda a la vista. */
export const TRAJE = { tela: () => '#fffdf8', reves: '#ece6da', filo: '#2f6f9e', cinta: '#fffdf8', limpion: ['#f7f2e6', '#e6dfcf', '#e2437c'] };
/** El gorro alto de chef. @param {any} m @param {any} copa la copa con sus tablas (peluche-ropa.js) */
export function gorro(m, copa) {
  m.torno([[17.6, -1.5], [19.4, -0.4], [19.2, 12], [17.8, 13.4], [0, 13.4]], '#fffdf8', { sz: 0.96, n: 34 });
  m.sin(() => m.torno([[19.35, 1.2], [19.75, 1.5], [19.7, 3.6], [19.3, 3.9]], '#2f6f9e', { sz: 0.96, n: 34 }));
  copa(m, [[17.2, 11.8], [19.6, 14.6], [22, 19.6], [24, 26], [24.4, 31.4], [22.4, 35.6], [17.4, 38.2], [9, 39.4], [0, 39.6]], {});
}
/** Una pupusa dorada por encima. */
const pupusa = (m, r, o) => m.en(o, () => { m.torno([[0, 0], [r * 0.86, 0], [r, r * 0.12], [r * 0.9, r * 0.24], [0, r * 0.27]], MASA, { n: 18 }); m.sin(() => { for (const [x, z, k] of [[0.1, 0.25, 0.34], [-0.42, -0.1, 0.24], [0.4, -0.32, 0.22], [-0.12, -0.52, 0.18]]) m.cil(r * k, r * k, r * 0.03, DORADO, { x: x * r, y: r * 0.262, z: z * r, n: 10 }); }); });
/** Un tazón de peltre celeste, vacío. */
export const FONDO_TAZON = [[0, 0], [0.5, 0], [0.56, 0.08], [0.86, 0.36], [1, 0.74], [1.03, 0.78], [0.95, 0.78], [0.9, 0.6], [0.78, 0.34], [0.44, 0.14], [0, 0.14]];
export const tazon = (m, r) => {
  m.torno(FONDO_TAZON.map(([x, y]) => [x * r, y * r]), CELESTE, { n: 22 });
  m.sin(() => { m.torno([[r * 0.985, r * 0.77], [r * 1.06, r * 0.8], [r * 0.97, r * 0.84]], BLANCO, { n: 22 }); });
};
/** Su sopa, contada desde su superficie. `HONDO`: a qué altura está llena y vacía, y lo ancha que es, por cada unidad de radio. */
export const HONDO = { alto: [0.65, 0.2], ancho: [1, 0.68] };
export const sopa = (m, r) => { m.sin(() => { m.cil(r * 0.9, r * 0.9, r * 0.03, SOPA, { n: 20 }); for (const [x, z, c] of [[0.3, 0.2, VERDE], [-0.35, 0.1, '#f6d36b'], [0.05, -0.4, VERDE], [-0.1, 0.45, '#f6d36b']]) m.esfera(r * 0.11, c, { x: x * r, y: r * 0.03, z: z * r, sy: 0.5, n: 8 }); }); };
/** La cuchara, de madera. */
export const cuchara = deMadera(MAD);
/** La charola, sin los tazones: su plato de pupusas. `SITIOS`: dónde va cada tazón en ella, [x, y, z, lo que mide], en el orden en que los va sacando. */
export const SITIOS = { camisita: [-16, 1.6, -2.4, 5.5], guia: [-5.8, 1.6, -8.2, 6.3], chiquitin: [6.2, 1.6, -8, 5.5], peluche: [15.6, 1.6, 0.6, 5.1], peque: [-12.6, 1.6, 7, 4.5] };
export function charola(m) {
  m.torno([[0, 0], [21, 0], [23.4, 1], [24, 3.6], [22.6, 3.8], [21.6, 1.7], [0, 1.6]], MAD, { sz: 0.64, n: 40 });
  for (const l of [-1, 1]) m.tubo([[23 * l, 2.4, -5], [27 * l, 4.4, -3], [27 * l, 4.4, 3], [23 * l, 2.4, 5]], 1.15, MAD_O, { n: 7, tramos: 14 });
  m.torno([[0, 1.6], [5, 1.6], [7.4, 2.6], [7.2, 3], [0, 2.2]], BLANCO, { x: 0, z: 6.4, n: 24 });
  for (const [x, y, z, ry] of [[-2.2, 2.4, 6.2, 0.2], [2.4, 2.5, 6.8, 1.4], [0.1, 3.9, 6.4, 2.6]]) pupusa(m, 4.4, { x, y, z, ry });
}
/** Dónde se sube a cocinar, desde el centro de su cocina. En metros. */
export const SUBIDO = [-0.28, 0.72, -1.13];
/** Su olla, que él trae y se lleva: dónde va en la cocina, a qué altura está la sopa, lo ancha que es por dentro y de asa a asa, y lo alta. En metros. */
export const OLLA = { en: [-0.62, 1.09, -0.16], sopa: 0.35, r: 0.37, boca: 0.465, asas: 0.5, alto: 0.46 };
export function olla(m) {
  m.torno([[0, 0], [0.34, 0], [0.4, 0.05], [0.42, 0.4], [0.45, 0.44], [0.39, 0.44], [0.37, 0.34], [0, 0.34]], '#3f7fb0', { n: 28 }).cil(0.37, 0.37, 0.02, SOPA, { y: 0.35, n: 24 });
  m.sin(() => { m.torno([[0.395, 0.43], [0.465, 0.445], [0.4, 0.465]], BLANCO, { n: 28 }); for (let i = 0; i < 7; i++) m.esfera(0.05, i % 2 ? VERDE : '#f6d36b', { x: 0.24 * sin(i * 2.3), y: 0.365, z: 0.24 * cos(i * 2.3), sy: 0.5, n: 8 }); });
  for (const l of [-1, 1]) m.pon(new T.TorusGeometry(0.085, 0.024, 7, 14), HIERRO, { x: 0.46 * l, y: 0.3 });
}
/** El carrito, de frente a +z; él cocina por detrás, subido en su cajón. */
export function cocina() {
  const m = new Modelo(), v = new Modelo(), W = 2.7, D = 1.12;
  m.bloque(W, 0.66, D, CELESTE, { y: 0.66, r: 0.1 }).bloque(W + 0.06, 0.08, D + 0.06, BLANCO, { y: 0.36, r: 0.03 });
  // La cubierta de madera y su faldón de tela, de ondas.
  m.bloque(W + 0.3, 0.1, D + 0.26, MAD, { y: 1.04, r: 0.045 });
  for (let i = 0; i < 9; i++) { const x = -W / 2 + ((i + 0.5) * W) / 9; m.cil(0.15, 0.15, 0.035, i % 2 ? CELESTE_O : BLANCO, { x, y: 0.88, z: D / 2 + 0.05, rx: PI / 2, n: 20 }).bloque(0.3, 0.1, 0.03, i % 2 ? CELESTE_O : BLANCO, { x, y: 0.945, z: D / 2 + 0.05, r: 0.005 }); }
  // Las ruedas, de rayos.
  for (const l of [-1, 1]) m.en({ x: 1.02 * l, y: 0.36, z: D / 2 + 0.1 }, () => {
    m.pon(new T.TorusGeometry(0.31, 0.05, 8, 26), MAD_O).cil(0.075, 0.075, 0.12, ORO, { rx: PI / 2, n: 12 });
    for (let i = 0; i < 4; i++) m.cil(0.022, 0.022, 0.6, MAD, { rz: (i * PI) / 4, n: 6 });
  });
  for (const l of [-1, 1]) m.pon(new T.TorusGeometry(0.31, 0.05, 8, 26), MAD_O, { x: 1.02 * l, y: 0.36, z: -D / 2 - 0.1 });
  // La boca del fuego.
  m.placa(boca(0.25, 0.08), 0.05, HIERRO, { y: 0.55, z: D / 2 - 0.02 });
  v.placa(boca(0.18, 0.05), 0.02, '#ff9a3c', { y: 0.54, z: D / 2 + 0.02 }).placa(boca(0.1, 0.03), 0.02, '#ffd24a', { y: 0.52, z: D / 2 + 0.03 });
  // El comal con sus pupusas.
  m.torno([[0, 0], [0.46, 0], [0.5, 0.05], [0.47, 0.08], [0, 0.06]], HIERRO, { x: 0.3, y: 1.09, z: 0.04, n: 30 });
  for (let i = 0; i < 5; i++) pupusa(m, 0.155, { x: 0.3 + 0.27 * sin(i * 1.257), y: 1.155, z: 0.04 + 0.27 * cos(i * 1.257), ry: i * 1.7 });
  // El bote del curtido y los platos.
  m.cil(0.12, 0.12, 0.26, '#dff0ea', { x: 1.12, y: 1.22, z: 0.26, n: 16 }).cil(0.105, 0.105, 0.2, '#d8638f', { x: 1.12, y: 1.2, z: 0.265, n: 14 }).cil(0.13, 0.13, 0.05, MAD_O, { x: 1.12, y: 1.37, z: 0.26, n: 16 });
  for (let i = 0; i < 4; i++) m.torno([[0, 0], [0.13, 0], [0.2, 0.035], [0.2, 0.05], [0, 0.03]], i % 2 ? CELESTE : BLANCO, { x: 1.08, y: 1.09 + i * 0.038, z: -0.26, n: 20 });
  // El cajón donde se sube.
  m.bloque(1.3, 0.07, 0.74, MAD, { y: 0.67, z: -1.12, r: 0.02 });
  for (const y of [0.1, 0.26, 0.42, 0.58]) m.bloque(1.24, 0.13, 0.68, Math.round(y / 0.16) % 2 ? '#c48b55' : MAD, { y, z: -1.12, r: 0.02 });
  const G = arma(m, v);
  G.add(halos([[0, 0.62, D / 2 + 0.12, 1.5]], '#ff9a45', 0.5));
  return G;
}
