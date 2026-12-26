// (661) El agua del mundo remendado: el río de siempre, que aquí nace en el regazo del rey y baja por el pliegue de en medio de la capa. Lo pide ladera.js.
import * as T from 'three';
import { AGUA, juntas, unSoloRio } from './caidas.js';
import { rio as rioDelValle } from './camino.js';
import { cascadaDelRegazo } from './retazos.js';

/** Un remanso redondo, con su espuma en el borde. */
function remanso(x, y, z, rx, rz = rx, n = 34) {
  const g = new T.CircleGeometry(1, n).rotateX(-Math.PI / 2).scale(rx, 1, rz).translate(x, y, z), q = g.attributes.uv;
  for (let i = 0; i < q.count; i++) { const u = q.getX(i) - 0.5, v = q.getY(i) - 0.5; q.setXY(i, Math.hypot(u, v) * 1.9, Math.atan2(v, u) * 2); }
  g.setAttribute('tipo', new T.BufferAttribute(new Float32Array(q.count), 1));
  return g;
}
export function rio() {
  const G = rioDelValle({ agua: AGUA }), m = G.children[0].material;
  G.add(new T.Mesh(juntas([remanso(28.4, 21.35, 16.4, 4, 3)]), m));
  unSoloRio(G, m);
  return G.add(cascadaDelRegazo());
}
