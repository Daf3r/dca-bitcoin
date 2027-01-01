// (805) La parrilla de la tele: qué se ve en vivo en cada turno de un día. Un turno son cuarenta segundos cada diez minutos (a las :05, :15, :25…); entre uno y otro, el valle de siempre con su
// letrero y su paseo. Todo sale del calendario y del libro: a la misma hora, todas las teles ven lo mismo, y nada vuelve a salir antes de dos horas (la función del reino, cada hora, con otra historia). Cuentas puras: ni guarda, ni pide nada.
import { aniosDe } from './tele-recuerdos.js';

/** De 5:00 a 23:00: de noche la tele duerme. */
export const ABRE = 5 * 60, CIERRA = 23 * 60;
/** Dos horas son doce turnos. */
export const DESCANSA = 12;
/**
 * @typedef {object} Programa
 * @property {string} id
 * @property {string} familia dos de la misma nunca van seguidos
 * @property {string} titulo
 * @property {string} que lo que se ve, en una frase
 * @property {boolean} hecho si ya está montado
 * @property {boolean} [toma] si es de las que se cuentan solo con la cámara (valle3d/fuente/tomas-guion.js)
 * @property {(h: number, d: Dia) => boolean} [cuando] a qué horas cabe; sin ella, siempre
 * @property {number} [peso] los que ganan ese rato: la lluvia, la fiesta
 * @property {number} [cada] cada cuántos turnos puede volver, si no son dos horas: lo que cada vez cuenta otra cosa
 * @property {import('./tele-recuerdos.js').Recuerdo} [recuerdo]
 * @property {number} [anios]
 */
