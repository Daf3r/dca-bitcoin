// (813) Qué se mira en cada toma de la tele, en qué orden y desde qué lado (tomas.js busca por dónde pasar). Una idea sirve para los tres mapas si dice qué busca y no dónde está: quien toca, el fuego, la torre
// más alta. Lo que sí es de un sitio va en tomas-lugares.js, uno por mapa. `null`: ahora no hay nada que contar, y la tele sigue con lo suyo.
import * as T from 'three';
import { FOGATA } from './fogata.js';
import { altura } from './terreno.js';
import { CALLE, TECHOS, TORRE } from './tomas-lugares.js';
import { mezcla, paso } from './util.js';

const { hypot, atan2, cos, sin, max, min } = Math, V = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => new T.Vector3(x, y, z), fijo = (/** @type {T.Vector3} */ p) => () => p;
/** Un punto de alguien, a tanto de su alto; se mueve con él. */
const de = (/** @type {any} */ q, k = 0.55) => () => { const m = q.s.obj.matrixWorld.elements; return V(m[12], m[13] + q.alto * k, m[14]); };
const corto = (/** @type {number} */ a) => atan2(sin(a), cos(a));
/** El lado desde el que se le ve la cara sin salirse mucho del sur, que es de donde viene la cámara. */
const deCara = (/** @type {any} */ q, mas = 0) => max(-1.5, min(1.5, corto(q.g + mas)));

/**
 * @typedef {{ gente: any[], hermanos: Set<any>, v: any, tapa: any }} Hay
 * @typedef {{ dura: number, pasos: import('./tomas.js').Mirada[], cada?: (t: number, dt: number) => void, con?: string[], quienes?: any[], sigue?: any, en?: () => number }} Toma
 */
