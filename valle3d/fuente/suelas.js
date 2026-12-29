import * as T from 'three';

// La rampa puede quedar bajo la punta de un zapato antes de que el centro del oso la pise.
// Tomamos una sola vez el contorno de cada calzado, en las coordenadas de su hueso.
const suelas = new WeakMap(), local = new T.Matrix4(), v = new T.Vector3();
function calzado(piel, hueso) {
  const g = piel.geometry.userData.entera ?? piel.geometry, { position, skinIndex } = g.attributes;
  const puntos = [], indices = new Map();
  local.multiplyMatrices(piel.skeleton.boneInverses[hueso], piel.bindMatrix);
  for (let i = 0; i < position.count; i++) {
    if (skinIndex.getX(i) !== hueso) continue;
    indices.set(i, puntos.length);
    v.fromBufferAttribute(position, i).applyMatrix4(local).toArray(puntos, puntos.length);
  }
  return { puntos: new Float32Array(puntos), ahora: new Float64Array(puntos.length), aristas: uniones(g, indices) };
}

function uniones(g, indices) {
  const ix = g.index.array, aristas = [];
  for (let i = 0; i < ix.length; i++) {
    const a = indices.get(ix[i]), b = indices.get(ix[i % 3 === 2 ? i - 2 : i + 1]);
    if (a !== undefined && b !== undefined) aristas.push(a, b);
  }
  return new Uint32Array(aristas);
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

// La bota, la pernera y el puño no dependen del mismo hueso. En la curva
// la manga y el bajo de la camisa pueden rozar el vivo antes que la bota.
// Solo tomamos la franja inferior de esos paños y el borde de cada pernera.
const bajos = new WeakMap(), bordes = new WeakMap(), punto = new T.Vector3();
export function otrasPiezas(s, margen, cruces = null) {
  const piel = s.obj.children.find(q => q.isSkinnedMesh && q.geometry.attributes.color);
  const g = piel.geometry;
  if (!bajos.has(g)) {
    const lados = [[], [], []], { position, skinIndex } = g.attributes;
    for (let i = 0; i < position.count; i++) {
      const h = skinIndex.getX(i);
      if (position.getY(i) >= 16) continue;
      if (h === 5 || h === 6) lados[h - 5].push(i);
      if (h === 1 || h === 11 || h === 12) lados[2].push(i);
    }
    bajos.set(g, lados);
  }
  // En el dobladillo dos huesos se reparten cada vértice.
  for (const i of [11, 12, 17]) s.huesos[i].updateWorldMatrix(true, i === 17);
  piel.updateMatrixWorld(true);
  const [a, b, c] = bajos.get(g);
  function libre(indices) {
    let r = Infinity;
    // La tabla del quiosco tiene cantos vivos. También se miden entre
    // los vértices de la tela, que no es rígida como una suela.
    if (cruces && !bordes.has(indices)) {
      const aristas = uniones(g, new Map(indices.map((i, j) => [i, j * 3])));
      bordes.set(indices, { aristas, ahora: new Float64Array(indices.length * 3) });
    }
    const m = cruces && bordes.get(indices);
    for (let j = 0; j < indices.length; j++) {
      piel.getVertexPosition(indices[j], punto).applyMatrix4(piel.matrixWorld);
      r = Math.min(r, margen(punto));
      if (m) punto.toArray(m.ahora, 3 * j);
    }
    return m ? Math.min(r, cruces(m)) : r;
  }
  return [libre(a), libre(b), libre(c)];
}