/** @typedef {{ dia: string, recuerdos: import('./tele-recuerdos.js').Recuerdo[], lluvia?: (h: number) => boolean, neblina?: (h: number) => boolean, luna?: (h: number) => boolean, fiesta?: (h: number) => string, cabina?: (h: number) => boolean, globo?: (h: number) => boolean, horno?: (h: number) => boolean, momento?: (h: number) => string, mapa?: string, faroles?: number }} Dia `momento`: lo que le toca a la plaza; `mapa`: '', 'reino' o 'remiendo' */
const entre = (a, b) => (/** @type {number} */ h) => h >= a && h < b;
/** Lo que hay para enseñar, sin contar los recuerdos, que los pone cada libro. @type {Programa[]} */
export const PROGRAMAS = [
  { id: 'cielo', familia: 'funcion', titulo: 'La función del cielo', que: 'La tarima flota junto al castillo: la cámara sube desde el prado, llega con el telón y cuenta de cerca una historia distinta cada hora.', hecho: true, toma: true, peso: 2, cada: 6, cuando: (h, d) => d.mapa === 'reino' && h >= 5.55 && h < 21.9 },
  { id: 'cuestaAbajo', familia: 'juego', titulo: 'Cuesta abajo', que: 'Algo se escapa de la cumbre y baja rodando todo el camino, hasta el pie.', hecho: true, cuando: entre(6, 18.4) },
  { id: 'luzPorSemana', familia: 'cielo', titulo: 'Una luz por cada semana', que: 'Los faroles del camino sueltan su luz y dibujan algo en el cielo: una estrella por cada semana con compra.', hecho: true, cuando: (h, d) => h >= 18.8 && (d.faroles ?? 9) > 0 },
  { id: 'rato:hermano', familia: 'rato', titulo: 'Un rato con un hermano', que: 'Cada día uno distinto, en lo que ande, a su paso y a su altura. Al final se ve con quién estaba.', hecho: true, cuando: entre(6, 21.8) },
  { id: 'rato:peluche', familia: 'rato', titulo: 'Un rato con el cachorrito', que: 'Lo que está cocinando o jugando, desde su altura.', hecho: true, cuando: entre(6, 21.8) },
  { id: 'rato:vecino', familia: 'rato', titulo: 'Un rato con un vecino', que: 'El cartero de casa en casa, la panadera en su puerta, quien vaya en el globo: el que ande en algo.', hecho: true, cuando: entre(5, 21.8) },
  { id: 'gato', familia: 'viaje', titulo: 'A la altura del gato', que: 'El pueblo desde el suelo, por delante de las casas, siguiéndole la cola.', hecho: true, toma: true, cuando: entre(6, 22) },
  { id: 'cabina', familia: 'viaje', titulo: 'Un viaje en la cabina', que: 'La cámara va a su lado: pasan los pinos, se cruza con la otra y se abre el valle.', hecho: true, toma: true, cuando: (h, d) => h >= 6 && h < 22 && (d.cabina?.(h) ?? true) },
  { id: 'globo', familia: 'viaje', titulo: 'Un paseo en globo', que: 'La cámara vuela a su lado: las dos caras en la canasta, el pueblo abajo, el lago, la montaña. Se cuenta el tramo que esté por empezar.', hecho: true, toma: true, peso: 2, cuando: (h, d) => Boolean(d.globo?.(h)) },
  { id: 'hornada', familia: 'pueblo', titulo: 'La primera hornada', que: 'El humo de la panadería, la puerta por la que sale la canasta y la plaza que ya espera su pan.', hecho: true, toma: true, peso: 3, cuando: (h, d) => h >= 5.2 && h < 6.75 && Boolean(d.horno?.(h)) },
  { id: 'reparto', familia: 'pueblo', titulo: 'El cartero en su reparto', que: 'De un vecino a otro, y a cada uno su carta, de mano en mano.', hecho: true, toma: true, cuando: (h, d) => h >= 7 && h < 18.5 && !d.fiesta?.(h) },
  { id: 'cuadro:rio', familia: 'cuadro', titulo: 'El río del año', que: 'De la cascada a la laguna: cada mes, un tramo de agua.', hecho: false, cuando: entre(6, 18) },
  { id: 'telar', familia: 'pueblo', titulo: 'La manta en el telar', que: 'Una franja por cada semana, tendida por la plaza; arriba se teje la de ahora, y las patitas se pasan la naveta.', hecho: true, toma: true, cuando: (h, d) => h >= 8 && h < 18 && (d.faroles ?? 9) > 0 && !d.fiesta?.(h) },
  { id: 'cancion', familia: 'pueblo', titulo: 'La canción de la plaza', que: 'Alguien toca y los vecinos se acercan a oírlo: las patitas en las cuerdas y las caras de quienes lo oyen.', hecho: true, toma: true, cuando: (h, d) => (d.mapa === 'reino' || d.mapa === 'tortuga' ? d.momento?.(h) === 'cocina' : h >= 8 && h < 20) },
  { id: 'ventanas', familia: 'pueblo', titulo: 'Detrás de las ventanas', que: 'De una casa a otra: quien lee y cabecea, quien trae algo del horno, quien da las buenas noches y apaga.', hecho: true, toma: true, cuando: (h) => h >= 19 && h < 22.6 },
  { id: 'faro', familia: 'pueblo', titulo: 'La vuelta del faro', que: 'La cámara va con su luz: el lago, la playa, el puente, el pueblo.', hecho: false, cuando: (h) => h >= 18.6 },
  { id: 'fogata', familia: 'pueblo', titulo: 'Lo que cuenta la fogata', que: 'Las brasas, quien cuenta por encima de la llama, las caras de los que oyen y las chispas hasta el cielo.', hecho: true, toma: true, peso: 2, cuando: (h, d) => h >= 19 && d.momento?.(h) === 'fogata' },
  { id: 'luna', familia: 'cielo', titulo: 'La luna en el lago', que: 'La de esa noche, con la forma que tiene: primero su camino en el agua, después ella, y el tren que pasa.', hecho: true, toma: true, cuando: (h, d) => h >= 20.5 && h < 22.8 && (d.luna?.(h) ?? true) },
  { id: 'pesca', familia: 'pueblo', titulo: 'Una mañana de pesca', que: 'El lance, la boya que se hunde y lo que sale: primero una bota, después uno de verdad, que vuelve al agua.', hecho: true, toma: true, cuando: entre(6, 9) },
  { id: 'alero', familia: 'clima', titulo: 'Bajo el alero', que: 'Llueve: la cámara se guarda y mira caer el agua desde adentro.', hecho: false, peso: 3, cuando: (h, d) => Boolean(d.lluvia?.(h)) },
  { id: 'neblina', familia: 'clima', titulo: 'El valle sale de la neblina', que: 'Primero la torre, después los techos, al final la gente.', hecho: true, toma: true, peso: 3, cuando: (h, d) => h < 8 && Boolean(d.neblina?.(h)) },
  { id: 'fiesta', familia: 'fiesta', titulo: 'La fiesta desde dentro', que: 'Entre la gente, no desde lejos.', hecho: false, peso: 3, cuando: (h, d) => Boolean(d.fiesta?.(h)) },
];
/** Los que tienen hora fija. @type {Record<number, Programa>} */
export const FIJOS = {
  [5 * 60 + 5]: { id: 'amanece', familia: 'pueblo', titulo: 'Casa por casa', que: 'El pueblo despierta: una ventana, un humo, y la plaza que se va llenando.', hecho: true, toma: true },
  [22 * 60 + 55]: { id: 'buenasNoches', familia: 'pueblo', titulo: 'Buenas noches', que: 'Las ventanas se apagan una por una. La última, la de la librería.', hecho: true, toma: true },
};
/** Entre un recuerdo y otro, una hora: aunque el día sea distinto, el gesto es el mismo, y hay quien tiene la tele puesta todo el día. (810) */
export const CADA_RECUERDO = 6;
/** Los turnos en que se dice «Hace un año», si hoy se cumple. */
const ANIVERSARIO = [8 * 60 + 15, 12 * 60 + 45, 19 * 60 + 35];
/** Un número parejo de 0 a 1 para ese día y ese programa: lo que hace que mañana el orden sea otro. */
function suerte(texto) { let h = 2166136261; for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; }

