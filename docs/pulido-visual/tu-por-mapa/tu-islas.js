// «Tú» en las islas: viajero del aire. Gafas en la frente, una bufanda que el viento se lleva, el planeador plegado a la espalda y una caña con su rehilete, que dice de dónde sopla. Su mapa todavía no existe.
import * as T from 'three';
import { HUESOS, lleva, vuelta } from './tu-motor.js';
import { CABEZA, CUERPO, metal, mezcla, palo, pieza, telaDoble, visteTu } from './tu-comun.js';

const AZUL = '#1f6f8f', AZULO = '#164f69', CREMA = '#fff3dc', CORAL = '#f0604d', CORALO = '#c74434', SOL = '#ffc93c', CUERO = '#7a4526', BAMBU = '#d9b05a', BAMBUO = '#a97c33', ORO = '#ffce5a', AGUA = '#57d3cf', PELO = '#fffaf2';
/** Por dónde vuela la bufanda, desde el nudo del cuello hacia su izquierda, por delante del brazo: lo del medio y cuánto mide de alto. */
const VUELO = new T.CatmullRomCurve3([[-8, 47.6, 19], [-19, 48.6, 18], [-29, 52.4, 14], [-39, 51.6, 10], [-49, 56.6, 7], [-58, 56, 5]].map((p) => new T.Vector3(...p)));
export const tuIslas = (c) => {
  const { prenda, enRopa, enTorso, anchoTorso, FONDO, sabana, boton } = c, SZ = FONDO + 0.02;
  /** Un ala plegada: las varas juntas y la tela en pliegues, atada con dos correas. */
  const ala1 = (m, l) => m.en({ x: 12 * l, y: 22, z: -39, rz: -0.46 * l, rx: 0.06, s: 0.94 }, () => {
    // Cuatro paños que se abren hacia afuera como un abanico a medio cerrar, cada uno con su vara; la de adelante es la más larga.
    for (const [i, color] of [CORAL, CREMA, CORAL, SOL].entries()) m.en({ rz: -(0.02 + 0.105 * i) * l, z: -1.2 * i }, () => {
      const k = 1 - 0.1 * i;
      m.torno([[0, 4], [2.4, 10], [4.4, 24], [5.6, 42], [5, 58], [2.4, 70], [0, 74]], color, { x: 2.2 * l, sx: 1.05, sz: 0.36, sy: k, n: 12 });
      m.tubo([[-1.6 * l, 0, 1.2], [-2.4 * l, 38 * k, 1.8], [-0.6 * l, 77 * k, 0.6]], 1.25, BAMBU, { n: 6, tramos: 6 }).esfera(2, CORALO, { x: -0.6 * l, y: 78 * k, z: 0.6, n: 8 });
    });
    m.torno([[7, -1.9], [8.4, 0], [7, 1.9]], CUERO, { x: 3.6 * l, y: 21, z: -1.6, rz: -0.16 * l, sz: 0.62, n: 18 });
  });
  return {
    gesto,
    base: { pantalon: '#caa368', bota: '#6b3f26', suela: '#2a1a14', calcetin: CREMA, canaMas: 7, orejas: 'arriba' }, mangas: [AZUL], puno: CREMA,
    encima(m) { for (const l of [-1, 1]) ala1(m, l); m.bloque(30, 5, 4, CUERO, { y: 33, z: -39.6, r: 1.4 }); },
    ropa(m) {
      prenda(m, AZUL, 16);
      m.torno([[anchoTorso(15) + 1.4, 14.8], [anchoTorso(15.4) + 3.2, 15.8], [anchoTorso(18) + 3, 18.2], [anchoTorso(18.6) + 1.4, 19]], AZULO, { sz: SZ, n: 34 });
      // La chaqueta se cruza, con dos hileras de botones.
      m.sin(() => m.tubo([[-0.4, 18.4], [-0.42, 28], [-0.5, 37], [-0.62, 45]].map(([a, y]) => enRopa(a, y, 0.4)), 0.7, AZULO, { n: 5, tramos: 14 }));
      for (const y of [23, 30, 37]) for (const x of [-4.4, 5.4]) boton(m, x, y, 1.6, ORO, 0.5);
      // La bufanda: la vuelta al cuello y la punta que vuela, de rayas.
      const raya = (x, _y, z) => (Math.floor((Math.atan2(x, z) / 6.2832 + 0.5) * 12) % 2 ? CORAL : CREMA);
      m.torno([[13, 44], [20, 44.4], [23, 47.6], [21.6, 51.2], [15.5, 53.6]], raya, { sz: 0.97, n: 48 });
      const n0 = m.partes.length, P = new T.Vector3();
      telaDoble(m, sabana, 30, 4, (u, v) => { VUELO.getPointAt(u, P); const h = mezcla(3.6, 5.8, u); return [P.x, P.y + (0.5 - v) * 2 * h, P.z + 1.3 * Math.sin(u * 15 + v * 1.4) * u]; }, CORAL, CORAL, 1.5);
      for (const g of m.partes.slice(n0)) { const p = g.attributes.position, k = g.attributes.color, a = new T.Color(CREMA), n = 5; for (let i = 0; i < p.count; i++) if (Math.floor(Math.floor(i / n) / 3) % 2) a.toArray(k.array, i * 3); }
      m.hueso = CUERPO;
    },
    gorro(m) {
      m.hueso = CABEZA;
      const en = (a, y, mas = 0) => { const k = Math.sqrt(Math.max(0, 1 - ((y - 71) / 26.5) ** 2)); return [Math.sin(a) * (30 * k + mas), y, Math.cos(a) * (27 * k + mas)]; };
      // La correa rodea la cabeza, un poco más baja por detrás.
      const v = Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * 6.2832; return en(a, 86.4 + 1.8 * Math.cos(a), 0.6); });
      for (const d of [-1.5, 0, 1.5]) m.tubo(v.map(([x, y, z]) => [x * (1 - d * 0.012), y + d, z * (1 - d * 0.012)]), 1.35, CUERO, { n: 6, tramos: 60, tapas: false });
      for (const l of [-1, 1]) {
        const p = en(0.42 * l, 88.4, 1.2);
        m.en({ x: p[0], y: p[1], z: p[2], ry: 0.4 * l, rx: -0.62 }, () => {
          m.torno([[0, -1.4], [8.4, -1.4], [8.8, 1.6], [0, 1.8]], '#4a2c1a', { rx: Math.PI / 2, n: 24 });
          metal(m, () => m.pon(new T.TorusGeometry(7.6, 1.7, 8, 26), '#fff', { z: 1.8 }), ['#a86c14', '#dda032', '#ffd877', '#fff4cf']);
          m.sin(() => m.esfera(1, AGUA, { z: 1.6, sx: 6.8, sy: 6.8, sz: 2.2, n: 20 }).esfera(1, '#e9fffb', { x: -2.4, y: 2.4, z: 3.2, sx: 1.9, sy: 1.2, sz: 0.6, rz: 0.7, n: 10 }));
        });
      }
      metal(m, () => m.bloque(4.4, 2.4, 2.4, '#fff', { y: 90.2, z: 21.8, r: 0.8, rx: -0.6 }), ['#a86c14', '#dda032', '#ffd877', '#fff4cf']);
      // El copete, despeinado por el viento hacia el mismo lado que la bufanda.
      for (const [x, z, rz, k] of [[5, 4, 0.75, 1], [-1, 6, 0.95, 1.15], [-6, 1, 1.15, 0.95]]) m.torno([[0, -4], [3.4, 0], [3.4, 3.4], [2.2, 8], [0, 12.4]], PELO, { x, y: 96.4 - Math.abs(x) * 0.1, z, rz, rx: 0.1, s: k, sz: 0.9 * k, n: 12 });
    },
    mano(m) {
      // La caña, con sus nudos, y el rehilete arriba: gira con su propio hueso.
      m.tubo([palo(-0.6), palo(34), palo(52, 0.6), palo(71, 6.6)], 1.95, BAMBU, { n: 9, tramos: 12 });
      for (const y of [10, 22, 46]) { const [x, h, z] = palo(y); m.torno([[1.9, -1.2], [2.6, 0], [1.9, 1.2]], BAMBUO, { x, y: h, z, rz: -0.2, rx: 0.12, n: 12 }); }
      const [x, y, z] = palo(72, 7), C4 = [CORAL, SOL, AGUA, CREMA];
      pieza(m, new T.Matrix4().makeTranslation(x, y, z + 4), () => m.en({ x, y, z: z + 4, ry: 0.16 }, () => {
        for (let i = 0; i < 4; i++) m.en({ rz: (i * Math.PI) / 2 + 0.3 }, () => telaDoble(m, sabana, 6, 5, (u, v) => { const a = mezcla(0, 1.42, v), r = 14 * u; return [Math.sin(a) * r * mezcla(1, 0.78, v), Math.cos(a) * r, 4.2 * Math.sin(v * 1.9) * u * (1 - 0.35 * u)]; }, C4[i], '#fff8ea', -0.35));
        metal(m, () => m.esfera(2.1, '#fff', { z: 2.6, n: 12 }), ['#a86c14', '#dda032', '#ffd877', '#fff4cf']);
      }));
      m.tubo([palo(72, 7, 0.4), palo(72, 7, 4.4)], 1, BAMBUO, { n: 6, tramos: 2 });
      m.tubo([palo(56, -0.6, 1.2), palo(54.6, 2.6, 2.8), palo(48, 3, 2.8), palo(43, 1.4, 2.6)], (t) => 1.3 - 0.4 * t, '#ff8f2e', { n: 6, tramos: 10 });
    },
  };
};
/** El eje del rehilete. */
const EJE = (() => { const [x, y, z] = palo(72, 7); return [x, y, z + 4]; })();
/** El rehilete da vueltas con el viento, a rachas, y más aprisa cuando camina. Lo que lleva girado sale del reloj y de lo andado, así que nunca brinca. */
const gesto = (b) => {
  const F = b[HUESOS + 1], M = new T.Matrix4(), N = new T.Matrix4(), P = new T.Matrix4().makeTranslation(...EJE).multiply(new T.Matrix4().makeRotationY(0.16)), I = P.clone().invert();
  return { antes: (_t, op) => ({ op }), despues(t, op, { M: vara }) { lleva(F, M.copy(vara).multiply(P).multiply(N.makeRotationZ(-vuelta(t, 1000) * 2.2 - 1.3 * Math.sin(t * 0.55) - (op.zanco ?? 0) * 7)), I); } };
};
/** De noche alumbra el eje del rehilete, con una luz de mar: en qué hueso va (la vara, que no da vueltas), dónde, de qué tamaño y de qué color. */
export const luzIslas = [HUESOS, [EJE[0], EJE[1], EJE[2] + 3, 30], '#8fe9ff', 0.6], POSA_ISLAS = [30, 60, 24];
export const vistenTuIslas = (c) => ({ 'tu-islas': (m) => visteTu(m, c, tuIslas(c)), 'camina-islas': (m) => visteTu(m, c, tuIslas(c), false) });
