import * as T from 'three';

// La rampa puede quedar bajo la punta de un zapato antes de que el centro del oso la pise.
// Tomamos una sola vez el contorno de cada calzado, en las coordenadas de su hueso.
const suelas = new WeakMap(), local = new T.Matrix4(), v = new T.Vector3();
function calzado(piel, hueso) {
  const g = piel.geometry.userData.entera ?? piel.geometry, { position, skinIndex } = g.attributes;
  const puntos = [], indices = new Map(), aristas = [];
  local.multiplyMatrices(piel.skeleton.boneInverses[hueso], piel.bindMatrix);
  for (let i = 0; i < position.count; i++) {
    if (skinIndex.getX(i) !== hueso) continue;
    indices.set(i, puntos.length);
    v.fromBufferAttribute(position, i).applyMatrix4(local).toArray(puntos, puntos.length);
  }
  const ix = g.index.array;
  for (let i = 0; i < ix.length; i++) {
    const a = indices.get(ix[i]), b = indices.get(ix[i % 3 === 2 ? i - 2 : i + 1]);
    if (a !== undefined && b !== undefined) aristas.push(a, b);
  }
  return { puntos: new Float32Array(puntos), ahora: new Float64Array(puntos.length), aristas: new Uint32Array(aristas) };
}

export function suelasDe(o) {
  const piel = o.children.find((q) => q.isSkinnedMesh && q.geometry.attributes.color);
  if (!piel) return null;
  const g = piel.geometry.userData.entera ?? piel.geometry;
  if (!suelas.has(g)) suelas.set(g, [calzado(piel, 13), calzado(piel, 14)]);
  return suelas.get(g);
}

/** Desplaza un hueso en vertical aun si el cuerpo está girado o encogido. */
export function ajustaAltura(hueso, alto) {
  local.copy(hueso.parent.matrixWorld).invert();
  hueso.position.addScaledVector(v.setFromMatrixColumn(local, 1), alto);
}
