// (860) Una peña de verdad: redonda por el uso y con caras de fractura, en vez de un cuarzo de veinte caras. El color va por vértice: la base, las vetas de cada capa, el musgo
// donde mira al cielo y lo oscuro donde toca el suelo o el agua.
import * as T from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { obra, paso, ruido, semilla, tope } from './util.js';

const formas = new Map(), V = new T.Vector3(), A = new T.Color(), B = new T.Color(), M = new T.Color(), H = new T.Color();
/** Ocho peñas distintas, de radio 1 más o menos. `n`: qué tan fina. */
function forma(i, n) {
  const k = `${i}/${n}`;
  if (formas.has(k)) return formas.get(k);
  const az = semilla(910 + i * 7), g = mergeVertices(new T.IcosahedronGeometry(1, n).deleteAttribute('uv').deleteAttribute('normal')), p = g.attributes.position;
  // Cada tajo es un plano: lo que sobresale se pega a él y queda una cara.
  const tajos = Array.from({ length: 10 }, (_, j) => { const a = az() * 6.283, y = j ? az() * 1.3 - 0.35 : 0.95, r = Math.sqrt(Math.max(0.05, 1 - y * y * 0.6)); return [new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).normalize(), 0.56 + az() * 0.26]; });
  for (let v = 0; v < p.count; v++) {
    V.fromBufferAttribute(p, v);
    V.multiplyScalar(0.93 + 0.2 * ruido(V.x * 1.9 + i * 3.1 + V.y, V.z * 1.9 - V.y * 1.3 + 5));
    for (const [d, c] of tajos) { const mas = V.dot(d) - c; if (mas > 0) V.addScaledVector(d, -mas * 0.97); }
    V.multiplyScalar(1 + 0.05 * (ruido(V.x * 5.3 + i, V.z * 5.3 + V.y * 4.7) - 0.5));
    p.setXYZ(v, V.x * 1.12, V.y * 0.86, V.z);
  }
  g.computeVertexNormals();
  // La luz separa las caras: la normal de cada punto se inclina hacia la de su tajo.
  const q = g.attributes.normal;
  for (let v = 0; v < p.count; v++) {
    V.fromBufferAttribute(q, v);
    let mejor = 0.8, cual = null;
    for (const [d] of tajos) { const c = V.dot(d); if (c > mejor) { mejor = c; cual = d; } }
    if (cual) V.addScaledVector(cual, 2.2).normalize();
    q.setXYZ(v, V.x, V.y, V.z);
  }
  formas.set(k, g);
  return g;
}
/** `s`: su radio; `tonos`: [sombra, luz]; `musgo`: su color, o nada; `capas`: cuánto se le marcan las vetas; `agua`: a qué altura le llega (queda oscura y con lama por debajo). */
export function pena(m, { x, y, z, s, i = 0, ry = 0, rx = 0, sy = 0.86, tonos = ['#6d7470', '#b9b6a5'], musgo = '#5f8a3a', capas = 0.5, agua = -99, fina = s > 0.55 ? 3 : 2 }) {
  const g = forma(i % 8, Math.max(1, obra.detalle < 1 ? fina - 1 : fina)), p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3);
  A.set(tonos[0]); B.set(tonos[1]); if (musgo) M.set(musgo);
  for (let v = 0; v < p.count; v++) {
    const px = p.getX(v), py = p.getY(v), pz = p.getZ(v), ny = n.getY(v), veta = ruido(py * 6.5 + ruido(px * 1.7 + i, pz * 1.7) * 2.2, i * 3.7), gr = ruido(px * 4.1 + i * 5, pz * 4.1 + py * 3.3);
    H.copy(A).lerp(B, tope(0.40 + 0.30 * (py + 0.5) + capas * (veta - 0.5) + 0.42 * (gr - 0.5) + 0.12 * ny));
    H.multiplyScalar(0.58 + 0.42 * paso(-0.62, -0.1, py)); // lo de abajo, en sombra
    if (musgo) { const u = paso(0.42, 0.72, ny + (gr - 0.5) * 0.7) * paso(0.48, 0.68, ruido(px * 1.5 + i * 2.3, pz * 1.5 + 8)); H.lerp(M, u * 0.7); }
    const alto = y + py * s * sy;
    if (alto < agua + 0.3) { const u = 1 - paso(agua + 0.06, agua + 0.3, alto); H.multiplyScalar(1 - 0.48 * u); if (musgo) H.lerp(M, 0.16 * u); }
    H.toArray(c, v * 3);
  }
  return m.pon(g, c, { x, y, z, sx: s, sy: s * sy, sz: s, ry, rx });
}
