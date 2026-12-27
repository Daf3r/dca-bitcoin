// La cocina del cachorrito: su carrito de la plaza, la charola con la que sube a la cumbre y el tazón de cada quien. Lo de la mano va en medidas de oso; el carrito, en metros.
import * as T from 'three';
import { arma, enCapa, vapor } from './enseres.js';
import { halos } from './camino.js';
import { cucharon } from './peluche.js';
import { Modelo } from './util.js';

const CELESTE = '#7cc1df', CELESTE_O = '#4d97bb', BLANCO = '#fffaf0', MAD = '#b67a45', MAD_O = '#8a5630', HIERRO = '#4a4f58', ORO = '#ffc94d', MASA = '#f1d9a2', DORADO = '#d79a4c', SOPA = '#e88f3c', VERDE = '#5f9c4b';
const { PI, cos, sin } = Math;
/** Un arco parado sobre su base: la boca del fuego. */
const boca = (r, alto = 0) => { const s = new T.Shape(); s.moveTo(-r, -alto); s.lineTo(r, -alto); s.absarc(0, 0, r, 0, PI, false); s.lineTo(-r, -alto); return s; };

/** Una pupusa dorada por encima. */
const pupusa = (m, r, o) => m.en(o, () => { m.torno([[0, 0], [r * 0.86, 0], [r, r * 0.12], [r * 0.9, r * 0.24], [0, r * 0.27]], MASA, { n: 18 }); m.sin(() => { for (const [x, z, k] of [[0.1, 0.25, 0.34], [-0.42, -0.1, 0.24], [0.4, -0.32, 0.22], [-0.12, -0.52, 0.18]]) m.cil(r * k, r * k, r * 0.03, DORADO, { x: x * r, y: r * 0.262, z: z * r, n: 10 }); }); });
/** Un tazón de peltre celeste con su sopa. */
const tazon = (m, r, o) => m.en(o, () => {
  m.torno([[0, 0], [r * 0.5, 0], [r * 0.56, r * 0.08], [r * 0.86, r * 0.36], [r, r * 0.74], [r * 1.03, r * 0.78], [r * 0.95, r * 0.78], [r * 0.9, r * 0.62], [0, r * 0.62]], CELESTE, { n: 22 });
  m.sin(() => { m.torno([[r * 0.985, r * 0.77], [r * 1.06, r * 0.8], [r * 0.97, r * 0.84]], BLANCO, { n: 22 }).cil(r * 0.9, r * 0.9, r * 0.03, SOPA, { y: r * 0.65, n: 20 }); for (const [x, z, c] of [[0.3, 0.2, VERDE], [-0.35, 0.1, '#f6d36b'], [0.05, -0.4, VERDE], [-0.1, 0.45, '#f6d36b']]) m.esfera(r * 0.11, c, { x: x * r, y: r * 0.68, z: z * r, sy: 0.5, n: 8 }); });
});

