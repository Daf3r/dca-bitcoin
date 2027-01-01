// (813) Qué se mira en cada toma de la tele, en qué orden y desde qué lado (tomas.js busca por dónde pasar). Una idea sirve para los tres mapas si dice qué busca y no dónde está: quien toca, el fuego, la torre
// más alta. Lo que sí es de un sitio va en tomas-lugares.js, uno por mapa. `null`: ahora no hay nada que contar, y la tele sigue con lo suyo.
import * as T from 'three';
import { FOGATA } from './fogata.js';
import { PISO } from './pueblo.js';
import { altura } from './terreno.js';
import { llegaDesde } from './cede.js';
import { TOMA } from './gestos.js';
import { ASOMA, CABINA, CANCION, CASAS, GLOBO, HILERA, LIBRERIA, LLEGAN, LUNA, PASA_EL_TREN, SUBIO, NOCHE, TECHOS, TORRE } from './tomas-lugares.js';
import { delante, reparte } from './reparto-tele.js';
import { manta } from './manta-tele.js';
import { pausa } from './tapado.js';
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
const OYE_GRANDE = [[1.5, 3.7], [-1.5, 3.7], [-1.35, 6], [1.35, 6], [-1.4, 7.6], [1.4, 7.6]], OYE_NINO = [[1.25, 3.4], [-1.25, 3.4], ...OYE_GRANDE];
/**
 * Quiénes se acercan a oír al que toca: hasta tres, los más cercanos, a sus lados y sin taparlo. Salen caminando ya, y vuelven solos a lo suyo. Devuelve cómo van a quedar.
 * @param {any} q @param {{ gente: any[], hermanos: Set<any>, tapa: any, visitas: any }} h
 */
function seAcercan(q, { gente, hermanos, tapa, visitas }) {
  /** @type {any[]} */
  const l = [], lado = deCara(q), ancho = (/** @type {any} */ k) => k.x * cos(lado) - k.z * sin(lado), frente = [q.x + sin(q.g) * 2.6, q.z + cos(q.g) * 2.6], lejos = (/** @type {any} */ w) => hypot(w.x - q.x, w.z - q.z);
  for (const w of gente.filter((k) => k !== q && k.quien !== 'tu' && !hermanos.has(k.s) && (lejos(k) > 5 || k.s.ronda) && lejos(k) < 28 && visitas.puede(k.s)).sort((a, b) => lejos(a) - lejos(b))) {
    if (l.length > 2) break;
    for (const [a, d] of w.alto < 3 ? OYE_NINO : OYE_GRANDE) {
      const x = q.x + sin(q.g + a) * d, z = q.z + cos(q.g + a) * d;
      if (!tapa.libre(V(x, q.y + 1.3, z), 0.8) || [...gente.filter((k) => k !== w && k.anda < 0.1), ...l].some((k) => hypot(k.x - x, k.z - z) < 2.3)) continue;
      // Ni detrás de otro, visto desde donde se le ve la cara al que toca: vendría para que no se le viera. (816)
      if ([...gente.filter((k) => k !== w && k.anda < 0.1 && lejos(k) < 9), ...l].some((k) => abs(ancho(k) - ancho({ x, z })) < 0.3 * (k.alto + w.alto))) continue;
      const i = l.length, gesto = (/** @type {number} */ u) => alCompas(u, i, q.s.afina ?? 0);
      if (![0, 1, 2, 3, 4, 5, 6].some((mas) => visitas.manda(w.s, [x, z], frente, gesto, 1.5 + i * 0.7 + mas) !== null)) continue; // si alguien se le cruza, sale un poco después
      l.push({ ...w, x, z, y: q.y, anda: 0, g: atan2(frente[0] - x, frente[1] - z) });
      break;
    }
  }
  return l;
}
/** Los segundos que pasan desde que se piden hasta que la cámara llega. */
const VUELO = 6;
/** Se mece al compás del que toca; cuando la canción se acaba y él afina (`k`), aplaude. */
const alCompas = (/** @type {number} */ u, /** @type {number} */ i, /** @type {number} */ k) => { const m = 0.24 + 0.24 * sin(u * 7.2 + i), mano = { capas: [[TOMA.junta, k], [TOMA.abre, k * m]] }; return { mece: 1.5 * (1 - 0.6 * k) * sin(u * 2.6 + i * 0.5), ladea: 0.1 * sin(u * 2.6 + i * 0.5 - 0.5), ...(k > 0.01 && { manos: [mano, mano] }) }; };
/** De 0 a 1 entre a y b, y de vuelta entre c y d. */
const entre = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ c, /** @type {number} */ d, /** @type {number} */ t) => paso(a, b, t) * (1 - paso(c, d, t));
const { abs, hypot, atan2, cos, sign, sin, max, min, PI } = Math, V = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => new T.Vector3(x, y, z), fijo = (/** @type {T.Vector3} */ p) => () => p;
/** Un punto de alguien, a tanto de su alto; se mueve con él. */
const de = (/** @type {any} */ q, k = 0.55) => () => { const m = q.s.obj.matrixWorld.elements; return V(m[12], m[13] + q.alto * k, m[14]); };
const corto = (/** @type {number} */ a) => atan2(sin(a), cos(a));
/** El lado desde el que se le ve la cara sin salirse mucho del sur, que es de donde viene la cámara. */
const deCara = (/** @type {any} */ q, mas = 0) => max(-1.5, min(1.5, corto(q.g + mas)));

