// «Tú», de guardia. La brújula viaja con el peto. La aguja se mueve
// dentro del limbo y el farol gira con su vara, incluso al guardarla.
import * as T from 'three';
import { alumbra, cinta, metal, palo, pieza } from './tu-comun.js';
import { brinquitos, COMPRA, conLaOtra, entre, HUESOS, lleva } from './tu-motor.js';

const TINTA = '#203b57', MAR = '#185e74', LINO = '#fff1d7', ROJO = '#d34135';
const CABO = '#e5c38c', ORO = '#ffce54', CUERO = '#76412a', SOL = '#f28a29';
const LATON = ['#7a4122', '#bd7430', '#ffcf60', '#fff1b8'];
const { PI, sin, cos } = Math;

function brujula(m, z) {
  m.en({ y: 31, z }, () => {
    m.cil(5.8, 5.8, 2.1, TINTA, { rx: PI / 2, n: 22 });
    metal(m, () => m.pon(new T.TorusGeometry(5.1, .74, 6, 24), LINO, { z: .99 }), LATON);
    m.sin(() => {
      m.cil(4.9, 4.9, .38, LINO, { rx: PI / 2, z: 1.04, n: 20 });
      for (let i = 0; i < 8; i++) {
        const a = i * PI / 4;
        m.caja(.48, i % 2 ? .54 : 1.14, .22, TINTA, { x: -sin(a) * 3.96, y: cos(a) * 3.96, rz: a, z: 1.26 });
      }
    });
  });
  pieza(m, new T.Matrix4(), () => m.sin(() => {
    for (const l of [-1, 1]) m.cil(.1, 1.06, 3.9, l > 0 ? ROJO : MAR, { y: 31 + l * 1.95, z: z + 1.64, rz: l > 0 ? 0 : PI, sz: .28, n: 6 });
    m.esfera(.91, ORO, { y: 31, z: z + 1.81, sz: .55, n: 10 });
  }));
}

function farol(m) {
  const p = palo(71);
  m.en({ x: p[0], y: p[1], z: p[2], rz: -.2, rx: .12 }, () => {
    metal(m, () => m.torno([[1.4, -9], [3.2, -8.1], [3.4, -7.6], [6.2, -6.8], [6.2, -5.3], [5.1, -5]], LINO, { n: 16 })
      .torno([[5.1, 5.2], [6.43, 5.4], [6.5, 6.35], [5.8, 6.6], [3.5, 8.9], [3.1, 9.98], [0, 10]], LINO, { n: 16 }), LATON);
    m.cil(5.63, 5.84, .88, TINTA, { y: 5.11, n: 14 });
    m.cil(5.68, 5.72, .72, TINTA, { y: -5.04, n: 14 });
    for (let i = 0; i < 4; i++) {
      const a = (i + .5) * PI / 2;
      m.cil(.48, .54, 10.5, MAR, { x: cos(a) * 5.08, z: sin(a) * 5.08, n: 6 });
    }
    alumbra(m, () => m.torno([[3.8, -5], [4.55, -3.7], [4.71, 2.7], [3.95, 5]], LINO, { n: 13 }), '#ffe5a7', 1.43, true);
    m.sin(() => m.tubo([[1.6, -.79, 4.45], [2, 1, 4.21], [1.8, 3.6, 4.1]], .56, '#fff8ea', { n: 5, tramos: 4 }));
  });
}

function mano(m) {
  m.tubo([palo(-.66), palo(36), palo(64)], 1.72, CUERO, { n: 9, tramos: 3 })
    .tubo([palo(-.86), palo(3.6)], 1.93, TINTA, { n: 9, tramos: 1 });
  m.sin(() => {
    for (const l of [-1, 1]) m.tubo([palo(3.6, l * .9, 1.37), palo(12, l, 1.39), palo(17, l * .68, 1.57), palo(24, l, 1.39)], .23, '#bd7951', { n: 4, tramos: 8 });
  });
  for (const y of [4.2, 23.2, 41.5, 58]) m.tubo([palo(y), palo(y + 1.34)], 2.24, ORO, { n: 9, tramos: 1 });
  m.tubo([palo(24), palo(41.5)], 2.18, MAR, { n: 9, tramos: 1 });
  // El cabo sale de la abrazadera superior, rodea el puño y se anuda.
  m.tubo([palo(42, 1), palo(42.3, 4, -2), palo(40, 4, -7), palo(35, 3, -11), palo(32, -2.5, -11),
    palo(33.3, -7, -7.5), palo(38, -6.7, -2.5), palo(42, -3), palo(42, 1, 1)], .88, CABO, { n: 6, tramos: 24 });
  m.tubo(Array.from({ length: 23 }, (_, i) => palo(42 + i * .4, 2 * cos(i * .83), 2 * sin(i * .83))), .75, CABO, { n: 5, tramos: 26 });
  farol(m);
}

