// (516) «La orilla»: las paradas son un paseo junto al lago. Aquí, del libro a los metros y al lugar: cuentas puras, sin DOM.
// El número de la parada dice el lugar, y es el mismo en todos los aparatos. No se guarda nada.
import { etapasHasta } from './calculos-portada.js';
import { MAPA } from './mapa.js';
import { lugares } from './rumbo.js';

/** Lo que mide una parada corriente y una etapa, en metros del valle. */
export const PARADA = 18, HITO = 36;

/** Las seis regiones, en su orden, con sus seis lugares: uno de cada clase y nunca dos de la misma seguidos. Los identificadores de los seis
 * de siempre no cambian (`tren` es el pinar; `cabina`, el teleférico): de ellos salen sus fotos y sus trajes. */
export const REGIONES = [
  { id: 'lago', nombre: 'El lago', lugares: [['faro', 'Mirador del faro', 'descanso'], ['molino', 'Molino del río', 'oficio'], ['embarcadero', 'El embarcadero', 'viaje'], ['garzas', 'La isla de las garzas', 'animales'], ['vado', 'El vado', 'cruce'], ['ninfas', 'Las ninfas', 'naturaleza']] },
  { id: 'bosque', nombre: 'El bosque', lugares: [['tren', 'Paso del pinar', 'viaje'], ['ceiba', 'La ceiba vieja', 'naturaleza'], ['apiario', 'El apiario', 'animales'], ['aserradero', 'El aserradero', 'oficio'], ['tronco', 'El tronco caído', 'cruce'], ['casa', 'La casa del árbol', 'descanso']] },
  { id: 'cafetal', nombre: 'El cafetal', lugares: [['beneficio', 'El beneficio de café', 'oficio'], ['cabina', 'Teleférico', 'viaje'], ['maquilishuat', 'El maquilishuat', 'naturaleza'], ['hamacas', 'Las hamacas', 'descanso'], ['torogoces', 'El paredón de los torogoces', 'animales'], ['bugambilias', 'El túnel de bugambilias', 'cruce']] },
  { id: 'talleres', nombre: 'Los talleres', lugares: [['horno', 'El horno de barro', 'oficio'], ['anil', 'El paso de añil', 'cruce'], ['cristal', 'Jardín de cristal', 'naturaleza'], ['palomar', 'El palomar', 'animales'], ['bus', 'La parada del bus', 'viaje'], ['pupuseria', 'La pupusería', 'descanso']] },
  { id: 'canon', nombre: 'El cañón', lugares: [['puente', 'El puente colgante', 'cruce'], ['termales', 'Las termales', 'descanso'], ['iguanas', 'Las iguanas al sol', 'animales'], ['salinas', 'Las salinas', 'oficio'], ['garrucha', 'La garrucha', 'viaje'], ['salto', 'El salto', 'naturaleza']] },
  { id: 'cerro', nombre: 'El cerro del viento', lugares: [['globo', 'El globo', 'viaje'], ['rebano', 'El rebaño', 'animales'], ['girasoles', 'El girasolar', 'naturaleza'], ['nido', 'Nido de nubes', 'descanso'], ['piscuchas', 'El taller de piscuchas', 'oficio'], ['escalera', 'La escalera de nubes', 'cruce']] },
];
/** (667, 834) Los mapas con seis paradas propias, una de cada clase, y sus dos hitos. Van en los sitios que se alcancen desde que ese mapa es el que se ve (`suya`, rumbo.js): lo ya
 * caminado no cambia de nombre. Después vuelven los seis del lago, que ahí también son suyos, y otra vez desde el principio. */
