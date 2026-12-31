// (834) Lo que «Tú» deja en la arena mientras hace algo: el palo, clavado al lado del sendero, y la mochila, donde diga el lugar. Nada aparece ni desaparece: el palo va de la patita a la arena y de vuelta, con la
// patita en él, y la mochila sale de la espalda por un costado. Cada cosa tiene su hueso (tu-comun.js: `seQuita`); aquí se dice dónde va, en las medidas del oso, y tu-traje.js lo pone.
import * as T from 'three';
import { PUNTA } from '../tu-motor.js';

import { firmes } from './en-la-arena.js';

const { max } = Math;
/** A cuántos metros del sendero va el palo, hacia el agua: en la arena, fuera de las placas. Y cuánto se entierra la punta. */
const FUERA = 1.42, ENTRA = 0.12;
/** Cuánto antes de llegar toma el palo, si tuvo que devolverse. */
const TOMA = 1;
const E1 = new T.Euler(), V = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3();
const enElSuelo = (M, x, y, z, ry, s, rx = 0) => M.compose(V.set(x, y, z), Q.setFromEuler(E1.set(rx, ry, 0, 'YXZ')), S.setScalar(s));

/** @param {{ yo: any }} o */
export function loQueDeja({ yo }) {
  const palo = new T.Matrix4(), mochila = new T.Matrix4(), O = new T.Matrix4(), N = new T.Matrix4(), deja = { k: 0, M: new T.Matrix4(), mochila: { k: 0, M: new T.Matrix4(), l: 1 } };
  return {
    get libre() { return deja.k > 0.1; },
    nada() { deja.k = deja.mochila.k = 0; },
    recoge(dt, falta) {
      deja.mochila.k = max(0, deja.mochila.k - dt / 0.9);
      if (falta < TOMA) deja.k = max(0, deja.k - dt / TOMA);
      return deja.k > 0 || deja.mochila.k > 0;
    },
    /** `g`: lo que hace; sin él, sigue como iba. @param {any} g @param {any} pose @param {any} [q] @param {any} [de] */
    viste(g, pose, q, de) {
      const s = yo.oso.alto / 100;
      if (g) {
        deja.k = g.palo ?? 0;
        const x = de[0] + g.clavado, z = de[1] - FUERA;
        if (deja.k) enElSuelo(palo, q.x + x, q.c.y(x, z) - ENTRA, z, 0.35, s).multiply(N.makeTranslation(-PUNTA.x, -PUNTA.y, -PUNTA.z));
        deja.mochila.k = g.mochila?.k ?? 0;
        if (deja.mochila.k) { const [a, b, ry, l, rx = -0.05, sube = 0] = g.mochila.en; deja.mochila.l = l; enElSuelo(mochila, q.x + a, q.c.y(a, b) + sube, b, ry, s, rx).multiply(N.makeTranslation(0, -11.6, 28)); }
      }
      const { obj } = yo.oso;
      obj.updateMatrix(); O.copy(obj.matrix).invert();
      if (deja.k) deja.M.multiplyMatrices(O, palo);
      if (deja.mochila.k) deja.mochila.M.multiplyMatrices(O, mochila);
      return { ...pose, firme: firmes(pose.manos), ...((deja.k || deja.mochila.k) && { deja }) };
    },
  };
}

