// (801) Los recuerdos que la tele puede enseñar: solo lo que pasó de verdad. Un campamento o una etapa cuenta si una compra de ese día la cruzó, mirando lo que hay hoy en el libro: si una
// compra se corrige o se anula, su recuerdo cambia o desaparece con ella. Cuentas puras: ni guarda, ni pide nada.
import { restarDias } from './calculos-portada.js';
import { altitud, escalaMontana, etapasHasta, hoyISO, nombreHito, rangoEtapa, satsEn, semanasManta } from './lib.js';

/** Lo que lleva menos de un mes todavía es noticia, no recuerdo. */
export const REPOSA = 30;
/** Más abajo de esto, dos recuerdos se verían en el mismo sitio del camino: ahí se queda el primero. */
const APARTE = 0.035;
const ORDEN = ['Primer', 'Segundo', 'Tercer', 'Cuarto', 'Quinto', 'Sexto'];
const dfLarga = new Intl.DateTimeFormat('es-SV', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
/** «14 de enero de 2026». */
export const fechaEntera = (/** @type {string} */ f) => dfLarga.format(new Date(`${f}T12:00:00Z`));

/**
 * @typedef {object} Recuerdo
 * @property {'primera' | 'campamento' | 'etapa'} clase
 * @property {number} m el umbral en sats; 0, la primera compra
 * @property {string} fecha
 * @property {string} titulo sin tutear y sin montos de compra: lo lee la sala entera
 * @property {string} tuyo lo mismo, para quien es dueño del libro
 * @property {string} cuando
 * @property {number} alt dónde iba, en la montaña de hoy
 * @property {number} campo qué campamento es, o -1
 */
/** @param {{ fecha: string, sats: number, tipo?: string }[]} items los movimientos vigentes @param {string} [hoy] @returns {Recuerdo[]} del más viejo al más nuevo */
export function recuerdosDelLibro(items, hoy = hoyISO()) {
  const compras = (items ?? []).filter((c) => c.tipo !== 'venta' && c.fecha <= hoy);
  if (!compras.length) return [];
  const saldo = satsEn(items, hoy), esc = escalaMontana(saldo, 3), hasta = restarDias(hoy, REPOSA), dias = [...new Set(compras.map((c) => c.fecha))].sort();
  /** @type {Recuerdo[]} */
  const l = [];
  const cuenta = (clase, m, fecha, titulo, tuyo) => { const s = satsEn(items, fecha); l.push({ clase, m, fecha, titulo, tuyo, cuando: fechaEntera(fecha), alt: altitud(s, esc), campo: esc.campos.indexOf(m) }); };
  if (dias[0] <= hasta) cuenta('primera', 0, dias[0], 'La primera compra', 'Tu primera compra');
  for (const m of etapasHasta(saldo)) {
    if (m > saldo) continue; // si ya no está, no se celebra
    // El día que lo cruzó por primera vez: el de antes estaba debajo, y ese día hubo compra.
    const dia = dias.find((f) => satsEn(items, f) >= m), n = Math.round(Math.log10(m)) - 4, campamento = rangoEtapa(m) === 'campamento';
    if (!dia || dia > hasta || dia === dias[0] || satsEn(items, restarDias(dia, 1)) >= m) continue;
    const nombre = campamento ? `${ORDEN[n - 1] ?? 'Otro'} campamento` : `${nombreHito(m)} sats`;
    cuenta(campamento ? 'campamento' : 'etapa', m, dia, nombre, campamento ? `Tu ${nombre.toLowerCase()}` : nombre);
  }
  // El mismo día puede cruzar dos: se queda la más grande. Y dos que caigan en el mismo sitio se verían iguales.
  return l.filter((r, i) => !l.some((q, j) => j > i && q.fecha === r.fecha)).filter((r, i, t) => r.clase !== 'etapa' || !t.some((q, j) => j !== i && (q.clase !== 'etapa' || j < i) && Math.abs(q.alt - r.alt) < APARTE));
}
/** Los faroles del camino como estaban ese día: una semana, un farol; 1 si tuvo compra. */
export const farolesDe = (items, fecha) => semanasManta(items.filter((c) => c.fecha <= fecha), fecha).celdas.map((c) => (c.n ? 1 : 0));
/** (819) La manta de la tele: el tono de cada semana, de 0 (sin compra) a 4, de la más vieja a la de ahora. Un libro sin estrenar tiene solo la de ahora, clara: la manta que empieza. */
export const tonosDe = (items, fecha) => { const l = semanasManta(items.filter((c) => c.fecha <= fecha), fecha).celdas.map((c) => c.tono); return l.length ? l : [0]; };
/** Si hoy se cumplen años de él, cuántos. El 29 de febrero se recuerda el 28. */
export function aniosDe(fecha, hoy) {
  const n = Number(hoy.slice(0, 4)) - Number(fecha.slice(0, 4)), mismo = fecha.slice(5) === hoy.slice(5) || (fecha.slice(5) === '02-29' && hoy.slice(5) === '02-28' && new Date(`${hoy.slice(0, 4)}-02-29T12:00:00Z`).getUTCDate() !== 29);
  return n > 0 && mismo ? n : 0;
}
