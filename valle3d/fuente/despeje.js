// (631) Lo sembrado le hace sitio a las casas nuevas. Un árbol no se quita antes de tiempo: se esconde el día en que su lote tiene estacas, y si se mira un día de antes, vuelve a estar.
import * as T from 'three';

const M = new T.Matrix4();
/** Lo de esta parte del valle, que es donde se construye, lo que rodea la puerta del atajo de los tres (672) y lo de delante de la pista del circo (766): lo demás ni se mira. */
const CERCA = (x, z) => (x < -14 && z > 40) || (x < -6 && z > 45 && z < 66) || (x > 20 && x < 31 && z > 112 && z < 117);
/** @param {T.Object3D} G lo sembrado @returns {(estorba: ((x: number, z: number, r: number) => boolean) | null) => void} */
export function despejador(G) {
  let l = null;
  const mide = () => {
    l = [];
    G.traverse((/** @type {any} */ o) => {
      if (!o.isInstancedMesh) return;
      const c = o.geometry.boundingBox ?? (o.geometry.computeBoundingBox(), o.geometry.boundingBox), r = Math.min(c.max.x - c.min.x, c.max.z - c.min.z) * 0.36, sitios = [];
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); const e = M.elements; if (CERCA(e[12], e[14])) sitios.push([i, e[12], e[14], r * M.getMaxScaleOnAxis(), M.clone(), true]); }
      if (sitios.length) l.push([o, sitios]);
    });
  };
  return (estorba) => {
    if (!l) { if (!estorba) return; mide(); }
    for (const [o, sitios] of l) {
      let cambia = false;
      for (const s of sitios) {
        const si = !estorba?.(s[1], s[2], s[3]);
        if (si === s[5]) continue;
        s[5] = si;
        cambia = true;
        o.setMatrixAt(s[0], si ? s[4] : M.copy(s[4]).scale(new T.Vector3(0, 0, 0)));
      }
      if (cambia) o.instanceMatrix.needsUpdate = true;
    }
  };
}
