// (807) Adónde va la cámara de la tele: la regla, sin una línea de dibujo. El valle dice quién hace algo ahora, desde cuándo y hasta cuándo (valle3d/fuente/actos.js) y aquí se
// reparte el tiempo: la portada, los hermanos y Puppy, la plaza y sus vecinos, y lo demás. No hay nombres: a quien se añada mañana con algo que hacer se le va a ver igual.
// El Modo ambiental sigue con su propia regla (director-camara.js). La mueve tele-3d.js; la prueba, tests/director_camara.mjs. Con los mismos datos, el mismo plano.
import { FIESTA, interes, planoSiguiente } from './director-camara.js';

/**
 * @typedef {{ id: string, clase: string, viveza: number, lleva: number, falta: number, lugar?: string, recien?: number, plano?: any, lejos?: number, con?: string[], rato?: string, vuelve?: number }} Acto `lleva`, en segundos (negativo: aún no empieza);
 *   `falta`, `Infinity` si no se sabe; `recien`: hace cuánto se le vio por primera vez, si es alguien que llegó; `lejos`: los metros que hay de la cámara de ahora a la suya; `con`: quiénes salen, si se sabe; `rato`: a quién se acompaña (811), y a eso se sale siempre de la portada; `vuelve`: (941) en cuántos segundos se puede volver a ver, si no es lo de siempre
 * @typedef {import('./director-camara.js').Pasa & { actos: Acto[], este?: { viveza: number, cabe: boolean } | null, lejos?: (lugar: string) => number, pesca?: boolean }} PasaTele `este`: cómo va lo que se mira; `lejos`: los metros que hay hasta un lugar; `pesca`: si hay quien pesque en el muelle
 * @typedef {{ id: string, parte: string, lugar: string, desde: number, hasta: number, con?: string[] }} Visto lo que ya se vio, en segundos del reloj de la tele
 * @typedef {{ id: string, parte: string, lugar: string, segundos: number, calma: number, acto?: Acto }} Plano
 */
/** De cada cien segundos, cuántos toca a cada parte. */
const DIA = { casa: 30, hermanos: 36, plaza: 25, funcion: 3, otros: 11 }, EN_FIESTA = { casa: 27, hermanos: 12, plaza: 48, funcion: 5, otros: 8 }, NOCHE = { casa: 42, hermanos: 20, plaza: 17, funcion: 4, otros: 18 }, SE_FUERON = { casa: 28, hermanos: 14, plaza: 8, funcion: 6, otros: 44 };
/** Lo que se recuerda para repartir, y lo que tarda en volver a apetecer lo mismo, en segundos. */
const VENTANA = 1500, AL_ABRIR = 600, OLVIDA = 900;
/** (810) Un lugar o un grupo no vuelve antes de esto: en la PC la tele está puesta todo el día, y lo mismo dos veces en cinco minutos cansa. Si no hay otra cosa que ver, en la portada se espera hasta tantos segundos, y entonces lo que lleve más sin verse, nunca antes de tantos. Con fiesta en la plaza se vuelve a ella más seguido: es lo que pasa ese día. */
const NO_VUELVE = 600, ESPERA = 100, NI_ASI = 360, EN_LA_FIESTA = 150;
/** Lo que se queda en cada parte, con el vuelo incluido. */
const RATO = { casa: 40, hermanos: 78, plaza: 54, funcion: 58, otros: 42 };
/** Un rato con uno solo: más o menos; lo que dura de verdad lo dice él (valle3d/fuente/actos.js: `DURA`). */
const UN_RATO = 46;
/** La plaza entera, sin fiesta, casi no se mueve: con menos basta. */
const PLAZA_SOLA = 0.7;
/** Los segundos que tarda un vuelo tranquilo: con ellos se sale a tiempo para llegar cuando algo empieza. */
const VUELO = 7;
/** Hasta cuándo es novedad quien acaba de llegar. */
const RECIEN = 600;
/** Hasta cuánto se puede ir de un lugar a otro sin pasar por la portada, y cuánto tiempo sin ella: (816) mientras la cámara pasea no se ve ningún dato, así que se vuelve seguido, y con la vuelta son unos noventa. */
const CERCA = 62, SIN_CASA = 82;
/** Lo que solo se va a ver si hay quien haga algo ahí: la milpa con su faena, la escuela cuando se miden o pintan, la playa cuando el pueblo se fue a ella (`interes`). @type {Record<string, number>} */
const VACIOS = { milpa: 2, escuela: 2, playa: 2 };
/** Lo que se mira siempre de lejos: se va y se vuelve de la portada. */
const LEJOS = new Set(['tren', 'playa', 'orilla', 'cumbre', 'laguna', 'tu']);
const { exp, max, min } = Math;

