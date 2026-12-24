// Lo que sale a la plaza el resto del año: los paraguas de la lluvia, el brasero, las piscuchas, los banderines, la piñata, la alfombra de
// aserrín, el puesto de pupusas y lo que vuela en la fiesta de una meta. En la mano, en medidas de oso; en la plaza, en metros.
import * as T from 'three';
import { halos } from './camino.js';
import { arma, enCapa, vapor } from './enseres.js';
import { mate, U } from './materiales.js';
import { regalo } from './navidad.js';
import { PISO } from './pueblo.js';
import { mezcla, Modelo, semilla } from './util.js';

const ROJO = '#e0493c', ORO = '#ffc53a', VERDE = '#3fae6a', AZUL = '#3f7fd0', CREMA = '#fff4de', MAD = '#8a5230', TEAL = '#1c9c9c', NARANJA = '#f58220', PI = Math.PI, { sin, cos } = Math;
const FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
/** Una lámina que se ve por los dos lados: `f(u, v)` da su punto; `color(u, v)`, su tono. */
export function lamina(m, nu, nv, f, color, grueso = 0.4) {
  const g = new T.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position, c = new Float32Array(p.count * 3), k = new T.Color(), q = [];
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = p.getY(i) + 0.5; q.push(f(u, v)); k.set(typeof color === 'string' ? color : color(u, v)).toArray(c, i * 3); }
  q.forEach((x, i) => p.setXYZ(i, ...x));
  g.computeVertexNormals();
  const d = g.clone(), ix = d.index.array, n = g.attributes.normal;
  for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
  for (let i = 0; i < p.count; i++) d.attributes.position.setXYZ(i, p.getX(i) - n.getX(i) * grueso, p.getY(i) - n.getY(i) * grueso, p.getZ(i) - n.getZ(i) * grueso);
  d.computeVertexNormals();
  m.pon(g, c).pon(d, c);
}

