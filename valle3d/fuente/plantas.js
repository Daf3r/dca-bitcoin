// (517) Las plantas de la orilla. Cada una se pone en un modelo, así que un lugar entero sigue siendo una sola malla de hojas. La forma se hace una vez
// y luego solo se copia: en cada lugar crecen más de cien.
import * as T from 'three';
import { roca } from './camino.js';
import { follaje, hoja } from './pueblo.js';
import { Modelo } from './util.js';
import { pino, redondo } from './vegetacion.js';

const { cos, min, PI, sin } = Math;
const C = new T.Color(), hechas = new Map();
const una = (k, haz) => { let g = hechas.get(k); if (!g) hechas.set(k, (g = haz())); return g; };
const forma = (haz) => { const m = new Modelo(); haz(m); return m.geometria(); };
/** Una forma que ya trae sus colores, teñida. */
function pega(m, g, tinte, o) {
  const de = g.attributes.color.array, a = new Float32Array(de);
  if (tinte) {
    C.set(tinte);
    for (let i = 0; i < a.length; i += 3) { a[i] *= C.r; a[i + 1] *= C.g; a[i + 2] *= C.b; }
  }
  m.pon(g, a, o);
}
const PINO = ['#ffffff', '#d4e6d0', '#e8f2c8', '#bcd8c6'], VERDES = ['#7fbf5c', '#a3cf62', '#62ab5a', '#c6d468'];
const toca = (l, az) => l[(az() * l.length) | 0];

