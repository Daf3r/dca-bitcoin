// Los objetos del estudio (retratos.mjs, postales.mjs): lo que un oso usa en su retrato y no está en el valle. No entra en la app.
// Todo va en medidas de oso (100 = su altura).
import * as T from 'three';
import { mate } from './materiales.js';
import { Modelo, semilla } from './util.js';
import { brillo, halos } from './camino.js';
import { hilo, piscucha } from './enseres-ano.js';

const ORO = '#ffc94d', ORO2 = '#e9a230', MAD = '#9a5a30', MAD2 = '#7a4324', AZUL = '#24506c', CREMA = '#fff4de', ROJO = '#d93a32', NARANJA = '#f0812e';
const { PI, cos, sin } = Math;
let MATE;
const malla = (m) => {
  const h = new T.Mesh(m.geometria(), (MATE ??= mate()));
  h.castShadow = h.receiveShadow = true;
  return h;
};
/** La B de la moneda, en relieve: un palo, dos panzas y sus cuatro patitas. */
function be(m, k, z, color) {
  const t = (l) => l.map(([x, y]) => [x * k, y * k, z]), r = 0.115 * k;
  m.en({ rz: -0.2 }, () => {
    m.tubo(t([[-0.26, -0.5], [-0.26, 0.5]]), r, color, { n: 8, tramos: 2 });
    m.tubo(t([[-0.38, 0.5], [0.02, 0.5], [0.22, 0.46], [0.3, 0.26], [0.2, 0.06], [-0.22, 0.02]]), r, color, { n: 8, tramos: 26 });
    m.tubo(t([[-0.22, 0.02], [0.1, 0.02], [0.32, -0.04], [0.4, -0.26], [0.28, -0.46], [0.02, -0.5], [-0.38, -0.5]]), r, color, { n: 8, tramos: 28 });
    for (const x of [-0.1, 0.14]) for (const s of [-1, 1]) m.tubo(t([[x, 0.5 * s], [x, 0.7 * s]]), r * 0.9, color, { n: 8, tramos: 1 });
  });
}
function moneda(m, r, g) {
  m.torno([[0, -g / 2], [r * 0.95, -g / 2], [r, -g * 0.3], [r, g * 0.3], [r * 0.95, g / 2], [r * 0.82, g / 2], [r * 0.79, g * 0.34], [0, g * 0.34]], (x, y, z) => (Math.hypot(x, z) > r * 0.8 ? ORO : '#f7b73a'), { rx: PI / 2, n: 44 });
}

/** En su trípode. El ojo queda en x = 0, a la altura de la vista; el tubo sube hacia la derecha. `parte`: solo el `pie` o solo el `tubo`. */
export function telescopio(parte) {
  const m = new Modelo(), px = 27, py = 58;
  if (parte !== 'tubo') for (const a of [PI / 2 + 0.5, PI + 0.75, -0.55]) m.tubo([[px + cos(a) * 2.5, py - 5, sin(a) * 2.5], [px + cos(a) * 24, 0, sin(a) * 22]], (t) => 2.5 - 0.7 * t, MAD, { n: 10, tramos: 3 }).tubo([[px + cos(a) * 22.6, 3.4, sin(a) * 20.8], [px + cos(a) * 24, 0, sin(a) * 22]], 2.2, AZUL, { n: 10, tramos: 1 });
  if (parte !== 'tubo') m.cil(4.4, 5.6, 5, AZUL, { x: px, y: py - 5, n: 20 }).esfera(4.2, ORO, { x: px, y: py + 0.6, n: 18 });
  if (parte !== 'pie') m.en({ x: px, y: py + 5, rz: 0.5 }, () => {
    const cano = (x0, x1, r0, r1, c, n = 30) => m.torno([[0, x0], [r0 - 0.6, x0], [r0, x0 + 0.6], [r1, x1 - 0.6], [r1 - 0.6, x1], [0, x1]].map(([r, y]) => [r, -y]).reverse(), c, { rz: PI / 2, n });
    cano(-31, -26, 3.2, 3.6, '#3a2a2a');
    cano(-26.4, -8, 3.9, 3.9, ORO2);
    cano(-9, 7, 5.6, 5.8, ORO);
    cano(6, 32, 7.6, 8.4, ORO);
    for (const [x, r] of [[-26, 4.7], [-8.4, 6.6], [6.4, 8.7]]) cano(x - 1.3, x + 1.3, r, r, AZUL);
    cano(29, 37, 10.2, 10.6, AZUL);
    m.esfera(1, ['#7fe0d6', '#e9fffb'], { x: 36.4, sx: 2.2, sy: 8.8, sz: 8.8, n: 26 });
    m.torno([[8.7, -0.8], [9.8, 0], [8.7, 0.8]], ORO, { x: 37, rz: PI / 2, n: 30 });
    // El buscador, encima del tubo.
    m.en({ x: 6, y: 11.6 }, () => { cano(-7, 7, 1.9, 2.3, AZUL, 14); cano(6, 9, 2.8, 2.8, ORO, 14); }).cil(1, 1, 4, MAD2, { x: 9, y: 9, n: 8 }).cil(1, 1, 4, MAD2, { x: 1, y: 8.4, n: 8 });
  });
  return malla(m);
}

