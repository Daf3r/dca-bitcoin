// (837) La Navidad de la plaza, hecha con lo del puerto: el árbol es una red verde tendida de un palo de lancha, con boyas por esferas; el nacimiento, los mismos ositos de siempre bajo una concha; y las
// pascuas, en maceta de concha. Van en el mismo sitio y con el mismo alto que las del valle. Toma el lugar de ../navidad-piezas.js.
import * as T from 'three';
import { carita, COLORES, estrella, figura, ORO, ROJO, VERDE, VERDEO } from '../navidad-piezas.js';
import { manta, MAR, valva } from './piezas-mar.js';
import { hecho, mezcla, semilla } from './util.js';

export { COLORES, estrella, figura, ORO, ROJO, VERDE, VERDEO };
const { cos, PI, round, sin } = Math, ARO = PI * 2, CREMA = '#fff3e0', AZUL = '#2f6fd6';
const PINO = ['#123f30', '#1b5f42', '#2f8259'];
/** Una boya de red: su franja y su ojal de soga. */
const boya = (m, x, y, z, r, c, c2) => m.es('salitre', () => m.esfera(r, c, { x, y, z, n: 10, m: 6 }).torno([[r * 0.97, -r * 0.26], [r * 1.04, -r * 0.2], [r * 1.04, r * 0.2], [r * 0.97, r * 0.26]], c2, { x, y, z, n: 10 }).cil(r * 0.2, r * 0.2, r * 0.36, MAR.soga2, { x, y: y + r * 1.08, z, n: 5 }));