const SALUDO = { en: [41, 65, 19], dedos: [.05, .96, .22], palma: [-.32, .16, .93], polo: [48, 39, 6] };
function gesto(b) {
  const M = new T.Matrix4(), N = new T.Matrix4(), I = new T.Matrix4();
  return {
    antes(t, op, quieto) {
      const u = op.compra ?? 99, k = entre(u, .1, .93, 3.51, COMPRA - .06) * quieto;
      if (!k) return { op };
      // Al llegar a puerto contesta dos veces con el farol en alto.
      const va = sin((u - .9) * 5.78) * entre(u, .78, 1.19, 2.98, 3.44);
      return { op: { ...conLaOtra(op, SALUDO, entre(u, .46, 1.09, 2.99, 3.83) * quieto), brinca: brinquitos(u, 1.62, 1), cielo: .32 * k },
        alza: k, en: [40 + 1.72 * va, 54 + 3.55 * va, 16], eje: [.3 + .15 * va, .94, .04] };
    },
    despues(t, op, { K }) {
      const torso = b[1];
      torso.updateMatrix();
      const orienta = b[0].parent.rotation.y, paso = (op.zanco ?? 0) * PI * 2;
      const aguja = orienta + .19 * K * sin(paso) + .043 * sin(1.72 * t);
      M.copy(torso.matrix).multiply(N.makeTranslation(0, 19, 0)).multiply(N.makeRotationZ(aguja)).multiply(N.makeTranslation(0, -31, 0));
      lleva(b[HUESOS], M, I);
    },
  };
}

export function traje(c) {
  const { anchoTorso, enRopa, enTorso, FONDO, prenda } = c;
  return {
    capote: { tela: SOL, forro: '#ba5924', orilla: MAR, sube: 5, pecho: 2.5, broche: m => m.esfera(2.8, ORO, { sz: .5, n: 12 }) },
    base: { pantalon: TINTA, bota: CUERO, suela: '#342535', calcetin: MAR, canaMas: 6 },
    mangas: [MAR], puno: LINO, rollo: [MAR, '#4ba49e'], gira: .54,
    gesto, mano,
    gorro() {}, // La gorra de repuesto se lleva a la orilla en la mano.
    ropa(m) {
      prenda(m, LINO, 16.4);
      const vuelta = (y, fin, color, mas) => {
        const r = a => anchoTorso(a) + mas;
        m.torno([[r(y) - 1, y], [r(y + .5), y + .5], [r(fin - .5), fin - .5], [r(fin) - 1, fin]], color, { sz: FONDO + .02, n: 32 });
      };
      for (const y of [16.8, 25, 31.7, 38.5]) vuelta(y, y + 2.96, MAR, 2.18);
      vuelta(19.9, 24.8, CUERO, 3.04);
      m.bloque(6, 4.61, 1.6, ORO, { y: 22.38, z: enTorso(2.1)(0, 22.38), r: .63 });
      // El pañuelo cierra a un lado y deja libre la aguja.
      m.torno([[14.3, 44.4], [19.9, 45], [21.4, 47.6], [19.4, 51], [14, 53]], ROJO, { sz: .95, n: 22 });
      for (const l of [-1, 1]) cinta(m, enRopa, [[l * .78, 46.6], [l * .55, 42.5], [l * .26, 37.7], [0, 35.8]], .71, CABO, 2.13);
      m.en({ x: -12.5, y: 45.8, z: 16 }, () => {
        for (const rz of [-.66, .32]) m.en({ rz, ry: -.45, rx: -.51 }, () => {
          m.torno([[0, -12.2], [2.2, -11.7], [3.7, -7.4], [2.4, -3], [0, 0]], ROJO, { sz: .44, n: 10 });
          m.cil(3.51, 2.99, .94, LINO, { y: -8.95, sz: .47, n: 10 });
        });
        m.esfera(3.45, '#aa3027', { n: 10 });
      });
      brujula(m, enTorso(2.67)(0, 31));
    },
  };
}
export const luzTu = [HUESOS + 1, [...palo(71), 27], '#ffe7ae', .72];
export const posaTu = palo(81.15);
export const GORRO_TU = [];
export const CONTORNO = [-1.94, 2.32, [[-1.21, 1.21, -.32, 1.87], [-1.38, 1.38, 1.63, 3.74], [-1.91, -.9, 1.32, 3.02], [.74, 2.2, -.18, 3.58]]];
