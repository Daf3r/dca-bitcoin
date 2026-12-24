// 590 a 592 · Las cuentas de las tarjetas vivas de Gráficos, sin página: las comprueba tests/graficos_vivos.mjs.
import { horaSV } from './lib.js';

const H = 3600;
/**
 * (591) La vuelta del precio: las últimas 24 horas, de las velas del servidor (`[hora, abre, mínimo, máximo, cierra]`) y el precio de ahora, que
 * es el que enseña el resto de la app. `puntos`: el precio a cada hora en punto y el de ahora; `corta` marca donde falta una hora, que no se rellena.
 * @param {number[][]} velas @param {number} ahora en segundos @param {number | null} precio
 */
export function vueltaDelPrecio(velas, ahora, precio) {
  const lista = velas.filter(([t]) => t >= (Math.floor(ahora / H) - 23) * H && t <= ahora);
  /** @type {{ ts: number, precio: number, corta?: boolean, ahora?: boolean }[]} */
  const puntos = [];
  let fin = 0, alto = null, bajo = null;
  for (const [t, abre, minimo, maximo, cierra] of lista) {
    if (t !== fin) puntos.push({ ts: t, precio: abre, corta: true });
    fin = t + H;
    if (fin <= ahora) puntos.push({ ts: fin, precio: cierra });
    if (!alto || maximo > alto.precio) alto = { ts: t, precio: maximo };
    if (!bajo || minimo < bajo.precio) bajo = { ts: t, precio: minimo };
  }
  if (precio) {
    // La lectura vale diez minutos: al cambiar la hora, la vela nueva puede tardar un poco y no es un hueco.
    puntos.push({ ts: ahora, precio, ahora: true, ...(ahora - fin > H / 4 && { corta: true }) });
    if (!alto || precio >= alto.precio) alto = { ts: ahora, precio, ahora: true };
    if (!bajo || precio <= bajo.precio) bajo = { ts: ahora, precio, ahora: true };
  }
  return { velas: lista, puntos, alto, bajo, huecos: lista.length ? 24 - lista.length : 0 };
}
/** Los grados de una hora en el reloj de 24: el mediodía arriba y la medianoche abajo. @param {number} ts en segundos */
export const giroDeHora = (ts) => { const { h, m, s } = horaSV(ts * 1000); return (h + m / 60 + s / H) * 15 - 180; };
/** «a las 3 p. m.», «ayer al mediodía», «a la medianoche». Con `minutos`, la hora exacta. @param {number} ts @param {number} ahora */
export function cuandoFue(ts, ahora, minutos = false) {
  const dia = (t) => Math.floor((t - 6 * H) / 86400), { h, m } = horaSV(ts * 1000), n = ((h + 11) % 12) + 1, s = h < 12 ? 'a.\u00a0m.' : 'p.\u00a0m.', exacta = minutos && m;
  const hora = !exacta && h === 12 ? 'al mediodía' : !exacta && !h ? 'a la medianoche' : `${n === 1 ? 'a la' : 'a las'} ${n}${exacta ? `:${String(m).padStart(2, '0')}` : ''}\u00a0${s}`;
  return `${dia(ts) < dia(ahora) && h ? 'ayer ' : ''}${hora}`; // la medianoche no es de ayer ni de hoy: es una sola en 24 horas
}
