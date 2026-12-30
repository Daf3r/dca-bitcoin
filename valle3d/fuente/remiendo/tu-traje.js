// «Tú» en el mundo remendado: aventurero. Chaqueta de retazos cosida con el hilo del camino, la aguja larga por vara, el carrete en la mochila y un parche por cada mundo que ya cruzó.
import * as T from 'three';
import { brinquitos, COMPRA, conLaOtra, entre, HUESOS, lleva } from './tu-motor.js';
import { alumbra, CABEZA, metal, mezcla, palo, parche, pieza } from './tu-comun.js';
import { paso } from './util.js';

const HILO = '#1fa866', HILOC = '#63f0ae', MOSTAZA = '#e0a22e', CIRUELA = '#7d4a8c', TEJA = '#c9543a', PETROL = '#23808c', MUSGO = '#6c8f45', CREMA = '#f6e6c4', CUERO = '#7a4526', ORO = '#ffce5a';
/** Los mundos que ya cruzó, en su orden: el dibujo de cada parche. Al abrirse otro mundo se añade el suyo. */
const MUNDOS = [
  // El valle: el cerro con su nieve.
  ['#8fd0e8', (m) => { m.placa(new T.Shape([[-4.6, -3.4], [-0.6, 3.6], [4.6, -3.4]].map((p) => new T.Vector2(...p))), 0.5, '#3f7f5c', { z: 0.3 }).placa(new T.Shape([[-1.9, 1.3], [-0.6, 3.6], [1.2, 1.2], [0.2, 0.4], [-0.6, 1.2]].map((p) => new T.Vector2(...p))), 0.5, '#ffffff', { z: 0.5 }); }],
  // El reino: una torre con su techo.
  ['#e8d3a0', (m) => { m.bloque(4.2, 5.4, 0.7, '#b08a56', { y: -1.4, z: 0.6, r: 0.2 }).placa(new T.Shape([[-3.2, 0], [0, 4.2], [3.2, 0]].map((p) => new T.Vector2(...p))), 0.5, '#4a5fb5', { y: 1.1, z: 0.5 }).bloque(1.4, 2.4, 0.5, '#5a3826', { y: -2.6, z: 1, r: 0.2 }); }],
];
/** Puntadas a lo largo de una costura: `en(t)` da el punto y `al`, hacia dónde cruza cada una. */
const hilvana = (m, n, en, r = 0.75, op = {}) => m.sin(() => { for (let i = 0; i < n; i++) m.tubo(en((i + 0.5) / n), r, i % 2 ? HILO : HILOC, { n: 4, tramos: 2, ...op }); });

