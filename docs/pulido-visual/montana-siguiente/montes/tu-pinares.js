// «Tú» en los pinares: quien sube cada tarde a encender la torre. Chaqueta corta acolchada, cruzada y con puntadas, faja roja, sombrero bajo de laca, polainas de paja y una caña doblada de la que cuelga un farol de papel.
// Mismo formato que tu-volcan.js y tu-ceiba.js (docs/pulido-visual/tu-por-mapa): cuando exista su mapa, se copia tal cual.
import * as T from 'three';
import { brinquitos, COMPRA, conLaOtra, entre, HUESOS } from './tu-motor.js';
import { alumbra, CABEZA, CUERPO, mezcla, palo, paso, PIES, visteTu } from './tu-comun.js';

const AZUL = '#2f5fb0', AZULO = '#234a8c', HILO = '#e8eefc', ROJA = '#cf3f2b', ROJAO = '#9c2c1f', NOCHE = '#2b2f45', PAJA = '#e6c67c', PAJAO = '#bd9648', PAPEL = '#fff1cf', LACA = '#c23a28', LACAO = '#8c2519', ORO = '#ffce5a', CANA = ['#c9b45a', '#a7963f'], NEGRO = '#33231d';
/** De dónde cuelga el farol: la punta de la caña, afuera y adelante, lejos de la cara. */
const PUNTA = [52, 92.5, 27], FAROL = [52, 77, 27];
export const tuPinares = (c) => {
  const { prenda, enRopa, enTorso, anchoTorso, FONDO } = c, SZ = FONDO + 0.02;
  return {
    capote: { tela: '#c9a452', forro: '#e9cd8a', orilla: PAJAO, sube: 9, pecho: 2.6 },
    gesto, gira: 0.5,
    base: { pantalon: NOCHE, bota: '#6b4a30', suela: '#2b1c14', calcetin: PAPEL, canaMas: 6, orejas: 'lado' }, mangas: [AZUL], puno: PAPEL,
    encima(m) {
      // La estera enrollada, con sus dos amarres, y dos calabacitas para el agua.
      m.cil(6.8, 6.8, 48, PAJA, { y: 56, z: -29.8, rz: Math.PI / 2, n: 20 });
      m.sin(() => { for (const l of [-1, 1]) m.cil(4.6, 4.6, 0.6, PAJAO, { x: 24.1 * l, y: 56, z: -29.8, rz: Math.PI / 2, n: 18 }).cil(2.3, 2.3, 0.8, PAJA, { x: 24.3 * l, y: 56, z: -29.8, rz: Math.PI / 2, n: 14 }); for (let i = -4; i <= 4; i++) m.torno([[6.7, -0.4], [7.05, 0], [6.7, 0.4]], PAJAO, { x: i * 5.2, y: 56, z: -29.8, rz: Math.PI / 2, n: 18 }); });
      for (const x of [-13, 13]) m.torno([[6.8, -1.6], [7.9, 0], [6.8, 1.6]], ROJA, { x, y: 56, z: -29.8, rz: Math.PI / 2, n: 18 });
      m.torno([[0, 0], [4.4, 1.2], [5.2, 4.6], [3.4, 8], [2.4, 9.6], [3, 12], [1.6, 14.4], [0, 14.6]], '#d08a3a', { x: 20, y: 24, z: -39, n: 14 }).cil(1.1, 1.1, 1.8, NEGRO, { x: 20, y: 39.2, z: -39, n: 8 });
    },
    ropa(m) {
      // Las polainas de paja, amarradas dos veces.
      [-1, 1].forEach((l, i) => { m.hueso = PIES[i]; m.torno([[8.6, 10.4], [10.4, 10.8], [10.9, 14], [10.2, 17.4], [8.4, 17.8]], (_x, y) => (Math.floor(y / 1.2) % 2 ? PAJA : PAJAO), { x: 9.6 * l, sz: 1, n: 18 }); m.torno([[10.4, 13.2], [11.4, 14], [10.4, 14.8]], ROJA, { x: 9.6 * l, sz: 1, n: 18 }); });
      m.hueso = CUERPO;
      prenda(m, AZUL, 13);
      // El ruedo y las puntadas: tres hileras de rayitas claras, cruzadas de una en una.
      m.torno([[anchoTorso(12) + 1.4, 12], [anchoTorso(12.6) + 2.8, 12.6], [anchoTorso(15) + 2.7, 15.2], [anchoTorso(15.8) + 1.3, 15.8]], AZULO, { sz: SZ, n: 32 });
      m.sin(() => { for (const [y, n, d] of [[30.4, 15, 0], [35.2, 14, 0.5], [40, 12, 0]]) for (let i = 0; i < n; i++) { const a = ((i + d) / n) * 6.2832 - Math.PI; if (Math.abs(a) < 0.62 || Math.abs(a) > 2.5) continue; const p = enRopa(a, y, 0.5); m.bloque(3, 0.7, 0.6, HILO, { x: p[0], y: p[1], z: p[2], ry: a, r: 0.2 }).bloque(0.7, 3, 0.6, HILO, { x: p[0], y: p[1], z: p[2], ry: a, r: 0.2 }); } });
      // Las solapas cruzadas: la de su izquierda pasa por encima.
      for (const [l, k] of [[1, 0], [-1, 0.7]]) m.tubo([[1.35, 49.6], [0.8, 45.4], [0.36, 40], [-0.06, 34], [-0.42, 28.4]].map(([a, y]) => enRopa(a * l, y, 0.9 + k)), 2.5, PAPEL, { n: 8, tramos: 18 });
      m.torno([[12, 46.4], [17.4, 47], [17.8, 49.4], [13.2, 51.6]], PAPEL, { sz: 0.95, n: 26 });
      // La faja, con su nudo a un lado y las dos puntas que caen.
      m.torno([[anchoTorso(19) + 1.4, 18.6], [anchoTorso(19.6) + 3.2, 19.4], [anchoTorso(25.4) + 3.2, 25.4], [anchoTorso(26.2) + 1.4, 26.2]], ROJA, { sz: SZ, n: 34 });
      m.sin(() => m.torno([[anchoTorso(22) + 3.2, 21.8], [anchoTorso(22.4) + 3.7, 22.4], [anchoTorso(23) + 3.2, 23]], ROJAO, { sz: SZ, n: 34 }));
      const q = enRopa(-0.55, 22.6, 4.4);
      m.en({ x: q[0], y: q[1], z: q[2], ry: -0.55 }, () => { m.esfera(1, ROJA, { sx: 4, sy: 3.6, sz: 2.4, n: 12 }); for (const [a, h, k] of [[0.16, 12, ROJA], [-0.24, 10, ROJAO]]) m.en({ y: -1.6, rz: a, rx: 0.06 }, () => m.bloque(4.4, h, 1.2, k, { y: -h / 2, r: 0.5 })); });
    },
    gorro(m) {
      // Sombrero bajo y ancho, de laca: por arriba rojo, con sus gajos y su botón dorado; por debajo, oscuro.
      m.hueso = CABEZA;
      m.en({ y: 85.6, z: -2, rx: -0.13 }, () => {
        m.torno([[36.6, -1.6], [38.2, -1.4], [38.4, -0.3], [36, 1.6], [28, 6.4], [18, 11.6], [8, 15.4], [0, 16.6]], (x, _y, z) => (Math.floor((Math.atan2(z, x) + Math.PI) * 1.9099) % 2 ? LACA : '#cf4a33'), { sz: 0.93, n: 48 });
        m.torno([[36.6, -1.6], [26, 1.4], [0, 3]].reverse(), LACAO, { sz: 0.93, n: 40 });
        m.sin(() => m.torno([[37.8, -1.7], [38.9, -0.9], [38, 0.2]], ORO, { sz: 0.93, n: 48 }));
        m.torno([[0, 15.6], [3.4, 16], [3, 18.6], [1.4, 20.4], [0, 21]], ORO, { n: 14 });
        m.torno([[24.4, -5.6], [27.2, -5], [27.6, 0], [25, 2]], PAPEL, { sz: 0.94, n: 34 });
      });
    },
    mano(m) {
      // La caña: sube recta por la patita y se dobla arriba, con sus nudos.
      const v = [palo(-0.6), palo(20), palo(42), palo(62, 1), [37.6, 80, 25], [42.6, 92, 26.4], [48, 96, 27], PUNTA];
      m.tubo(v, (t) => mezcla(2.2, 1.1, t), (_x, y) => (Math.floor(y / 11) % 2 ? CANA[0] : CANA[1]), { n: 8, tramos: 34 });
      m.sin(() => { for (const y of [10, 21.6, 44, 55]) { const p = palo(y); m.torno([[1.9, -0.7], [2.7, 0], [1.9, 0.7]], CANA[1], { x: p[0], y: p[1], z: p[2], rz: -0.2, n: 10 }); } });
      // El farol: dos tapas de laca, el papel con sus varillas y una borla.
      m.en({ x: FAROL[0], y: FAROL[1], z: FAROL[2] }, () => {
        m.sin(() => m.tubo([[0, 15.4, 0], [0, 10.4, 0]], 0.5, NEGRO, { n: 5, tramos: 2 }));
        m.cil(4.2, 3.4, 1.9, LACA, { y: 10, n: 16 }).cil(3.4, 4.2, 1.9, LACA, { y: -10, n: 16 });
        const P = Array.from({ length: 11 }, (_, i) => { const u = -1 + i * 0.2; return [8.4 * Math.sqrt(Math.max(0.16, 1 - (u * 0.92) ** 2)), u * 9.2]; });
        m.torno(P, PAPEL, { n: 22 });
        alumbra(m, () => m.torno(P.map(([r, y]) => [r + 0.12, y]), '#fff', { n: 22 }), '#ffd98c', 1.02);
        m.sin(() => { for (const y of [-6, -3, 0, 3, 6]) { const r = 8.5 * Math.sqrt(1 - (y / 10) ** 2); m.torno([[r, -0.3], [r + 0.5, 0], [r, 0.3]], '#d9a94e', { y, n: 22 }); } });
        m.tubo([[0, -11, 0], [0, -14, 0], [0.3, -18, 0]], (t) => mezcla(0.7, 1.7, t), ROJA, { n: 7, tramos: 4 });
      });
      m.tubo([palo(47, -1.6, 1.4), palo(45.4, 1.6, 2.6), palo(39.4, 2.8, 2.6), palo(35.6, 1.4, 2.4)], (t) => 1.3 - 0.4 * t, '#ff8f2e', { n: 6, tramos: 10 });
    },
  };
};
/** Las posturas de la patita libre (en espejo: `x`, hacia afuera): arriba y abierta, y de visera, por fuera del sombrero. */
const ARRIBA = { en: [47, 68, 7], dedos: [0.35, 0.93, 0.12], palma: [-0.2, -0.05, 0.98], polo: [47, 42, -4] };
const LLAMA = (w) => ({ en: [44 + 2.4 * Math.sin(w), 60 + 1.6 * Math.cos(w), 16], dedos: [0.3, 0.86, 0.4], palma: [-0.4, -0.2, 0.9], polo: [46, 36, 0] });
/** Al llegar de una compra alza la caña y el farol se mece, con dos brinquitos. Parado, cada 34 segundos mira hacia la torre y le hace señas con la patita libre. */
const gesto = () => ({
  antes(t, op, quieto) {
    const u = op.compra ?? 99, k = entre(u, 0.15, 0.85, 3.2, COMPRA - 0.1) * quieto, r = ((t % 34) + 34) % 34, f = op.compra === undefined && !op.manos && !op.saluda ? entre(r, 21, 21.9, 25.2, 26.1) * quieto : 0;
    if (f) return { op: { ...conLaOtra(op, LLAMA((r - 21) * 6.4), paso(0, 1, f)), cielo: Math.max(op.cielo ?? 0, 0.55 * f) } };
    if (!k) return { op };
    const mece = Math.sin((u - 0.8) * 6.2) * entre(u, 0.8, 1.1, 2.7, 3.1);
    return { op: { ...conLaOtra(op, ARRIBA, entre(u, 0.4, 1.05, 3, COMPRA - 0.3) * quieto), brinca: brinquitos(u, 0.95), cielo: 0.4 * k }, alza: k, en: [38.5, 54 + 2 * mece, 15.5], eje: [0.34 + 0.06 * mece, 0.92, 0] };
  },
  despues() {},
});
/** La luz que da de noche: en qué hueso va (la caña), dónde, de qué tamaño y de qué color. */
export const luzPinares = [HUESOS, [...FAROL, 40], '#ffc263', 0.8], POSA_PINARES = [37.6, 82, 25];
export const vistenTuPinares = (c) => ({ 'tu-pinares': (m) => visteTu(m, c, tuPinares(c)), 'camina-pinares': (m) => visteTu(m, c, tuPinares(c), false) });
