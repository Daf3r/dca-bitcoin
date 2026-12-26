// (621) Los fondos: lo que cada casa tiene por detrás. Desde la portada nadie lo ve, así que las paredes eran lisas; en la maqueta se les da la vuelta.
// Cada casa lleva su puerta de atrás, su ventana y algo en el patio: ropa tendida, leña, la pila de lavar o un huertito. La iglesia, su vitral y la
// puerta de la sacristía; la escuela, dos ventanas y las manos pintadas de los oseznos en la pared del mural.
import * as T from 'three';
import { brillo, halos, ventana } from './camino.js';
import { ESCUELA, PARED, PISO_E } from './escuela.js';
import { mate } from './materiales.js';
import { CABANA } from './mundo.js';
import { MURAL } from './mural.js';
import { follaje, maceta, mata, PISO, puerta, PUERTAS } from './pueblo.js';
import { altura, rellanos } from './terreno.js';
import { Modelo, semilla } from './util.js';

const { cos, max, PI, sin } = Math;
const MARCO = '#fff1d8', PALO = '#8a5a36', FIERRO = '#22323f';
/** Cada casa, en el orden en que se levantan (pueblo.js: `PUERTAS`): el fondo que tiene, cuánto se corrió su puerta de adelante, qué hay en el patio y el
 * color de la puerta de atrás; y en la primera de la calle de atrás, cuánto mide de largo la cuerda, para que se pase por al lado (631). */
const CASAS = [
  [4.9, 0, 'lenia', '#8a5230'], [4.6, 0, 'pila', '#1d7f80'], [4.5, -1.65, 'huerto', '#1d7f80'],
  [4.4, 0, 'ropa', '#8a5230', 1.5], [4.4, 0, 'repisa', '#1d7f80'], [4.4, 0, 'pila', '#7d3a4c'], [4.4, 0, 'repisa', '#8a5230'], [4.4, 0, 'lenia', '#1d7f80'],
  [4.4, 0, 'pila', '#7d3a4c'], [4.4, 0, 'huerto', '#8a5230'], [4.4, 0, 'lenia', '#1d7f80'], [4.4, 0, 'repisa', '#7d3a4c'], [4.4, 0, 'ropa', '#8a5230'],
];

