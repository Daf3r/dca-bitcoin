// «Tú» en el valle: montañista. Casco con su linterna, chaqueta roja, arnés, la cuerda cruzada al pecho y el piolet por vara.
import * as T from 'three';
import { brinquitos, COMPRA, conLaOtra, entre } from './tu-motor.js';
import { alumbra, CABEZA, cinta, metal, mezcla, mosqueton, palo } from './tu-comun.js';

const ROJO = '#d63f2e', ROJOO = '#a92c22', NAVY = '#27355c', AMARILLO = '#ffc42e', AMARILLOO = '#e39a17', CUERDA = '#28a79d', CUERDAO = '#1a7f79', CINTA = '#f3e9d6', MADERA = '#c98d4c', CUERO = '#6b3d22', ORO = '#ffce5a';
export const traje = (c) => {
  const { prenda, enRopa, enTorso, anchoTorso, FONDO, visera } = c, SZ = FONDO + 0.02;
  return {
    capote: { tela: '#f6c22f', forro: '#c98a12', orilla: '#2b3f73', sube: 4, pecho: 2.6, broche: (m) => m.esfera(2.6, '#2b3f73', { sz: 0.55, n: 12 }) },
    gesto,
    telas: { [ROJO]: ['mezclilla', 165], [ROJOO]: ['punto', 230], [NAVY]: ['mezclilla', 235], [AMARILLO]: ['pintura', 150], [AMARILLOO]: ['pintura', 150], [CUERDA]: ['punto', 255], [CUERDAO]: ['punto', 255], [CINTA]: ['tela', 200], [MADERA]: ['madera', 235], [CUERO]: ['cuero', 230], '#7a4425': ['cuero', 215] },
    gira: 1.1, fuera: 7,
    base: { pantalon: NAVY, bota: '#7a4425', suela: '#2a1a14', calcetin: AMARILLO, canaMas: 7 }, mangas: [ROJO], puno: NAVY,
    ropa(m) {
      prenda(m, ROJO, 16.5);
      // La hombrera azul, con su filo, y el cierre.
      const an = (y) => anchoTorso(y) + 2.2;
      m.torno([[an(40.4), 40.4], [an(42), 42], [an(45), 45], [an(48), 48], [12, 51.8], [6, 53]], NAVY, { sz: SZ, n: 34 }).torno([[an(39) - 0.2, 39], [an(39.8) + 0.5, 39.9], [an(40.8) - 0.2, 40.8]], CINTA, { sz: SZ, n: 34 });
      m.torno([[12.4, 45.6], [17.4, 46.6], [17.8, 49.6], [15, 52.6], [11.6, 53]], ROJOO, { sz: 0.95, n: 28 });
      m.sin(() => m.tubo([20, 26, 32, 38, 44].map((y) => [0, y, enTorso(0.7)(0, y)]), 0.75, CINTA, { n: 5, tramos: 10 }));
      // El arnés: la cinta de la cintura, las de las piernas y dos mosquetones.
      m.torno([[anchoTorso(21) + 1.6, 20.6], [anchoTorso(21.6) + 3.2, 21.4], [anchoTorso(24.6) + 3.2, 24.8], [anchoTorso(25) + 1.6, 25.6]], CUERDAO, { sz: SZ, n: 34 });
      for (const l of [-1, 1]) cinta(m, enRopa, [[0.2 * l, 21], [0.5 * l, 15.4], [l, 13.2], [1.6 * l, 13.4], [2.2 * l, 16], [2.6 * l, 21]], 1.7, CUERDAO, 1.5, 16, 6);
      m.bloque(5.4, 5, 1.6, ORO, { y: 23, z: enTorso(1.6)(0, 23), r: 0.7 });
      metal(m, () => { for (const [a, y] of [[-0.42, 17.4], [-0.62, 17.8]]) { const p = enRopa(a, y, 3.4); mosqueton(m, '#fff', { x: p[0], y: p[1], z: p[2], ry: a + 0.5, rz: 0.12 }); } });
      // La cuerda, en tres vueltas: del hombro izquierdo a la cadera derecha, y por debajo de la mochila.
      for (const [d, mas, color] of [[0, 3.4, CUERDA], [3.1, 2.9, CUERDAO], [-3.1, 2.9, CUERDA]]) m.tubo(new T.CatmullRomCurve3([[-0.98, 47.4], [-0.55, 43], [0, 36], [0.55, 29.4], [1.15, 25.6], [1.9, 25], [2.7, 29], [3.5, 36], [4.3, 43.4], [4.8, 47.6]].map(([a, y]) => new T.Vector3(a, (y + d * (0.86 - 0.3 * Math.abs(a - 1.9) / 3)) * 0.05, 0)), false, 'centripetal').getPoints(40).map((q) => enRopa(q.x, q.y / 0.05, mas)), 1.45, color, { n: 6, tramos: 44, tapas: false });
    },
    gorro(m) {
      m.hueso = CABEZA;
      m.en({ y: 81.6, z: -0.8, rx: -0.09 }, () => {
        const S = 0.93, R = [[29.4, -0.6], [30.6, 0.6], [30.5, 5], [29.6, 10], [27.4, 15.4], [23.6, 20], [18, 23.6], [10, 26], [0, 26.8]], en = (a, i) => [Math.sin(a) * (R[i][0] + 0.2), R[i][1], Math.cos(a) * (R[i][0] + 0.2) * S];
        m.torno(R, AMARILLO, { sz: S, n: 36 }).torno([[29.8, -1.4], [31.8, -0.8], [32, 1.2], [30.4, 2.2]], AMARILLOO, { sz: S, n: 36 });
        visera(m, AMARILLOO, 0.5, 30.6, 5.4, S);
        // Tres nervios de adelante atrás, y la cinta de la linterna.
        for (const x of [-9.5, 0, 9.5]) m.tubo(Array.from({ length: 9 }, (_, i) => { const t = -1 + i / 4, k = Math.sqrt(1 - (x / 31) ** 2), a = t * 1.16; return [x, Math.cos(a) * 26.8 * k + (k < 1 ? 0.2 : 0.4), Math.sin(a) * 29.4 * k * S]; }), 1.5, '#ffd968', { n: 6, tramos: 18 });
        m.torno([[30.4, 5.6], [31.4, 6.2], [30.9, 9.4], [29.7, 10]], NAVY, { sz: S, n: 36 });
        m.en({ y: 8.4, z: en(0, 2)[2] + 1.8 }, () => {
          m.bloque(13.4, 9.6, 5, NAVY, { r: 1.8 });
          metal(m, () => m.torno([[3.4, 0], [4.7, 0.2], [4.7, 2.6], [3.8, 2.8]], '#fff', { z: 1.4, rx: Math.PI / 2, n: 18 }));
          m.sin(() => m.esfera(3.8, '#dff3ff', { z: 3.4, sz: 0.4, n: 14 }));
          alumbra(m, () => m.esfera(3.9, '#fff', { z: 3.5, sz: 0.42, n: 14 }), '#fff2c4', 1.5, true);
        });
      });
      // El barbiquejo: de la orilla del casco a debajo de la barbilla.
      for (const l of [-1, 1]) m.tubo([[27.4 * l, 80, 8.6], [27.2 * l, 71, 13], [23.4 * l, 60, 16], [17.6 * l, 51.6, 16.4]], 0.95, NAVY, { n: 5, tramos: 14 });
    },
    mano(m) {
      // El piolet: el regatón clavado, el mango de fresno y la cabeza de acero, con el pico hacia afuera.
      m.tubo([palo(3), palo(33), palo(62.5)], 1.85, MADERA, { n: 9, tramos: 6 }).tubo([palo(24.5), palo(41)], 2.35, CUERO, { n: 9, tramos: 2 });
      const [x, y, z] = palo(64.4);
      metal(m, () => {
        m.tubo([palo(-1), palo(2), palo(6)], (t) => 0.3 + 1.9 * Math.min(1, t * 1.6), '#fff', { n: 8, tramos: 5 });
        m.en({ x: x + 1, y, z, ry: -0.72, rz: -0.1, s: 0.96 }, () => {
          m.bloque(5.6, 5.4, 4.6, '#fff', { y: -0.4, r: 1.2 });
          m.tubo([[1.6, 0.4, 0], [8, 1.2, 0], [14.6, -1, 0], [20.6, -6.6, 0]], (u) => mezcla(2.3, 0.35, u), '#fff', { n: 7, tramos: 12 });
          m.pon(pala(), '#fff');
        });
      });
      m.tubo([palo(58, -1.6, 1.4), palo(56, 1.4, 3), palo(49, 2.4, 2.8), palo(43, 1, 2.6)], (t) => 1.3 - 0.4 * t, '#ff8f2e', { n: 6, tramos: 10 });
    },
  };
};
/** La pala del piolet: una hoja que se abre y termina en filo. */
function pala() {
  const f = new T.Shape([[0, 1.6], [-4, 1.9], [-8.4, 4.4], [-9.4, -0.2], [-8.4, -4.2], [-4, -1.8], [0, -1.6]].map((p) => new T.Vector2(...p)));
  return new T.ExtrudeGeometry(f, { depth: 1.3, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.5, bevelSegments: 1, curveSegments: 4 }).rotateX(Math.PI / 2).translate(0, 0.9, 0);
}
/** El puño arriba, por fuera de la oreja. */
const PUNO = { en: [50, 77, 5], dedos: [-0.35, 0.75, 0.5], palma: [-0.8, 0, 0.35], polo: [48, 44, -2] };
/** Una compra: levanta el piolet, con el otro puño arriba y dos brinquitos, y lo vuelve a plantar. */
const gesto = () => ({
  antes(t, op, quieto) {
    const u = op.compra ?? 99, k = entre(u, 0.15, 0.85, 3.2, COMPRA - 0.1) * quieto, bombea = Math.sin((u - 0.8) * 7.6) * entre(u, 0.8, 1.1, 2.7, 3.1);
    if (!k) return { op };
    return { op: { ...conLaOtra(op, PUNO, entre(u, 0.35, 1, 3, COMPRA - 0.3) * quieto), brinca: brinquitos(u, 0.95), cielo: 0.45 * k }, alza: k, en: [38.5, 57 + 3.2 * bombea, 16], eje: [0.4, 0.9, -0.02 + 0.06 * bombea] };
  },
  despues() {},
});
/** La luz que da de noche: en qué hueso va (la cabeza: mira hacia donde él mira), dónde, de qué tamaño y de qué color. */
export const luzTu = [CABEZA, [0, 41, 34, 34], '#ffe6b0', 0.75];
/** Dónde se posa el búho: en la cabeza del piolet. */
export const posaTu = [40, 67, 22.8];
/** Lo que ocupa el sombrero más allá del cuerpo, en metros: [medio ancho, desde qué altura, hasta cuál]. Quien se le para detrás no puede quedar tapado (tres-camino.js). */
export const GORRO_TU = [[3, 5.8, 8.3]];
/** De frente, saludando o con el gesto de una compra, en metros desde sus pies: hasta dónde llega a la izquierda y a la derecha, y su silueta en cajas, [de, a, abajo, arriba]. Con esto se encuadra en la tele (vuelo-tele.js). */
export const CONTORNO = [-4.1, 5.4, [[-2.7, 2.7, -0.7, 4], [-2.9, 2.9, 3.6, 8.4], [-4, -2, 3, 6.4], [1.6, 4.2, -0.4, 6]]];
