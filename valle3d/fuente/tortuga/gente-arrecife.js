// (831) La ropa de los diez de la tortuga, primera mitad: quien la cuida, quien guarda los nidos, quien siembra coral, quien bucea y quien avisa la marea.
// `osos.js` presta su esqueleto y sus herramientas (K). Lo que llevan en cada mano va en su propio hueso (`m.enMano`), que sigue a la mano: así lo guardan cuando necesitan la patita (los-diez.js).
import * as T from 'three';
import { conLlama, encendido, GT, piezas, SUELTO } from './costura-mar.js';
import { caracola, cuernos } from './piezas-mar.js';
import { tortuguita } from './tortuguita.js';
import { mezcla } from './util.js';

const { PI, abs, cos, sin } = Math;
/** Por dónde se mueve lo suelto de cuatro de ellos: las tortuguitas sobre la arena de la canasta, la flecha de la tabla de mareas, el machete en su vaina y los hilos del arco de vidrio. */
export const NIDO = [-22, 35.4, 33], MAREA = [-34, 18.4, 21], VAINA = [-39, 45, 21], ARCO = [0, 135, -19];
/** De qué mano cuelga lo que va suelto y por dónde: 1, del cuerpo; 11, la mano izquierda; 12, la derecha. */
export const SUELTOS_GENTE = { cuidadora: [11, [-36, 30, 13]], nidera: [11, NIDO], coralero: [12, [34, 54, 22.4]], caracolero: [11, MAREA], redera: [1, [0, 26, 26]], coquera: [0, VAINA], vidriero: [1, ARCO] };
/** El caracol grande: su centro, sus giros y su largo, en reposo. La boquilla queda en la punta. */
export const TUBA = { c: [44, 45, 15], r: [0, 0.4, 1.06], L: 62 };
/** El porte: ancho, alto y fondo. Con los mismos huesos, uno sale gordito y otro espigado. */
export const PORTE_GENTE = { cuidadora: [1.02, 0.98, 1.02], nidera: [0.96, 1.03, 0.96], coralero: [0.98, 0.98, 0.98], buza: [0.95, 1.02, 0.95], caracolero: [1.1, 0.96, 1.08], lanchero: [1.13, 1.05, 1.1], redera: [1.06, 1.02, 1.06], coquera: [1, 1, 1], vidriero: [0.9, 1.1, 0.92], surfito: [0.98, 0.96, 0.98] };

