// (664) El hilo de luz suelto, para lo que se cose fuera de la montaña: la hebra, sus puntadas, el carrete que la guarda, el descosido por el que se ve otro cielo y el botón grande.
import * as T from 'three';
import { mezcla, semilla } from '../util.js';

const { cos, PI, sin } = Math, K = new T.Color();
/** El color `c` con luz propia (luz-propia.js). */
export const deLuz = (c) => { K.set(c); return [K.r + 2, K.g + 2, K.b + 2]; };
export const VERDE = [2.1, 2.92, 2.45], ORO = '#e9b95a', CREMA = '#f4e6c4';
/** Toda la forma `g` del mismo color. */
export const entera = (g, q) => { const c = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < c.length; i += 3) c.set(q, i); return c; };
const curva = (pts) => new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)));
/** La hebra, por donde se le diga. */
export function hebra(v, pts, r = 0.05, tramos = pts.length * 5) { const g = new T.TubeGeometry(curva(pts), tramos, r, 6); v.pon(g, entera(g, VERDE)); }
/** Las puntadas que cruzan una hebra cada `cada` metros. */
export function puntadas(m, pts, cada = 0.7, largo = 0.5, r = 0.06, tono = CREMA) {
  const c = curva(pts), n = Math.max(2, Math.round(c.getLength() / cada));
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, p = c.getPointAt(t), d = c.getTangentAt(t); m.cil(r, r, largo, tono, { x: p.x, y: p.y, z: p.z + r, rz: Math.atan2(d.y, d.x) + 0.35, n: 5 }); }
}
/** Un carrete de hilo de luz, de pie. */
export function carreteDeLuz(m, v, x, y, z, s = 1, ry = 0) {
  m.en({ x, y, z, s, ry }, () => {
    for (const [k, w] of [[0.1, 0.62], [1.36, 0.56]]) m.cil(w, w, 0.2, ['#8a5a34', '#c98a5a'], { y: k, n: 18 }).cil(w * 0.72, w * 0.72, 0.03, ORO, { y: k + 0.11, n: 16 });
    m.cil(0.2, 0.2, 1.3, '#a86a44', { y: 0.7, n: 8 });
    for (let i = 0; i < 7; i++) m.pon(new T.TorusGeometry(0.445, 0.018, 4, 18), '#1c7a50', { y: 0.28 + i * 0.15, rx: PI / 2 });
  });
  const g = new T.CylinderGeometry(0.44, 0.44, 1.06, 18, 1, true); v.en({ x, y, z, s, ry }, () => v.pon(g, entera(g, VERDE), { y: 0.73 }));
}
/** Un botón de costurera acostado: su borde, los cuatro ojos y la cruz de hilo. */
export const botonGrande = (m, x, y, z, r, tonos, o = {}) => m.en({ x, y, z, ...o }, () => {
  m.torno([[0, 0.03], [r * 0.7, 0.03], [r * 0.78, 0.1], [r * 0.93, 0.12], [r, 0.05], [r * 0.96, -0.07], [0, -0.09]], tonos, { n: 24 });
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) m.cil(r * 0.1, r * 0.1, 0.03, '#1f2f2a', { x: a * r * 0.25, y: 0.03, z: b * r * 0.25, n: 8, sinSombra: true });
  for (const s of [-1, 1]) m.tubo([[-r * 0.25, 0.04, -s * r * 0.25], [0, 0.08, 0], [r * 0.25, 0.04, s * r * 0.25]], r * 0.03, '#f7ecd0', { n: 5, tramos: 6, sinSombra: true });
});
/** Un descosido: un hueco al cielo de otro mundo, con sus estrellas, su filo de hilo y sus puntadas. Mira hacia adelante. */
export function descosido(m, v, x, y, z, rx, ry, semi = 3) {
  const a = semilla(semi), n = 26, filo = Array.from({ length: n }, (_, i) => { const t = (i / n) * 2 * PI, k = 1 + (i % 2 ? 0.07 : -0.07) + (a() - 0.5) * 0.1; return [x + cos(t) * rx * k, y + sin(t) * ry * k]; }), pos = [], col = [];
  const punto = (p, k) => { pos.push(mezcla(x, p[0], k), mezcla(y, p[1], k), z); col.push(...deLuz(k < 0.4 ? '#3f6fb8' : k < 0.8 ? '#2b2f78' : '#17193f')); };
  for (let i = 0; i < n; i++) { const A = filo[i], B = filo[(i + 1) % n]; for (const [p, k] of [[A, 0], [A, 0.5], [B, 0.5], [A, 0.5], [A, 1], [B, 1], [A, 0.5], [B, 1], [B, 0.5]]) punto(p, k); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); v.pon(g, new Float32Array(col));
  for (let i = 0; i < 26; i++) { const t = a() * 2 * PI, k = Math.sqrt(a()) * 0.86; v.esfera(0.025 + a() * 0.04, '#ffffff', { x: x + cos(t) * rx * k, y: y + sin(t) * ry * k, z: z + 0.04, n: 5, m: 4 }); }
  const cerca = [...filo, filo[0], filo[1]].map(([p, q]) => [p, q, z + 0.05]); hebra(v, cerca, 0.075, 80); puntadas(m, cerca, 1.05, 0.62, 0.065);
}
