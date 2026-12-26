// (653) Lo sembrado que cambia de planta de un mundo a otro: los árboles de la playa y las matas grandes de delante. Lo demás crece igual en todos (vegetacion.js) y solo
// puede cambiar de color (tintes.js: `flores`).
import * as T from 'three';
import { hoja } from './pueblo.js';
import { mezcla, Modelo, semilla, tinta } from './util.js';

const { PI, sin, cos, min } = Math;
/** Una palmera: el tronco se cimbra hacia un lado y las hojas caen en arco, con sus hojuelas. `cae`, cuánto se inclina y hacia dónde; `arena(x, z)`, el suelo. */
export function palmera(m, x, z, alto, cae, hacia, az, arena) {
  const y = arena(x, z) - 0.15, dx = cos(hacia) * cae, dz = sin(hacia) * cae, eje = (u) => [x + dx * u * u, y + alto * u, z + dz * u * u], [cx, cy, cz] = eje(1);
  m.tubo(Array.from({ length: 9 }, (_, i) => eje(i / 8)), (t) => 0.3 - 0.13 * t + 0.12 * (1 - t) ** 6, (_x, py) => ((py - y) * 2.6) % 1 < 0.24 ? '#7d6249' : '#a5876a', { n: 9, tramos: 34 });
  m.esfera(0.3, '#7f9a45', { x: cx, y: cy, z: cz, sy: 0.9, n: 10 });
  for (let i = 0; i < 4; i++) { const a = i * 1.7 + hacia; m.esfera(0.2, i % 2 ? '#8a5a2c' : '#9c6b36', { x: cx + cos(a) * 0.3, y: cy - 0.26, z: cz + sin(a) * 0.3, n: 9 }); }
  const N = 11, pos = [], col = [], V = new T.Vector3(), c = new T.Color(), A = tinta('#2f7d4a'), B = tinta('#8cc455');
  for (let h = 0; h < N; h++) {
    const a = (h / N) * 2 * PI + (az() - 0.5) * 0.35, L = 3.3 + az() * 0.7, sube = h % 2 ? 1.0 + az() * 0.5 : 2.1 + az() * 0.6, baja = h % 2 ? 3.4 : 3.5, ca = cos(a), sa = sin(a);
    const rib = (u) => V.set(cx + ca * L * u * (1 - 0.12 * u), cy + 0.12 + sube * u - baja * u * u, cz + sa * L * u * (1 - 0.12 * u));
    const K = 12;
    for (let k = 0; k < K; k++) for (const l of [-1, 1]) {
      const u0 = 0.06 + (k / K) * 0.94, u1 = min(1, u0 + 1.5 / K), um = (u0 + u1) / 2, w = 1.22 * sin(PI * mezcla(0.16, 0.93, um)) ** 0.75;
      const p = rib(u0).toArray(), q = rib(u1).toArray(), r = rib(min(1.06, um + 0.12)).toArray();
      r[0] += -sa * l * w; r[2] += ca * l * w; r[1] -= 0.42 * w;
      pos.push(...(l > 0 ? [...p, ...r, ...q] : [...p, ...q, ...r]));
      for (const v of l > 0 ? [0, 1, 0] : [0, 0, 1]) { c.copy(A).lerp(B, 0.2 + 0.35 * um + 0.4 * v + (az() - 0.5) * 0.12); c.toArray(col, col.length); }
    }
    m.tubo([0, 0.35, 0.7, 1].map((u) => rib(u).toArray()), (t) => 0.055 - 0.04 * t, '#9fb35a', { n: 4, tramos: 8 });
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  // Las caras miran hacia arriba: la luz entra pareja en la copa.
  const no = g.attributes.normal.array;
  for (let i = 0; i < no.length; i += 3) if (no[i + 1] < 0) { no[i] *= -1; no[i + 1] *= -1; no[i + 2] *= -1; }
  m.pon(g, new Float32Array(col));
}
/** Un maguey: la mata grande de la orilla del monte. */
export function maguey() {
  const m = new Modelo(), az = semilla(14);
  for (let i = 0; i < 17; i++) m.pon(hoja(), i % 3 ? (i % 2 ? '#2f8f63' : '#46a873') : '#69bd80', { ry: i * 2.4, rx: 0.12 + (i / 17) * 0.95, sx: 1.05, sy: 1.25 - (i / 17) * 0.25 + az() * 0.15, sz: 0.8 });
  return m.geometria();
}
