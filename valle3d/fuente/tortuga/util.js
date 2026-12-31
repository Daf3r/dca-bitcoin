// (835) El modelador de siempre, que además sabe de qué está hecho lo que se le pone: `m.es('coral', () => { … })`. Toma el lugar de ../util.js.
import * as T from 'three';
import { CAPAS } from './texturas.js';
import { Modelo as Comun } from '../util.js';

export * from '../util.js';
/** Lo que tiene su dibujo a lo largo de la pieza: el tronco, la soga. */
const A_LO_LARGO = ['palo', 'soga'];
const ARRIBA = new T.Vector3(0, 1, 0), GIRO = new T.Quaternion();
export class Modelo extends Comun {
  chica = 0.55;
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
  /** Una bolita de pocos centímetros, con los cortes que se le alcanzan a ver: las coronas, las luces y las flores llevan cientos. Los osos se hacen en otras medidas y no cambian. */
  esfera(r, color, o = {}) {
    const k = r * this.m.getMaxScaleOnAxis() * (o.s ?? Math.max(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1));
    if (k > 0.13) return super.esfera(r, color, o);
    const n = Math.min(o.n ?? 16, k < 0.04 ? 6 : k < 0.08 ? 7 : 8);
    return super.esfera(r, color, { ...o, n, m: Math.min(o.m ?? 99, n - 3) });
  }
  /** La punta de un tubo es una bola, y la mitad de adentro no se ve nunca: aquí va solo la de afuera. Se ve igual y son miles de triángulos menos. */
  tubo(puntos, r, color, o = {}) {
    if (o.tapas !== false && !o.cerrado) {
      const c = new T.CatmullRomCurve3(puntos.map((p) => new T.Vector3(...p)));
      for (const t of [0, 1]) {
        const R = typeof r === 'function' ? r(t) : r, q = c.getPointAt(t), n = o.n ?? 8;
        if (R > 0.001) this.pon(new T.SphereGeometry(R, n, 3, 0, Math.PI * 2, 0, Math.PI / 2).applyQuaternion(GIRO.setFromUnitVectors(ARRIBA, c.getTangentAt(t).multiplyScalar(t ? 1 : -1))), color, { x: q.x, y: q.y, z: q.z });
      }
    }
    return super.tubo(puntos, r, color, { ...o, tapas: false });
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
