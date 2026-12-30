// (878) Las flores de las macetas y las jardineras: cinco pétalos en vez de una bolita lisa, y el geranio, un ramillete de ellas sobre su tallo.
import * as T from 'three';

const { cos, sin, sqrt } = Math, V = (x, y, z) => new T.Vector3(x, y, z);
/** Flores de radio `r`, una por cada [centro, hacia dónde mira]: el corazón queda hundido y las puntas, afuera. */
function cinco(lista, r) {
  const p = [], n = [];
  for (const [c, d] of lista) {
    const u = V(d.y, -d.x, 0.3).cross(d).normalize(), v = V(0, 0, 0).crossVectors(d, u);
    const punta = (a, k, alza) => c.clone().addScaledVector(u, cos(a) * r * k).addScaledVector(v, sin(a) * r * k).addScaledVector(d, r * alza);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.2566, medio = c.clone(), l = punta(a - 0.6, 0.86, 0.3), q = punta(a, 1.06, 0.2), k = punta(a + 0.6, 0.86, 0.3);
      for (const w of [medio, l, q, medio, q, k]) { p.push(w.x, w.y, w.z); const N = w.clone().sub(c).multiplyScalar(0.5 / r).add(d).normalize(); n.push(N.x, N.y, N.z); }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)).setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  return g;
}
let sola, junta;
/** Una flor de un metro de radio que mira hacia arriba. Con dos colores: [corazón, pétalo]. */
export const florecita = () => (sola ??= cinco([[V(0, 0, 0), V(0, 1, 0)]], 1));
/** La cabeza del geranio, de un metro de radio: catorce flores en algo más de media bola, tan juntas que no se ve a través. */
const umbela = () => (junta ??= cinco(Array.from({ length: 14 }, (_, i) => { const y = 1 - i * 0.112, k = sqrt(1 - y * y), d = V(cos(i * 2.4) * k, y, sin(i * 2.4) * k); return [d.clone().multiplyScalar(0.7), d]; }), 0.53));
const ROJOS = ['#8a1624', '#de3f3a', '#ff7d68'];
/** Un geranio desde la tierra de su maceta (`y0`) hasta la cabeza, de radio `r`. Cada flor tiene el corazón oscuro y es de otro rojo que la de al lado: así se cuentan. */
export function geranio(m, x, y0, z, [px, py, pz], r) {
  m.tubo([[x, y0, z], [x + (px - x) * 0.45, y0 + (py - y0) * 0.6, z + (pz - z) * 0.45], [px, py, pz]], r * 0.13, '#4f9a4a', { n: 4, tramos: 3 });
  m.pon(umbela(), (_x, _y, _z, i) => ROJOS[i % 3 ? 1 + (Math.floor(i / 30) % 2) : 0], { x: px, y: py, z: pz, s: r, rx: (pz - z) * 0.9, rz: (x - px) * 0.9, ry: px * 9, de: 'hoja' });
}
