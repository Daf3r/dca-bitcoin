// (813) Antes de «Casa por casa» la plaza está casi vacía: la gente aún duerme. En la tele, quien no tiene nada entre las patitas espera en su casa hasta que la cámara va por las ventanas, y entonces sale. Solo pasa ahí
// y ese rato: si nadie lo pide ya, vuelven a su sitio cuando la cámara no los tiene enfrente.
import * as T from 'three';

const { abs } = Math;
/** Los que ya andan levantados a esa hora. */
const TEMPRANO = 2;
/** Lo que aguanta sin que nadie lo pida, y lo que se espera a que la cámara mire a otro lado, en segundos. */
const DURA = 6, MIRA = 60;

/** @param {any} v lo que presta el valle */
export function madruga(v) {
  /** @type {Set<any>} */
  const duermen = new Set(), arriba = new Set(), P = new T.Vector3();
  const seVe = (/** @type {any} */ s) => { P.copy(s.obj.position).setY(s.obj.position.y + s.alto * 0.5).project(v.cam); return abs(P.x) < 1.25 && abs(P.y) < 1.4 && P.z < 1; };
  return {
    /** Que sigan en su casa unos segundos más. Va en cada vuelta, mientras haga falta. @param {any[]} gente quienes se ven ahora @param {(s: any) => boolean} suyo si es del pueblo */
    espera(gente, suyo) {
      const plaza = gente.filter((q) => suyo(q.s) && q.s.quien !== 'tu' && q.s.casa !== undefined && q.z > 88 && q.x < -6);
      // Primero se quedan los que ya están con algo, y si faltan, los de más atrás.
      for (const q of plaza.filter((w) => !w.s.anda1).concat([...plaza].sort((a, b) => a.z - b.z))) if (arriba.size < TEMPRANO && !duermen.has(q.s)) arriba.add(q.s);
      for (const q of plaza) if (!arriba.has(q.s)) duermen.add(q.s);
      for (const s of duermen) s.aun = { hasta: v.reloj + DURA, tope: v.reloj + DURA + MIRA, seVe };
    },
    /** Ya: cada quien a su sitio. Se pide cuando la cámara está en otro lado. */
    salen() { for (const s of duermen) if (s.aun) s.aun = { ...s.aun, hasta: 0, tope: 0 }; duermen.clear(); arriba.clear(); },
  };
}
/** Si aún no sale de su casa. Lo pregunta vida.js en cada cuadro. @param {any} s @param {number} t */
export function duerme(s, t) {
  const { hasta, tope, seVe } = s.aun;
  if (t < hasta || (t < tope && seVe(s))) { s.crece = 0; s.obj.scale.setScalar(0.001); return true; }
  s.aun = null; s.crece = 1; s.obj.scale.setScalar(s.alto / 100);
  return false;
}