/** De quién es cada cosa. Lo que no se conoce es de «otros», y se va a ver. @param {string} clase */
const parteDe = (clase) => ({ hermanos: 'hermanos', vecinos: 'plaza', plaza: 'plaza', funcion: 'funcion', casa: 'casa' })[clase] ?? 'otros';

/** Lo que toca a cada parte ahora, sumando uno. Lo que hoy no hay se reparte entre los demás, y lo de las historias que flotan (solo en el reino) es de la plaza. @param {PasaTele} d @returns {Record<string, number>} */
export function cuotas(d) {
  const w = interes(d), afuera = max(w.escuela, w.laguna, w.playa) > 2.3, noche = d.h >= 19, base = { ...(FIESTA.has(d.momento ?? '') || d.cohetes ? EN_FIESTA : afuera ? SE_FUERON : noche ? NOCHE : DIA) };
  const vivo = (/** @type {string} */ k) => max(0, ...d.actos.filter((a) => parteDe(a.clase) === k).map((a) => a.viveza));
  base.hermanos *= min(1, vivo('hermanos') * 1.12);
  if (!vivo('funcion')) { base.plaza += base.funcion; base.funcion = 0; }
  const casa = base.casa, resto = base.hermanos + base.plaza + base.funcion + base.otros, queda = 100 - casa;
  return { casa: casa / 100, ...Object.fromEntries(['hermanos', 'plaza', 'funcion', 'otros'].map((k) => [k, (base[/** @type {'casa'} */ (k)] / resto) * (queda / 100)])) };
}
/** @param {{ id: string, con?: string[] }} a */
const quienes = (a) => a.con ?? (a.id.startsWith('con:') ? a.id.slice(4).split('+') : null);
/** Si es lo mismo que ya se vio: el mismo rato, o casi los mismos juntos (`con:abuela+musico`), aunque se les mire en otro plano. @param {{ id: string, con?: string[] }} a @param {{ id: string, con?: string[] }} b */
function mismo(a, b) {
  const x = quienes(a), y = quienes(b);
  if (a.id === b.id || !x || !y) return a.id === b.id;
  return x.filter((k) => y.includes(k)).length * 2 > max(x.length, y.length);
}
/** Lo que cada parte lleva visto de lo que le toca: 0, nada; 1, lo suyo. @param {Record<string, number>} q @param {Visto[]} vistos @param {number} ahora */
function hecho(q, vistos, ahora) {
  const de = ahora - VENTANA, suma = Object.fromEntries(Object.keys(q).map((k) => [k, 0]));
  let todo = 0;
  for (const v of vistos) { const s = max(0, min(v.hasta, ahora) - max(v.desde, de)); suma[v.parte] = (suma[v.parte] ?? 0) + s; todo += s; }
  // Al abrir la tele aún no hay nada visto: lo que falta para los primeros minutos se supone bien repartido, y así no hay bandazos.
  const falta = max(0, AL_ABRIR - todo);
  return Object.fromEntries(Object.keys(q).map((k) => [k, q[k] > 0 ? (suma[k] + q[k] * falta) / (q[k] * (todo + falta)) : 9]));
}

/**
 * Adónde ir ahora, o `null` si toca seguir donde está.
 * @param {PasaTele} d lo que pasa @param {{ vistos: Visto[], ahora: number, toca: number }} e lo que ya se vio (el último es donde está, con `hasta` abierto), el reloj de la tele y los segundos que le tocan a este lugar
 * @returns {Plano | null}
 */
