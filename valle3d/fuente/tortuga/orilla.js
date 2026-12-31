// (834) La orilla de la montaña tortuga: la de siempre, con sus lugares y sus plantas en otro archivo (orilla-tortuga.js), que llega después de pintar (../orilla-tarde.js). Toma el lugar de ../orilla.js.
import * as T from 'three';
import { orilla as laDeSiempre } from '../orilla.js';
import { orillaTarde } from '../orilla-tarde.js';
import { CAPAS } from './texturas.js';
import { LUGARES, PLAYA } from './orilla-lugares.js';
import { arenaDe, tardea } from './orilla-suelo.js';

export { X0, Z0 } from '../orilla.js';
/** (836) El suelo de un lugar sale de la orilla de siempre, que no sabe de qué está hecho: aquí es arena, seca o mojada. */
function deArena(o) {
  const g = o.isMesh && !o.isInstancedMesh && o.receiveShadow && o.geometry, p = g?.attributes?.position;
  if (!p || g.attributes.piel || g.attributes.uv || !g.attributes.color || p.count < 4000) return;
  const s = new Uint8Array(p.count * 4);
  for (let i = 0; i < p.count; i++) { s[i * 4] = CAPAS[arenaDe(p.getY(i))]; s[i * 4 + 3] = 255; }
  g.setAttribute('piel', new T.BufferAttribute(s, 4, true));
  tardea(o.material);
}
const conArena = (op) => {
  const o = laDeSiempre(op), { prepara } = o;
  return Object.assign(o, { prepara(ms) { const va = prepara(ms); o.grupo.traverse(deArena); return va; } });
};
export const orilla = orillaTarde(conArena, 'orilla-tortuga', LUGARES, PLAYA);
