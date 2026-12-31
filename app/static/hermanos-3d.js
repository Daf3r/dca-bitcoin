// (673) Qué hacen hoy los tres hermanos de la cumbre: de su día de siempre, los ratos que caben. Ellos son vida diaria, lo último de la lista: si el pueblo está de fiesta, si llueve o si hay visita, ese rato no
// salen. Aquí solo se decide cuándo; por dónde van y qué hacen, en valle3d/fuente/tres-plan.js y tres-lugares.js. Todo sale de la fecha y de la hora, así que todos los aparatos ven lo mismo.
import { semanaDelCirco } from './en-el-pueblo.js';
import { momentoEn } from './fechas-3d.js';

/** Cómo se le dice al hermano más chico mientras no tiene nombre. Cuando lo tenga, se cambia solo aquí. */
export const EL_MAS_CHICO = 'el más chico', ElMasChico = EL_MAS_CHICO[0].toUpperCase() + EL_MAS_CHICO.slice(1), AL_MAS_CHICO = `a${EL_MAS_CHICO.slice(1)}`;

/** Un rato: cuál, de qué hora a qué hora y, en la cena, cuándo la cocina. @typedef {[string, number, number, number[]?]} Rato */
/** Un día cualquiera en la plaza (lo que dice `momentoEn`): ninguna fiesta, ninguna visita. */
const CORRIENTE = ['', 'alba', 'amanece', 'manana', 'mananaLibre', 'mercado', 'voceador', 'cafe', 'tortillas', 'salida', 'siesta', 'tarde', 'vuelta'];
/** (940) Las fiestas que pasan en la plaza y dejan libres el prado, el muelle y la escuela: ellos no se quedan arriba, bajan a jugar. El Jueves y el Viernes Santo, no. */
const EN_LA_PLAZA = /^(f31|e1|e6|nb|n25)-|^genesis$/;
/** Esos días la mesa no se pone y no hay siesta con la abuela: a esa hora también juegan. @type {[number, number][]} */
const SIN_MESA = [[12.35, 13.1], [13.3, 14.05]];
/** A qué hora acaba la primera mitad de las cartas. */
const DESPUES = 11.92;
/** Los ratos, en orden: [cuál, de qué hora, a qué hora, con qué momentos de la plaza caben]. El Jueves y el Viernes Santo no hay mesa: en su sitio está la alfombra de aserrín. */
const RATOS = [
  ['saludan', 7.5, 8, [...CORRIENTE, 'misa', 'ss-silencio']],
  ['juegan', 8.1, 9, CORRIENTE],
  ['pesca', 9.1, 9.35, CORRIENTE],
  ['juegan', 9.45, 10.35, CORRIENTE],
  ['escuela', 10.45, 10.7, CORRIENTE],
  ['juegan', 10.8, 11.4, CORRIENTE],
  ['cartero', 11.5, 11.8, ['manana', 'mananaLibre', 'voceador', 'tortillas']],
  ['libreria', 11.92, 12.2, ['manana', 'mananaLibre', 'voceador', 'tortillas']],
  ['juegan', DESPUES, 12.2, CORRIENTE], // (767) si ese día no van a la librería; y desde las 11:30, si tampoco hay cartas
  ['comen', 12 + 1 / 3, 13.4, ['tortillas', 'salida', 'siesta']],
  ['siesta', 13.5, 14.1, ['salida', 'siesta', 'tarde']],
  ['juegan', 14.2, 15.15, CORRIENTE],
  ['gato', 15.25, 15.55, CORRIENTE],
  ['juegan', 15.65, 16.65, CORRIENTE],
  ['juegan', 16.65, 17.45, [...CORRIENTE, 'pupusas']],
  ['atardecer', 17.6, 18.4, [...CORRIENTE, 'pupusas', 'ss-silencio']],
];
/** (767) A qué juegan los cinco en el prado. Los que no se pueden sin Puppy; los que salen igual cuando ya se fue a cocinar, que son los de la última hora; y el que solo sale con viento, de octubre a febrero. `propio`: el de cada mapa. */
export const RONDAS_DEL_PRADO = ['aro', 'cesta', 'ola', 'alas', 'espejo'];
const CON_PUPPY = ['lleva', 'pelota', 'bandeja', ...RONDAS_DEL_PRADO], SIN_EL = ['carrera', 'escondidas', 'hombros', 'propio'], VIENTO = 'barrilete', PROPIO = { '': 'cuerda', reino: 'espadas', remiendo: 'retazos', tortuga: 'surf', islas: 'senales' };
/** Todos los juegos, con su nombre en el valle. */
export const JUEGOS = [...CON_PUPPY, 'carrera', 'escondidas', 'hombros', VIENTO, ...Object.values(PROPIO)];
/** A qué se juega ese día, cada vez que toca: van rotando por la fecha y ninguno se repite. Los días del circo el prado es suyo. @param {string} f @param {string} [mundo] @param {number} [mas] cuántos juegos más (los días sin mesa); van al final @returns {string[]} */
export function juegosDe(f, mundo = '', mas = 0) {
  if (semanaDelCirco(f)) return [];
  const n = Math.round(Date.parse(`${f}T12:00:00Z`) / 864e5), veces = RATOS.filter(([r]) => r === 'juegan').length - 1, libres = [...(/-(1[0-2]|0[12])-/.test(f) ? [VIENTO] : []), ...SIN_EL], tarde = libres[n % libres.length], otros = [...CON_PUPPY, ...libres].filter((r) => r !== tarde), sale = n * 3 + Math.floor(n / 7), va = (/** @type {number} */ i) => otros[(sale + i) % otros.length];
  return [...Array.from({ length: veces }, (_, i) => va(i)), tarde, ...Array.from({ length: mas }, (_, i) => va(veces + i))].map((r) => (r === 'propio' ? PROPIO[/** @type {''} */ (mundo)] ?? PROPIO[''] : r));
}
/** (680) En el reino, lo de afuera del pueblo se hace en la calle del castillo: con otro nombre, a la misma hora. La última carta la entrega el cartero. En el remendado, el telar y las capitas tendidas (686). En la tortuga, la poza que deja la marea y, al atardecer, las tortuguitas que salen del nido (832).
 * @type {Record<string, Record<string, string>>} */
