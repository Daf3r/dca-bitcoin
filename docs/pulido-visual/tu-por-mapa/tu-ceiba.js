// «Tú» en la ceiba: sube por el árbol más grande. Arnés de cintas, la cuerda enrollada sobre la mochila, una cinta tejida en la frente con su flor y una hoja gigante de sombrilla. Su mapa todavía no existe.
import * as T from 'three';
import { HUESOS } from './tu-motor.js';
import { alumbra, CABEZA, cinta, metal, mezcla, mosqueton, palo, telaDoble, visteTu } from './tu-comun.js';

const CREMA = '#fbe6bd', FUCSIA = '#d6336c', FUCSIAO = '#a3224f', VERDE = '#3f9c55', VERDEC = '#86cc6e', NERVIO = '#d3ec9a', TALLO = '#6fae4a', CUERDA = '#f0cf86', CUERDAO = '#cda255', ORO = '#ffce5a', AGUA = '#29b3a6';
/** La hoja, de las grandes de orilla de río, con forma de corazón: `u`, de donde la sostiene el tallo a la orilla; `a`, hacia dónde (0, la punta). Cae por la orilla, como un paraguas. */
const BASE = [20, 129, -17], CRUZA = -0.6, ECHA = -0.4;
const LARGO = new T.CatmullRomCurve3([[0, 50], [0.32, 41], [0.8, 34], [1.4, 32], [2, 32], [2.5, 29], [2.86, 20], [Math.PI, 8]].map(([a, r]) => new T.Vector3(a, r, 0)));
const ORILLA = LARGO.getPoints(80), orilla = (a) => { const q = Math.abs(a), i = ORILLA.findIndex((p) => p.x >= q - 1e-6), A = ORILLA[Math.max(0, i - 1)], B = ORILLA[i < 0 ? 80 : i]; return B.x === A.x ? B.y : mezcla(A.y, B.y, (q - A.x) / (B.x - A.x)); };
const hoja = (u, a) => {
  const r = orilla(a) * u, x = Math.sin(a) * r, z = Math.cos(a) * r, y = -r * r * 0.0058 + 1.5 * u * u * Math.cos(a * 7);
  // Va cruzada, con la punta hacia delante y a su izquierda, y echada hacia delante: de frente se le ve la cara de arriba, con sus nervios, y se lee como hoja.
  const X = x * Math.cos(CRUZA) + z * Math.sin(CRUZA), Z = -x * Math.sin(CRUZA) + z * Math.cos(CRUZA), C = Math.cos(ECHA), S = Math.sin(ECHA);
  return [BASE[0] + X, BASE[1] + y * C + Z * S, BASE[2] + Z * C - y * S];
};
/** Dónde se posan los dos cocuyos. */
const COCUYOS = [[0.8, 0.12], [0.62, -0.95]].map(([u, a]) => { const [x, y, z] = hoja(u, a); return [x, y + 2.4, z + 0.8]; });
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
      metal(m, () => { m.pon(new T.TorusGeometry(3.4, 1, 7, 20), '#fff', { y: 23.6, z: enTorso(3)(0, 23.6) + 0.8 }); for (const [a, y] of [[-0.5, 16.6], [-0.7, 17]]) { const p = enRopa(a, y, 3.6); mosqueton(m, '#fff', { x: p[0], y: p[1], z: p[2], ry: a + 0.5, rz: 0.12 }); } });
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
      const v = [palo(6), palo(20), palo(33), palo(48), palo(62, 3, -1), [41.6, 78, 15], [42, 97, 5], [37, 116, -6], [22, 127.4, -15.6]];
      m.tubo(v, (t) => mezcla(2.5, 1.7, t), TALLO, { n: 8, tramos: 26 });
      telaDoble(m, sabana, 7, 34, (u, v) => hoja(u, (1 - 2 * v) * Math.PI), VERDE, VERDEC, 0.8);
      // Los nervios, por arriba y por abajo.
      for (const [alza, color, r] of [[0.5, NERVIO, 1.15], [-1, TALLO, 1.05]]) m.sin(() => { for (const [a, k] of [[0, 0.94], [0.52, 0.9], [-0.52, 0.9], [1.12, 0.9], [-1.12, 0.9], [1.86, 0.88], [-1.86, 0.88], [2.6, 0.84], [-2.6, 0.84]]) m.tubo([0.02, 0.3, 0.65, 1].map((u) => { const p = hoja(u * k, a * (1 - 0.1 * u)); p[1] += alza; return p; }), (s) => r * (a ? 0.9 : 1.2) * (1 - 0.6 * s), color, { n: 4, tramos: a ? 7 : 10 }); });
      COCUYOS.forEach(([x, y, z], i) => m.en({ x, y, z, rx: 0.42, ry: i ? 0.9 : -0.5 }, () => { m.esfera(2, '#3a2a22', { z: 1.6, sy: 0.7, n: 8 }); alumbra(m, () => m.esfera(2.1, '#fff', { z: -1.7, sy: 0.75, sz: 1.3, n: 9 }), '#d8ff8a', 1.3, true); }));
      m.tubo([palo(56, 0.2, 1.6), palo(54, 3.4, 2.4), palo(47, 3.4, 2.8), palo(42, 1.4, 2.6)], (t) => 1.3 - 0.4 * t, '#ff8f2e', { n: 6, tramos: 10 });
    },
  };
};
/** De noche, dos cocuyos posados en la hoja: en qué hueso va (la vara), dónde, de qué tamaño y de qué color. */
export const luzCeiba = [HUESOS, [...COCUYOS[0], 32], '#d8ff8a', 0.6], POSA_CEIBA = [34, 104, -8];
export const vistenTuCeiba = (c) => ({ 'tu-ceiba': (m) => visteTu(m, c, tuCeiba(c)), 'camina-ceiba': (m) => visteTu(m, c, tuCeiba(c), false) });