/** @param {import('./tele-recuerdos.js').Recuerdo} r @param {string} dia @returns {Programa} */
const deRecuerdo = (r, dia) => { const anios = aniosDe(r.fecha, dia); return { id: `recuerdo:${r.m}`, familia: 'recuerdo', titulo: r.titulo, que: anios ? `Hace ${anios === 1 ? 'un año' : `${anios} años`}, el ${r.cuando}.` : `El valle vuelve al ${r.cuando}.`, hecho: true, recuerdo: r, anios }; };

/**
 * El día entero. `montados`: solo lo que ya está hecho, que es lo que usa la tele; sin él, la parrilla completa.
 * @param {Dia} d @param {{ montados?: boolean }} [op]
 * @returns {{ min: number, programa: Programa | null }[]} `min`, el minuto del día; sin programa, el turno es del valle
 */
export function parrillaDelDia(d, { montados = false } = {}) {
  const recuerdos = d.recuerdos.map((r) => deRecuerdo(r, d.dia)), hoy = recuerdos.find((p) => p.anios), todos = [...PROGRAMAS, ...recuerdos].filter((p) => !montados || p.hecho), ultima = new Map(), deFamilia = new Map(), l = [];
  const libre = (p, i) => i - (ultima.get(p.id) ?? -99) >= (p.cada ?? DESCANSA);
  /** Lo que tiene hora fija más adelante no sale dos horas antes. @type {[number, Programa][]} */
  const fijas = [...Object.entries(FIJOS).map(([m, p]) => /** @type {[number, Programa]} */ ([Number(m), p])), ...(hoy ? ANIVERSARIO.map((m) => /** @type {[number, Programa]} */ ([m, hoy])) : [])].filter(([, p]) => !montados || p.hecho).map(([m, p]) => [(m - ABRE - 5) / 10, p]);
  for (let i = 0; ABRE + 5 + i * 10 < CIERRA; i++) {
    const min = ABRE + 5 + i * 10, h = min / 60, fija = fijas.find(([j]) => j === i)?.[1];
    let va = fija ?? null;
    if (!va) {
      const caben = todos.filter((p) => libre(p, i) && (p.cuando?.(h, d) ?? true) && !fijas.some(([j, q]) => q.id === p.id && j > i && j - i < DESCANSA));
      const cada = (p) => (p.familia === 'recuerdo' ? CADA_RECUERDO : 2), otros = caben.filter((p) => i - (deFamilia.get(p.familia) ?? -99) >= cada(p) && !fijas.some(([j, q]) => q.familia === p.familia && j > i && j - i < cada(p)));
      // Primero lo que pide el rato, después lo que hoy no ha salido o lleva más sin salir; y entre iguales, la suerte del día.
      const nota = (p) => (p.peso ?? 0) * 100 + Math.min(40, i - (ultima.get(p.id) ?? -99)) + (p.familia === 'recuerdo' ? 4 : 0) + 9 * suerte(`${d.dia} ${p.id} ${Math.floor(i / DESCANSA)}`);
      va = otros.sort((a, b) => nota(b) - nota(a))[0] ?? null;
      // Si queda uno solo y se acaba de ver otro, espera un turno: así no salen todos al empezar la hora y después nada. (810)
      if (montados && va && otros.length === 1 && !va.peso && va.familia !== 'recuerdo' && l.at(-1)?.programa) va = null;
    }
    if (va) { ultima.set(va.id, i); deFamilia.set(va.familia, i); }
    l.push({ min, programa: va });
  }
  return l;
}
/** El turno que empieza en ese minuto del día, o nada. */
export const turnoA = (lista, min) => lista.find((t) => t.min === min) ?? null;
/** El último turno que empezó a esa hora del reloj (`cielo.hora()`, que cambia cada minuto): a las 10:05 y a las 10:14, el de las 10:05. */
export const turnoDeHora = (lista, hora) => turnoA(lista, Math.floor((hora * 60 - 5) / 10 + 1e-6) * 10 + 5);
