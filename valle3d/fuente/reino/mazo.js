// (772) Al labrar la piedra, el borde de madera toca la cara superior de la repisa.
// La muñeca, el mango y la cabeza bajan juntos, también durante la respiración.
import * as T from 'three';
import { paso } from './util.js';
export const REPISA = 1.36;
export const MANGO = { x: 36, y: 25, z: 14, rz: -0.23, rx: 0.155 };

/** Los dos aros de madera y el refuerzo. El mango sigue el mismo eje, pero es más delgado. */
function madera(piel) {
  const { position, skinIndex } = piel.geometry.attributes, a = [];
  const p = new T.Vector3(), eje = new T.Vector3(0, 1, 0).applyEuler(new T.Euler(MANGO.rx, 0, MANGO.rz, 'YXZ'));
  const base = new T.Vector3(MANGO.x, MANGO.y, MANGO.z);
  for (let i = 0; i < position.count; i++) {
    if (skinIndex.getX(i) !== 12) continue;
    p.fromBufferAttribute(position, i).sub(base);
    const t = p.dot(eje);
    if (t < 5.99 || t > 23.01 || p.addScaledVector(eje, -t).lengthSq() > 9 * 9) continue;
    p.fromBufferAttribute(position, i).applyMatrix4(piel.skeleton.boneInverses[12]);
    a.push(p.x, p.y, p.z);
  }
  return a;
}

export function labra(o) {
  const anima = o.anima, brazo = anima.brazos[1], alto = REPISA * 100 / o.alto + 0.01;
  const mazo = madera(o.obj.children.find((h) => h.isSkinnedMesh));
  const local = new T.Matrix4(), m = new T.Matrix4(), p = new T.Vector3(), origen = new T.Vector3();
  o.anima = (t, h, ...mas) => {
    const sale = anima(t, h, ...mas);
    if (!h?.golpea || !mazo.length) return sale;
    brazo.mano.updateWorldMatrix(true, false);
    local.copy(o.obj.matrixWorld).invert();
    const a = m.multiplyMatrices(local, brazo.mano.matrixWorld).elements;
    let y = Infinity;
    for (let i = 0; i < mazo.length; i += 3) y = Math.min(y, a[1] * mazo[i] + a[5] * mazo[i + 1] + a[9] * mazo[i + 2] + a[13]);
    const d = (alto - y) * (y < alto ? 1 : paso(0.38, 1, h.golpea));
    if (d) {
      // La dirección vertical vista desde el torso, en las mismas medidas que la meta del brazo.
      m.multiplyMatrices(local, o.huesos[1].matrixWorld).invert();
      origen.set(0, 0, 0).applyMatrix4(m);
      brazo.meta.add(p.set(0, d, 0).applyMatrix4(m).sub(origen));
      anima.llega(brazo);
    }
    return sale;
  };
  return o;
}
