// (813) Qué se mira en cada toma de la tele, en qué orden y desde qué lado (tomas.js busca por dónde pasar). Una idea sirve para los tres mapas si dice qué busca y no dónde está: quien toca, el fuego, la torre
// más alta. Lo que sí es de un sitio va en tomas-lugares.js, uno por mapa. `null`: ahora no hay nada que contar, y la tele sigue con lo suyo.
import * as T from 'three';
import { FOGATA } from './fogata.js';
import { PISO } from './pueblo.js';
import { altura } from './terreno.js';
import { llegaDesde } from './cede.js';
import { TOMA } from './gestos.js';
import { CANCION, CASAS, LLEGAN, TECHOS, TORRE } from './tomas-lugares.js';
import { mezcla, paso } from './util.js';
import { cercaDe, LLEVA, prende } from './ventanas-vivas.js';

/** Quiénes de los que están en la plaza pueden llegar caminando, y desde dónde: sin nada en el camino y sin rozar a nadie. Hasta cuatro, los de adelante primero. @param {{ gente: any[], hermanos: Set<any>, tapa: any }} h */
function vienen({ gente, hermanos, tapa }) {
  /** @type {{ s: any, x: number, z: number, q: any }[]} */
  const l = [];
  for (const q of [...gente].sort((a, b) => b.z - a.z)) {
    if (l.length > 3) break;
    if (hermanos.has(q.s) || !q.s.anda1 || q.s.cede || q.anda > 0.05 || q.x > -14 || q.x < -62 || q.z < 96) continue;
    let mejor = null;
    for (let g = 0; g < 16; g++) for (const L of [7, 9, 11]) {
      if (cos((g * PI) / 8) > 0.45) continue; // de este lado está la cámara: pasaría de espaldas, tapando a los demás
      const x = sin((g * PI) / 8) * L, z = cos((g * PI) / 8) * L, y = q.y + 1.3, de = new T.Vector3(q.x + x, y, q.z + z);
      if (!tapa.libre(de, 0.8) || !tapa.llega(de, q.x, y, q.z, 0.4)) continue;
      // Que no pase a menos de metro y medio de los demás, ni se cruce con otro de los que vienen.
      const roza = gente.some((w) => { if (w === q) return false; const u = min(1, max(0, ((w.x - q.x) * x + (w.z - q.z) * z) / L / L)); return hypot(w.x - q.x - x * u, w.z - q.z - z * u) < (u < 0.05 ? 0 : 1.7); }) || l.some((w) => hypot(w.q.x + w.x - q.x - x, w.q.z + w.z - q.z - z) < 2.4);
      if (!roza && (!mejor || L > mejor.L)) mejor = { x, z, L };
    }
    if (mejor) l.push({ s: q.s, x: mejor.x, z: mejor.z, q });
  }
  return l;
}
/** Dónde se para quien viene a oír: a qué ángulo del que toca y a cuántos metros. Los niños, adelante. */
const OYE_GRANDE = [[1.5, 3.7], [-1.5, 3.7], [-1.35, 6], [1.35, 6]], OYE_NINO = [[1.25, 3.4], [-1.25, 3.4], ...OYE_GRANDE];
/**
 * Quiénes se acercan a oír al que toca: hasta tres, los más cercanos, a sus lados y sin taparlo. Salen caminando ya, y vuelven solos a lo suyo. Devuelve cómo van a quedar.
 * @param {any} q @param {{ gente: any[], hermanos: Set<any>, tapa: any, visitas: any }} h
 */
