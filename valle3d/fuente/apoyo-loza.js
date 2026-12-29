// (772) La loza descansa en la parte alta del guante. El centro de la articulación queda por dentro
// y la altura de los dedos cambia con la talla, la orientación de la mano y la forma del plato.
import * as T from 'three';
import { Modelo } from './util.js';

const puntos = new WeakMap(), p = new T.Vector3();
/** Se toma una sola vez el relieve de cada mano, en su propio sistema de coordenadas. */
export function relieve(s, lado) {
  const cuerpo = s.obj.children.find((o) => o.isSkinnedMesh && o.geometry.attributes.color), g = cuerpo.geometry;
  if (!puntos.has(g)) puntos.set(g, []);
  const guantes = puntos.get(g);
  if (!guantes[lado]) {
    const { position, skinIndex, skinWeight } = g.attributes, h = 11 + lado, inv = cuerpo.skeleton.boneInverses[h], a = [];
    for (let j = 0; j < position.count; j++) {
      if (skinIndex.getX(j) !== h || skinWeight.getX(j) < 0.99) continue;
      p.fromBufferAttribute(position, j).applyMatrix4(inv);
      if (p.lengthSq() < 17 * 17) a.push(p.x, p.y, p.z);
    }
    guantes[lado] = new Float32Array(a);
  }
  return guantes[lado];
}

// Cada mundo tiene su propia loza. La base del tazón del reino se estrecha antes de abrirse.
// Si el dedo ya pasó el borde queda fuera del apoyo, aunque siga por encima de la base.
function fondo(d, perfil) {
  if (d <= perfil[1][0]) return 0;
  let i = 2;
  while (d > perfil[i][0] && perfil[i + 1][0] > perfil[i][0]) i++;
  const [x, y] = perfil[i - 1], [z, w] = perfil[i];
  return y + (d - x) * (w - y) / (z - x);
}

/** Altura de una pieza torneada sobre esa mano. El radio de apoyo varía con el ángulo de cada
 * cara al girar el tazón. Se usa el mismo número de lados que en el modelo de ese dispositivo. */
export function apoyoDe(perfil, cortes) {
  const ang = (2 * Math.PI) / new Modelo().redondo(cortes), apotema = Math.cos(ang / 2);
  const borde = Math.max(...perfil.map(([radio]) => radio));
  return (s, lado, centro, ry, r = 1) => {
    const a = relieve(s, lado), mano = s.huesos[11 + lado];
    mano.updateWorldMatrix(true, false);
    const m = mano.matrixWorld.elements, x = m[12] - centro.x, z = m[14] - centro.z;
    const base2 = (perfil[1][0] * r * apotema) ** 2, limite2 = (borde * r) ** 2;
    let alto = -Infinity;
    for (let i = 0; i < a.length; i += 3) {
      const u = a[i], v = a[i + 1], w = a[i + 2], y = m[1] * u + m[5] * v + m[9] * w;
      if (y <= alto) continue;
      const dx = x + m[0] * u + m[4] * v + m[8] * w, dz = z + m[2] * u + m[6] * v + m[10] * w;
      const d2 = dx * dx + dz * dz;
      if (d2 > limite2) continue;
      if (d2 <= base2) { alto = y; continue; }
      const a0 = Math.atan2(dx, dz) - ry, cara = ang * (Math.floor(a0 / ang) + 0.5);
      const d = Math.sqrt(d2) * Math.cos(a0 - cara) / (apotema * r);
      if (d <= borde) alto = Math.max(alto, y - r * fondo(d, perfil));
    }
    return m[13] + alto - 0.004; // cuatro milímetros de mullido
  };
}