/** Lo que hay en el patio. En estas medidas, +z se aleja de la pared y `en(x, z)` es la altura del suelo. */
const PATIO = {
  // Dos palos, la cuerda que cuelga un poco y la ropa de la semana.
  ropa(m, en, az, _h, l = 2) {
    const a = [-l * 0.95, 2.5], b = [l, 2.2], y = (p) => en(...p) + 1.95, cuerda = (u) => [a[0] + (b[0] - a[0]) * u, y(a) + (y(b) - y(a)) * u - 0.52 * u * (1 - u), a[1] + (b[1] - a[1]) * u];
    for (const p of [a, b]) m.cil(0.07, 0.055, 2.5, PALO, { x: p[0], y: en(...p) + 0.85, z: p[1], n: 7 }).caja(0.5, 0.06, 0.06, PALO, { x: p[0], y: y(p), z: p[1], ry: 0.1 });
    m.tubo([0, 0.25, 0.5, 0.75, 1].map(cuerda), 0.016, '#e9e2d0', { n: 5, tramos: 16 });
    [['#ffffff', 0.72, 0.86], ['#e8573c', 0.42, 0.5], ['#4f8fd4', 0.46, 0.62], ['#ffd05e', 0.4, 0.46], ['#ffffff', 0.34, 0.66]].forEach(([c, w, h], i) => {
      const u = 0.14 + i * 0.182, [x, yy, z] = cuerda(u);
      m.en({ x, y: yy, z, ry: -0.08, rx: (az() - 0.5) * 0.16 }, () => {
        m.caja(w, h, 0.035, c, { y: -h / 2 - 0.01 });
        if (i === 1 || i === 3) for (const s of [-1, 1]) m.caja(0.2, 0.2, 0.035, c, { x: s * (w / 2 + 0.04), y: -0.16, rz: s * 0.5 }); // las mangas
        for (const s of [-1, 1]) m.caja(0.045, 0.13, 0.07, '#c98d4e', { x: s * w * 0.38, y: 0.01 });
      });
    });
  },
  // (631) Donde el patio da a la calle de atrás, todo arrimado a la pared: por ahí pasan los vecinos. Una banca con macetas bajo la ventana y la tina colgada.
  repisa(m, en, az, _h, _l, s) {
    const x = -s * 1.3, y = en(x, 0.3);
    m.bloque(1.9, 0.08, 0.36, '#8a5230', { x, y: y + 0.52, z: 0.25, r: 0.02 });
    for (const d of [-0.72, 0.72]) m.bloque(0.09, 0.56, 0.3, PALO, { x: x + d, y: y + 0.24, z: 0.25, r: 0.02 });
    for (const [d, t] of [[-0.6, 0.52], [0, 0.44], [0.58, 0.56]]) maceta(m, x + d, y + 0.56, 0.25, t, az);
    m.cil(0.44, 0.36, 0.2, '#9aa7ad', { x: 0.02 * s, y: 1.72, z: 0.12, rx: PI / 2, n: 18 }).cil(0.36, 0.36, 0.03, '#7d8b92', { x: 0.02 * s, y: 1.72, z: 0.215, rx: PI / 2, n: 18 }).cil(0.03, 0.03, 0.1, FIERRO, { x: 0.02 * s, y: 2.16, z: 0.06, rx: PI / 2, n: 6 });
  },
  // Leña apilada contra la pared, bajo su techito.
  lenia(m, en, az) {
    const y = en(-1.35, 0.5);
    for (let f = 0; f < 4; f++) for (let i = 0; i < 7 - (f % 2); i++) m.cil(0.125, 0.125, 0.8, ['#a8703f', '#8f5c33', '#b98350'][Math.floor(az() * 3)], { x: -2.2 + i * 0.255 + (f % 2) * 0.128, y: y + 0.13 + f * 0.22, z: 0.52, rx: PI / 2, n: 7 }).cil(0.1, 0.1, 0.82, '#e6c08c', { x: -2.2 + i * 0.255 + (f % 2) * 0.128, y: y + 0.13 + f * 0.22, z: 0.52, rx: PI / 2, n: 7 });
    m.bloque(2.2, 0.09, 1.15, '#8a5230', { x: -1.42, y: y + 1.24, z: 0.56, rx: 0.2, r: 0.03 });
    for (const x of [-2.4, -0.44]) m.cil(0.05, 0.05, 1.2, PALO, { x, y: y + 0.6, z: 1.0, n: 6 });
    m.cil(0.3, 0.27, 0.42, '#b98350', { x: 2.05, y: en(2.05, 1.5) + 0.2, z: 1.5, n: 12 }).caja(0.05, 0.62, 0.05, PALO, { x: 2.05, y: en(2.05, 1.5) + 0.7, z: 1.5, rz: 0.5 }).bloque(0.3, 0.17, 0.07, '#9aa7ad', { x: 1.92, y: en(2.05, 1.5) + 0.46, z: 1.5, rz: 0.5, r: 0.02 });
  },
  // La pila de lavar, con su chorro, el barril del agua de lluvia y una cubeta.
  pila(m, en, az) {
    const y = en(-1.3, 0.9);
    m.bloque(1.7, 0.85, 0.95, '#c3b8a2', { x: -1.35, y: y + 0.4, z: 0.72, r: 0.06 }).caja(0.8, 0.05, 0.62, '#4fb0bf', { x: -1.72, y: y + 0.82, z: 0.72 }).bloque(0.66, 0.1, 0.72, '#e2d8c2', { x: -0.9, y: y + 0.85, z: 0.74, rx: 0.14, r: 0.03 });
    for (let i = 0; i < 4; i++) m.caja(0.56, 0.03, 0.035, '#a99d86', { x: -0.9, y: y + 0.92 - i * 0.02, z: 0.52 + i * 0.14 });
    m.tubo([[-1.72, y + 0.5, 0.2], [-1.72, y + 1.35, 0.22], [-1.72, y + 1.38, 0.5], [-1.72, y + 1.24, 0.56]], 0.045, '#8fa0a8', { n: 6, tramos: 8 });
    const b = en(2.15, 0.62);
    m.torno([[0, 0], [0.36, 0], [0.44, 0.5], [0.38, 1.0], [0.34, 1.0], [0.34, 0.9], [0, 0.9]], '#a86c3c', { x: 2.15, y: b, z: 0.62, n: 14 });
    for (const h of [0.18, 0.8]) m.pon(new T.TorusGeometry(h > 0.5 ? 0.405 : 0.395, 0.025, 5, 18).rotateX(PI / 2), FIERRO, { x: 2.15, y: b + h, z: 0.62 });
    m.cil(0.32, 0.32, 0.03, '#4fb0bf', { x: 2.15, y: b + 0.92, z: 0.62, n: 14 }).cil(0.15, 0.2, 0.32, '#4f8fd4', { x: 0.1, y: en(0.1, 1.7) + 0.16, z: 1.7, n: 12 });
    maceta(m, -2.7, en(-2.7, 0.6), 0.6, 0.72, az);
  },
  // Un cuadro de hortaliza con su cerquita de palos.
  huerto(m, en, az, h) {
    const y = max(en(-1.2, 1.9), en(0.6, 1.9)) + 0.02;
    m.bloque(3.6, 0.3, 1.7, '#7a4a2a', { x: -0.2, y: y - 0.02, z: 2.1, r: 0.07 });
    for (let i = 0; i < 3; i++) for (let k = 0; k < 7; k++) follaje(h, -1.72 + k * 0.51, y + 0.22, 1.58 + i * 0.5, 0.17 + az() * 0.07, [['#7fb552', '#cfe88a'], ['#4f9a50', '#a9d06c'], ['#5f9f52', '#e8573c']][i], k + i, true);
    for (let k = 0; k < 9; k++) m.caja(0.09, 0.62, 0.06, '#d9b07a', { x: -2.1 + k * 0.475, y: y + 0.2, z: 3.08, rz: (az() - 0.5) * 0.1 });
    m.caja(3.95, 0.07, 0.05, '#c99a5c', { x: -0.2, y: y + 0.32, z: 3.05 });
  },
};

