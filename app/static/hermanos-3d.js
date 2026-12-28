// (673) Qué hacen hoy los tres hermanos de la cumbre: de su día de siempre, los ratos que caben. Ellos son vida diaria, lo último de la lista: si el pueblo está de fiesta, si llueve o si hay visita, ese rato no
// salen. Aquí solo se decide cuándo; por dónde van y qué hacen, en valle3d/fuente/tres-plan.js y tres-lugares.js. Todo sale de la fecha y de la hora, así que todos los aparatos ven lo mismo.
import { semanaDelCirco } from './en-el-pueblo.js';
import { momentoEn } from './fechas-3d.js';

/** Un día cualquiera en la plaza (lo que dice `momentoEn`): ninguna fiesta, ninguna visita. */
const CORRIENTE = ['', 'alba', 'amanece', 'manana', 'mananaLibre', 'mercado', 'voceador', 'cafe', 'tortillas', 'salida', 'siesta', 'tarde', 'vuelta'];
/** Los ratos, en orden: [cuál, de qué hora, a qué hora, con qué momentos de la plaza caben]. El Jueves y el Viernes Santo no hay mesa: en su sitio está la alfombra de aserrín. */
const RATOS = [
  ['saludan', 7.5, 8.25, [...CORRIENTE, 'misa', 'ss-silencio']],
  ['pesca', 8.5, 9.1, CORRIENTE],
  ['juegan', 9.3, 10.1, CORRIENTE],
  ['escuela', 10.35, 11.2, CORRIENTE],
  ['cartero', 11.5, 11.75, ['manana', 'mananaLibre', 'voceador', 'tortillas']],
  ['libreria', 11.8, 12.2, ['manana', 'mananaLibre', 'voceador', 'tortillas']],
  ['comen', 12 + 1 / 3, 13.4, ['tortillas', 'salida', 'siesta']],
  ['siesta', 13.5, 14.2, ['salida', 'siesta', 'tarde']],
  ['juegan', 14.4, 15.2, CORRIENTE],
  ['gato', 15.4, 16.8, CORRIENTE],
  ['atardecer', 17, 18.4, [...CORRIENTE, 'pupusas', 'ss-silencio']],
];
/** (766) A qué juegan en el prado los cinco: cada vez que toca, el que sigue. Va por la fecha, así que ningún juego se repite el mismo día. Los días del circo el prado es suyo. */
export const JUEGOS = ['lleva', 'pelota'];
/** Cuántas veces se juega en un día. */
const VECES = RATOS.filter(([r]) => r === 'juegan').length;
/** A qué se juega la vez `i` de ese día. @param {string} f @param {number} i */
export const juegoDe = (f, i) => JUEGOS[(Math.round(Date.parse(`${f}T12:00:00Z`) / 864e5) * (VECES % JUEGOS.length || 1) + i) % JUEGOS.length];
/** (680) En el reino, lo de afuera del pueblo se hace en la calle del castillo: con otro nombre, a la misma hora. La última carta la entrega el cartero. En el remendado, el telar y las capitas tendidas (686).
 * @type {Record<string, Record<string, string>>} */
const EN_EL_MAPA = { reino: { pesca: 'ronda', escuela: 'castillo', cartero: 'cartas', libreria: '' }, remiendo: { pesca: 'telar', escuela: 'capitas' } };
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
 * bajo el paraguas. De 18:50 a 19:20 el puppy chef les sube la cena (731), si no llueve. @param {any} C `window.libroCielo` @param {string} f @param {{ cumple?: boolean, carta?: number }} [hoy] @param {string} [mundo] en qué mapa (mapa.js)
 * @returns {[string, number, number][]} */
