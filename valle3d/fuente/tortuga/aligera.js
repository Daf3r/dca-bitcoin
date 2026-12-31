// Aligera una geometría ya hecha: junta los puntos que caen en el mismo cubito de lado `paso` y tienen el mismo color, y quita los triángulos que se aplastan. Conserva las normales, así que de lejos se ve igual de redonda.
// Es para lo que se ve de lejos y se hizo para verse de cerca, como los ositos sentados en las cabinas del teleférico.
import * as T from 'three';

export function aligera(g, paso) {
  const P = g.attributes.position, C = g.attributes.color, N = P.count, de = new Map(), va = new Uint32Array(N), f = (v) => Math.round(v / paso);
  for (let i = 0; i < N; i++) { const k = `${f(P.getX(i))},${f(P.getY(i))},${f(P.getZ(i))},${C ? `${Math.round(C.getX(i) * 6)},${Math.round(C.getY(i) * 6)},${Math.round(C.getZ(i) * 6)}` : ''}`; if (!de.has(k)) de.set(k, i); va[i] = de.get(k); }
  const ix = g.index, n = ix ? ix.count : N, l = [], nuevo = new Map(), pon = (i) => { if (!nuevo.has(i)) nuevo.set(i, nuevo.size); return nuevo.get(i); };
  for (let i = 0; i < n; i += 3) { const [a, b, c] = [0, 1, 2].map((q) => va[ix ? ix.getX(i + q) : i + q]); if (a !== b && b !== c && a !== c) l.push(pon(a), pon(b), pon(c)); }
  const h = new T.BufferGeometry(), viejos = [...nuevo.keys()]; for (const [k, q] of Object.entries(g.attributes)) { const s = q.itemSize, a = new q.array.constructor(viejos.length * s); viejos.forEach((i, j) => { for (let e = 0; e < s; e++) a[j * s + e] = q.array[i * s + e]; }); h.setAttribute(k, new T.BufferAttribute(a, s, q.normalized)); }
  h.setIndex(l); return h;
}
