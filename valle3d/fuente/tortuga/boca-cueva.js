// (830) La boca de la cueva en la playa de la tortuga: una peña de coral redonda, gastada por el agua, con su hueco hondo por delante. El arroyo le entra por detrás y sale a la poza. Toma el lugar de ../boca-cueva.js.
import * as T from 'three';
import { caras, COLORES } from '../boca-cueva.js';
import { manta, MAR } from './piezas-mar.js';
import { rellanos } from './terreno.js';
import { paso, ruido, semilla } from './util.js';

export { caras, COLORES };
const { cos, hypot, PI, sin } = Math;
const CORAL = ['#d98f76', '#edb592', '#f8dcb8'].map((c) => new T.Color(c)), HONDO = ['#7c4c56', '#1b2536'].map((c) => new T.Color(c));
/** La peña: `s`, su tamaño; con `hueco`, lleva la boca. Es una sola piel: el hueco se le hunde hacia atrás y el labio queda redondo. */
function pena(m, o, [rx, ry, rz], sem, hueco = false) {
  const F = hueco ? 20 : 8, N = hueco ? 48 : 16, c = new T.Color(), [g, col] = manta(F, N, (i, j) => {
    // Los puntos se juntan por delante, donde está la boca.
    const u = 1 - (j / N) * 2, A = PI * (hueco ? 0.62 * u + 0.38 * u ** 3 : u), E = -0.35 + (PI / 2 + 0.35) * (i / F), l = 1 + 0.2 * (ruido(sin(A) * 1.7 + sem, E * 1.9 + cos(A) * 1.7) - 0.5) + 0.05 * sin(A * 7 + sem) * cos(E);
    let x = cos(E) * sin(A) * rx * l, y = sin(E) * ry * l, z = cos(E) * cos(A) * rz * l;
    const capa = (((y * 0.9 + ruido(x + sem, z) * 0.7) % 1) + 1) % 1; c.copy(CORAL[0]).lerp(CORAL[1], paso(0.1, 0.55, capa)).lerp(CORAL[2], paso(0.72, 0.9, capa) * 0.8);
    if (hueco && cos(A) > 0) {
      const w = hypot(x / 1.52, (y - 0.25) / 1.45), d = paso(1.04, 0.74, w), labio = paso(1.5, 1.12, w) * paso(0.94, 1.08, w); x *= 1 + 0.08 * labio; y += 0.12 * labio; z += 0.34 * labio - d * 2.3;
      c.lerp(CORAL[2], labio * 0.5).lerp(HONDO[0], paso(1.05, 0.9, w)).lerp(HONDO[1], paso(0.94, 0.66, w));
    }
    return [x, y, z, `#${c.getHexString()}`];
  });
  // La costura de atrás: las dos orillas de la piel llevan la misma normal.
  const n = g.attributes.normal, a = new T.Vector3(), b = new T.Vector3();
  for (let i = 0; i <= F; i++) { const p = i * (N + 1), q = p + N; a.fromBufferAttribute(n, p).add(b.fromBufferAttribute(n, q)).normalize(); for (const k of [p, q]) n.setXYZ(k, a.x, a.y, a.z); }
  m.en(o, () => m.pon(g, col));
}
function punta(r, h) {
  const p = [], g = new T.BufferGeometry(); caras(r, h, semilla(9), (t) => p.push(...t.flat()));
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
}
export function boca(m) {
  const b = rellanos.poza, en = (x, y, z, o = {}) => ({ x: b.x + x, y: b.y + y, z: b.z + z, ...o });
  pena(m, en(0.05, 0.1, -3.9), [3, 2.5, 1.9], 3, true);
  for (const [x, y, z, R, s] of [[-2.95, 0.1, -2.5, [1.05, 0.95, 1], 5], [3.05, 0.1, -2.7, [1.2, 1.1, 1.05], 8], [-3.3, 0, -1.2, [0.62, 0.5, 0.6], 11], [3.4, 0, -1.3, [0.7, 0.52, 0.62], 14], [1.9, 0.1, -5, [1.3, 1.5, 1.1], 17]]) pena(m, en(x, y, z), R, s);
  // Dos racimos de tubos encima, y los cristales que la delatan.
  for (const [x, y, z, k, c] of [[-1.7, 1.75, -4.1, 1, MAR.coral], [2.2, 1.45, -4.7, 0.8, '#ffc94f']]) for (let i = -1; i <= 1; i++) m.cil(0.17 * k, 0.26 * k, (1.25 - Math.abs(i) * 0.35) * k, c, en(x + i * 0.42 * k, y + 0.35 * k, z + Math.abs(i) * 0.12, { rz: -i * 0.2, n: 9 }));
  for (const [x, z, c, k] of [[-1.72, -1.5, 0, 1], [-2, -1.35, 0, 0.62], [1.8, -1.6, 1, 0.9], [2.1, -1.45, 1, 0.55]]) m.pon(punta(0.13 * k, 0.8 * k), COLORES[c], en(x, 0.35, z, { rz: -x * 0.16, rx: 0.12 }));
}