/** `(modelo, x, y, z, tamaño, azar, extra)`: `extra` son los tonos de esa región. */
export const P = {
  pino(m, x, y, z, s, az, t = PINO) { pega(m, una('pino', () => pino(11)), toca(t, az), { x, y: y - 0.06, z, sx: s, sy: s * (0.95 + az() * 0.35), sz: s, ry: az() * 6.3 }); },
  arbol(m, x, y, z, s, az, t = VERDES) { const k = (az() * 3) | 0; pega(m, una(`arbol${k}`, () => redondo(k + 5)), toca(t, az), { x, y: y - 0.06, z, s, ry: az() * 6.3 }); },
  mata(m, x, y, z, s, az, t = VERDES) {
    const claro = toca(t, az), oscuro = `#${C.set(claro).multiplyScalar(0.36).getHexString()}`;
    pega(m, una(`mata${claro}`, () => forma((q) => { for (const [a, b, d, r] of [[0, 0.24, 0, 0.5], [0.42, 0.18, 0.1, 0.36], [-0.4, 0.17, 0.08, 0.38], [0.05, 0.2, 0.36, 0.34]]) follaje(q, a, b, d, r, [oscuro, claro], (r * 10) | 0, true); })), '', { x, y, z, s, ry: az() * 6.3 });
  },
  hierba(m, x, y, z, s, az, t = ['#7fae52', '#d9ec92']) {
    const g = una(`hierba${t}`, () => forma((q) => { for (let i = 0; i < 6; i++) { const a = i * 1.05, r = 0.05 + (i % 3) * 0.05, h = 0.42 + (i % 3) * 0.12; q.pon(new T.ConeGeometry(0.036, h, 3, 1).translate(0, 0.2, 0), t, { x: cos(a) * r, z: sin(a) * r, rx: sin(a) * 0.34, rz: -cos(a) * 0.34 }); } }));
    pega(m, g, '', { x, y, z, s, ry: az() * 6.3 });
  },
  flor(m, x, y, z, s, az, tono = '#ff7f6a') {
    const g = una(`flor${tono}`, () => forma((q) => {
      q.cil(0.018, 0.014, 0.34, '#5c9a4a', { y: 0.16, n: 4 });
      for (let i = 0; i < 5; i++) q.esfera(0.062, tono, { x: cos(i * 1.257) * 0.07, y: 0.34, z: sin(i * 1.257) * 0.07, sy: 0.6, n: 5, m: 4 });
      q.esfera(0.05, tono === '#ffd05e' ? '#b5672f' : '#ffce5a', { y: 0.37, n: 5, m: 4 });
    }));
    pega(m, g, '', { x, y, z, s, ry: az() * 6.3 });
  },
  piedra(m, x, y, z, s, az, t = ['#b2afa2', '#9b9ba0', '#c6c2b1']) { m.pon(roca((az() * 6) | 0), toca(t, az), { x, y: y + s * 0.1, z, s, ry: az() * 6 }); },
  junco(m, x, y, z, s, az) {
    for (let i = 0; i < 6; i++) {
      const a = (az() - 0.5) * 0.8 * s, b = (az() - 0.5) * 0.6 * s, h = (1.2 + az() * 0.8) * s, k = (az() - 0.5) * 0.3 * s;
      m.tubo([[x + a, y, z + b], [x + a + k * 0.4, y + h * 0.6, z + b], [x + a + k, y + h, z + b]], 0.03 * s, '#7fae58', { n: 4, tramos: 3, tapas: false });
      if (i % 2) m.cil(0.07, 0.07, 0.34, '#8a5230', { x: x + a + k, y: y + h, z: z + b, n: 6, s });
      m.pon(hoja(), i % 2 ? '#6fa84f' : '#8dbb5c', { x: x + a, y, z: z + b, ry: az() * 6, rx: 0.12, sx: 0.32 * s, sy: 0.95 * s, sz: 0.4 * s });
    }
  },
  helecho(m, x, y, z, s, az, t = ['#2f7a4a', '#6fb35c']) { for (let i = 0; i < 9; i++) m.pon(hoja(), t, { x, y: y - 0.02, z, ry: (i * 2 * PI) / 9 + az() * 0.3, rx: 0.62 + az() * 0.4, sx: 0.8 * s, sy: (0.85 + az() * 0.3) * s, sz: s }); },
  maguey(m, x, y, z, s) { for (let i = 0; i < 15; i++) m.pon(hoja(), i % 3 ? ['#2f8f7a', '#7fc7ac'] : ['#3f9f86', '#b4e0c4'], { x, y, z, ry: i * 2.4, rx: 0.12 + (i / 15) * 0.95, sx: s, sy: (1.15 - (i / 15) * 0.25) * s, sz: 0.8 * s }); },
  /** El guineo: hojas grandes que se doblan y un racimo. */
  guineo(m, x, y, z, s, az) {
    const h = 1.7 * s;
    m.tubo([[x, y - 0.1, z], [x + 0.05, y + h * 0.5, z], [x, y + h, z]], (t) => (0.19 - 0.06 * t) * s, ['#7a9a4c', '#a9c06a'], { n: 8, tramos: 5 });
    for (let i = 0; i < 8; i++) m.pon(hoja(), i % 2 ? ['#3a8f4a', '#8fcf5c'] : ['#2f7f45', '#b4dc6a'], { x, y: y + h - 0.1 * s, z, ry: i * 0.785 + az() * 0.3, rx: 0.28 + (i % 3) * 0.34, sx: 1.5 * s, sy: (1.35 + az() * 0.25) * s, sz: 1.5 * s });
    m.tubo([[x, y + h, z], [x + 0.28 * s, y + h + 0.02, z + 0.28 * s], [x + 0.34 * s, y + h - 0.5 * s, z + 0.34 * s]], 0.035 * s, '#7a9a4c', { n: 5 });
    for (let i = 0; i < 12; i++) m.cil(0.045, 0.035, 0.22, '#f2c93e', { x: x + (0.34 + cos(i * 2.1) * 0.12) * s, y: y + h - (0.15 + (i / 12) * 0.34) * s, z: z + (0.34 + sin(i * 2.1) * 0.12) * s, rz: cos(i * 2.1) * 0.5, rx: sin(i * 2.1) * 0.5, s, n: 5 });
  },
  /** La palma de la orilla caliente. */
  palma(m, x, y, z, s, az) {
    const h = (3.2 + az() * 0.8) * s, d = (az() - 0.5) * 1.6 * s, N = 16;
    m.tubo([[x, y - 0.2, z], [x + d * 0.3, y + h * 0.5, z], [x + d, y + h, z]], (t) => (0.2 - 0.08 * t) * s, ['#8f7254', '#b8966c'], { n: 8, tramos: 10 });
    for (let i = 0; i < 12; i++) {
      const a = i * 0.5236 + az() * 0.2, cae = 0.5 + (i % 3) * 0.34, l = (2.05 - (i % 3) * 0.12) * s, pos = [], ix = [], dir = [cos(a), sin(a)], lat = [-dir[1], dir[0]];
      for (let k = 0; k <= N; k++) {
        const t = k / N, r = l * t * (1 - 0.16 * cae * t), alto = y + h + (0.62 * t - cae * 1.75 * t * t) * s, w = 0.36 * s * sin(PI * min(0.985, 0.1 + 0.88 * t)) * (k % 2 ? 1 : 0.6), c = [x + d + dir[0] * r, alto, z + dir[1] * r];
        pos.push(c[0] - lat[0] * w, c[1] - w * 0.55, c[2] - lat[1] * w, ...c, c[0] + lat[0] * w, c[1] - w * 0.55, c[2] + lat[1] * w);
        if (k < N) { const q = k * 3; ix.push(q, q + 1, q + 3, q + 1, q + 4, q + 3, q + 1, q + 2, q + 4, q + 2, q + 5, q + 4); }
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setIndex(ix);
      g.computeVertexNormals();
      const n = g.attributes.normal;
      for (let k = 0; k < n.count; k++) if (n.getY(k) < 0) n.setXYZ(k, -n.getX(k), -n.getY(k), -n.getZ(k));
      m.pon(g, (_x, _y, _z, k) => (k % 3 === 1 ? '#b9cf6a' : ['#2f8f4e', '#46a85a', '#3a9a52'][i % 3]));
    }
    for (let i = 0; i < 4; i++) m.esfera(0.13, '#8a5a34', { x: x + d + cos(i * 1.6) * 0.18 * s, y: y + h - 0.12 * s, z: z + sin(i * 1.6) * 0.18 * s, s, n: 8 });
  },
};
/** El radio que ocupa cada planta: lo de menos de 0.2 (hierba, flores, juncos) puede ir junto. */
export const GRUESO = { pino: 0.85, arbol: 1, mata: 0.5, helecho: 0.5, piedra: 0.35, guineo: 0.8, palma: 0.7, maguey: 0.55 };