const PROPIAS = {
  remiendo: {
    region: { id: 'costura', nombre: 'La costura' },
    lugares: [['alfiletero', 'El alfiletero', 'descanso'], ['telar', 'El telar de los puentes', 'oficio'], ['relojes', 'La parada de los dos relojes', 'viaje'], ['gata', 'La gata y su ovillo', 'animales'], ['cierre', 'El puente de cierre', 'cruce'], ['jardin', 'El jardín de dos estaciones', 'naturaleza']],
    hitos: [['dedal', 'El dedal'], ['puntada', 'La gran puntada']],
  },
  tortuga: {
    region: { id: 'arrecife', nombre: 'El arrecife' },
    lugares: [['hamaca', 'La hamaca', 'descanso'], ['golfina', 'La golfina', 'oficio'], ['vela', 'La concha con vela', 'viaje'], ['tortuguitas', 'Las tortuguitas', 'animales'], ['rayas', 'El vado de las rayas', 'cruce'], ['poza', 'La poza que brilla', 'naturaleza']],
    hitos: [['aleta', 'La laguna de la tortuga'], ['perla', 'La última perla']],
  },
  islas: {
    region: { id: 'puerto', nombre: 'El puerto' },
    lugares: [['redmar', 'La red sobre el agua', 'descanso'], ['veleria', 'La velería', 'oficio'], ['botadura', 'La rampa de las lanchas', 'viaje'], ['cofagaviotas', 'La cofa de las gaviotas', 'animales'], ['barriles', 'El puente de barriles', 'cruce'], ['pozonubes', 'El pozo de nubes', 'naturaleza']],
    hitos: [['granproa', 'La gran proa'], ['campanaislas', 'La campana de las islas']],
  },
};
/** Las etapas que tienen su propio hito. Las demás se turnan los dos del lago. */
const HITOS = {
  4e6: ['arco', 'El arco de las campanas'], 4.5e6: ['escalinata', 'La gran escalinata'], 5e6: ['observatorio', 'El observatorio'], 6e6: ['acueducto', 'El acueducto'],
  7e6: ['anfiteatro', 'El anfiteatro'], 8e6: ['vapor', 'El barco de vapor'], 9e6: ['reloj', 'El reloj de sol'], 1e7: ['cumbre', 'La cumbre'],
};
/** Los que ya se hicieron. De los demás se enseña el prado con su letrero hasta que llegue su región. */
const HECHOS = new Set(['faro', 'molino', 'embarcadero', 'garzas', 'vado', 'ninfas', 'arco', 'escalinata']);
/** (667, 692) Los propios de un mapa también están hechos. Sus fotos van solo en la carpeta de ese mapa, el único que los nombra. */
const SUYOS = new Set(Object.values(PROPIAS).flatMap((l) => [...l.lugares, ...l.hitos].map(([id]) => id)));
const TODOS = REGIONES.flatMap((r) => r.lugares.map(([id, nombre, clase]) => ({ id, nombre, clase, region: r.id })));
/** Los de un mapa con paradas propias, en su orden. @param {string} mapa */
export const propios = (mapa) => PROPIAS[mapa] && [...PROPIAS[mapa].lugares.map(([id, nombre, clase]) => ({ id, nombre, clase, region: PROPIAS[mapa].region.id })), ...TODOS.slice(0, 6)];

/** El lugar de una parada (`rumbo.js`). Las de antes del paseo, sin `turno`, conservan el suyo: uno de los seis de siempre.
 * @param {{ m?: number, orden: number, turno?: number|null, suya?: number, permanente?: boolean }} p
 * @returns {{ id: string, nombre: string, clase?: string, region?: string }} */
export function lugarDeParada(p, mapa = MAPA.id) {
  if (p.turno == null) return deSiempre(p);
  const suyos = p.suya == null ? null : propios(mapa);
  if (suyos && !p.permanente) return suyos[p.suya % suyos.length];
  if (!p.permanente) return TODOS[p.turno % TODOS.length];
  // Una etapa no gasta turno: queda en la región de la parada que acaba de pasar.
  const van = etapasHasta(p.m).length % 2, [id, nombre] = suyos && ![4e6, 4.5e6, 1e7].includes(p.m) ? PROPIAS[mapa].hitos[van] : HITOS[p.m] ?? HITOS[van ? 4e6 : 4.5e6];
  if (suyos) return { id, nombre, clase: 'hito', region: suyos[Math.max(0, p.suya - 1) % suyos.length].region };
  return { id, nombre, clase: 'hito', region: TODOS[Math.max(0, p.turno - 1) % TODOS.length].region };
}
function deSiempre(p) {
  const [id, nombre] = lugares[p.orden % lugares.length];
  return { id, nombre };
}
export const estaHecho = (id) => HECHOS.has(id) || SUYOS.has(id);
/** Si tiene su foto: los hechos y los cuatro de antes del paseo. */
export const conFoto = (id) => estaHecho(id) || lugares.some(([l]) => l === id);

