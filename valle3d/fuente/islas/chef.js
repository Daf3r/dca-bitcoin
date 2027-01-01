// Puppy conserva su bordado y su talla. El carrito, la charola y la olla
// tienen los apoyos de siempre, también al repartir los cinco tazones.
import * as T from 'three';
import { charola as deCasa, cocina as delPueblo, FONDO_TAZON } from '../chef.js';
import { BLANCO, cuchara as deMadera, ORO, VERDE } from './chef-comun.js';
import { arma } from './enseres.js';
import { Modelo } from './util.js';
export { cucharon, FONDO_TAZON, HONDO, OLLA, SITIOS, SUBIDO } from '../chef.js';

const { sin, cos, PI } = Math;
const MAR = '#158495', TINTA = '#254461', VELA = '#fff4da', CORAL = '#c94a3b', SOPA = '#ffb557';

export const TRAJE = {
  ondas: true, puntadas: true,
  tela: (u, v) => Math.floor(8 * v) === 1 ? MAR : Math.floor(10 * u) % 2 ? '#f8f2de' : '#ddd8c8',
  reves: '#cbd6cc', filo: CORAL, cinta: TINTA, limpion: [MAR, TINTA, BLANCO],
};

export function gorro(m, copa) {
  m.torno([[17.6, -1.5], [19.45, -.35], [19.2, 11.6], [17.8, 13.3], [0, 13.3]], VELA, { sz: .96, n: 34 });
  m.sin(() => {
    m.torno([[19.38, 1.2], [19.84, 1.57], [19.68, 7.4], [19.29, 7.78]], MAR, { sz: .96, n: 34 });
    m.torno([[19.42, 3.7], [19.92, 3.8], [19.92, 4.83], [19.42, 4.9]], BLANCO, { sz: .96, n: 34 });
  });
  // Escarapela de capitán con un ancla bordada en relieve.
  m.en({ y: 6.5, z: 19.2 }, () => {
    m.cil(5.66, 5.9, 1.55, ORO, { rx: PI / 2, n: 22 }).cil(4.84, 4.98, .55, TINTA, { rx: PI / 2, z: .97, n: 18 });
    m.sin(() => m.pon(new T.TorusGeometry(1, .47, 5, 11), VELA, { y: 2.24, z: 1.53 })
      .cil(.48, .5, 4.7, VELA, { y: -.9, z: 1.54, n: 7 })
      .cil(.43, .43, 4.17, VELA, { y: .34, z: 1.55, rz: PI / 2, n: 7 })
      .tubo([[-3.43, -.93, 1.53], [-2.27, -2.34, 1.53], [0, -3.06, 1.53], [2.27, -2.34, 1.53], [3.43, -.93, 1.53]], .56, VELA, { n: 6, tramos: 9 }));
  });
  copa(m, [[17.2, 11.8], [20.1, 14.7], [23.7, 19.6], [24.3, 25.2], [23.4, 30.5], [18.3, 34.4], [9, 36.8], [0, 37.1]],
    { N: 12, cortes: 72, hondo: .09, cae: v => [-2.7 * v, 0, -2.4 * v] });
}

export function tazon(m, r) {
  m.torno(FONDO_TAZON.map(([x, y]) => [x * r, y * r]), MAR, { n: 22 });
  m.sin(() => {
    m.torno([[.986, .75], [1.061, .79], [.97, .84]].map(([x, y]) => [x * r, y * r]), VELA, { n: 22 });
    for (const a of [0, PI]) m.tubo(Array.from({ length: 17 }, (_, i) => {
      const t = a + i * PI / 16, v = .505 + .054 * cos(8 * t), d = r * (.756 + .383 * v);
      return [d * sin(t), v * r, d * cos(t)];
    }), .039 * r, VELA, { n: 4, tramos: 24 });
  });
}

export function sopa(m, r) {
  m.sin(() => {
    m.cil(r * .9, r * .9, r * .03, SOPA, { n: 20 });
    for (const [x, z, c] of [[.3, .2, VERDE], [-.35, .1, VELA], [.05, -.4, VERDE], [-.1, .45, CORAL]]) {
      m.esfera(r * .11, c, { x: x * r, y: .03 * r, z: z * r, sy: .5, n: 8 });
    }
  });
}

export const cuchara = deMadera('#995c36');
export function olla(m) {
  m.torno([[0, 0], [.34, 0], [.4, .05], [.42, .4], [.45, .44], [.39, .44], [.37, .34], [0, .34]], TINTA, { n: 28 });
  m.cil(.37, .37, .02, SOPA, { y: .35, n: 24 });
  m.sin(() => {
    m.torno([[.395, .43], [.465, .445], [.4, .465]], ORO, { n: 28 });
    m.torno([[.402, .083], [.41, .1], [.41, .135], [.4, .14]], MAR, { n: 26 });
    for (let i = 0; i < 7; i++) m.esfera(.05, [VELA, VERDE, CORAL][i % 3], { x: .24 * sin(i * 2.3), y: .365, z: .24 * cos(i * 2.3), sy: .5, n: 8 });
  });
  for (const l of [-1, 1]) m.pon(new T.TorusGeometry(.085, .024, 7, 14), ORO, { x: .46 * l, y: .3 });
}

export function charola(m) {
  deCasa(m);
  m.sin(() => m.torno([[23.53, 1.64], [23.92, 1.8], [24, 2.73], [23.82, 2.82]], MAR, { sz: .64, n: 40 }));
}

export function cocina() {
  const G = delPueblo(), m = new Modelo();
  // Cabos en las tablas y dos flotadores, uno por costado del carro.
  for (const l of [-1, 1]) {
    for (let i = 0; i < 3; i++) m.bloque(.43, .09, 1.04, i % 2 ? TINTA : MAR, { x: l * 1.151, y: .46 + .112 * i, r: .019 });
    m.en({ x: l * 1.375, y: .678, ry: l * PI / 2 }, () => {
      for (let i = 0; i < 8; i++) m.pon(new T.TorusGeometry(.195, .061, 6, 5, PI / 4), i % 2 ? VELA : CORAL, { rz: i * PI / 4 });
      m.pon(new T.TorusGeometry(.264, .017, 5, 20), '#f6d192');
    });
    m.tubo([[l * .62, .84, .589], [l * .87, .78, .61], [l * 1.17, .81, .61], [l * 1.32, .96, .56]], .024, VELA, { n: 5, tramos: 10 });
  }
  G.add(arma(m));
  return G;
}