// ── En la mano ──
export const EN_MANO_ANO = {
  /** El paraguas: el palo sube inclinado hacia la cabeza y la tela se abre encima. */
  paraguas(a = ROJO, b = CREMA) {
    return (lado) => {
      const m = new Modelo(), N = 8;
      m.en({ rz: 0.2 * lado, rx: -0.2 }, () => {
        m.cil(1.1, 1.1, 92, MAD, { y: 32, n: 10 }).tubo([[0, -13, 0], [0, -18, 0], [-3.4, -21, 0], [-6.6, -17.6, 0]], 1.7, '#5f3517', { n: 8, tramos: 10 }).cil(1, 0.3, 7, ORO, { y: 80, n: 8 });
        for (let i = 0; i < N; i++) {
          const a0 = (i * 2 * PI) / N, a1 = ((i + 1) * 2 * PI) / N;
          lamina(m, 6, 8, (u, v) => { const an = mezcla(a0, a1, u), q = 1 - v, th = q * 1.2, r = 52 * sin(th) / sin(1.2) * (1 - 0.05 * sin(PI * u) * q), y = 78 - 27 * (1 - cos(th)) / (1 - cos(1.2)) + sin(PI * u) * 3.4 * q ** 3; return [cos(an) * r, y, -sin(an) * r]; }, i % 2 ? a : b, 0.5);
          m.tubo([[0, 58, 0], [cos(a0) * 24, 70, -sin(a0) * 24]], 0.5, '#6b6f78', { n: 5, tramos: 1, tapas: false });
        }
      });
      return enCapa(arma(m));
    };
  },
  /** La palma del Domingo de Ramos, trenzada. */
  palma() {
    const m = new Modelo();
    m.en({ rz: -0.5, rx: 0.1, s: 0.92 }, () => {
      m.tubo([[0, -8, 0], [0, 30, 0], [1, 74, 1]], (t) => 1.9 - 1.1 * t, '#b9a94e', { n: 7, tramos: 12 });
      for (let i = 0; i < 26; i++) for (const k of [-1, 1]) {
        const y = 14 + i * 2.4, l = 17 * sin(PI * (0.16 + (i / 26) * 0.8)) + 4;
        m.en({ y, rz: k * -(0.62 - i * 0.008), z: k * 0.4 }, () => m.pon(new T.ConeGeometry(1.5, l, 4), i % 2 ? '#8fb145' : '#b3c65a', { y: l / 2, sz: 0.3 }));
      }
      m.bloque(5, 3.4, 4, ROJO, { y: 12, r: 1 });
    });
    return enCapa(arma(m));
  },
  /** Un ramo de flores en su papel. */
  ramo(...tonos) {
    return () => {
      const m = new Modelo(), az = semilla(tonos.length * 7 + 3);
      m.en({ rx: 0.3 }, () => {
        lamina(m, 22, 4, (u, v) => { const a = u * 2 * PI, r = mezcla(2.4, 12.5 + 1.2 * sin(a * 7), v); return [sin(a) * r, -9 + v * 24, cos(a) * r]; }, (_u, v) => (v > 0.86 ? '#ffffff' : '#ffe9cf'), 0.5);
        m.torno([[2.6, -2], [4, -1], [4, 1.4], [2.8, 2.4]], tonos[0], { y: -2, n: 14 });
        for (let i = 0; i < 13; i++) {
          const a = i * 2.4, r = Math.sqrt(i / 13) * 11.5, x = cos(a) * r, z = sin(a) * r, y = 17 + (1 - r / 12) * 6 + az() * 1.6, c = tonos[i % tonos.length];
          for (let k = 0; k < 5; k++) m.esfera(2.5, c, { x: x + cos(k * 1.257) * 2.5, y, z: z + sin(k * 1.257) * 2.5, sy: 0.6, n: 7 });
          m.esfera(1.7, ORO, { x, y: y + 1.1, z, n: 7 });
        }
        for (let i = 0; i < 9; i++) { const a = i * 0.7; m.pon(new T.SphereGeometry(1, 6, 5), '#4f9a56', { x: cos(a) * 12.5, y: 15.5, z: sin(a) * 12.5, sx: 4.6, sy: 0.9, sz: 2, ry: -a, rz: 0.4 }); }
      });
      return enCapa(arma(m));
    };
  },
  /** El elote loco: en su palito, con queso y salsa. */
  elote() {
    const m = new Modelo(), R = 5.4;
    m.cil(1.1, 1.1, 22, '#e8c48a', { y: 0, n: 7 });
    m.torno([[0, 9], [3.6, 9.4], [R, 14], [R, 27], [3.8, 34], [0, 36.4]], '#ffd35a', { n: 18 });
    for (let j = 0; j < 9; j++) for (let i = 0; i < 11; i++) { const a = i * 0.571 + (j % 2) * 0.285, y = 12.4 + j * 2.5, r = R * (j > 6 ? 1.0 - (j - 6) * 0.12 : 0.98); m.esfera(1.42, j % 3 ? '#ffcf4a' : '#ffdf7d', { x: cos(a) * r, y, z: sin(a) * r, sy: 0.86, n: 6 }); }
    m.tubo(Array.from({ length: 16 }, (_, i) => [cos(i * 1.15) * 6.6, 12 + i * 1.35, sin(i * 1.15) * 6.6]), 0.95, '#c33a22', { n: 6, tramos: 60 });
    for (let i = 0; i < 26; i++) m.caja(1.3, 1.3, 1.3, '#fffdf4', { x: cos(i * 2.4) * 6.5, y: 12 + i * 0.86, z: sin(i * 2.4) * 6.5, ry: i, rz: i * 0.7 });
    return enCapa(arma(m));
  },
  /** Una banderita de papel en su varita. */
  banderita(a = AZUL, b = '#ffffff') {
    return (lado) => {
      const m = new Modelo();
      m.en({ rz: -0.24 * lado }, () => {
        m.cil(0.9, 0.9, 52, '#e8d3a8', { y: 16, n: 7 }).esfera(1.7, ORO, { y: 43, n: 8 });
        lamina(m, 12, 9, (u, v) => [lado * (0.6 + u * 25), 24 + v * 17 - u * u * 1.4, 2.2 * sin(u * 5.6) * u], (_u, v) => (v > 0.34 && v < 0.67 ? b : a), 0.3);
      });
      return enCapa(arma(m));
    };
  },
  /** La antorcha del 14 de septiembre. */
  antorcha() {
    const m = new Modelo(), v = new Modelo();
    m.en({ rz: -0.16 }, () => v.en({ rz: -0.16 }, () => {
      m.torno([[0, -14], [1.7, -14], [2.4, 16], [6.4, 22], [7.4, 27], [6.2, 28], [0, 27]], (_x, y) => (y > 20 ? '#e9ae3c' : MAD), { n: 16 });
      v.torno([[0, 26], [5, 28], [6, 34], [3.6, 43], [1.2, 51], [0, 55]], '#ff9a34', { n: 14 }).torno([[0, 27], [2.8, 29], [3.2, 34], [1.4, 42], [0, 46]], '#ffe58a', { z: 3.6, n: 12 });
    }));
    const G = arma(m, v);
    G.add(halos([[6, 38, 4, 1.7]], '#ff9a3a', 0.7));
    return enCapa(G);
  },
  /** El palo de la piñata, con sus listones. */
  garrote() {
    const m = new Modelo();
    m.en({ rz: 0.5, rx: 0.34 }, () => {
      m.cil(2, 2.4, 78, '#d8a25e', { y: 27, n: 10 });
      for (let i = 0; i < 6; i++) m.cil(2.5, 2.6, 5.5, [ROJO, ORO, TEAL][i % 3], { y: 26 + i * 6.4, n: 10 });
    });
    return enCapa(arma(m));
  },
  /** El carrete de la piscucha; de `punta` sale el hilo. */
  carrete() {
    const m = new Modelo(), G = new T.Group(), p = new T.Object3D();
    m.cil(2.2, 2.2, 15, '#c98d4b', { y: 0, n: 10 }).cil(4.6, 4.6, 7, '#fff4de', { y: 1, n: 14 });
    for (const y of [-3.4, 5.4]) m.cil(6, 6, 1.6, ROJO, { y, n: 16 });
    p.position.set(0, 6, 4);
    G.add(arma(m), p);
    enCapa(G).userData.punta = p;
    return G;
  },
  /** Una rebanada de pizza, de la del 22 de mayo. */
  rebanada() {
    const m = new Modelo(), f = new T.Shape();
    f.moveTo(0, -13).lineTo(9, 9).quadraticCurveTo(0, 13, -9, 9).closePath();
    m.en({ y: 13, z: 2, rx: -0.25 }, () => {
      m.placa(f, 2, '#e9b45e', { bisel: 0.5 }).en({ z: 2.2, s: 0.86, y: -0.6 }, () => m.placa(f, 0.7, '#ffd25c', { bisel: 0.3 }));
      m.tubo([[-9.4, 9.4, 1.4], [0, 12.6, 1.4], [9.4, 9.4, 1.4]], 2.1, '#c98a3e', { n: 9, tramos: 14 });
      for (const [x, y, r] of [[-2.6, 5, 2.6], [3.4, 2.6, 2.4], [-0.4, -3.6, 2]]) m.cil(r, r, 1.1, '#c9402c', { x, y, z: 3.6, rx: PI / 2, n: 14 });
      for (const [x, y] of [[2, 7], [-3.4, 0], [1.6, -1.4]]) m.pon(new T.SphereGeometry(1, 6, 5), '#4f9a56', { x, y, z: 3.7, sx: 1.5, sy: 0.8, sz: 0.4, rz: x });
    });
    return enCapa(arma(m));
  },
  /** La regadera y la pala del Día del Árbol. */
  regadera() {
    const m = new Modelo();
    m.en({ y: -8, z: 6 }, () => {
      m.torno([[0, -9], [9, -9], [9.6, -7], [8.6, 7], [7.6, 8], [0, 8]], TEAL, { n: 22 }).tubo([[0, -4, 8], [0, 0, 17], [0, 7, 25]], (t) => 2.5 - t, TEAL, { n: 9, tramos: 12 }).torno([[1.4, 0], [4.6, 3.4], [4.4, 4.4], [0, 4.4]], '#127d7d', { y: 7, z: 25, rx: 0.8, n: 14 });
      m.tubo([[0, 6, -7], [0, 15, -6], [0, 15.6, 3], [0, 8, 6.6]], 1.5, '#127d7d', { n: 8, tramos: 18 });
    });
    return enCapa(arma(m));
  },
  pala() {
    const m = new Modelo();
    m.en({ rx: -0.18, rz: -0.3 }, () => {
      m.cil(1.5, 1.5, 62, '#c98d4b', { y: -4, n: 9 }).tubo([[-5, 28, 0], [0, 26, 0], [5, 28, 0]], 1.7, '#8a5230', { n: 7, tramos: 8 });
      const f = new T.Shape();
      f.moveTo(-6.6, 0).lineTo(6.6, 0).lineTo(6.6, -9).quadraticCurveTo(5, -16, 0, -18.6).quadraticCurveTo(-5, -16, -6.6, -9).closePath();
      m.en({ y: -33 }, () => m.placa(f, 1.4, '#8f99a6', { bisel: 0.4 }));
    });
    return enCapa(arma(m));
  },
  /** El ayote con luz dentro de la noche de la calabiuza. */
  ayote() {
    const m = new Modelo(), v = new Modelo(), y0 = -21;
    m.tubo([[-9, y0 + 9, 0], [-6, -3, 0], [0, 3, 0], [6, -3, 0], [9, y0 + 9, 0]], 0.7, '#6b3a20', { n: 6, tramos: 18 });
    for (let i = 0; i < 10; i++) { const a = i * 0.6283; m.pon(new T.SphereGeometry(1, 12, 10), i % 2 ? '#ef7d22' : '#f58d30', { x: cos(a) * 5.4, y: y0, z: sin(a) * 5.4, sx: 6.6, sy: 9.4, sz: 6.6 }); }
    m.tubo([[0, y0 + 8, 0], [0.6, y0 + 12.6, 0], [3, y0 + 14.6, 0.6]], 1.7, '#5f8a3c', { n: 7, tramos: 8 });
    const cara = (pts, z = 11.4) => { const f = new T.Shape(); pts.forEach(([x, y], i) => (i ? f.lineTo(x, y) : f.moveTo(x, y))); v.en({ y: y0, z }, () => v.placa(f, 1.2, '#ffd257')); };
    cara([[-6.6, 1], [-2, 1], [-4.2, 5.6]]); cara([[2, 1], [6.6, 1], [4.2, 5.6]]); cara([[-6.4, -2], [-3.4, -3.4], [-2, -2.2], [0, -3.8], [2, -2.2], [3.4, -3.4], [6.4, -2], [3.4, -6.8], [-3.4, -6.8]]);
    const G = arma(m, v);
    G.add(halos([[0, y0, 13, 1.5]], '#ff9a34', 0.62));
    return enCapa(G);
  },
  /** El rastrillo de madera con el que se mueve el café. */
  rastrillo() {
    const m = new Modelo();
    m.en({ rx: -0.2, rz: -0.34 }, () => {
      m.cil(1.4, 1.4, 60, '#c98d4b', { y: -12, n: 8 }).bloque(26, 3.4, 3, '#a8703a', { y: -42, r: 1 });
      for (let i = 0; i < 8; i++) m.cil(0.9, 0.6, 6, '#8a5230', { x: -11.4 + i * 3.26, y: -45.6, z: 1, rx: -0.3, n: 6 });
    });
    return enCapa(arma(m));
  },
  /** Mango en palito, con su chile. */
  mango() {
    const m = new Modelo();
    m.cil(0.9, 0.9, 30, '#e8c48a', { y: 3, n: 8 }).torno([[0, 8], [5, 9.4], [7.8, 14], [7.4, 21], [4.6, 27.4], [0, 29.4]], (x, y, z) => { const a = Math.atan2(x, z) * 5 + y * 0.35; return y > 23.6 + 1.6 * sin(a) ? '#c8442c' : sin(a) > 0.55 ? '#f2a51e' : '#ffc53a'; }, { n: 22 });
    for (let i = 0; i < 5; i++) m.en({ ry: i * 1.257 + 0.3, rz: 0 }, () => m.tubo([[0, 11, 7.4], [1.6, 17, 8.3], [0.6, 23, 6.6]], 1.25, '#ffd75e', { n: 6, tramos: 8 }));
    return enCapa(arma(m));
  },
  /** El soplador de palma de la abuela: tejido en redondo, con el borde trenzado y su mango. */
  soplador() {
    const m = new Modelo(), F = 0.13, G = -0.5;
    m.en({ ry: G }, () => {
    m.cil(1.15, 0.95, 22, '#b98147', { y: 6, n: 8 });
    m.en({ y: 28, sz: 0.09 }, () => m.esfera(14.5, '#e6cf94', { n: 30 }));
    m.pon(new T.TorusGeometry(14.2, 1.15, 8, 40), '#c9a45c', { y: 28 });
    // El tejido: tiras que van y vienen.
    for (let i = -3; i <= 3; i++) for (const c of [-1, 1]) { const w = Math.sqrt(Math.max(0, 13.4 ** 2 - (i * 3.7) ** 2)); m.sin(() => m.tubo([[i * 3.7, 28 - w, (1.3 + F) * c], [i * 3.7, 28, 1.75 * c], [i * 3.7, 28 + w, (1.3 + F) * c]], 0.42, '#c9a45c', { n: 5, tramos: 8 }).tubo([[-w, 28 + i * 3.7, (1.3 + F) * c], [0, 28 + i * 3.7, 1.75 * c], [w, 28 + i * 3.7, (1.3 + F) * c]], 0.42, '#d8bb78', { n: 5, tramos: 8 })); }
    m.bloque(3.4, 7, 2.6, '#c0392b', { y: 14.6, r: 0.8 });
    });
    return enCapa(arma(m));
  },
  /** Un globo solo, con su hilo. */
  globo(c = ROJO) {
    return (lado) => {
      const m = new Modelo(), x = 9 * lado, y = 66;
      m.torno([[0, -17], [2.2, -15.6], [5.4, -12.6], [8.6, -8.4], [11.2, -3.4], [12.6, 1.4], [12.8, 5], [12, 8.6], [10.2, 11.6], [7.4, 14], [3.9, 15.5], [0, 16]], c, { x, y, n: 30 }).cil(2.6, 0.7, 2.6, c, { x, y: y - 17.6, n: 10 }).esfera(1, '#ffffff', { x: x - 6.4, y: y + 7, z: 8.2, sx: 1.6, sy: 3.4, sz: 1, rz: -0.5, n: 10 }).tubo([[0, -7, 0], [1.5 * lado, 14, 1], [6 * lado, 32, 0], [x, y - 18, 0]], 0.5, '#5a3320', { n: 5, tramos: 12 });
      return enCapa(arma(m));
    };
  },
  /** Una paleta de hielo. */
  paleta(a = '#e8505a', b = '#ffb0a0') {
    return () => {
      const m = new Modelo();
      m.bloque(2.6, 15, 1.4, '#e8c48a', { y: 1, r: 0.6 }).bloque(10.6, 20, 5, (_x, y) => (y > 3 ? a : b), { y: 18, r: 2.4 });
      for (const x of [-2.4, 2.4]) m.bloque(1.5, 12.5, 5.5, b, { x, y: 18.6, r: 0.7 });
      return enCapa(arma(m));
    };
  },
  /** Una tarjeta con su corazón, para el Día de la Amistad. */
  tarjeta(c = ROJO) {
    return () => {
      const m = new Modelo(), f = new T.Shape();
      CORAZON.forEach(([x, y], i) => (i ? f.lineTo(x * 17, (y + 0.3) * 17) : f.moveTo(x * 17, (y + 0.3) * 17)));
      m.en({ y: 8, z: 3, rx: -0.2 }, () => m.bloque(17, 20, 1.4, '#fff8ea', { r: 0.6 }).en({ z: 0.9 }, () => m.placa(f, 0.9, c, { bisel: 0.3 })));
      return enCapa(arma(m));
    };
  },
  /** Un libro abierto, el de los cuentos. */
  libro() {
    const m = new Modelo();
    for (const k of [-1, 1]) m.en({ x: -12, rx: -0.95, rz: 0.2 * k }, () => m.bloque(16, 1.4, 21, '#b3322e', { x: 8 * k, y: -1.2, r: 0.5 }).bloque(14.6, 2, 19.4, '#fff8ea', { x: 7.6 * k, y: 0.4, r: 0.6 }));
    return enCapa(arma(m));
  },
};
/** El tambor que se cuelga por delante; va en el cuerpo del osito. */
export function tambor() {
  const m = new Modelo();
  m.en({ y: 27, z: 37, rx: 0.16 }, () => {
    m.cil(16, 16, 17, '#2f6fc0', { n: 26 }).cil(17, 17, 2.4, '#ffffff', { y: 8, n: 26 }).cil(17, 17, 2.4, '#ffffff', { y: -8, n: 26 }).cil(15.4, 15.4, 1.4, '#fff6e2', { y: 9.4, n: 26 });
    for (let i = 0; i < 9; i++) { const a = i * 0.698; for (const k of [-1, 1]) m.tubo([[cos(a) * 16.6, 7, sin(a) * 16.6], [cos(a + 0.349 * k) * 16.6, -7, sin(a + 0.349 * k) * 16.6]], 0.6, ORO, { n: 5, tramos: 2 }); }
  });
  for (const k of [-1, 1]) m.tubo([[15 * k, 33, 33], [19 * k, 42, 19], [14 * k, 50, 8]], 1.4, '#ffffff', { n: 6, tramos: 10 });
  return enCapa(arma(m));
}

