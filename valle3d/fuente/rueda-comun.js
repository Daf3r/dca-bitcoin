// (803) Lo que gira algo redondo al andar `d` metros hacia `rumbo`: lo usan las tres cosas que ruedan cuesta abajo.
import * as T from 'three';
const eje = new T.Vector3(), q = new T.Quaternion();
export function rodando(o, rumbo, d, r) { eje.set(Math.cos(rumbo), 0, -Math.sin(rumbo)); o.quaternion.premultiply(q.setFromAxisAngle(eje, d / r)); }