/** El coral de la maceta: un abanico de ramas que se parten dos veces, con las puntas claras. Unas 34 de alto. */
export function coralAlto(m, c = GT.fiusha, c2 = '#ffc3d2') {
  m.esfera(5, c, { sy: 0.6, n: 9 });
  const rama = (x, y, z, a, l, r, k) => { const X = x + sin(a) * l, Y = y + cos(a) * l, Z = z + (k % 2 ? 1.6 : -1.6); m.tubo([[x, y, z], [mezcla(x, X, 0.55) + cos(a) * 0.8, mezcla(y, Y, 0.5), mezcla(z, Z, 0.5)], [X, Y, Z]], (t) => r * (1 - 0.24 * t), k ? c : (_x, _y, _z, i) => (i > 9 ? c2 : c), { n: 5, tramos: k ? 3 : 3, tapas: false }); if (k) for (const q of [-1, 1]) rama(X, Y, Z, a + q * (0.44 + 0.05 * k), l * 0.8, r * 0.76, k - 1); else m.esfera(r * 0.92, c2, { x: X, y: Y, z: Z, n: 6 }); };
  for (const [a, l] of [[-0.4, 10.6], [0.36, 11.4]]) rama(0, 0, 0, a, l, 3.1, 2);
}
export const vistenGente = (K) => {
  const { prenda, falda, pano, sabana, enRopa, FONDO, CUERPO, CABEZA } = K, P = piezas(K), { base, correa } = P;
  /** La mano que cuelga con algo agarrado. */
  const CUELGA = (l, p, o = {}) => ({ codo: [27.5 * l, 35, 3], agarra: { p, eje: [0, 0.05, 1] }, dedos: [0.1 * l, -1, 0.1], palma: [-1 * l, 0, 0], ...o });
  return {
    /** Quien cuida a la tortuga: sombrero de palma enorme de ala caída, delantal largo de hule verde, el cepillo grande de cerdas y una cubeta con agua y espuma. */
    cuidadora(m) {
      const B = { manga: GT.melon, puno: GT.cal, largo: 0.52 };
      base(m, { orejas: 'ala', cola: false, pestanas: true, boca: 'abierta', cejas: '#8a5a44', bota: GT.sol, suela: GT.sol2, canaMas: 4, brazos: [CUELGA(-1, [-36, 30, 13], B), { ...B, codo: [28, 36, 5], agarra: { p: [32.6, 37, 19], eje: [0.42, 1, 0.1] } }] }, () => {
        prenda(m, GT.melon, 31);
        falda(m, GT.alga, { r: 24.6, y: 9.5 });
        P.delantal(m, GT.alga, GT.cal, { alto: 43, bajo: 9.4, w: 1.45, mas: 2.6, wp: 0.56 });
        P.bolsa(m, 0, 0.42, 14, 24, 2.8, GT.alga2, GT.cal);
        m.en({ x: 0, y: 14.6, z: enRopa(0, 19, 5.2)[2] }, () => P.conchita(m, 7, GT.melon));
        m.torno([[12, 45], [20, 44.6], [22, 47.4], [18, 50.6], [12, 52]], GT.cal, { sz: 0.95, n: 24 });
        // Dos trenzas cortas, por delante de los hombros.
        m.hueso = CABEZA;
        for (const l of [-1, 1]) P.trenza(m, [[27.6 * l, 68.4, 8, 5.6], [27.6 * l, 60.8, 11.6, 5.6], [27.4 * l, 53.8, 14.2, 5.2], [27.4 * l, 47, 16.4, 4.7], [27 * l, 41, 18, 4.1]], GT.pelo2, '#7d5238', GT.sol);
        P.pelo(m, GT.pelo2, { frente: 0.74, lado: 1.62, nuca: 2.2, g: 1.045, n: 28, filas: 7 });
        P.dePalma(m, { r1: 51, alto: 19, punta: 0.86, cinta: GT.melon2, y: 88.4, z: -0.6, faja: -2.4, rx: -0.16, n: 42, alza: (a, v) => { const at = 0.5 - 0.5 * cos(a); return -(v ** 1.7) * (3 + 15 * at ** 0.7) + 13 * v ** 2.4 * Math.max(0, cos(a)) ** 1.6 + 1.1 * v * sin(a * 7); } }); // echado para atrás y con el ala alzada al frente: agachada, se le ven los dos ojos
        m.hueso = CABEZA; m.en({ x: 12, y: 93.5, z: 23.4, ry: 0.5, rx: -0.3, rz: -0.25 }, () => P.conchita(m, 11, GT.melon));
        { // lo que lleva
          // El cepillo: grande como escoba, mango lavado por el mar y la cabeza ancha, con las cerdas al frente.
          m.hueso = m.enMano[1]; m.en({ x: 32.6, y: 37, z: 19, rx: 0.1, rz: -0.4 }, () => {
            m.tubo([[0, -28, 0], [0.4, 0, 0], [0, 23, 0]], (t) => 2.3 - 0.3 * t, GT.madera3, { n: 7, tramos: 5 }).torno([[2.2, -1.6], [3.1, 0], [2.2, 1.6]], GT.melon, { y: -24, n: 9 });
            m.bloque(33, 10, 6, GT.madera2, { y: 27, r: 2.6 }); m.bloque(30.6, 8.2, 3, GT.melon, { y: 27, z: 4, r: 1 });
            for (let i = 0; i < 9; i++) m.caja(2.6, 7.4, 8.4, i % 2 ? '#f1dcae' : '#fff3e0', { x: -12.8 + i * 3.2, y: 27, z: 8.8, rx: 0.02 * (i % 3) });
          });
          // La cubeta: agua hasta arriba y espuma que rebosa por un lado.
          m.hueso = SUELTO; m.en({ x: -36, y: 4, z: 13, s: 1.12 }, () => {
            m.tubo([[0, 14.4, -10.6], [0, 20, -8.8], [0, 23.2, 0], [0, 20, 8.8], [0, 14.4, 10.6]], 0.9, GT.hierro, { n: 5, tramos: 14 });
            m.torno([[0, -3.4], [7.4, -3.4], [8, -2.4], [10.4, 13.6], [11.6, 14.4], [11.2, 15.8], [10, 15.6], [9.4, 13.6], [0, 13.6]], (_x, y) => (y > 13 && y < 14 ? '#4fc9d4' : y > 4 && y < 8 ? GT.cal : GT.cielo2), { n: 24 });
            for (const [x, y, z, r, c] of [[-4.4, 14.6, 4.6, 4, 0], [3, 14.8, 5.4, 3.8, 1], [-7.4, 14.4, -1.4, 3.4, 1], [0, 15, 0.4, 4.2, 0], [6.6, 14.6, 0.6, 3.4, 0], [-1.6, 14.6, -5.4, 3.6, 1], [-7.6, 11.4, 7.4, 3, 0], [-6.6, 7.4, 8, 2.1, 1]]) m.esfera(r, c ? '#8fd6ea' : '#c9eff8', { x, y, z, n: 9 });
            m.sin(() => { for (const [x, y, z, r] of [[1, 25, 3, 2], [-6, 23, 6, 1.4], [5, 29, -1, 1.2]]) m.esfera(r, '#bfeaf6', { x, y, z, n: 8 }).esfera(r * 0.3, '#ffffff', { x: x - r * 0.4, y: y + r * 0.45, z: z + r * 0.75, n: 5 }); });
          });
        }
        m.hueso = CUERPO;
      });
    },
    /** Quien guarda los nidos: rebozo de noche que le cubre la cabeza y cae ancho en punta, trenza larga por delante, el farol rojo en alto y una canastita ancha de arena de la que salen las tortuguitas. */
    nidera(m) {
      const B = { manga: GT.ocre, puno: GT.noche2, largo: 0.84 };
      base(m, { cola: false, pestanas: true, orejas: 'arriba', capucha: GT.noche, cejas: '#9a7f8c', brazos: [{ ...B, codo: [-29, 31, 9], mano: [-27, 21, 21], dedos: [0.24, 0.06, 1], palma: [0.05, 1, 0], cierra: 0.2 }, { ...B, codo: [31, 37, 6], agarra: { p: [40, 46, 18], eje: [0.24, 0.96, 0.06] }, dedos: [0.2, 0.1, 1] }] }, () => {
        prenda(m, GT.ocre, 24);
        falda(m, GT.barro, { r: 27, y: 7, capas: [[8.6, 1.6, GT.ocre], [12, 1.1, GT.cal], [15, 1.6, GT.ocre], [19, 1, GT.barro2]] });
        // El rebozo: cierra al pecho, abre hacia abajo y termina en punta por detrás, con flecos.
        const baja = (a) => 9 - 14 * (0.5 - 0.5 * cos(a)) ** 2.2, en = P.capa(m, GT.noche, { abre: 0.86, y0: 52, y1: 20, r0: 18.5, r1: 49, baja, forro: GT.noche2, filo: GT.ocre, gf: 1.1, ondas: 0.9, nOndas: 9, nu: 34, nv: 6 });
        m.sin(() => { for (const [v, u0, u1] of [[0.45, 0.01, 0.99], [0.68, 0.01, 0.435], [0.68, 0.565, 0.99]]) m.tubo(Array.from({ length: 19 }, (_, i) => en(mezcla(u0, u1, i / 18), v, 0.35)), 0.75, v < 0.5 ? '#8f78d8' : GT.ocre, { n: 4, tramos: u1 - u0 > 0.5 ? 36 : 18, tapas: false }); });
        // Bordado a la espalda con hilo claro: una tortuga de mar y, a cada lado, dos olas largas con su estrella. `b(x, y)`: del centro de la espalda, en unidades de tela.
        const b = (x, y) => en(0.5 - x / 118, (52 - y) / 32, 0.6), hilo = (L, r, c) => m.tubo(L.map(([x, y]) => b(x, y)), r, c, { n: 4, tramos: L.length * 2, tapas: false }), onda = (l, y) => Array.from({ length: 17 }, (_, i) => [l * (17.4 + i * 1.5), y + 1.5 * sin(i * 1.18)]), estrella = (X, Y) => Array.from({ length: 11 }, (_, i) => { const r = i % 2 ? 1.7 : 4.2, a = (i / 5) * PI; return [X + sin(a) * r, Y + cos(a) * r]; });
        m.sin(() => {
          const O = Array.from({ length: 17 }, (_, i) => [6.4 * sin((i / 16) * PI * 2), 32.4 + 5.6 * cos((i / 16) * PI * 2)]); hilo(O, 0.8, '#ffe2a0');
          hilo([[-3.2, 29.6], [-3.8, 33], [0, 35.6], [3.8, 33], [3.2, 29.6], [-3.2, 29.6]], 0.55, '#6fe0d2'); hilo([[0, 38], [-2.3, 39.8], [0, 42.4], [2.3, 39.8], [0, 38]], 0.8, '#ffe2a0');
          for (const l of [-1, 1]) { hilo([[5.2 * l, 35.8], [10.6 * l, 37.6], [13.6 * l, 33.4], [10 * l, 34.2], [6.2 * l, 32.6]], 0.75, '#ffe2a0'); hilo([[4.4 * l, 28.4], [8.2 * l, 26.2], [6.6 * l, 29.2]], 0.7, '#ffe2a0'); hilo(onda(l, 29.4), 0.75, '#6fe0d2'); hilo(onda(l, 25.8), 0.6, '#a9ece2'); hilo(estrella(27 * l, 36.4), 0.7, '#ff9f8a'); }
        });
        for (let i = 0; i < 22; i++) { const [x, y, z] = en((i + 0.5) / 22, 1); m.sin(() => m.torno([[0.5, 0], [1.4, -2.4], [1, -5.8], [0, -6]], GT.ocre, { x, y, z, n: 5 })); }
        m.torno([[13, 42.6], [21.4, 42.8], [24, 46.6], [22.6, 51], [14, 54]], GT.noche, { sz: 0.97, n: 26 });
        { const p = enRopa(0, 42.6, 3.8); m.en({ x: p[0], y: p[1] - 3.4, z: p[2] + 1.2 }, () => P.conchita(m, 7.4, GT.melon)); }
        P.pelo(m, GT.pelo1, { frente: 0.74, lado: 1.6, nuca: 1.9, g: 1.03, raya: 0.28, n: 28, filas: 7, orilla: false });
        P.capucha(m, GT.noche, { filo: GT.ocre, frente: 0.66, lado: 1.92, g: 1.13, sube: 0, atras: 0 });
        m.hueso = CABEZA; P.trenza(m, [[17, 50, 22.6, 5.2], [17.6, 43.6, 25, 5], [17.4, 37.4, 26.4, 4.6], [16.6, 31.4, 26.6, 4.1]], GT.pelo1, '#533847', GT.rojo);
        { // lo que lleva
          // La canasta: ancha y baja, de palma, llena de arena. No es una jaula: es el camino corto del nido al agua.
          m.hueso = m.enMano[0]; m.en({ x: -22, y: 26, z: 33 }, () => {
            m.torno([[0, 0], [11, 0], [13, 1], [17.6, 6.4], [18.4, 7.4], [17.4, 8.6], [16, 7.4], [0, 7.8]], (x, y, z) => (Math.hypot(x, z) < 16.4 && y > 6 ? '#e6c184' : (Math.floor(Math.atan2(z, x) * 4.5 + 20) + Math.floor(y / 2.4)) % 2 ? GT.canasta : '#dba45c'), { n: 30 }).pon(new T.TorusGeometry(17.8, 1.3, 5, 26), GT.canasta2, { rx: PI / 2, y: 7.8 });
            m.esfera(1, '#e6c184', { y: 7, sx: 14.6, sy: 2.2, sz: 14.6, n: 14 }); m.sin(() => { for (const [x, z, r] of [[-9, -5, 2.6], [8, -8, 2.2], [1, -11, 2.4]]) m.esfera(1, '#fffaf0', { x, y: 8.2, z, sx: r, sy: r * 0.6, sz: r, n: 7 }); });
          });
          // Las tres tortuguitas: caminan hacia el frente, sobre la arena de la canasta o la de la playa.
          m.hueso = SUELTO; m.sin(() => { for (const [x, z, a, q] of [[-7.6, 1.4, -0.3, 15.4], [7.4, 2.6, 0.26, 16], [0.4, -7.4, 0.04, 14.8]]) m.en({ x: NIDO[0] + x, y: NIDO[1] - 0.4, z: NIDO[2] + z, ry: a, s: q }, () => tortuguita(m, { fina: false })); });
          // El farol: vidrio rojo encendido, con techo y pie de latón, en la punta de un mango de palo lavado.
          m.hueso = m.enMano[1]; m.en({ x: 40, y: 46, z: 18, rz: -0.245, rx: 0.06 }, () => {
            m.tubo([[0, -17, 0], [0.4, -4, 0], [0, 9, 0]], (t) => 1.9 + 0.3 * t, GT.madera3, { n: 7, tramos: 5 });
            m.torno([[0, 8], [4, 8.4], [11, 10.6], [11.6, 12.6], [9.6, 14.2], [0, 14.2]], GT.laton, { n: 18 }).torno([[11.6, 34.6], [12, 36], [4.4, 41], [3.2, 44.4], [0, 45]], GT.laton, { n: 18 }).torno([[0, 34.4], [11.6, 34.6]], GT.laton, { n: 14 }).pon(new T.TorusGeometry(3.4, 0.9, 5, 12), GT.laton, { y: 47.4 });
            const v = new T.LatheGeometry([[7.4, 14], [9.6, 17], [10, 20], [10, 23], [10, 26], [9.8, 30], [7.8, 34.6]].map(([a, b]) => new T.Vector2(a, b)), 16); m.pon(v, conLlama(v, '#e0201a', '#ff8038', 22, 5.4, 3.6)); const c = new T.SphereGeometry(4, 8, 6); m.sin(() => m.pon(c, encendido(c, '#ffb27a', 3), { y: 23, sy: 1.4 }));
            for (let i = 0; i < 4; i++) { const a = PI / 4 + (i * PI) / 2; m.cil(0.95, 0.95, 21, GT.laton, { x: sin(a) * 10.3, y: 24.4, z: cos(a) * 10.3, n: 5 }); }
          });
        }
        m.hueso = CUERPO;
      });
    },
    /** Quien siembra coral: mediano, colochos alborotados, delantal rubí con sus herramientas, guantes amarillos, una pecera baja con agua donde crecen los brotes y la pinza de medir. */
    coralero(m) {
      const B = { manga: GT.menta, puno: GT.sol, largo: 0.8, guante: GT.sol };
      base(m, { orejas: 'lado', boca: 'diente', guante: GT.sol, cejas: GT.pelo2, pantalon: GT.tinta, bota: GT.turq2, suela: '#0e5453', brazos: [{ ...B, codo: [-29, 26, 6], mano: [-24.4, 19.6, 25], dedos: [-0.1, 0.02, 1], palma: [0.05, 1, 0], cierra: 0.24 }, { ...B, codo: [28, 34, 8], agarra: { p: [29, 34, 21], eje: [0.24, 1, 0.06] } }] }, () => {
        prenda(m, GT.menta, 14);
        P.delantal(m, GT.rubi, GT.sol, { alto: 42, bajo: 10, w: 1.4, mas: 2.2, wp: 0.6 });
        // Tres bolsas con sus herramientas: un cepillito, un lápiz y una regla. El coral no va aquí: vive en el agua.
        for (const a of [-0.86, 0.86, 0.02]) P.bolsa(m, a, a > 0.5 || a < -0.5 ? 0.34 : 0.3, a === 0.02 ? 31.6 : 13, a === 0.02 ? 38.6 : 23, 2.2, GT.rubi2, GT.sol);
        for (const [a, y, h, c, r, rz] of [[-0.96, 24, 8, GT.madera3, 1.5, 0.12], [-0.74, 24, 6.4, GT.turq, 1.2, -0.1], [0.78, 24, 7.4, GT.sol, 1.2, 0.1], [0.98, 24, 6, GT.lila, 1.4, -0.12], [0.06, 39, 5.6, GT.turq, 1, -0.1]]) { const [x, , z] = enRopa(a, y, 3.6); m.en({ x, y, z, ry: a, rz }, () => m.cil(r, r, h, c, { y: h * 0.2, n: 7 }).esfera(r * 1.15, GT.cal, { y: h * 0.7, n: 6 })); }
        m.torno([[13, 45], [19.4, 45.6], [19, 48.6], [12, 52]], GT.menta2, { sz: 0.95, n: 24 });
        // Los colochos: bolas de pelo alrededor de la cabeza, dejando libre la cara y las orejas.
        P.pelo(m, GT.pelo2, { frente: 0.72, lado: 1.5, nuca: 2.35, g: 1.05, n: 26, filas: 7 });
        m.hueso = CABEZA;
        [[-19, 91, 17, 8.4], [-8, 97, 18, 8.8], [4, 98.4, 17.4, 8.6], [15.4, 94, 17.6, 8.8], [24.6, 86, 13, 7.4], [-26, 84, 11, 7.2], [-15, 102, 4, 10.4], [1, 106, 2, 11], [16, 102, 3, 10.4], [-24, 95, -7, 9.6], [25, 95, -8, 9.6], [-10, 102, -13, 10.6], [10, 102, -13, 10.6], [-22, 86, -20, 9.8], [22, 86, -20, 9.8], [0, 93, -25, 10.6], [-27, 72, -14, 8.4], [27, 72, -14, 8.4], [-13, 77, -29, 9.6], [13, 77, -29, 9.6], [-19, 63, -23, 8.2], [19, 63, -23, 8.2], [0, 64, -29, 9]].forEach(([x, y, z, r], i) => m.esfera(r, i % 3 ? GT.pelo2 : '#7f5138', { x, y, z, sx: 1.06, n: 11, m: 8, rz: i }));
        { // lo que lleva
          // La pecera: baja y ancha, con arena al fondo y agua hasta casi el borde. Cada brote está pegado a su piedrita, bajo el agua. No lleva vidrio de verdad: se pintan por dentro las paredes de atrás, y las de adelante no se dibujan.
          m.hueso = m.enMano[0]; m.en({ x: -23, y: 26.4, z: 29, ry: -0.12 }, () => {
            const W = 18, H = 18, D = 12.6, w0 = 0.9, caras = [[-1, 0], [1, 0], [0, -1], [0, 1]];
            m.sin(() => { for (const [x, z] of caras) { const L = x ? D : W, q = x ? W : D; m.pon(K.sabana(1, 4, (u, v) => { const s = (u * 2 - 1) * L * 1.0, y = mezcla(1.6, H * w0, v), f = 1 + 0.05 * v; return x ? [x * q * f, y, -x * s * f] : [z * s * f, y, z * q * f]; }), (_x, y) => (y > H * w0 - 0.4 ? '#c9fbf4' : y > H * 0.6 ? '#5fd3d8' : y > H * 0.3 ? '#38b4c8' : '#2595b4')); } });
            m.bloque(W * 2 + 2, 2.6, D * 2 + 2, GT.turq2, { y: 0.6, r: 1 }); m.bloque(W * 2 - 1, 2, D * 2 - 1, '#efd39a', { y: 2.4, r: 0.8 });
            const borde = (k, y, r, c) => m.tubo([[-W, y, -D], [0, y, -D], [W, y, -D], [W, y, 0], [W, y, D], [0, y, D], [-W, y, D], [-W, y, 0]].map(([a, b, d]) => [a * k, b, d * k]), r, c, { n: 5, tramos: 36, cerrado: true }); borde(1.06, H, 1.25, GT.cal); m.sin(() => borde(1.0, H * w0, 0.55, '#eafffb'));
            m.en({ x: -8.6, y: 3, z: 1, s: 0.46 }, () => coralAlto(m)); m.en({ x: 9.4, y: 3, z: 2.4 }, () => cuernos(m, 5, [GT.naranja, '#ffd0a0'], 12, 2)); m.en({ x: 1, y: 3, z: 4.6 }, () => cuernos(m, 4, [GT.lila, '#d9c2ff'], 5, 1)); for (const [x, z] of [[-9, 0], [9.4, 2.4], [1, 4.6]]) m.cil(4, 4.6, 1.6, '#d8c3a5', { x, y: 3.8, z, n: 9 });
            m.sin(() => { for (const [x, y, h] of [[-14.6, 11, 7], [-12.4, 9.4, 3.6]]) m.tubo([[x, y - h / 2, D * 1.04], [x + 1.6, y + h / 2, D * 1.05]], 0.6, '#ffffff', { n: 4, tramos: 1 }); for (const [x, y, z] of [[4, 11, 7], [5.4, 14, 6], [-3, 13, 8]]) m.esfera(0.8, '#eafffb', { x, y, z, n: 6 }); });
          });
          // La pinza, larga y con rayas para medir; en la punta, el brote que toca.
          m.hueso = m.enMano[1]; m.en({ x: 29, y: 34, z: 21, rx: 0.06, rz: -0.24 }, () => { for (const s of [-1, 1]) m.tubo([[0, -14, 0], [2.3 * s, -4, 0], [2 * s, 10, 0], [0.7 * s, 21, 0]], 1.15, (_x, y) => (Math.floor((y + 40) / 4.4) % 2 ? GT.cal : GT.turq), { n: 5, tramos: 16 }); m.esfera(2, GT.turq2, { y: -14, n: 8 }); });
          m.hueso = SUELTO; m.en({ x: 34, y: 53.6, z: 22.4, rz: -0.24 }, () => cuernos(m, 4, [GT.fiusha, '#ffc3d2'], 7, 1)); // el brote que mueve: solo se ve cuando lo toma, dentro del agua
        }
        m.hueso = CUERPO;
      });
    },
    /** Quien bucea: careta de coral en la frente con su esnórquel, tanque redondo y amarillo a la espalda, traje corto y las aletas en la mano. */
    buza(m) {
      const B = { manga: GT.hondo, puno: GT.fiusha, largo: 0.46 };
      base(m, { orejas: 'arriba', pestanas: true, boca: 'abierta', cejas: '#3a2f3a', brazos: [{ ...B, codo: [-28, 33, 5], agarra: { p: [-32, 29, 17], eje: [-0.62, 0.78, 0.1] } }, { ...B, codo: [28, 34, 7], mano: [25.4, 32, 19], dedos: [0.05, 0.75, 0.62], palma: [-0.35, -0.35, 0.85], cierra: 0.5 }] }, () => {
        prenda(m, GT.hondo, 12); m.torno([[0, 7.4], [10, 7.4], [18, 9.4], [22.6, 13.4], [24.4, 18], [23, 20], [0, 20]], GT.hondo, { sz: FONDO + 0.02, n: 28 });
        // El corto del traje, en cada pata, con su puño.
        for (const l of [-1, 1]) { m.hueso = l < 0 ? K.PATA_I : K.PATA_D; m.cil(9, 9.4, 8, GT.hondo, { x: 9.6 * l, y: 14, n: 14 }).torno([[8.4, -1.2], [10.2, 0], [8.4, 1.2]], GT.fiusha, { x: 9.6 * l, y: 9.8, n: 14 }); } m.hueso = CUERPO;
        // Los costados rosados y el cierre, con su cordón.
        for (const l of [-1, 1]) pano(m, l > 0 ? 0.9 : -1.9, l > 0 ? 1.9 : -0.9, () => 43, () => 14, 0.7, GT.fiusha, 8, 7);
        m.sin(() => m.tubo([enRopa(0, 16, 0.4), enRopa(0, 30, 0.4), enRopa(0, 45, 0.4)], 0.9, GT.cal, { n: 5, tramos: 10 })); m.torno([[13, 44.6], [19, 45.2], [18.6, 50], [12, 52.4]], GT.fiusha, { sz: 0.95, n: 24 });
        P.cinto(m, 21, 4.6, '#4a5a66', 1.6); for (const a of [-0.95, -0.5, 0.5, 0.95]) { const p = enRopa(a, 21, 3.2); m.caja(6.4, 5.8, 3.4, '#8b9aa6', { x: p[0], y: 21, z: p[2], ry: a }); } { const p = enRopa(0, 21, 3); m.bloque(5.4, 5.2, 2.4, GT.sol, { y: 21, z: p[2], r: 0.9 }); }
        // El arnés y el tanque: gordo, redondo y amarillo, con su válvula y la manguera hasta el pecho.
        for (const l of [-1, 1]) correa(m, [[0.62 * l, 22], [0.7 * l, 36], [0.86 * l, 46], [1.5 * l, 50.8], [2.2 * l, 48], [2.5 * l, 40], [2.6 * l, 30], [2.6 * l, 21.4]], 1.9, '#4a5a66', 1.4, 30);
        m.en({ y: 34, z: -36, rx: -0.05 }, () => { m.torno([[0, -23], [5, -22.8], [9.6, -21.4], [13, -18.6], [15, -14.8], [15.6, -10], [15.6, 10], [15, 14.8], [13, 18.6], [9.6, 21.6], [5, 23.2], [0, 23.6]], (_x, y) => (y > 4 && y < 9 ? GT.cal : GT.sol), { n: 26 }); m.torno([[15.4, -2], [16.8, -1.4], [16.8, 1.4], [15.4, 2]], '#4a5a66', { y: -9, n: 24 }).cil(3.4, 4, 5, '#8b9aa6', { y: 25.4, n: 12 }).cil(2.6, 2.6, 13, GT.rojo, { y: 29, rz: PI / 2, n: 10 }); });
        m.tubo([[7, 63, -36], [24, 58, -28], [29.6, 49, -8], [23, 43, 10], [12, 37, 21.6]], 1.4, '#39444d', { n: 6, tramos: 20 }).torno([[0, 0], [4.6, 0.4], [4.6, 2.6], [3, 3.6], [0, 3.8]], GT.sol, { x: 11, y: 36.6, z: 21, rx: PI / 2 - 0.2, ry: 0.4, n: 14 });
        // El pelo mojado, corto y parejo, y encima la careta con su correa y el esnórquel.
        P.pelo(m, GT.pelo3, { frente: 0.86, lado: 1.92, nuca: 2.2, g: 1.075, onda: 0.02, ondas: 13, n: 30, filas: 7 });
        m.hueso = CABEZA; m.torno([[29.4, -2.6], [31.6, -2], [31.4, 2.4], [29, 3]], '#39444d', { y: 85, z: -1, sz: 0.9, rx: -0.16, n: 32 });
        m.en({ y: 90.4, z: 21.4, rx: -0.62 }, () => {
          const f = (k, i, n = 30) => { const q = (i / n) * PI * 2, c = cos(q), s = sin(q), x = 19 * k * Math.sign(c) * abs(c) ** 0.7, y = 9.4 * k * Math.sign(s) * abs(s) ** 0.75; return [x, y - (abs(x) < 6 && y < 0 ? -2.6 * (1 - abs(x) / 6) : 0), 4 - (x * x) / 62]; };
          m.pon(sabana(30, 1, (u, v) => { const [x, y, z] = f(1, u * 30); return [x * mezcla(1.04, 0.94, v), y * mezcla(1.04, 0.94, v), mezcla(z + 3, z - 8, v)]; }), GT.melon2).tubo(Array.from({ length: 31 }, (_, i) => { const [x, y, z] = f(1, i); return [x, y, z + 2.4]; }), 2.1, GT.melon, { n: 6, tramos: 40 });
          m.sin(() => { m.pon(sabana(16, 4, (u, v) => { const [x, y] = f(0.93, 15 - u * 15), y2 = f(0.93, 15 + u * 15)[1]; return [x, mezcla(y, y2, v), 5.4 - (x * x) / 62]; }), ['#58c4d8', '#c9f4f4']); m.bloque(1.8, 12, 1.2, GT.melon, { y: 1, z: 6, r: 0.4 }); m.esfera(1, '#ffffff', { x: -10, y: 3, z: 4.6, sx: 2.4, sy: 1.3, sz: 0.5, rz: 0.5, n: 8 }); });
        });
        m.tubo([[27, 56, 14], [33, 58, 9], [36, 68, 3], [36.6, 88, 0], [36.4, 107, -1], [34.4, 117, -2]], 2.5, (_x, y) => (y > 104 ? GT.sol : GT.melon), { n: 8, tramos: 26 }).tubo([[27.6, 56.2, 13.6], [24, 55.2, 17], [20.6, 54.8, 19.6]], (t) => 2.5 + 0.7 * t, '#39444d', { n: 7, tramos: 5 }).torno([[2.7, -2.6], [4, -2], [4, 2], [2.7, 2.6]], '#39444d', { x: 36.6, y: 84.6, z: 0.2, n: 10 }).bloque(5, 4.4, 5, '#39444d', { x: 32.8, y: 84.4, z: 0, r: 1 });
        { // lo que lleva
          // Las dos aletas, turquesas (las lima son las de «Tú»), agarradas por la zapata: cortas y casi de pie, para no llegarle a la vecina.
          m.hueso = m.enMano[0]; m.en({ x: -32, y: 29, z: 17, rz: 0.46, rx: 0.1 }, () => { for (const [s, z] of [[-1, -2.8], [1, 2.8]]) m.en({ z, rz: -0.25 * s, x: 1.6 * s, y: 2, ry: 0.1 * s }, () => P.aleta(m, { L: 36, abre: 0.25, c: '#28bfc6', c2: '#8fece6' })); });
          // Lo que encontró: una caracola vacía, en la palma, con la boca rosada hacia quien la mira.
          m.hueso = m.enMano[1]; m.en({ x: 24.6, y: 43.4, z: 26.6, rz: 0.5, ry: -0.25 }, () => caracola(m, 27, ['#ffe9c9', '#e58f5c', '#ff9d8c']));
        }
        m.hueso = CUERPO;
      });
    },
    /** Quien avisa la marea: gordito y de patillas anchas, con la cabeza al aire, chaleco con botones de concha, un caracol de soplar tan grande que lo carga como tuba y la tablita de mareas con su flecha. */
    caracolero(m) {
      const B = { manga: GT.cielo, puno: GT.vino, largo: 0.8 };
      base(m, { orejas: 'lado', cejas: '#4d3b32', pantalon: GT.tinta, brazos: [{ ...B, codo: [-28, 34, 6], agarra: { p: [-34, 34, 19], eje: [0.1, 0, 1] }, dedos: [-0.4, 0, 1], palma: [0, -1, 0] }, { ...B, codo: [29, 28, 12], mano: [32, 27, 29], dedos: [0.8, 0.6, 0.02], palma: [0.1, 0.1, -1], cierra: 0.3 }] }, () => {
        prenda(m, GT.cielo, 14); P.chaleco(m, GT.vino, { abre: 0.36, y0: 13.4, escote: 32, filo: GT.ocre });
        for (const y of [17, 24.4, 31.6]) for (const l of [-1, 1]) { const p = enRopa(0.5 * l, y, 1.6); m.en({ x: p[0], y: p[1] - 2.6, z: p[2], ry: 0.5 * l }, () => P.conchita(m, 5.4, GT.melon)); }
        P.cinto(m, 15.4, 4.4, GT.ocre, 1.9);
        P.conchaCosida(m, PI, 23, 17, GT.ocre, 1.4); // la concha bordada en la espalda
        // El collar de caracolitos.
        for (let i = -4; i <= 4; i++) { const a = i * 0.2, p = enRopa(a, 38.6 + 5.6 * (abs(i) / 4) ** 1.7, 2.6); m.torno([[0, -2.4], [1.9, -1.4], [1.7, 0.6], [0.7, 2], [0, 2.8]], i % 2 ? GT.cal : GT.melon, { x: p[0], y: p[1], z: p[2], rz: a, n: 7 }); }
        m.sin(() => correa(m, [[-1.6, 49.4], [-0.8, 44.4], [0, 40.6], [0.8, 44.4], [1.6, 49.4]], 0.6, GT.soga2, 2.2));
        // Sin sombrero: el pelo ondulado, peinado de lado, para que mande el caracol.
        P.pelo(m, '#5b4336', { frente: 0.62, lado: 1.56, nuca: 2.2, g: 1.06, onda: 0.02, ondas: 11, n: 32, filas: 8 }); m.hueso = CABEZA;
        for (const [x, y, z, r, rz] of [[-15, 91.4, 17, 7.6, 0.5], [-4, 95.6, 17.6, 8.6, 0.25], [8, 95, 16.6, 8, -0.1], [18, 90, 13.4, 6.6, -0.5]]) m.esfera(1, '#6b5040', { x, y, z, sx: r * 1.15, sy: r * 0.62, sz: r * 0.8, rz, n: 10 });
        // Patillas de chuleta, anchas abajo y cortadas a media mejilla, y su chiva; el bigote ya lo llevan el músico y el globero.
        for (const l of [-1, 1]) { const en = (u, v, k = 0) => { const a = mezcla(mezcla(1.24, 0.92, v ** 1.2), mezcla(1.72, 1.36, v ** 2), u), th = mezcla(1.3, 2 - 0.34 * abs(u * 2 - 1) ** 2.4 * v, v), g = 1.0 + 0.02 * v + 0.11 * sin(PI * mezcla(0.02, 0.98, u)) ** 0.6 * (0.5 + 0.5 * v) + k, s = sin(th); return [l * sin(a) * s * 30.4 * g, 71 + cos(th) * 26.8 * g, cos(a) * s * 28 * g]; }; m.pon(sabana(7, 8, (u, v) => en(l > 0 ? u : 1 - u, v)), '#4b362b'); m.pon(sabana(7, 1, (u, v) => { const q = en(l > 0 ? u : 1 - u, 1); return v ? [q[0] * 0.9, q[1] + 1, q[2] * 0.9] : q; }), '#4b362b'); }
        m.esfera(1, '#4b362b', { y: 49.2, z: 26.8, sx: 6.2, sy: 5.2, sz: 4.6, n: 11 });
        { // lo que lleva
          // El caracol grande: descansa en el brazo, con la boca rosada al frente y la campana junto al hombro.
          m.hueso = m.enMano[1]; m.en({ x: TUBA.c[0], y: TUBA.c[1], z: TUBA.c[2], ry: TUBA.r[1], rz: TUBA.r[2] }, () => { caracola(m, TUBA.L, ['#ffe9c9', '#e58f5c', '#ff9d8c']); m.torno([[2.4, -2], [3.8, -1.6], [4, 1.4], [2.6, 2.4], [0, 2]], GT.laton, { x: -TUBA.L * 0.485, rz: PI / 2, n: 10 }); });
          // La tabla de mareas: una rueda de madera con el mar abajo; la flecha dice si sube o si baja.
          m.hueso = m.enMano[0]; m.en({ x: MAREA[0], y: MAREA[1], z: MAREA[2] - 2 }, () => {
            m.tubo([[-7, 9, 0], [0, 15.6, 0], [7, 9, 0]], 0.8, GT.soga2, { n: 5, tramos: 8 }); m.cil(12.6, 12.6, 2.4, GT.madera2, { rx: PI / 2, n: 24 }).cil(11, 11, 0.8, GT.cal, { rx: PI / 2, z: 1.2, n: 22 });
            m.sin(() => { const mar = (dy, c, z) => { const f = new T.Shape(), n = 16, R = 10.8; for (let i = 0; i <= n; i++) { const x = mezcla(-1, 1, i / n) * Math.sqrt(R * R - (dy * 0.86) ** 2), y = dy + 1.1 * sin(i * 1.18); if (i) f.lineTo(x, y); else f.moveTo(x, y); } const a0 = Math.atan2(dy, Math.sqrt(R * R - dy * dy)); for (let i = 1; i < 12; i++) { const a = mezcla(a0, -PI - a0, i / 12); f.lineTo(cos(a) * R, sin(a) * R); } m.pon(new T.ShapeGeometry(f), c, { z }); }; mar(-1.4, '#4fc0cf', 1.75); mar(-5.4, '#1f7fae', 1.95); });
          });
          m.hueso = SUELTO; m.en({ x: MAREA[0], y: MAREA[1], z: MAREA[2] + 1 }, () => { const f = new T.Shape(); f.moveTo(-1.7, -7.4); f.lineTo(1.7, -7.4); f.lineTo(1.7, 2); f.lineTo(5, 2); f.lineTo(0, 9); f.lineTo(-5, 2); f.lineTo(-1.7, 2); f.closePath(); m.placa(f, 1.2, GT.rojo, { bisel: 0.4, curva: 3 }).cil(1.7, 1.7, 1.4, GT.laton, { rx: PI / 2, z: 2, n: 9 }); });
        }
        m.hueso = CUERPO;
      });
    },
  };
};
