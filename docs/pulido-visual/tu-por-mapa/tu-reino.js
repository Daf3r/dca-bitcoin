// «Tú» en el reino: aprendiz de mago. Sombrero de punta doblada, túnica, capa corta por detrás de los brazos, un bastón enroscado y un libro que flota a su lado y le alumbra. Sin emblemas.
import * as T from 'three';
import { alumbra, CABEZA, CUERPO, mece, metal, mezcla, palo, pieza, telaDoble, visteTu } from './tu-comun.js';

const VIO = '#6b48b8', VIOO = '#4d3390', LILA = '#9a7fe0', ORO = '#ffce5a', OROO = '#d99b2b', FORRO = '#f2b94a', CUERO = '#7a4526', MADERA = '#86603c', MADERAO = '#6a4527', TAPA = '#1f8a8c', TAPAO = '#15696d';
/** La capa: `s`, de un lado al otro (-1 a 1); `v`, del cuello al ruedo. Pasa por detrás de los brazos y se abre a los lados de la mochila. */
const capa = (s, v) => {
  const q = v ** 0.75, x = s * mezcla(15, 42, q), hondo = mezcla(-12.5, -25, v ** 0.6), orilla = mezcla(-3, -10.5, v ** 0.55), k = Math.abs(s) ** 2.4;
  return [x, mezcla(49.6, 8.4, v) + 1.4 * k * v, mezcla(hondo, orilla, k) + 1.5 * v * Math.cos(s * 14)];
};
/** El libro que flota: dónde queda su lomo. */
export const LIBRO = [-46, 57, 17];
/** Media parte del libro, de un lado del lomo: la tapa, sus esquinas de oro y las hojas, que alumbran. */
function mitad(m, l) {
  m.en({ ry: -0.52 * l }, () => {
    m.bloque(14.4, 19.4, 1.5, TAPA, { x: 7.4 * l, r: 0.6 });
    m.bloque(13, 17.4, 2.4, '#e9d8ad', { x: 7 * l, z: 1.7, r: 0.8 });
    metal(m, () => { for (const y of [-8.4, 8.4]) m.bloque(3.4, 3.4, 2.1, '#fff', { x: 13.2 * l, y, z: 0, r: 0.5 }); }, ['#a86c14', '#dda032', '#ffd877', '#fff4cf']);
    alumbra(m, () => m.bloque(11.8, 16, 0.6, '#fff', { x: 6.8 * l, z: 2.9, r: 0.2 }), '#fff3cf', 1.12);
    m.sin(() => { for (const y of [5.4, 2.6, -0.2, -3, -5.8]) m.bloque(y === 5.4 && l < 0 ? 5 : 8.4, 0.75, 0.3, '#c69a57', { x: 6.8 * l, y, z: 3.3, r: 0.1 }); });
  });
}
export const tuReino = (c) => {
  const { prenda, enRopa, anchoTorso, FONDO, sabana, ala } = c, SZ = FONDO + 0.02;
  return {
    base: { pantalon: '#3a2b63', bota: '#5a3826', suela: '#2a1a14', calcetin: ORO, canaMas: 6, orejas: 'ala' }, mangas: [VIO], puno: ORO,
    encima(m) {
      // Encima de la mochila, dos pergaminos y la manta.
      m.cil(6.2, 6.2, 40, VIOO, { y: 55.6, z: -29, rz: Math.PI / 2, n: 18 }).sin(() => [-1, 1].forEach((l) => m.cil(3.9, 3.9, 0.6, LILA, { x: 20.1 * l, y: 55.6, z: -29, rz: Math.PI / 2, n: 16 })));
      m.cil(3.1, 3.1, 50, '#f4e6c2', { y: 63.4, z: -31, rz: Math.PI / 2, n: 12 });
      for (const x of [-11, 11]) m.torno([[6.2, -1.5], [7.1, 0], [6.2, 1.5]], CUERO, { x, y: 55.6, z: -29, rz: Math.PI / 2, n: 16 }).torno([[3.1, -1.2], [3.8, 0], [3.1, 1.2]], '#c2384a', { x, y: 63.4, z: -31, rz: Math.PI / 2, n: 12 });
    },
    ropa(m) {
      prenda(m, VIO, 14);
      const an = (y) => anchoTorso(y);
      m.torno([[an(13.4) + 1.2, 13], [an(14) + 3, 13.8], [an(17) + 2.9, 17], [an(17.6) + 1.4, 17.7]], FORRO, { sz: SZ, n: 34 });
      m.torno([[an(23) + 1.2, 22.6], [an(23.4) + 2.9, 23.2], [an(26.4) + 2.9, 26.6], [an(27) + 1.2, 27.2]], CUERO, { sz: SZ, n: 34 });
      const h = enRopa(0, 24.9, 1.6);
      metal(m, () => m.pon(new T.TorusGeometry(3.2, 0.95, 7, 18), '#fff', { x: h[0], y: h[1], z: h[2] }), ['#a86c14', '#dda032', '#ffd877', '#fff4cf']);
      // Una bolsita al cinto.
      const b = enRopa(-0.72, 19.6, 3);
      m.en({ x: b[0], y: b[1], z: b[2], ry: -0.72 }, () => m.torno([[0, -4.6], [3.6, -4], [4.6, -1], [3.6, 2], [1.6, 3.4], [2.6, 5], [0, 5.2]], '#b5763c', { sz: 0.72, n: 14 }).torno([[1.7, 2.8], [2.4, 3.4], [1.7, 4]], ORO, { sz: 0.8, n: 12 }));
      // La capa, de dos caras, con su orilla dorada.
      const n0 = m.partes.length, vuela = (y) => (40 - y) / 34;
      telaDoble(m, sabana, 28, 9, (u, v) => capa(2 * u - 1, v), FORRO, VIOO, 1.1);
      m.tubo([...Array.from({ length: 9 }, (_, i) => capa(-1, i / 8)), ...Array.from({ length: 23 }, (_, i) => capa(-1 + (i + 1) / 12, 1)), ...Array.from({ length: 9 }, (_, i) => capa(1, 1 - i / 8))], 0.95, OROO, { n: 5, tramos: 64 });
      mece(m, n0, vuela);
      // El cuello, que la sujeta por delante con su broche.
      m.torno([[an(42) + 1, 41.6], [an(42.6) + 3.6, 42.6], [an(45) + 4.6, 45.6], [18.4, 49.6], [13.4, 52.6]], VIOO, { sz: 0.95, n: 32 }).torno([[an(41.8) + 2.6, 41], [an(42) + 4, 41.8], [an(42.6) + 3.4, 42.8]], OROO, { sz: 0.95, n: 32 });
      metal(m, () => m.esfera(1, '#fff', { y: 44.6, z: 20.2, sx: 3.5, sy: 3.5, sz: 1.6, n: 14 }), ['#a86c14', '#dda032', '#ffd877', '#fff4cf']);
      m.sin(() => m.esfera(1, '#37c4b4', { y: 44.7, z: 21.5, sx: 1.9, sy: 1.9, sz: 0.9, n: 10 }));
      // El libro: dos mitades, cada una con su hueso, para abrirse y cerrarse (y flotar) sin costar un dibujo más.
      for (const l of [-1, 1]) pieza(m, new T.Matrix4().makeTranslation(...LIBRO), () => m.en({ x: LIBRO[0], y: LIBRO[1], z: LIBRO[2], rx: -0.42, ry: 0.42, rz: 0.1 }, () => {
        mitad(m, l);
        if (l < 0) m.cil(1.7, 1.7, 19.6, TAPAO, { z: -0.2, n: 10 });
        else m.sin(() => m.tubo([[1, -8, 3.2], [1.6, -13, 3.6], [0.6, -16.4, 3], [1.8, -19.6, 3.4]], 0.85, '#d8432f', { n: 5, tramos: 10 }));
      }));
      m.hueso = CUERPO;
    },
    gorro(m) {
      m.hueso = CABEZA;
      m.en({ y: 84.4, z: -1, rx: -0.1 }, () => {
        ala(m, VIOO, { r0: 21, r1: 43.5, sz: 0.94, grueso: 2.3, alza: (a, v) => v * v * (2.8 * Math.sin(a * 2 + 0.6) - 1.6 * Math.cos(a)) });
        // La copa sube, se quiebra y la punta se va a un lado: un solo tubo que se afina.
        m.tubo([[0, -0.4, 0], [0, 8, -0.4], [-0.6, 17, -1.6], [-3, 26, -4], [-8.6, 32.6, -6.4], [-16.4, 34.4, -7.4], [-22, 30.4, -7]], (t) => (t < 0.12 ? 25 - 6 * t : mezcla(24.3, 1.9, ((t - 0.12) / 0.88) ** 0.72)), VIO, { n: 24, tramos: 20 });
        m.torno([[24.6, 0.6], [26.1, 1.4], [25, 7], [23.6, 7.8]], ORO, { sz: 0.98, n: 34 });
        metal(m, () => m.pon(new T.TorusGeometry(3.6, 1.05, 7, 4).rotateZ(Math.PI / 4), '#fff', { y: 4.4, z: 25.8, rx: -0.12 }), ['#8a5310', '#c98a22', '#f7c65a', '#fff4cf']);
        // Una pluma de escribir, prendida en la cinta.
        m.en({ x: 21.6, y: 3.6, z: 12.6, ry: 1.02, rz: -0.52, rx: -0.3 }, () => { m.torno([[0, 0], [2, 4], [4.2, 11], [4.4, 17], [2.8, 23], [0, 27]], '#eafaf6', { sz: 0.24, n: 12 }); m.sin(() => m.tubo([[0, -4, 0.9], [0, 10, 1.3], [0, 25, 0.5]], 0.5, '#3aa79b', { n: 5, tramos: 8 })); });
      });
    },
    mano(m) {
      // El bastón: madera torcida que arriba se enrosca, con dos hojas.
      const v = [palo(-0.6), palo(12, 0.7, -0.4), palo(26, -0.3, 0.3), palo(38), palo(50, 0.8, 0.2), palo(59, -0.4), palo(67, 0.6), palo(73.6, 5.4, 0.4), palo(75, 12.4, 0.8), palo(70, 17, 0.8), palo(64, 14.6, 0.6), palo(64.6, 9.6, 0.4), palo(68, 9.4, 0.4)];
      m.tubo(v, (t) => (t < 0.6 ? 1.9 + 0.5 * t : 2.2 - 2.9 * (t - 0.6)), MADERA, { n: 8, tramos: 50 }).tubo([palo(24), palo(33), palo(42, 0.3)], 2.5, MADERAO, { n: 9, tramos: 5 });
      for (const [x, y, z, rz] of [[...palo(60.5, -1), 0.9], [...palo(63.4, 2.4), -0.7]]) m.en({ x, y, z, rz }, () => m.torno([[0, 0], [1.9, 2.2], [2.4, 4.6], [1.4, 7.2], [0, 8.6]], '#5fae5a', { sz: 0.3, n: 10 }));
      m.tubo([palo(56, -1.8, 1.2), palo(54.6, 1.4, 2.8), palo(48, 2.6, 2.8), palo(43, 1.2, 2.6)], (t) => 1.25 - 0.4 * t, '#ff8f2e', { n: 6, tramos: 10 });
    },
  };
};
export const vistenTuReino = (c) => ({ 'tu-reino': (m) => visteTu(m, c, tuReino(c)), 'camina-reino': (m) => visteTu(m, c, tuReino(c), false) });
