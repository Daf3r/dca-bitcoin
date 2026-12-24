// La bodega de Movimientos (492): el mueble de las repisas, por tramos que se repiten, y los saquitos. No entra en la app: son las fotos que saca
// `retratos.mjs` con `bodega.json` y corta `fotos.py`. Las medidas son las de un oso de 100.
import * as T from 'three';
import { brillo, halos } from './camino.js';
import { mate } from './materiales.js';
import { Modelo, semilla } from './util.js';

const { PI, cos, sin } = Math, ORO = '#ffc24a', NARANJA = '#f7931a', CREMA = '#fff4de', HIERRO = '#2b3f4c';
const MAD = ['#a86c42', '#8f5a38', '#c98e59', '#7a4a2e'], TAB = ['#85593c', '#7b5138', '#8e6143', '#815539'];
/** Lo que mide una repisa de alto, con su tabla, y el mueble por fuera. */
const PISO = 148, ANCHO = 440;
const malla = (m) => {
  const g = new T.Mesh(m.geometria(), mate());
  g.castShadow = g.receiveShadow = true;
  return g;
};

function farol(m, v, x, y, z) {
  m.tubo([[x, y + 74, z], [x, y + 40, z]], 1.1, HIERRO, { n: 8, tramos: 1 });
  m.en({ x, y, z, s: 0.92 }, () => {
    m.torno([[0, 0], [11, 0], [11.6, 1.6], [9.4, 4.4], [8, 5], [0, 5]], HIERRO, { n: 30 }).torno([[0, 42], [2.4, 41.4], [3.4, 38], [9.8, 32], [10.4, 30], [8, 29.4], [0, 29.4]], HIERRO, { n: 30 });
    for (let i = 0; i < 4; i++) { const a = PI / 4 + (i * PI) / 2; m.tubo([[cos(a) * 8.2, 4, sin(a) * 8.2], [cos(a) * 9, 17, sin(a) * 9], [cos(a) * 8.2, 30.4, sin(a) * 8.2]], 0.7, ORO, { n: 7, tramos: 8 }); }
  });
  v.en({ x, y, z, s: 0.92 }, () => v.torno([[0, 5], [6.8, 5.4], [7.7, 17], [6.8, 29], [0, 29.4]], '#ffe6a6', { n: 28 }));
}

const curva = (p, n) => new T.SplineCurve(p.map(([x, y]) => new T.Vector2(x, y))).getPoints(n).map((q) => [q.x, q.y]);
/** El perfil del saquito: la panza y, desde el amarre, la boca. */
const PANZA = curva([[0.56, 0], [0.8, 0.07], [0.95, 0.3], [0.97, 0.56], [0.88, 0.84], [0.68, 1.12], [0.42, 1.33], [0.3, 1.43]], 34), BOCA = curva([[0.31, 1.49], [0.36, 1.6], [0.5, 1.77], [0.53, 1.8], [0.47, 1.79], [0.3, 1.62]], 18);
/** Panza redonda, cuello amarrado y su parche. */
export function saco(m, { x = 0, y = 0, z = 0, s = 1, ry = 0, tela = '#efd09c', doblez = '#c9a066', parche = true } = {}) {
  m.en({ x, y, z, s: s * 40, ry }, () => {
    m.torno([[0, 0], ...PANZA, ...BOCA, [0, 1.56]], (_x, py) => (py > 1.5 ? '#f7dfb4' : tela), { n: 44 });
    // Los pliegues bajan desde el amarre y se pierden en la panza.
    for (let k = 0; k < 11; k++) m.en({ ry: (k * 2 * PI) / 11 + 0.2 }, () => m.tubo([[0, 1.4, 0.3], [0, 1.25, 0.555], [0, 1.02, 0.785], [0, 0.8, 0.9]], (t) => 0.03 * (1 - t) + 0.002, doblez, { n: 6, tapas: false }));
    m.pon(new T.TorusGeometry(0.315, 0.05, 10, 30), '#8a5230', { y: 1.43, rx: PI / 2 }).pon(new T.TorusGeometry(0.31, 0.045, 10, 30), '#9c6238', { y: 1.49, rx: PI / 2 });
    m.tubo([[0.06, 1.44, 0.34], [0.2, 1.27, 0.62], [0.17, 1.08, 0.79]], 0.032, '#8a5230', { n: 6 }).tubo([[-0.04, 1.44, 0.34], [-0.15, 1.31, 0.56], [-0.11, 1.17, 0.72]], 0.032, '#8a5230', { n: 6 });
    if (!parche) return;
    m.en({ y: 0.6, z: 0.95, rx: -0.02 }, () => {
      m.cil(0.37, 0.37, 0.05, NARANJA, { rx: PI / 2, n: 34 }).pon(new T.TorusGeometry(0.37, 0.026, 8, 34), '#c7651b', { z: 0.02 });
      // La letra: dos lomas, el palo y sus patitas.
      m.en({ x: 0.01, z: 0.034, rz: -0.2 }, () => {
        m.bloque(0.066, 0.4, 0.03, CREMA, { x: -0.1, r: 0.012 });
        for (const [y, r] of [[0.093, 0.082], [-0.094, 0.094]]) m.pon(new T.TorusGeometry(r, 0.031, 8, 18, PI), CREMA, { x: -0.03, y, rz: -PI / 2 }).bloque(0.1, 0.06, 0.03, CREMA, { x: -0.07, y: y + r, r: 0.012 }).bloque(0.1, 0.06, 0.03, CREMA, { x: -0.07, y: y - r, r: 0.012 });
        for (const px of [-0.075, 0.015]) for (const py of [-1, 1]) m.bloque(0.04, 0.09, 0.03, CREMA, { x: px, y: py * 0.235, r: 0.01 });
      });
    });
  });
}