/** Si ya se llegó a ese lugar alguna vez. La parada donde arranca el paseo cuenta también por el lugar que tenía antes: su traje no se pierde. */
export const visitado = (ruta, id) => ruta.pasadas.some((p) => lugarDeParada(p).id === id || (p.turno === 0 && deSiempre(p).id === id));
/** Lo que «Tú» lleva en la mochila (691): una cuenta por región completa o por etapa, y las paradas de la región donde va. Las de antes del paseo no dejan. */
export function mochila(ruta) {
  /** @type {{ de: string, m: number, fecha?: string, nombre?: string }[]} */
  const cuentas = [];
  /** @type {any[]} */
  let van = [];
  let donde = null;
  const junta = () => { if (van.length) cuentas.push({ de: donde, m: van.at(-1).m, fecha: van.at(-1).fecha }); van = []; };
  for (const p of ruta.pasadas) {
    if (p.turno == null) continue;
    const { id, nombre, clase, region } = lugarDeParada(p);
    if (clase === 'hito') { cuentas.push({ de: 'oro', m: p.m, fecha: p.fecha, nombre }); continue; }
    if (region !== donde) { junta(); donde = region; }
    van.push({ ...p, id, nombre, clase, region });
    if (van.length === 6) junta();
  }
  return { cuentas: cuentas.slice(-18), van };
}
/** Lo mismo en una palabra, que es como lo recibe el valle en 3D (tu-recuerdos.js). */
export function claveRecuerdos(ruta) {
  const { cuentas, van } = mochila(ruta);
  return `${cuentas.map((c) => c.de).join('.')}:${van.map((p) => `${p.clase}_${p.id}_${p.region}`).join('.')}`;
}
/** Una región con su nombre y sus seis lugares, en el orden en que se caminan. */
export function regionDe(id) {
  const mapa = Object.keys(PROPIAS).find((m) => PROPIAS[m].region.id === id);
  return mapa ? { nombre: PROPIAS[mapa].region.nombre, lugares: (propios(mapa) ?? []).slice(0, 6) } : { nombre: REGIONES.find((r) => r.id === id)?.nombre ?? '', lugares: TODOS.filter((l) => l.region === id) };
}
/** (834) La región propia del mapa que se ve. La de otro mapa nunca aparece en este. */
export const REGION_PROPIA = PROPIAS[MAPA.id]?.region.id ?? 'costura';
/** La última llegada a cada lugar, de la más antigua a la más reciente. */
export function album(ruta) {
  const de = new Map();
  for (const p of ruta.pasadas) { const { id } = lugarDeParada(p); de.delete(id); de.set(id, p); }
  return [...de.values()];
}

/** (521) El nombre dentro de una frase: «el molino del río», «la isla de las garzas». */
export const conArticulo = (nombre) => (/^(el|la|los|las) /i.test(nombre) ? nombre[0].toLowerCase() + nombre.slice(1) : `el ${nombre[0].toLowerCase()}${nombre.slice(1)}`);
/** «al molino del río», «a la isla de las garzas». */
export const alLugar = (nombre) => `a ${conArticulo(nombre)}`.replace(/^a el /, 'al ');
/** Varios lugares en un renglón: «Molino, arco y embarcadero». Con más de tres, cuántos faltan. @param {string[]} nombres */
export function enFila(nombres) {
  const cortos = nombres.map((n) => conArticulo(n).replace(/^\S+ /, '').replace(/^(mirador|molino|arco|horno|beneficio|barco|telar|gata) .+/, '$1'));
  const l = cortos.length > 3 ? [...cortos.slice(0, 3), `${cortos.length - 3} más`] : cortos, junta = l.length > 1 ? `${l.slice(0, -1).join(', ')} ${/^h?i/.test(l.at(-1)) ? 'e' : 'y'} ${l.at(-1)}` : l[0];
  return junta[0].toUpperCase() + junta.slice(1);
}

/** Los lugares del paseo, de izquierda a derecha: los que ya se pasaron, con su fecha, y los tres que vienen. `x`: a cuántos metros del
 * primero está su centro, que es donde se llega. */
export function paseo(ruta) {
  let x = 0, antes = 0;
  // Si una venta dejó el saldo por debajo de una etapa ya cruzada, esa etapa es otra vez la que sigue: va una sola vez, como meta.
  const sigue = ruta.paradas[0]?.m ?? Infinity;
  return [...ruta.pasadas.filter((p) => p.turno != null && p.m < sigue), ...ruta.paradas].map((p, i) => {
    const ancho = p.permanente ? HITO : PARADA;
    if (i) x += (antes + ancho) / 2;
    antes = ancho;
    return { ...p, ...lugarDeParada(p), ancho, x };
  });
}
/** En qué metro del paseo va un saldo: la fracción andada entre un lugar y el siguiente. Con `tu`, donde está «Tú»: una venta no lo devuelve de un lugar al
 * que ya llegó. @param {ReturnType<typeof paseo>} lista @param {number} sats */
export function metros(lista, sats, tu = false) {
  const i = lista.findIndex((p) => p.m > sats && !(tu && p.fecha));
  if (i < 0) return lista.at(-1)?.x ?? 0;
  const p = lista[i], de = lista[i - 1]?.x ?? p.x - p.ancho;
  return de + (p.x - de) * Math.max(0, Math.min(1, (sats - p.desde) / (p.m - p.desde)));
}
