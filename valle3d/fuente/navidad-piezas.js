// Las piezas de la Navidad que cada mapa hace a su manera: el árbol de la plaza, el nacimiento y la flor de pascua. Un mapa con las suyas pone su `navidad-piezas.js`; dónde van y cuándo lo dice navidad.js.
import * as T from 'three';
import { mezcla, semilla } from './util.js';

export const COLORES = ['#ff4d3d', '#ffc53a', '#3fc46a', '#48a8ff', '#ff7ac2'], ROJO = '#d93a32', ORO = '#ffc94d', VERDE = '#2c7d50', VERDEO = '#1c5a3c';
/** Una estrella con facetas, clara de un lado y dorada del otro. `cola`: la de Belén. */
export function estrella(m, R, r, fondo, donde, cola = 0) {
  const n = 5, pos = [], col = [], c = new T.Color(), P = Array.from({ length: n * 2 }, (_, i) => { const a = (i / n) * Math.PI + Math.PI / 2, k = i % 2 ? r : R; return [Math.cos(a) * k, Math.sin(a) * k, 0]; });
  const cara = (a, b, z, t) => { pos.push(...(z > 0 ? [...a, ...b, 0, 0, z] : [...b, ...a, 0, 0, z])); for (let i = 0; i < 3; i++) c.set(t).toArray(col, col.length); };
  P.forEach((p, i) => { for (const z of [fondo, -fondo]) cara(p, P[(i + 1) % (n * 2)], z, (i % 2 === 0) === z > 0 ? '#fff0b8' : '#ffb938'); });
  if (cola) for (const [dy, l, t] of [[0.16, 1, '#ffe59a'], [-0.05, 0.8, '#ffd062'], [-0.26, 0.58, '#ffb938']]) cara([r * 0.4, dy * R + 0.1 * R, 0], [r * 0.4, dy * R - 0.1 * R, 0], 0.02, t), pos.splice(-3, 3, cola * l, cola * l * 0.42 + dy, 0.02);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  m.pon(g, new Float32Array(col), donde);
}
/** El árbol: seis faldas con las puntas caídas, esferas, guirnalda, luces en espiral y su estrella. */
export function arbol(m, v, lu, [X, Y, Z], alto) {
  const az = semilla(24), F = 6, R = alto * 0.31, en = (t) => R * (1 - t) ** 0.92 + 0.06;
  m.en({ x: X, y: Y, z: Z }, () => {
    // Su círculo de piedra en la hierba.
    m.cil(3.0, 3.0, 0.7, '#d9c39a', { y: -0.36, n: 40 });
    for (let i = 0; i < 26; i++) m.bloque(0.68, 0.34, 0.42, i % 2 ? '#e8d8b4' : '#cdb78c', { x: Math.sin(i * 0.24166) * 2.95, y: 0, z: Math.cos(i * 0.24166) * 2.95, ry: i * 0.24166, r: 0.07 });
    m.torno([[0, 0], [0.95, 0], [1.12, 0.12], [1.22, 1.0], [1.34, 1.05], [1.34, 1.2], [1.1, 1.2], [0, 1.1]], '#c65a38', { n: 24 });
    m.torno([[1.13, 0.42], [1.2, 0.44], [1.22, 0.68], [1.16, 0.7]], '#fff0d0', { n: 24 });
    m.cil(0.34, 0.26, 1.4, '#7a4a30', { y: 1.3, n: 10 });
    for (let i = 0; i < F; i++) {
      const t0 = i / F, r = en(t0), y = 1.55 + t0 * (alto - 1.6), h = ((alto - 1.6) / F) * 1.75, picos = Math.round(mezcla(15, 7, t0)), n = picos * 4;
      const g = new T.CylinderGeometry(r * 0.12, r, h, n, 4, true).translate(0, h / 2, 0), p = g.attributes.position;
      for (let k = 0; k < p.count; k++) {
        const x = p.getX(k), z = p.getZ(k), a = Math.atan2(x, z), u = Math.max(0, 1 - p.getY(k) / h), o = 0.5 + 0.5 * Math.cos(a * picos + i * 1.3), s = 1 + (o - 0.55) * 0.3 * u ** 1.5;
        p.setXYZ(k, x * s, p.getY(k) - u * u * 0.22 * o * h + Math.sin(u * 3.1) * 0.05 * h, z * s);
      }
      g.computeVertexNormals();
      m.pon(g, (_x, py) => (py / h < 0.3 ? '#3f9663' : py / h < 0.62 ? VERDE : VERDEO), { y }).pon(new T.CircleGeometry(r * 0.9, n).rotateX(Math.PI / 2), '#123f2b', { y: y + h * 0.08 });
      // Las esferas cuelgan de las puntas, y una guirnalda dorada da la vuelta.
      for (let k = 0; k < picos; k += i > 3 ? 1 : 2) {
        const a = (k * 6.283 - i * 1.3) / picos, q = r * 1.1, rr = mezcla(0.27, 0.17, t0), c = [ROJO, ORO, '#3f8fe0', '#fff1dc', '#e0559a'][(k / (i > 3 ? 1 : 2) + i) % 5];
        m.esfera(rr, c, { x: Math.sin(a) * q, y: y - rr * 0.75 - 0.2 * h, z: Math.cos(a) * q, n: 10 }).cil(rr * 0.3, rr * 0.3, rr * 0.35, '#c99a3a', { x: Math.sin(a) * q, y: y + rr * 0.3 - 0.2 * h, z: Math.cos(a) * q, n: 6 });
      }
      if (i < F - 1) m.tubo(Array.from({ length: 25 }, (_, k) => { const a = (k / 24) * 6.283, q = r * 0.71 + 0.1; return [Math.sin(a) * q, y + h * 0.33 - 0.12 * h * Math.abs(Math.sin(a * 3 + i)), Math.cos(a) * q]; }), 0.075, ORO, { n: 5, tramos: 42, cerrado: true });
    }
    // La estrella.
    v.en({ x: X, y: Y, z: Z }, () => estrella(v, 1.0, 0.43, 0.3, { y: alto + 0.7, ry: -0.2 }));
  });
  for (let i = 0; i < 150; i++) {
    const t = (i + 0.5) / 150, a = t ** 0.8 * 44 + az() * 0.2, y = 1.7 + t * (alto - 2.1), q = en(t * 0.97) * (0.93 + az() * 0.14) + 0.05;
    lu.push([X + Math.sin(a) * q, Y + y, Z + Math.cos(a) * q, 0.105, i % 3 ? COLORES[i % 5] : '#ffe2a0', 7]);
  }
}
/** La carita de un osito de barro. */
export function carita(m, R, fy, fz) {
  m.en({ y: fy, z: fz, s: R }, () => {
    m.esfera(1, '#fffaf2', { sx: 1.06, n: 18 });
    for (const l of [-1, 1]) m.esfera(0.36, '#fffaf2', { x: 0.72 * l, y: 0.74, z: -0.05, sz: 0.6, n: 10 }).esfera(0.22, '#f3b9a4', { x: 0.72 * l, y: 0.72, z: 0.13, sz: 0.5, n: 8 }).esfera(0.13, '#24110f', { x: 0.37 * l, y: 0.1, z: 0.92, sy: 1.25, sz: 0.5, n: 8 }).esfera(0.17, '#f6b8a6', { x: 0.66 * l, y: -0.24, z: 0.72, sz: 0.4, n: 8 });
    m.esfera(0.46, '#f7e6d2', { y: -0.27, z: 0.72, sy: 0.72, n: 12 }).esfera(0.17, '#3a211c', { y: -0.08, z: 1.14, sy: 0.72, sz: 0.6, n: 8 });
  });
}
/** Una figura del nacimiento, de pie. Sin `cofia`, el manto le queda de capa. */
export function figura(m, fx, fz, manto, tun, al, vuelve, { cofia = true, y = 0.16 } = {}) {
  m.en({ x: fx, z: fz, y, ry: vuelve, s: al }, () => {
    m.torno([[0, 0], [0.46, 0], [0.48, 0.12], [0.36, 0.62], [0.27, 0.86], [0, 0.9]], tun, { n: 18 });
    m.torno(cofia ? [[0.44, 0.06], [0.52, 0.08], [0.44, 0.62], [0.34, 0.92], [0.44, 1.12], [0.47, 1.36], [0.36, 1.6], [0, 1.72]] : [[0.5, 0.04], [0.57, 0.06], [0.46, 0.62], [0.34, 0.9], [0.2, 0.98]], manto, { n: 20, z: -0.13 });
    carita(m, 0.36, 1.2, 0.08);
    for (const l of [-1, 1]) m.tubo([[0.36 * l, 0.74, 0], [0.3 * l, 0.6, 0.3], [0.1 * l, 0.64, 0.42]], 0.105, manto, { n: 8, tramos: 6 }).esfera(0.11, '#fffaf2', { x: 0.08 * l, y: 0.65, z: 0.44, n: 8 });
  });
}
/** El nacimiento: un portal de palma con María, José, el Niño, el buey y la estrella. */
export function nacimiento(m, v, ve, x, y, z, ry, s) {
  m.en({ x, y, z, ry, s }, () => v.en({ x, y, z, ry, s }, () => {
    m.bloque(5.0, 0.16, 2.9, '#caa36a', { y: 0.08, r: 0.06 });
    for (const [px, pz] of [[-2.1, -1.1], [2.1, -1.1], [-2.1, 1.0], [2.1, 1.0]]) m.cil(0.11, 0.09, 2.9, '#7a4b2c', { x: px, y: 1.55, z: pz, n: 8 });
    m.caja(4.2, 2.7, 0.08, '#c98f55', { y: 1.45, z: -1.15 });
    // Un farolito colgado alumbra la escena.
    m.cil(0.012, 0.012, 0.75, '#4a3026', { y: 3.35, z: 0.35, n: 4 }).cil(0.17, 0.05, 0.12, '#33404c', { y: 3.0, z: 0.35, n: 8 });
    v.cil(0.12, 0.12, 0.24, '#fff3d0', { y: 2.82, z: 0.35, n: 8 });
    for (let i = 0; i < 9; i++) m.caja(0.04, 2.2, 0.03, '#6f4526', { x: -1.9 + i * 0.475, y: 1.2, z: -1.09 });
    // El techo de palma.
    const az = semilla(61);
    for (const k of [1, -1]) {
      m.caja(5.1, 0.08, 1.8, '#a97c36', { y: 3.5, z: k * 0.78, rx: k * 0.62 });
      for (let f = 0; f < 5; f++) for (let i = 0; i < 27; i++) m.torno([[0, 0.05], [0.13, -0.1], [0.1, -0.5], [0, -0.78 - az() * 0.22]], ['#e8c873', '#d9b25a', '#c99e49', '#efd58a'][Math.floor(az() * 4)], { x: -2.55 + i * 0.196 + (f % 2) * 0.09, y: 4.02 - f * 0.23, z: k * (0.06 + f * 0.33), rx: -k * (0.94 + az() * 0.12), rz: (az() - 0.5) * 0.22, sz: 0.3, n: 5 });
    }
    m.tubo([[-2.6, 4.0, 0], [2.6, 4.0, 0]], 0.13, '#b3853a', { n: 7, tramos: 2 });
    // Todos son ositos: María, José y el Niño.
    figura(m, -1.02, 0.02, '#3f7fd0', '#fff3e0', 1.12, 0.45);
    figura(m, 1.02, 0, '#8a5a34', '#c98d4b', 1.22, -0.45);
    m.tubo([[1.62, 0.16, 0.45], [1.62, 1.75, 0.42], [1.5, 1.98, 0.42], [1.38, 1.82, 0.42]], 0.045, '#6b4022', { n: 6, tramos: 10 });
    // El Niño en su pesebre.
    m.en({ y: 0.16, z: 0.62 }, () => {
      for (const k of [-1, 1]) m.bloque(0.09, 0.8, 0.09, '#7a4b2c', { x: 0.36 * k, y: 0.26, rz: 0.55 }).bloque(0.09, 0.8, 0.09, '#7a4b2c', { x: 0.36 * k, y: 0.26, rz: -0.55 });
      m.pon(new T.SphereGeometry(1, 16, 8), '#f0cf6a', { y: 0.52, sx: 0.66, sy: 0.17, sz: 0.38 }).pon(new T.SphereGeometry(1, 14, 10), '#ffffff', { y: 0.67, x: 0.16, sx: 0.42, sy: 0.17, sz: 0.22 });
      m.en({ x: -0.27, y: 0.76, rx: -0.35 }, () => carita(m, 0.2, 0, 0));
    });
    // El buey, echado.
    m.en({ x: -1.62, y: 0.16, z: -0.5, ry: 0.7 }, () => {
      m.pon(new T.SphereGeometry(1, 16, 10), '#a86b42', { y: 0.36, sx: 0.42, sy: 0.38, sz: 0.62 }).esfera(0.27, '#a86b42', { y: 0.78, z: 0.6, n: 12 }).pon(new T.SphereGeometry(1, 12, 8), '#e9c3a0', { y: 0.68, z: 0.82, sx: 0.17, sy: 0.13, sz: 0.12 });
      for (const l of [-1, 1]) m.torno([[0, 0.24], [0.05, 0.1], [0.06, 0]], '#fff0d8', { x: 0.17 * l, y: 1.0, z: 0.58, rz: -0.5 * l, n: 6 }).esfera(0.03, '#2c1712', { x: 0.11 * l, y: 0.83, z: 0.82, n: 6 });
    });
    ve.en({ x, y, z, ry, s }, () => estrella(ve, 0.52, 0.22, 0.16, { y: 4.55, z: 0.15 }, 1.75));
  }));
}
let hojita;
/** (874) Una hoja de pascua: en punta, doblada por la vena y con la punta caída. Mide 1 de largo y 2 de ancho, con sus dos caras. */
const HOJA = () => {
  if (hojita) return hojita;
  const L = [[0, 0.16, 0], [0.24, 0.8, 0.07], [0.52, 1, 0.08], [0.78, 0.5, 0.02], [1, 0, -0.1]], q = [], i = [];
  for (const cara of [0, 1]) for (const [z, w, y] of L) q.push(-w, y + w * 0.13 - cara * 0.03, z, 0, y - cara * 0.03, z, w, y + w * 0.13 - cara * 0.03, z);
  for (let k = 0; k < 4; k++) for (const [d, da] of [[0, 1], [15, 0]]) for (const l of [0, 1]) {
    const a = d + k * 3 + l, b = a + 1, c = a + 3, e = b + 3, t = k < 3 ? [[a, c, b], [b, c, e]] : [[a, c, b]]; // en la punta las dos esquinas son la misma
    for (const [u, v, w] of t) i.push(...(da ? [u, v, w] : [u, w, v]));
  }
  hojita = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(q, 3)); hojita.setIndex(i); hojita.computeVertexNormals();
  return hojita;
};
/** Una flor de pascua en su maceta. */
export function pascua(m, x, y, z, s, semi) {
  const az = semilla(semi);
  m.en({ x, y, z, s }, () => {
    m.torno([[0, 0], [0.34, 0], [0.46, 0.5], [0.52, 0.52], [0.52, 0.62], [0.4, 0.6], [0, 0.55]], '#c9683f', { n: 18 });
    const hoja = (a, alza, l, w, c, y0) => m.en({ y: y0, ry: a, rx: 0 }, () => m.pon(HOJA(), c, { rx: -alza, sx: w, sy: l * 0.5, sz: l * 1.06 }));
    for (let i = 0; i < 9; i++) hoja(i * 0.698 + az() * 0.3, 0.12 + az() * 0.2, 0.82, 0.22, i % 2 ? '#2c7d50' : '#246b44', 0.66);
    for (const [fx, fz, fy, k] of [[0, 0, 0.98, 1], [0.36, 0.16, 0.84, 0.78], [-0.34, 0.2, 0.86, 0.8], [0.04, -0.36, 0.86, 0.75]]) m.en({ x: fx, z: fz, y: fy - 0.66, s: k }, () => {
      for (let i = 0; i < 7; i++) hoja(i * 0.8976 + az() * 0.2, 0.34, 0.56, 0.16, i % 2 ? '#e2352f' : '#c92330', 0.66);
      for (let i = 0; i < 5; i++) hoja(i * 1.2566 + 0.4, 0.75, 0.34, 0.11, '#f0514a', 0.7);
      for (let i = 0; i < 5; i++) m.esfera(0.055, '#ffd45c', { x: Math.cos(i * 1.257) * 0.07, z: Math.sin(i * 1.257) * 0.07, y: 0.79, n: 6 });
    });
  });
}