const mezclar = (a, b, t) => a + (b - a) * t;
/** El tazón de cobre del castillo, con estofado. */
const copon = (m, r, o) => m.en(o, () => {
  m.torno([[0, 0], [r * 0.46, 0], [r * 0.4, r * 0.12], [r * 0.7, r * 0.26], [r * 0.98, r * 0.6], [r, r * 0.84], [r * 0.92, r * 0.86], [r * 0.86, r * 0.66], [0, r * 0.66]], '#c7703a', { n: 22 });
  m.sin(() => { m.torno([[r * 0.97, r * 0.82], [r * 1.05, r * 0.86], [r * 0.95, r * 0.91]], ORO, { n: 22 }).cil(r * 0.88, r * 0.88, r * 0.03, '#a8622c', { y: r * 0.69, n: 20 }); for (const [x, z, c] of [[0.3, 0.2, '#e8603c'], [-0.35, 0.1, '#f6d36b'], [0.05, -0.4, VERDE], [-0.1, 0.45, '#e8603c']]) m.esfera(r * 0.13, c, { x: x * r, y: r * 0.72, z: z * r, sy: 0.55, n: 8 }); });
});
/** Un dedal con fideos de estambre. */
const dedalito = (m, r, o) => m.en(o, () => {
  m.torno([[0, 0], [r * 0.7, 0], [r * 0.78, r * 0.1], [r * 0.94, r * 0.86], [r * 1.05, r * 0.92], [r * 1.05, r * 1.08], [r * 0.93, r * 1.1], [r * 0.88, r * 0.9], [0, r * 0.88]], '#c9d0dc', { n: 22 });
  m.sin(() => { for (let f = 0; f < 3; f++) for (let i = 0; i < 10; i++) { const a = ((i + (f % 2) / 2) / 10) * 2 * PI, y = 0.24 + f * 0.2; m.esfera(r * 0.055, '#8b94a6', { x: sin(a) * r * mezclar(0.8, 0.93, (y - 0.1) / 0.76), y: y * r, z: cos(a) * r * mezclar(0.8, 0.93, (y - 0.1) / 0.76), n: 6 }); } });
  for (let i = 0; i < 6; i++) { const a = i * 1.05; m.tubo([[r * 0.76 * cos(a), r * 0.9, r * 0.76 * sin(a)], [r * 0.2 * cos(a + 1), r * 1.24, r * 0.2 * sin(a + 1)], [-r * 0.76 * cos(a), r * 0.9, -r * 0.76 * sin(a)]], r * 0.09, i % 3 ? '#ffd98a' : '#f7c35a', { n: 5, tramos: 8 }); }
});