export const BODEGA = {
  /** Un saquito suelto: `v` cambia hacia dónde mira y el tono de la tela. */
  saquito(v = 0) {
    const m = new Modelo();
    saco(m, { ry: [-0.3, 0.06, 0.34][v], tela: ['#efd09c', '#e8c48a', '#f3d8a9'][v] });
    return malla(m);
  },
  /** El mueble entero, con `n` repisas: el remate con sus faroles, las repisas y el piso con lo que hay delante. */
  mueble(n = 3) {
    const m = new Modelo(), v = new Modelo(), az = semilla(31), alto = n * PISO, W = ANCHO / 2 - 10;
    // La pared de tablas llega hasta arriba y hasta el suelo.
    m.bloque(ANCHO + 60, alto + 320, 3, '#4d3122', { y: alto / 2 - 10, z: -42, r: 0.1 });
    for (let i = 0; i < 22; i++) m.bloque(21, alto + 320, 4, TAB[(az() * 4) | 0], { x: -231 + i * 22, y: alto / 2 - 10, z: -39, r: 0.8 });
    for (const s of [-1, 1]) m.bloque(18, alto + 236, 74, MAD[0], { x: s * W, y: alto / 2 - 5, z: -2, r: 2.4 }).bloque(4, alto + 180, 3, MAD[2], { x: s * W, y: alto / 2 - 5, z: 36, r: 1 });
    for (let k = 0; k < n; k++) {
      const y = k * PISO;
      m.bloque(ANCHO - 34, 10, 68, MAD[2], { y: y - 5, z: -4, r: 1.6 }).bloque(ANCHO - 6, 25, 7, MAD[0], { y: y - 13, z: 35, r: 1.8 }).bloque(ANCHO - 6, 2.4, 1.6, MAD[2], { y: y - 2, z: 39, r: 0.6 });
      for (const s of [-1, 1]) for (const c of [-7, -19]) m.cil(1.6, 1.6, 2, ORO, { x: s * (W - 1), y: y + c, z: 39, rx: PI / 2, n: 14 });
    }
    // El remate: una cornisa ancha y la tabla del nombre, colgada de dos cadenas.
    const Y = alto + 88;
    m.bloque(ANCHO + 26, 16, 92, MAD[1], { y: Y, z: 2, r: 3 }).bloque(ANCHO + 10, 9, 84, MAD[0], { y: Y - 12, z: 0, r: 2 });
    for (const s of [-1, 1]) m.tubo([[s * 82, Y - 14, 30], [s * 82, Y - 32, 30]], 1.2, HIERRO, { n: 8, tramos: 1 }).pon(new T.TorusGeometry(3, 1, 8, 18), HIERRO, { x: s * 82, y: Y - 31, z: 31 });
    m.bloque(262, 50, 8, MAD[2], { y: Y - 57, z: 30, r: 3 }).bloque(250, 39, 2, '#fbe6bd', { y: Y - 57, z: 34, r: 1 });
    for (const s of [-1, 1]) for (const c of [-1, 1]) m.esfera(2, ORO, { x: s * 127.5, y: Y - 57 + c * 21.6, z: 34, n: 14 });
    for (const s of [-1, 1]) farol(m, v, s * 164, Y - 80, 26);
    // Abajo: el piso, dos cajones, unos saquitos que esperan y una escalerita.
    m.bloque(ANCHO + 60, 6, 150, '#8f5a36', { y: -123, z: 30, r: 0.6 });
    for (let k = 0; k < 7; k++) m.bloque(ANCHO + 60, 1.4, 20.4, ['#a86f42', '#9d6539', '#b0774a'][k % 3], { y: -119.6, z: -34 + k * 21.4, r: 0.4 });
    for (const [x, z, ry, s] of [[-150, 2, 0.06, 1], [-88, -4, -0.05, 0.86]]) m.en({ x, y: -119, z, ry, s }, () => {
      m.bloque(56, 40, 40, '#8f5a36', { y: 21, r: 1.4 });
      for (const y of [7, 21, 35]) m.bloque(60, 11.4, 44, MAD[2], { y, r: 1.6 });
      for (const q of [-25, 25]) m.bloque(8, 41, 47, MAD[0], { x: q, y: 21, r: 1.4 });
    });
    saco(m, { x: -161, y: -77, z: 4, s: 0.62, ry: -0.3 });
    saco(m, { x: -128, y: -77, z: 0, s: 0.5, ry: 0.25, tela: '#e8c48a' });
    saco(m, { x: -88, y: -84, z: -2, s: 0.66, ry: 0.1, tela: '#f3d8a9' });
    saco(m, { x: -40, y: -119, z: 6, s: 0.78, ry: 0.24, tela: '#e8c48a' });
    // La escalera, apoyada en el poste de la derecha.
    m.en({ x: 186, y: -119, z: 48, rx: -0.13 }, () => {
      for (const s of [-1, 1]) m.bloque(5.4, 104, 4.4, MAD[2], { x: s * 15, y: 52, r: 1.2 });
      for (let k = 0; k < 4; k++) m.cil(2.2, 2.2, 32, MAD[1], { y: 16 + k * 24, rz: PI / 2, n: 12 });
    });
    const g = malla(m), luz = new T.Mesh(v.geometria(), brillo({ vertexColors: true }));
    luz.castShadow = true; // sin él, la sombra de un farol son dos manchas sueltas
    g.add(luz, halos([-1, 1].map((s) => [s * 164, Y - 64, 30, 2.6]), '#ffb04a', 0.5));
    return g;
  },
};