/** El capote también va remendado: dos retazos por detrás, y el ruedo de adelante, hilvanado. */
function remienda(m, { sabana }, { atras, frente }) {
  for (const [s0, s1, v0, v1, color] of [[-0.42, -0.08, 0.52, 0.76, '#2b8f93'], [-0.02, 0.36, 0.66, 0.9, '#cf4f33']]) {
    const en = (u, v, mas = 1.8) => { const [x, y, z] = atras(mezcla(s0, s1, u), mezcla(v0, v1, v)); return [x, y, z - mas]; };
    m.sin(() => m.pon(sabana(4, 3, (u, v) => en(1 - u, v)), color));
    hilvana(m, 8, (k) => { const l = Math.floor(k * 4), u = (k * 4) % 1, f = (w, d) => (l === 0 ? en(w, d, 2) : l === 1 ? en(1 - d / 2, w, 2) : l === 2 ? en(1 - w, 1 - d, 2) : en(d / 2, 1 - w, 2)); return [f(u, -0.09), f(u, 0.11)]; }, 0.65, { tapas: false, tramos: 1 });
  }
  hilvana(m, 7, (k) => [-1, 1].map((l) => { const [x, y, z] = frente(1.8 * (k - 0.5) + 0.055 * l, 0.9); return [x * 1.02, y, z + 0.5]; }), 0.65, { tapas: false, tramos: 1 });
}
/** La boina: siete gajos de otro color, inflados, cosidos con el hilo del camino; cae hacia su izquierda. */
function boina(m, { sabana }) {
  m.hueso = CABEZA;
  const P = new T.CatmullRomCurve3([[26, -0.4], [32.6, 2.2], [35.4, 7.2], [32.6, 12.6], [24, 16.6], [12, 18.8], [0, 19.4]].map(([r, y]) => new T.Vector3(r, y, 0))), q = new T.Vector3(), N = 7;
  const en = (a, v, mas = 0) => { P.getPoint(v, q); const g = Math.abs(Math.sin((a * N) / 2)), r = q.x * (1 + 0.035 * g * (1 - v)) + mas; return [Math.sin(a) * r, q.y + 1.3 * g * v * (1 - v) * 2 + mas * v, Math.cos(a) * r * 0.93]; };
  m.en({ x: 0.6, y: 84.2, z: -1, rx: -0.12, rz: 0.17 }, () => {
    m.torno([[26.2, -2], [28.4, -1.2], [28.7, 2.2], [27, 3.2]], CUERO, { sz: 0.92, n: 26 });
    m.en({ x: -2.6, y: 2.6 }, () => {
      [MOSTAZA, TEJA, PETROL, MOSTAZA, CIRUELA, MUSGO, TEJA].forEach((color, i) => { const a = (i / N) * 2 * Math.PI; m.pon(sabana(5, 7, (u, v) => en(a + (1 - u) * ((2 * Math.PI) / N), v)), color); });
      for (let i = 0; i < N; i++) { const a = (i / N) * 2 * Math.PI; hilvana(m, 3, (t) => { const v = 0.08 + 0.6 * t, d = 0.055 / (1 - v * 0.75); return [en(a - d, v - 0.012, 0.3), en(a, v, 0.8), en(a + d, v + 0.012, 0.3)]; }); }
      m.torno([[2.6, -0.8], [3, 0.6], [1.6, 1.8], [1.3, 5], [0, 5.4]], CREMA, { y: 19, n: 10 });
    });
  });
}
/** El centro del carrete. */
const CARRETE = [0, 57.6, -28.6];
/** El puño arriba, por fuera de la boina. */
const PUNO = { en: [50, 76, 5], dedos: [-0.35, 0.75, 0.5], palma: [-0.8, 0, 0.35], polo: [48, 42, -2] };
/** Con cada paso el carrete da vueltas: va soltando el hilo del camino. Una compra: alza la aguja, el hilo corre del carrete al ojo y da dos puntadas en el suelo. */
function gesto(b) {
  const H = b.slice(HUESOS), M = new T.Matrix4(), N = new T.Matrix4(), A = new T.Vector3(), B = new T.Vector3(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), I = new T.Matrix4(), C = new T.Matrix4();
  let gira = 0, zanco = 0;
  return {
    antes(t, op, quieto) {
      const u = op.compra ?? 99, k = entre(u, 0.15, 0.85, 3.5, COMPRA - 0.05) * quieto;
      if (!k) return { op };
      // Las dos puntadas: baja la punta de golpe suave y vuelve a subir.
      const baja = Math.max(entre(u, 1.5, 1.85, 1.95, 2.35), entre(u, 2.4, 2.75, 2.85, 3.25));
      return { op: { ...conLaOtra(op, PUNO, entre(u, 0.35, 1, 3.1, COMPRA - 0.2) * quieto), brinca: brinquitos(u, 0.75, 1), cielo: 0.5 * entre(u, 0.4, 0.9, 1.4, 1.8) * quieto, baja: 0.5 * baja * quieto }, alza: k, en: [mezcla(38.5, 35, baja), mezcla(57, 36, baja), mezcla(16, 23, baja)], eje: [mezcla(0.34, 0.24, baja), 0.94, mezcla(-0.02, -0.16, baja)] };
    },
    despues(t, op, { M: vara, dt }) {
      const u = op.compra ?? 99, k = entre(u, 0.5, 1.1, 3.3, 3.9), va = op.zanco ?? 0;
      if (dt > 0 && dt < 0.2 && Math.abs(va - zanco) < 1) gira += (va - zanco) * 2.4 + k * dt * 7;
      zanco = va;
      // Va con la mochila, que va con el cuerpo.
      b[1].updateMatrix(); C.copy(b[1].matrix).multiply(N.makeTranslation(0, -12, 0));
      lleva(H[0], M.makeRotationX(gira).setPosition(0, CARRETE[1], CARRETE[2]).premultiply(C).multiply(N.makeTranslation(0, -CARRETE[1], -CARRETE[2])), I);
      if (k < 0.01) { lleva(H[1], M.makeScale(1e-4, 1e-4, 1e-4).setPosition(0, 30, 0), I); return; }
      // Del carrete al ojo, por fuera de la oreja.
      A.set(19, CARRETE[1] + 6, CARRETE[2]).applyMatrix4(C); B.set(...palo(85.5)).applyMatrix4(vara);
      Y.copy(B).sub(A); const l = Y.length();
      X.set(1, 0.25, -0.35).addScaledVector(Y, -X.dot(Y) / (l * l)).normalize(); Z.crossVectors(X, Y).normalize();
      const g = l * paso(0, 0.6, k);
      lleva(H[1], M.makeBasis(X.multiplyScalar(g), Y, Z.multiplyScalar(g)).setPosition(A), I);
    },
  };
}
export const traje = (c, cruzados = 2) => {
  const { prenda, enRopa, enTorso, anchoTorso, FONDO, pano } = c, SZ = FONDO + 0.02;
  /** Puntadas que cruzan una costura, de un punto de la ropa a otro. */
  const cose = (m, a0, y0, a1, y1, n, mas = 1.5) => m.sin(() => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, a = mezcla(a0, a1, t), y = mezcla(y0, y1, t), sube = Math.abs(y1 - y0) > 4, d = sube ? [0.085, 0.7] : [0.03, 1.7]; m.tubo([enRopa(a - d[0], y - d[1], mas), enRopa(a, y, mas + 0.35), enRopa(a + d[0], y + d[1], mas)], 0.62, i % 2 ? HILO : HILOC, { n: 4, tramos: 2 }); } });
  return {
    capote: { tela: '#e2a72c', forro: '#a9741a', orilla: '#2f9e6b', sube: 6, cose: (m, q) => remienda(m, c, q), broche: (m) => m.cil(3.2, 3.2, 1.2, '#c8392f', { rx: Math.PI / 2, n: 12 }).sin(() => { for (const x of [-0.9, 0.9]) for (const y of [-0.9, 0.9]) m.cil(0.42, 0.42, 0.4, '#5c1510', { x, y, z: 0.7, rx: Math.PI / 2, n: 6 }); }) },
    gesto,
    telas: { [MOSTAZA]: ['punto', 235], [TEJA]: ['mezclilla', 235], [PETROL]: ['mezclilla', 245], [CIRUELA]: ['punto', 235], [MUSGO]: ['tela', 235], [CREMA]: ['punto', 220], [HILO]: ['punto', 235], '#2fae74': ['algodon', 255], '#23905d': ['algodon', 255], '#47507a': ['mezclilla', 235], '#d9a566': ['madera', 235], '#6b3f26': ['cuero', 225] },
    base: { pantalon: '#47507a', bota: '#6b3f26', suela: '#2a1a14', calcetin: '#58c98f', canaMas: 6 }, mangas: [MOSTAZA, PETROL], puno: CREMA,
    encima(m) {
      // El carrete, acostado: dos ruedas de madera y el hilo, con sus vueltas.
      const o = { y: CARRETE[1], z: CARRETE[2], rz: Math.PI / 2 };
      pieza(m, new T.Matrix4(), () => m.en(o, () => {
        // Los hoyos de las ruedas: con ellos se ve que da vueltas.
        m.sin(() => { for (const l of [-1, 1]) for (let i = 0; i < 3; i++) m.cil(1.5, 1.5, 0.3, '#8a5c30', { x: Math.cos(i * 2.094) * 6.6, z: Math.sin(i * 2.094) * 6.6, y: 21.2 * l, n: 7 }); });
        for (const l of [-1, 1]) m.torno([[0, -1.7], [9.6, -1.7], [10.6, -0.6], [10.6, 0.8], [9.6, 1.7], [0, 1.7]], '#d9a566', { y: 19.4 * l, n: 26 }).torno([[0, 0], [3.2, 0], [3.2, 0.6], [0, 0.7]], '#9a6a38', { y: 19.4 * l + (l > 0 ? 1.7 : -2.4), n: 14 });
        m.torno(Array.from({ length: 19 }, (_, i) => { const t = i / 18; return [7.7 + 0.75 * Math.sin(t * Math.PI) + 0.5 * Math.abs(Math.sin(t * Math.PI * 9)), mezcla(-17.8, 17.8, t)]; }), (_x, y) => (Math.floor((y + 18) / 2) % 2 ? HILO : '#2cc07a'), { n: 18 });
      }));
      // El hilo que corre del carrete al ojo de la aguja: solo se ve con una compra.
      pieza(m, new T.Matrix4(), () => alumbra(m, () => m.tubo(Array.from({ length: 13 }, (_, i) => [0.24 * Math.sin((i / 12) * Math.PI), i / 12, 0]), 0.019, '#fff', { n: 5, tramos: 22 }), HILOC, 1.05));
      for (const x of [-11, 11]) m.torno([[8.9, -1.4], [9.9, 0], [8.9, 1.4]], CUERO, { ...o, x, n: 20 });
      // El cabo suelto, por la orilla de la mochila: la espalda es de los recuerdos.
      m.tubo([[17, 60, -37], [19.6, 53, -37.6], [22.4, 46, -34.6], [22.8, 38, -31], [22.6, 30, -29.6]], 0.85, HILO, { n: 5, tramos: 10 });
    },
    ropa(m) {
      prenda(m, TEJA, 15.4);
      // Los retazos: cada uno, un paño de otro color; de lado y por detrás también.
      const J = 0.03, pon = (a0, a1, y1, y0, color, mas = 0.85) => pano(m, a0 + J, a1 - J, () => y1, () => y0, mas, color, 10, 5);
      pon(-1.05, 0, 47.4, 27.4, PETROL); pon(0, 1.05, 47.4, 27.4, CIRUELA); pon(-1.05, 0, 27.4, 16.4, TEJA, 0.6); pon(0, 1.05, 27.4, 16.4, MOSTAZA);
      pon(1.05, 2.1, 47, 31, MUSGO); pon(1.05, 2.1, 31, 16.4, MOSTAZA); pon(-2.1, -1.05, 47, 28, TEJA, 0.6); pon(-2.1, -1.05, 28, 16.4, CIRUELA); pon(2.1, 3.14, 47, 16.4, PETROL); pon(3.14, 4.18, 47, 16.4, MUSGO);
      cose(m, 0, 40, 0, 26, 5); cose(m, 0, 20.6, 0, 16.6, 2); cose(m, -1, 27.6, -0.1, 27.6, 4); cose(m, 0.1, 27.6, 1, 27.6, 4);
      for (const l of [-1, 1]) cose(m, 1.05 * l, 45, 1.05 * l, 18, 7);
      m.torno([[anchoTorso(15) + 1.4, 14.6], [anchoTorso(15.4) + 2.7, 15.2], [anchoTorso(17) + 2.6, 16.8], [anchoTorso(17.4) + 1.4, 17.4]], CUERO, { sz: SZ, n: 34 });
      // El cinto con su hebilla de botón.
      m.torno([[anchoTorso(21) + 1.4, 20.8], [anchoTorso(21.6) + 3, 21.4], [anchoTorso(25) + 3, 25], [anchoTorso(25.6) + 1.4, 25.6]], CUERO, { sz: SZ, n: 34 });
      m.en({ y: 23.2, z: enTorso(1.4)(0, 23.2) + 0.4 }, () => { m.cil(4.4, 4.4, 1.6, ORO, { rx: Math.PI / 2, n: 20 }); m.sin(() => { for (const [x, y] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) m.cil(0.62, 0.62, 0.5, CUERO, { x, y, z: 0.8, rx: Math.PI / 2, n: 8 }); }); });
      // Un parche por mundo cruzado, en el pecho: el primero a la izquierda.
      MUNDOS.slice(0, cruzados).forEach(([fondo, dibujo], i) => { const l = i % 2 ? 1 : -1, a = 0.54 * l, p = enRopa(a, 34.6, 1.7); m.en({ x: p[0], y: p[1], z: p[2], ry: a * 0.92, rx: -0.2 }, () => parche(m, 5.4, fondo, i ? '#8a4a24' : '#ffffff', (q) => q.en({ s: 0.82 }, () => dibujo(q)))); });
      // El pañuelo, corto, para que se vean los parches.
      m.torno([[13, 44.4], [19, 45], [20.6, 47.6], [19.4, 51], [14, 53.4]], '#2fae74', { sz: 0.96, n: 20 });
      m.en({ y: 44.8, z: 18.8 }, () => { for (const l of [-1, 1]) m.en({ rz: 0.62 * l }, () => m.torno([[0, -11.6], [2.6, -11], [4.4, -7.4], [3, -3], [0, 0]], '#2fae74', { sz: 0.5, n: 12 })); m.esfera(3.4, '#23905d', { z: 0.8, n: 12 }); });
    },
    gorro: (m) => boina(m, c),
    mano(m) {
      // La aguja: de acero, con la punta en el suelo y el ojo por encima del sombrero; por él pasa el hilo del camino.
      const ojo = palo(85.5), q = { x: ojo[0], y: ojo[1], z: ojo[2], rz: -0.2, rx: 0.12 };
      metal(m, () => { m.tubo([palo(-0.8), palo(26), palo(54), palo(78)], (t) => 0.3 + 1.75 * Math.min(1, t * 2.2) ** 0.8, '#fff', { n: 9, tramos: 18 }); m.en(q, () => m.pon(new T.TorusGeometry(4.3, 1.4, 7, 22).scale(1, 1.9, 1), '#fff')); }, ['#6f8088', '#a5b4ba', '#d8e1e3', '#ffffff']);
      m.tubo([palo(24.5), palo(41)], 2.3, CUERO, { n: 9, tramos: 2 });
      // El hilo entra por el ojo, le da dos vueltas y cuelga.
      const v = [palo(70, 1.6, 2.6), palo(76, 1.2, 3), palo(80.6, 0.2, 1), palo(80, 0, -2.4), palo(74, -1.8, -2.6), palo(70.4, -2.4, -0.4), palo(68.6, -2.6, 2), palo(67, 1.8, 2.6), palo(65.4, 2.6, -1.8), palo(63.6, -1.8, -1.8), palo(61.6, -1.4, 2.6), palo(58, 2.6, 3.4), palo(51, 3.4, 4), palo(45.4, 5, 3.6)];
      m.tubo(v, 1.1, HILO, { n: 5, tramos: 38 });
    },
  };
};
/** La luz que da de noche: el hilo del camino, que alumbra en el ojo de la aguja. En qué hueso va (la vara), dónde, de qué tamaño y de qué color. */
export const luzTu = [HUESOS + 2, [...palo(76), 34], '#4fe6a0', 0.7];
/** Dónde se posa el búho: en el ojo de la aguja. */
export const posaTu = [40, 94.5, 25.4];
/** Lo que ocupa el sombrero más allá del cuerpo, en metros: [medio ancho, desde qué altura, hasta cuál]. Quien se le para detrás no puede quedar tapado (tres-camino.js). */
export const GORRO_TU = [[3.2, 5.8, 8.2]];
/** De frente, saludando o con el gesto de una compra, en metros desde sus pies: hasta dónde llega a la izquierda y a la derecha, y su silueta en cajas, [de, a, abajo, arriba]. Con esto se encuadra en la tele (vuelo-tele.js). */
export const CONTORNO = [-4.1, 4.9, [[-2.7, 2.7, -0.7, 4], [-3.1, 3.1, 3.6, 8.4], [-4, -2, 3, 6.4], [1.6, 3.7, -0.4, 8]]];