/** @type {Record<string, (h: Hay) => Toma | null>} */
export const GUION = {
  /** La canción de la plaza: las patitas en las cuerdas, quien se queda a oírla y, al final, la plaza entera con su música. */
  cancion({ gente, hermanos }) {
    const cerca = (/** @type {any} */ q) => gente.filter((w) => w !== q && !hermanos.has(w.s) && hypot(w.x - q.x, w.z - q.z) < 13 && w.anda < 0.5), q = gente.filter((w) => w.s.toca && !hermanos.has(w.s)).sort((a, b) => cerca(b).length - cerca(a).length)[0];
    if (!q) return null;
    // Quien lo oye: el que más se mueve de los que están cerca y no le dan la espalda a la cámara.
    const oyen = cerca(q).filter((w) => cos(w.g) > -0.2).sort((a, b) => b.mueve - a.mueve), o = oyen.find((w) => hypot(w.x - q.x, w.z - q.z) < 9) ?? oyen[0], g = deCara(q);
    return {
      dura: 42, con: [q.quien], quienes: [q.s], sigue: q.s,
      pasos: [
        { t: 0, a: de(q, 0.62), alto: 7.6, giro: g + 0.5, alza: 0.1, corre: 0.12, ve: [q] },
        { t: 11, a: de(q, 0.46), alto: 4.3, giro: g + 0.1, alza: 0.1, corre: 0.1, ve: [q] },
        ...(o ? [{ t: 23, a: de(o, 0.62), alto: 6, giro: deCara(o), alza: 0.08, corre: 0.12, ve: [o] }] : [{ t: 23, a: de(q, 0.7), alto: 6, giro: g - 0.5, alza: 0.08, corre: 0.12, ve: [q] }]),
        { t: 37, a: de(q, 1.2), alto: 19, giro: g * 0.4, alza: 0.3, fov: 34, corre: -0.1, ve: [q] },
      ],
    };
  },
  /** Lo que cuenta la fogata: las brasas, quien cuenta por encima de la llama, los que oyen y, con las chispas, el cielo. */
  fogata({ gente, v }) {
    if (v.momento !== 'fogata') return null;
    const [X, Z] = FOGATA, y = altura(X, Z), cerca = gente.filter((q) => hypot(q.x - X, q.z - Z) < 8), cuenta = cerca.find((q) => q.quien === 'abuela') ?? cerca[0], oyen = cerca.filter((q) => q !== cuenta && q.alto < 3).sort((a, b) => a.x - b.x);
    if (!cuenta || cerca.length < 3) return null;
    return {
      dura: 44, con: cerca.map((q) => q.quien), quienes: [cuenta.s],
      pasos: [
        { t: 0, a: fijo(V(X, y + 1, Z)), alto: 5.4, giro: 0.35, alza: 0.16, corre: 0.14, pega: 2.6, libre: true },
        { t: 11, a: de(cuenta, 0.66), alto: 6.6, giro: 0.15, alza: 0.12, corre: 0.14, ve: [cuenta], libre: true },
        { t: 22, a: de(oyen[0] ?? cuenta, 0.7), alto: 5.4, giro: 0.75, alza: 0.08, ve: oyen.slice(0, 1) },
        { t: 32, a: fijo(V(X, y + 2.6, Z - 1)), alto: 13, giro: -0.1, alza: 0.12, libre: true },
        { t: 41, a: fijo(V(X, y + 6.4, Z - 2)), alto: 22, giro: -0.15, alza: 0.06, libre: true },
      ],
    };
  },
  /** El valle sale de la neblina: primero la torre, después los techos, la gente de la plaza y, al final, el valle entero, limpio. Mientras, se levanta lo que se iba a levantar en el rato que sigue. */
  neblina({ v }) {
    const hay = v.neblina;
    if (!(hay > 0.35)) return null;
    return {
      dura: 46, con: [],
      // Mientras se vuela hasta aquí sube hasta los aleros; después se levanta delante de uno.
      cada: (t) => v.adelanta({ neblina: hay * (1 - 0.6 * paso(20, 42, t)), manto: 1 - paso(9, 36, t) }),
      pasos: [
        { t: 0, a: fijo(V(...TORRE)), alto: 15, giro: 0.5, alza: 0.07, corre: -0.16, pega: 3.5 },
        { t: 12, a: fijo(V(mezcla(TORRE[0], -34, 0.5), 6.4, 88)), alto: 18, giro: 0.3, alza: 0.15, libre: true, firme: true },
        { t: 24, a: fijo(V(-37, 3.4, 98)), alto: 14.5, giro: 0.12, alza: 0.12, libre: true },
        { t: 46, a: fijo(V(-12, 13, 66)), alto: 52, giro: 0.06, alza: 0.1, fov: 38, libre: true, firme: true },
      ],
    };
  },
  /** Casa por casa: el pueblo se despierta. De una casa a la que sigue, con quien ya anda afuera, las ventanas que se prenden, el humo de las cocinas y, por encima de los techos, el día. */
  casas({ gente, hermanos, v }) {
    const afuera = gente.filter((w) => !hermanos.has(w.s) && w.z > 86 && w.z < 112 && w.x > -70 && w.x < -12), n = CALLE.length;
    const para = CALLE.map((/** @type {number[]} */ [x, , z]) => afuera.filter((w) => hypot(w.x - x, w.z - z) < 11 && cos(w.g) > 0).sort((a, b) => b.mueve - a.mueve)[0]);
    return {
      dura: 46, con: [...new Set(para.filter(Boolean).map((q) => q.quien))],
      cada: (t) => v.adelanta({ ventanas: 0.72 * paso(-2, 40, t), humo: 0.9 * paso(10, 36, t), maestra: paso(24, 30, t) }),
      pasos: [
        ...CALLE.map((/** @type {number[]} */ [x, y, z, alto, giro, alza], /** @type {number} */ i) => ({ t: [0, 10, 22][i], a: fijo(V(x, y, z)), alto, giro, alza, pega: 2.2, ve: para[i] && para.indexOf(para[i]) === i ? [para[i]] : [] })),
        { t: 46, a: fijo(V(...TECHOS)), alto: 30, giro: 0.12, alza: 0.17, fov: 36, libre: true },
      ].slice(0, n + 1),
    };
  },
};
