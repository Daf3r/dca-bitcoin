// Los objetos pequeños de las tarjetas (496). No entran en la app: `retratos.mjs` les saca la foto con `piezas.json` y `piezas.py` los junta en una
// hoja. Se ven a 24–56 px: formas grandes, cantos gordos y pocos detalles. Cada uno cabe en un cuadro de 60, con el centro en el origen.
import * as T from 'three';
import { mate } from './materiales.js';
import { formaPoste } from './poste.js';
import { Modelo } from './util.js';

const { PI, cos, sin } = Math;
const NARANJA = '#f7931a', ORO = '#ffc24a', ORO2 = '#e79a2c', CREMA = '#fff4de', TEAL = '#1d7f80', TEAL2 = '#145f66', ROJO = '#dd4a34', AZUL = '#2f6cab', NOCHE = '#17344a', CUERO = '#8a4f2c', MAD = '#a9683a', MADO = '#6e4026', NIEVE = '#fffdf6';
const malla = (m) => {
  const g = new T.Mesh(m.geometria(), mate());
  g.castShadow = g.receiveShadow = true;
  return g;
};
const forma = (l) => new T.Shape(l.map(([x, y]) => new T.Vector2(x, y)));
/** Una placa con la forma de esos puntos, apoyada en z = 0 y hacia la cámara. */
const corta = (m, l, fondo, c, o = {}) => m.placa(forma(l), fondo, c, { bisel: 0.5, ...o });
/** Una montañita de relieve: la roca, su cara clara y la nieve. `s`: medio ancho. */
function monte(m, x, y, z, s, o = {}) {
  m.en({ x, y, z, s }, () => {
    corta(m, [[-1, 0], [-0.42, 0.62], [-0.22, 0.45], [0.12, 1.02], [0.44, 0.52], [0.58, 0.64], [1, 0]], 0.14, o.roca ?? TEAL, { bisel: 0.03 });
    corta(m, [[0.12, 1.02], [-0.12, 0.62], [0.0, 0.67], [0.09, 0.52], [0.2, 0.66], [0.35, 0.67]], 0.2, NIEVE, { bisel: 0.03 });
  });
}
/** Una hoja de papel algo curvada, con grosor. */
function papel(m, w, h, c = CREMA, o = {}) {
  const k = o.curva ?? 1.6, f = (x, y) => k * ((y / h) * 2) ** 2;
  for (const s of [1, -1]) {
    const g = new T.PlaneGeometry(w, h, 2, 14), p = g.attributes.position;
    if (s < 0) g.rotateY(PI);
    for (let i = 0; i < p.count; i++) p.setZ(i, f(p.getX(i), p.getY(i)) + s * 0.4);
    g.computeVertexNormals();
    m.pon(g, c, o);
  }
}
const estrella = (r, q = 0.45, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = PI / 2 + (i * PI) / n, d = i % 2 ? r * q : r; return [cos(a) * d, sin(a) * d]; });
/** La letra de la moneda, de pie y mirando a la cámara. `s`: su alto. */
function be(m, s, c = CREMA) {
  m.en({ s, rz: -0.2 }, () => {
    m.bloque(0.17, 0.96, 0.14, c, { x: -0.22, r: 0.03 });
    for (const [y, r] of [[0.23, 0.2], [-0.22, 0.235]]) m.pon(new T.TorusGeometry(r, 0.082, 10, 22, PI), c, { x: 0, y, rz: -PI / 2 }).bloque(0.26, 0.16, 0.14, c, { x: -0.1, y: y + r, r: 0.03 }).bloque(0.26, 0.16, 0.14, c, { x: -0.1, y: y - r, r: 0.03 });
    for (const px of [-0.12, 0.08]) for (const py of [-1, 1]) m.bloque(0.1, 0.24, 0.14, c, { x: px, y: py * 0.55, r: 0.03 });
  });
}
/** Una moneda de canto acordonado, de frente. */
function moneda(m, r, o = {}) {
  m.en(o, () => {
    m.torno([[0, -r * 0.15], [r * 0.93, -r * 0.15], [r, -r * 0.09], [r, r * 0.09], [r * 0.93, r * 0.15], [r * 0.82, r * 0.15], [r * 0.79, r * 0.08], [0, r * 0.08]], (x, y, z) => (Math.hypot(x, z) > r * 0.8 ? ORO : NARANJA), { rx: PI / 2, n: 60 });
    for (let i = 0; i < 40; i++) { const a = (i / 40) * 2 * PI; m.bloque(r * 0.05, r * 0.05, r * 0.2, ORO2, { x: cos(a) * r, y: sin(a) * r, rz: a, r: r * 0.015 }); }
    m.en({ z: r * 0.13 }, () => be(m, r * 1.05));
  });
}

