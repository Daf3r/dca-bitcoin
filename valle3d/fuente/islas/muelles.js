// Un mismo cabo, fanal y vela en las dos orillas.
import * as T from 'three';
import { casco, gajos } from './casas.js';
import { lamina } from './enseres-ano.js';
import { mezcla, Modelo } from './util.js';

const { cos, max, min, PI, sin } = Math;

const VCORAL = '#e2735a', VCORALO = '#b5503f', VTURQ = '#3fa9a5', VTURQO = '#2a7f80', VSOL = '#f7c65b', VLONA = '#fff1da', VROBLE = '#7a4a32', VTABLA = '#c98a5a', VTABLAO = '#a86a44', VSOGA = '#e9c98b', VLATON = '#ffce5a', VCUB = ['#d8b083', '#cf9f70', '#e2b88a', '#c79a6a'];
/** El farol de barco del sendero, con las medidas del de hierro de hoy: la luz queda donde estaba. */
export function farolDePaseo(m, v, x, y, z) {
  m.cil(0.2, 0.16, 0.22, VTABLAO, { x, y: y + 0.08, z, n: 9 }).cil(0.085, 0.065, 2.05, VROBLE, { x, y: y + 1.05, z, n: 7 }); for (const k of [0.5, 1.78]) m.cil(0.115, 0.115, 0.2, VSOGA, { x, y: y + k, z, n: 8 });
  fanal(m, v, x, y + 2.32, z, 1);
}
/** La linterna sola: su base y su sombrero de coral, los cuatro hierros de latón y el vidrio. `y`, el centro de la luz. */
export function fanal(m, v, x, y, z, s) {
  m.cil(0.2 * s, 0.24 * s, 0.08 * s, VCORAL, { x, y: y - 0.24 * s, z, n: 9 }).cil(0.27 * s, 0.07 * s, 0.23 * s, VCORAL, { x, y: y + 0.33 * s, z, n: 9 }).pon(new T.TorusGeometry(0.085 * s, 0.025 * s, 5, 10), VLATON, { x, y: y + 0.52 * s, z }).pon(new T.TorusGeometry(0.205 * s, 0.02 * s, 4, 12).rotateX(PI / 2), VLATON, { x, y, z });
  for (let i = 0; i < 4; i++) m.cil(0.018 * s, 0.018 * s, 0.44 * s, VLATON, { x: x + cos(i * 1.571 + 0.785) * 0.205 * s, y, z: z + sin(i * 1.571 + 0.785) * 0.205 * s, n: 4 });
  v.cil(0.165 * s, 0.165 * s, 0.42 * s, '#fff3d0', { x, y, z, n: 9 });
}
/** Un palo del puerto en chico: roble abajo y tabla arriba, dos vueltas de cabo y su bola de latón. */
export function paloDeOrilla(m, x, y, z, alto, r = 0.13) { m.cil(r * 1.25, r * 0.62, alto, [VROBLE, VTABLA], { x, y: y + alto / 2, z, n: 9 }).esfera(r * 1.15, VLATON, { x, y: y + alto + r * 0.7, z, n: 10 }); for (const k of [0.16, 0.6]) m.cil(r * 1.3, r * 1.3, r * 2, VSOGA, { x, y: y + alto * k, z, n: 9 }); }
/** Una vela de tres puntas: `a`, el puño de arriba; `b`, el de afuera; `c`, el de adentro. Se infla hacia la cámara y va a franjas. */
export function velaDeCuchillo(m, a, b, c, panza, tonos) {
  const n = tonos.length, P = (p, q) => { const k = panza * sin(PI * q) * p * (1.55 - p) * 1.6; return [0, 1, 2].map((i) => mezcla(a[i], mezcla(b[i], c[i], q), p) + (i === 2 ? k : 0)); };
  for (let i = 0; i < n; i++) lamina(m, 9, 3, (u, w) => P((i + 1 - w) / n, b[0] > c[0] ? 1 - u : u), tonos[i], 0.03);
  for (const [d, e] of [[a, b], [b, c], [a, c]]) m.tubo(Array.from({ length: 7 }, (_, i) => { const t = i / 6; return e === b && d === a ? P(t, 0) : d === b ? P(1, t) : P(t, 1); }), 0.045, VSOGA, { n: 4, tramos: 12, tapas: false });
}
/** Tablas a lo largo de un muro, solo donde no hay vano: `v`, los vanos de `muro`; las juntas van cada `paso` metros. */
export function tablazon(m, w, a, vanos, yy, z, alto = 0.62, hombro = 0) {
  for (let y = alto; y < a - 0.12; y += alto) {
    const W2 = w / 2 - (hombro && y > a - hombro ? hombro * (1 - ((a - y) / hombro) ** 0.7) + 0.1 : 0) - 0.05, huecos = vanos.map(([x, an, al, b = 0]) => { const r = an / 2, t = y - (b + al - r); return y < b || y > b + al ? null : [x, t > 0 ? Math.sqrt(max(0, r * r - t * t)) : r]; }).filter(Boolean).sort((p, q) => p[0] - q[0]);
    let x0 = -W2; for (const [x, r] of [...huecos, [W2 + 9, 9]]) { const x1 = min(W2, x - r); if (x1 - x0 > 0.15) m.caja(x1 - x0, 0.05, 0.05, VTABLAO, { x: (x0 + x1) / 2, y: yy + y, z }); x0 = x + r; }
  }
}
/** El bote con globo que espera al paseo, sujeto al muelle por un cabo. Se mece desde su amarra: el pie del cabo no se mueve. */
export function boteDelPaseo(c, x, y, z) {
  const m = new Modelo(), X = 0.5, Y = 2.9, Z = -2.9;
  m.en({ x: X, y: Y, z: Z, ry: 0.16 }, () => {
    m.en({ rx: PI }, () => casco(m, 1.75, 0.78, 0.92, VTURQ, VTURQO, 1, { filas: 4, cubierta: VCUB[0], timon: false }));
    m.en({ y: 3.25 }, () => gajos(m, [[0.28, -1.62], [0.88, -1.02], [1.4, -0.1], [1.4, 0.66], [0.98, 1.3], [0.38, 1.6], [0, 1.64]], 12, [VCORAL, VLONA, VSOL, VLONA], 0));
    m.pon(new T.TorusGeometry(0.3, 0.065, 5, 12).rotateX(PI / 2), VCORALO, { y: 1.62 });
    for (const [a, b] of [[-1.15, -0.45], [-1.15, 0.45], [1.05, -0.42], [1.05, 0.42]]) m.tubo([[a, 0.05, b], [a * 0.22, 1.64, b * 0.5]], 0.032, VSOGA, { n: 4, tramos: 1, tapas: false });
    m.bloque(0.9, 0.06, 0.5, VCORAL, { x: -0.6, y: 0.04, r: 0.02 });
  });
  m.tubo([[0, 0.05, 0], [0.05, 1.1, -0.8], [X - 0.5, Y - 0.1, Z + 0.6]], 0.035, VSOGA, { n: 5, tramos: 10 });
  c.hal(x + X, y + Y + 3.1, z + Z + 1.5, 2.6); // de noche el globo se alumbra por dentro
  const o = c.extra(new T.Mesh(m.geometria(), c.obra)); o.position.set(x, y, z);
  c.vive((t) => { o.rotation.set(0.016 * sin(t * 0.62 + 0.6), 0, 0.022 * sin(t * 0.5)); });
}
export const cabo = (m, a, b, cae = 0.3, r = 0.075) => m.tubo(Array.from({ length: 7 }, (_, i) => { const t = i / 6; return [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - 4 * cae * t * (1 - t), mezcla(a[2], b[2], t)]; }), r, VSOGA, { n: 6, tramos: 16 });