const EN_EL_MAPA = { reino: { pesca: 'ronda', escuela: 'castillo', cartero: 'cartas', libreria: '' }, remiendo: { pesca: 'telar', escuela: 'capitas' }, tortuga: { pesca: 'pozas', atardecer: 'nacen' } };
/** (834) A qué hora llegan, si en ese mapa no es la de siempre. En la tortuga la mesa está en medio de la plaza y a la vista: servida y sola cinco minutos se veía olvidada, así que salen al ponerla y llegan al minuto. @type {Record<string, Record<string, number>>} */
const LLEGAN = { tortuga: { comen: 12 + 4 / 15 } };
/** Arriba de qué está el gato mientras lo buscan. @type {Record<string, string>} */
const GATO_EN = { reino: 'pozo', remiendo: 'carrete' };
/** Los que son la segunda mitad de otro: la última carta es de las que repartieron, y la siesta es la de después de comer. Si ese día no hubo lo primero, los vecinos están en medio y no hay a qué ir. @type {Record<string, string>} */
const SIGUE_A = { libreria: 'cartero', siesta: 'comen' };
const MOJA = /^(llovizna|lluvia|aguacero)$/;
/** El día antes. @param {string} f */
const ayer = (f) => new Date(Date.parse(`${f}T12:00:00Z`) - 864e5).toISOString().slice(0, 10);
/** Hasta qué hora de la madrugada siguen despiertos la noche que empieza en `f`: con los cohetes de Nochebuena y de fin de año, hasta que acaban; con las Gemínidas, hasta que vuelven. 0, a dormir.
 * @param {any} C @param {string} f @param {string} sigue el día después */
