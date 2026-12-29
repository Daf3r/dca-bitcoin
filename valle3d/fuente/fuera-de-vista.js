// (864) Lo sembrado a puños (pinos, matas, flores) que queda entero fuera del encuadre no se dibuja. Three lo mira con una esfera: la de un bosque de 100 m de largo por 30 de ancho
// se asoma al cuadro aunque ningún árbol esté dentro, y en la portada se pintaban 290 000 triángulos que nadie veía. Aquí se mira además la caja de todas las matas juntas.
import * as T from 'three';

const antes = T.Frustum.prototype.intersectsObject, C = new T.Box3(), cajas = new WeakMap();
/** Lo que se le deja de más, en metros: el viento las mece y el dibujo no lo sabe. */
const AIRE = 2.5;

T.Frustum.prototype.intersectsObject = function intersectsObject(o) {
  if (!antes.call(this, o)) return false;
  if (!o.isInstancedMesh || o.count < 20) return true;
  const van = `${o.instanceMatrix.version} ${o.count}`;
  let c = cajas.get(o);
  if (c?.van !== van) { o.boundingBox = null; o.computeBoundingBox(); c = { van, caja: o.boundingBox.clone() }; cajas.set(o, c); }
  return this.intersectsBox(C.copy(c.caja).applyMatrix4(o.matrixWorld).expandByScalar(AIRE));
};