export const PIEZAS = {
  bitcoin() { const m = new Modelo(); moneda(m, 27, { ry: -0.34, rx: -0.08 }); return malla(m); },
  mochila() {
    const m = new Modelo();
    m.en({ ry: -0.42, y: -5, s: 0.88 }, () => {
      m.bloque(40, 42, 22, NARANJA, { r: 9 });
      // La tapa cae por delante; encima, la cobija enrollada con sus correas.
      m.en({ y: 13, z: 1 }, () => m.bloque(42.6, 19, 25, '#ffb347', { r: 8.6 }));
      m.cil(6.6, 6.6, 46, TEAL, { y: 28, z: -1, rz: PI / 2, n: 30 }).cil(4.4, 4.4, 47, '#fff1d2', { y: 28, z: -1, rz: PI / 2, n: 24 }).cil(2.2, 2.2, 47.6, TEAL, { y: 28, z: -1, rz: PI / 2, n: 20 });
      for (const x of [-11, 11]) {
        m.bloque(5, 27, 2, CUERO, { x, y: 11, z: 13.4, r: 0.9 }).bloque(7.4, 6.4, 2.6, ORO, { x, y: 1, z: 14, r: 1 }).bloque(3.6, 2.8, 3, CUERO, { x, y: 1, z: 14.4, r: 0.6 });
        m.pon(new T.TorusGeometry(7.4, 1.5, 8, 26), CUERO, { x, y: 28, z: -1, ry: PI / 2 });
      }
      m.bloque(30, 16, 6, '#e67e16', { y: -11.5, z: 11.6, r: 3.6 }).bloque(31, 4.6, 7.4, '#ffb347', { y: -5, z: 11.8, r: 2 });
      m.bloque(5, 5, 3, ORO, { y: -7, z: 15, r: 1 });
      for (const s of [-1, 1]) m.tubo([[s * 19, 12, -6], [s * 26, 4, -4], [s * 25, -10, -4], [s * 18, -17, -6]], 2.4, CUERO, { n: 10, tramos: 24 });
    });
    return malla(m);
  },
  recibo() {
    const m = new Modelo();
    m.en({ ry: -0.26, rz: 0.07, y: 2 }, () => {
      papel(m, 36, 52, '#fff6e2', { curva: 3 });
      for (let i = 0; i < 6; i++) for (const s of [-1, 1]) m.cil(3, 3, 0.9, '#fff6e2', { x: -15 + i * 6, y: s * 26, z: 3, rx: PI / 2, n: 14 });
      m.bloque(24, 4.4, 1.4, TEAL, { y: 17.4, z: 2.6, r: 0.7 });
      for (const [y, w] of [[8.6, 24], [2.2, 18], [-4, 22]]) m.bloque(w, 2.5, 1.2, '#c9b48a', { x: (w - 24) / 2, y, z: 1.4, r: 0.6 });
    });
    moneda(m, 13.5, { x: 14, y: -16, z: 12, ry: -0.3 });
    return malla(m);
  },
  sobre() {
    const m = new Modelo();
    m.en({ ry: -0.24, rz: -0.06 }, () => {
      m.bloque(56, 38, 4, '#f6dfae', { r: 1.8 });
      // Los dobleces de abajo y la solapa, cada uno un poco por delante del anterior.
      for (const s of [-1, 1]) corta(m, [[s * 27, -18], [s * 27, 18], [s * 2, -1]], 0.6, '#ffeec9', { z: 2 });
      corta(m, [[-27, -18], [27, -18], [3, 2], [-3, 2]], 0.7, '#fff3d8', { z: 2.5 });
      corta(m, [[-27.6, 18.6], [-3, -3.4], [3, -3.4], [27.6, 18.6]], 1, '#ffe3ab', { z: 3.4 });
      m.torno([[0, 0], [7.6, 0], [8.6, 1.2], [8, 3.2], [6, 3.6], [5.4, 2.8], [0, 2.8]], '#c5392c', { y: -3.4, z: 4.6, rx: PI / 2, n: 30 });
      monte(m, 0, -6.4, 7.2, 4.4, { roca: '#e8674f' });
    });
    return malla(m);
  },
  tiempo() {
    const m = new Modelo();
    m.en({ x: -7, y: 7, z: -8 }, () => {
      m.esfera(15.5, '#ffb52e', { n: 40 });
      for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * PI + 0.15; m.bloque(4.2, 8, 4.2, '#ffcf5a', { x: cos(a) * 23, y: sin(a) * 23, rz: a - PI / 2, r: 2 }); }
    });
    for (const [x, y, z, r] of [[-8, -11, 6, 10.5], [4, -5, 5, 13.5], [16, -11, 6, 10.5], [4, -13, 9, 10], [-16, -14, 5, 7.4], [23.5, -14.5, 5, 6.6]]) m.esfera(r, (_a, b) => (b < -r * 0.45 ? '#d7e6f2' : '#ffffff'), { x, y, z, n: 34 });
    m.bloque(36, 9, 14, '#d7e6f2', { x: 4, y: -18, z: 6, r: 4.4 });
    return malla(m);
  },
  medalla() {
    const m = new Modelo();
    for (const s of [-1, 1]) m.en({ x: s * 7.6, y: 16, z: -2, rz: s * 0.3 }, () => m.bloque(13, 26, 2.2, s < 0 ? ROJO : '#c23a2c', { r: 0.7 }).bloque(4, 26, 2.8, CREMA, { r: 0.7 }));
    m.torno([[0, -3], [19, -3], [20.4, -1.4], [20.4, 1.4], [19, 3], [16.6, 3], [15.8, 1.6], [0, 1.6]], (x, _y, z) => (Math.hypot(x, z) > 16.2 ? ORO : ORO2), { y: -8, rx: PI / 2, n: 54 });
    corta(m, estrella(12), 2.4, '#fff0b8', { y: -8.6, z: 1.6, bisel: 0.7 });
    return malla(m);
  },
  calendario() {
    const m = new Modelo();
    m.en({ ry: -0.3, rx: 0.04, y: -1 }, () => {
      m.bloque(50, 48, 9, '#e9d3a4', { y: -1, z: -1.4, r: 3.4 }).bloque(48, 46, 9, '#fff7e4', { y: -1, r: 3.4 }).bloque(50.4, 15, 10.4, TEAL, { y: 17, r: 3.6 });
      for (const x of [-13, 13]) m.tubo([[x, 17, 5], [x, 24, 7.4], [x, 30, 2], [x, 26, -4]], 2.2, ORO, { n: 12, tramos: 26 });
      monte(m, 0, -20, 4.4, 20);
      m.esfera(5, NARANJA, { x: -13, y: 2, z: 4.4, sz: 0.4, n: 24 });
    });
    return malla(m);
  },
  brujula() {
    const m = new Modelo();
    m.en({ ry: -0.24, rx: -0.12 }, () => {
      m.torno([[0, -5], [23, -5], [26, -2.4], [26.4, 2], [24, 5], [21.4, 5], [20.4, 2.4], [0, 2.4]], (x, _y, z) => (Math.hypot(x, z) > 20.8 ? ORO : '#0f4a55'), { rx: PI / 2, n: 60 });
      for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI, l = i % 3 ? 2.4 : 4.6; m.bloque(i % 3 ? 1.2 : 2, l, 1, CREMA, { x: cos(a) * (19 - l / 2), y: sin(a) * (19 - l / 2), z: 2.8, rz: a - PI / 2, r: 0.4 }); }
      m.en({ z: 5, rz: -0.62 }, () => {
        for (const [s, c, d] of [[1, ROJO, '#b9331f'], [-1, '#fffaf0', '#cfdde0']]) {
          corta(m, [[0, 0], [5, 0], [0, s * 17]], 1.6, d, { bisel: 0.3 });
          corta(m, [[0, 0], [-5, 0], [0, s * 17]], 1.6, c, { bisel: 0.3 });
        }
        m.esfera(2.8, ORO, { z: 1.8, n: 20 });
      });
    });
    return malla(m);
  },
  camara() {
    const m = new Modelo();
    m.en({ ry: -0.36, rx: 0.06, y: -2 }, () => {
      m.bloque(54, 34, 18, '#8a4f2c', { r: 5 }).bloque(55, 9, 19, ORO2, { y: 13, r: 4 }).bloque(20, 8, 13, '#8a4f2c', { x: 1, y: 19.5, r: 2.6 }).cil(4, 4, 4, ROJO, { x: -18, y: 19, n: 22 });
      m.torno([[0, 0], [14.4, 0], [15, 2], [14.4, 9], [12.6, 10], [11.4, 8.4], [0, 8.4]], (x, _y, z) => (Math.hypot(x, z) > 11.6 ? ORO : '#12323c'), { x: 1, y: -2, z: 9, rx: PI / 2, n: 44 });
      m.esfera(9, '#1c6a7a', { x: 1, y: -2, z: 15, sz: 0.36, n: 34 }).esfera(2.6, '#d9f6ff', { x: -2.6, y: 1.8, z: 17.6, sz: 0.5, n: 14 });
      m.bloque(10, 6, 2, '#ffe9b8', { x: 19, y: 13, z: 9.6, r: 1.2 });
    });
    return malla(m);
  },
  cuadro() {
    const m = new Modelo();
    m.en({ ry: -0.3 }, () => {
      m.bloque(48, 40, 2, '#8fd0dc', { z: -1, r: 0.4 });
      m.esfera(6.4, '#ffd15a', { x: 11, y: 7, z: 0.4, sz: 0.3, n: 26 });
      monte(m, -4, -16, 0.4, 20);
      corta(m, [[-24, -20], [-24, -11], [-8, -14.4], [8, -10], [24, -13], [24, -20]], 2, '#4c9b57', { z: 1.6 });
      for (const s of [-1, 1]) m.bloque(7, 50, 7, MAD, { x: s * 26, z: 1, r: 2.2 }).bloque(58, 7, 7, '#b9743e', { y: s * 22, z: 1, r: 2.2 });
    });
    return malla(m);
  },
  diploma() {
    const m = new Modelo();
    m.en({ ry: -0.24, rz: -0.09, y: 1 }, () => {
      papel(m, 52, 38, '#fff3d6', { curva: 2.4 });
      for (const s of [-1, 1]) m.cil(4, 4, 54, '#f3d49a', { y: s * 20, z: 4.6, rz: PI / 2, n: 26 }).cil(2.2, 2.2, 54.6, '#c99a5c', { y: s * 20, z: 4.6, rz: PI / 2, n: 18 });
      m.bloque(30, 3.4, 1.4, CUERO, { y: 8, z: 1.6, r: 0.7 }).bloque(20, 2.6, 1.4, '#c9b48a', { x: -6, y: 1, z: 1, r: 0.7 }).bloque(15, 2.6, 1.4, '#c9b48a', { x: -8.6, y: -5, z: 1.2, r: 0.7 });
    });
    for (const s of [-1, 1]) m.en({ x: 15 + s * 3.4, y: -19, z: 8, rz: s * 0.24 }, () => m.bloque(6, 17, 1.6, TEAL, { r: 0.5 }));
    m.torno([[0, 0], [9.6, 0], [10.6, 1.4], [9.8, 3.6], [7.4, 4], [6.8, 3], [0, 3]], ROJO, { x: 15, y: -10, z: 8.4, rx: PI / 2, n: 32 });
    corta(m, estrella(5.4), 1.2, '#ffd9a0', { x: 15, y: -10.2, z: 11.4, bisel: 0.3 });
    return malla(m);
  },
  pasaporte() {
    const m = new Modelo();
    m.en({ ry: -0.4, rz: 0.08 }, () => {
      m.bloque(38, 50, 5, '#fff3d6', { x: 1.4, r: 1.4 }).bloque(40, 52, 2.2, TEAL2, { z: -2.8, r: 1.2 }).bloque(40, 52, 2.2, TEAL, { z: 2.8, r: 1.2 }).bloque(4, 52, 7.6, TEAL2, { x: -18.6, r: 1.8 });
      m.pon(new T.TorusGeometry(11.4, 1.3, 10, 44), ORO, { x: 1, y: 6, z: 4.2 });
      monte(m, 1, 0, 3.6, 8.4, { roca: ORO });
      m.bloque(22, 3, 1.4, ORO, { x: 1, y: -14, z: 4, r: 0.7 }).bloque(14, 2.4, 1.4, ORO, { x: 1, y: -19.4, z: 4, r: 0.7 });
    });
    return malla(m);
  },
  libro() {
    const m = new Modelo(), alto = (x) => 1 + 6 * sin(PI * Math.min(1, x / 27) ** 0.6);
    m.en({ rx: 0.78, y: -1, s: 1.02 }, () => {
      m.bloque(60, 2.4, 40, ROJO, { y: -1.6, r: 1.2 });
      for (const k of [-1, 1]) {
        for (let q = 0; q < 3; q++) {
          const g = new T.PlaneGeometry(27, 36, 18, 1), p = g.attributes.position;
          g.rotateX(-PI / 2);
          for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 13.5; p.setXYZ(i, k * x, alto(x) - q * 0.8, p.getZ(i) + q * 0.4); }
          if (k < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; }
          g.computeVertexNormals();
          m.pon(g, q ? '#e9d3a4' : '#fff8e8');
        }
        m.bloque(1.4, 3, 36, '#e9d3a4', { x: k * 26.6, y: 0.4, r: 0.5 });
      }
      for (const [z, w] of [[-11, 17], [-5, 13], [1, 16], [7, 11]]) m.bloque(w, 1.2, 2.4, '#b79a6b', { x: -5.4 - w / 2, y: 7, z, r: 0.5 });
      m.en({ x: 14, y: 6.6, z: 8, rx: -PI / 2 }, () => monte(m, 0, 0, 0, 9));
      m.bloque(5, 1.2, 24, NARANJA, { x: 3, y: 5.2, z: 12, r: 0.5 });
    });
    return malla(m);
  },
  tarjetas() {
    const m = new Modelo();
    m.en({ ry: -0.3, rx: 0.06 }, () => {
      for (const [x, y, w, h, c] of [[-13, 8, 24, 32, NARANJA], [13, 15, 24, 18, '#5fb3ad'], [-13, -18, 24, 16, TEAL], [13, -11, 24, 30, '#ffd06b']]) m.bloque(w, h, 7, c, { x, y, r: 3 });
      monte(m, -13, -1, 3.4, 9, { roca: '#a8491f' });
      for (const y of [-4, -11, -18]) m.bloque(14, 2.8, 1.6, CUERO, { x: 13, y, z: 3.6, r: 0.8 });
    });
    return malla(m);
  },
  /** Una casita con su letrero para la fecha. `tono` 0 a 2; el 3 es la que descansa. */
  casita(tono = 0) {
    const m = new Modelo(), [teja, teja2, pared, zoc] = [['#d2482f', '#b03a27', '#ffeec6', '#c97434'], ['#1f8a86', '#166a6c', '#fff3dc', '#145f66'], ['#c9742c', '#a35a20', '#ffe9bd', '#8a4f2c'], ['#6d7fa6', '#53648c', '#d5ddf0', '#56678f']][tono];
    m.bloque(44, 36, 24, pared, { y: -10, r: 1.6 }).bloque(46, 6, 26, zoc, { y: -26, r: 1.4 });
    corta(m, [[-22, 7], [22, 7], [0, 25]], 24, pared, { z: -12, bisel: 0.2 });
    // Dos aguas de teja con sus canales, el caballete y la chimenea.
    m.bloque(6.4, 14, 6.4, zoc, { x: 13, y: 22, z: -4, r: 1 }).bloque(8.6, 3, 8.6, CREMA, { x: 13, y: 29, z: -4, r: 1 });
    for (const s of [-1, 1]) m.en({ x: s * 13.6, y: 17.4, rz: s * -0.7 }, () => {
      m.bloque(36, 3.6, 33, teja2, { r: 1.4 });
      for (let i = 0; i < 6; i++) m.cil(2.7, 2.7, 36, i % 2 ? teja : teja2, { y: 1.8, z: -13.5 + i * 5.4, rz: PI / 2, n: 14 }).esfera(2.7, teja, { x: s * 18, y: 1.8, z: -13.5 + i * 5.4, n: 14 });
    });
    m.cil(2.6, 2.6, 34, teja, { y: 28, rx: PI / 2, n: 16 });
    // El letrero de madera donde va el número.
    m.bloque(33, 25, 3, MAD, { y: -10, z: 13, r: 2 }).bloque(28, 20, 2.4, tono === 3 ? '#e6ebf8' : '#fff9ea', { y: -10, z: 14.4, r: 1.6 });
    if (tono === 3) m.pon(new T.TorusGeometry(3.6, 1.5, 10, 24, PI * 1.3), '#53648c', { y: 13, z: 12.6, rz: 1.3 });
    else m.cil(4.2, 4.2, 1.4, ORO, { y: 13.4, z: 12.4, rx: PI / 2, n: 24 });
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) m.esfera(3.4, i % 2 ? '#3f8f4f' : '#4fa65c', { x: s * (18 + i * 2.6), y: -27 + (i % 2) * 2, z: 14 + i, n: 14 });
    return malla(m);
  },
  /** El emblema de la incursión: un planeta de noche, su anillo y el rayo. */
  incursion() {
    const m = new Modelo();
    m.esfera(17, (_x, y) => (y > 6 ? '#3d6f9e' : y > -3 ? '#28527f' : NOCHE), { n: 44 });
    m.pon(new T.TorusGeometry(25, 2.4, 12, 60), ORO, { rx: 1.25, ry: 0.35, sz: 0.4 });
    corta(m, [[8, 28], [-12, -2], [-1, -2], [-8, -27], [14, 6], [3, 6], [14, 28]], 5, '#6ff0de', { z: 15, bisel: 1 });
    return malla(m);
  },
  /** La esfera de un reloj, sin agujas: las pone la app. */
  reloj() {
    const m = new Modelo();
    m.torno([[0, -4], [25, -4], [27.6, -2], [28, 2], [26, 4.6], [23.4, 4.6], [22.4, 2], [0, 2]], (x, _y, z) => (Math.hypot(x, z) > 22.8 ? ORO : '#103945'), { rx: PI / 2, n: 64 });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI, l = i % 3 ? 2.4 : 5; m.bloque(i % 3 ? 1.5 : 2.6, l, 1.4, i % 3 ? '#e9c98a' : CREMA, { x: cos(a) * (20.4 - l / 2), y: sin(a) * (20.4 - l / 2), z: 2.6, rz: a - PI / 2, r: 0.5 }); }
    return malla(m);
  },
  /** Un periódico doblado: «Qué hay de nuevo» y las noticias. */
  periodico() {
    const m = new Modelo();
    m.en({ ry: -0.32, rz: 0.06 }, () => {
      m.bloque(46, 50, 3, '#e9dcc0', { x: 2, y: -1.4, z: -3, r: 1.2 }).bloque(46, 50, 3, '#fff9ec', { r: 1.2 });
      m.bloque(36, 6, 1.4, NOCHE, { y: 18, z: 1.6, r: 0.7 }).bloque(19, 17, 1.2, '#8fd0dc', { x: -8.6, y: 2.4, z: 1.4, r: 0.6 });
      monte(m, -8.6, -5.6, 1.6, 8);
      for (const y of [9, 4, -1, -5]) m.bloque(13, 2.4, 1.2, '#bcae92', { x: 11, y, z: 1.4, r: 0.6 });
      for (const y of [-11.6, -17.4]) m.bloque(36, 2.4, 1.2, '#bcae92', { y, z: 1.4, r: 0.6 });
    });
    return malla(m);
  },
  /** Dos hojas de calendario con la flecha hacia atrás: «Hace un año». */
  hace() {
    const m = new Modelo();
    m.en({ ry: -0.3, y: -1 }, () => {
      m.bloque(46, 44, 7, '#fff7e4', { r: 3.2 }).bloque(48, 13, 8.4, NARANJA, { y: 17, r: 3.2 });
      for (const x of [-12, 12]) m.tubo([[x, 17, 4], [x, 23, 6.4], [x, 28, 2], [x, 24, -3]], 2.1, CREMA, { n: 12, tramos: 24 });
      m.tubo(Array.from({ length: 16 }, (_, i) => { const a = 0.6 + (i / 15) * 4.6; return [cos(a) * 11, -6 + sin(a) * 11, 5]; }), 2.3, TEAL, { n: 12, tramos: 50 });
      corta(m, [[-9, 0], [9, 0], [0, 10]], 3.4, TEAL, { x: 9.4, y: 0.6, z: 3.4, rz: 0.7, bisel: 0.6 });
    });
    return malla(m);
  },
  /** Una lupa sobre una casita de papel: la revisión de la ubicación. */
  lupa() {
    const m = new Modelo();
    m.en({ rz: 0.72, ry: -0.2, x: -4, y: 5 }, () => {
      m.pon(new T.TorusGeometry(17, 3.4, 14, 56), ORO).cil(15.6, 15.6, 1.4, '#bfe9ee', { rx: PI / 2, n: 44 }).esfera(3.4, '#ffffff', { x: -6, y: 7, z: 1, sz: 0.3, sx: 1.6, rz: 0.7, n: 16 });
      m.cil(2.8, 2.8, 7, ORO2, { y: -22, n: 20 }).torno([[0, -47], [3.4, -46], [4.6, -41], [4.2, -30], [3.4, -26], [0, -25.6]], CUERO, { n: 26 });
    });
    return malla(m);
  },
  /** Una calculadora de mostrador. */
  calculadora() {
    const m = new Modelo();
    m.en({ ry: -0.34, rx: 0.04 }, () => {
      m.bloque(40, 54, 10, NARANJA, { r: 4.4 }).bloque(31, 12, 2, '#12323c', { y: 17, z: 4.8, r: 1.4 }).bloque(12, 3, 1, '#8df0d2', { x: 7, y: 17, z: 5.8, r: 0.6 });
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) m.bloque(8, 7.4, 4, i === 2 ? (j === 2 ? ROJO : TEAL) : CREMA, { x: -11 + i * 11, y: 3 - j * 10.4, z: 5.4, r: 1.8 });
    });
    return malla(m);
  },
  /** Un banderín en su asta. */
  banderin() {
    const m = new Modelo();
    m.cil(1.9, 1.9, 56, MADO, { x: -17, n: 16 }).esfera(3.6, ORO, { x: -17, y: 29, n: 18 });
    corta(m, [[-16, 26], [24, 21], [15, 11.5], [24, 3], [-16, -2]], 3, NARANJA, { bisel: 0.8, z: -1.5 });
    monte(m, -1, 4, 1.8, 9.6, { roca: CREMA });
    return malla(m);
  },
  /** La bolsa de los sats con su flecha: lo que entra (verde) y lo que sale (rojiza). */
  bolsa(sale = false) {
    const m = new Modelo(), c = sale ? '#e8674f' : '#3fae74';
    m.en({ x: -5, y: -6 }, () => {
      m.torno([[0, -21], [11, -21.2], ...new T.CatmullRomCurve3([[14, -20.8], [19, -17.6], [21.6, -10], [20.4, -2], [15.4, 5.6], [9.6, 10.8], [8, 14], [9.8, 18], [13, 21]].map(([x, y]) => new T.Vector3(x, y, 0))).getPoints(34).map((q) => [q.x, q.y]), [10, 21], [0, 17]], (_x, y) => (y > 13 ? '#2a9a98' : TEAL), { sz: 0.82, n: 44 });
      m.pon(new T.TorusGeometry(8.6, 2, 10, 34), ORO, { y: 13, rx: PI / 2, sy: 0.84 });
      m.en({ z: 15.4, y: -5 }, () => m.torno([[0, 0], [8.6, 0], [9.4, 1.2], [8.6, 2.6], [0, 2.6]], ORO, { rx: PI / 2, n: 36 }).en({ z: 3 }, () => be(m, 10.5)));
    });
    m.en({ x: 17, y: sale ? 12 : 13, z: 10, rz: sale ? 0 : PI }, () => corta(m, [[-4.6, -13], [4.6, -13], [4.6, 1], [11.4, 1], [0, 14], [-11.4, 1], [-4.6, 1]], 4.6, c, { bisel: 1, ry: 0 }));
    return malla(m);
  },
  /** Tres cubos unidos: la red. */
  cubos() {
    const m = new Modelo(), cubo = (x, y, z, s, c, d) => m.en({ x, y, z, rx: 0.5, ry: PI / 4 }, () => m.bloque(s, s, s, c, { r: s * 0.12 }).bloque(s * 0.62, s * 0.62, s * 1.06, d, { r: s * 0.06 }).bloque(s * 1.06, s * 0.62, s * 0.62, d, { r: s * 0.06 }));
    for (const s of [-1, 1]) m.tubo([[0, 10, -4], [s * 17, -14, -4]], 2.6, '#7fd0c4', { n: 10, tramos: 2 });
    m.tubo([[-17, -14, -4], [17, -14, -4]], 2.6, '#7fd0c4', { n: 10, tramos: 2 });
    cubo(0, 12, 2, 19, NARANJA, '#ffc06a'); cubo(-17, -13, 4, 16.5, TEAL, '#3ba6a2'); cubo(17, -13, 4, 16.5, TEAL, '#3ba6a2');
    return malla(m);
  },
  /** La montaña con su sol: el precio. */
  cumbre() {
    const m = new Modelo();
    m.esfera(9.6, '#ffb52e', { x: 13, y: 15, z: -8, n: 34 });
    monte(m, 8, -20, -2, 19, { roca: '#3b9c95' }); monte(m, -6, -21, 3, 24);
    m.bloque(60, 7, 14, '#c9742c', { y: -23, z: 3, r: 3 });
    return malla(m);
  },
  /** Una estrella dorada con sus destellos. */
  estrella() {
    const m = new Modelo();
    corta(m, estrella(23, 0.52), 7, ORO, { z: -3.5, bisel: 2.6, ry: -0.24 });
    corta(m, estrella(10, 0.52), 2, '#fff0b8', { x: 1, z: 5.4, bisel: 1, ry: -0.24 });
    for (const [x, y, r] of [[22, 20, 6], [-24, -15, 4.6]]) corta(m, estrella(r, 0.34, 4), 2, '#ffe9ae', { x, y, z: 2, bisel: 0.5 });
    return malla(m);
  },
  /** La luna con dos estrellas. */
  luna() {
    const m = new Modelo(), l = [];
    for (let i = 0; i <= 30; i++) { const a = 0.949 + (i / 30) * 4.385; l.push([cos(a) * 24, sin(a) * 24]); }
    for (let i = 30; i >= 0; i--) { const a = 1.38 + (i / 30) * 3.52; l.push([9.6 + cos(a) * 20, sin(a) * 20]); }
    corta(m, l, 7, '#ffdf8d', { x: 3, z: -3.5, bisel: 2.4 });
    for (const [x, y, r] of [[16, 8, 7.4], [22, -11, 4.8]]) corta(m, estrella(r, 0.42), 2.4, '#fff5cf', { x, y, bisel: 0.7 });
    return malla(m);
  },
  /** El sol a medio asomar sobre el agua: «Antes» y las luces del ocaso. */
  alba() {
    const m = new Modelo();
    m.en({ y: -6 }, () => {
      m.esfera(15.4, '#ffb52e', { y: 2, n: 40 });
      for (let i = 0; i < 7; i++) { const a = (i / 6) * PI; m.bloque(4.4, 8.6, 4.4, '#ffcf5a', { x: cos(a) * 24, y: 2 + sin(a) * 24, rz: a - PI / 2, r: 2.1 }); }
      m.bloque(58, 11, 22, '#2f8f98', { y: -7, r: 4.6 }).bloque(46, 9, 25, '#55b9b8', { x: 2, y: -14, z: 1, r: 4 });
      for (const [x, w] of [[-4, 17], [11, 9]]) m.bloque(w, 2.6, 2, '#ffe2a0', { x, y: -6, z: 11, r: 1 });
    });
    return malla(m);
  },
  /** Tres postales en abanico. */
  postales() {
    const m = new Modelo();
    for (const [i, rz, c, s] of [[0, 0.3, '#e8674f', '#ffd9a0'], [1, 0.04, '#5fb3ad', '#ffffff'], [2, -0.24, '#8fd0dc', '#ffc24a']]) m.en({ x: -7 + i * 7, y: -2 - Math.abs(i - 1) * 2, z: i * 4, rz }, () => {
      m.bloque(32, 42, 2.4, NIEVE, { r: 1.2 }).bloque(26, 27, 1.4, c, { y: 4.6, z: 1.2, r: 0.7 });
      m.esfera(4, s, { x: 6, y: 11, z: 1.8, sz: 0.3, n: 20 });
      monte(m, -1, -8.4, 1.8, 11);
      m.bloque(18, 2.2, 1, '#c9b48a', { x: -3, y: -15, z: 1.2, r: 0.5 });
    });
    return malla(m);
  },
  /** Una carpeta con sus hojas y la flecha de guardar. */
  carpeta() {
    const m = new Modelo();
    m.en({ ry: -0.3 }, () => {
      m.bloque(54, 38, 3, '#c9742c', { y: -1, z: -3, r: 1.6 }).bloque(22, 9, 3, '#c9742c', { x: -15, y: 19, z: -3, r: 1.6 });
      for (const [y, z, c] of [[7, -0.6, '#efe0bf'], [4.6, 1.2, CREMA]]) m.bloque(46, 36, 1, c, { y, z, r: 0.5 });
      m.en({ y: -20, z: 3, rx: 0.16 }, () => {
        m.bloque(56, 30, 3, ORO2, { y: 15, r: 1.8 }).bloque(56, 4, 3.6, ORO, { y: 28, r: 1.6 });
        corta(m, [[-3.4, 22], [3.4, 22], [3.4, 13], [9, 13], [0, 4.4], [-9, 13], [-3.4, 13]], 1.8, TEAL, { z: 1.4 });
      });
    });
    return malla(m);
  },
  /** La billetera de cuero, con su broche y dos billetes asomados. */
  cartera() {
    const m = new Modelo();
    m.en({ ry: -0.32, y: -3 }, () => {
      m.en({ x: -4, y: 15, rz: 0.1 }, () => m.bloque(40, 22, 1.4, '#8fcf9f', { r: 0.6 }).bloque(34, 16, 1.8, '#c4ecc8', { r: 0.6 })).en({ x: 3, y: 13, z: 2, rz: -0.07 }, () => m.bloque(42, 22, 1.4, '#6fb988', { r: 0.6 }));
      m.bloque(56, 38, 9, CUERO, { r: 4 }).bloque(56, 30, 3, '#a9643a', { y: -4, z: 5, r: 1.4 });
      for (let i = 0; i < 12; i++) m.bloque(2.6, 0.9, 0.8, '#f0c48c', { x: -24 + i * 4.3, y: 8.6, z: 6.6, r: 0.3 });
      m.bloque(21, 14, 5, '#74401f', { x: 19, y: -3, z: 7, r: 2.6 }).cil(3.8, 3.8, 2.4, ORO, { x: 15, y: -3, z: 10, rx: PI / 2, n: 26 });
    });
    return malla(m);
  },
  /** Un lápiz corto y gordo que acaba de escribir. */
  escribe() {
    const m = new Modelo();
    m.en({ rz: -0.72, x: 3, y: 4 }, () => {
      m.torno([[0, -27], [2.6, -21.6]], '#3a2c2c', { n: 16 }).torno([[2.6, -21.6], [6.8, -12.6]], '#f3d3a0', { n: 6 }).cil(6.8, 6.8, 29, ORO, { y: 2, n: 6 });
      for (const a of [0, 2, 4]) m.en({ ry: (a * PI) / 3 }, () => m.bloque(3.6, 29, 0.8, NARANJA, { y: 2, z: 5.9, r: 0.3 }));
      m.cil(7.2, 7.2, 5, '#c9d2d6', { y: 19, n: 26 }).cil(6.6, 6.2, 7, '#e8816f', { y: 24.6, n: 26 }).esfera(6.2, '#e8816f', { y: 27.6, sy: 0.5, n: 26 });
    });
    m.tubo([[-27, -22, 0], [-18, -18, 0], [-9, -24, 0], [2, -19.4, 0], [12, -23, 0]], 1.7, TEAL, { n: 10, tramos: 40 });
    return malla(m);
  },
  /** El mapa de bolsillo, medio desdoblado: la ladera, el lago, el camino por andar y el alfiler de la meta. */
  mapa() {
    const m = new Modelo(), W = 21, A = 0.66, dx = W * cos(A), dz = W * sin(A);
    // Tres hojas en zigzag: `u`, de 0 a 3, recorre el papel de lado a lado y da la x y la z de cada punto.
    const xz = (u) => { const i = Math.min(2, Math.floor(u)), f = u - i, z = (i % 2 ? 1 - f : f) * dz; return [(u - 1.5) * dx, z - dz / 2]; };
    m.en({ rz: 0.05, rx: -0.42, ry: 0.2 }, () => {
      for (let i = 0; i < 3; i++) {
        const [x, z] = xz(i + 0.5), ry = i % 2 ? A : -A;
        m.en({ x, z, ry }, () => {
          m.bloque(W + 0.6, 45, 1.6, CREMA, { r: 0.7 }).bloque(W - (i === 1 ? 0 : 2.4), 38, 0.9, i === 1 ? '#8cc26a' : '#7bb65f', { x: i === 0 ? 1.2 : i === 2 ? -1.2 : 0, z: 0.8, r: 0.3 });
          if (i === 0) m.esfera(6.4, '#58b6cf', { x: 1.2, y: -11.4, z: 0.9, sy: 0.9, sz: 0.12, n: 26 });
          if (i === 1) monte(m, -1, 1.4, 1.2, 8, { roca: TEAL });
          if (i === 2) for (const [px, py, s] of [[-5, -13, 1], [2.4, -15.4, 0.8]]) m.cil(3.5 * s, 0, 8 * s, TEAL2, { x: px, y: py, z: 1.6, sz: 0.4, n: 14 });
        });
      }
      const sobre = (u, y, h = 1.6) => { const [x, z] = xz(u); return [x, y, z + h]; };
      const camino = [[0.2, -1.6], [0.6, 1.2], [0.96, -3.4], [1.4, -9.6], [1.8, -7], [2.05, -2.6], [2.3, 1.6], [2.44, 6]];
      for (let k = 0; k < camino.length - 1; k++) {
        const [u0, y0] = camino[k], [u1, y1] = camino[k + 1], q = (f) => sobre(u0 + (u1 - u0) * f, y0 + (y1 - y0) * f, 1.9);
        m.tubo([q(0.14), q(0.8)], 1.25, NARANJA, { n: 8, tramos: 1 });
      }
      const [px, , pz] = sobre(2.46, 0);
      m.cil(0.9, 0.5, 9, '#d8dde0', { x: px, y: 11.6, z: pz + 2.4, rx: 0.5, n: 12 }).esfera(4.6, ROJO, { x: px, y: 16.4, z: pz + 5, n: 26 });
    });
    return malla(m);
  },
  /** El farol del cumpleaños: el vidrio va limpio, porque encima lleva la inicial. */
  /** (520) El letrero del prado, con su farolito. */
  flechas() {
    const { obra, luz } = formaPoste(), g = new T.Group(), a = malla(obra);
    a.add(new T.Mesh(luz.geometria(), new T.MeshBasicMaterial({ vertexColors: true })));
    a.scale.setScalar(0.56);
    a.position.set(-5, -28, 0);
    return g.add(a);
  },
  farolillo() {
    const m = new Modelo(), v = new Modelo(), H = '#2b3f4c';
    m.torno([[0, -27], [15, -27], [16, -25], [14, -21], [12, -20], [0, -20]], H, { n: 8 }).torno([[12.4, 12], [16, 12.6], [16.4, 14.4], [6, 23], [4.6, 26], [0, 27]], H, { n: 8 }).pon(new T.TorusGeometry(4.4, 1.3, 10, 24), ORO, { y: 30 });
    for (let i = 0; i < 8; i++) { const a = ((i + 0.5) * PI) / 4; m.tubo([[cos(a) * 12.6, -20, sin(a) * 12.6], [cos(a) * 13.4, 12.6, sin(a) * 13.4]], 1.15, ORO2, { n: 8, tramos: 1 }); }
    v.torno([[0, -20], [11.8, -20], [12.6, 12.4], [0, 12.4]], ['#ffdf8e', '#fff3c4'], { n: 8, ry: PI / 8 });
    const g = malla(m);
    g.add(new T.Mesh(v.geometria(), new T.MeshBasicMaterial({ vertexColors: true })));
    return g;
  },
};
