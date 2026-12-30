// El juego de materiales de la villa también orienta las sogas y las tablas de las islas.
import { CAPAS } from './texturas.js';
import { Modelo as Comun } from '../util.js';

export * from '../util.js';
const A_LO_LARGO = new Set(['tabla', 'soga']);

export class Modelo extends Comun {
  de = null;

  es(que, f) {
    const antes = this.de;
    this.de = que;
    try {
      return f(this);
    } finally {
      this.de = antes;
    }
  }

  piel(geo, m, p, c, de = this.de) {
    if (this.deOso || !A_LO_LARGO.has(de)) return super.piel(geo, m, p, c, de);
    const s = super.piel(geo, m, p, c, 'madera');
    for (let i = 0; i < s.length; i += 4) s[i] = CAPAS[de];
    return s;
  }
}
