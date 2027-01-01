import * as T from 'three';
import { gruta as interior } from '../cueva.js';
import { ejeDelAgua } from './cascada.js';
import { ESCOTILLA } from './rincon-bodega.js';

// La transición entra por el ojo de la escotilla. Conserva dentro el farolero y los once cristales.
export function frente(as) {
  const o = new T.Vector3(...ESCOTILLA);
  o.z += .29;
  return { p: new T.Vector3(o.x,28.1,ESCOTILLA[2]+6.81), o, fov: 2*Math.atan(Math.min(1.81/as,2.18)/7)*180/Math.PI, aire: 0 };
}

// La poza del mapa base cae en otro cerro. Aquí se puede tocar tanto la
// escotilla como el chorro que se ve desde abajo, incluidos sus dos extremos.
export function gruta(op) {
  const g = interior(op), p = new T.Vector3(), q = new T.Vector3();
  const puerta = new T.Vector3(...ESCOTILLA), normal = new T.Vector3(0,-Math.sin(.704),Math.cos(.704));
  g.enBoca = (x, y, proyecta) => {
    const cerca = (punto, radio) => {
      if (q.copy(punto).project(op.cam).z > 1 || q.z < -1) return false;
      const [a,b] = proyecta(punto);
      const r = Math.max(20, Math.abs(proyecta(punto, radio)[0] - a));
      return (a-x)**2 + (b-y)**2 <= r*r;
    };
    if (q.subVectors(op.cam.position, puerta).dot(normal) > 0 && cerca(puerta, 2.32)) return true;
    for (let i=0; i<=20; i++) {
      if (cerca(p.fromArray(ejeDelAgua(Math.sqrt(i/20))), 1.29)) return true;
    }
    return false;
  };
  return g;
}
