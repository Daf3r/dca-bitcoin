// (835) El modelador de siempre, que además sabe de qué está hecho lo que se le pone: `m.es('coral', () => { … })`. Toma el lugar de ../util.js.
import { CAPAS } from './texturas.js';
import { Modelo as Comun } from '../util.js';

export * from '../util.js';
/** Lo que tiene su dibujo a lo largo de la pieza: el tronco, la soga. */
const A_LO_LARGO = ['palo', 'soga'];
export class Modelo extends Comun {
  /** De qué es lo que sigue, si la pieza no lo dice: el nombre de una capa (texturas.js y texturas-mundo.js). */
  de = null;
  /** Lo que ponga `f` es de `que`. Si adentro se dice otra cosa, manda lo de adentro. */
  es(que, f) {
    const antes = this.de;
    this.de = que;
    const r = f(this);
    this.de = antes;
    return r;
  }
  piel(geo, m, p, c, de = this.de) {
    const L = geo.attributes.lamina?.array; // (844) una hoja que sabe por dónde le corre el nervio (nervios.js)
    if (L) { const s = new Uint8Array((L.length / 3) * 4); for (let i = 0, j = 0; i < s.length; i += 4, j += 3) { s[i] = CAPAS.hoja; s[i + 1] = L[j]; s[i + 2] = L[j + 1]; s[i + 3] = L[j + 2]; } return s; }
    if (!A_LO_LARGO.includes(de)) return super.piel(geo, m, p, c, de);
    const s = super.piel(geo, m, p, c, 'madera');
    for (let i = 0; i < s.length; i += 4) s[i] = CAPAS[de];
    return s;
  }
}
/** Todo lo que hace `f(m, …)` es de `que`. */
export const hecho = (que, f) => (m, ...r) => (m.es ? m.es(que, () => f(m, ...r)) : f(m, ...r));