/**
 * @typedef {{ gente: any[], hay: () => any[], casas: { espera: () => void, salen: () => void }, hermanos: Set<any>, v: any, tapa: any, vidrios: any, visitas: any, manos: (q: any) => () => T.Vector3 }} Hay
 * @typedef {{ dura: number, pasos: import('./tomas.js').Mirada[], gente?: any[], viene?: (t: number) => any[], cada?: (t: number, dt: number) => void, con?: string[], quienes?: any[], sigue?: any, en?: () => number }} Toma
 */
/** @type {Record<string, (h: Hay) => Toma | null>} */
export const GUION = {
  /** La canción de la plaza: las patitas en las cuerdas, y quienes la oyen, que se acercan caminando, se mecen con ella y al final vuelven a lo suyo. En cada mapa se entra distinto. */
  cancion({ gente, hermanos, manos, v, tapa, visitas }) {
    const q = gente.find((w) => w.s.toca && !hermanos.has(w.s) && w.anda < 0.1);
    if (!q || v.farolero) return null; // (816) con el farolero de ronda no: cruza la plaza entera, y pasaría por delante o pegado a la cámara
    const vienen = seAcercan(q, { gente, hermanos, tapa, visitas }), cerca = gente.filter((w) => w !== q && !hermanos.has(w.s) && !vienen.some((k) => k.s === w.s) && w.s.anda1 && hypot(w.x - q.x, w.z - q.z) < 7 && w.anda < 0.05);
    if (vienen.length + cerca.length < 1) return null;
    // De los que oyen se mira de cerca al primero que llega; si se queda lejos (la fuente en medio), al que tiene más al lado, y a los dos juntos: con el otro, él se quedaba fuera del cuadro. (816)
    // Se busca el camino con cada quien donde va a estar, y sin ponerse por donde vienen.
    const de0 = v.reloj, viene = (/** @type {number} */ t) => vienen.flatMap((k) => { const p = visitas.donde(k.s, de0 + VUELO + t); return p ? [{ ...k, ...p }] : []; });
    const estan = gente.map((w) => vienen.find((k) => k.s === w.s) ?? w), oyen = [...vienen, ...cerca], de1 = (/** @type {any} */ w) => hypot(w.x - q.x, w.z - q.z), junto = de1(oyen[0]) < 5, o = junto ? oyen[0] : oyen.reduce((n, w) => (de1(w) < de1(n) ? w : n)), g = deCara(q), m = manos(q), quieto = (/** @type {any} */ w, k = 0.6) => fijo(V(w.x, w.y + w.alto * k, w.z)), x = oyen.reduce((n, w) => n + w.x, q.x) / (oyen.length + 1), z = oyen.reduce((n, w) => n + w.z, q.z) / (oyen.length + 1);
    const cuerpo = (/** @type {number} */ t, dg = 0.1) => ({ t, a: de(q, 0.6), alto: 7.4, giro: g + dg, alza: 0.1, corre: 0.24, ve: [q] }), cuerdas = (/** @type {number} */ t, dg = 0.1, alto = 2.5) => ({ t, a: m, alto, giro: g + dg, alza: 0.14, corre: 0.16, pega: 2.4, pared: true, detalle: [q] });
    const oye = (/** @type {number} */ t) => (junto ? { t, salta: true, a: quieto(o, 0.66), alto: o.alto * 1.5, giro: mezcla(o.g, g, 0.35), alza: 0.06, corre: 0.22, ve: [o], detalle: [q] } : { t, salta: true, a: quieto(o, 0.66), alto: 5, giro: g - 0.35 * sign((o.x - q.x) * cos(g) - (o.z - q.z) * sin(g)), alza: 0.06, ve: [o, q] }), juntos = (/** @type {number} */ t, /** @type {number} */ alto, /** @type {number} */ alza, dg = 0) => ({ t, a: fijo(V(x, q.y + 1.8, z)), alto, giro: g + dg, alza, corre: 0.12, ve: [q, ...oyen] });
    return {
      dura: 46, con: [q.quien, ...oyen.map((w) => w.quien)], quienes: [q.s], sigue: q.s, gente: estan, viene,
      cada(t) {
        visitas.quedense();
        for (const w of cerca) { w.s.oye ??= { k: 0, hasta: 0 }; if (t > 1) w.s.oye.hasta = v.reloj + 0.5; }
      },
      // A las patitas se va un momento; lo demás, con la cara entera.
      pasos: CANCION === 'cuerdas' ? [cuerdas(0, -0.12, 2.9), cuerpo(5), cuerpo(18, 0.24), oye(30), juntos(46, 9, 0.12)]
        : CANCION === 'gente' ? [juntos(0, 13, 0.2, -0.3), oye(12), cuerpo(21, -0.1), cuerpo(25, -0.06), cuerdas(29, 0, 3.2), cuerpo(33.5, 0.2), juntos(46, 9.5, 0.12, 0.2)]
          : [juntos(0, 17, 0.3), cuerpo(11), cuerpo(16), cuerdas(20, 0.1, 2.9), cuerpo(24.5, 0.2), oye(35), juntos(46, 9, 0.1)],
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
    const g = v.gato;
    if (!g || v.llueve > 0.2) return null;
    // Por dónde va a andar no se sabe: se le sigue como en «Un rato con…» (acompana.js), que mira lo que viene y le da la vuelta antes. Desde el sur, con las casas detrás; la de «Seguir al gato» (560) va a ras de suelo, y en la tele se llenaba de espaldas y de cielo.
    const BOCA = [-36.7, 95.4], rumbo = new T.Vector3(), M = new T.Matrix4(), s = { obj: { get matrixWorld() { return M.setPosition(...donde()); } } };
    // Mientras deja lo que hacía, y hasta que sale del callejón, se mira por dónde va a asomar.
    const sale = () => g.fase !== 'pasea', donde = () => { const { x, y, z } = g.va; return sale() ? V(BOCA[0], PISO, BOCA[1]) : V(x, y, max(z, BOCA[1])); };
    g.anda(v.reloj, v.reloj + 9);
    return {
      dura: 36, con: ['gato'], pasos: [], cada: () => g.anda(v.reloj, v.reloj + 2),
      propia: { s, como: { abarca: 5.8, lente: 38, sur: 2, evita: () => (sale() ? v.escondido : null) }, q: () => { const { ry, v: va } = g.va, p = donde(), k = sale() ? 0 : va; return { s, quien: 'gato', x: p.x, y: p.y, z: p.z, alto: 1.75, g: ry, anda: k, mueve: 0.3, vivo: 1, rumbo: rumbo.set(sin(ry) * k, 0, cos(ry) * k), en: (/** @type {number} */ w) => { const [x, z] = sale() ? BOCA : g.ira(w); return [x, max(z, BOCA[1])]; } }; } },
    };
  },
  /** El valle sale de la neblina: la torre, que asoma sola; los techos de las casas, con ella entre una y otra; la plaza, donde la gente anda con ella por las rodillas, y al final el valle entero, limpio. Mientras, se levanta lo que se iba a levantar en el rato que sigue. */
  neblina({ v }) {
    const hay = v.neblina;
    if (!(hay > 0.35)) return null;
    const [X, Y, Z] = TECHOS;
    return {
      dura: 50, con: [],
      // Mientras se vuela hasta aquí sube hasta los aleros; y no se levanta hasta que se ve a la gente.
      cada: (t) => v.adelanta({ neblina: hay * (1 - 0.6 * paso(36, 48, t)), manto: 1 - 0.3 * paso(20, 30, t) - 0.7 * paso(34, 46, t) }),
      pasos: [
        { t: 0, a: fijo(V(...TORRE)), alto: 15, giro: 0.5, alza: 0.07, corre: -0.16, pega: 3.5 },
        { t: 9, a: fijo(V(TORRE[0] + 2, TORRE[1] - 0.6, TORRE[2])), alto: 16, giro: 0.42, alza: 0.1, corre: -0.12, libre: true, firme: true },
        { t: 16, a: fijo(V(...HILERA)), alto: 13, giro: -0.42, alza: 0.2, libre: true, firme: true },
        { t: 20.5, a: fijo(V(HILERA[0] + 2.5, HILERA[1], HILERA[2])), alto: 13.5, giro: -0.38, alza: 0.2, libre: true, firme: true },
        // De ahí a la plaza, despacio y por arriba de la iglesia.
        { t: 26, a: fijo(V(mezcla(HILERA[0], X, 0.45), 5.6, 86)), alto: 19, giro: -0.16, alza: 0.32, fov: 36, libre: true, firme: true },
        { t: 32, a: fijo(V(X - 2, Y, Z)), alto: 23, giro: 0.04, alza: 0.24, fov: 36, libre: true },
        { t: 39, a: fijo(V(X + 2, Y, Z)), alto: 24, giro: 0.02, alza: 0.22, fov: 36, libre: true },
        { t: 50, a: fijo(V(-12, 13, 66)), alto: 52, giro: 0.06, alza: 0.1, fov: 38, libre: true, firme: true },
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
        // A la primera se baja por la esquina, que enfrente tiene el techo de la otra; y a la otra, siempre por delante.
        en(0, a, 8.6, 1.2, { ...arriba, giro: -0.42 }), en(5.5, a, 3.5, 0.1, { firme: true, giro: -0.06 }), ...(A.humo ? [en(13, a, 8.6, 2.2, { alza: 0.03, corre: 0.3, giro: -0.3 })] : [en(10.5, a, 3.7, 0.1, { giro: -0.1 }), en(15, a, 8.6, 1.2, { ...arriba, giro: -0.42 })]),
        en(18, b, 9.4, 1.2, { ...arriba, alza: 0.42 }), en(21.5, b, 3.7, 0.1, { firme: true }), en(28, b, B.humo ? 8.4 : 3.5, B.humo ? 2 : 0.1, { corre: 0.3 }),
        // A la plaza se llega por encima de los faroles, y se acaba con ella entera.
        { t: 33, a: fijo(V(-55, 4, 97)), alto: 15, giro: -0.05, alza: 0.4, libre: true, fija: true }, { t: 38.5, a: fijo(V(...LLEGAN)), alto: 14.5, giro: -0.1, alza: 0.3, fov: 36, libre: true }, { t: 49, a: fijo(V(...TECHOS)), alto: 24, giro: 0.1, alza: 0.24, fov: 36, libre: true },
      ],
    };
  },
  /** (815) Una mañana de pesca: la laguna, el lance, la boya que se hunde, y lo que sale: primero una bota y después uno de verdad, que al final vuelve al agua. Es la misma pesca de la laguna (pesca.js), con lo que pica ya contado. */
  pesca({ v, gente }) {
    const q = gente.find((/** @type {any} */ w) => w.quien === 'pescador');
    if (!q || !v.pesca.libre || hypot(q.x - 38.7, q.z - 95.6) > 2) return null;
    const jornada = [['lanza', 1], ['espera', 3.4], ['tantea', 1.7], ['muerde', 1.2], ['sale', 4.4, 'bota'], ['lista', 0.9], ['lanza', 1], ['espera', 4.4], ['tantea', 2.1], ['muerde', 1.5], ['sale', 4.4, 'guapote'], ['fin', 9]];
    let va = -1, visto = -9;
    /** @type {any} */
    const j = {
      fase: 'lista', u: 0, dura: 1e9, queda: 60, lado: 0.35, llega: 0.7, pieza: '', saco: [], nuevas: [], toca: () => false, acaba() {},
      pasa(/** @type {number} */ dt) {
        if (v.reloj - visto > 0.8) { v.pesca.pon(null); return; } // la tele se fue a otra cosa: suelta la caña
        j.u += dt;
        if (j.u >= j.dura) sigue();
      },
    };
    const sigue = () => { const n = jornada[++va]; if (!n) { v.pesca.pon(null); return; } if (n[2]) { j.pieza = n[2]; j.saco.push(n[2]); } if (n[0] === 'lanza') j.lado = va ? 0.7 : 0.3; Object.assign(j, { fase: n[0], u: 0, dura: n[1] }); };
    const cara = () => V(q.x + 0.1, q.y + 2.5, q.z + 0.4), boya = V(38.3, 1.8, 98.5), G = -0.62;
    return {
      dura: 43, con: ['pescador'],
      cada(t) { visto = v.reloj; if (t > 2 && va < 0) { v.pesca.pon(j); sigue(); } },
      pasos: [
        { t: 0, a: fijo(V(35.4, 2.2, 96)), alto: 11.5, giro: -0.42, alza: 0.17, fov: 36, libre: true }, { t: 6.5, a: fijo(boya), alto: 6, giro: G, alza: 0.2, corre: 0.1, libre: true, pega: 3 },
        { t: 9.2, a: fijo(V(38.6, 2.8, 97)), alto: 6.8, giro: G, alza: 0.12, corre: 0.08, libre: true, pega: 3 }, { t: 14, a: cara, alto: 4.9, giro: G, alza: 0.06, corre: 0.14, sube: 0.1, ve: [q], pega: 2.4 },
        { t: 20, a: fijo(V(38, 1.8, 98)), alto: 5.6, giro: G + 0.24, alza: 0.18, corre: 0.1, libre: true, pega: 3 }, { t: 26.5, a: cara, alto: 5.2, giro: G + 0.1, alza: 0.06, corre: 0.14, sube: 0.1, ve: [q], pega: 2.4 },
        { t: 33, a: fijo(V(39.4, 2, 97)), alto: 7.4, giro: G + 0.2, alza: 0.14, fov: 34, libre: true, pega: 3 }, { t: 43, a: fijo(V(35.4, 3, 95)), alto: 14, giro: -0.4, alza: 0.17, fov: 36, libre: true },
      ],
    };
  },
  /** (815) De una casa a otra por la calle de atrás, con la luz prendida: alguien lee y se le cierran los ojos; alguien pasa de una ventana a la otra con lo que sacó del horno; y alguien se asoma, da las buenas noches, corre la cortina y apaga. */
  ventanas({ v, vidrios }) {
    const [a, b0, b1, c] = NOCHE.map(cercaDe);
    if (!a || !b0 || !b1 || !c || v.apagon) return null;
    const hace = {
      lee: (/** @type {number} */ t) => { const cae = entre(7.2, 8.6, 8.8, 9.1, t); return { luz: 1, x: 0.05, gorro: LLEVA.mono, libro: 1, baja: 0.45 + 0.1 * sin(t * 1.3) + 0.8 * cae, brazo: 0.5 * entre(3.4, 3.8, 4.1, 4.6, t), lado: 0.05 * sin(t * 0.9), boca: 0.9 * entre(5.4, 5.9, 6.6, 7, t), abre: 1 }; },
      pasa: (/** @type {number} */ t, /** @type {boolean} */ queda) => { const k = paso(0, 3.6, t), q = entre(0, 0.3, 3.3, 3.6, t) * sin(t * 7.2); return { luz: 1, x: queda ? -1.7 + 1.65 * k : -1.7 + 3.5 * k, gorro: LLEVA.cocina, brazo: queda ? 1.2 + 0.8 * entre(3.8, 4.4, 7.6, 8.2, t) : 1.2, baja: -0.25 * abs(q), lado: 0.06 * q + (queda ? 0.12 * sin((t - 4) * 4.4) * entre(4.2, 4.8, 7.2, 7.8, t) : 0), abre: 1 }; },
      apaga: (/** @type {number} */ t) => ({ luz: 1, x: -1.6 * (1 - paso(0, 1.8, t)), gorro: LLEVA.dormir, brazo: entre(3.6, 4.1, 5.6, 6.1, t) * (0.8 + 0.24 * sin(t * 8)) + 1.5 * entre(6.2, 6.7, 7.6, 8, t), boca: entre(1.9, 2.4, 3, 3.5, t), lado: 0.06 * sin(t * 4) * entre(3.6, 4.1, 5.6, 6.1, t), abre: mezcla(1, -0.45, paso(6.6, 7.7, t)), apaga: paso(9, 9.12, t) }),
    };
    const en = (/** @type {number} */ t, /** @type {T.Vector3} */ p, /** @type {number} */ alto, mas = {}) => ({ t, a: fijo(p.clone().setY(p.y + 0.15)), alto, giro: 0.14, alza: 0.05, corre: 0.14, pega: 1.6, pared: true, ...mas }), medio = b0.p.clone().lerp(b1.p, 0.5);
    // La que está en el tejado se mira de frente y de cerca, por encima del alero.
    const suya = c.p.y > 4.5 ? { fija: true, libre: true, pared: false, alza: 0.02, corre: 0.04, giro: atan2(c.n.x, c.n.z) } : {};
    // Cuánto se tarda de una a otra: según lo lejos que estén.
    const lejos = a.p.distanceTo(medio), T1 = 9 + max(4.4, lejos / 4.6), T2 = T1 + 9.5, T3 = T2 + max(2.6, medio.distanceTo(c.p) / 3.4);
    // Si la que sigue queda lejos, se pasa por encima de los árboles de la calle.
    const porArriba = lejos > 14 ? [[0.36, 0.3, 6.4], [0.68, 0.85, 5.4]].map(([k, q, alto]) => en(mezcla(9, T1, k), a.p.clone().lerp(medio, q), alto, { alza: 0.42, libre: true })) : [];
    return {
      dura: T3 + 20.5, con: [],
      cada(t) { vidrios.pon(a, hace.lee(t)); vidrios.pon(b0, hace.pasa(t - T1 - 0.2, false)); vidrios.pon(b1, hace.pasa(t - T1 - 2.8, true)); vidrios.pon(c, hace.apaga(t - T3 + 0.6)); },
      pasos: [en(0, a.p, 4.6, { giro: -0.3 }), en(9, a.p, 2.7, { firme: true }), ...porArriba, en(T1, medio, 4.6, { corre: 0.1, giro: 0.18 }), en(T2, medio, 4.3, { corre: 0.1, giro: 0.04 }), en(T3, c.p, 3.8, suya), en(T3 + 9.2, c.p, 2.8, { firme: true, ...suya }), { t: T3 + 20.5, a: fijo(V(c.p.x + 5, 8.5, c.p.z)), alto: 25, giro: -0.1, alza: c.p.y > 4.5 ? 0.18 : 0.13, fov: 38, libre: true }],
    };
  },
  /** (815) Buenas noches: las ventanas que quedaban se apagan una por una. Quien corre la cortina es el mismo de la casa que despierta al alba («Casa por casa»), y la última es la de la librería. Queda el valle, con sus faroles y sus estrellas. */
  buenasNoches({ v, vidrios }) {
    const w = cercaDe(CASAS[1].de);
    if (!w) return null;
    const [x, y, z] = LIBRERIA, giro = atan2(w.n.x, w.n.z) * 0.6 + 0.12, en = (/** @type {number} */ t, /** @type {number} */ alto, sube = 0.15, mas = {}) => ({ t, a: fijo(w.p.clone().setY(w.p.y + sube)), alto, giro, alza: 0.05, corre: 0.12, pega: 1.6, pared: true, ...mas });
    return {
      dura: 55, con: [],
      cada(t) {
        v.adelanta({ ventanas: 0.375 * (1 - paso(2, 30, t)), maestra: 1 - paso(39.5, 39.65, t) });
        const k = t - 10, va = entre(0, 0.3, 1.6, 1.9, k) * sin(k * 7.5);
        vidrios.pon(w, { luz: paso(0, 1, t), x: -1.6 * (1 - paso(0, 1.9, k)), gorro: LLEVA.dormir, boca: entre(2.2, 2.8, 3.5, 4, k), brazo: entre(4.2, 4.6, 5.8, 6.2, k) * (0.8 + 0.24 * sin(k * 8)) + 1.5 * entre(6.4, 6.8, 7.7, 8.1, k), lado: 0.06 * va + 0.06 * sin(k * 4) * entre(4.2, 4.6, 5.8, 6.2, k), baja: -0.25 * abs(va), abre: mezcla(1, -0.45, paso(6.7, 7.8, k)), apaga: paso(9, 9.12, k) });
      },
      pasos: [
        { t: 0, a: fijo(V(...TECHOS)), alto: 25, giro: 0.06, alza: 0.26, fov: 36, libre: true },
        en(8, 9.8, 1.2, { alza: 0.42, corre: -0.24, pared: false, libre: true, fija: true }), en(11.5, 3.7, 0.1, { firme: true }), en(19.6, 2.9, 0.1, { firme: true }),
        // Por encima de los faroles, mientras se van apagando las demás.
        { t: 27, a: fijo(V(-46, 4, 97)), alto: 16, giro: -0.05, alza: 0.36, libre: true, fija: true }, { t: 31.5, a: fijo(V(-30, 3.6, 96)), alto: 14.5, giro: -0.03, alza: 0.38, libre: true, fija: true },
        { t: 35, a: fijo(V(x - 0.7, y - 0.3, z)), alto: 6.7, giro: -0.01, alza: 0.25, fov: 34, libre: true, fija: true }, { t: 42, a: fijo(V(x - 0.7, y - 0.3, z)), alto: 6.2, giro: 0.04, alza: 0.23, fov: 34, libre: true, fija: true },
        { t: 55, a: fijo(V(-22, 15, 72)), alto: 50, giro: -0.06, alza: 0.08, fov: 38, libre: true },
      ],
    };
  },
  /** (815) Un viaje en la cabina: la cámara va a su lado, del lado de la ventana a la que se asoma quien viaja. Se le ve la cara, detrás pasan los pinos, a mitad del cable se saluda con los de la otra, y al final se abre hasta que se ve por dónde va. De subida es el mismo camino, al revés. */
  cabina({ v }) {
    const c = v.cabina;
    if (!c?.anda) return null;
    // Los segundos de CABINA se cuentan desde que sale de arriba; todo el cable son 34.
    const { en, falta } = c.viaje(), sube = en === 'abajo' || en === 'baja', w0 = CABINA[0][0], w1 = CABINA[CABINA.length - 1][0], entra = sube ? 34 - w1 : w0;
    // Falta para que salga la próxima vez; si no da tiempo de llegar, a la siguiente.
    let sale = en === 'arriba' || en === 'abajo' ? falta : falta + 6, va = sube;
    if (sale + entra < 7) { sale += 40; va = !va; }
    const tarda = sale + (va ? 34 - w1 : w0), arranca = v.reloj + tarda, P = new T.Vector3(), alto = (/** @type {T.Vector3} */ p) => { p.y -= 2.4; return p; }, cara = c.cuerpo.rotation.y + ASOMA[2];
    const pasos = CABINA.map(([w, H, g, alza, fov, corre]) => { const t = va ? w1 - w : w - w0; return { t, a: () => alto(P.copy(c.cuerpo.position)), sera: alto(c.estara(tarda + t, new T.Vector3())).clone(), alto: H, giro: cara + g, alza, fov, corre, sube: 0.06, libre: true, aire: true }; }); // el cable no cambia de lugar: por dónde cabe la cámara ya está medido (tests/tomas_tele.mjs)
    return { dura: w1 - w0, con: ['teleferico'], en: () => arranca - v.reloj, cada: () => c.acompana(v.reloj, ASOMA), pasos: va ? pasos.reverse() : pasos };
  },
  /** (819) La primera hornada: el humo de la panadería, la puerta por la que sale la panadera con la canasta, y la plaza, donde ya la esperan: alguien prueba el pan y el pueblo amanece. */
  hornada({ gente, hermanos, v, visitas }) {
    const q = gente.find((w) => w.quien === 'panadera');
    if (!q || !visitas.puede(q.s)) return null;
    const P = [-32.9, 95.9], sale = 13.6, vuelve = v.reloj + VUELO + sale, huele = (/** @type {number} */ u) => { const w = u - v0, k = entre(3, 3.8, 5.4, 6.2, w % 9); return { cielo: 0.26 * k, mece: 0.35 * sin(u * 1.5), ladea: 0.05 * sin(u * 0.8), ofrece: entre(6.2, 6.9, 8.3, 9, w % 9) }; };
    let v0 = 0;
    const tarda = visitas.manda(q.s, P, [P[0] + 0.3, P[1] + 6], huele);
    if (tarda === null) return null;
    v0 = v.reloj + tarda;
    const ella = { ...q, x: P[0], z: P[1], g: 0.05, anda: 0 }, cerca = gente.filter((w) => w !== q && !hermanos.has(w.s) && w.anda < 0.05 && hypot(w.x - q.x, w.z - q.z) < 9 && cos(w.g) > 0.3), dist = (/** @type {any} */ w) => hypot(w.x - q.x, w.z - q.z), lado = [...cerca].sort((a, b) => dist(a) - dist(b)).slice(0, 2), come = cerca.filter((w) => w.alto < 3).sort((a, b) => dist(a) - dist(b))[0] ?? lado[0];
    if (!come) return null;
    const x = lado.reduce((n, w) => n + w.x, q.x) / (lado.length + 1), z = lado.reduce((n, w) => n + w.z, q.z) / (lado.length + 1);
    /** Un poco a un lado o al otro, hasta que los chicos no le queden delante de la canasta. */
    const despeja = (/** @type {number} */ g) => g + ([0, 0.15, -0.15, 0.3, -0.3, 0.45, -0.45, 0.6, -0.6].find((m) => !cerca.some((w) => delante(w, q.x, q.z, g + m, 1.15))) ?? 0);
    return {
      dura: 44, con: ['panadera', ...lado.map((w) => w.quien), come.quien], gente: gente.map((w) => (w === q ? ella : w)),
      cada() { if (v.reloj < vuelve) visitas.quedense(); },
      pasos: [
        { t: 0, a: fijo(V(-31.9, 8.6, 91)), alto: 9.4, giro: -0.24, alza: -0.02, fov: 34, corre: 0.12, libre: true, pega: 4 },
        // Por encima de los que esperan: así se ven la puerta, la canasta y a quién se la trae; y luego de cerca, las patitas y el pan que huele.
        { t: 7.6, a: de(q, 0.6), sera: V(P[0], q.y + 2.1, P[1]), alto: 6.6, giro: 0.1, alza: 0.34, corre: 0.1, ve: [ella], pega: 2.6 }, { t: 14.2, a: de(q, 0.5), sera: V(P[0], q.y + 1.75, P[1]), alto: 4.1, fov: 21, giro: 0.05, alza: 0.32, corre: 0.08, detalle: [ella], pega: 2.6 },
        { t: 21, a: fijo(V(x, q.y + 1.9, z)), alto: 8, giro: despeja(deCara(q) * 0.5 + 0.06), alza: 0.12, corre: 0.06, ve: [q, ...lado] },
        { t: 29.5, a: de(come, 0.62), alto: come.alto * 1.7, giro: despeja(deCara(come)), alza: 0.06, corre: 0.18, ve: [come, q] },
        { t: 44, a: fijo(V(-32, 6.2, 97)), alto: 20, giro: 0.1, alza: 0.08, fov: 36, libre: true, firme: true },
      ],
    };
  },
  /** (819) El cartero en su reparto: va de un vecino a otro y a cada uno le da su carta. Se le acompaña de cuerpo entero por la plaza y, cuando la da, se mira a los dos de cerca. */
  async reparto(h) {
    const { gente, v, visitas } = h, q = gente.find((w) => w.quien === 'cartero');
    if (!q || v.cartero?.horas) return null;
    // Si ahora no hay a quién dársela sin estorbos, se le dan unos segundos a la plaza.
    let va = await reparte(q, h);
    for (let vez = 0; vez < 3 && !va && !v.apagado; vez++) { await pausa(v, 2.5); va = await reparte(q, { ...h, gente: h.hay() }); }
    if (!va) return null;
    // Los segundos de la toma, desde que se llega.
    const { l, horas, sale } = va, de0 = max(v.reloj + VUELO, sale + 0.8), T1 = horas.map((u) => u - de0), dura = T1[T1.length - 1] + 11.5;
    /** @type {import('./tomas.js').Mirada[]} */
    const p0 = visitas.donde(q.s, de0) ?? q, pasos = [{ t: 0, a: de(q, 0.6), sera: V(p0.x, q.y + 2, p0.z), alto: 13, giro: -0.12, alza: 0.17, fov: 34, corre: 0.12, libre: true, ve: [{ ...q, ...(visitas.donde(q.s, de0 + 1.2) ?? {}) }] }];
    l.forEach(({ w, x, z, g, lado: giro, detras }, i) => {
      const el = { ...q, x, z, g, anda: 0 }, a = fijo(V((x + w.x) / 2, w.y + 1.95, (z + w.z) / 2)), en = T1[i];
      // Si al irse se iba a perder detrás de quien la recibió, se le mira desde más arriba.
      const sube = i > 0 && l[i - 1].detras;
      if (i) { const u = sube ? T1[i - 1] + 6.6 : (T1[i - 1] + 5 + en) / 2, p = visitas.donde(q.s, de0 + u) ?? el; pasos.push({ t: u, a: de(q, 0.58), sera: V(p.x, q.y + 2, p.z), alto: 8.8, giro: giro * 0.5, alza: sube ? 0.55 : 0.14, corre: 0.1, libre: true }); }
      pasos.push({ t: en - 0.4, a, alto: 7.2, giro: giro + 0.1, alza: 0.09, corre: 0.06, ve: [el, w] }, { t: en + 4.6, a, alto: 6.6, giro: giro - 0.06, alza: detras ? 0.34 : 0.07, corre: 0.06, ve: [el, w] });
    });
    // La plaza entera, con él todavía en el cuadro.
    const fin = l[l.length - 1];
    pasos.push({ t: dura, a: fijo(V(min(fin.x + 8, max(fin.x - 8, -34)), 4.4, 101)), alto: 19, giro: 0.06, alza: 0.2, fov: 36, libre: true });
    const se = (/** @type {number} */ t) => { const p = visitas.donde(q.s, de0 + t); return p ? [{ ...q, ...p }] : []; };
    return {
      dura, con: ['cartero', ...l.map(({ w }) => w.quien)], en: () => de0 - v.reloj, gente: h.hay().map((w) => (w.s === q.s ? { ...q, x: l[0].x, z: l[0].z, g: l[0].g, anda: 0 } : w)), viene: se,
      cada(t) { if (t < dura - 0.5) visitas.quedense(); },
      pasos,
    };
  },
  /** (819) La manta en el telar: una franja por cada semana, en la plaza. */
  telar: manta,
  /** (819) Un paseo en globo: la cámara vuela a su lado y se les ve la cara a los dos, con el pueblo cada vez más abajo; se aleja para que quepa entero y se acerca cuando saludan. La vuelta dura seis minutos: se cuenta el tramo que esté por empezar (el que despega, el de la plaza, el del lago, el de la montaña o el que baja). */
  globo({ v }) {
    const g = v.globo && v.elGlobo;
    if (!g) return null;
    // Cuánto falta para cada tramo: que dé tiempo de llegar.
    const [falta, tramo] = GLOBO.map((k) => /** @type {[number, number[][]]} */ ([(((k[0][0] - g.s - 9) % 360) + 360) % 360 + 9, k])).reduce((a, b) => (b[0] < a[0] ? b : a)), arranca = v.reloj + falta, w0 = tramo[0][0];
    const pasos = tramo.map(([w, alto, giro, alza, fov, corre, sube]) => ({ t: w - w0, a: () => { const p = g.grupo.position.clone(); p.y += 1.5; return p; }, sera: g.estara(falta + w - w0, new T.Vector3()).add(V(0, 1.5, 0)), alto, giro, alza, fov, corre, sube, libre: true, aire: true }));
    return { dura: tramo[tramo.length - 1][0] - w0, con: ['aeronauta', 'chiquitin'], en: () => arranca - v.reloj, pasos };
  },
  /** (815) La luna en el lago: primero su camino, que tiembla en el agua; la cámara alza la vista y ahí está ella, con el faro dando vueltas; y se corre por la orilla hasta que cabe todo, justo cuando pasa el tren de la noche con sus ventanas encendidas. */
  luna({ v }) {
    const { de, clara, hay } = v.luna, alta = Math.asin(de.y / de.length()), rumbo = atan2(de.x, -de.z), d = 60;
    if (!hay || clara < 0.3 || alta < SUBIO) return null; // antes de las ocho y media la tapan los cerros de la otra orilla
    // El tren asoma cuando la cámara ya se está corriendo; si falta poco, se espera al siguiente.
    const { falta } = v.tren(), sale = PASA_EL_TREN ? v.reloj + (falta < 17 ? falta + 64 : falta) - 16 : v.reloj;
    /** Desde `p`, mirando `lado` de donde está ella y `baja` por debajo del horizonte. */
    const ve = (/** @type {number} */ t, /** @type {number[]} */ p, /** @type {number} */ lado, /** @type {number} */ baja, /** @type {number} */ fov) => { const g = rumbo + lado; return { t, a: fijo(V(p[0] + sin(g) * cos(baja) * d, p[1] - sin(baja) * d, p[2] - cos(g) * cos(baja) * d)), alto: 2 * d * Math.tan((fov * PI) / 360), giro: -g, alza: baja, fov, corre: 0, libre: true, aire: true }; };
    return { dura: 36, con: [], en: () => sale - v.reloj, pasos: (typeof LUNA === 'function' ? /** @type {any} */ (LUNA)(rumbo, alta) : LUNA).map((/** @type {number[]} */ [t, x, y, z, lado, baja, fov]) => ve(t, [x, y, z], lado, baja, fov)) };
  },
};
