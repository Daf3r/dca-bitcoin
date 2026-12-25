// (552) La cueva detrás de la cascada, con palabras: qué campamentos tienen ya su cristal y lo que se cuenta de cada uno. La dibuja valle3d/fuente/cueva.js.
import { R, vozLibro } from './estado.js';
import { fechaLarga, nombreHito } from './lib.js';

const PRIMERO = 1e5, ULTIMO = 1e15;
/** Los campamentos que se alcanzaron, de abajo arriba, y el que sigue. */
function campamentos() {
  const hechos = [];
  let m = PRIMERO;
  for (; m <= ULTIMO && R.sats >= m; m *= 10) hechos.push(m);
  return { hechos, sigue: m <= ULTIMO ? m : 0 };
}
/** Cuántos cristales hay encendidos y si queda uno por despertar. Es lo único que recibe el valle: ninguna cifra. */
export const cristales = () => { const { hechos, sigue } = campamentos(); return { hechos: hechos.length, sigue: Boolean(sigue) }; };
/** @returns {[string, string]} */
export function cartelDeLaCueva() {
  const { hechos, sigue } = campamentos(), nombres = hechos.map(nombreHito), libro = vozLibro();
  const duerme = sigue ? ` El de ${nombreHito(sigue)} todavía duerme.` : '';
  if (!hechos.length) return ['La cueva de los cristales', `Aquí nace un cristal con cada campamento.${duerme}`];
  const cuales = nombres.length > 1 ? `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}` : nombres[0];
  return ['La cueva de los cristales', `Hay un cristal por cada campamento que ${libro ? 'alcanzó el libro' : 'alcanzaste'}: ${cuales}.${duerme}`];
}
/** Lo que dice un cristal al tocarlo; `i`, su lugar (0, el de 100 mil sats). */
export function delCristal(i) {
  const m = PRIMERO * 10 ** i, fecha = (R.camino ?? []).find((h) => h.m === m)?.fecha;
  if (R.sats < m) return `El de ${nombreHito(m)} todavía duerme`;
  return `Campamento ${nombreHito(m)}${fecha ? ` · ${fechaLarga(fecha)}` : ''}`;
}
