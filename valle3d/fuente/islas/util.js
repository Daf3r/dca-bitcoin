// El juego de materiales de la villa también orienta las sogas y las tablas de las islas.
import * as T from 'three';
import { CAPAS } from './texturas.js';
import { Modelo as Comun } from '../util.js';

export * from '../util.js';
const A_LO_LARGO = new Set(['tabla', 'soga']);

// Los doce cantos y las ocho esquinas que cierran las seis caras de una caja encogida: sus puntas, de tres en tres y en base 24.
const CANTOS = Array.from('nmfnfene63fmcdjcji7cijd289k8kl48lk91ghbgbaga50bh64l6lnmk1m13ig5i5720h2hjec7e7645a4a832d3df9b0901', c => parseInt(c, 24));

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

  // (905) Lo que no se alcanza a ver no se dibuja. Los osos llevan todas sus caras.
  /** Una bolita de pocos centímetros, con los cortes que se le notan. */
  esfera(r, color, o = {}) {
    const k = r * this.m.getMaxScaleOnAxis() * (o.s ?? Math.max(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1));
    if (this.deOso || this.fino || k > .13) return super.esfera(r, color, o);
    const n = Math.min(o.n ?? 16, k < .04 ? 6 : k < .08 ? 7 : 8);
    return super.esfera(r, color, { ...o, n, m: Math.min(o.m ?? 9, n - 3) });
  }

  /** De la bola que cierra un tubo, solo la mitad de afuera. */
  tubo(puntos, r, color, o = {}) {
    if (this.deOso || o.tapas === false || o.cerrado) return super.tubo(puntos, r, color, o);
    const curva = new T.CatmullRomCurve3(puntos.map(p => new T.Vector3(...p)));
    for (const t of [0, 1]) {
      const a = typeof r === 'function' ? r(t) : r, { x, y, z } = curva.getPointAt(t);
      const g = new T.SphereGeometry(a, o.n ?? 8, 3, 0, 7, 0, 1.571);
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), curva.getTangentAt(t).multiplyScalar(t * 2 - 1)));
      if (a > .001) this.pon(g, color, { x, y, z });
    }
    return super.tubo(puntos, r, color, { ...o, tapas: false });
  }

  /** Un canto de pocos centímetros va de un solo corte, con la luz de uno redondo: 44 caras y no 108. */
  bloque(w, h, d, color, o = {}) {
    const lados = [w, h, d], r = o.r ?? Math.min(...lados) * .16;
    if (this.deOso || this.fino || r < .04 || r > .085) return super.bloque(w, h, d, color, o);
    const g = new T.BoxGeometry(...lados), p = g.attributes.position.array, n = g.attributes.normal.array;
    for (let i = 0; i < 72; i++) if (!n[i]) p[i] -= Math.sign(p[i]) * r;
    return this.pon(g.setIndex([...g.index.array, ...CANTOS]), color, o);
  }

  piel(geo, m, p, c, de = this.de) {
    if (this.deOso || !A_LO_LARGO.has(de)) return super.piel(geo, m, p, c, de);
    const s = super.piel(geo, m, p, c, 'madera');
    for (let i = 0; i < s.length; i += 4) s[i] = CAPAS[de];
    return s;
  }
}
