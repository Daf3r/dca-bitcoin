// (663, 669, 773) Lo sembrado se reparte con la altura continua de la ladera. La malla que de verdad se ve a veces queda
// más abajo, sobre todo en la ribera. Se corrige una vez, al montar el paisaje, sin tocar los juncos ni los pétalos.
import * as T from 'three';
import { altura, lejosDelRio } from './terreno.js';

const M = new T.Matrix4(), P = new T.Vector3(), L = 2, casilla = (x, z) => Math.floor(x / L) * 4096 + Math.floor(z / L);
/** Triángulos cercanos al pie. Un solo índice temporal para todo el sembrado. */
function pisoDe(suelo) {
  const tabla = new Map(), p = suelo.attributes.position.array, ix = suelo.index.array;
  for (let q = 0; q < ix.length; q += 3) {
    const a = 3 * ix[q], b = 3 * ix[q + 1], c = 3 * ix[q + 2], ax = p[a], az = p[a + 2], bx = p[b], bz = p[b + 2], cx = p[c], cz = p[c + 2];
    const i1 = Math.floor(Math.max(ax, bx, cx) / L), j1 = Math.floor(Math.max(az, bz, cz) / L);
    for (let i = Math.floor(Math.min(ax, bx, cx) / L); i <= i1; i++) for (let j = Math.floor(Math.min(az, bz, cz) / L); j <= j1; j++) {
      const k = i * 4096 + j;
      if (!tabla.has(k)) tabla.set(k, []);
      tabla.get(k).push(q);
    }
  }
  return (x, z) => {
    const caras = tabla.get(casilla(x, z));
    if (caras) for (const q of caras) {
      const a = 3 * ix[q], b = 3 * ix[q + 1], c = 3 * ix[q + 2], ax = p[a], az = p[a + 2], bx = p[b], bz = p[b + 2], cx = p[c], cz = p[c + 2];
      const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
      if (Math.abs(d) < 1e-9) continue;
      const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d;
      if (u >= 0 && v >= 0 && u + v <= 1) return u * p[a + 1] + v * p[b + 1] + (1 - u - v) * p[c + 1];
    }
    return -Infinity;
  };
}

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
}
