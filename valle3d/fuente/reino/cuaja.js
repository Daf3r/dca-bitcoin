// (651) De una función de distancia a una malla. Esculpir la peña cuesta segundos: lo hace cuece.mjs una vez, y la app solo lee el resultado (`reino.bin`).
import * as T from 'three';
import { mallas } from './cocido.js';
import { camino, largos } from './terreno.js';
import { mezcla, tope } from './util.js';
/**
 * La malla ya esculpida número `k` (0, la peña; 1, quienes viven solo aquí; 2, los demás). El archivo empieza con cuántas son y dónde va cada una; cada una, con sus puntos,
 * sus triángulos, si trae color (uno más los que llevan contorno) y en cuántos pasos se parte un metro. Puntos y triángulos, por lo que cambian del anterior; normales y color,
 * en un octeto por cifra. Lo escribe cuece.mjs.
 */
export function cocida(k) {
  const l = mallas(), [de, largo] = new Uint32Array(l, 4 + k * 8, 2), b = new Uint8Array(l, de, largo), [n, m, color, fino] = new Uint32Array(l, de, 4), P = [], N = [], C = [], I = []; let i = 16, a = 0;
  const lee = () => { let v = 0, s = 0, q; do { q = b[i++]; v += (q & 127) * 2 ** s; s += 7; } while (q & 128); return v % 2 ? -(v + 1) / 2 : v / 2; };
  for (let e = 0; e < 3; e++) { a = 0; for (let j = 0; j < n; j++) P[j * 3 + e] = (a += lee()) / fino; }
  for (let j = 0; j < n * 3; j++) N.push(((b[i++] << 24) >> 24) / 127);
  if (color) for (let j = 0; j < n * 3; j++) C.push((b[i++] / 255) ** 2);
  a = 0; for (let j = 0; j < m; j++) I.push((a += lee()));
  return { P, N, C, I, borde: color - 1 };
}
/** Cuaja una función de distancia en una malla: cubos de `h` metros, y solo cerca de la superficie. `flojo`: cuánto puede mentir la distancia. */
export function cuaja(f, [x0, y0, z0, x1, y1, z1], h, flojo = 1.7) {
  const nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, nz = Math.ceil((z1 - z0) / h) + 1, V = new Float32Array(nx * ny * nz).fill(9), B = 6, D = Math.sqrt(3) * (B / 2 + 1) * h * flojo, id = (i, j, k) => (k * ny + j) * nx + i;
  for (let c = 0; c < nz; c += B) for (let b = 0; b < ny; b += B) for (let a = 0; a < nx; a += B) {
    const m = f(x0 + (a + B / 2) * h, y0 + (b + B / 2) * h, z0 + (c + B / 2) * h), lejos = Math.abs(m) > D;
    for (let k = c; k < Math.min(nz, c + B); k++) for (let j = b; j < Math.min(ny, b + B); j++) for (let i = a; i < Math.min(nx, a + B); i++) V[id(i, j, k)] = lejos ? Math.sign(m) * 9 : f(x0 + i * h, y0 + j * h, z0 + k * h);
  }
  const P = [], I = [], en = new Int32Array(nx * ny * nz).fill(-1), E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = [0, 1, 2, 3, 4, 5, 6, 7].map((q) => V[id(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]); let n = 0, m = 0; for (const q of v) if (q < 0) m++; if (!m || m === 8) continue;
    const s = [0, 0, 0]; for (const [a, b] of E) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]); for (let e = 0; e < 3; e++) s[e] += ((a >> e) & 1) + t * (((b >> e) & 1) - ((a >> e) & 1)); n++; }
    en[id(i, j, k)] = P.length / 3; P.push(x0 + (i + s[0] / n) * h, y0 + (j + s[1] / n) * h, z0 + (k + s[2] / n) * h);
  }
  const cara = (a, b, c, d, al) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (al) I.push(a, b, c, a, c, d); else I.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = V[id(i, j, k)] < 0;
    if (o !== V[id(i + 1, j, k)] < 0) cara(en[id(i, j - 1, k - 1)], en[id(i, j, k - 1)], en[id(i, j, k)], en[id(i, j - 1, k)], o);
    if (o !== V[id(i, j + 1, k)] < 0) cara(en[id(i - 1, j, k - 1)], en[id(i - 1, j, k)], en[id(i, j, k)], en[id(i, j, k - 1)], o);
    if (o !== V[id(i, j, k + 1)] < 0) cara(en[id(i - 1, j - 1, k)], en[id(i, j - 1, k)], en[id(i, j, k)], en[id(i - 1, j, k)], o);
  }
  // Cada punto se acerca a la superficie, y su normal sale de ella.
  const N = [], e = h * 0.35, g = (x, y, z) => { const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l, l / (2 * e)]; };
  for (let i = 0; i < P.length; i += 3) { let q; for (let v = 0; v < 2; v++) { q = g(P[i], P[i + 1], P[i + 2]); const d = Math.max(-0.4 * h, Math.min(0.4 * h, f(P[i], P[i + 1], P[i + 2]) / Math.max(0.6, q[3]))); for (let u = 0; u < 3; u++) P[i + u] -= q[u] * d; } N.push(q[0], q[1], q[2]); }
  return { P, N, I };
}
/** El cuerpo con el camino cavado: por arriba se le quita la peña que estorba; por abajo, su repisa. `medio`: medio ancho del camino. */
export function conRepisa(f, { medio = 1.75, alto = 5, grueso = 2.1, quieta = null } = {}) {
  const lado = 4, R = new Map(), clave = (a, b) => a * 4096 + b;
  camino.forEach((c, i) => { if (c.que !== 'rama') return; const n = camino[Math.min(camino.length - 1, i + 1)].p; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const k = clave(Math.floor(c.p.x / lado) + a, Math.floor(c.p.z / lado) + b); if (!R.has(k)) R.set(k, []); R.get(k).push([c.p, n]); } });
  const suma = (a, b, k) => { const h = tope(0.5 + (0.5 * (b - a)) / k); return mezcla(b, a, h) - k * h * (1 - h); };
  return (x, y, z) => {
    let d = f(x, y, z); if (d > 8) return d;
    const l = R.get(clave(Math.floor(x / lado), Math.floor(z / lado))); let hueco = 99, repisa = 99;
    if (l) for (const [a, b] of l) {
      if (y < a.y - 6 || y > a.y + alto + 3) continue;
      const ex = b.x - a.x, ez = b.z - a.z, t = tope(((x - a.x) * ex + (z - a.z) * ez) / (ex * ex + ez * ez || 1)), h = Math.hypot(x - a.x - ex * t, z - a.z - ez * t), v = y - (a.y + (b.y - a.y) * t) + 0.12;
      hueco = Math.min(hueco, Math.max(h - medio - 0.35, -v, v - alto)); repisa = Math.min(repisa, Math.max(h - medio + Math.max(0, -v) * 0.62, v, -v - grueso));
    }
    for (const [o, r, a = 6, base = true] of quieta ?? []) { const h = Math.hypot((x - o.x) / 1.25, z - o.z), v = y - o.y; hueco = Math.min(hueco, Math.max(h - r, -v, v - a)); if (base) repisa = Math.min(repisa, Math.max(h - r + Math.max(0, -v) * 0.75, v, -v - r * 1.1)); }
    if (hueco < 8) d = -suma(-d, hueco, 0.5);
    return repisa < 8 ? suma(d, repisa, 0.7) : d;
  };
}
/** Una malla con sus datos por punto. `dato(x, y, z, i)` da cuatro números; `echa`, piezas de `Modelo` que van en la misma malla: [geometría, dato]. */
export function mallaCon({ P, N, I }, dato, material, echa = []) {
  const D = [], C = new Array(P.length).fill(1); for (let i = 0; i < P.length; i += 3) D.push(...dato(P[i], P[i + 1], P[i + 2], N[i], N[i + 1], N[i + 2]));
  for (const [g, d] of echa) { const b = P.length / 3, A = g.attributes; for (let i = 0; i < A.position.count; i++) { const x = A.position.getX(i), y = A.position.getY(i), z = A.position.getZ(i); P.push(x, y, z); N.push(A.normal.getX(i), A.normal.getY(i), A.normal.getZ(i)); C.push(A.color.getX(i), A.color.getY(i), A.color.getZ(i)); D.push(...(typeof d === 'function' ? d(x, y, z, A.hueso?.getX(i) ?? 0) : d)); } for (const i of g.index.array) I.push(b + i); }
  const g = new T.BufferGeometry(); for (const [k, q, n] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['dato', D, 4]]) g.setAttribute(k, new T.Float32BufferAttribute(q, n)); g.setIndex(I);
  const o = new T.Mesh(g, material); o.castShadow = o.receiveShadow = true; return o;
}
/** Cuántos metros de camino lleva «Tú» cuando va por esa altura: con eso se prende cada cosa de la montaña. */
export const alturasDe = (() => { let t = null; return (y) => { t ??= camino.map((c, i) => [c.p.y, largos[i]]).reduce((l, q) => (l.length && q[0] <= l.at(-1)[0] ? l : [...l, q]), []); let i = 0; while (i < t.length - 1 && t[i + 1][0] < y) i++; const a = t[i], b = t[Math.min(t.length - 1, i + 1)]; return mezcla(a[1], b[1], tope((y - a[0]) / (b[0] - a[0] || 1))); }; })();
