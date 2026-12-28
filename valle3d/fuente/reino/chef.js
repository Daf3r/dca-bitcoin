// (732) El cachorrito, chef del castillo: gorro ancho caído de lado con su corona, mandil añil de filo dorado, su chimenea de piedra con el caldero de cobre, y el estofado en tazones de cobre. Los mismos nombres que `../chef.js`.
import * as T from 'three';
import { halos } from './camino.js';
import { cuchara as deMetal, HIERRO, MAD, ORO, VERDE } from './chef-comun.js';
import { arma } from './enseres.js';
import { Modelo, paso } from './util.js';

export { cucharon } from './chef-comun.js';

const { PI, cos, sin } = Math, ORO_O = '#d99a2b';
export const TRAJE = { tela: () => '#2f55b8', reves: '#24428f', filo: ORO, cinta: '#24428f', limpion: ['#7d2540', '#641c33', ORO], ondas: true };
export function gorro(m, copa) {
  copa(m, [[17.6, 8], [23, 10.4], [30, 14.4], [33, 19], [32.4, 24], [27.4, 28.6], [18, 31.4], [8, 32.4], [0, 32.6]], { N: 18, hondo: 0.06, cae: (k, x) => [5.5 * k, -5 * k * paso(-6, 30, x) + 1.6 * k * paso(6, -30, x), -1.5 * k] });
  m.torno([[17.6, -1.5], [19.5, -0.4], [19.4, 8.6], [17.8, 9.8]], '#2f55b8', { sz: 0.96, n: 34 });
  m.sin(() => { for (const y of [0.4, 8]) m.torno([[19.3, y - 0.7], [20.1, y], [19.3, y + 0.7]], ORO, { sz: 0.96, n: 34 }); });
  m.en({ y: 4.4, z: 19.2 }, () => {
    const s = new T.Shape(); [[-6, -2.6], [6, -2.6], [7.4, 5.2], [3.4, 2], [0, 7.4], [-3.4, 2], [-7.4, 5.2]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
    m.placa(s, 1.2, ORO, { bisel: 0.35 }).bloque(12, 1.6, 2.6, ORO_O, { y: -1.8, z: 0.7, r: 0.4 });
    for (const [x, y, c] of [[-7.4, 5.8, '#e2437c'], [0, 8, '#4fd1c5'], [7.4, 5.8, '#e2437c']]) m.esfera(1.25, c, { x, y, z: 0.8, n: 10 });
  });
}
/** El tazón de cobre, vacío, y su estofado. */
export const tazon = (m, r) => {
  m.torno([[0, 0], [r * 0.46, 0], [r * 0.4, r * 0.12], [r * 0.7, r * 0.26], [r * 0.98, r * 0.6], [r, r * 0.84], [r * 0.92, r * 0.86], [r * 0.86, r * 0.64], [r * 0.8, r * 0.52], [r * 0.6, r * 0.26], [r * 0.3, r * 0.17], [0, r * 0.17]], '#c7703a', { n: 22 });
  m.sin(() => { m.torno([[r * 0.97, r * 0.82], [r * 1.05, r * 0.86], [r * 0.95, r * 0.91]], ORO, { n: 22 }); });
};
export const HONDO = { alto: [0.68, 0.26], ancho: [1, 0.72] };
export const sopa = (m, r) => { m.sin(() => { m.cil(r * 0.88, r * 0.88, r * 0.03, '#a8622c', { n: 20 }); for (const [x, z, c] of [[0.3, 0.2, '#e8603c'], [-0.35, 0.1, '#f6d36b'], [0.05, -0.4, VERDE], [-0.1, 0.45, '#e8603c']]) m.esfera(r * 0.13, c, { x: x * r, y: r * 0.03, z: z * r, sy: 0.55, n: 8 }); }); };
export const cuchara = deMetal('#e2b64a');
/** La charola dorada, con su pastel. */
export const SITIOS = { camisita: [-16, 1.6, -2.4, 5.5], guia: [-5.8, 1.6, -8.2, 6.3], chiquitin: [6.2, 1.6, -8, 5.5], peluche: [15.6, 1.6, 0.6, 5.1], peque: [-12.6, 1.6, 7, 4.5] };
export function charola(m) {
  m.torno([[0, 0], [21, 0], [23.6, 1], [24.4, 3.2], [22.8, 3.4], [21.6, 1.7], [0, 1.6]], '#e2b64a', { sz: 0.64, n: 40 });
  for (const l of [-1, 1]) m.tubo([[23 * l, 2.4, -5], [27.4 * l, 5, -3], [27.4 * l, 5, 3], [23 * l, 2.4, 5]], 1.1, '#c4922c', { n: 7, tramos: 14 });
  m.en({ y: 1.6, z: 5.6 }, () => { m.torno([[0, 0], [5.4, 0], [6.6, 3], [7, 3.4], [5.8, 4.4], [3, 5.6], [0, 6]], ['#b86a2c', '#f0b566'], { n: 24 }); m.sin(() => { for (let i = 0; i < 10; i++) m.esfera(0.95, '#e9a552', { x: 6.5 * sin(i * 0.628), y: 3.7, z: 6.5 * cos(i * 0.628), n: 8 }); }); });
}
/** Dónde se sube a cocinar, desde el centro de su cocina. En metros. */
export const SUBIDO = [-0.18, 0.72, -1.08];
/** Su olla, que él trae y se lleva: dónde va en la cocina, a qué altura está la sopa, lo ancha que es por dentro y de asa a asa, y lo alta. En metros. */
export const OLLA = { en: [-0.32, 0.8, -0.02], sopa: 0.53, r: 0.36, boca: 0.485, asas: 0.54, alto: 0.63 };
export const olla = (m) => m.en({ s: 0.92 }, () => {
  m.torno([[0, 0], [0.26, 0.02], [0.44, 0.16], [0.5, 0.36], [0.46, 0.54], [0.42, 0.6], [0.5, 0.65], [0.46, 0.68], [0.38, 0.6], [0, 0.56]], '#c7703a', { n: 30 }).cil(0.4, 0.4, 0.02, '#c9853a', { y: 0.575, n: 26 });
  m.sin(() => { for (let i = 0; i < 9; i++) m.esfera(0.055, ['#e8603c', VERDE, '#f6d36b'][i % 3], { x: 0.27 * sin(i * 2.4) * (0.4 + (i % 3) * 0.3), y: 0.595, z: 0.27 * cos(i * 2.4) * (0.4 + (i % 3) * 0.3), sy: 0.5, n: 8 }); m.torno([[0.485, 0.27], [0.525, 0.31], [0.49, 0.35]], ORO, { n: 30 }); });
  for (const l of [-1, 1]) m.pon(new T.TorusGeometry(0.09, 0.024, 7, 14), HIERRO, { x: 0.52 * l, y: 0.46 });
});
/** La chimenea de piedra con su caldero, el pan y el pastel. Detrás, el barril donde se sube. */
export function cocina() {
  const m = new Modelo(), v = new Modelo(), P = ['#b9b6c4', '#a5a2b3', '#c9c6d2', '#9592a6'];
  // Dos muros bajos de piedra y el dintel; el fuego en medio.
  for (const l of [-1, 1]) for (let f = 0; f < 3; f++) for (let k = 0; k < 2; k++) m.bloque(0.44, 0.27, 0.42, P[(f * 2 + k + (l > 0 ? 1 : 0)) % 4], { x: l * (0.98 + (f % 2 ? 0.03 : 0)), y: 0.14 + f * 0.28, z: -0.22 + k * 0.43, r: 0.05 });
  m.bloque(2.4, 0.09, 1, '#7f7c92', { y: 0.03, r: 0.03 }).bloque(0.6, 0.1, 1.06, '#d3d0dc', { x: -1, y: 0.9, r: 0.04 }).bloque(0.6, 0.1, 1.06, '#d3d0dc', { x: 1, y: 0.9, r: 0.04 });
  for (let i = 0; i < 4; i++) m.cil(0.075, 0.085, 0.95, i % 2 ? '#6b4022' : '#7d4d2a', { x: 0, y: 0.15 + (i > 1 ? 0.1 : 0), z: (i % 2 ? 0.14 : -0.14), rz: PI / 2, ry: (i % 2 ? 0.35 : -0.35) * (i > 1 ? -1 : 1), n: 8 });
  for (let i = 0; i < 11; i++) v.pon(new T.ConeGeometry(0.085 + (i % 3) * 0.03, 0.34 + (i % 4) * 0.08, 7), i % 3 ? '#ff8a2c' : '#ffd24a', { x: sin(i * 2.4) * 0.26, y: 0.34, z: cos(i * 2.4) * 0.2, rz: sin(i) * 0.2 });
  // El caldero, sentado en su parrilla de hierro; detrás, el barril donde se sube el cachorrito.
  for (const z of [-0.36, -0.12, 0.12, 0.36]) m.cil(0.028, 0.028, 1.6, HIERRO, { y: 0.8, z, rz: PI / 2, n: 7 });
  m.en({ x: -0.18, z: -1.08 }, () => { m.torno([[0, 0], [0.42, 0], [0.5, 0.2], [0.52, 0.36], [0.5, 0.52], [0.42, 0.7], [0, 0.7]], MAD, { n: 22 }); for (const [y, r] of [[0.14, 0.49], [0.56, 0.495]]) m.torno([[r - 0.01, -0.035], [r + 0.02, 0], [r - 0.01, 0.035]], HIERRO, { y, n: 22 }); });
  // Sobre los muros: los panes y el pastel con su corona de masa.
  for (const [x, z, ry] of [[-1.05, 0.22, 0.3], [-0.95, -0.2, -0.4]]) m.en({ x, y: 1.02, z, ry }, () => { m.esfera(1, ['#c07a36', '#f0b566'], { sx: 0.24, sy: 0.13, sz: 0.15, n: 16 }); m.sin(() => { for (const k of [-0.09, 0, 0.09]) m.tubo([[k - 0.03, 0.105, -0.07], [k, 0.135, 0], [k + 0.03, 0.105, 0.07]], 0.013, '#ffe9bf', { n: 5, tramos: 5 }); }); });
  m.en({ x: 1.0, y: 0.95, z: 0.02 }, () => { m.torno([[0, 0], [0.24, 0], [0.31, 0.14], [0.33, 0.16], [0.28, 0.2], [0.14, 0.26], [0, 0.28]], ['#b86a2c', '#f0b566'], { n: 26 }); m.sin(() => { for (let i = 0; i < 12; i++) m.esfera(0.045, '#e9a552', { x: 0.305 * sin(i * 0.5236), y: 0.175, z: 0.305 * cos(i * 0.5236), n: 8 }); for (let i = 0; i < 4; i++) m.esfera(0.05, VERDE, { x: 0.075 * sin(i * 1.571 + 0.78), y: 0.275, z: 0.075 * cos(i * 1.571 + 0.78), sy: 0.35, n: 9 }); }); });
  const G = arma(m, v);
  G.add(halos([[0, 0.4, 0.45, 2]], '#ff9a45', 0.6));
  return G;
}