function seAcercan(q, { gente, hermanos, tapa, visitas }) {
  /** @type {any[]} */
  const l = [], frente = [q.x + sin(q.g) * 2.6, q.z + cos(q.g) * 2.6], lejos = (/** @type {any} */ w) => hypot(w.x - q.x, w.z - q.z);
  for (const w of gente.filter((k) => k !== q && k.quien !== 'tu' && !hermanos.has(k.s) && (lejos(k) > 5 || k.s.ronda) && lejos(k) < 28 && visitas.puede(k.s)).sort((a, b) => lejos(a) - lejos(b))) {
    if (l.length > 2) break;
    for (const [a, d] of w.alto < 3 ? OYE_NINO : OYE_GRANDE) {
      const x = q.x + sin(q.g + a) * d, z = q.z + cos(q.g + a) * d;
      if (!tapa.libre(V(x, q.y + 1.3, z), 0.8) || [...gente.filter((k) => k !== w && k.anda < 0.1), ...l].some((k) => hypot(k.x - x, k.z - z) < 2.3)) continue;
      const i = l.length, gesto = (/** @type {number} */ u) => alCompas(u, i, q.s.afina ?? 0);
      if (![0, 1, 2, 3, 4, 5, 6].some((mas) => visitas.manda(w.s, [x, z], frente, gesto, 1.5 + i * 0.7 + mas) !== null)) continue; // si alguien se le cruza, sale un poco después
      l.push({ ...w, x, z, y: q.y, anda: 0, g: atan2(frente[0] - x, frente[1] - z) });
      break;
    }
  }
  return l;
}
/** Se mece al compás del que toca; cuando la canción se acaba y él afina (`k`), aplaude. */
const alCompas = (/** @type {number} */ u, /** @type {number} */ i, /** @type {number} */ k) => { const m = 0.24 + 0.24 * sin(u * 7.2 + i), mano = { capas: [[TOMA.junta, k], [TOMA.abre, k * m]] }; return { mece: 1.5 * (1 - 0.6 * k) * sin(u * 2.6 + i * 0.5), ladea: 0.1 * sin(u * 2.6 + i * 0.5 - 0.5), ...(k > 0.01 && { manos: [mano, mano] }) }; };
/** De 0 a 1 entre a y b, y de vuelta entre c y d. */
const entre = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ c, /** @type {number} */ d, /** @type {number} */ t) => paso(a, b, t) * (1 - paso(c, d, t));
const { abs, hypot, atan2, cos, sin, max, min, PI } = Math, V = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => new T.Vector3(x, y, z), fijo = (/** @type {T.Vector3} */ p) => () => p;
/** Un punto de alguien, a tanto de su alto; se mueve con él. */
const de = (/** @type {any} */ q, k = 0.55) => () => { const m = q.s.obj.matrixWorld.elements; return V(m[12], m[13] + q.alto * k, m[14]); };
const corto = (/** @type {number} */ a) => atan2(sin(a), cos(a));
/** El lado desde el que se le ve la cara sin salirse mucho del sur, que es de donde viene la cámara. */
const deCara = (/** @type {any} */ q, mas = 0) => max(-1.5, min(1.5, corto(q.g + mas)));

/**
 * @typedef {{ gente: any[], hay: () => any[], casas: { espera: () => void, salen: () => void }, hermanos: Set<any>, v: any, tapa: any, vidrios: any, visitas: any, manos: (q: any) => () => T.Vector3 }} Hay
 * @typedef {{ dura: number, pasos: import('./tomas.js').Mirada[], gente?: any[], cada?: (t: number, dt: number) => void, con?: string[], quienes?: any[], sigue?: any, en?: () => number }} Toma
 */