const desvelo = (C, f, sigue) => (C.cohetes(f, 23.9) ? 0.75 : C.geminidas(f, 23.9) && C.geminidas(sigue, 4) ? 5.1 : 0);
/** Los ratos de ese día, de las cero a las veinticuatro, como los pide el valle: `[[cuál, desde, hasta]…]`. Los que salen de su nieve y, lo demás, en la manta: descansan, el cuento y a dormir. Si llueve, el cuento es en la tarde,
 * bajo el paraguas. De 18:47 a 19:20 el puppy chef les sube la cena (731), si no llueve; ese rato lleva además de qué hora a qué hora se le ve cocinando en la plaza, o nada si está ocupada. (768) @param {any} C `window.libroCielo` @param {string} f @param {{ cumple?: boolean, carta?: number }} [hoy] @param {string} [mundo] en qué mapa (mapa.js)
 * @returns {Rato[]} */
export function ratosDe(C, f, hoy = {}, mundo = '') {
  const mojado = (/** @type {number} */ h) => MOJA.test(C.tiempo(f, h).estado), cabe = (/** @type {number} */ a, /** @type {number} */ b, /** @type {string[]} */ momentos) => {
    for (let h = a - 0.05; h < b + 0.1; h += 0.25) {
      const m = momentoEn(C, f, h, hoy);
      if (!(momentos.includes(m) || (momentos[0] === CORRIENTE[0] && EN_LA_PLAZA.test(m))) || mojado(h)) return false;
    }
    return true;
  };
  const tarde = desvelo(C, ayer(f), f), vela = desvelo(C, f, new Date(Date.parse(`${f}T12:00:00Z`) + 864e5).toISOString().slice(0, 10)), l = /** @type {Rato[]} */ ([]);
  if (tarde) l.push(['descansan', 0, tarde], ['duermen', tarde, tarde + 0.4]);
  // (784) De cinco de la mañana a diez de la noche, como el resto del valle. Tras las
  // Gemínidas conservan su siesta de madrugada y despiertan más tarde.
  const alAlba = tarde ? tarde + 0.4 : 0;
  l.push(['despiertan', alAlba, Math.max(5, alAlba) + 0.5]);
  const juegos = juegosDe(f, mundo, SIN_MESA.length), caben = RATOS.filter(([r, a, b, momentos]) => cabe(a, b, momentos) && !(r === 'juegan' && !juegos.length)), hay = new Set(caben.map(([r]) => r)), conLibros = hay.has('cartero') && hay.has('libreria') && EN_EL_MAPA[mundo]?.libreria !== '',
    salen = /** @type {[string, number, number][]} */ (caben.filter(([r, a]) => (!SIGUE_A[r] || hay.has(SIGUE_A[r])) && !(r === 'juegan' && a === DESPUES && conLibros)).flatMap(([r, a, b]) => { const suyo = r === 'juegan' ? juegos[RATOS.filter(([x, de]) => x === r && de < a).length] : EN_EL_MAPA[mundo]?.[r] ?? r; return suyo ? [[suyo, a === DESPUES && !hay.has('cartero') && r === 'juegan' && cabe(11.5, a, CORRIENTE) ? 11.5 : LLEGAN[mundo]?.[r] ?? a, b]] : []; })), deFiesta = SIN_MESA.filter(([a, b]) => juegos.length && !hay.has('comen') && EN_LA_PLAZA.test(momentoEn(C, f, a, hoy)) && cabe(a, b, CORRIENTE)), moja = mojado(15) || mojado(16.2),
    cena = /** @type {Rato[]} */ ([18.75, 19.1, 19.4].some((h) => mojado(h) || C.geminidas(f, h)) ? [] : [['cenan', CENA, 19 + 1 / 3, enLaPlaza((h) => momentoEn(C, f, h, hoy), mundo)]]);
  salen.push(...deFiesta.map(([a, b], i) => /** @type {[string, number, number]} */ ([juegos[juegos.length - SIN_MESA.length + i], a, b])));
  salen.sort((a, b) => a[1] - b[1]);
  for (const r of /** @type {Rato[]} */ ([...salen, ...(moja ? [['cuento', 15.4, 16.7]] : []), ...cena, vela ? ['descansan', 22, 24] : moja ? ['duermen', 22, 24] : ['cuento', 21, 22]])) {
    // Lo que sobra entre un rato y otro, sentados en su manta.
    const antes = l[l.length - 1], junto = /^(cuento|duermen|descansan|cenan)$/.test(r[0]), a = /^(despiertan|cuento|descansan|cenan)$/.test(antes[0]) ? antes[2] : antes[2] + 0.35, b = junto ? r[1] : r[1] - 0.35;
    if (b - a > (antes[0] === 'cenan' ? 0.1 : 0.4)) { if (r[0] === 'descansan') r[1] = a; else l.push(['descansan', a, b]); }
    l.push(r);
  }
  if (!vela && !moja) l.push(['duermen', 22, 24]);
  return l;
}
/**
 * Qué hace el pueblo con ellos: [lo que se ve en la plaza, si hoy hay ese rato, de qué hora, a qué hora]. La app se entera de la hora cada cinco minutos, así que aquí todo cae en múltiplos de cinco: los vecinos
 * y la mesa están listos cuando ellos llegan, y siguen ahí hasta que se van.
 */