/** @returns {T.Object3D[]} una malla con todo, los vidrios, lo verde y los resplandores de la noche */
export function fondos() {
  const m = new Modelo('fondos'), v = new Modelo(), h = new Modelo(), hal = [], az = semilla(622);
  PUERTAS.forEach(([x, y, z, ry], i) => {
    const [d, corre, patio, color, largo] = CASAS[i] ?? CASAS[3], s = i % 2 ? 1 : -1;
    // Del umbral de adelante a la pared de atrás, y media vuelta: aquí +z es hacia el patio.
    const de = (a, b) => [x - cos(ry) * (corre + a) - sin(ry) * (d + 0.2 + b), z + sin(ry) * (corre + a) - cos(ry) * (d + 0.2 + b)], [X, Z] = de(0, 0), Y = y - 1.42, en = (a, b) => altura(...de(a, b)) - Y;
    const donde = { x: X, y: Y, z: Z, ry: ry + PI };
    m.en(donde, () => v.en(donde, () => h.en(donde, () => {
      puerta(m, s * 1.25, 0.0, 0.86, 1.75, color);
      m.bloque(1.3, 0.5, 0.75, '#cdbb98', { x: s * 1.25, y: -0.2, z: 0.36, r: 0.05 });
      const a = -s * 1.2;
      if (patio !== 'lenia' || s < 0) ventana(m, v, a, 1.62, 0.02, 0.86, 0.86, MARCO);
      else m.cil(0.4, 0.4, 0.12, MARCO, { x: a, y: 1.95, z: 0.03, rx: PI / 2, n: 18 }) && v.cil(0.29, 0.29, 0.08, '#3f7480', { x: a, y: 1.95, z: 0.07, rx: PI / 2, n: 16 });
      // La leña y la pila van siempre al lado que no es el de la puerta.
      const otro = s < 0 && ['lenia', 'pila'].includes(patio);
      m.en({ sx: otro ? -1 : 1 }, () => PATIO[patio](m, otro ? (p, q) => en(-p, q) : en, az, h, largo, s));
    })));
    const [e, f] = de(-s * 1.2, 0.5);
    hal.push([e, Y + 1.62, f, 3.2]);
  });
  // La iglesia: contrafuertes, un vitral redondo y la puerta de la sacristía.
  const F = '#e27a3f', iglesia = { x: -51.2, y: PISO, z: 95.2 - 8.83, ry: PI };
  m.en(iglesia, () => v.en(iglesia, () => {
    m.cil(0.86, 0.86, 0.18, F, { y: 4.5, z: 0.04, rx: PI / 2, n: 28 }).cil(0.7, 0.7, 0.2, '#fbe3b4', { y: 4.5, z: 0.06, rx: PI / 2, n: 28 });
    v.cil(0.62, 0.62, 0.1, '#1f7d86', { y: 4.5, z: 0.13, rx: PI / 2, n: 28 });
    for (let i = 0; i < 6; i++) v.cil(0.15, 0.15, 0.06, i % 2 ? '#ffd05e' : '#ef7f5e', { x: cos(i * PI / 3) * 0.38, y: 4.5 + sin(i * PI / 3) * 0.38, z: 0.17, rx: PI / 2, n: 12 });
    puerta(m, 1.2, 0.02, 1.05, 2.15, '#6b3c22', { enArco: true, marco: F });
    ventana(m, v, -1.1, 1.9, 0.02, 0.7, 1.2, F);
    for (const s of [-1, 1]) m.bloque(0.62, 3.1, 0.7, '#e9d9c0', { x: s * 2.72, y: 1.5, z: 0.2, r: 0.07 }).bloque(0.74, 0.2, 0.86, F, { x: s * 2.72, y: 3.1, z: 0.2, rx: 0.3, r: 0.04 });
    m.caja(6.0, 0.3, 0.14, F, { y: 3.3, z: 0.02 });
    maceta(m, -2.0, 0, 0.7, 0.8, az);
    maceta(m, 0.1, 0, 0.6, 0.66, az);
  }));
  hal.push([-52.4, PISO + 4.5, 85.6, 4]);
  // La torre del reloj, con dos ventanitas en su escalera.
  for (const y of [2.4, 4.7]) ventana(m, v, -56.3, PISO + y, 94 - 1.56, 0.5, 0.95, F, { ry: PI });
  // La escuela por detrás, y el mural por su revés.
  const [ex, ez, er] = ESCUELA, aula = { x: ex - sin(er) * 2.2, y: PISO_E, z: ez - cos(er) * 2.2, ry: er + PI };
  m.en(aula, () => v.en(aula, () => {
    for (const x of [-2.3, 0, 2.3]) ventana(m, v, x, 1.9, 0.05, 1.15, 1.15, '#fff1d8');
    m.caja(7.45, 0.75, 0.08, '#2f6cab', { y: 0.2, z: 0.03 });
    for (const x of [-2.3, 2.3]) { m.bloque(1.5, 0.26, 0.36, '#a8512f', { x, y: 1.14, z: 0.24, r: 0.05 }); mata(m, x, 1.22, 0.26, 0.6, az, undefined, 7); }
  }));
  hal.push([ex, PISO_E + 1.9, ez - 2.8, 4.2]);
  const [px, pz, pg] = PARED, COL = ['#e8573c', '#4f8fd4', '#ffce5a', '#7fb552', '#f58db0'];
  m.en({ x: px, y: altura(px, pz) + 0.0, z: pz, ry: pg + PI }, () => {
    const n = 9;
    for (let i = 0; i < n; i++) m.en({ x: (i / (n - 1) - 0.5) * (MURAL.an - 1), y: 1.62 + (i % 2) * 0.42 + az() * 0.16, z: 0.185, rz: (az() - 0.5) * 0.5 }, () => {
      const c = COL[i % 5];
      m.esfera(0.2, c, { sz: 0.12, n: 12, m: 7 }); // la palma, y encima cuatro deditos: la patita de un osezno
      for (let k = 0; k < 4; k++) { const a = -0.72 + k * 0.48; m.esfera(0.082, c, { x: sin(a) * 0.31, y: cos(a) * 0.31, sz: 0.25, n: 8, m: 5 }); }
    });
  });
  // La cabaña, donde la hay: su ventana de atrás, la leña y el agua.
  if (CABANA) {
    const C = rellanos.cabana;
    m.en({ x: C.x, y: C.y, z: C.z }, () => v.en({ x: C.x, y: C.y, z: C.z }, () => {
      ventana(m, v, 0.7, 1.2, -1.58, 0.8, 0.75, '#c98f56', { ry: PI });
    }));
  }
  const muro = new T.Mesh(m.geometria(), mate()), vidrio = new T.Mesh(v.geometria(), brillo({ vertexColors: true })), verde = new T.Mesh(h.geometria(), mate());
  for (const o of [muro, verde]) o.castShadow = o.receiveShadow = true;
  return [muro, vidrio, verde, halos(hal, '#ffa040', 0.5)];
}