/** @type {Record<string, (h: Hay) => Toma | null>} */
export const GUION = {
  /** La canción de la plaza: las patitas en las cuerdas, y quienes la oyen, que se acercan caminando, se mecen con ella y al final vuelven a lo suyo. En cada mapa se entra distinto. */
  cancion({ gente, hermanos, manos, v, tapa, visitas }) {
    const q = gente.find((w) => w.s.toca && !hermanos.has(w.s) && w.anda < 0.1);
    if (!q) return null;
    const vienen = seAcercan(q, { gente, hermanos, tapa, visitas }), cerca = gente.filter((w) => w !== q && !hermanos.has(w.s) && !vienen.some((k) => k.s === w.s) && w.s.anda1 && hypot(w.x - q.x, w.z - q.z) < 7 && w.anda < 0.05);
    if (vienen.length + cerca.length < 1) return null;
    // Se busca el camino con cada quien donde va a estar.
    const estan = gente.map((w) => vienen.find((k) => k.s === w.s) ?? w), oyen = [...vienen, ...cerca], o = oyen[0], g = deCara(q), m = manos(q), quieto = (/** @type {any} */ w, k = 0.6) => fijo(V(w.x, w.y + w.alto * k, w.z)), x = oyen.reduce((n, w) => n + w.x, q.x) / (oyen.length + 1), z = oyen.reduce((n, w) => n + w.z, q.z) / (oyen.length + 1);
    const cuerpo = (/** @type {number} */ t, dg = 0.1) => ({ t, a: de(q, 0.6), alto: 7.4, giro: g + dg, alza: 0.1, corre: 0.24, ve: [q] }), cuerdas = (/** @type {number} */ t, dg = 0.1, alto = 2.5) => ({ t, a: m, alto, giro: g + dg, alza: 0.14, corre: 0.16, pega: 2.4, firme: true, pared: true, detalle: [q] });
    const oye = (/** @type {number} */ t) => ({ t, a: quieto(o, 0.66), alto: o.alto * 1.5, giro: mezcla(o.g, g, 0.35), alza: 0.06, corre: 0.22, ve: [o], detalle: [q, ...oyen.slice(1)] }), juntos = (/** @type {number} */ t, /** @type {number} */ alto, /** @type {number} */ alza, dg = 0) => ({ t, a: fijo(V(x, q.y + 1.8, z)), alto, giro: g + dg, alza, corre: 0.12, ve: [q, ...oyen.slice(0, 2)] });
    return {
      dura: 46, con: [q.quien, ...oyen.map((w) => w.quien)], quienes: [q.s], sigue: q.s, gente: estan,
      cada(t) {
        visitas.quedense();
        for (const w of cerca) { w.s.oye ??= { k: 0, hasta: 0 }; if (t > 1) w.s.oye.hasta = v.reloj + 0.5; }
      },
      pasos: CANCION === 'cuerdas' ? [cuerdas(0, -0.12), cuerdas(10, 0.16, 2.8), cuerpo(18), oye(30), juntos(46, 9, 0.12)]
        : CANCION === 'gente' ? [juntos(0, 13, 0.2, -0.3), oye(12), cuerpo(22, -0.1), cuerdas(31), cuerdas(38, -0.1, 3), juntos(46, 9.5, 0.12, 0.2)]
          : [juntos(0, 17, 0.3), cuerpo(12), cuerdas(22), oye(33), juntos(46, 9, 0.1)],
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
  /** A la altura del gato: sale del callejón y se va a dar su vuelta. La cámara va a su lado, a ras de suelo, con las casas y la gente enormes detrás. */
  gato({ v }) {
    const g = v.gato, P = V(-36.7, PISO + 1, 95.4);
    if (!g || v.llueve > 0.2) return null;
    const el = () => g.cabeza ?? P, va = (/** @type {number} */ t, /** @type {number} */ alto, /** @type {number} */ giro, mas = {}) => ({ t, a: el, alto, giro, alza: 0.03, fov: 44, corre: 0.2, sube: 0.34, pega: 1.4, firme: true, ...mas });
    return {
      dura: 48, con: ['gato'],
      cada: () => g.anda(v.reloj, v.reloj + 2),
      // Por dónde va a andar no se sabe: de ahí en adelante la cámara se aparta sobre la marcha.
      pasos: [va(0, 4.2, 0.2), ...[va(12, 3.5, -0.15), va(24, 4.4, 0.3), va(36, 3.4, 0), va(48, 7, 0.15, { alza: 0.08 })].map((q) => ({ ...q, aire: true }))],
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
  /** Casa por casa: el pueblo despierta. Una ventana oscura se prende, alguien se estira y sale el humo de su cocina; en la otra ya andan levantados, y apagan para salir; y a la plaza va llegando la gente. */
  amanece({ v, vidrios, hay, hermanos, tapa, casas }) {
    const son = CASAS.map((q) => cercaDe(q.de));
    if (son.some((w) => !w)) return null;
    const da = (/** @type {any} */ w) => atan2(w.n.x, w.n.z), en = (/** @type {number} */ t, /** @type {any} */ w, /** @type {number} */ alto, sube = 0.2, mas = {}) => ({ t, a: fijo(w.p.clone().setY(w.p.y + sube)), alto, giro: da(w) * 0.6 + 0.12, alza: 0.05, corre: 0.12, pega: 1.6, pared: true, ...mas });
    // Lo que hace cada quien detrás de su ventana, contado desde que se prende.
    const anda = (/** @type {number} */ x0, /** @type {number} */ x1, /** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ t) => { const k = paso(a, b, t), q = entre(a, a + 0.3, b - 0.3, b, t) * sin((t - a) * 7.5); return { x: (x1 - x0) * k, sube: 0.25 * abs(q), lado: 0.06 * q }; };
    const hace = {
      /** Llega medio dormido, abre la cortina con las dos patitas, se estira a un lado y al otro, bosteza y se va a la cocina. */
      despierta: (/** @type {number} */ t) => { const e = anda(-1.6, 0, 0.7, 2.4, t), s = anda(0, 1.7, 9, 10.8, t); return { luz: prende(t), x: -1.6 + e.x + s.x, gorro: LLEVA.dormir, brazo: 1.5 * entre(2.5, 3, 3.6, 4.1, t) + 2 * entre(4.3, 5, 6.5, 7, t), abre: mezcla(-0.45, 1, paso(2.8, 3.8, t)), lado: e.lado + s.lado + 0.15 * sin((t - 5) * 3.6) * entre(4.9, 5.3, 6.3, 6.8, t), boca: entre(7.1, 7.6, 8.4, 8.9, t), baja: -e.sube - s.sube }; },
      /** Lee, pasa la página, deja el libro, se levanta, saluda y apaga: ya va para afuera. */
      sale: (/** @type {number} */ t) => { const s = anda(0, 1.8, 8.9, 10.7, t); return { luz: prende(t) * (1 - paso(11, 11.5, t)), x: 0.05 + s.x, gorro: LLEVA.sombrero, libro: 1 - paso(3.4, 4, t), baja: 0.6 * (1 - paso(3.6, 4.6, t)) + 0.14 * sin(t * 2.4) * (1 - paso(2.8, 3.4, t)) - s.sube, brazo: entre(5, 5.6, 7.6, 8.4, t) * (0.8 + 0.24 * sin(t * 8)), lado: s.lado + 0.07 * sin(t * 4) * entre(5, 5.6, 7.6, 8.4, t), abre: mezcla(0.4, 1, paso(4.2, 5, t)) }; },
      /** Ya anda con el pan: abre la cortina, se agacha al horno, lo saca en alto y se va a la tienda. */
      hornea: (/** @type {number} */ t) => { const e = anda(1.6, -0.1, 0.6, 2.4, t), s = anda(-0.1, 1.8, 9.2, 11, t); return { luz: prende(t) * (1 - paso(11.4, 11.9, t)), x: 1.6 + e.x + s.x, gorro: LLEVA.cocina, baja: 1.1 * entre(4.2, 5, 5.9, 6.7, t) - e.sube - s.sube, brazo: 1.5 * entre(2.5, 3, 3.5, 4, t) + 2 * entre(6.7, 7.3, 8.6, 9.1, t), lado: e.lado + s.lado + 0.1 * sin((t - 7) * 4.5) * entre(6.9, 7.3, 8.4, 8.8, t), abre: mezcla(-0.3, 1, paso(2.8, 3.7, t)) }; },
    };
    const [a, b] = son, [A, B] = CASAS, humo = A.humo ? 6 : 23, arriba = { alza: 0.52, corre: 0.32, pared: false, libre: true, fija: true };
    let llegan = false, salen = false;
    return {
      dura: 49, con: [],
      cada(t) {
        v.adelanta({ ventanas: 0.72 * paso(14, 42, t), humo: paso(humo, humo + 5, t), maestra: paso(28, 34, t) });
        vidrios.pon(a, hace[A.hace](t - 1.4));
        vidrios.pon(b, hace[B.hace](t - 18.5));
        // Mientras se ven las casas la plaza sigue casi vacía. Con la segunda ventana de cerca salen todos, y los que pueden vienen de camino.
        if (t < 20.5) casas.espera(); else if (!salen) { salen = true; casas.salen(); }
        if (t > 21.2 && !llegan) { llegan = true; vienen({ gente: hay(), hermanos, tapa }).forEach(({ s, x, z }, i) => llegaDesde(s, x, z, v.reloj + 10 + i * 1.7)); }
      },
      pasos: [
        // Se baja y se sube siempre por delante de cada casa: por detrás se atraviesan los techos.
        en(0, a, 8.6, 1.2, arriba), en(5.5, a, 3.5, 0.1, { firme: true }), ...(A.humo ? [en(13, a, 8.6, 2.2, { alza: 0.03, corre: 0.3 })] : [en(10.5, a, 3.7, 0.1), en(15, a, 8.6, 1.2, arriba)]),
        en(18, b, 9.4, 1.2, { ...arriba, alza: 0.42 }), en(21.5, b, 3.7, 0.1, { firme: true }), en(28, b, B.humo ? 8.4 : 3.5, B.humo ? 2 : 0.1, { corre: 0.3 }),
        // A la plaza se llega por encima de los faroles, y se acaba con ella entera.
        { t: 33, a: fijo(V(-55, 4, 97)), alto: 15, giro: -0.05, alza: 0.4, libre: true, fija: true }, { t: 38.5, a: fijo(V(...LLEGAN)), alto: 14.5, giro: -0.1, alza: 0.3, fov: 36, libre: true }, { t: 49, a: fijo(V(...TECHOS)), alto: 24, giro: 0.1, alza: 0.24, fov: 36, libre: true },
      ],
    };
  },
};
