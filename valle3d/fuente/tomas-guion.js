// (813) Qué se mira en cada toma de la tele, en qué orden y desde qué lado (tomas.js busca por dónde pasar). Una idea sirve para los tres mapas si dice qué busca y no dónde está: quien toca, el fuego, la torre
// más alta. Lo que sí es de un sitio va en tomas-lugares.js, uno por mapa. `null`: ahora no hay nada que contar, y la tele sigue con lo suyo.
import * as T from 'three';
import { FOGATA } from './fogata.js';
import { altura } from './terreno.js';
import { CANCION, CASAS, TECHOS, TORRE } from './tomas-lugares.js';
import { mezcla, paso } from './util.js';
import { cercaDe, LLEVA, prende } from './ventanas-vivas.js';

/** De 0 a 1 entre a y b, y de vuelta entre c y d. */
const entre = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ c, /** @type {number} */ d, /** @type {number} */ t) => paso(a, b, t) * (1 - paso(c, d, t));
const { hypot, atan2, cos, sin, max, min } = Math, V = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => new T.Vector3(x, y, z), fijo = (/** @type {T.Vector3} */ p) => () => p;
/** Un punto de alguien, a tanto de su alto; se mueve con él. */
const de = (/** @type {any} */ q, k = 0.55) => () => { const m = q.s.obj.matrixWorld.elements; return V(m[12], m[13] + q.alto * k, m[14]); };
const corto = (/** @type {number} */ a) => atan2(sin(a), cos(a));
/** El lado desde el que se le ve la cara sin salirse mucho del sur, que es de donde viene la cámara. */
const deCara = (/** @type {any} */ q, mas = 0) => max(-1.5, min(1.5, corto(q.g + mas)));

/**
 * @typedef {{ gente: any[], hermanos: Set<any>, v: any, tapa: any, vidrios: any, manos: (q: any) => () => T.Vector3 }} Hay
 * @typedef {{ dura: number, pasos: import('./tomas.js').Mirada[], cada?: (t: number, dt: number) => void, con?: string[], quienes?: any[], sigue?: any, en?: () => number }} Toma
 */