export function planoDeTele(d, { vistos, ahora, toca }) {
  const aqui = vistos.at(-1) ?? { id: 'casa', parte: 'casa', lugar: 'portada', desde: ahora, hasta: Infinity }, lleva = ahora - aqui.desde, enCasa = aqui.parte === 'casa', antes = vistos.map((v) => v.lugar);
  // De madrugada la tele descansa: de lejos y despacio, con la regla de siempre. Y al tren se le sale al encuentro igual que en ella.
  if (d.h >= 22 || d.h < 5) { const p = planoSiguiente(d, { antes, lleva, toca: enCasa ? toca : min(toca, SIN_CASA) }), k = p && (enCasa || lleva + p.segundos < SIN_CASA) ? p.lugar : 'portada'; return p && { ...p, lugar: k, segundos: k === 'portada' ? p.segundos : min(p.segundos, SIN_CASA), id: k === 'portada' ? 'casa' : k, parte: { portada: 'casa', plaza: 'plaza', cumbre: 'hermanos', tres: 'hermanos' }[k] ?? 'otros' }; }
  const hace = (/** @type {{ id: string, con?: string[] }} */ a) => { const v = vistos.findLast((x) => mismo(x, a)); return v ? ahora - min(v.hasta, ahora) : Infinity; };
  const tren = enCasa && planoSiguiente(d, { antes, lleva, toca: Infinity });
  if (tren && hace({ id: 'tren' }) >= NO_VUELVE) return { ...tren, id: 'tren', parte: 'otros' };
  const noche = d.h >= 19, calma = (/** @type {number} */ m) => (noche ? 5.2 : 4.2) * (m < 30 ? 1.15 : 1);
  /** El que se está mirando se acabó, se fue o dejó de hacer algo. */
  const sigue = d.actos.find((a) => a.id === aqui.id), acabado = !enCasa && lleva > VUELO + 4 && (d.este ? !d.este.cabe || d.este.viveza < 0.2 : Boolean(aqui.id.includes(':')) && !sigue);
  const q = cuotas(d), va = hecho(q, vistos, ahora);
  const nota = (/** @type {Acto} */ a) => {
    const p = parteDe(a.clase), empieza = a.lleva < 0 ? 0.35 : a.lleva < 12 ? 0.25 : 0;
    const nuevo = (a.recien ?? Infinity) < RECIEN && hace(a) === Infinity ? 0.7 : 0; // alguien que no estaba y llegó
    return 1.5 * (1 - va[p]) + a.viveza * 0.7 + empieza + nuevo - 1.1 * exp(-hace(a) / OLVIDA) - (p === aqui.parte && !enCasa ? 0.3 : 0);
  };
  const lejos = (/** @type {Acto} */ a) => a.lejos ?? (a.lugar && d.lejos?.(a.lugar)) ?? 99, suyo = (/** @type {string | undefined} */ k) => !k || k === 'acto' || k === 'tres'; // los que saben por dónde volar
  const cabe = (/** @type {Acto} */ a) => a.id !== aqui.id && q[parteDe(a.clase)] > 0 && a.falta > VUELO + 12 && a.lleva > -VUELO && (enCasa || (!LEJOS.has(aqui.lugar) && !LEJOS.has(a.lugar ?? '') && (suyo(aqui.lugar) || suyo(a.lugar)) && lejos(a) < CERCA));
  /** @type {Acto[]} */
  const w = /** @type {any} */ (interes(d)), sitios = ['tu', 'laguna', 'milpa', 'escuela', 'orilla', 'playa'].filter((k) => /** @type {any} */ (w)[k] > (VACIOS[k] ?? 0.12) && (k !== 'laguna' || noche || d.pesca !== false || w.laguna > 2)).map((k) => ({ id: k, clase: 'otros', lugar: k, viveza: min(1.6, /** @type {any} */ (w)[k] * 0.6), lleva: 60, falta: Infinity }));
  const plaza = { id: 'plaza', clase: 'plaza', lugar: 'plaza', viveza: FIESTA.has(d.momento ?? '') || d.cohetes ? 1.25 : d.lluvia && d.lluvia > 0.2 ? 0.9 : 0.62, lleva: 60, falta: Infinity };
  const fiesta = plaza.viveza > 1, todos = [...d.actos, plaza, ...sitios].filter(cabe), frescos = todos.filter((a) => hace(a) >= (a.vuelve ?? NO_VUELVE) || (fiesta && parteDe(a.clase) === 'plaza' && hace(a) >= EN_LA_FIESTA));
  // Sin nada nuevo que ver, se espera en la portada; si se alarga, lo que lleve más sin verse.
  const van = frescos.length || !enCasa || lleva < ESPERA ? frescos : todos.filter((a) => hace(a) >= NI_ASI).sort((x, y) => hace(y) - hace(x)).slice(0, 1);
  const mejor = van.map((a) => ({ a, n: nota(a) })).sort((x, y) => y.n - x.n || (x.a.id < y.a.id ? -1 : 1))[0];
  // Desde la portada se sale antes si algo está por empezar y hace falta verlo: se llega con el telón.
  const yaMero = enCasa && lleva > 20 && d.actos.some((a) => a.lleva < 0 && a.lleva > -VUELO - 3 && a.viveza > 0.8 && va[parteDe(a.clase)] < 1.1 && a.id === mejor?.a.id);
  if (lleva < toca && !acabado && !yaMero) return null;
  const casa = () => ({ id: 'casa', parte: 'casa', lugar: 'portada', segundos: seQueda('casa', d) * min(1.15, max(0.55, 1 - (va.casa - 1) * 2.2)), calma: calma(99) }); // si ya se vio mucho, se pasa por ella y se sigue
  if (!mejor) return enCasa ? null : casa();
  // Se vuelve a la portada cuando le toca, y nunca se pasa mucho sin ella: ahí están los datos.
  const { a } = mejor, p = parteDe(a.clase), s = seQueda(p, d, a) + max(0, -a.lleva);
  // Lo que acaba pronto se ve entero, hasta el final.
  const segundos = min(SIN_CASA, a.falta < s * 1.55 ? a.falta + 1.4 : s);
  if (!enCasa) {
    const sin = ahora - (vistos.findLast((v) => v.parte === 'casa')?.hasta ?? ahora - lleva);
    if (sin + segundos > SIN_CASA || 1.5 * (1 - va.casa) + 0.14 + sin / 420 > mejor.n) return casa();
  }
  return { id: a.id, parte: p, lugar: a.lugar ?? 'acto', segundos, calma: calma(lejos(a)), acto: a };
}
/** @param {string} p @param {PasaTele} d @param {Acto} [a] */
function seQueda(p, d, a) {
  const noche = d.h >= 19, fiesta = FIESTA.has(d.momento ?? '') || Boolean(d.cohetes);
  if (a?.rato) return UN_RATO;
  if (p === 'casa') return d.cohetes || (d.arco ?? 0) > 0.3 || d.azacuanes || d.estrellas ? 75 : fiesta ? 34 : noche ? 54 : RATO.casa;
  return /** @type {any} */ (RATO)[p] * (noche ? 1.2 : 1) * (fiesta && a?.lugar === 'plaza' ? 1.5 : 1) * (a && a.viveza < 0.5 && !a.lugar ? 0.8 : 1) * (a?.id === 'plaza' && a.viveza < 1 ? PLAZA_SOLA : 1) * (a?.lugar && a.viveza > 1.3 ? 1.6 : 1);
}

/** Lo único que se escribe en el paseo: el nombre de una fiesta, en tres palabras o menos. Lo de todos los días no lo lleva, y se entiende con verlo. @type {Record<string, string>} */
const CORTO = { misa: 'Misa de gallo', retrato: 'La foto familiar', plaza: 'Hay baile', pinata: 'La piñata', cine: 'Hay cine', moneda: 'La moneda', ahuachapan: 'Noche de farolitos', amistad: 'La amistad', inaugura: 'La biblioteca abre', meta: '¡Hay fiesta!', luna: 'Luna llena', villancico: 'Los villancicos', cenareal: 'La Nochebuena', cantomar: 'Los cantos', cenamar: 'La Nochebuena', misamar: 'Misa del gallo', docemar: 'Las doce' };
const DIARIO = new Set(['cocina', 'pupusas', 'comal', 'plancha', 'sombreros', 'anden', 'apagon', 'heroe', 'mejenga', 'fogata']);
/** @param {string} momento @param {string} titulo el de su cartel (dia-3d.js: MOMENTOS) */
export const nombreDeFiesta = (momento, titulo) => (FIESTA.has(momento) && !DIARIO.has(momento) ? CORTO[momento] ?? titulo : '');
