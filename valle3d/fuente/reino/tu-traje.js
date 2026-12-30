// «Tú» en el reino: aprendiz de mago. Sombrero de punta doblada, túnica, capa corta por detrás de los brazos, un bastón enroscado y un libro que flota a su lado y le alumbra. Sin emblemas.
import * as T from 'three';
import { COMPRA, conLaOtra, entre, HUESOS, lleva, vuelta } from './tu-motor.js';
import { alumbra, CABEZA, caja, cajita, CUERPO, mece, metal, mezcla, palo, pieza, telaDoble } from './tu-comun.js';
import { paso, tope } from './util.js';

const VIO = '#6b48b8', VIOO = '#4d3390', LILA = '#9a7fe0', ORO = '#ffce5a', OROO = '#d99b2b', FORRO = '#f2b94a', CUERO = '#7a4526', MADERA = '#86603c', MADERAO = '#6a4527', TAPA = '#1f8a8c', TAPAO = '#15696d';
/** La capa: `s`, de un lado al otro (-1 a 1); `v`, del cuello al ruedo. Pasa por detrás de los brazos y se abre a los lados de la mochila. */
const capa = (s, v) => {
  const q = v ** 0.75, x = s * mezcla(15, 42, q), hondo = mezcla(-12.5, -25, v ** 0.6), orilla = mezcla(-3, -10.5, v ** 0.55), k = Math.abs(s) ** 2.4;
  return [x, mezcla(49.6, 8.4, v) + 1.4 * k * v, mezcla(hondo, orilla, k) + 1.5 * v * Math.cos(s * 14)];
};
/** El libro que flota: dónde queda su lomo. Va afuera del brazo y mira hacia delante: así se lee como libro también en el teléfono, que lo ve de lado, y no le tapa el cachete. */
export const LIBRO = [-69, 97, 2];
/** Cómo flota: su giro y cuánto va abierto (0, de par en par; 1.5, cerrado). */
const GIRO = new T.Euler(-0.3, 0.02, 0.1), ABIERTO = 0.52;
/** Al caminar va cerrado detrás de la mochila, a la altura de la patita. [dónde], giro; y por dónde le da la vuelta para no pasar por el brazo, la mochila ni el gato. */
const ATRAS = [[-15, 34, -60], [0.04, Math.PI / 2, 0.1]], RODEA = [-23, 5, -22], CERRADO = 1.5, LOMO = 2.1, HUECO = [-8, 0, -15]; // `HUECO`: lo que se aparta de más con el capote puesto
/** Con alguien cerca flota por encima del sombrero, al lado contrario de la punta: los tres hermanos le pasan por los lados y por detrás, y ahí no toca a nadie. */
const ARRIBA = [17, 127, -5], SALTA = 32;
/** Cuatro chispas que salen de él con cada compra, y la hoja que se pasa sola. */
const CHISPAS = 4;
const NADA = new T.Matrix4(), UNO = new T.Vector3(1, 1, 1);
/** Dónde está hecha cada mitad: el lomo, con su giro. */
const casaDe = (l) => new T.Matrix4().compose(new T.Vector3(...LIBRO), new T.Quaternion().setFromEuler(GIRO), UNO).multiply(new T.Matrix4().makeRotationY(-ABIERTO * l));
/** La palma debajo del libro: cuando lo lee y cuando se abre. */
const LEE = { en: [15, 25.5, 36], dedos: [-0.25, 0.1, 1], palma: [0.1, 1, -0.1], polo: [40, 22, 2] }, OFRECE = { en: [36, 43, 31], dedos: [0.3, 0.15, 0.9], palma: [0, 1, 0], polo: [44, 26, -2] };
/** Dónde queda el libro cuando lo lee, de cara a él, y cuando se abre de par en par con una compra, de cara a quien mira. [x, y, z], giro y cuánto va abierto. */
const LEYENDO = [[-14, 42, 43.5], [0.86, Math.PI + 0.22, 0], 0.3], ENSENA = [[-37, 63, 34], [-0.2, 0.12, 0.05], 0.1];
/** Cada cuánto lee y en qué rato: cae entre un saludo y otro (vida.js: `saludo`, cada 13 segundos). */
const LECTURA = 26, RATO = [8.6, 9.8, 15.2, 16.4];
/** Lee un rato y le pasa la hoja; con una compra, el libro se abre delante de quien mira, las hojas corren solas y suelta sus chispas mientras el bastón da dos golpes. */
function gesto(b, art) {
  const H = b.slice(HUESOS), casa = art.piezas.slice(0, 3).map((x) => x.clone().invert()), P = new T.Vector3(), P2 = new T.Vector3(), Q = new T.Quaternion(), Q2 = new T.Quaternion(), E = new T.Euler(), M = new T.Matrix4(), R = new T.Matrix4(), MANO = new T.Vector3();
  let k1 = 0, k2 = 0, va = 0, con = 0;
  const hacia = ([p, e], k) => { P.lerp(P2.set(...p), k); Q.slerp(Q2.setFromEuler(E.set(...e)), k); };
  return {
    antes(t, op, quieto) {
      // Con alguien cerca ni lee ni lo abre delante: el libro se queda arriba.
      const u = op.compra ?? 99, s = vuelta(t, LECTURA), libre = (1 - con) * quieto * (1 - tope((op.saluda ?? 0) * 3)) * (op.manos?.[0] ? 0 : 1);
      k2 = entre(u, 0.3, 1.2, 3.3, COMPRA - 0.1) * quieto * (1 - con);
      k1 = entre(s, ...RATO) * libre * (1 - paso(0, 0.05, k2));
      const golpe = Math.sin((u - 0.6) * Math.PI / 0.6) ** 2 * Number(u > 0.6 && u < 1.8), alza = 0.55 * golpe * quieto;
      // Con el libro no se acomoda el sombrero: `manos` va siempre, aunque sea vacía.
      let q = { ...op, manos: op.manos ?? [{ capas: [] }, null] };
      q = conLaOtra(conLaOtra(q, LEE, paso(0, 1, k1)), OFRECE, k2);
      return { op: { ...q, baja: (op.baja ?? 0) + 1.15 * k1, gira: (op.gira ?? 0) - 0.16 * k1 - 0.3 * entre(u, 0.3, 0.9, 1.5, 2) * quieto, cielo: Math.max(op.cielo ?? 0, 0.9 * entre(u, 1.5, 2.1, 3.1, 3.8) * quieto) }, alza, en: [31, 41, 20], eje: [0.2, 0.96, 0.1] };
    },
    despues(t, op, { K, dt }) {
      const hacia1 = (x, meta, sube, baja) => (dt >= 0 && dt < 0.2 ? x + tope(meta - x, -dt / baja, dt / sube) : meta);
      con = hacia1(con, Number(Boolean(op.acompanado)), 0.7, 0.9);
      va = hacia1(va, Number((op.anda ?? 0) > 0.01 || Boolean(op.guarda)), 0.6, 0.85); // `guarda`: en los recortes (ositos.json), donde un libro suelto en el aire no se entiende
      const u = op.compra ?? 99, a = 1 - Math.max(k1, k2), c = paso(0, 1, con), v = paso(0, 1, va), r = Math.sin(Math.PI * v);
      // Flota: sube y baja despacio; y andando va detrás, con el vaivén del paso.
      P.set(...LIBRO).lerp(P2.set(...ATRAS[0]), v);
      const h = (op.cubre ?? 0) * v; P.x += HUECO[0] * h * r; P.z += HUECO[2] * h;
      P.x += RODEA[0] * r; P.y += RODEA[1] * r + (1.7 * Math.sin(t * 1.25) + 1.1 * K * Math.sin(t * 5)) * a; P.z += RODEA[2] * r;
      if (c) { P.lerp(P2.set(ARRIBA[0], ARRIBA[1] + 1.6 * Math.sin(t * 1.25), ARRIBA[2]), c); P.y += SALTA * Math.sin(Math.PI * c); }
      Q.setFromEuler(E.set(GIRO.x + 0.05 * Math.sin(t * 0.9), GIRO.y + 0.1 * Math.sin(t * 0.6), GIRO.z + 0.05 * Math.sin(t * 0.8 + 1))).slerp(Q2.setFromEuler(E.set(ATRAS[1][0], ATRAS[1][1], ATRAS[1][2] + 0.05 * K * Math.sin(t * 5 + 1))), v * (1 - c));
      hacia(LEYENDO, k1); hacia(ENSENA, k2);
      const s1 = Math.sin(Math.PI * k1), s2 = Math.sin(Math.PI * k2);
      P.x -= 13 * s1 + 11 * s2; P.y -= 5 * s1 + 3 * s2; P.z += 9 * s1 + 3 * s2;
      const cierra = v * a * (1 - c), abre = ABIERTO + (CERRADO - ABIERTO) * cierra + (LEYENDO[2] - ABIERTO) * k1 + (ENSENA[2] - ABIERTO) * k2 + 0.05 * Math.sin(t * 1.1) * a;
      M.compose(P, Q, UNO);
      for (const l of [-1, 1]) lleva(H[l < 0 ? 0 : 1], R.makeRotationY(-abre * l).setPosition(LOMO * cierra * l, 0, 0).premultiply(M), casa[l < 0 ? 0 : 1]);
      // La hoja va de un lado al otro: una vez mientras lee, y corriendo con una compra.
      const s = vuelta(t, LECTURA), pasa = k2 > 0.3 ? (u > 1 && u < 2.9 ? ((u - 1) / 0.38) % 1 : 0) : paso(12.1, 13.1, s) * Number(k1 > 0), ang = mezcla(-abre, -Math.PI + abre, pasa * pasa * (3 - 2 * pasa));
      if (cierra > 0.3) R.makeScale(1e-4, 1e-4, 1e-4); else R.makeRotationY(ang).setPosition(0, 0, 3.7 / Math.cos(abre));
      lleva(H[2], R.premultiply(M), casa[2]);
      // Las chispas salen del libro y le dan la vuelta al sombrero.
      for (let i = 0; i < CHISPAS; i++) {
        const v = tope((u - 1.05 - i * 0.24) / 1.7), w = v > 0 && v < 1 ? Math.sin(Math.PI * v) ** 0.6 : 0, g = -2.2 + 4.6 * v + i * 0.35;
        P2.set(Math.sin(g) * 50, 118, Math.cos(g) * 46 + 4); P2.lerp(P, (1 - v) ** 3); P2.y += 16 * Math.sin(Math.PI * v);
        lleva(H[3 + i], w ? R.makeRotationY(t * 5 + i).scale(MANO.setScalar(1.5 * w)).setPosition(P2) : R.makeScale(1e-4, 1e-4, 1e-4).setPosition(0, 30, 0), SUBIDA);
      }
    },
  };
}
const SUBIDA = new T.Matrix4().makeTranslation(0, -30, 0);
/** Media parte del libro, de un lado del lomo: la tapa, sus esquinas de oro y las hojas, que alumbran. */
function mitad(m, l) {
  m.en({ ry: -ABIERTO * l }, () => {
    m.bloque(14.4, 19.4, 1.5, TAPA, { x: 7.4 * l, r: 0.6 });
    cajita(m, 13, 17.4, 2.4, '#e9d8ad', { x: 7 * l, z: 1.7 });
    metal(m, () => { for (const y of [-8.4, 8.4]) m.bloque(3.4, 3.4, 2.1, '#fff', { x: 13.2 * l, y, z: 0, r: 0.5 }); }, ['#a86c14', '#dda032', '#ffd877', '#fff4cf']);
    alumbra(m, () => caja(m, 11.8, 16, 0.6, '#fff', { x: 6.8 * l, z: 2.9 }), '#fff0c4', 1);
    m.sin(() => { for (const y of [5.4, 2.6, -0.2, -3, -5.8]) caja(m, y === 5.4 && l < 0 ? 5 : 8.4, 0.75, 0.3, '#c69a57', { x: 6.8 * l, y, z: 3.3 }); });
  });
}
export const traje = (c) => {
  const { prenda, enRopa, anchoTorso, FONDO, sabana, ala } = c, SZ = FONDO + 0.02;
  return {
    capote: { tela: '#2f7f86', forro: '#1d5560', orilla: OROO, sube: 9, broche: (m) => metal(m, () => m.esfera(2.9, '#fff', { sz: 0.5, n: 14 }), ['#a86c14', '#dda032', '#ffd877', '#fff4cf']) },
    gesto,
    telas: { [VIO]: ['mezclilla', 190], [VIOO]: ['mezclilla', 235], [LILA]: ['punto', 235], [FORRO]: ['algodon', 255], [ORO]: ['algodon', 255], [OROO]: ['algodon', 230], [MADERA]: ['madera', 255], [MADERAO]: ['cuero', 235], [TAPA]: ['cuero', 235], [TAPAO]: ['cuero', 235], '#b5763c': ['cuero', 235], '#5a3826': ['cuero', 225], '#3a2b63': ['mezclilla', 235], '#f4e6c2': ['ruido', 170] },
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
      const b = enRopa(-0.46, 19.4, 3);
      m.en({ x: b[0], y: b[1], z: b[2], ry: -0.46 }, () => m.torno([[0, -4.6], [3.6, -4], [4.6, -1], [3.6, 2], [1.6, 3.4], [2.6, 5], [0, 5.2]], '#b5763c', { sz: 0.72, n: 14 }).torno([[1.7, 2.8], [2.4, 3.4], [1.7, 4]], ORO, { sz: 0.8, n: 12 }));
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
      const enLibro = { x: LIBRO[0], y: LIBRO[1], z: LIBRO[2], rx: GIRO.x, ry: GIRO.y, rz: GIRO.z };
      for (const l of [-1, 1]) pieza(m, casaDe(l), () => m.en(enLibro, () => {
        mitad(m, l);
        if (l < 0) m.cil(1.7, 1.7, 19.6, TAPAO, { z: -0.2, n: 10 });
        else m.sin(() => m.tubo([[1, -8, 3.2], [1.6, -13, 3.6], [0.6, -16.4, 3], [1.8, -19.6, 3.4]], 0.85, '#d8432f', { n: 5, tramos: 10 }));
      }));
      pieza(m, casaDe(1), () => m.en(enLibro, () => m.en({ ry: -ABIERTO }, () => m.sin(() => caja(m, 11.6, 15.6, 0.35, '#fff3d2', { x: 6.9 })))));
      for (let i = 0; i < CHISPAS; i++) pieza(m, NADA, () => alumbra(m, () => m.pon(new T.OctahedronGeometry(1, 0), '#fff', { y: 30, sx: 1.5, sy: 2.6, sz: 1.5 }), i % 2 ? '#ffe08a' : '#c9b2ff', 1.2));
      m.hueso = CUERPO;
    },
    gorro(m) {
      m.hueso = CABEZA;
      m.en({ y: 84.4, z: -1, rx: -0.1 }, () => {
        ala(m, VIOO, { r0: 21, r1: 42, sz: 0.94, grueso: 2.3, alza: (a, v) => v * v * (2.8 * Math.sin(a * 2 + 0.6) - 1.6 * Math.cos(a)) });
        // La copa sube, se quiebra y la punta se va a un lado: un solo tubo que se afina.
        m.tubo([[0, -0.4, 0], [0, 8, -0.4], [-0.6, 17, -1.6], [-3, 26, -4], [-8.6, 32.6, -6.4], [-16.4, 34.4, -7.4], [-22, 30.4, -7]], (t) => (t < 0.12 ? 25 - 6 * t : mezcla(24.3, 1.9, ((t - 0.12) / 0.88) ** 0.72)), VIO, { n: 24, tramos: 20 });
        m.torno([[24.6, 0.6], [26.1, 1.4], [25, 7], [23.6, 7.8]], ORO, { sz: 0.98, n: 34 });
        metal(m, () => m.pon(new T.TorusGeometry(3.6, 1.05, 7, 4).rotateZ(Math.PI / 4), '#fff', { y: 4.4, z: 25.8, rx: -0.12 }), ['#8a5310', '#c98a22', '#f7c65a', '#fff4cf']);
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
/** La luz que da de noche: en qué hueso va (el libro), dónde, de qué tamaño y de qué color. */
export const luzTu = [HUESOS, [LIBRO[0], LIBRO[1], LIBRO[2] + 6, 44], '#ffd27a', 0.8];
/** Dónde se posa el búho: en la vuelta del bastón. */
export const posaTu = [48, 77, 24.8];
/** Lo que ocupa el sombrero más allá del cuerpo, en metros: [medio ancho, desde qué altura, hasta cuál]. Quien se le para detrás no puede quedar tapado (tres-camino.js). */
export const GORRO_TU = [[3.8, 5.7, 6.7], [2, 6.7, 9.2]];
/** De frente, saludando o con el gesto de una compra, en metros desde sus pies: hasta dónde llega a la izquierda y a la derecha, y su silueta en cajas, [de, a, abajo, arriba]. Con esto se encuadra en la tele (vuelo-tele.js). */
export const CONTORNO = [-6.2, 4.8, [[-2.9, 2.9, -0.7, 5.6], [-3.8, 3.8, 5.6, 6.8], [-2.2, 2.2, 6.6, 9.2], [-6.1, -2, 4.4, 8.6], [1.6, 4.4, -0.4, 6]]];