// ── En la plaza ──
/** El brasero: un aro de ladrillo con su leña y su fuego, y la cafetera al lado. */
export function brasero() {
  const m = new Modelo(), v = new Modelo();
  for (let j = 0; j < 3; j++) for (let i = 0; i < 14; i++) { const a = (i + (j % 2) * 0.5) * 0.4488; m.bloque(0.5, 0.22, 0.34, ['#c0673f', '#b15a36', '#cf7a4e', '#a85231'][(i * 3 + j) % 4], { x: sin(a) * 1.05, y: 0.12 + j * 0.225, z: cos(a) * 1.05, ry: a, r: 0.04 }); }
  m.torno([[0.78, 0.66], [1.24, 0.66], [1.26, 0.74], [1.2, 0.78], [0.8, 0.78]], '#d9c4a2', { n: 30 });
  for (let i = 0; i < 6; i++) m.cil(0.1, 0.12, 1.3, i % 2 ? '#6b4022' : '#7d4d2a', { x: sin(i * 1.047) * 0.3, y: 0.66, z: cos(i * 1.047) * 0.3, rz: 0.9, ry: i * 1.047 + 1.57, n: 8 });
  for (let i = 0; i < 12; i++) v.pon(new T.DodecahedronGeometry(0.12 + (i % 3) * 0.03, 0), i % 2 ? '#ff7a2c' : '#ffc04a', { x: sin(i * 2.4) * 0.14 * i ** 0.6, y: 0.6, z: cos(i * 2.4) * 0.14 * i ** 0.6 });
  // La cafetera de peltre, arrimada al calor.
  m.en({ x: 1.72, z: 0.5 }, () => {
    m.torno([[0, 0], [0.36, 0], [0.38, 0.08], [0.26, 0.62], [0.2, 0.68], [0.22, 0.72], [0, 0.82]], '#2f6fb0', { n: 22 }).esfera(0.06, CREMA, { y: 0.86, n: 8 }).tubo([[0.3, 0.24, 0], [0.5, 0.4, 0], [0.56, 0.62, 0]], (t) => 0.075 - 0.03 * t, '#2f6fb0', { n: 8, tramos: 10 });
    m.pon(new T.TorusGeometry(0.2, 0.035, 7, 18, PI), '#2f6fb0', { x: -0.28, y: 0.36, rz: PI / 2 });
  });
  const G = arma(m, v);
  G.add(fuego(0, 0.62, 0), halos([[0, 1.0, 0.5, 3]], '#ff8a3a', 0.55), vapor(1.9, 0.8, 0.5, 5));
  return enCapa(G);
}
/** Llamas dibujadas: tres lenguas que ondean. */
export function fuego(x, y, z, k = 1) {
  const m = new T.Mesh(new T.PlaneGeometry(1.7 * k, 1.9 * k).translate(0, 0.85 * k, 0), new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, uDe: { value: new T.Vector3(x, y, z) } },
    // Siempre de cara a quien mira, pero de pie.
    vertexShader: 'uniform vec3 uDe; varying vec2 vQ; void main(){ vQ = uv; vec3 c = (modelMatrix*vec4(uDe, 1.)).xyz, l = normalize(vec3(viewMatrix[0][0], 0., viewMatrix[2][0])); gl_Position = projectionMatrix*viewMatrix*vec4(c + l*position.x + vec3(0., position.y, 0.), 1.); }',
    fragmentShader: `varying vec2 vQ; uniform float uTiempo;
      float lengua(vec2 p, float w, float h, float s){ p.x += sin(p.y*5. - uTiempo*5.2 + s)*.07*p.y + sin(p.y*9. - uTiempo*8. + s*2.)*.03*p.y; float y = p.y/h, a = w*sqrt(max(1. - y, 0.))*(.55 + .45*sin(min(y, 1.)*2.6 + .5)); return smoothstep(.03, -.03, abs(p.x) - a)*step(0., y); }
      void main(){ vec2 p = vec2((vQ.x - .5)*1.7, vQ.y*1.9); float v = sin(uTiempo*3.1)*.08;
        float a = max(max(lengua(p, .46, 1.35 + v, 0.), lengua(p - vec2(.3, 0.), .24, .85 - v, 2.)), lengua(p + vec2(.3, 0.), .26, .95 + v, 4.));
        float b = max(lengua(p, .29, .9 + v, 0.), lengua(p - vec2(.27, 0.), .13, .5 - v, 2.)), c = lengua(p, .15, .5 + v, 0.);
        vec3 k = mix(vec3(1.,.38,.10), vec3(1.,.66,.16), b); k = mix(k, vec3(1.,.93,.62), c); gl_FragColor = vec4(k, a*.95); ${FIN} }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 19;
  return m;
}
const CORAZON = Array.from({ length: 18 }, (_, i) => { const a = -(i / 18) * 2 * PI; return [0.024 * 16 * sin(a) ** 3, -0.3 + 0.024 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a))]; });
/** Banderines que cruzan la plaza y se mecen. `tiras` = [[desde, hasta, cuánto cuelga]]. */
export function banderines(tonos, tiras, { picado = false, corazon = false } = {}) {
  const p = [], n = [], c = [], w = [], ix = [], k = new T.Color(), cuerda = new Modelo();
  let i = 0;
  for (const [a, b, cae] of tiras) {
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]), N = Math.round(L / 0.82), dx = (b[0] - a[0]) / L, dz = (b[2] - a[2]) / L, en = (t) => [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - cae * 4 * t * (1 - t), mezcla(a[2], b[2], t)];
    cuerda.tubo(Array.from({ length: 13 }, (_, j) => en(j / 12)), 0.022, '#fff4de', { n: 4, tramos: 24, tapas: false });
    for (let j = 0; j < N; j++, i++) {
      const [x, y, z] = en((j + 0.5) / N), W = 0.31, H = picado ? 0.62 : 0.74, base = p.length / 3, tono = tonos[i % tonos.length], forma = corazon ? CORAZON : picado ? [[-W, 0], [W, 0], [W, -H], [W * 0.5, -H * 0.86], [0, -H], [-W * 0.5, -H * 0.86], [-W, -H]] : [[-W, 0], [W, 0], [W * 0.1, -H], [-W * 0.1, -H]];
      for (const [u, v] of forma) { p.push(x + dx * u, y + v, z + dz * u); n.push(-dz, 0, dx); w.push(-v, i * 1.7, dx); k.set(tono).toArray(c, c.length); }
      for (let q = 1; q < forma.length - 1; q++) ix.push(base, base + q + 1, base + q);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3));
  g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n), 3));
  g.setAttribute('color', new T.BufferAttribute(new Float32Array(c), 3));
  g.setAttribute('cuelga', new T.BufferAttribute(new Float32Array(w), 3));
  g.setIndex(ix);
  const tela = new T.Mesh(g, mate({ side: T.DoubleSide }, {
    seco: true, cabezaV: 'attribute vec3 cuelga; uniform float uViento;', vertice: 'float vaiven = (sin(uTiempo*2.1 + cuelga.y) + .5*sin(uTiempo*3.7 + cuelga.y*1.9))*cuelga.x*(.20 + .34*uViento); transformed.z += vaiven*cuelga.z; transformed.y += abs(vaiven)*.2;',
    brillo: 'outgoingLight = max(outgoingLight, diffuseColor.rgb*mix(.66, .42, uNoche)) + diffuseColor.rgb*uFaroles*vec3(.34,.25,.12);',
  })), G = arma(cuerda, null, null, false);
  G.add(tela);
  return enCapa(G);
}
/** Dónde cuelgan: de farol a farol, por encima de la gente, y dos que cruzan la plaza hacia delante. */
const Y = PISO + 4.55;
export const TIRAS = [
  [[-55.6, Y, 107.5], [-47.6, Y, 95.6], 0.55], [[-47.6, Y, 95.6], [-36.9, Y, 95.7], 0.5], [[-36.9, Y, 95.7], [-29.1, Y, 95.6], 0.45], [[-29.1, Y, 95.6], [-22.4, Y, 97.3], 0.4], [[-22.4, Y, 97.3], [-19.2, Y, 105.4], 0.45],
];

/** La piscucha: rombo de papel de dos colores, con su cola de lacitos. */
export function piscucha(a = ROJO, b = ORO) {
  const m = new Modelo(), R = 1.05, P = [[0, 1.3], [R, 0.25], [0, -1.35], [-R, 0.25]];
  for (let i = 0; i < 4; i++) {
    const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % 4], c = i % 2 ? b : a;
    lamina(m, 4, 4, (u, v) => { const x = mezcla(0, mezcla(x0, x1, u), v), y = mezcla(0.25, mezcla(y0, y1, u), v); return [x, y, 0.12 * (1 - v)]; }, c, 0.02);
  }
  m.tubo([[0, 1.32, 0.05], [0, -1.36, 0.05]], 0.03, MAD, { n: 5, tramos: 1 }).tubo([[-R, 0.25, 0.02], [0, 0.32, 0.14], [R, 0.25, 0.02]], 0.03, MAD, { n: 5, tramos: 6 });
  const G = arma(m), cola = new T.Group();
  for (let i = 0; i < 6; i++) {
    const q = new Modelo();
    for (const k of [-1, 1]) q.pon(new T.ConeGeometry(0.14, 0.3, 4), [ROJO, ORO, TEAL][i % 3], { x: 0.15 * k, rz: (k * PI) / 2 });
    q.esfera(0.06, CREMA, { n: 6 });
    const l = arma(q);
    cola.add(l);
  }
  cola.position.y = -1.35;
  G.add(cola);
  G.userData.cola = cola;
  return enCapa(G);
}
/** El hilo que va de una mano a la piscucha, con su comba. `tiende(a, b)` lo pone cada cuadro. */
export function hilo() {
  const N = 24, p = new Float32Array((N + 1) * 6), ix = [];
  for (let i = 0; i <= N; i++) for (const s of [0, 1]) p.set([i / N, s ? 1 : -1, 0], (i * 2 + s) * 3);
  for (let i = 0; i < N; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  const g = new T.BufferGeometry(), a = { value: new T.Vector3() }, b = { value: new T.Vector3() };
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  g.setIndex(ix);
  const m = new T.Mesh(g, new T.ShaderMaterial({
    side: T.DoubleSide, transparent: true, uniforms: { ...U, uA: a, uB: b },
    vertexShader: 'uniform vec3 uA, uB; void main(){ float t = position.x; vec3 p = mix(uA, uB, t) - vec3(0., 1., 0.)*4.*t*(1. - t)*distance(uA, uB)*.055; vec4 q = projectionMatrix*viewMatrix*vec4(p, 1.); q.x += position.y*.00055*q.w; gl_Position = q; }',
    fragmentShader: `uniform float uNoche; void main(){ gl_FragColor = vec4(mix(vec3(1.,.99,.95), vec3(.7,.75,.9), uNoche), .85); ${FIN} }`,
  }));
  m.frustumCulled = false;
  m.userData.tiende = (x, y) => { a.value.copy(x); b.value.copy(y); };
  return enCapa(m);
}
/** El arco de la piñata, con su cuerda; la estrella cuelga de `userData.cuelga`. */
export function pinata() {
  const m = new Modelo(), G = new T.Group(), cuelga = new T.Group(), H = 6.5, W = 3.7, listones = new Modelo();
  for (const k of [-1, 1]) {
    m.cil(0.13, 0.1, H, '#c98d4b', { x: W * k, y: H / 2, n: 10 }).cil(0.34, 0.24, 0.34, '#d9c4a2', { x: W * k, y: 0.17, n: 12 });
    for (let i = 0; i < 8; i++) m.cil(0.135, 0.13, 0.3, [ROJO, CREMA][i % 2], { x: W * k, y: 0.8 + i * 0.32 + 0.6 * i * 0.33, n: 10 });
  }
  m.tubo([[-W - 0.3, H, 0], [0, H + 0.24, 0], [W + 0.3, H, 0]], 0.11, '#c98d4b', { n: 9, tramos: 16 });
  // La estrella de siete picos, de papel de China.
  const T7 = [ROJO, ORO, '#e76aa8', VERDE, AZUL, NARANJA, '#8a5fd0'];
  listones.cil(0.025, 0.025, 1.5, '#fff4de', { y: 1.1, n: 5 }).esfera(0.62, (_x, y) => (Math.floor((y + 0.62) * 8) % 2 ? '#e76aa8' : '#ff93c4'), { y: -0.2, n: 22 });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * 2 * PI + 0.2, c = T7[i], d = [sin(a), cos(a)];
    for (let j = 0; j < 5; j++) listones.en({ x: d[0] * (0.5 + j * 0.16), y: -0.2 + d[1] * (0.5 + j * 0.16), rz: -a }, () => listones.cil(0.3 - j * 0.055, 0.24 - j * 0.055, 0.17, j % 2 ? CREMA : c, { n: 12 }));
    listones.en({ x: d[0] * 1.36, y: -0.2 + d[1] * 1.36, rz: -a }, () => { for (let q = 0; q < 5; q++) listones.tubo([[0, 0, 0], [(q - 2) * 0.06, 0.2, 0.04], [(q - 2) * 0.11, 0.42 + (q % 2) * 0.08, 0.02]], 0.018, T7[(i + q) % 7], { n: 4, tramos: 5 }); });
  }
  cuelga.position.y = H + 0.1;
  const est = arma(listones);
  est.position.y = -1.55;
  cuelga.add(est);
  G.add(arma(m), cuelga);
  G.userData.cuelga = cuelga;
  return enCapa(G);
}
/** Dulces en el suelo, recién caídos. */
export function dulces() {
  const m = new Modelo(), az = semilla(77), C = [ROJO, ORO, TEAL, '#e76aa8', VERDE, AZUL];
  for (let i = 0; i < 44; i++) {
    const a = az() * 6.283, r = Math.sqrt(az()) * 3.1, c = C[i % 6];
    m.en({ x: cos(a) * r * 1.5, y: 0.1, z: sin(a) * r * 0.75, ry: az() * 6 }, () => { m.esfera(0.13, c, { n: 9, sx: 1.2 }); for (const k of [-1, 1]) m.pon(new T.ConeGeometry(0.1, 0.16, 5), i % 2 ? CREMA : c, { x: 0.22 * k, rz: (k * PI) / 2 }); });
  }
  return enCapa(arma(m));
}
/** Una alfombra de aserrín de colores: cenefa, flores y un sol, dibujada una vez. */
export function alfombra(L = 12.4, A = 5.2) {
  const c = document.createElement('canvas'), W = 1240, H = 520, x = c.getContext('2d'), az = semilla(23);
  c.width = W;
  c.height = H;
  const tapa = (col, f) => { x.fillStyle = col; x.beginPath(); f(); x.fill(); }, disco = (a, b, r, col) => tapa(col, () => x.arc(a, b, r, 0, 7));
  const flor = (a, b, r, p, q, n = 8) => { for (let i = 0; i < n; i++) { const t = (i / n) * 2 * PI; tapa(i % 2 ? p : q, () => x.ellipse(a + cos(t) * r * 0.62, b + sin(t) * r * 0.62, r * 0.46, r * 0.25, t, 0, 7)); } disco(a, b, r * 0.32, '#ffd34e'); disco(a, b, r * 0.16, '#c4472e'); };
  tapa('#7a2f8f', () => x.rect(0, 0, W, H));
  tapa('#ffcf46', () => x.rect(16, 16, W - 32, H - 32));
  tapa('#2f8f5b', () => x.rect(30, 30, W - 60, H - 60));
  for (let i = 0; i < 26; i++) for (const b of [58, H - 58]) tapa(i % 2 ? '#fff4de' : '#e0493c', () => { const a = 62 + i * 44.7; x.moveTo(a, b - 22); x.lineTo(a + 20, b); x.lineTo(a, b + 22); x.lineTo(a - 20, b); });
  for (let i = 0; i < 8; i++) for (const a of [58, W - 58]) tapa(i % 2 ? '#fff4de' : '#e0493c', () => { const b = 104 + i * 44.6; x.moveTo(a, b - 20); x.lineTo(a + 20, b); x.lineTo(a, b + 20); x.lineTo(a - 20, b); });
  tapa('#f6e7c8', () => x.rect(92, 92, W - 184, H - 184));
  tapa('#3c9fd0', () => x.rect(104, 104, W - 208, H - 208));
  // El sol del centro y las flores a los lados.
  for (let i = 0; i < 24; i++) { const t = (i / 24) * 2 * PI; tapa(i % 2 ? '#ff9a2e' : '#ffd34e', () => { x.moveTo(W / 2 + cos(t - 0.13) * 78, H / 2 + sin(t - 0.13) * 78); x.lineTo(W / 2 + cos(t) * 144, H / 2 + sin(t) * 144); x.lineTo(W / 2 + cos(t + 0.13) * 78, H / 2 + sin(t + 0.13) * 78); }); }
  disco(W / 2, H / 2, 84, '#fff4de'); disco(W / 2, H / 2, 74, '#e0493c'); flor(W / 2, H / 2, 66, '#ffffff', '#ffd9e6', 10);
  for (const s of [-1, 1]) {
    flor(W / 2 + s * 262, H / 2, 92, '#e76aa8', '#fff4de', 10);
    for (const [a, b, p] of [[405, -92, '#ff9a2e'], [405, 92, '#ff9a2e'], [170, -112, '#fff4de'], [170, 112, '#fff4de'], [356, 0, '#8a5fd0']]) flor(W / 2 + s * a, H / 2 + b, a === 356 ? 40 : 48, p, '#ffe9a8', 8);
    for (const b of [-1, 1]) { x.strokeStyle = '#2f8f5b'; x.lineWidth = 12; x.lineCap = 'round'; x.beginPath(); x.moveTo(W / 2 + s * 205, H / 2 + b * 100); x.quadraticCurveTo(W / 2 + s * 290, H / 2 + b * 150, W / 2 + s * 352, H / 2 + b * 94); x.stroke(); for (let i = 0; i < 4; i++) tapa('#4fb56c', () => x.ellipse(W / 2 + s * (225 + i * 38), H / 2 + b * (122 + (i % 2) * 16 - i * 3), 17, 8, s * b * (0.5 - i * 0.3), 0, 7)); }
  }
  // El grano del aserrín: puntos sueltos, y la orilla que se deshace.
  for (let i = 0; i < 15000; i++) { x.fillStyle = az() < 0.5 ? 'rgba(255,248,225,.20)' : 'rgba(60,20,20,.16)'; x.fillRect(az() * W, az() * H, 2.4, 2.4); }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  const g = new T.PlaneGeometry(L, A, 1, 1).rotateX(-PI / 2), m = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, uDib: { value: t } }, vertexShader: 'varying vec2 vQ; void main(){ vQ = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying vec2 vQ; uniform sampler2D uDib; uniform vec3 uLuz; uniform float uNoche, uFaroles; float az(vec2 p){ return fract(sin(dot(p, vec2(12.98, 78.23)))*43758.5); } void main(){ vec2 b = min(vQ, 1. - vQ)*vec2(${L.toFixed(1)}, ${A.toFixed(1)}); float o = min(b.x, b.y), a = smoothstep(.0, .10, o - .09*az(floor(vQ*vec2(380., 160.)))); vec3 c = texture2D(uDib, vQ).rgb; c *= mix(mix(vec3(1.), uLuz, .45)*.98, vec3(.42,.42,.62) + vec3(.30,.20,.06)*uFaroles, uNoche); gl_FragColor = vec4(c, a); ${FIN} }`,
  }));
  m.renderOrder = 1;
  return enCapa(m);
}
/** El puesto de pupusas: mesa con comal humeante, masa, curtido y su toldo. */
export function comal() {
  const m = new Modelo(), v = new Modelo();
  m.bloque(3.5, 1.02, 1.25, '#b9703c', { y: 0.51, r: 0.05 }).bloque(3.8, 0.13, 1.5, '#d99a58', { y: 1.07, r: 0.04 });
  for (let i = 0; i < 7; i++) m.bloque(0.44, 0.8, 0.05, i % 2 ? CREMA : TEAL, { x: -1.5 + i * 0.5, y: 0.52, z: 0.65, r: 0.02 });
  // El comal de barro con sus pupusas.
  m.torno([[0, 0], [0.74, 0], [0.9, 0.1], [0.88, 0.14], [0.7, 0.07], [0, 0.06]], '#7d4a34', { x: -0.86, y: 1.16, n: 28 });
  for (const [a, b, r] of [[-0.3, -0.2, 0.25], [0.28, -0.24, 0.24], [0, 0.26, 0.26], [0.42, 0.24, 0.2], [-0.45, 0.22, 0.2]]) m.torno([[0, 0], [r, 0], [r + 0.02, 0.035], [r - 0.04, 0.07], [0, 0.075]], (x, y, z) => (y > 0.06 && sin(x * 31) * cos(z * 27) > 0.35 ? '#b9763a' : '#f0d294'), { x: -0.86 + a, y: 1.23, z: b, n: 18 });
  v.torno([[0.6, 0], [0.82, 0], [0.7, 0.06]], '#ff8a3a', { x: -0.86, y: 1.12, n: 22 });
  // La masa, el curtido y la salsa.
  m.torno([[0, 0], [0.34, 0], [0.5, 0.24], [0.47, 0.25], [0.3, 0.1]], '#3f8fc0', { x: 0.42, y: 1.14, z: 0.1, n: 20 }).esfera(0.36, '#fff0cf', { x: 0.42, y: 1.32, z: 0.1, sy: 0.6, n: 14 });
  m.cil(0.23, 0.23, 0.5, '#dff0ea', { x: 1.12, y: 1.4, z: -0.2, n: 16 }).cil(0.2, 0.2, 0.34, '#f2dfae', { x: 1.12, y: 1.34, z: -0.18, n: 14 }).cil(0.25, 0.25, 0.09, ROJO, { x: 1.12, y: 1.68, z: -0.2, n: 16 });
  m.cil(0.12, 0.12, 0.42, '#d8402c', { x: 1.5, y: 1.35, z: 0.26, n: 12 }).cil(0.03, 0.08, 0.16, CREMA, { x: 1.5, y: 1.63, z: 0.26, n: 10 });
  for (let i = 0; i < 3; i++) m.torno([[0, 0], [0.24, 0], [0.34, 0.04], [0.32, 0.055], [0.2, 0.02]], '#ffffff', { x: 1.02, y: 1.14 + i * 0.045, z: 0.36, n: 18 });
  // El toldo de rayas, en cuatro varas.
  for (const x of [-1.8, 1.8]) for (const z of [-0.8, 0.8]) m.cil(0.07, 0.07, 3.5, '#fffaf0', { x, y: 1.75, z, n: 9 });
  for (let i = 0; i < 10; i++) { const c = i % 2 ? CREMA : ROJO, x0 = -2.05 + i * 0.41; for (const k of [-1, 1]) lamina(m, 2, 5, (u, w) => [x0 + u * 0.41, 4.15 - w * 0.62 - 0.08 * sin(PI * w), k * w * 1.05], c, 0.03); lamina(m, 4, 3, (u, w) => [x0 + u * 0.41, 3.54 - w * (0.3 + 0.07 * sin(PI * u)), 1.06], c, 0.03); }
  const G = arma(m, v);
  G.add(halos([[-0.86, 1.3, 0.5, 1.8]], '#ff8a3a', 0.4), vapor(-0.86, 1.4, 0.1, 9));
  return enCapa(G);
}
/** Velitas en el suelo, en fila o en rueda. */
export function velitas(donde) {
  const m = new Modelo(), v = new Modelo(), l = [];
  donde.forEach(([x, z], i) => {
    const h = 0.34 + (i % 3) * 0.1;
    m.torno([[0, 0], [0.2, 0], [0.24, 0.05], [0.12, 0.05]], '#c9773a', { x, z, n: 14 }).cil(0.09, 0.09, h, '#fff6e2', { x, y: h / 2 + 0.03, z, n: 10 });
    v.torno([[0, 0], [0.055, 0.05], [0.06, 0.1], [0.03, 0.2], [0, 0.28]], '#ffe7a8', { x, y: h + 0.05, z, n: 8 });
    l.push([x, h + 0.2, z + 0.05, 1.3]);
  });
  const G = arma(m, v);
  G.add(halos(l, '#ffb04a', 0.6));
  return enCapa(G);
}
/** Coronas y macetas de flores de papel. [x, z, radio, tonos] */
export function flores(donde) {
  const m = new Modelo(), az = semilla(51);
  for (const [x, z, r, ...tonos] of donde) m.en({ x, z, ry: az() * 0.6 - 0.3 }, () => {
    m.torno([[0, 0], [0.34 * r, 0], [0.46 * r, 0.5 * r], [0.52 * r, 0.52 * r], [0.5 * r, 0.6 * r], [0.4 * r, 0.56 * r]], '#c9673a', { n: 18 });
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4, q = Math.sqrt(i / 16) * 0.66 * r, c = tonos[i % tonos.length], X = cos(a) * q, Z = sin(a) * q, H = (0.98 - (q / r) * 0.5) * r;
      for (let k = 0; k < 6; k++) m.esfera(0.12 * r, c, { x: X + cos(k * 1.047) * 0.12 * r, y: H, z: Z + sin(k * 1.047) * 0.12 * r, sy: 0.65, n: 7 });
      m.esfera(0.085 * r, ORO, { x: X, y: H + 0.05 * r, z: Z, n: 7 });
    }
    for (let i = 0; i < 9; i++) m.pon(new T.SphereGeometry(1, 6, 5), i % 2 ? '#3f8a4c' : '#58a35e', { x: cos(i * 0.7) * 0.56 * r, y: 0.62 * r, z: sin(i * 0.7) * 0.56 * r, sx: 0.24 * r, sy: 0.05 * r, sz: 0.1 * r, ry: -i * 0.7, rz: 0.3 });
  });
  return enCapa(arma(m));
}
/** Papelillos de colores que caen sobre la plaza. `fuerza`, de 0 a 1. */
export function papelillos(fuerza, tonos = [NARANJA, ORO, CREMA, TEAL, '#e8573c', '#ffd98a'], petalo = false, [x0, x1, z0, z1] = [-59, -15, 96, 116]) {
  const n = 340, az = semilla(8), g = new T.InstancedBufferGeometry(), k = [], c = [], C = tonos.map((x) => new T.Color(x));
  g.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.5, -0.28, 0, 0.5, -0.28, 0, 0.5, 0.28, 0, -0.5, 0.28, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  for (let i = 0; i < n; i++) { k.push(az(), az(), az(), i / n); c.push(...C[Math.floor(az() * C.length)].toArray()); }
  g.setAttribute('k', new T.InstancedBufferAttribute(new Float32Array(k), 4));
  g.setAttribute('c', new T.InstancedBufferAttribute(new Float32Array(c), 3));
  g.instanceCount = n;
  const m = new T.Mesh(g, new T.ShaderMaterial({
    side: T.DoubleSide, uniforms: { ...U, uFuerza: fuerza },
    vertexShader: `attribute vec4 k; attribute vec3 c; uniform float uTiempo, uFuerza; varying vec3 vC; varying float vS; varying vec2 vQ;
      mat3 gira(vec3 a){ vec3 s = sin(a), q = cos(a); return mat3(q.y*q.z, q.y*s.z, -s.y, s.x*s.y*q.z - q.x*s.z, s.x*s.y*s.z + q.x*q.z, s.x*q.y, q.x*s.y*q.z + s.x*s.z, q.x*s.y*s.z - s.x*q.z, q.x*q.y); }
      void main(){ float u = fract(uTiempo*(.11 + .06*k.x) + k.y), t = uTiempo*(2.4 + k.z*2.4) + k.x*40.;
        vec3 p = vec3(mix(${x0.toFixed(1)}, ${x1.toFixed(1)}, k.z) + sin(t*.5)*.9, mix(13., .5, u), mix(${z0.toFixed(1)}, ${z1.toFixed(1)}, k.x) + cos(t*.4)*.6); mat3 R = gira(vec3(t, t*.6, t*.8));
        vC = c; vQ = position.xy/vec2(.5, .28); vS = .7 + .3*abs((R*vec3(0., 0., 1.)).y); gl_Position = projectionMatrix*viewMatrix*vec4(p + R*(position*.30*step(k.w, uFuerza)*smoothstep(0., .08, u)*smoothstep(1., .96, u)), 1.); }`,
    fragmentShader: `varying vec3 vC; varying float vS; varying vec2 vQ; uniform float uNoche; void main(){ ${petalo ? 'if (length(vec2(vQ.x, vQ.y*(1.35 - .5*vQ.x))) > 1.) discard;' : ''} gl_FragColor = vec4(vC*vS*mix(1.08, .72, uNoche), 1.); ${FIN} }`,
  }));
  m.frustumCulled = false;
  return enCapa(m);
}
/** Los farolitos de papel que suben a la montaña. `sube(i, x, y, z, k)` coloca cada uno; `k` de 0 a 1, cuánto se ve. */
export function voladores(n = 7) {
  const G = new T.Group(), C = [NARANJA, ORO, ROJO, '#ffb066', TEAL, '#ffd98a', '#e8573c'];
  for (let i = 0; i < n; i++) {
    const v = new Modelo(), m = new Modelo();
    // Un barrilito de papel plegado: panzudo, con sus pliegues finos y una faja clara.
    const H = 0.98, P = Array.from({ length: 29 }, (_, j) => { const u = j / 28; return [0.30 + 0.24 * sin(PI * u) ** 0.8 + (j % 4 === 2 ? 0.026 : j % 4 ? 0.013 : 0), u * H]; });
    v.torno(P, (_x, y) => (y > 0.36 && y < 0.62 ? CREMA : C[i % 7]), { n: 26 });
    m.cil(0.31, 0.31, 0.09, '#6b3a20', { y: H + 0.03, n: 16 }).cil(0.31, 0.31, 0.09, '#6b3a20', { y: -0.03, n: 16 }).tubo([[0, H, 0], [0, H + 0.2, 0]], 0.03, '#6b3a20', { n: 5, tramos: 1 });
    for (const x of [-0.12, 0, 0.12]) m.cil(0.03, 0.014, 0.34, ORO, { x, y: -0.22, n: 5 });
    const g = arma(m, v);
    g.add(halos([[0, 0.4, 0.3, 3.2]], '#ffb04a', 0.6));
    g.visible = false;
    G.add(g);
  }
  G.userData.sube = (i, x, y, z, k) => { const g = G.children[i]; g.visible = k > 0.01; g.position.set(x, y, z); g.scale.setScalar(1.35 * k + 0.001); };
  return enCapa(G);
}
export const ALTO_AGUA = { value: 540 }; // media altura del lienzo, en puntos: la pone montar.js por `momentos.alto` (antes no le llegaba y las gotas salían del doble)
/** Agua que salta de un charco. `salta(i, x, z, hace)`: hace cuánto cayó ahí un osito. */
export function chapoteo(n = 2, cuantas = 70) {
  const az = semilla(19), N = n * cuantas, k = new Float32Array(N * 4), en = Array.from({ length: n }, () => new T.Vector4(0, -99, 0, 9));
  for (let i = 0; i < N; i++) k.set([Math.floor(i / cuantas), az(), az(), az()], i * 4);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3));
  g.setAttribute('k', new T.BufferAttribute(k, 4));
  const p = new T.Points(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, uEn: { value: en }, uAlto: ALTO_AGUA },
    vertexShader: `attribute vec4 k; uniform vec4 uEn[${n}]; uniform float uAlto; varying float vA; void main(){ vec4 o = uEn[int(k.x)]; float t = o.w/.62, a = k.y*6.2832, v = .45 + k.w*.85;
      vec3 q = o.xyz + vec3(cos(a)*(.55 + v*t*1.7), .05 + t*(1. - t)*(1.3 + k.w*k.w*3.8), sin(a)*(.35 + v*t*1.1)); vA = step(t, 1.)*smoothstep(1., .7, t); vec4 e = viewMatrix*vec4(q, 1.); gl_Position = projectionMatrix*e; gl_PointSize = clamp(uAlto*projectionMatrix[1][1]*(.055 + .085*k.z*k.z)/-e.z, 1.5, 40.)*vA; }`,
    fragmentShader: `varying float vA; void main(){ vec2 q = gl_PointCoord*2. - 1.; float r = length(q); gl_FragColor = vec4(mix(vec3(.30,.66,.86), vec3(.93,.98,1.), smoothstep(.35, -.55, q.y + q.x*.4)), smoothstep(1., .8, r)*.9*vA); ${FIN} }`,
  }));
  p.frustumCulled = false;
  p.renderOrder = 22;
  p.userData = { salta(i, x, z, hace) { en[i].set(x, PISO + 0.05, z, hace); } };
  return enCapa(p);
}

