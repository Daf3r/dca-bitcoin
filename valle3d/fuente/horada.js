// (876) El hueco del túnel. El suelo es una sola tela que sube por la peña y pasaba por dentro de la boca, a un metro: por eso el fondo era una tapa negra pegada al arco. Aquí se recorta solo
// lo que cae detrás del arco (la fachada tapa el corte): la peña, por fuera, es la misma, y `altura()` también.
import * as T from 'three';

/** Le quita a `g` lo que quede dentro de un túnel que entra desde `x, z` hacia -z, girado `ry`: `w` de ancho a cada lado, hasta la altura `h` y `hondo` metros, y sin tocar lo de más abajo de `piso`. */
export function horada(g, op) {
  if (!op) return g;
  const { x, z, ry, w, h, piso, hondo } = op;
  const c = Math.cos(ry), s = Math.sin(ry), A = Object.entries(g.attributes), P = g.attributes.position, I = g.index ? Array.from(g.index.array) : Array.from({ length: P.count }, (_, i) => i);
  const N = A.map(([, a]) => Array.from(a.array)), queda = [];
  /** De lado, hacia adentro y alto, de un punto (o de uno nuevo). */
  const en = (i) => { const q = N[A.findIndex(([k]) => k === 'position')], dx = q[i * 3] - x, dz = q[i * 3 + 2] - z; return [dx * c - dz * s, -(dx * s + dz * c), q[i * 3 + 1]]; };
  const medio = (a, b, t) => { A.forEach(([, { itemSize: n }], j) => { for (let k = 0; k < n; k++) N[j].push(N[j][a * n + k] + (N[j][b * n + k] - N[j][a * n + k]) * t); }); return N[0].length / A[0][1].itemSize - 1; };
  /** Lo que queda de cada lado de un plano. `d`: a qué distancia está cada punto; positivo, afuera. */
  const parte = (l, d) => {
    const v = l.map(d), fuera = [], dentro = [];
    l.forEach((p, i) => {
      const j = (i + 1) % l.length; (v[i] > 0 ? fuera : dentro).push(p);
      if (v[i] > 0 !== v[j] > 0) { const m = medio(p, l[j], v[i] / (v[i] - v[j])); fuera.push(m); dentro.push(m); }
    });
    return [fuera, dentro];
  };
  const abanico = (l) => { for (let i = 2; i < l.length; i++) queda.push(l[0], l[i - 1], l[i]); };
  const LADOS = [(p) => en(p)[0] - w, (p) => -en(p)[0] - w, (p) => en(p)[2] - h, (p) => piso - en(p)[2], (p) => en(p)[1] - hondo, (p) => -en(p)[1]];
  for (let i = 0; i < I.length; i += 3) {
    let l = [I[i], I[i + 1], I[i + 2]];
    if (LADOS.some((d) => l.every((p) => d(p) > 0))) { queda.push(...l); continue; }
    for (const d of LADOS) { const [f, q] = parte(l, d); if (f.length > 2) abanico(f); l = q; if (l.length < 3) break; }
  }
  A.forEach(([k, a], j) => g.setAttribute(k, new T.BufferAttribute(new a.array.constructor(N[j]), a.itemSize, a.normalized)));
  g.setIndex(queda);
  return g;
}
