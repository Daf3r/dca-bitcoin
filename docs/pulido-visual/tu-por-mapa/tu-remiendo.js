// «Tú» en el mundo remendado: aventurero. Un dedal por casco, chaqueta de retazos cosida con el hilo del camino, la aguja larga por vara, el carrete en la mochila y un parche por cada mundo que ya cruzó.
import * as T from 'three';
import { CABEZA, metal, mezcla, palo, parche, visteTu } from './tu-comun.js';

const HILO = '#1fa866', HILOC = '#63f0ae', MOSTAZA = '#e0a22e', CIRUELA = '#7d4a8c', TEJA = '#c9543a', PETROL = '#23808c', MUSGO = '#6c8f45', CREMA = '#f6e6c4', CUERO = '#7a4526', ORO = '#ffce5a';
/** Los mundos que ya cruzó, en su orden: el dibujo de cada parche. Al abrirse otro mundo se añade el suyo. */
const MUNDOS = [
  // El valle: el cerro con su nieve.
  ['#8fd0e8', (m) => { m.placa(new T.Shape([[-4.6, -3.4], [-0.6, 3.6], [4.6, -3.4]].map((p) => new T.Vector2(...p))), 0.5, '#3f7f5c', { z: 0.3 }).placa(new T.Shape([[-1.9, 1.3], [-0.6, 3.6], [1.2, 1.2], [0.2, 0.4], [-0.6, 1.2]].map((p) => new T.Vector2(...p))), 0.5, '#ffffff', { z: 0.5 }); }],
  // El reino: una torre con su techo.
  ['#e8d3a0', (m) => { m.bloque(4.2, 5.4, 0.7, '#b08a56', { y: -1.4, z: 0.6, r: 0.2 }).placa(new T.Shape([[-3.2, 0], [0, 4.2], [3.2, 0]].map((p) => new T.Vector2(...p))), 0.5, '#4a5fb5', { y: 1.1, z: 0.5 }).bloque(1.4, 2.4, 0.5, '#5a3826', { y: -2.6, z: 1, r: 0.2 }); }],
];
export const tuRemiendo = (c, cruzados = 2) => {
  const { prenda, enRopa, enTorso, anchoTorso, FONDO, pano } = c, SZ = FONDO + 0.02;
  /** Puntadas que cruzan una costura, de un punto de la ropa a otro. */
  const cose = (m, a0, y0, a1, y1, n, mas = 1.5) => m.sin(() => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, a = mezcla(a0, a1, t), y = mezcla(y0, y1, t), sube = Math.abs(y1 - y0) > 4, d = sube ? [0.085, 0.7] : [0.03, 1.7]; m.tubo([enRopa(a - d[0], y - d[1], mas), enRopa(a, y, mas + 0.35), enRopa(a + d[0], y + d[1], mas)], 0.62, i % 2 ? HILO : HILOC, { n: 5, tramos: 3 }); } });
  return {
    base: { pantalon: '#47507a', bota: '#6b3f26', suela: '#2a1a14', calcetin: '#58c98f', canaMas: 6 }, mangas: [MOSTAZA, PETROL], puno: CREMA,
    encima(m) {
      // El carrete, acostado: dos ruedas de madera y el hilo, con sus vueltas.
      const o = { y: 57.6, z: -28.6, rz: Math.PI / 2 };
      m.en(o, () => {
        for (const l of [-1, 1]) m.torno([[0, -1.7], [9.6, -1.7], [10.6, -0.6], [10.6, 0.8], [9.6, 1.7], [0, 1.7]], '#d9a566', { y: 19.4 * l, n: 26 }).torno([[0, 0], [3.2, 0], [3.2, 0.6], [0, 0.7]], '#9a6a38', { y: 19.4 * l + (l > 0 ? 1.7 : -2.4), n: 14 });
        m.torno(Array.from({ length: 19 }, (_, i) => { const t = i / 18; return [7.7 + 0.75 * Math.sin(t * Math.PI) + 0.5 * Math.abs(Math.sin(t * Math.PI * 9)), mezcla(-17.8, 17.8, t)]; }), (_x, y) => (Math.floor((y + 18) / 2) % 2 ? HILO : '#2cc07a'), { n: 18 });
      });
      for (const x of [-11, 11]) m.torno([[8.9, -1.4], [9.9, 0], [8.9, 1.4]], CUERO, { ...o, x, n: 20 });
      // El cabo suelto, por la espalda.
      m.tubo([[4, 58, -37.2], [5, 50, -38.4], [3.6, 42, -37.6], [6.2, 34, -38.6], [4.4, 29.4, -40]], 0.85, HILO, { n: 5, tramos: 14 });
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
      // El remiendo de la rodilla no: queda debajo de la chaqueta. En la espalda, la bolsa lleva los mismos parches, más grandes.
      MUNDOS.slice(0, cruzados).forEach(([fondo, dibujo], i) => m.en({ x: i ? -7.6 : 7.6, y: 23, z: -39.2, ry: Math.PI }, () => parche(m, 6, fondo, i ? '#8a4a24' : '#ffffff', dibujo)));
    },
    gorro(m) {
      m.hueso = CABEZA;
      const S = 0.93, P = [[28.4, -1.6], [31.6, -1.3], [32.6, 0.4], [31.6, 2.1], [29.4, 2.8], [28.6, 7], [27.4, 14], [25.8, 21], [23.6, 26.6], [20, 30.8], [14.4, 33.6], [7, 34.8], [0, 35]];
      m.en({ y: 81.2, z: -0.8, rx: -0.12, rz: -0.08 }, () => {
        metal(m, () => m.torno(P, '#fff', { sz: S, n: 34 }), ['#8f5c14', '#bf7d20', '#dc9a30', '#ffdf94']);
        metal(m, () => m.torno([[28.8, 5], [29.9, 5.7], [29.7, 7.1], [28.4, 7.8]], '#fff', { sz: S, n: 34 }), ['#74450c', '#9c6217', '#c98a2a', '#ffdf94']);
        // Los hoyitos del dedal: tres hileras, y arriba, un redondel.
        m.sin(() => {
          for (const [y, r, n, f] of [[12.4, 27.85, 12, 0], [18.2, 26.65, 12, 0.5], [24, 24.8, 12, 0]]) for (let i = 0; i < n; i++) { const a = ((i + f) / n) * 6.2832; m.esfera(1, '#8a5716', { x: Math.sin(a) * r, y, z: Math.cos(a) * r * S, ry: a, sx: 1.75, sy: 1.75, sz: 0.5, n: 6 }); }
          for (let i = 0; i < 7; i++) { const a = (i / 6) * 6.2832, r = i < 6 ? 11 : 0; m.esfera(1, '#8a5716', { x: Math.sin(a) * r, y: i < 6 ? 34.2 : 35, z: Math.cos(a) * r * S, sx: 1.6, sy: 0.5, sz: 1.6, n: 8 }); }
        });
      });
    },
    mano(m) {
      // La aguja: de acero, con la punta en el suelo y el ojo por encima del dedal; por él pasa el hilo del camino.
      const ojo = palo(85.5), q = { x: ojo[0], y: ojo[1], z: ojo[2], rz: -0.2, rx: 0.12 };
      metal(m, () => { m.tubo([palo(-0.8), palo(26), palo(54), palo(78)], (t) => 0.3 + 1.75 * Math.min(1, t * 2.2) ** 0.8, '#fff', { n: 9, tramos: 18 }); m.en(q, () => m.pon(new T.TorusGeometry(4.3, 1.4, 7, 22).scale(1, 1.9, 1), '#fff')); }, ['#6f8088', '#a5b4ba', '#d8e1e3', '#ffffff']);
      m.tubo([palo(24.5), palo(41)], 2.3, CUERO, { n: 9, tramos: 2 });
      // El hilo entra por el ojo, le da dos vueltas y cuelga.
      const v = [palo(70, 1.6, 2.6), palo(76, 1.2, 3), palo(80.6, 0.2, 1), palo(80, 0, -2.4), palo(74, -1.8, -2.6), palo(70.4, -2.4, -0.4), palo(68.6, -2.6, 2), palo(67, 1.8, 2.6), palo(65.4, 2.6, -1.8), palo(63.6, -1.8, -1.8), palo(61.6, -1.4, 2.6), palo(58, 2.6, 3.4), palo(51, 3.4, 4), palo(45.4, 5, 3.6)];
      m.tubo(v, 1.1, HILO, { n: 5, tramos: 48 });
    },
  };
};
/** La luz que da de noche: el hilo del camino, que alumbra en el ojo de la aguja. [dónde, tamaño], color y fuerza. */
export const luzRemiendo = [[...palo(76), 34], '#4fe6a0', 0.7];
export const vistenTuRemiendo = (c) => ({ 'tu-remiendo': (m) => visteTu(m, c, tuRemiendo(c)), 'camina-remiendo': (m) => visteTu(m, c, tuRemiendo(c), false) });
