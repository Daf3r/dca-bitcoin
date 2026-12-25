// (585) La noche de cine, la sábana de la plaza cuenta el libro: la montaña con su sendero, que se enciende desde la primera compra al paso que de
// verdad llevó. Al valle le llega como alturas de 0 a 1, sin fechas ni sats, y solo aquí, en la app: el Modo ambiental y las visitas (ambiente-3d.js)
// no cargan este módulo y ven las sombras de siempre. Lo que se dibuja está en valle3d/fuente/cine.js.
import { R, vozLibro } from './estado.js';
import { cartelDePlaza } from './dia-3d.js';
import { aFecha, altitud, escalaMontana, hoyISO } from './lib.js';

const PASOS = 64;
/** Por dónde iba el libro, de la primera compra a hoy, a pasos iguales de tiempo. Sin compras, nada.
 * @param {{ fecha: string, satsAcum: number }[]} items @param {number} sats @param {string} hoy @returns {string | undefined} */
export function alturasDelLibro(items, sats, hoy) {
  if (!items.length) return undefined;
  const orden = items.map((c) => /** @type {[number, number]} */ ([aFecha(c.fecha).getTime(), c.satsAcum])).sort((a, b) => a[0] - b[0]), esc = escalaMontana(sats, 3), de = orden[0][0], dura = Math.max(0, aFecha(hoy).getTime() - de), a = [];
  for (let i = 0, j = 0; i <= PASOS; i++) {
    while (j < orden.length - 1 && orden[j + 1][0] <= de + (dura * i) / PASOS) j++;
    a.push(Math.round(altitud(orden[j][1], esc) * 1e4) / 1e4);
  }
  a[PASOS] = Math.round(altitud(sats, esc) * 1e4) / 1e4;
  return JSON.stringify({ a, c: esc.campos.length });
}
/** La película de hoy para el valle, solo mientras hay cine. @param {string} turno */
export const peliculaDeHoy = (turno) => (turno === 'vi-cine' ? alturasDelLibro(R.items ?? [], R.sats, hoyISO()) : undefined);
/** El cartel de la plaza dentro de la app. @param {{ momento: string, renglones?: string[] }} valle @returns {[string, string]} */
export const cartelConCine = (valle) => (valle.momento === 'cine' && R.items?.length
  ? ['Cine en la plaza', vozLibro() ? 'Hoy pasan la película del libro: el sendero, encendido desde la primera compra.' : 'Hoy pasan tu película: el sendero, encendido desde tu primera compra.']
  : cartelDePlaza(valle));
