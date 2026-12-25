// 590 a 592 · Las cuentas de las tarjetas vivas de Gráficos, sin página: las comprueba tests/graficos_vivos.mjs.
import { aFecha, horaSV, sumarDias } from './lib.js';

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
/** Los grados `g`, a no menos de 11 de la manecilla (`mano`), por el lado en que ya estaban. @param {number} g @param {number} mano */
export const aparta = (g, mano) => { const d = ((g - mano + 540) % 360 + 360) % 360 - 180; return Math.abs(d) < 11 ? mano + (d > 0 ? 11 : -11) : g; };
/** «a las 3 p. m.», «ayer al mediodía», «a la medianoche». Con `minutos`, la hora exacta. @param {number} ts @param {number} ahora */
export function cuandoFue(ts, ahora, minutos = false) {
  const dia = (t) => Math.floor((t - 6 * H) / 86400), { h, m } = horaSV(ts * 1000), n = ((h + 11) % 12) + 1, s = h < 12 ? 'a.\u00a0m.' : 'p.\u00a0m.', exacta = minutos && m;
  const hora = !exacta && h === 12 ? 'al mediodía' : !exacta && !h ? 'a la medianoche' : `${n === 1 ? 'a la' : 'a las'} ${n}${exacta ? `:${String(m).padStart(2, '0')}` : ''}\u00a0${s}`;
  return `${dia(ts) < dia(ahora) && h ? 'ayer ' : ''}${hora}`; // la medianoche no es de ayer ni de hoy: es una sola en 24 horas
}
/** Lo mismo, sin tanta exactitud: «hacia las 3 p. m.», «ayer hacia el mediodía», «hacia la medianoche». @param {number} ts @param {number} ahora */
export const haciaCuando = (ts, ahora) => cuandoFue(ts, ahora).replace(/\bal /, 'hacia el ').replace(/\ba (las?) /, 'hacia $1 ');

// (592) De qué en qué se juntan las compras cuando no caben una a una. La semana empieza el lunes.
const JUNTAS = [
  ['un día', (f) => f], ['una semana', (f) => sumarDias(f, -((aFecha(f).getDay() + 6) % 7))], ['un mes', (f) => f.slice(0, 7)],
  ['tres meses', (f) => `${f.slice(0, 4)}-${Math.floor((Number(f.slice(5, 7)) - 1) / 3)}`], ['un año', (f) => f.slice(0, 4)],
];
/**
 * (592) Los farolitos del lago: uno por compra, en orden, con lo que ha cambiado BTC desde su precio (la misma cuenta del comprobante). Si no caben
 * (`tope`), cada uno junta las de un día, una semana, un mes…, al precio promedio de esas compras. `alto` va de 0 (el más bajo) a 1 (el más alto) en
 * escala logarítmica, para que quepan juntos un −20 % y un +2,000 %; `cuerda` es la altura del 0 %, el precio del día en que se compró.
 * @param {{ id: number, fecha: string, tipo?: string, sats: number, monto: number, precio: number }[]} items @param {number} precio @param {number} tope
 */
export function farolitos(items, precio, tope) {
  const compras = items.filter((c) => c.tipo !== 'venta' && c.precio > 0), cambio = (p) => (precio / p - 1) * 100;
  let junta = '', grupos = compras.map((c) => [c]);
  for (const [nombre, clave] of JUNTAS) {
    if (grupos.length <= tope) break;
    /** @type {Map<string, typeof compras>} */
    const por = new Map();
    for (const c of compras) { const k = clave(c.fecha), g = por.get(k); if (g) g.push(c); else por.set(k, [c]); }
    grupos = [...por.values()];
    junta = nombre;
  }
  const luces = grupos.map((g) => {
    const sats = g.reduce((s, c) => s + c.sats, 0), p = g.length > 1 ? (g.reduce((s, c) => s + c.monto, 0) * 1e8) / sats : g[0].precio;
    return { ids: g.map((c) => c.id), desde: g[0].fecha, hasta: g.at(-1).fecha, sats, precio: p, cambio: cambio(p), alto: 0 };
  });
  // Un 0.05 % es un «0.0 %» en pantalla: ni más ni menos.
  const cuantas = (si) => compras.filter((c) => si(cambio(c.precio))).length;
  const arriba = Math.max(5, ...luces.map((l) => l.cambio)), abajo = Math.min(-5, ...luces.map((l) => l.cambio));
  const en = (c) => (Math.log1p(c / 100) - Math.log1p(abajo / 100)) / (Math.log1p(arriba / 100) - Math.log1p(abajo / 100));
  for (const l of luces) l.alto = en(l.cambio);
  return { luces, junta, compras: compras.length, mas: cuantas((c) => c >= 0.05), menos: cuantas((c) => c <= -0.05), arriba, abajo, cuerda: en(0) };
}
