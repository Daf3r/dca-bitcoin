// (864) Lo sembrado al azar que deja su sitio a un rincón se quita de verdad. Antes se encogía a cero y la gráfica seguía haciendo la cuenta de cada hoja, en la vista, en la sombra y en el reflejo.
import * as T from 'three';

const M = new T.Matrix4(), C = new T.Color();
/** En qué puesto quedó la que era la `i`; −1 si ya no está. Para quien les cambia el color o la talla después. */
export const puesto = (o, i) => o.userData.va?.[i] ?? i;
/** `sobra(malla, x, z)`: ¿esta planta se retira? Se van también las que ya estaban a cero. */
export function retira(veg, sobra) {
  veg.traverse((o) => {
    if (!o.isInstancedMesh) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    const va = [];
    let n = 0;
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, M);
      if (!M.getMaxScaleOnAxis() || sobra(o, M.elements[12], M.elements[14], M)) { va[i] = -1; continue; }
      if (n !== i) { o.setMatrixAt(n, M); if (o.instanceColor) { o.getColorAt(i, C); o.setColorAt(n, C); } }
      va[i] = n++;
    }
    if (n < o.count) { o.count = n; o.userData.va = va; }
  });
}