/** Un papel escrito: el título y cuatro renglones. */
function hoja(m, c) {
  m.bloque(17, 25, 0.7, c, { r: 0.25 });
  m.sin(() => { m.bloque(11, 1.7, 0.3, '#7a4324', { y: 8.6, z: 0.5, r: 0.1 }); for (let i = 0; i < 4; i++) m.bloque(i === 3 ? 7 : 12, 0.9, 0.3, '#bfae92', { x: i === 3 ? -2.5 : 0, y: 5 - i * 2.6, z: 0.5, r: 0.1 }); });
}
/** Suelta (666): así quien solo quiere una carta no se lleva lo demás. */
export function papel() { const m = new Modelo(); hoja(m, '#fff6e2'); return malla(m); }
export const UTILERIA = {
  papel,
  telescopio,
  /** Se sostiene por los dos lados. */
  abaco() {
    const m = new Modelo(), w = 44, h = 27, COL = ['#2fb8a6', NARANJA, ORO, ROJO], F = [[3, 2], [1, 4], [4, 1]];
    for (const s of [-1, 1]) m.bloque(3.6, h + 3.6, 4, MAD, { x: (s * w) / 2, r: 1.5 }).bloque(w + 7, 3.6, 4.2, MAD2, { y: (s * h) / 2, r: 1.5 });
    F.forEach(([a, b], i) => {
      const y = 7.2 - i * 7.2;
      m.cil(0.55, 0.55, w - 2, '#d9c9a6', { y, rz: PI / 2, n: 8 });
      for (let k = 0; k < a + b; k++) m.torno([[0.6, -1.9], [2.6, -1.1], [3.2, 0], [2.6, 1.1], [0.6, 1.9]], COL[(i + (k >= a ? 1 : 0)) % 4], { x: k < a ? -w / 2 + 7.4 + k * 4.2 : w / 2 - 7.4 - (a + b - 1 - k) * 4.2, y, rz: PI / 2, n: 18 });
    });
    return malla(m);
  },
  /** La balanza del puesto, con monedas en los dos platos. `ladea`: hacia dónde pesa más. */
  balanza(ladea = 0.12) {
    const m = new Modelo(), alto = 52, L = 24, C = cos(ladea), D = sin(ladea);
    m.torno([[0, 0], [13, 0], [13.6, 1.4], [12, 3], [6, 4.4], [2.6, 7], [0, 7]], ORO2, { n: 34 }).torno([[1.9, 5], [1.9, 24], [3.2, 26], [1.9, 28], [1.7, alto - 2], [0, alto - 2]], ORO, { n: 18 });
    m.esfera(3.6, ORO, { y: alto, n: 18 }).torno([[0, 3], [1.3, 3.4], [2, 5.4], [0, 9.4]], ORO2, { y: alto, n: 14 });
    m.tubo([[-L * C, alto + L * D - 0.6, 0], [-L * 0.5 * C, alto + L * 0.5 * D + 2.2, 0], [0, alto, 0], [L * 0.5 * C, alto - L * 0.5 * D + 2.2, 0], [L * C, alto - L * D - 0.6, 0]], (t) => 1.1 + 0.9 * sin(PI * t), ORO, { n: 10, tramos: 24 });
    for (const [s, n] of [[-1, 3], [1, 5]]) {
      const x = L * C * s, y = alto - L * D * s - 1, p = y - 21;
      m.esfera(1.7, ORO2, { x, y, n: 12 });
      for (let i = 0; i < 3; i++) { const a = PI / 6 + (i * 2 * PI) / 3; m.tubo([[x, y, 0], [x + cos(a) * 11, p + 0.6, sin(a) * 11]], 0.42, ORO2, { n: 6, tramos: 1 }); }
      m.torno([[0, -4], [6, -3.2], [10.6, -0.8], [12, 0.8], [11.4, 1.2], [9.8, 0], [5.6, -2.2], [0, -2.9]], ORO, { x, y: p, n: 32 });
      for (let i = 0; i < n; i++) m.en({ x: x + [0, -3.8, 3.8, -1.4, 2][i], y: p - 1 + [0, 0.4, 0.4, 1.9, 2.4][i], z: [2.6, -1.6, -2, 0.6, 0][i], rx: [0.1, -0.12, 0.08, 0.16, -0.1][i] }, () => m.torno([[0, -0.8], [3.9, -0.8], [4.2, 0], [3.9, 0.8], [0, 0.8]], i % 2 ? '#ffd978' : '#f7b73a', { n: 20 }));
    }
    return malla(m);
  },
  /** Un mostrador con su mantel a cuadros; en metros, como la plaza. */
  mostrador(w = 5) {
    const m = new Modelo();
    m.bloque(w, 0.94, 0.9, '#b9703c', { y: 0.47, r: 0.05 }).bloque(w + 0.2, 0.12, 1.16, '#d99a58', { y: 0.98, r: 0.05 });
    for (let i = 0; i < Math.floor(w / 0.5); i++) m.bloque(0.03, 0.8, 0.03, '#8a4e24', { x: -w / 2 + 0.25 + i * 0.5, y: 0.46, z: 0.45, r: 0.01 });
    return malla(m);
  },
  paraguas(a = ROJO, b = CREMA) {
    const m = new Modelo(), N = 8;
    m.cil(1, 1, 74, MAD2, { y: 26, n: 10 }).tubo([[0, -11, 0], [0, -15, 0], [-3, -18, 0], [-6, -15, 0]], 1.5, MAD, { n: 8, tramos: 10 }).cil(0.9, 0.3, 6, ORO, { y: 66, n: 8 });
    for (let i = 0; i < N; i++) {
      const g = new T.SphereGeometry(1, 6, 9, (i * 2 * PI) / N, (2 * PI) / N, 0, 1.25), p = g.attributes.position;
      for (let k = 0; k < p.count; k++) { // el borde baja en onda, de varilla a varilla
        const q = Math.acos(Math.min(1, p.getY(k))) / 1.25, u = (Math.atan2(p.getZ(k), -p.getX(k)) / ((2 * PI) / N) + 16) % 1;
        p.setXYZ(k, p.getX(k) * 44, p.getY(k) * 25 + 38 + q ** 3 * sin(PI * u) * 3, p.getZ(k) * 44);
      }
      g.computeVertexNormals();
      const d = g.clone(), ix = d.index.array;
      for (let k = 0; k < ix.length; k += 3) [ix[k], ix[k + 1]] = [ix[k + 1], ix[k]];
      d.computeVertexNormals();
      m.pon(g, i % 2 ? a : b).pon(d, i % 2 ? '#a92c2a' : '#e6d6b8', { y: -0.5 });
    }
    return malla(m);
  },
  /** Una piscucha en el aire con su hilo: va de `desde` (la mano) a `hasta`, en metros y desde el centro del valle. */
  volantin(desde, hasta, a = ROJO, b = ORO, giro = 0.3) {
    const g = new T.Group(), k = piscucha(a, b), h = hilo();
    k.position.set(...hasta);
    k.rotation.set(-0.32, 0.1, giro);
    k.scale.setScalar(1.35);
    k.userData.cola.children.forEach((l, i) => { l.position.set(0.24 * (i + 1) * sin(i * 0.9 + 0.6), -0.34 * (i + 1), 0); l.rotation.z = 0.5 * sin(i * 0.8); });
    h.userData.tiende(new T.Vector3(...desde), new T.Vector3(...hasta));
    g.add(k, h);
    return g;
  },
  /** El libro abierto sobre la mesa, con sus renglones ya escritos; se lee desde donde está el oso. */
  cuaderno() {
    const m = new Modelo(), hoja = (x) => 1.5 + 2.1 * sin(PI * Math.min(1, x / 21) ** 0.55);
    m.bloque(47, 1.2, 31, '#a8322c', { y: 0.6, r: 0.6 });
    for (const k of [-1, 1]) {
      const g = new T.PlaneGeometry(21, 28, 16, 1), p = g.attributes.position;
      g.rotateX(-PI / 2);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 10.5; p.setXYZ(i, k * x, hoja(x), p.getZ(i)); }
      if (k < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; }
      g.computeVertexNormals();
      m.pon(g, '#fff6e2');
      for (const z of [-14, 14]) m.tubo([[k * 0.4, 1.4, z], [k * 5, hoja(5) - 0.5, z], [k * 12, hoja(12) - 0.5, z], [k * 20.6, 1.5, z]], 0.55, '#ecdcbc', { n: 6, tramos: 12 });
      m.bloque(0.8, 1.6, 28, '#ecdcbc', { x: k * 21, y: 1.4, r: 0.3 });
      for (let i = 0; i < (k < 0 ? 7 : 4); i++) { const z = -10 + i * 3.3, x0 = 3.4, x1 = k < 0 ? 15 + ((i * 5) % 4) : 13 + ((i * 3) % 5); m.tubo([0, 0.33, 0.66, 1].map((u) => { const x = x0 + (x1 - x0) * u; return [k < 0 ? -21 + x : x, hoja(k < 0 ? 21 - x : x) + 0.12, z]; }), 0.34, i ? '#7d6a58' : NARANJA, { n: 5, tramos: 8 }); }
    }
    return malla(m);
  },
  /** La taza del cronista, con su chocolate y la montaña pintada. */
  taza() {
    const m = new Modelo();
    m.torno([[0, 0], [8.4, 0], [9.6, 1.2], [10.4, 8], [10.8, 16], [10.2, 16.6], [9.4, 16], [9, 13.4], [0, 13.4]], (_x, y) => (y < 2.6 ? AZUL : y > 14.6 ? '#ffffff' : CREMA), { n: 34 }).cil(9.1, 9.1, 0.5, '#6b3a22', { y: 13.8, n: 30 });
    m.tubo([[10, 13, 0], [16.4, 12.6, 0], [17, 6.4, 0], [9.6, 4, 0]], 1.7, CREMA, { n: 10, tramos: 18 });
    // La montaña, pintada en la curva de la taza.
    const g = new T.CylinderGeometry(10.75, 10.2, 11, 60, 26, true, -0.62, 1.24), f = g.attributes.position, monte = (x, y) => y < Math.max(5.6 - Math.abs(x + 1.6) * 1.35, 3.1 - Math.abs(x - 3.4) * 1.2);
    g.translate(0, 8.6, 0);
    m.pon(g, (x, y) => (f && monte(x, y - 4.4) ? NARANJA : CREMA));
    return malla(m);
  },
  /** El farol de mano, encendido. */
  farol() {
    const m = new Modelo(), v = new Modelo(), H = '#2b3f4c';
    m.torno([[0, 0], [11, 0], [11.6, 1.6], [9.4, 4.4], [8, 5], [0, 5]], H, { n: 30 }).torno([[0, 40], [2.4, 39.4], [3.4, 37], [9.6, 32], [10.2, 30], [8, 29.4], [0, 29.4]], H, { n: 30 }).esfera(1.7, ORO, { y: 41, n: 12 });
    for (let i = 0; i < 4; i++) { const a = PI / 4 + (i * PI) / 2; m.tubo([[cos(a) * 8.2, 4, sin(a) * 8.2], [cos(a) * 9, 17, sin(a) * 9], [cos(a) * 8.2, 30.4, sin(a) * 8.2]], 0.62, ORO2, { n: 7, tramos: 8 }); }
    m.tubo([[-9.6, 29, 0], [-11, 42, 0], [0, 52, 0], [11, 42, 0], [9.6, 29, 0]], 0.75, ORO2, { n: 8, tramos: 26 });
    v.torno([[0, 5], [6.8, 5.4], [7.7, 17], [6.8, 29], [0, 29.4]], '#ffe6a6', { n: 28 });
    const g = malla(m), luz = new T.Mesh(v.geometria(), brillo({ vertexColors: true }));
    g.add(luz, halos([[0, 17, 0, 1.7]], '#ffb04a', 0.42));
    return g;
  },
  /** Una cobija por los hombros, abierta delante: sigue la espalda de un oso sentado y se arruga abajo. `R`: el ancho. */
  cobija(R = 34, a = '#4f7f9e', b = '#fff1dc') {
    const N = 144, M = 40, P = [], I = [], m = new Modelo(), g = new T.BufferGeometry();
    const perfil = (v) => [15 + (R - 15) * (1 - (1 - Math.min(1, v * 1.7)) ** 2.4) + 3 * v, 50 - 5 * v - 43.6 * v ** 1.25], abre = (v) => 0.1 + 0.62 * v ** 1.5;
    for (const cara of [0, 1]) for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
      const v = j / M, u = i / N, an = PI / 2 + abre(v) + u * (2 * PI - 2 * abre(v)), [r0, y] = perfil(v);
      const canto = Math.min(1, Math.min(u, 1 - u) * 9 + 0.12, (1 - v) * 7 + 0.35), r = r0 + v * 1.6 * sin(an * 9) + (cara ? -1 : 1) * 1.15 * Math.sqrt(canto);
      P.push(cos(an) * r, y, sin(an) * r * 0.86 - 1);
    }
    const W = N + 1, V = W * (M + 1);
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const k = j * W + i, q = k + V; I.push(k, k + W, k + 1, k + 1, k + W, k + W + 1, q, q + 1, q + W, q + 1, q + W + 1, q + W); }
    const une = (x, y) => I.push(x, x + V, y, y, x + V, y + V);
    for (let j = 0; j < M; j++) { une((j + 1) * W, j * W); une(j * W + N, (j + 1) * W + N); }
    for (let i = 0; i < N; i++) { une(i, i + 1); une(M * W + i + 1, M * W + i); }
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setIndex(I);
    g.computeVertexNormals();
    m.pon(g, (_x, y) => ((y > 9 && y < 13) || (y > 16.5 && y < 18.2) || y < 3.4 ? b : a));
    return malla(m);
  },
  /** El taller de las medallas: la pared de tablas con sus herramientas, el banco y el atril donde espera la que se está tallando. */
  taller() {
    const m = new Modelo(), az = semilla(23), TAB = ['#7f5a45', '#78543f', '#87624c', '#7c5742'], HOJA = '#cfd8dc';
    m.bloque(340, 230, 2, '#4a3226', { y: 80, z: -54, r: 0.1 });
    for (let i = 0; i < 17; i++) m.bloque(17.5, 230, 4, TAB[(az() * 4) | 0], { x: -124 + i * 18, y: 80, z: -52, r: 0.7 });
    m.bloque(330, 7, 7, '#8a5230', { x: 20, y: 5, z: -48, r: 1.4 });
    // El listón de las gubias, de la más ancha a la más fina, y el mazo colgado.
    m.bloque(98, 6, 5, '#7a4628', { x: 62, y: 121, z: -46.5, r: 1.2 });
    for (let i = 0; i < 6; i++) { const x = 22 + i * 16, w = 4.2 - i * 0.5; m.torno([[0, 0], [2.2, 0.6], [3.3, 6], [2.6, 12], [3.2, 17], [2.2, 19], [0, 19]], i % 2 ? '#b5472f' : '#d79a45', { x, y: 118, z: -41.5, n: 16 }).cil(1.1, 1.1, 5, ORO2, { x, y: 116, z: -41.5, n: 12 }).bloque(w, 18, 1.5, HOJA, { x, y: 105, z: -41.5, r: 0.5 }); }
    // La repisa: un bote con pinceles, el de la cera y una medalla de madera ya lista.
    m.bloque(78, 4, 17, '#8a5230', { x: -88, y: 104, z: -43, r: 1 });
    for (const s of [-1, 1]) m.bloque(4, 11, 11, '#7a4628', { x: -88 + s * 28, y: 97, z: -45, r: 1 });
    m.torno([[0, 0], [6.4, 0], [7, 1], [7.2, 13], [6.2, 13.4], [6, 11], [0, 11]], '#2b7f86', { x: -112, y: 106, z: -42, n: 26 });
    for (const [x, z, a, c] of [[-2, 1, 0.2, ROJO], [1.6, -1, -0.16, ORO], [0.4, 2, -0.02, CREMA]]) m.en({ x: -112 + x, y: 114, z: -42 + z, rz: a }, () => m.cil(0.9, 0.8, 15, MAD, { y: 5, n: 8 }).torno([[0, 0], [1.5, 0.6], [1.7, 3], [0, 7]], c, { y: 12.4, n: 12 }));
    m.torno([[0, 0], [8, 0], [8.4, 1], [8.4, 8], [0, 8]], ORO, { x: -90, y: 106, z: -42, n: 28 }).torno([[0, 8], [8.9, 8], [8.9, 10.6], [0, 11]], ORO2, { x: -90, y: 106, z: -42, n: 28 });
    // El banco.
    m.bloque(300, 8, 52, '#b9743e', { x: 10, y: 27, z: 47, r: 1.6 }).bloque(300, 34, 5, '#9a5a30', { x: 10, y: 6, z: 69, r: 1 });
    for (const x of [-60, 0, 60, 118]) m.bloque(2, 0.5, 51, '#a3622f', { x, y: 31.2, z: 47, r: 0.2 });
    // El atril: dos patas, el travesaño donde se apoya la pieza y su tope.
    m.en({ x: 72, y: 31, z: 42, rx: -0.16, s: 1.32 }, () => {
      for (const s of [-1, 1]) m.tubo([[s * 19, 0, 2], [s * 7, 62, -2]], 2.3, MAD, { n: 10, tramos: 1 });
      m.bloque(52, 5, 9, MAD2, { y: 7, z: 4, r: 1.2 }).bloque(52, 3, 2.4, MAD, { y: 10.4, z: 7.6, r: 0.8 }).bloque(26, 4, 4, MAD2, { y: 52, z: -0.6, r: 1 });
    }).tubo([[72, 108, 28], [72, 32, 24]], 2.4, MAD2, { n: 8, tramos: 1 });
    // Virutas: cintas de madera enrolladas, y el mazo a mano.
    for (let i = 0; i < 19; i++) {
      const x = i < 13 ? 26 + az() * 84 : -60 + az() * 60, z = 57 + az() * 12, k = 1.6 + az() * 2.2, n = 1.2 + az() * 1.3, w = 2 + az() * 2.4, c = ['#f0cf9a', '#e6bd80', '#f7deb2'][(az() * 3) | 0], a = az() * PI * 2;
      const g = new T.PlaneGeometry(1, 1, 34, 1), p = g.attributes.position;
      for (let j = 0; j < p.count; j++) { const u = p.getX(j) + 0.5, t = u * n * 2 * PI, q = k * (1 - 0.5 * u); p.setXYZ(j, cos(t) * q, q * sin(t), p.getY(j) * w + u * 1.6); }
      g.computeVertexNormals();
      const d = g.clone(), ix = d.index.array;
      for (let j = 0; j < ix.length; j += 3) [ix[j], ix[j + 1]] = [ix[j + 1], ix[j]];
      d.computeVertexNormals();
      m.en({ x, y: 31 + k, z, ry: a }, () => m.pon(g, c).pon(d, c));
    }
    m.en({ x: -46, y: 35.6, z: 56, ry: 0.5 }, () => m.cil(5, 5, 15, '#c4804a', { rz: PI / 2, n: 24 }).cil(5.3, 5.3, 1.6, MAD2, { x: -6, rz: PI / 2, n: 24 }).cil(5.3, 5.3, 1.6, MAD2, { x: 6, rz: PI / 2, n: 24 }).cil(1.7, 1.4, 24, MAD, { z: 12, y: -1.6, rx: PI / 2, n: 12 }));
    return malla(m);
  },
  /** Una gubia: la punta en el origen, el mango hacia arriba. */
  gubia() {
    const m = new Modelo();
    m.bloque(3, 13, 1.1, '#d5dde1', { y: 6.5, r: 0.4 }).cil(1.3, 1.3, 3, ORO2, { y: 14, n: 14 }).torno([[0, 15], [2, 15.4], [3.1, 20], [2.5, 26], [3.2, 32], [2.2, 34.6], [0, 35]], '#b5472f', { n: 20 });
    return malla(m);
  },
  /** Una zeta de sueño, del grosor de un dedo. */
  zeta(k = 5, c = CREMA) {
    const m = new Modelo(), l = [[-k, k, 0], [k, k, 0], [-k, -k, 0], [k, -k, 0]];
    for (let i = 0; i < 3; i++) m.tubo([l[i], l[i + 1]], k * 0.24, c, { n: 10, tramos: 1 });
    for (const q of l) m.esfera(k * 0.24, c, { x: q[0], y: q[1], n: 12 });
    return malla(m);
  },
  pregunta(k = 9, c = NARANJA) {
    const m = new Modelo(), l = Array.from({ length: 15 }, (_, i) => { const a = PI - (i / 14) * PI * 1.42; return [cos(a) * 0.62 * k, (0.72 + sin(a) * 0.62) * k, 0]; });
    l.push([0, -0.06 * k, 0], [0, -0.34 * k, 0]);
    m.tubo(l, k * 0.2, c, { n: 12, tramos: 40 }).esfera(k * 0.2, c, { x: l[0][0], y: l[0][1], n: 14 }).esfera(k * 0.2, c, { y: -0.34 * k, n: 14 }).esfera(k * 0.24, c, { y: -0.86 * k, n: 18 });
    return malla(m);
  },
  /** Un libro abierto que se lee de pie o sentado: las tapas hacia fuera, las hojas hacia el oso. */
  lectura(c = '#b3322e') {
    const m = new Modelo();
    for (const k of [-1, 1]) m.en({ ry: -0.3 * k, x: 0 }, () => {
      m.bloque(20, 26, 1.4, c, { x: 10 * k, r: 0.6 }).bloque(18.4, 24, 2.4, '#fff8ea', { x: 9.4 * k, z: -1.6, r: 0.6 });
    });
    m.bloque(3, 26, 2, '#8f2422', { z: 0.4, r: 0.9 });
    m.en({ x: 10, z: 3.4, ry: -0.3, s: 1 }, () => m.torno([[0, 0], [4.6, 0], [4.6, 0.7], [0, 0.7]], ORO, { rx: PI / 2, n: 30 }));
    return malla(m);
  },
  /** La punta queda en el origen; el lápiz sube por Y. */
  lapiz() {
    const m = new Modelo();
    m.torno([[0, 0], [0.5, 1.2], [2.1, 5]], '#f3d3a0', { n: 12 }).torno([[0, -0.1], [0.62, 1.6]], '#3a2c2c', { n: 10 }).cil(2.1, 2.1, 25, ORO, { y: 17.4, n: 6 }).cil(2.2, 2.2, 3, '#c9d2d6', { y: 31, n: 12 }).cil(2, 2.1, 3, '#f08a7c', { y: 34, n: 12 });
    return malla(m);
  },
  moneda(r = 14) {
    const m = new Modelo();
    moneda(m, r, 4);
    be(m, r * 0.94, 1.7, CREMA);
    m.en({ ry: PI }, () => be(m, r * 0.94, 1.7, CREMA));
    return malla(m);
  },
  /** La bandera de la meta en su asta, agarrada por la mitad. */
  /** El baúl de lo anulado (481): duelas, zunchos de hierro y la tapa abierta hacia atrás; se asoman los papeles guardados. */
  baul(abre = 1.28) {
    const m = new Modelo(), W = 74, H = 30, D = 42, HIERRO = '#33484f', T1 = '#a8683a', T2 = '#96592f', FONDO = '#3b231a', g = 3.4;
    for (let i = 0; i < 3; i++) for (const z of [-1, 1]) m.bloque(W, H / 3 - 0.3, g, i % 2 ? T2 : T1, { y: 2 + (i + 0.5) * (H / 3), z: z * (D - g) / 2, r: 0.9 });
    for (let i = 0; i < 3; i++) for (const x of [-1, 1]) m.bloque(g, H / 3 - 0.3, D - g, i % 2 ? T1 : T2, { x: x * (W - g) / 2, y: 2 + (i + 0.5) * (H / 3), r: 0.9 });
    m.bloque(W - 5, 1.6, D - 5, FONDO, { y: 16, r: 0.3 });
    const clavo = (x, y, z) => m.sin(() => m.esfera(1.25, ORO, { x, y, z, n: 10 }));
    for (const x of [-24, 24]) { m.bloque(6.4, H + 1.4, 1.2, HIERRO, { x, y: 2 + H / 2, z: D / 2 + 0.3, r: 0.4 }); for (const y of [7, 17, 27]) clavo(x, y, D / 2 + 1.1); }
    for (const x of [-1, 1]) for (const z of [-1, 1]) m.bloque(8, 5, 8, HIERRO, { x: x * (W / 2 - 3), y: 3, z: z * (D / 2 - 3), r: 1.2 });
    m.bloque(12, 13, 2, ORO2, { y: 25, z: D / 2 + 0.9, r: 1.4 }).cil(1.9, 1.9, 0.8, FONDO, { y: 26, z: D / 2 + 2, rx: PI / 2, n: 16 }).bloque(1.7, 5, 0.8, FONDO, { y: 22.8, z: D / 2 + 1.9, r: 0.3 });
    for (const x of [-1, 1]) m.tubo([[x * (W / 2 + 0.4), 22, -7], [x * (W / 2 + 4), 17, -4], [x * (W / 2 + 4), 17, 4], [x * (W / 2 + 0.4), 22, 7]], 1.3, HIERRO, { n: 8, tramos: 16 });
    // La tapa gira en el canto de atrás.
    m.en({ y: 2 + H, z: -D / 2, rx: -abre }, () => {
      // Un arco rebajado de ocho duelas, con sus dos costados y los zunchos que lo siguen.
      const R = D / 2, K = 0.66, N = 8, en = (q, r = R) => [R + cos(q) * r, sin(q) * r * K];
      const duela = (w, r, i, n, c, grueso, x = 0) => {
        const [z0, y0] = en((i / n) * PI, r), [z1, y1] = en(((i + 1) / n) * PI, r);
        m.bloque(w, Math.hypot(z1 - z0, y1 - y0) + 0.5, grueso, c, { x, y: (y0 + y1) / 2, z: (z0 + z1) / 2, rx: Math.atan2(z1 - z0, y1 - y0), r: Math.min(0.8, grueso * 0.3) });
      };
      for (let i = 0; i < N; i++) duela(W, R - 1.2, i, N, i % 2 ? T2 : T1, 2.6);
      for (const x of [-24, 24]) for (let i = 0; i < 12; i++) duela(6.4, R + 0.6, i, 12, HIERRO, 1.3, x);
      const costado = new T.Shape(Array.from({ length: 25 }, (_, i) => { const [z, y] = en((i / 24) * PI, R - 2); return new T.Vector2(-z, y); }));
      for (const x of [-1, 1]) m.pon(new T.ExtrudeGeometry(costado, { depth: g, bevelEnabled: false }), T2, { x: x * (W / 2 - 2.4) - g / 2, ry: PI / 2 });
    });
    // Los papeles: cada uno a su altura y con su giro.
    for (const [x, y, z, rz, rx, c] of [[-19, 29, -8, 0.16, -0.12, '#fff6e2'], [-5, 32, -3, -0.1, -0.06, '#fbe9c8'], [10, 29, -9, 0.07, -0.14, '#fff6e2'], [21, 27, 2, -0.2, 0.04, '#f7dfb4']]) m.en({ x, y, z, rz, rx }, () => hoja(m, c));
    return malla(m);
  },
  bandera() {
    const m = new Modelo(), g = new T.PlaneGeometry(34, 21, 18, 6), p = g.attributes.position;
    m.cil(1.5, 1.5, 96, MAD, { y: 12, n: 12 }).esfera(3, ORO, { y: 61, n: 16 });
    for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + 17) / 34; p.setXYZ(i, p.getX(i) + 18, p.getY(i) - u * u * 1.6, 3.4 * sin(u * 5.4) * u); }
    g.computeVertexNormals();
    const pico = (x, y) => { const u = (x + 17) / 34, k = u * 34 - 17, alto = Math.min(5.4 - Math.abs(k - 1) * 0.92, 99), b = Math.min(1.4 - Math.abs(k - 7.4) * 0.92, 99); return y > -6 && y < Math.max(alto, b) ? CREMA : NARANJA; };
    const cara = (z, giro) => { const q = g.clone(), fino = new T.PlaneGeometry(34, 21, 170, 110), f = fino.attributes.position; for (let i = 0; i < f.count; i++) { const u = (f.getX(i) + 17) / 34; f.setXYZ(i, f.getX(i) + 18, f.getY(i) - u * u * 1.6, 3.4 * sin(u * 5.4) * u + z); } fino.computeVertexNormals(); if (giro) { const ix = fino.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; fino.computeVertexNormals(); } q.dispose(); m.pon(fino, (x, y) => { const u = (x - 1) / 34; return pico(u * 34 - 17, y + u * u * 1.6); }, { y: 47 }); };
    cara(0.35, false);
    cara(-0.35, true);
    return malla(m);
  },
};