export const CHEF = {
  cucharon() { const m = new Modelo(); cucharon(m); return enCapa(arma(m)); },
  /** La charola: tres tazones y su plato de pupusas. */
  charola() {
    const m = new Modelo();
    m.torno([[0, 0], [21, 0], [23.4, 1], [24, 3.6], [22.6, 3.8], [21.6, 1.7], [0, 1.6]], MAD, { sz: 0.64, n: 40 });
    for (const l of [-1, 1]) m.tubo([[23 * l, 2.4, -5], [27 * l, 4.4, -3], [27 * l, 4.4, 3], [23 * l, 2.4, 5]], 1.15, MAD_O, { n: 7, tramos: 14 });
    for (const [x, z] of [[-13.6, 0.6], [13.6, 0.6], [0, -6.8]]) tazon(m, 6.3, { x, y: 1.6, z });
    m.torno([[0, 1.6], [5, 1.6], [7.4, 2.6], [7.2, 3], [0, 2.2]], BLANCO, { x: 0, z: 6.4, n: 24 });
    for (const [x, y, z, ry] of [[-2.2, 2.4, 6.2, 0.2], [2.4, 2.5, 6.8, 1.4], [0.1, 3.9, 6.4, 2.6]]) pupusa(m, 4.4, { x, y, z, ry });
    return enCapa(arma(m));
  },
  /** El tazón que cada uno sostiene entre las patitas. */
  tazon(r = 8) { const m = new Modelo(); tazon(m, r, {}); m.tubo([[r * 0.2, r * 0.7, 0], [r * 0.75, r * 1.05, -1], [r * 1.35, r * 1.5, -2]], 0.8, MAD, { n: 6, tramos: 6 }); return enCapa(arma(m)); },
  /** El carrito, de frente a +z; él cocina por detrás, subido en su cajón. */
  carrito() {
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
    // La olla de la sopa.
    m.en({ x: -0.62, y: 1.09, z: -0.16 }, () => {
      m.torno([[0, 0], [0.34, 0], [0.4, 0.05], [0.42, 0.4], [0.45, 0.44], [0.39, 0.44], [0.37, 0.34], [0, 0.34]], '#3f7fb0', { n: 28 }).cil(0.37, 0.37, 0.02, SOPA, { y: 0.35, n: 24 });
      m.sin(() => { m.torno([[0.395, 0.43], [0.465, 0.445], [0.4, 0.465]], BLANCO, { n: 28 }); for (let i = 0; i < 7; i++) m.esfera(0.05, i % 2 ? VERDE : '#f6d36b', { x: 0.24 * sin(i * 2.3), y: 0.365, z: 0.24 * cos(i * 2.3), sy: 0.5, n: 8 }); });
      for (const l of [-1, 1]) m.pon(new T.TorusGeometry(0.085, 0.024, 7, 14), HIERRO, { x: 0.46 * l, y: 0.3 });
    });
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
    G.add(halos([[0, 0.62, D / 2 + 0.12, 1.5]], '#ff9a45', 0.5), vapor(-0.62, 1.5, -0.16, 6));
    return enCapa(G);
  },
  /** Reino: la chimenea de piedra con su caldero de cobre, el pan y el pastel. Él está a un lado, no detrás. */
  fogon() {
    const m = new Modelo(), v = new Modelo(), P = ['#b9b6c4', '#a5a2b3', '#c9c6d2', '#9592a6'];
    // Dos muros bajos de piedra y el dintel; el fuego en medio.
    for (const l of [-1, 1]) for (let f = 0; f < 3; f++) for (let k = 0; k < 2; k++) m.bloque(0.44, 0.27, 0.42, P[(f * 2 + k + (l > 0 ? 1 : 0)) % 4], { x: l * (0.98 + (f % 2 ? 0.03 : 0)), y: 0.14 + f * 0.28, z: -0.22 + k * 0.43, r: 0.05 });
    m.bloque(2.4, 0.09, 1, '#7f7c92', { y: 0.03, r: 0.03 }).bloque(0.6, 0.1, 1.06, '#d3d0dc', { x: -1, y: 0.9, r: 0.04 }).bloque(0.6, 0.1, 1.06, '#d3d0dc', { x: 1, y: 0.9, r: 0.04 });
    for (let i = 0; i < 4; i++) m.cil(0.075, 0.085, 0.95, i % 2 ? '#6b4022' : '#7d4d2a', { x: 0, y: 0.15 + (i > 1 ? 0.1 : 0), z: (i % 2 ? 0.14 : -0.14), rz: PI / 2, ry: (i % 2 ? 0.35 : -0.35) * (i > 1 ? -1 : 1), n: 8 });
    for (let i = 0; i < 11; i++) v.pon(new T.ConeGeometry(0.085 + (i % 3) * 0.03, 0.34 + (i % 4) * 0.08, 7), i % 3 ? '#ff8a2c' : '#ffd24a', { x: sin(i * 2.4) * 0.26, y: 0.34, z: cos(i * 2.4) * 0.2, rz: sin(i) * 0.2 });
    // El caldero, sentado en su parrilla de hierro; detrás, el barril donde se sube el cachorrito.
    for (const z of [-0.36, -0.12, 0.12, 0.36]) m.cil(0.028, 0.028, 1.6, HIERRO, { y: 0.8, z, rz: PI / 2, n: 7 });
    m.en({ x: -0.18, z: -1.08 }, () => { m.torno([[0, 0], [0.42, 0], [0.5, 0.2], [0.52, 0.36], [0.5, 0.52], [0.42, 0.7], [0, 0.7]], MAD, { n: 22 }); for (const [y, r] of [[0.14, 0.49], [0.56, 0.495]]) m.torno([[r - 0.01, -0.035], [r + 0.02, 0], [r - 0.01, 0.035]], HIERRO, { y, n: 22 }); });
    m.en({ x: -0.32, y: 0.8, z: -0.02, s: 0.92 }, () => {
      m.torno([[0, 0], [0.26, 0.02], [0.44, 0.16], [0.5, 0.36], [0.46, 0.54], [0.42, 0.6], [0.5, 0.65], [0.46, 0.68], [0.38, 0.6], [0, 0.56]], '#c7703a', { n: 30 }).cil(0.4, 0.4, 0.02, '#c9853a', { y: 0.575, n: 26 });
      m.sin(() => { for (let i = 0; i < 9; i++) m.esfera(0.055, ['#e8603c', VERDE, '#f6d36b'][i % 3], { x: 0.27 * sin(i * 2.4) * (0.4 + (i % 3) * 0.3), y: 0.595, z: 0.27 * cos(i * 2.4) * (0.4 + (i % 3) * 0.3), sy: 0.5, n: 8 }); m.torno([[0.485, 0.27], [0.525, 0.31], [0.49, 0.35]], ORO, { n: 30 }); });
for (const l of [-1, 1]) m.pon(new T.TorusGeometry(0.09, 0.024, 7, 14), HIERRO, { x: 0.52 * l, y: 0.46 });
    });
    // Sobre los muros: los panes y el pastel con su corona de masa.
    for (const [x, z, ry] of [[-1.05, 0.22, 0.3], [-0.95, -0.2, -0.4]]) m.en({ x, y: 1.02, z, ry }, () => { m.esfera(1, ['#c07a36', '#f0b566'], { sx: 0.24, sy: 0.13, sz: 0.15, n: 16 }); m.sin(() => { for (const k of [-0.09, 0, 0.09]) m.tubo([[k - 0.03, 0.105, -0.07], [k, 0.135, 0], [k + 0.03, 0.105, 0.07]], 0.013, '#ffe9bf', { n: 5, tramos: 5 }); }); });
    m.en({ x: 1.0, y: 0.95, z: 0.02 }, () => { m.torno([[0, 0], [0.24, 0], [0.31, 0.14], [0.33, 0.16], [0.28, 0.2], [0.14, 0.26], [0, 0.28]], ['#b86a2c', '#f0b566'], { n: 26 }); m.sin(() => { for (let i = 0; i < 12; i++) m.esfera(0.045, '#e9a552', { x: 0.305 * sin(i * 0.5236), y: 0.175, z: 0.305 * cos(i * 0.5236), n: 8 }); for (let i = 0; i < 4; i++) m.esfera(0.05, VERDE, { x: 0.075 * sin(i * 1.571 + 0.78), y: 0.275, z: 0.075 * cos(i * 1.571 + 0.78), sy: 0.35, n: 9 }); }); });
    const G = arma(m, v);
    G.add(halos([[0, 0.4, 0.45, 2]], '#ff9a45', 0.6), vapor(-0.32, 1.5, 0, 7));
    return enCapa(G);
  },
  /** Remendado: la caja de costura hecha estufa, con un dedal por olla y botones por hornillas; la leña son carretes. */
  costurero() {
    const m = new Modelo(), v = new Modelo();
    // Las patas, cuatro carretes de hilo.
    for (const [x, z, c] of [[-0.95, 0.34, '#e8604c'], [0.95, 0.34, '#3fa7a0'], [-0.95, -0.34, '#ffd166'], [0.95, -0.34, '#7a5aa6']]) { m.cil(0.2, 0.2, 0.06, MAD, { x, y: 0.03, z, n: 18 }).cil(0.2, 0.2, 0.06, MAD, { x, y: 0.39, z, n: 18 }); m.torno([[0.13, 0], [0.16, 0.03], [0.14, 0.06], [0.165, 0.1], [0.145, 0.14], [0.165, 0.18], [0.145, 0.22], [0.16, 0.27], [0.13, 0.3]], c, { x, y: 0.06, z, n: 18 }); }
    // La lata, ovalada, con su orilla de cinta y su dibujo de flores.
    const s = { sx: 1.32, sz: 0.62 };
    m.torno([[0, 0], [1, 0], [1.02, 0.04], [1.02, 0.5], [1, 0.54], [0, 0.54]], '#4f8fd0', { y: 0.42, ...s, n: 44 });
    m.torno([[1, 0], [1.05, 0.02], [1.05, 0.12], [1, 0.14]], '#fbf1d8', { y: 0.44, ...s, n: 44 }).torno([[0, 0.02], [1.06, 0], [1.08, 0.03], [1.08, 0.1], [1.04, 0.13], [0, 0.13]], '#e8604c', { y: 0.94, ...s, n: 44 });
    m.sin(() => { for (let i = 0; i < 26; i++) { const a = (i / 26) * 2 * PI; m.bloque(0.075, 0.02, 0.02, '#e8604c', { x: sin(a) * 1.05 * 1.32, y: 0.51, z: cos(a) * 1.05 * 0.62, ry: Math.atan2(sin(a) / 1.32, cos(a) / 0.62), r: 0.004 }); } });
    // La boca del fuego, un parche de arco; adentro, la brasa.
    m.placa(boca(0.23, 0.06), 0.05, '#5b2a22', { y: 0.66, z: 0.62 });
    v.placa(boca(0.17, 0.04), 0.02, '#ff9a3c', { y: 0.65, z: 0.665 }).placa(boca(0.09, 0.02), 0.02, '#ffd24a', { y: 0.63, z: 0.675 });
    for (const [x, c] of [[-0.75, '#ffd166'], [0.75, '#f3a6bd']]) m.en({ x, y: 0.72, z: 0.55, ry: x * 0.42 }, () => { for (let i = 0; i < 5; i++) m.esfera(0.085, c, { x: 0.1 * sin(i * 1.257), y: 0.1 * cos(i * 1.257), sz: 0.4, n: 10 }); m.esfera(0.06, '#fbf1d8', { z: 0.03, sz: 0.6, n: 10 }); });
    // El dedal, de olla: con sus hoyitos y los fideos de estambre que se asoman.
    m.en({ x: -0.62, y: 1.07, z: -0.12 }, () => {
      m.torno([[0, 0], [0.3, 0], [0.33, 0.04], [0.38, 0.46], [0.42, 0.48], [0.42, 0.56], [0.37, 0.57], [0.35, 0.48], [0, 0.46]], '#c9d0dc', { n: 30 });
      m.sin(() => { for (let f = 0; f < 4; f++) for (let i = 0; i < 14; i++) { const a = ((i + (f % 2) / 2) / 14) * 2 * PI, y = 0.1 + f * 0.09, r = mezclar(0.335, 0.375, (y - 0.04) / 0.42); m.esfera(0.022, '#8b94a6', { x: sin(a) * r, y, z: cos(a) * r, n: 6 }); } });
      for (let i = 0; i < 9; i++) { const a = i * 0.7; m.tubo([[0.3 * cos(a), 0.47, 0.3 * sin(a)], [0.12 * cos(a + 1), 0.6 + (i % 3) * 0.03, 0.12 * sin(a + 1)], [-0.18 * cos(a + 0.4), 0.56, -0.18 * sin(a + 0.4)], [-0.3 * cos(a), 0.47, -0.3 * sin(a)]], 0.032, i % 3 ? '#ffd98a' : '#f7c35a', { n: 6, tramos: 12 }); }
    });
    // La hornilla de botón con sus galletas, también de botón.
    const boton = (r, c, o) => m.en(o, () => { m.torno([[0, 0], [r * 0.94, 0], [r, r * 0.12], [r * 0.95, r * 0.26], [r * 0.76, r * 0.18], [0, r * 0.17]], c, { n: 24 }); m.sin(() => { for (const [x, z] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) m.cil(r * 0.12, r * 0.12, r * 0.03, '#6b3a20', { x: x * r * 0.24, y: r * 0.185, z: z * r * 0.24, n: 8 }); }); });
    boton(0.5, '#7a5aa6', { x: 0.55, y: 1.07 });
    for (let i = 0; i < 4; i++) boton(0.17, ['#e9b062', '#d99650', '#f0bf78', '#c98544'][i], { x: 0.55 + 0.26 * sin(i * 1.571 + 0.5), y: 1.17, z: 0.26 * cos(i * 1.571 + 0.5), ry: i });
    // Su banquito: un alfiletero de tomate.
    m.en({ x: -0.2, z: -1.14 }, () => { m.cil(0.5, 0.52, 0.14, MAD, { y: 0.07, n: 26 }); m.torno([[0, 0], [0.42, 0], [0.6, 0.16], [0.62, 0.34], [0.5, 0.52], [0, 0.56]], '#e8604c', { y: 0.13, n: 32 }); m.sin(() => { for (let i = 0; i < 6; i++) { const a = i * PI / 3; m.tubo([[0.43 * sin(a), 0.14, 0.43 * cos(a)], [0.625 * sin(a), 0.38, 0.625 * cos(a)], [0.5 * sin(a), 0.655, 0.5 * cos(a)]], 0.018, VERDE, { n: 5, tramos: 10 }); } }); });
    const G = arma(m, v);
    G.add(halos([[0, 0.7, 0.75, 1.5]], '#ff9a45', 0.5), vapor(-0.62, 1.7, -0.12, 6));
    return enCapa(G);
  },
  /** Lo que lleva al llegar arriba, según el mapa. */
  'charola-reino'() {
    const m = new Modelo();
    m.torno([[0, 0], [21, 0], [23.6, 1], [24.4, 3.2], [22.8, 3.4], [21.6, 1.7], [0, 1.6]], '#e2b64a', { sz: 0.64, n: 40 });
    for (const l of [-1, 1]) m.tubo([[23 * l, 2.4, -5], [27.4 * l, 5, -3], [27.4 * l, 5, 3], [23 * l, 2.4, 5]], 1.1, '#c4922c', { n: 7, tramos: 14 });
    for (const [x, z] of [[-13.6, 0.6], [13.6, 0.6], [0, -6.8]]) copon(m, 6.2, { x, y: 1.6, z });
    m.en({ y: 1.6, z: 5.6 }, () => { m.torno([[0, 0], [5.4, 0], [6.6, 3], [7, 3.4], [5.8, 4.4], [3, 5.6], [0, 6]], ['#b86a2c', '#f0b566'], { n: 24 }); m.sin(() => { for (let i = 0; i < 10; i++) m.esfera(0.95, '#e9a552', { x: 6.5 * sin(i * 0.628), y: 3.7, z: 6.5 * cos(i * 0.628), n: 8 }); }); });
    return enCapa(arma(m));
  },
  'charola-remiendo'() {
    const m = new Modelo(), r = 24;
    // Un botón grande por charola.
    m.torno([[0, 0], [r * 0.94, 0], [r, 1.4], [r * 0.95, 3.2], [r * 0.86, 2.2], [0, 2]], '#3fa7a0', { sz: 0.66, n: 40 });
    for (const [x, z] of [[-13, 0.4], [13, 0.4], [0, -7]]) dedalito(m, 5.8, { x, y: 2, z });
    for (const [x, y, z, c] of [[-3.6, 2, 6.4, '#e9b062'], [3.6, 2, 6.8, '#d99650'], [0, 3.6, 6.2, '#f0bf78']]) m.en({ x, y, z }, () => { m.torno([[0, 0], [4.2, 0], [4.5, 0.6], [4.2, 1.3], [3.4, 0.9], [0, 0.85]], c, { n: 20 }); m.sin(() => { for (const [a, b] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) m.cil(0.55, 0.55, 0.15, '#6b3a20', { x: a * 1.05, y: 0.95, z: b * 1.05, n: 7 }); }); });
    return enCapa(arma(m));
  },
  'tazon-reino'(r = 8) { const m = new Modelo(); copon(m, r, {}); m.tubo([[r * 0.2, r * 0.7, 0], [r * 0.75, r * 1.05, -1], [r * 1.35, r * 1.5, -2]], 0.8, '#e2b64a', { n: 6, tramos: 6 }); return enCapa(arma(m)); },
  'tazon-remiendo'(r = 8) { const m = new Modelo(); dedalito(m, r * 0.92, {}); m.tubo([[r * 0.2, r * 0.9, 0], [r * 0.75, r * 1.3, -1], [r * 1.35, r * 1.8, -2]], 0.7, '#c9d0dc', { n: 6, tramos: 6 }); return enCapa(arma(m)); },
};