/** El árbol: seis vuelos de red con sus puntas, boyas, conchas, una soga que da la vuelta y vidrio de mar encendido. */
export function arbol(m, v, lu, [X, Y, Z], entero) {
  const alto = entero * 0.8, F = 6, R = alto * 0.33, // (852) más bajo que el del valle: detrás empieza la cuesta, y la estrella le llegaba a «Tú» a la barbilla
    en = (t) => R * (1 - t) ** 0.9 + 0.08, az = semilla(24), BO = [ROJO, ORO, MAR.poza, CREMA, MAR.coral, AZUL];
  m.en({ x: X, y: Y, z: Z }, () => {
    // El pie: una rueda de arena con su filo de conchas y el palo plantado en un barril cortado.
    m.es('pisada', () => m.cil(3.0, 3.05, 0.7, [MAR.arena2, '#ecd3a4'], { y: -0.36, n: 30 }));
    m.es('concha', () => { for (let i = 0; i < 26; i++) { const a = (i / 26) * ARO; m.esfera(0.25, i % 3 ? '#f7e3cd' : MAR.rosa, { x: sin(a) * 2.9, y: 0.02, z: cos(a) * 2.9, sy: 0.6, sx: 1.25, ry: a, n: 8, m: 5 }); } });
    m.es('palo', () => {
      m.torno([[0, 0], [0.95, 0], [1.16, 0.45], [1.12, 0.95], [0.98, 1.0], [0, 0.92]], [MAR.tronco, MAR.tronco2], { n: 18 }).cil(0.13, 0.2, alto - 0.6, [MAR.tronco2, MAR.tronco3], { y: alto / 2, n: 8 });
      for (const y of [0.22, 0.77]) m.pon(new T.TorusGeometry(1.1, 0.05, 5, 24), '#3f5a6a', { y, rx: PI / 2 });
    });
    for (let i = 0; i < F; i++) {
      const t0 = i / F, r = en(t0), y = 1.55 + t0 * (alto - 1.7), h = ((alto - 1.6) / F) * 1.68, puntas = round(mezcla(12, 6, t0)), N = puntas * 6;
      const sale = (a, u) => { const o = 0.5 + 0.5 * cos(a * puntas), cu = u ** 1.25; return [mezcla(r * 0.16, r * (0.9 + 0.16 * o), cu), h * (1 - u) - 0.3 * h * o * cu * cu + 0.05 * h * sin(u * 3)]; };
      // Cada vuelo es tela de red con ondas, más larga en las puntas.
      m.es('tela', () => {
        m.pon(...manta(7, N, (k, j) => { const u = [0, 0.2, 0.4, 0.6, 0.78, 0.94, 0.945, 1][k], a = (j / N) * ARO, [q, yy] = sale(a, u), on = 0.5 + 0.5 * cos(a * puntas); return [sin(a + i * 0.5) * q, y + yy, cos(a + i * 0.5) * q, k > 5 ? '#d9cf94' : PINO[u < 0.3 ? 0 : on > 0.55 ? 2 : 1]]; }));
        m.pon(...manta(1, N, (k, j) => { const a = (j / N) * ARO, q = k ? r * 0.8 : r * 0.1; return [sin(a) * q, y + 0.02 + (k ? 0 : 0.5), cos(a) * q, '#123f2b']; }));
      });
      // La malla por encima: hilos cruzados, que de cerca dicen «red».
      const H = puntas * 3, pt = (a, u) => { const [q, yy] = sale(a, u); return [sin(a + i * 0.5) * (q + 0.03), y + yy + 0.03, cos(a + i * 0.5) * (q + 0.03)]; };
      m.es('soga', () => m.pegado(() => { for (const s of [-1, 1]) for (let k = 0; k < H; k++) { const a0 = (k / H) * ARO; m.tubo([0.12, 0.36, 0.6, 0.82, 0.99].map((u) => pt(a0 + (s * u * ARO * 1.6) / H, u)), 0.02, '#cddba4', { n: 3, tramos: 4, tapas: false }); } }));
      m.pegado(() => { for (let k = 0; k < puntas; k++) {
        const a = (k * ARO) / puntas + i * 0.5, q = r * 1.06, rr = mezcla(0.31, 0.19, t0);
        if ((k + i) % 2 === 0 || i > 2) boya(m, sin(a) * q, y - 0.3 * h - rr * 0.75, cos(a) * q, rr, BO[(k + i * 2) % 6], (k + i) % 3 ? CREMA : ORO);
        const b = ((k + 0.5) * ARO) / puntas + i * 0.5, l = r * 0.88;
        if (i < F - 1 && (k + i) % 2) m.en({ x: sin(b) * l, y: y + h * 0.1, z: cos(b) * l, ry: b, rx: -0.42 }, () => valva(m, { alto: mezcla(0.56, 0.38, t0), rayos: 5, filas: 4, n: 2, orejas: false, C: [MAR.coral, CREMA, CREMA, MAR.rosa] }));
      } });
    }
  });
  v.en({ x: X, y: Y, z: Z }, () => estrella(v, 1.05, 0.45, 0.3, { y: alto + 0.75, ry: -0.2 }));
  for (let i = 0; i < 118; i++) {
    const t = (i + 0.5) / 118, a = t ** 0.8 * 40 + az() * 0.2, y = 1.75 + t * (alto - 2.2), q = en(t * 0.97) * (0.95 + az() * 0.12) + 0.05;
    lu.push([X + sin(a) * q, Y + y, Z + cos(a) * q, 0.115, ['#ffe2a0', '#7fe6d2', '#ffe2a0', '#ff9d8c', '#ffe2a0', '#ffd35a'][i % 6], 6]);
  }
}
/** El nacimiento: María, José, el Niño y el buey, bajo una concha y sobre su balsa de troncos. */
export function nacimiento(m, v, ve, x, y, z, ry, s) {
  const o = { x, y, z, ry, s };
  m.en(o, () => {
    m.es('palo', () => { for (let i = 0; i < 7; i++) m.cil(0.25, 0.25, 5.1 + 0.2 * (i % 2), i % 2 ? MAR.tronco : MAR.tronco2, { z: -1.68 + i * 0.48, rz: PI / 2, n: 8 }); });
    m.es('concha', () => { for (let i = 0; i < 15; i++) m.esfera(0.13, i % 3 ? '#f7e3cd' : MAR.rosa, { x: -2.3 + i * 0.329, y: 0.18, z: 1.38, sy: 0.6, n: 7, m: 4 }); });
    // La concha de pie es la pared y, echada hacia delante, el techo.
    m.en({ y: 0.05, z: -1.5, rx: 0.03 }, () => valva(m, { alto: 3.6, ancho: 1.04, rayos: 11, hondo: 0.2, n: 4, filas: 9, onda: 0.03, C: ['#e88f86', CREMA, CREMA, '#fbd3c2'] }));
    // Una vara curva sube por detrás: sostiene la estrella y, en la punta, el farolito.
    m.es('palo', () => m.tubo([[0, 0.1, -1.95], [0, 2.4, -2.0], [0, 3.8, -1.55], [0, 4.08, -0.5], [0, 3.72, 0.18]], 0.05, MAR.tronco3, { n: 6, tramos: 14 }));
    m.cil(0.014, 0.014, 0.95, '#4a3026', { y: 3.28, z: 0.18, n: 4 }).cil(0.17, 0.05, 0.12, '#33404c', { y: 2.76, z: 0.18, n: 8 });
    figura(m, -1.02, 0.1, '#3f7fd0', '#fff3e0', 1.12, 0.45);
    figura(m, 1.02, 0.08, '#8a5a34', '#c98d4b', 1.22, -0.45);
    m.tubo([[1.62, 0.16, 0.5], [1.62, 1.75, 0.47], [1.5, 1.98, 0.47], [1.38, 1.82, 0.47]], 0.045, '#6b4022', { n: 6, tramos: 10 });
    // El Niño, en una almeja en vez de pesebre, sobre zacate de mar seco.
    m.en({ y: 0.2, z: 0.72 }, () => {
      m.es('concha', () => m.pon(...manta(3, 18, (i, j) => { const a = (j / 18) * ARO, r = [0.12, 0.5, 0.78, 0.7][i] * (i > 1 ? 1 + 0.06 * cos(a * 6) : 1); return [cos(a) * r, [0, 0.14, 0.44, 0.4][i], sin(a) * r * 0.66, i === 2 ? CREMA : j % 3 ? '#f3c9ae' : CREMA]; })));
      m.es('seca', () => m.esfera(1, '#f0cf6a', { y: 0.4, sx: 0.62, sy: 0.15, sz: 0.4, n: 14 }));
      m.es('tela', () => m.esfera(1, '#ffffff', { y: 0.55, x: 0.16, sx: 0.42, sy: 0.17, sz: 0.22, n: 14 }));
      m.en({ x: -0.27, y: 0.64, rx: -0.35 }, () => carita(m, 0.2, 0, 0));
    });
    m.en({ x: -1.98, y: 0.2, z: 0.34, ry: 0.5 }, () => {
      m.esfera(1, '#a86b42', { y: 0.36, sx: 0.42, sy: 0.38, sz: 0.62, n: 14 }).esfera(0.27, '#a86b42', { y: 0.78, z: 0.6, n: 12 }).esfera(1, '#e9c3a0', { y: 0.68, z: 0.82, sx: 0.17, sy: 0.13, sz: 0.12, n: 10 });
      for (const l of [-1, 1]) m.torno([[0, 0.24], [0.05, 0.1], [0.06, 0]], '#fff0d8', { x: 0.17 * l, y: 1.0, z: 0.58, rz: -0.5 * l, n: 6 }).esfera(0.03, '#2c1712', { x: 0.11 * l, y: 0.83, z: 0.82, n: 6 });
    });
  });
  v.en(o, () => v.cil(0.12, 0.12, 0.24, '#fff3d0', { y: 2.68, z: 0.18, n: 8 }));
  ve.en(o, () => estrella(ve, 0.52, 0.22, 0.16, { y: 4.15, z: -0.35 }, 1.75));
}
/** (857) Las dos de la plaza van pegadas al frente del quiosco: donde las pone el valle, aquí quedaban metidas en el cartero, la maestra y la panadera. */
const AL_FRENTE = { '-46.6': [-45.5, 99.15], '-42.3': [-42.95, 99.1] };
/** Una pascua en su maceta de concha, con hojas de dos aguas. */
export const pascua = hecho('hoja', function pascua(m, x, y, z, s, semi) {
  const az = semilla(semi), hoja = (a, alza, l, w, c, y0, [ox, oz] = [0, 0]) => m.en({ x: ox, z: oz, y: y0, ry: a }, () => m.pon(new T.OctahedronGeometry(1.12, 1), c, { z: l * 0.5 * cos(alza), y: l * 0.5 * sin(alza), rx: -alza, sx: w, sy: 0.04, sz: l * 0.55 }));
  const [X, Z] = AL_FRENTE[x] ?? [x, z];
  m.en({ x: X, y, z: Z, s }, () => {
    m.es('concha', () => m.pon(...manta(4, 20, (i, j) => { const a = (j / 20) * ARO, r = [0.28, 0.42, 0.52, 0.56, 0.42][i] * (1 + 0.06 * cos(a * 10)); return [sin(a) * r, [0, 0.24, 0.5, 0.64, 0.6][i], cos(a) * r, i === 3 ? CREMA : j % 2 ? '#f0a392' : CREMA]; }, true)));
    m.es('tierra', () => m.cil(0.42, 0.42, 0.03, '#6b4a34', { y: 0.58, n: 12 }));
    for (let i = 0; i < 8; i++) hoja(i * 0.785 + az() * 0.3, 0.12 + az() * 0.2, 0.82, 0.22, i % 2 ? VERDE : '#246b44', 0.66);
    for (const [fx, fz, fy, k] of [[0, 0, 0.98, 1], [0.36, 0.16, 0.84, 0.78], [-0.34, 0.2, 0.86, 0.8], [0.04, -0.36, 0.86, 0.75]]) {
      for (let i = 0; i < 6; i++) hoja(i * 1.047 + az() * 0.2, 0.34, 0.56 * k, 0.17 * k, i % 2 ? '#e2352f' : '#c92330', fy, [fx, fz]);
      for (let i = 0; i < 4; i++) hoja(i * 1.57 + 0.4, 0.75, 0.34 * k, 0.12 * k, '#f0514a', fy + 0.03, [fx, fz]);
      m.esfera(0.09 * k, '#ffd45c', { x: fx, y: fy + 0.1, z: fz, n: 7, m: 5 });
    }
  });
});