const PLAZA = [['siestaTres', 'siesta', 13.5, 14 + 5 / 12], ['comen', 'comen', 12.25, 13.5], ['reparten', 'cartero', 11 + 5 / 12, 12.25], ['arribaCartas', 'cartas', 11 + 1 / 3, 12.25]];
/** Lo que se ve en la plaza ese rato: lo de siempre o, si ellos andan entre las casas, lo que el pueblo hace con ellos. @param {string} momento @param {[string, number, number][]} ratos @param {number} h @param {string} [mundo] */
export const conEllos = (momento, ratos, h, mundo = '') => PLAZA.find(([, r, a, b]) => h > a - 0.001 && h < b - 0.001 && ratos.some(([q]) => q === r))?.[0] ?? (cocinan(momento, h, COCINA[mundo] ?? COCINA['']) && ratos.some(([q]) => q === 'cenan') ? 'cocina' : momento);
/** (732) La hora en que el cachorrito cocina en la plaza la cena que luego les sube, y en lugar de qué: de las pupusas; en el remendado, donde a esa hora mandan los faroles y el martillo, un rato antes. Solo si hay cena.
 * @type {Record<string, [number, number, string]>} */
const COCINA = { '': [17.75, 18.75, 'pupusas'], remiendo: [17, 17.75, 'vuelta'] };
const cocinan = (/** @type {string} */ momento, /** @type {number} */ h, /** @type {[number, number, string]} */ [a, b, en]) => momento === en && h > a - 0.001 && h < b - 0.001;
/** (768) Cuándo sube la cena: un minuto y medio después de recoger la cocina, para que no se le pierda de vista. */
const CENA = 18.78;
/** De qué hora a qué hora se le ve hoy cocinando en la plaza; vacío, si está ocupada con otra cosa: entonces no se va, y sigue con ellos. @param {(h: number) => string} momento @param {string} mundo @returns {number[]} */
function enLaPlaza(momento, mundo) {
  const c = COCINA[mundo] ?? COCINA[''], l = Array.from({ length: Math.round((c[1] - c[0]) * 12) }, (_, i) => c[0] + i / 12).filter((h) => cocinan(momento(h), h, c));
  return l.length ? [l[0], l[l.length - 1] + 1 / 12] : [];
}
/** Desde qué hora está hoy la cocina: a las 17:45 o, si antes hubo charcos, cuando se secaron. Cero si no hay. @param {(h: number) => string} ve lo que hay en la plaza a esa hora @param {string} [mundo] */
export const cocinaDesde = (ve, mundo = '') => { const [a] = COCINA[mundo] ?? COCINA['']; for (let i = 0; i < 12; i++) if (ve(a + i / 12) === 'cocina') return a + i / 12; return 0; };
/** Dónde está el gato: en el escondite del día o, mientras los tres lo buscan, encima del mural (en el reino, del techito del pozo; en el remendado, del carrete del telar). Sube antes de que lleguen y se baja cuando ya se fueron. @param {string} suyo @param {[string, number, number][]} ratos @param {number} h @param {string} [mundo] */
export const gatoCon = (suyo, ratos, h, mundo = '') => (h > 15.166 && h < 15.749 && ratos.some(([q]) => q === 'gato') ? (GATO_EN[mundo] ?? 'mural') : suyo);