/** @type {Record<string, (h: Hay) => Toma | null>} */
export const GUION = {
  /** La canción de la plaza: las patitas en las cuerdas, quien se queda a oírla y se mece con ella, y la cámara que baja hasta ellos. En cada mapa se entra distinto. */
  cancion({ gente, hermanos, manos, v }) {
    const cerca = (/** @type {any} */ q) => gente.filter((w) => w !== q && !hermanos.has(w.s) && hypot(w.x - q.x, w.z - q.z) < 13 && w.anda < 0.5), q = gente.filter((w) => w.s.toca && !hermanos.has(w.s)).sort((a, b) => cerca(b).length - cerca(a).length)[0];
    if (!q) return null;
    // Quien lo oye: el que más se mueve de los que están cerca y no le dan la espalda a la cámara.
    const todos = cerca(q), oyen = todos.filter((w) => cos(w.g) > -0.2).sort((a, b) => b.mueve - a.mueve), o = oyen.find((w) => hypot(w.x - q.x, w.z - q.z) < 9) ?? oyen[0], g = deCara(q), m = manos(q);
    const cuerpo = (/** @type {number} */ t, dg = 0.1) => ({ t, a: de(q, 0.6), alto: 7.8, giro: g + dg, alza: 0.1, corre: 0.3, ve: [q] }), cuerdas = (/** @type {number} */ t, dg = 0.1, alto = 2.5) => ({ t, a: m, alto, giro: g + dg, alza: 0.14, corre: 0.16, pega: 2.4, firme: true }), oye = (/** @type {number} */ t) => (o ? { t, a: de(o, 0.62), alto: 5.6, giro: deCara(o), alza: 0.08, corre: 0.24, ve: [o] } : cuerpo(t, -0.3));
    const juntos = (/** @type {number} */ t, /** @type {number} */ alto, /** @type {number} */ alza) => ({ t, a: () => (o ? de(q, 0.6)().lerp(de(o, 0.6)(), 0.4) : de(q, 0.8)()), alto, giro: o ? (g + deCara(o)) / 2 : g, alza, corre: 0.12, ve: o ? [q, o] : [q] });
    return {
      dura: 44, con: [q.quien], quienes: [q.s], sigue: q.s,
      cada: (t) => { for (const w of todos) { w.s.oye ??= { k: 0, hasta: 0 }; if (t > 1) w.s.oye.hasta = v.reloj + 0.5; } },
      pasos: CANCION === 'cuerdas' ? [cuerdas(0, -0.12), cuerdas(9, 0.16, 2.9), cuerpo(19), oye(31), juntos(44, 10.5, 0.1)]
        : CANCION === 'gente' ? [juntos(0, 15, 0.26), oye(12), cuerpo(23, -0.1), cuerdas(33), cuerdas(44, -0.1, 3.2)]
          : [juntos(0, 17, 0.3), cuerpo(11), cuerdas(21), cuerdas(28, -0.12, 2.8), oye(44)],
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
  /**
   * Casa por casa: el pueblo despierta. En la primera se prende la ventana, alguien se estira y sale el humo de su cocina; en la segunda ya están trabajando; en la tercera se pone el sombrero, saluda y sale. Al
   * final, los techos con su humo y el día.
   */
  casas({ v, vidrios }) {
    const son = CASAS.reduce((/** @type {any[]} */ l, /** @type {any} */ q) => { const w = cercaDe(q, l); return w ? [...l, w] : l; }, []);
    if (son.length < 3) return null;
    const [a, b, c] = son, da = (/** @type {any} */ w) => atan2(w.n.x, w.n.z), en = (/** @type {number} */ t, /** @type {any} */ w, /** @type {number} */ alto, sube = 0.2, mas = {}) => ({ t, a: fijo(w.p.clone().setY(w.p.y + sube)), alto, giro: da(w) * 0.6 + 0.12, alza: 0.05, corre: 0.12, pega: 1.6, ...mas });
    return {
      dura: 50, con: [],
      cada(t) {
        v.adelanta({ ventanas: 0.72 * paso(8, 46, t), humo: paso(7, 13, t), maestra: paso(30, 36, t) });
        // Entra a media luz, se estira con las dos patitas arriba y se va a la cocina.
        vidrios.pon(a, { luz: prende(t - 1.6), x: -1.6 + 1.6 * paso(2.6, 4.6, t) + 1.7 * paso(8.4, 10.4, t), gorro: LLEVA.dormir, brazo: 2 * entre(5, 6, 7.2, 8.2, t), abre: mezcla(0.25, 1, paso(2.2, 4, t)) });
        // Ya anda con el pan: va, se agacha al horno y vuelve.
        vidrios.pon(b, { luz: prende(t - 16.4), x: 1.6 - 1.75 * paso(17.4, 19.4, t) - 0.35 * entre(24, 25, 27, 28, t), gorro: LLEVA.cocina, baja: 0.8 * entre(20.4, 21.4, 23, 24, t), brazo: entre(25, 26, 27.4, 28.4, t), abre: 1 });
        // Lee un momento, se levanta, saluda y apaga: ya va para afuera.
        vidrios.pon(c, { luz: prende(t - 29.4) * (1 - paso(41.4, 41.9, t)), x: 0.05 + 1.8 * paso(39, 41, t), gorro: LLEVA.sombrero, libro: 1 - paso(34, 34.8, t), baja: 0.45 * (1 - paso(34, 35.2, t)), brazo: entre(35.6, 36.3, 38, 38.8, t) * (0.86 + 0.14 * sin(t * 9)), abre: 1 });
      },
      pasos: [
        en(0, a, 5.6), en(7, a, 4.7), en(13.5, a, 8.6, 2.2, { alza: 0.03 }), en(20, b, 5.2), en(26.5, b, 5), en(33, c, 5), en(39.5, c, 4.8),
        { t: 50, a: fijo(V(...TECHOS)), alto: 25, giro: 0.12, alza: 0.15, fov: 36, libre: true },
      ],
    };
  },
};
