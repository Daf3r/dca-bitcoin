// «Tú» en el volcán: botas gruesas de suela ancha, sombrero de ala corta contra la ceniza, un pañuelo grande al cuello, el tecomate al cinto y una vara con su farol. Su mapa todavía no existe.
import * as T from 'three';
import { HUESOS, lleva } from './tu-motor.js';
import { alumbra, metal, palo, pieza, PIES, visteTu } from './tu-comun.js';

const LONA = '#e3b877', LONAO = '#b98645', HOLLIN = '#3f3947', HOLLINO = '#2c2733', CENIZA = '#6d6678', AGUA = '#1fa39b', AGUAO = '#157a76', BRASA = '#ff7b2e', ORO = '#ffce5a', CUERO = '#7a4526';
export const tuVolcan = (c) => {
  const { prenda, sombrero, enRopa, enTorso, anchoTorso, FONDO, tela, linea, boton } = c, SZ = FONDO + 0.02;
  return {
    gesto,
    base: { pantalon: '#574a5c', bota: HOLLIN, suela: BRASA, canaMas: 8, orejas: 'ala' }, mangas: [LONA], puno: HOLLIN,
    encima(m) {
      // La cobija, gris con sus rayas de brasa.
      m.cil(6.6, 6.6, 46, CENIZA, { y: 55.8, z: -29.6, rz: Math.PI / 2, n: 20 }).sin(() => [-1, 1].forEach((l) => m.cil(4.4, 4.4, 0.6, BRASA, { x: 23.1 * l, y: 55.8, z: -29.6, rz: Math.PI / 2, n: 18 }).cil(2.2, 2.2, 0.8, CENIZA, { x: 23.3 * l, y: 55.8, z: -29.6, rz: Math.PI / 2, n: 14 })));
      for (const x of [-18, 18]) m.torno([[6.6, -1.8], [7, 0], [6.6, 1.8]], BRASA, { x, y: 55.8, z: -29.6, rz: Math.PI / 2, n: 18 });
      for (const x of [-11, 11]) m.torno([[6.6, -1.5], [7.5, 0], [6.6, 1.5]], CUERO, { x, y: 55.8, z: -29.6, rz: Math.PI / 2, n: 18 });
    },
    ropa(m) {
      // Las botas: más anchas que las de siempre, con suela gruesa, puntera de hierro y dos hebillas.
      [-1, 1].forEach((l, i) => {
        m.hueso = PIES[i];
        const x = 9.6 * l;
        m.torno([[8.2, 11], [10.4, 11.4], [10.7, 14], [10.2, 17], [8.4, 17.6]], HOLLINO, { x, sz: 1, n: 18 });
        m.pon(new T.CylinderGeometry(1, 1, 1, 24), HOLLINO, { x: x + 0.6 * l, y: 1.9, z: 4.4, sx: 10.2, sy: 3.8, sz: 13.2 });
        m.pon(new T.CylinderGeometry(1, 1, 1, 24), BRASA, { x: x + 0.6 * l, y: 3.9, z: 4.4, sx: 10, sy: 0.9, sz: 12.9 });
        metal(m, () => m.pon(new T.SphereGeometry(1, 16, 8, 0, 6.2832, 0, 1.6), '#fff', { x: x + 0.6 * l, y: 3.8, z: 8.6, sx: 8.2, sy: 6, sz: 8.6 }), ['#1f1d27', '#34323f', '#514f61', '#8583a0']);
      });
      m.hueso = 1;
      prenda(m, LONA, 15);
      m.torno([[anchoTorso(14) + 1.4, 14], [anchoTorso(14.6) + 2.8, 14.8], [anchoTorso(17) + 2.7, 17], [anchoTorso(17.6) + 1.4, 17.7]], LONAO, { sz: SZ, n: 34 });
      m.torno([[anchoTorso(21) + 1.4, 20.8], [anchoTorso(21.6) + 3, 21.4], [anchoTorso(25.4) + 3, 25.4], [anchoTorso(26) + 1.4, 26]], CUERO, { sz: SZ, n: 34 }).bloque(7, 6.4, 1.8, ORO, { y: 23.4, z: enTorso(1.5)(0, 23.4) + 0.2, r: 0.9 });
      for (const y of [30, 35]) boton(m, 0, y, 1.5, HOLLIN, 0.5);
      // El tecomate, colgado al cinto con su cordón.
      const g = enRopa(-0.44, 19.4, 4);
      m.en({ x: g[0], y: g[1], z: g[2], ry: -0.44, rz: 0.1, s: 0.86 }, () => m.torno([[0, -8], [4.4, -7], [6, -3.4], [4.9, 0.4], [2.6, 2.4], [2.9, 4.4], [3.4, 6], [2.4, 8.2], [1.4, 9]], '#c08a3e', { n: 18 }).torno([[2.6, 1.4], [3.4, 2.4], [2.6, 3.4]], CUERO, { n: 12 }).cil(1.3, 1.6, 2.6, '#8a5a2a', { y: 9.6, n: 10 }));
      // El pañuelo: grande, de dos vueltas, con el pico hasta la mitad del pecho.
      m.torno([[13, 43.4], [20.6, 43.8], [23.4, 47], [22.2, 51], [15.5, 54]], AGUA, { sz: 0.97, n: 32 }).torno([[20.4, 45.2], [23.9, 46.6], [23.6, 48.4], [20.4, 49]], AGUAO, { sz: 0.97, n: 32 });
      const pico = linea([[-14, 45], [-7, 36], [0, 27.4], [7, 36], [14, 45]]);
      tela(m, [-14, -10.5, -7, -3.5, 0, 3.5, 7, 10.5, 14], () => 47, pico, enTorso(), 1.9, AGUA);
      m.sin(() => { m.tubo([-13, -9, -4.5, 0, 4.5, 9, 13].map((x) => [x, pico(x) + 1.8, enTorso()(x, pico(x) + 1.8) + 2.2]), 0.55, '#e9fffb', { n: 5, tramos: 26 }); for (const [x, y] of [[0, 34.4], [-5.4, 39.6], [5.4, 39.6]]) m.esfera(1, '#e9fffb', { x, y, z: enTorso()(x, y) + 2.1, sx: 1.25, sy: 1.25, sz: 0.4, n: 8 }); });
      m.en({ x: -4, y: 46.8, z: -21.4 }, () => { m.esfera(3.6, AGUAO, { sz: 0.7, n: 12 }); });
    },
    gorro: (m) => sombrero(m, { ala: HOLLIN, copa: '#544c5f', cinta: BRASA, r1: 39.5, alto: 19.5, punta: 0.84, alza: (a, v) => v * v * (4.6 * Math.sin(a) ** 2 - 3 * Math.cos(a) ** 2) }),
    mano(m) {
      // La vara termina en gancho y de él cuelga el farol, encendido siempre: tiene su hueso y se mece.
      const v = [palo(-0.6), palo(32), palo(62), palo(74, 0.6, 0.6), palo(81, 5.4, 3), palo(82.4, 12, 5.6), palo(78, 16.4, 7)];
      m.tubo(v, (t) => 2.1 - 0.7 * t, '#5b4030', { n: 9, tramos: 34 }).tubo([palo(24.5), palo(41)], 2.45, CUERO, { n: 9, tramos: 2 });
      const [x, y, z] = palo(78, 16.4, 7);
      pieza(m, new T.Matrix4().makeTranslation(x, y, z), () => m.en({ x, y: y - 3.4, z }, () => {
        metal(m, () => {
          m.pon(new T.TorusGeometry(3, 0.7, 6, 16), '#fff', { y: 0.8 }).torno([[0, -1.6], [2, -1.8], [3, -3], [7, -5.6], [7.4, -7], [0, -7]], '#fff', { n: 18 }).torno([[0, -19.4], [7.2, -19.4], [7.6, -21], [6.4, -23], [0, -23]], '#fff', { n: 18 });
          for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + 0.78; m.tubo([[Math.sin(a) * 6.2, -6.6, Math.cos(a) * 6.2], [Math.sin(a) * 6.6, -19.6, Math.cos(a) * 6.6]], 0.75, '#fff', { n: 5, tramos: 1, tapas: false }); }
        }, ['#3a3340', '#5d5666', '#8f889a', '#cfcad6']);
        alumbra(m, () => m.cil(5.2, 5.4, 12.6, '#fff', { y: -13.2, n: 14 }), '#ffb648', 1.1);
        alumbra(m, () => m.torno([[0, -17.6], [2.6, -16], [2.9, -13.6], [1.5, -10.4], [0, -8]], '#fff', { z: 3.4, n: 10 }), '#fff3c4', 1.15);
      }));
      m.tubo([palo(56, -1.8, 1.2), palo(54, 1.4, 2.8), palo(47, 2.8, 2.8), palo(42, 1.4, 2.6)], (t) => 1.3 - 0.4 * t, '#ff8f2e', { n: 6, tramos: 10 });
    },
  };
};
/** De dónde cuelga el farol. */
const GANCHO = palo(78, 16.4, 7);
/** El farol cuelga a plomo del gancho y se mece: poco parado, más al andar. */
const gesto = (b) => {
  const F = b[HUESOS + 1], M = new T.Matrix4(), N = new T.Matrix4(), P = new T.Vector3(), I = new T.Matrix4().makeTranslation(-GANCHO[0], -GANCHO[1], -GANCHO[2]);
  return { antes: (_t, op) => ({ op }), despues(t, op, { M: vara, K }) { P.set(...GANCHO).applyMatrix4(vara); const w = (op.zanco ?? 0) * 2 * Math.PI; lleva(F, M.makeRotationX(0.05 * Math.sin(t * 1.7) + 0.2 * K * Math.sin(w * 2 + 0.6)).multiply(N.makeRotationZ(0.05 * Math.sin(t * 1.3 + 1) + 0.12 * K * Math.sin(w))).setPosition(P), I); } };
};
/** La luz que da de noche: en qué hueso va (el farol), dónde, de qué tamaño y de qué color. */
export const luzVolcan = [HUESOS + 1, [GANCHO[0], GANCHO[1] - 14, GANCHO[2], 48], '#ffb24a', 0.85], POSA_VOLCAN = [36, 76, 23];
export const vistenTuVolcan = (c) => ({ 'tu-volcan': (m) => visteTu(m, c, tuVolcan(c)), 'camina-volcan': (m) => visteTu(m, c, tuVolcan(c), false) });