export function ratosDe(C, f, hoy = {}, mundo = '') {
  const mojado = (/** @type {number} */ h) => MOJA.test(C.tiempo(f, h).estado), cabe = (/** @type {number} */ a, /** @type {number} */ b, /** @type {string[]} */ momentos) => {
    for (let h = a - 0.05; h < b + 0.1; h += 0.25) if (!momentos.includes(momentoEn(C, f, h, hoy)) || mojado(h)) return false;
    return true;
  };
  const tarde = desvelo(C, ayer(f), f), vela = desvelo(C, f, new Date(Date.parse(`${f}T12:00:00Z`) + 864e5).toISOString().slice(0, 10)), l = /** @type {[string, number, number][]} */ ([]);
  if (tarde) l.push(['descansan', 0, tarde], ['duermen', tarde, tarde + 0.4]);
  l.push(['despiertan', tarde ? tarde + 0.4 : 0, 7.05]);
  const caben = RATOS.filter(([r, a, b, momentos]) => cabe(a, b, momentos) && !(r === 'juegan' && semanaDelCirco(f))), hay = new Set(caben.map(([r]) => r)),
    salen = /** @type {[string, number, number][]} */ (caben.filter(([r]) => !SIGUE_A[r] || hay.has(SIGUE_A[r])).flatMap(([r, a, b]) => { const suyo = r === 'juegan' ? juegoDe(f, RATOS.filter(([x, de]) => x === r && de < a).length) : EN_EL_MAPA[mundo]?.[r] ?? r; return suyo ? [[suyo, a, b]] : []; })), moja = mojado(15) || mojado(16.2),
    cena = /** @type {[string, number, number][]} */ ([18.75, 19.1, 19.4].some((h) => mojado(h) || C.geminidas(f, h)) ? [] : [['cenan', 18 + 5 / 6, 19 + 1 / 3]]);
  for (const r of /** @type {[string, number, number][]} */ ([...salen, ...(moja ? [['cuento', 15.4, 16.7]] : []), ...cena, vela ? ['descansan', 20.5, 24] : moja ? ['duermen', 20.5, 24] : ['cuento', 19.5, 20.5]])) {
    // Lo que sobra entre un rato y otro, sentados en su manta.
    const antes = l[l.length - 1], junto = /^(cuento|duermen|descansan|cenan)$/.test(r[0]), a = /^(cuento|descansan|cenan)$/.test(antes[0]) ? antes[2] : antes[2] + 0.35, b = junto ? r[1] : r[1] - 0.35;
    if (b - a > (antes[0] === 'cenan' ? 0.1 : 0.4)) { if (r[0] === 'descansan') r[1] = a; else l.push(['descansan', a, b]); }
    l.push(r);
  }
  if (!vela && !moja) l.push(['duermen', 20.5, 24]);
  return l;
}
/**
 * Qué hace el pueblo con ellos: [lo que se ve en la plaza, si hoy hay ese rato, de qué hora, a qué hora]. La app se entera de la hora cada cinco minutos, así que aquí todo cae en múltiplos de cinco: los vecinos
 * y la mesa están listos cuando ellos llegan, y siguen ahí hasta que se van.
 */
const PLAZA = [['siestaTres', 'siesta', 13.5, 14.5], ['comen', 'comen', 12.25, 13.5], ['reparten', 'cartero', 11 + 5 / 12, 12.25], ['arribaCartas', 'cartas', 11 + 1 / 3, 12.25]];
/** Lo que se ve en la plaza ese rato: lo de siempre o, si ellos andan entre las casas, lo que el pueblo hace con ellos. @param {string} momento @param {[string, number, number][]} ratos @param {number} h @param {string} [mundo] */
export const conEllos = (momento, ratos, h, mundo = '') => PLAZA.find(([, r, a, b]) => h > a - 0.001 && h < b - 0.001 && ratos.some(([q]) => q === r))?.[0] ?? (cocinan(momento, h, COCINA[mundo] ?? COCINA['']) && ratos.some(([q]) => q === 'cenan') ? 'cocina' : momento);
/** (732) La hora en que el cachorrito cocina en la plaza la cena que luego les sube, y en lugar de qué: de las pupusas; en el remendado, donde a esa hora mandan los faroles y el martillo, un rato antes. Solo si hay cena.
 * @type {Record<string, [number, number, string]>} */
const COCINA = { '': [17.75, 18.75, 'pupusas'], remiendo: [17, 17.75, 'vuelta'] };
const cocinan = (/** @type {string} */ momento, /** @type {number} */ h, /** @type {[number, number, string]} */ [a, b, en]) => momento === en && h > a - 0.001 && h < b - 0.001;
/** Desde qué hora está hoy la cocina: a las 17:45 o, si antes hubo charcos, cuando se secaron. Cero si no hay. @param {(h: number) => string} ve lo que hay en la plaza a esa hora @param {string} [mundo] */
export const cocinaDesde = (ve, mundo = '') => { const [a] = COCINA[mundo] ?? COCINA['']; for (let i = 0; i < 12; i++) if (ve(a + i / 12) === 'cocina') return a + i / 12; return 0; };
/** Dónde está el gato: en el escondite del día o, mientras los tres lo buscan, encima del mural (en el reino, del techito del pozo; en el remendado, del carrete del telar). Sube antes de que lleguen y se baja cuando ya se fueron. @param {string} suyo @param {[string, number, number][]} ratos @param {number} h @param {string} [mundo] */
export const gatoCon = (suyo, ratos, h, mundo = '') => (h > 15.249 && h < 16.999 && ratos.some(([q]) => q === 'gato') ? (GATO_EN[mundo] ?? 'mural') : suyo);
