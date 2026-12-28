// (772) La loza descansa en la parte alta del guante. El centro de la articulación queda por dentro
// y la altura de los dedos cambia con la talla, la orientación de la mano y la forma del plato.
import * as T from 'three';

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
