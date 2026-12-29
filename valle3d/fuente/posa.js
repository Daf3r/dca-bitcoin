// (663, 669, 773) Lo sembrado se reparte con la altura continua de la ladera. La malla que de verdad se ve a veces queda
// más abajo, sobre todo en la ribera. Se corrige una vez, al montar el paisaje, sin tocar los juncos ni los pétalos.
import * as T from 'three';
import { altura, lejosDelRio } from './terreno.js';
import { pisoDe } from './piso-del-triangulo.js';

const M = new T.Matrix4(), P = new T.Vector3();
/** El vértice que toca antes al bajar, con la escala y la inclinación de cada roca o planta. */
function hueco(matriz, posicion, piso) {
  let libre = Infinity;
  for (let i = 0; i < posicion.count && libre > 0; i++) {
    P.fromBufferAttribute(posicion, i).applyMatrix4(matriz);
    libre = Math.min(libre, P.y - piso(P.x, P.z));
  }
  return libre;
}

/** @param {T.BufferGeometry} suelo @param {T.Object3D} sembrado @param {((o: any, i: number, M: T.Matrix4) => boolean) | null} [aparta] */
export function posa(suelo, sembrado, aparta = null, ribera = true) {
  const piso = pisoDe(suelo), movidas = new Map(), sitio = (x, z) => Math.round(x * 1000) * 1e6 + Math.round(z * 1000);
  sembrado.traverse((/** @type {any} */ o) => {
    if (!o.isInstancedMesh) return;
    let cambio = false;
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, M);
      const e = M.elements, x = e[12], y = e[13], z = e[14];
      if (aparta?.(o, i, M)) { o.setMatrixAt(i, M); cambio = true; continue; }
      if (!M.getMaxScaleOnAxis()) continue;
      const base = piso(x, z);
      if (!Number.isFinite(base)) continue;
      if (ribera && z >= 40 && lejosDelRio(x, z) <= 3.4) {
        const baja = base - altura(x, z);
        if (baja <= -0.06 && baja >= -1.4) e[13] += baja;
      }
      if (!o.userData.flota && e[13] > base + 0.02) {
        const aire = hueco(M, o.geometry.attributes.position, piso);
        if (aire > 0.02 && aire < 1.4) e[13] -= aire + (o.userData.raizCorta ? 0.012 : 0.04);
      }
      if (e[13] === y) continue;
      o.setMatrixAt(i, M);
      movidas.set(sitio(x, z), e[13]);
      cambio = true;
    }
    if (!cambio) return;
    o.instanceMatrix.needsUpdate = true;
    if (o.boundingSphere) { o.computeBoundingSphere(); o.boundingSphere.radius += 0.6; }
  });
  // Mismas raíces para las luces de Navidad, la cabina, el globo y los rótulos.
  for (const l of [sembrado.userData.troncos, sembrado.userData.bajos]) for (const a of l ?? []) a[1] = movidas.get(sitio(a[0], a[2])) ?? a[1];
  for (const a of sembrado.userData.pinos ?? []) a.y = movidas.get(sitio(a.x, a.z)) ?? a.y;
  return piso;
}
