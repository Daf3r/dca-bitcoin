// «Tú» en la ceiba: sube por el árbol más grande. Arnés de cintas, la cuerda enrollada sobre la mochila, una cinta tejida en la frente con su flor y una hoja gigante de sombrilla. Su mapa todavía no existe.
import * as T from 'three';
import { CABEZA, cinta, metal, mezcla, mosqueton, palo, telaDoble, visteTu } from './tu-comun.js';

const CREMA = '#fbe6bd', FUCSIA = '#d6336c', FUCSIAO = '#a3224f', VERDE = '#3f9c55', VERDEC = '#86cc6e', NERVIO = '#d3ec9a', TALLO = '#6fae4a', CUERDA = '#f0cf86', CUERDAO = '#cda255', ORO = '#ffce5a', AGUA = '#29b3a6';
/** La hoja: `u`, de la base a la punta; `v`, de una orilla a la otra. Cae por los lados y por delante, como un paraguas. */
const BASE = [23, 104, -20], ECHA = 0.62;
const hoja = (u, v) => {
  const s = v * 2 - 1, w = 38 * Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.88) ** 0.72) ** 0.7 * (u > 0.985 ? 0.12 : 1), oreja = u < 0.16 ? (1 - u / 0.16) * 9 * Math.abs(s) ** 0.8 : 0;
  const largo = u * 62 - oreja, x = s * w, onda = 1.3 * Math.sin(u * 17 + Math.abs(s) * 2) * Math.abs(s) ** 2;
  const y = -((largo - 14) ** 2) * 0.0066 - (x * x) * 0.0098 + 1.3 * Math.abs(s) ** 0.5 + onda, g = -0.62; // va cruzada: de atrás a la derecha hacia delante a la izquierda
  // La echa para atrás, sobre el hombro: así, de frente se le ve la cara de abajo, con sus nervios.
  const X = x * Math.cos(g) + (largo - 8) * Math.sin(g), Z = -x * Math.sin(g) + (largo - 8) * Math.cos(g), C = Math.cos(ECHA), S = Math.sin(ECHA);
  return [BASE[0] + X, BASE[1] + y * C + Z * S, BASE[2] + Z * C - y * S];
};
export const tuCeiba = (c) => {
  const { prenda, enRopa, enTorso, anchoTorso, FONDO, sabana, flor } = c, SZ = FONDO + 0.02;
  return {
    base: { pantalon: '#6d5236', bota: '#8a4a24', suela: '#2a1a14', calcetin: AGUA, canaMas: 6, orejas: 'arriba' }, mangas: [CREMA], puno: AGUA, manga: 0.52,
    encima(m) {
      // La cuerda, enrollada y amarrada por el medio.
      for (const [k, dy, dz, color] of [[1, 0, 0, CUERDA], [0.93, 3.1, 0.6, CUERDAO], [1, 6.1, -0.2, CUERDA]]) m.pon(new T.TorusGeometry(12.6, 1.85, 7, 30).rotateX(Math.PI / 2), color, { y: 53.4 + dy, z: -29.4 + dz, sx: 1.28 * k, sz: 0.78 * k });
      for (const x of [-15.6, 15.6]) m.torno([[2, -5.6], [3.6, -4.8], [3.8, 4.8], [2, 5.6]], FUCSIA, { x, y: 56.5, z: -29.4, sz: 1.1, n: 12 });
    },
    ropa(m) {
      prenda(m, CREMA, 16.5);
      m.sin(() => m.tubo([20, 28, 36, 44].map((y) => [0, y, enTorso(0.3)(0, y)]), 0.6, '#dcbf88', { n: 5, tramos: 10 }));
      m.torno([[12, 45], [17.8, 45.8], [18, 48.6], [13.4, 51.4]], AGUA, { sz: 0.95, n: 28 });
      // El arnés: cintura, piernas y pecho, con sus hebillas y el aro de adelante.
      m.torno([[anchoTorso(21) + 1.4, 20.4], [anchoTorso(21.6) + 3.3, 21.2], [anchoTorso(25.4) + 3.3, 25.6], [anchoTorso(26) + 1.4, 26.4]], FUCSIA, { sz: SZ, n: 34 }).torno([[anchoTorso(22) + 3, 22.4], [anchoTorso(23) + 3.8, 23.4], [anchoTorso(24) + 3, 24.4]], '#ff8fb3', { sz: SZ, n: 34 });
      for (const l of [-1, 1]) {
        cinta(m, enRopa, [[0.12 * l, 21.4], [0.42 * l, 15.4], [0.95 * l, 12.8], [1.6 * l, 13.4], [2.2 * l, 16], [2.6 * l, 21]], 1.6, FUCSIA, 1.3, 16);
        cinta(m, enRopa, [[0.1 * l, 26], [0.34 * l, 33.6], [0.62 * l, 41], [0.98 * l, 47.4]], 1.6, FUCSIAO, 2, 10);
        const p = enRopa(0.5 * l, 38, 2.4);
        m.en({ x: p[0], y: p[1], z: p[2], ry: 0.5 * l, rz: -0.36 * l }, () => m.bloque(4.8, 3.6, 1.6, ORO, { r: 0.7 }));
      }
      cinta(m, enRopa, [[-0.36, 34], [0, 34.4], [0.36, 34]], 1.5, FUCSIAO, 2, 6);
      metal(m, () => { m.pon(new T.TorusGeometry(3.4, 1, 7, 20), '#fff', { y: 23.6, z: enTorso(3)(0, 23.6) + 0.8 }); for (const [a, y] of [[-0.74, 17], [-0.98, 17.4]]) { const p = enRopa(a, y, 3.6); mosqueton(m, '#fff', { x: p[0], y: p[1], z: p[2], ry: a + 0.5, rz: 0.12 }); } });
    },
    gorro(m) {
      m.hueso = CABEZA;
      const en = (a, y, mas) => { const k = Math.sqrt(Math.max(0, 1 - ((y - 71) / 26.5) ** 2)); return [Math.sin(a) * (30 * k + mas), y, Math.cos(a) * (27 * k + mas)]; };
      // Una cinta tejida, no un sombrero: la sombra la da la hoja.
      const v = (d) => Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * 6.2832; return en(a, 86.6 + d + 1.2 * Math.cos(a), 0.5); });
      for (const [d, color] of [[-2, FUCSIA], [0, ORO], [2, AGUA]]) m.tubo(v(d), 1.3, color, { n: 5, tramos: 36, tapas: false });
      m.sin(() => { for (let i = 0; i < 14; i++) { const a = -1.5 + i * 0.23, p = en(a, 86.8 + 1.2 * Math.cos(a), 1.9); m.bloque(2, 2, 0.5, FUCSIAO, { x: p[0], y: p[1], z: p[2], ry: a, rz: Math.PI / 4, r: 0.2 }); } });
      const f = en(-0.86, 88.4, 2.4);
      m.en({ x: f[0], y: f[1], z: f[2], ry: -0.8, rx: -0.3 }, () => { flor(m, 4.9, '#ffd3e2', ORO); m.torno([[0, 0], [2, 2.6], [2.4, 5.4], [1.2, 8.4], [0, 9.4]], VERDE, { x: -3.4, y: -2.6, z: -1, rz: 2, sz: 0.3, n: 10 }); });
    },
    mano(m) {
      // El tallo sube junto a la cara, pasa por detrás de la oreja y sostiene la hoja por su base.
      const v = [palo(6), palo(20), palo(33), palo(48), palo(62, 3, -1), [41.6, 78, 15], [40.4, 91, 2], [34, 101, -12], [24.6, 104, -19]];
      m.tubo(v, (t) => mezcla(2.5, 1.7, t), TALLO, { n: 8, tramos: 26 });
      telaDoble(m, sabana, 20, 14, (u, w) => hoja(u, 1 - w), VERDE, VERDEC, 0.8);
      // Los nervios, por arriba y por abajo.
      for (const [alza, color, r] of [[1, NERVIO, 1.05], [-1.7, TALLO, 1]]) {
        const en = (u, w) => { const p = hoja(u, w); p[1] += alza * 0.5; return p; };
        m.sin(() => {
          m.tubo(Array.from({ length: 9 }, (_, i) => en(0.12 + 0.84 * (i / 8), 0.5)), (t) => r * (1.2 - 0.8 * t), color, { n: 5, tramos: 20 });
          for (const u of [0.2, 0.38, 0.56, 0.72]) for (const l of [-1, 1]) m.tubo([0, 0.33, 0.66, 1].map((k) => en(u + 0.12 * k * k, 0.5 + 0.42 * l * k)), (t) => r * (0.8 - 0.5 * t), color, { n: 4, tramos: 7 });
        });
      }
      m.tubo([palo(56, 0.2, 1.6), palo(54, 3.4, 2.4), palo(47, 3.4, 2.8), palo(42, 1.4, 2.6)], (t) => 1.3 - 0.4 * t, '#ff8f2e', { n: 6, tramos: 10 });
    },
  };
};
export const vistenTuCeiba = (c) => ({ 'tu-ceiba': (m) => visteTu(m, c, tuCeiba(c)), 'camina-ceiba': (m) => visteTu(m, c, tuCeiba(c), false) });