// ── Las fechas nuevas ──
/** El signo de bitcoin, de una pieza, para el bloque y la moneda. */
function signo(m, s, color, donde) {
  m.en({ ...donde, s }, () => {
    for (const x of [-0.14, 0.1]) for (const y of [0.62, -0.62]) m.bloque(0.12, 0.3, 0.14, color, { x, y, r: 0.03 });
    m.bloque(0.17, 1.08, 0.14, color, { x: -0.24, r: 0.04 }).bloque(0.3, 0.16, 0.14, color, { x: -0.34, y: 0.46, r: 0.03 }).bloque(0.3, 0.16, 0.14, color, { x: -0.34, y: -0.46, r: 0.03 });
    for (const [y, r] of [[0.25, 0.25], [-0.25, 0.29]]) m.pon(new T.TorusGeometry(r - 0.02, 0.085, 7, 18, PI), color, { x: 0.05, y, rz: -PI / 2, sz: 0.85 }).bloque(0.32, 0.16, 0.14, color, { x: -0.1, y: y + (y > 0 ? 0.21 : -0.25), r: 0.03 });
    m.bloque(0.34, 0.16, 0.14, color, { x: -0.1, y: 0.02, r: 0.03 });
  });
}
/** El primer bloque: tres cubos de luz encadenados; el de abajo es el de la génesis. */
export function bloques() {
  const m = new Modelo(), v = new Modelo();
  for (const [x, y, z, l, ry] of [[-1.35, 0, 0, 1.7, 0.22], [1.0, 0, 0.1, 1.5, -0.16], [-0.25, 1.62, 0, 1.3, 0.05]]) for (const o of [m, v]) o.en({ x, y: y + l / 2 + 0.06, z, ry }, () => {
    if (o === v) { v.bloque(l * 0.86, l * 0.86, l * 0.86, '#ffa53a', { r: 0.05 }); return; }
    for (const a of [-1, 1]) for (const b of [-1, 1]) m.bloque(l, 0.11, 0.11, '#7a4322', { y: (a * l) / 2, z: (b * l) / 2, r: 0.03 }).bloque(0.11, l, 0.11, '#7a4322', { x: (a * l) / 2, z: (b * l) / 2, r: 0.03 }).bloque(0.11, 0.11, l, '#7a4322', { x: (a * l) / 2, y: (b * l) / 2, r: 0.03 });
    for (const [q, xx, zz] of [[0, 0, l * 0.44], [PI / 2, l * 0.44, 0], [-PI / 2, -l * 0.44, 0]]) m.en({ ry: q }, () => signo(m, l * 0.5, '#fff6e2', { z: l * 0.44 })), void xx, void zz;
  });
  for (let i = 0; i < 4; i++) m.pon(new T.TorusGeometry(0.17, 0.05, 7, 16), '#c9ced6', { x: -0.42 + i * 0.2, y: 0.42, z: 0.72, sx: 1.3, rx: i % 2 ? PI / 2 : 0 });
  const G = arma(m, v);
  G.add(halos([[-1.35, 0.9, 1.1, 3.6], [1.0, 0.8, 1.1, 3.2], [-0.25, 2.3, 0.8, 3]], '#ff9a34', 0.4));
  return enCapa(G);
}
/** La moneda grande del 7 de septiembre, en su pedestal. */
export function monedon() {
  const m = new Modelo();
  m.cil(1.5, 1.35, 0.42, '#e8cfa0', { y: 0.21, n: 26 }).cil(1.2, 1.1, 0.3, '#fff1d6', { y: 0.56, n: 26 });
  m.en({ y: 2.5, ry: 0.12 }, () => {
    m.cil(1.72, 1.72, 0.34, '#f0951c', { rx: PI / 2, n: 44 }).cil(1.5, 1.5, 0.4, '#ffb13d', { rx: PI / 2, n: 40 }).pon(new T.TorusGeometry(1.6, 0.09, 8, 48), '#ffd27a', { z: 0.17 }).pon(new T.TorusGeometry(1.6, 0.09, 8, 48), '#ffd27a', { z: -0.17 });
    signo(m, 1.5, '#fff8e8', { z: 0.24, rz: -0.22 });
    signo(m, 1.5, '#fff8e8', { z: -0.24, ry: PI, rz: -0.22 });
  });
  const G = arma(m);
  G.add(halos([[0, 2.5, 0.6, 5]], '#ffb04a', 0.3));
  return enCapa(G);
}
/** La mesa de las dos pizzas. */
export function pizzas() {
  const m = new Modelo(), L = 6.2, H = 1.2, W = 2.1, y = H + 0.07;
  for (const x of [-L / 2 + 0.3, L / 2 - 0.3]) for (const z of [-W / 2 + 0.2, W / 2 - 0.2]) m.bloque(0.16, H, 0.16, MAD, { x, y: H / 2, z, r: 0.03 });
  // El mantel de cuadros.
  const n = 20, k = 7;
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) m.bloque(L / n, 0.07, W / k, (i + j) % 2 ? '#ffffff' : ROJO, { x: -L / 2 + (i + 0.5) * (L / n), y: H + 0.035, z: -W / 2 + (j + 0.5) * (W / k), r: 0.005 });
  for (let i = 0; i < n; i++) for (const [z, s] of [[W / 2, 1], [-W / 2, -1]]) for (let q = 0; q < 2; q++) m.bloque(L / n, 0.26, 0.05, (i + q) % 2 ? '#ffffff' : ROJO, { x: -L / 2 + (i + 0.5) * (L / n), y: H - 0.1 - q * 0.26, z: z + 0.02 * s, r: 0.005 });
  for (const [cx, falta] of [[-1.5, 1], [1.5, 2]]) {
    m.cil(1.02, 1.02, 0.05, '#c9a06a', { x: cx, y, n: 34 });
    for (let i = falta; i < 8; i++) {
      const a0 = (i / 8) * 2 * PI + 0.04, a1 = ((i + 1) / 8) * 2 * PI - 0.04, f = new T.Shape(), mid = (a0 + a1) / 2;
      f.moveTo(0, 0);
      for (let q = 0; q <= 6; q++) { const a = mezcla(a0, a1, q / 6); f.lineTo(cos(a) * 0.86, sin(a) * 0.86); }
      m.en({ x: cx + cos(mid) * 0.03, y: y + 0.03, z: -sin(mid) * 0.03, rx: -PI / 2 }, () => m.placa(f, 0.06, i % 2 ? '#ffce54' : '#ffd769', {}));
      m.tubo([a0, mid, a1].map((a) => [cx + cos(a) * 0.9, y + 0.07, -sin(a) * 0.9]), 0.085, '#c98a3e', { n: 8, tramos: 8 });
      for (const [r, d] of [[0.62, 0.14], [0.36, -0.1]]) m.cil(0.1, 0.1, 0.03, '#c9402c', { x: cx + cos(mid + d) * r, y: y + 0.105, z: -sin(mid + d) * r, n: 14 });
      m.pon(new T.SphereGeometry(1, 6, 5), '#3f8a4c', { x: cx + cos(mid - 0.2) * 0.62, y: y + 0.11, z: -sin(mid - 0.2) * 0.62, sx: 0.09, sy: 0.02, sz: 0.045, ry: i });
    }
  }
  for (const [x, z, c] of [[-0.1, 0.5, '#e8505a'], [0.1, -0.5, '#ffb13d'], [2.8, 0.6, '#5fb56a'], [-2.8, -0.5, '#4f9fd6']]) m.torno([[0, 0], [0.12, 0], [0.16, 0.34], [0.13, 0.34], [0, 0.3]], c, { x, y, z, n: 16 });
  const G = arma(m);
  G.add(vapor(-1.5, 1.4, 0, 6), vapor(1.5, 1.4, 0, 6));
  return enCapa(G);
}
/** La mesa del cumpleaños: el pastel de dos pisos con sus velas, vasos y regalos al pie. `userData.llamas`: lo que se apaga al soplar. */
export function pastel() {
  const m = new Modelo(), v = new Modelo(), L = 4.6, H = 1.2, W = 2.1, y = H + 0.08, llamas = [], pano = '#fff1d6';
  for (const x of [-L / 2 + 0.3, L / 2 - 0.3]) for (const z of [-W / 2 + 0.2, W / 2 - 0.2]) m.bloque(0.16, H, 0.16, MAD, { x, y: H / 2, z, r: 0.03 });
  // El mantel, con ondas de colores en la caída.
  m.bloque(L + 0.1, 0.08, W + 0.1, pano, { y: H + 0.04, r: 0.03 });
  for (const s of [-1, 1]) m.bloque(L + 0.1, 0.42, 0.05, pano, { y: H - 0.15, z: s * (W / 2 + 0.03), r: 0.02 }).bloque(0.05, 0.42, W + 0.1, pano, { x: s * (L / 2 + 0.03), y: H - 0.15, r: 0.02 });
  const ondas = 12;
  for (let i = 0; i < ondas; i++) for (const s of [-1, 1]) m.cil(L / ondas / 2, L / ondas / 2, 0.07, [ROSA2, TEAL, ORO, '#8a5fd0'][i % 4], { x: -L / 2 + (i + 0.5) * (L / ondas), y: H - 0.36, z: s * (W / 2 + 0.045), rx: PI / 2, n: 18 });
  // El pastel: bandeja, dos pisos, crema que chorrea y fresas.
  m.cil(1.02, 1.02, 0.05, '#dfe7ee', { y: y + 0.02, n: 40 });
  for (const [r, a, h, c] of [[0.86, 0.05, 0.52, '#f7a8c6'], [0.55, 0.57, 0.46, '#fff4de']]) {
    m.torno([[0, a], [r, a], [r, a + h - 0.07], [r - 0.07, a + h], [0, a + h]], c, { y, n: 44 });
    const n = Math.round(r * 18), tapa = c === '#fff4de' ? '#f7a8c6' : '#fffaf0';
    m.torno([[0, a + h + 0.045], [r - 0.06, a + h + 0.045], [r + 0.025, a + h - 0.02], [r + 0.02, a + h - 0.08], [0, a + h - 0.08]], tapa, { y, n: 44 });
    for (let i = 0; i < n; i++) m.pon(new T.CapsuleGeometry(0.075, 0.1 + 0.1 * (i % 3 === 0) + 0.05 * (i % 2), 4, 8), tapa, { x: cos((i / n) * 2 * PI) * r, y: y + a + h - 0.13, z: sin((i / n) * 2 * PI) * r });
    for (let i = 0; i < n; i++) m.esfera(0.065, i % 2 ? '#ffffff' : ORO, { x: cos((i / n) * 2 * PI) * (r + 0.03), y: y + a + 0.06, z: sin((i / n) * 2 * PI) * (r + 0.03), n: 9 });
  }
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI; m.pon(new T.SphereGeometry(0.095, 10, 8), ROJO, { x: cos(a) * 0.71, y: y + 0.66, z: sin(a) * 0.71, sy: 1.15 }).pon(new T.ConeGeometry(0.05, 0.05, 6), VERDE, { x: cos(a) * 0.71, y: y + 0.77, z: sin(a) * 0.71 }); }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 2 * PI + 0.26, x = cos(a) * 0.34, z = sin(a) * 0.34, a0 = y + 1.06;
    m.cil(0.035, 0.035, 0.34, [TEAL, ORO, ROSA2][i % 3], { x, y: a0 + 0.17, z, n: 10 });
    v.torno([[0, 0], [0.045, 0.045], [0.05, 0.09], [0.025, 0.17], [0, 0.25]], '#ffe7a8', { x, y: a0 + 0.36, z, n: 8 });
    llamas.push([x, a0 + 0.48, z, 0.9]);
  }
  for (const [x, z, c] of [[-1.75, 0.55, '#e8505a'], [-1.45, -0.5, '#ffb13d'], [1.7, 0.5, '#5fb56a'], [1.4, -0.55, '#4f9fd6']]) m.torno([[0, 0], [0.12, 0], [0.16, 0.34], [0.13, 0.34], [0, 0.3]], c, { x, y, z, n: 16 });
  // Los regalos esperan al pie de la mesa.
  regalo(m, 3.05, 0, 0.35, 1.0, 0.8, 0.9, TEAL, CREMA, 0.25);
  regalo(m, 2.95, 0.8, 0.35, 0.62, 0.5, 0.58, ROSA2, ORO, -0.15);
  regalo(m, -3.0, 0, 0.3, 0.86, 0.96, 0.82, '#8a5fd0', ORO, -0.2);
  const G = arma(m), luz = arma(new Modelo(), v);
  luz.add(halos(llamas, '#ffb04a', 0.6));
  G.add(luz);
  G.userData.llamas = luz;
  return enCapa(G);
}
/** El arbolito recién sembrado, con su tierra y su tutor. */
export function arbolito() {
  const m = new Modelo(), az = semilla(6);
  m.torno([[1.3, 0], [1.0, 0.1], [0.5, 0.27], [0, 0.32]], '#7a4e2c', { n: 26 });
  for (let i = 0; i < 16; i++) m.pon(new T.DodecahedronGeometry(0.1 + az() * 0.1, 0), i % 2 ? '#8a5a34' : '#6a4023', { x: cos(i * 2.4) * (0.7 + az() * 0.5), y: 0.12, z: sin(i * 2.4) * (0.7 + az() * 0.5), ry: i });
  m.tubo([[0, 0.2, 0], [0.04, 1.1, 0], [-0.02, 2.1, 0]], (t) => 0.1 - 0.04 * t, '#8a5a34', { n: 8, tramos: 10 }).cil(0.05, 0.05, 2.1, '#d8a25e', { x: 0.28, y: 1.1, rz: 0.06, n: 7 }).pon(new T.TorusGeometry(0.17, 0.03, 6, 14), ROJO, { x: 0.14, y: 1.3, rx: PI / 2, sx: 1.2 });
  for (const [x, y, z, r, c] of [[0, 2.35, 0, 0.62, '#4faf57'], [0.42, 2.05, 0.15, 0.42, '#66c069'], [-0.4, 2.1, 0.1, 0.44, '#3f9a4c'], [0.05, 2.75, -0.05, 0.4, '#7fd07a']]) m.pon(new T.IcosahedronGeometry(r, 2), (_x, yy) => (yy > r * 0.2 ? c : '#2f8545'), { x, y, z });
  return enCapa(arma(m));
}
/** La cruz de mayo, forrada en papel, con su fruta al pie. */
export function cruzDeMayo() {
  const m = new Modelo(), C = [ROSA2, ORO, TEAL, '#8a5fd0', ROJO];
  m.torno([[1.35, 0], [1.2, 0.2], [0.9, 0.34], [0, 0.34]], '#e8cfa0', { n: 26 });
  m.bloque(0.34, 3.5, 0.3, '#5fae5a', { y: 1.9, r: 0.06 }).bloque(2.1, 0.34, 0.3, '#5fae5a', { y: 2.65, r: 0.06 });
  // Papel de China en flecos.
  for (let i = 0; i < 9; i++) for (const [x, y, w] of i < 7 ? [[0, 0.55 + i * 0.46, 0.44]] : [[(i - 7.5) * 1.5, 2.65, 0]]) if (w) for (let q = 0; q < 6; q++) m.pon(new T.ConeGeometry(0.075, 0.24, 4), C[(i + q) % 5], { x: x - 0.24 + q * 0.096, y, z: 0.17, rx: PI, sz: 0.4 });
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) m.pon(new T.ConeGeometry(0.075, 0.28, 4), C[i % 5], { x: s * (0.34 + i * 0.165), y: 2.42, z: 0.17, rx: PI, sz: 0.4 });
  for (const [x, y] of [[0, 3.72], [1.12, 2.65], [-1.12, 2.65], [0, 2.65]]) { for (let k = 0; k < 6; k++) m.esfera(0.13, x || y > 3 ? ROSA2 : ORO, { x: x + cos(k * 1.047) * 0.14, y: y + sin(k * 1.047) * 0.14, z: 0.2, sz: 0.6, n: 8 }); m.esfera(0.09, CREMA, { x, y, z: 0.27, n: 8 }); }
  // La fruta de la época, para quien pase.
  const fruta = [['#ffb13d', 0.2], ['#f0cf3a', 0.17], ['#e8505a', 0.18], ['#7fb552', 0.2], ['#ff8f3a', 0.21]];
  for (let i = 0; i < 17; i++) { const a = i * 0.74, r = 0.72 + (i % 3) * 0.2, [c, R] = fruta[i % 5]; m.pon(new T.SphereGeometry(R, 12, 9), c, { x: cos(a) * r, y: 0.42 + (i % 2) * 0.05, z: Math.abs(sin(a)) * r * 0.9 + 0.25, sy: i % 5 === 0 ? 1.25 : 0.95, rz: a }); }
  return enCapa(arma(m));
}
const ROSA2 = '#e76aa8';
/** Café: canastos llenos y el grano secándose en el patio. */
export function cafe() {
  const m = new Modelo(), az = semilla(33);
  // El patio: tendidos de grano rojo, amarillo y pergamino, con los surcos del rastrillo.
  for (const [x, z, a, b, c, d] of [[-3.7, 0.2, 1.75, 1.5, '#b5382c', '#d8553e'], [0.1, 0.9, 1.75, 1.5, '#b98544', '#d9a865'], [3.9, 0.2, 1.75, 1.5, '#6e3524', '#94503a']]) {
    const n = 40, k = 26, g = new T.PlaneGeometry(1, 1, n, k).rotateX(-PI / 2), p = g.attributes.position, ry = x * 0.03;
    // La manta, con su orilla de color; encima, el grano con los surcos del rastrillo.
    m.bloque(a * 2 + 0.24, 0.05, b * 2 + 0.6, '#fff1d8', { x, y: 0.03, z, ry, r: 0.02 });
    for (const s of [-1, 1]) m.bloque(a * 2 + 0.24, 0.06, 0.12, TEAL, { x: x + sin(ry) * s * (b + 0.18), y: 0.035, z: z + cos(ry) * s * (b + 0.18), ry, r: 0.02 });
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = p.getZ(i) * 2, q = Math.hypot(u ** 3, v ** 3) ** (1 / 3), r = Math.sqrt(max2(0, 1 - q ** 5)), w = q > 1 ? 1 / q : 1; p.setXYZ(i, u * a * w, 0.05 + r * (0.15 + 0.05 * sin(u * a * 7.4 + 0.5 * sin(v * 3))), v * b * w); }
    g.computeVertexNormals();
    m.pon(g, (_x, y) => (y > 0.21 ? d : c), { x, z, ry });
    for (let i = 0; i < 150; i++) { const A = az() * 2 * PI, R = Math.sqrt(az()) * 0.97; m.esfera(0.055, i % 2 ? c : d, { x: x + cos(A) * R * a, y: 0.2, z: z + sin(A) * R * b, sy: 0.7, n: 6 }); }
  }
  for (const [x, z, s] of [[-6.9, -0.4, 1], [7.0, -0.4, 0.92]]) m.en({ x, z, s }, () => {
    m.torno([[0, 0], [0.5, 0], [0.66, 0.34], [0.6, 0.72], [0.68, 0.8], [0.62, 0.84], [0.54, 0.74], [0, 0.7]], (_x, y) => (Math.floor(y * 12) % 2 ? '#d8a25e' : '#c08a48'), { n: 26 });
    for (let i = 0; i < 46; i++) { const r = Math.sqrt(i / 46) * 0.52; m.esfera(0.08, i % 6 ? (i % 2 ? '#c8322a' : '#e04a3a') : '#7fb552', { x: cos(i * 2.4) * r, y: 0.98 - r * 0.38, z: sin(i * 2.4) * r, n: 8 }); }
  });
  return enCapa(arma(m));
}
const max2 = Math.max;
/** El cine del pueblo: la sábana entre dos varas, el proyector y su haz. */
export function cine() {
  const m = new Modelo(), G = new T.Group(), W = 6.4, H = 3.7, dib = new T.Mesh(new T.PlaneGeometry(W, H), new T.ShaderMaterial({
    uniforms: { ...U }, vertexShader: 'varying vec2 vQ; void main(){ vQ = uv; vec3 p = position; p.z += .05*sin(uv.x*9.)*uv.y; gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.); }',
    // Una película de sombras: el sol sube detrás de una montaña y un pajarito cruza.
    fragmentShader: `varying vec2 vQ; uniform float uTiempo; float cerro(float x, float c, float w, float h){ return h*max(0., 1. - abs(x - c)/w); }
      void main(){ vec2 p = vQ*vec2(${(W / H).toFixed(3)}, 1.); float t = fract(uTiempo/16.); vec2 s = vec2(.55 + t*.5, .15 + .72*sin(t*3.1416));
        vec3 c = mix(vec3(1.,.93,.74), vec3(.98,.70,.42), smoothstep(.9, .1, p.y)); c = mix(c, vec3(1.,.99,.90), smoothstep(.13, .12, distance(p, s))); c += vec3(.25,.18,.06)*smoothstep(.5, .1, distance(p, s));
        float m1 = max(cerro(p.x, 1.05, .75, .62), cerro(p.x, .45, .5, .36)), m2 = .14 + .05*sin(p.x*5. + 1.); c = mix(c, vec3(.42,.27,.22), smoothstep(.006, -.006, p.y - m1)); c = mix(c, vec3(1.,.96,.88), smoothstep(.006, -.006, p.y - m1)*step(.50, p.y)*step(abs(p.x - 1.05), .3)); c = mix(c, vec3(.22,.14,.13), smoothstep(.006, -.006, p.y - m2));
        for (int i = 0; i < 3; i++) { float f = float(i); vec2 b = vec2(mod(uTiempo*.11 + f*.13, 2.) - .15, .74 + .05*sin(uTiempo*.8 + f*2.) - f*.05), q = p - b; float ala = abs(q.x)*(.7 + .5*sin(uTiempo*6. + f*2.)); c = mix(c, vec3(.2,.13,.12), smoothstep(.009, .004, abs(q.y - ala))*step(abs(q.x), .05)); }
        c *= .93 + .07*sin(uTiempo*23.)*sin(uTiempo*7.); c *= smoothstep(0., .03, min(min(vQ.x, 1. - vQ.x), min(vQ.y, 1. - vQ.y)))*.2 + .8; gl_FragColor = vec4(c*1.12, 1.); ${FIN} }`,
  }));
  dib.position.set(0, 1.5 + H / 2, 0);
  for (const k of [-1, 1]) m.cil(0.09, 0.08, 5.6, '#8a5230', { x: (W / 2 + 0.2) * k, y: 2.8, n: 10 }).tubo([[(W / 2 + 0.2) * k, 5.2, 0], [(W / 2 + 0.05) * k, 5.2, 0]], 0.03, CREMA, { n: 4, tramos: 1 });
  m.bloque(W + 0.4, 0.09, 0.09, '#8a5230', { y: 5.32, r: 0.03 }).bloque(W + 0.16, H + 0.16, 0.05, '#fffaf0', { y: 1.5 + H / 2, z: -0.06, r: 0.02 });
  G.add(arma(m), dib, halos([[0, 3.4, 0.8, 8]], '#ffc88a', 0.3));
  return enCapa(G);
}
/** El carrito de las paletas, con su sombrilla y su campanita. */
export function carrito() {
  const m = new Modelo();
  m.bloque(1.9, 1.05, 1.15, '#fff8ea', { y: 1.15, r: 0.1 }).bloque(1.96, 0.2, 1.2, '#4fb0d8', { y: 0.72, r: 0.05 }).bloque(2.0, 0.13, 1.26, '#e8505a', { y: 1.72, r: 0.05 }).cil(0.3, 0.26, 0.1, '#c9ced6', { x: -0.4, y: 1.83, n: 18 }).cil(0.3, 0.26, 0.1, '#c9ced6', { x: 0.4, y: 1.83, n: 18 });
  for (const [x, c] of [[-0.5, '#e8505a'], [0, '#ffb13d'], [0.5, '#6fc276']]) m.bloque(0.26, 0.5, 0.05, c, { x, y: 1.25, z: 0.58, r: 0.1 }).bloque(0.07, 0.2, 0.04, '#e8c48a', { x, y: 0.94, z: 0.58, r: 0.02 });
  for (const x of [-0.6, 0.6]) for (const z of [-0.62, 0.62]) { m.pon(new T.TorusGeometry(0.34, 0.06, 8, 24), '#33404c', { x, y: 0.4, z }).cil(0.08, 0.08, 0.12, ORO, { x, y: 0.4, z, rx: PI / 2, n: 12 }); for (let i = 0; i < 6; i++) m.cil(0.018, 0.018, 0.32, '#c9ced6', { x: x + sin(i * 1.047) * 0.16, y: 0.4 + cos(i * 1.047) * 0.16, z, rz: -i * 1.047, n: 5 }); }
  m.tubo([[-0.95, 1.4, 0.35], [-1.5, 1.55, 0.35], [-1.5, 1.55, -0.35], [-0.95, 1.4, -0.35]], 0.05, '#8f99a6', { n: 7, tramos: 18 });
  m.cil(0.05, 0.05, 2.5, '#fffaf0', { x: 0.75, y: 2.9, z: -0.3, n: 8 });
  for (let i = 0; i < 8; i++) lamina(m, 4, 6, (u, v) => { const a = ((i + u) / 8) * 2 * PI, r = (1 - v) * 1.65; return [0.75 + cos(a) * r, 4.25 - 0.62 * (1 - v) ** 1.7, -0.3 - sin(a) * r]; }, i % 2 ? '#fff8ea' : '#4fb0d8', 0.03);
  m.esfera(0.08, ORO, { x: 0.75, y: 4.32, z: -0.3, n: 8 });
  return enCapa(arma(m));
}
/** La cámara de cajón del fotógrafo, en su trípode; mira hacia −z. */
export function camara() {
  const m = new Modelo(), N = '#3a2a24';
  for (const a of [0.5, 2.6, 4.71]) m.tubo([[cos(a) * 0.12, 1.75, sin(a) * 0.12], [cos(a) * 0.72, 0, sin(a) * 0.72]], 0.055, MAD, { n: 7, tramos: 2 }).cil(0.06, 0.03, 0.12, ORO, { x: cos(a) * 0.71, y: 0.05, z: sin(a) * 0.71, n: 7 });
  m.bloque(0.62, 0.08, 0.9, '#6b3a20', { y: 1.8, z: -0.12, r: 0.03 }).bloque(0.86, 0.86, 0.34, '#a8642f', { y: 2.26, z: 0.18, r: 0.05 }).bloque(0.7, 0.7, 0.12, '#a8642f', { y: 2.24, z: -0.5, r: 0.04 });
  for (let i = 0; i < 6; i++) m.bloque(0.7 - i * 0.025, 0.7 - i * 0.025, 0.05, i % 2 ? '#2b1f1c' : '#5a2f2a', { y: 2.25, z: -0.02 - i * 0.075, r: 0.015 });
  m.cil(0.2, 0.2, 0.24, ORO, { y: 2.25, z: -0.66, rx: PI / 2, n: 22 }).cil(0.15, 0.15, 0.26, '#1c2630', { y: 2.25, z: -0.67, rx: PI / 2, n: 20 });
  // El trapo, que cae por detrás.
  lamina(m, 14, 8, (u, v) => { const a = PI * u, w = 1 - v; return [-cos(a) * (0.47 + 0.07 * w), 2.72 - w * w * 0.95 - (1 - sin(a)) * 0.05 * w - (u < 0.12 || u > 0.88 ? 0.3 * w : 0), 0.05 + w * 0.62 + 0.05 * sin(u * 12) * w]; }, N, 0.03);
  // El flash de lámina, a un lado.
  m.cil(0.03, 0.03, 0.7, '#8f99a6', { x: 0.56, y: 2.5, z: 0.1, n: 7 }).torno([[0, 0], [0.12, 0.02], [0.3, 0.14], [0.32, 0.16], [0, 0.05]], '#d9dee6', { x: 0.56, y: 2.86, z: 0.06, rx: -PI / 2, n: 22 });
  return enCapa(arma(m));
}
/** El corazón de rosas del aniversario: se para sobre su punta, entre dos macizos, y lleva lucecitas que se notan más de noche. */
export function corazon() {
  const m = new Modelo(), az = semilla(23), C = ['#d8345a', '#f7b3c8', '#fff6ee', '#e8607e'], CLARO = { '#d8345a': '#ee6a87', '#f7b3c8': '#ffd3df', '#fff6ee': '#ffffff', '#e8607e': '#f78fa6' }, luces = [], N = 78, G = new T.Group();
  const en = (u) => { const a = u * 2 * PI; return [0.166 * 16 * sin(a) ** 3, 3.72 + 0.166 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a))]; };
  m.tubo(Array.from({ length: 81 }, (_, i) => [...en(i / 80), 0]), 0.1, '#fffaf0', { n: 8, tramos: 140 });
  const rosa = (x, y, z, q, c) => {
    for (let k = 0; k < 5; k++) m.esfera(q * 0.6, c, { x: x + cos(k * 1.257 + x) * q * 0.55, y: y + sin(k * 1.257 + x) * q * 0.55, z, sz: 0.6, n: 7 });
    for (let k = 0; k < 3; k++) m.esfera(q * 0.4, CLARO[c], { x: x + cos(k * 2.094) * q * 0.22, y: y + sin(k * 2.094) * q * 0.22, z: z + q * 0.36, sz: 0.7, n: 6 });
  };
  const hoja = (x, y, z, q, i) => m.pon(new T.SphereGeometry(q, 7, 5), i % 2 ? '#4f9e52' : '#357a45', { x, y, z, sy: 0.5, rz: i * 1.7 });
  // Repartidas por lo que mide el trazo, no por el ángulo: así no se amontonan en la punta.
  const P = Array.from({ length: 721 }, (_, i) => en(i / 720)), L = [0];
  for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  for (let i = 0, j = 0; i < N; i++) {
    while (L[j] < (i / N) * L[720]) j++;
    const [x, y] = P[j], q = 0.2 + az() * 0.1, X = x + (az() - 0.5) * 0.26, Y = y + (az() - 0.5) * 0.26, Z = 0.12 + az() * 0.14;
    hoja(x + (az() - 0.5) * 0.5, y + (az() - 0.5) * 0.5, 0, 0.24, i);
    if (i % 5 === 2) luces.push([x, y, 0.32, 0.62]); else rosa(X, Y, Z, q, C[i % 4]);
  }
  for (const l of [-1, 1]) for (let i = 0; i < 16; i++) {
    const r = Math.sqrt(az()) * 0.75, a = az() * 2 * PI, x = l * 0.86 + cos(a) * r, z = sin(a) * r * 0.6, y = 0.2 + (1 - r) * 0.42 + az() * 0.1;
    hoja(x, y - 0.1, z - 0.05, 0.27, i);
    if (i % 3) rosa(x, y + 0.08, z + 0.12, 0.2 + az() * 0.06, C[(i + (l > 0 ? 1 : 0)) % 4]);
  }
  for (const [x, y] of luces) m.esfera(0.085, '#fff3c4', { x, y, z: 0.3, n: 8 });
  G.add(enCapa(arma(m)), halos(luces, '#ffc979', 0.62));
  return G;
}
/** El arco de flores de la boda. */
export function arco() {
  const m = new Modelo(), az = semilla(12), C = ['#ffffff', '#ffd9e4', '#f49ab8', '#fff4de'], P = Array.from({ length: 21 }, (_, i) => { const a = PI * (i / 20); return [cos(a) * 2.35, 2.2 + sin(a) * 2.5, 0]; });
  m.tubo([[2.35, 0, 0], ...P, [-2.35, 0, 0]], 0.1, '#fffaf0', { n: 8, tramos: 60 });
  for (let i = 0; i < 74; i++) {
    const u = i / 73, L = u * 13.2, [x, y] = L < 2.2 ? [2.35, L] : L > 11 ? [-2.35, 13.2 - L] : [cos((PI * (L - 2.2)) / 8.8) * 2.35, 2.2 + sin((PI * (L - 2.2)) / 8.8) * 2.5], q = 0.16 + az() * 0.1, X = x + (az() - 0.5) * 0.36, Y = Math.max(0.15, y + (az() - 0.5) * 0.36), Z = 0.12 + az() * 0.16;
    if (i % 3) { for (let k = 0; k < 5; k++) m.esfera(q * 0.62, C[i % 4], { x: X + cos(k * 1.257) * q * 0.62, y: Y + sin(k * 1.257) * q * 0.62, z: Z, sz: 0.6, n: 7 }); m.esfera(q * 0.4, ORO, { x: X, y: Y, z: Z + q * 0.42, n: 7 }); } else m.pon(new T.SphereGeometry(q, 7, 5), i % 2 ? '#5fae5a' : '#3f8a4c', { x: X, y: Y, z: Z - 0.1, sy: 0.55, rz: i });
  }
  return enCapa(arma(m));
}
