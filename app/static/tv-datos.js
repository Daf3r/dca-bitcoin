// (680) Lo que dice el letrero de la tele, sacado de los datos del libro: cuentas puras, sin tocar la página. En una tabla caben unas veinte letras: una palabra y la cifra.
import { entero, escalaMontana, fechaCorta, fechaEscrita, nombreHito, pct, usd, usd0, usdMovimiento } from './lib.js';

/**
 * Cada parte es [texto] o [texto, 1] si es la cifra: va más grande y más clara.
 * @typedef {[string, 1?][]} Partes
 * @typedef {{ k: string, partes: Partes }} Turno
 * @typedef {{ altura: number, corte: boolean, hace: string, hora: number | null, fechas: string[][] }} Nodo
 * @typedef {{ hoy: string, sats: number, precio: number | null, vigente: boolean, desdePrecio?: string, inv: number, gan: number | null, pct: number | null, variacion?: number | null,
 *   ultimo?: { fecha: string, sats: number, monto: number, tipo: string } | null, rango?: { min: number, max: number, periodo: string } | null, nodo?: Nodo | null, montana?: string | null }} DatosTele
 */
/** Lo que dura cada turno. */
export const TURNO_MS = 20_000;
const signo = (/** @type {number} */ n) => (n < 0 ? '−' : '+'), sinSigno = (/** @type {number} */ n) => (Math.abs(n) < 1e5 ? usd : usd0)(Math.abs(n));

/** «aprox. mayo de 2028» no cabe entero en la tabla. */
const corta = (/** @type {string} */ x) => x.replace(/^aprox\. (\S{3})\S* de (\d+)$/, 'hacia $1 $2');
/** La última compra (o venta), como la dice el letrero. @param {NonNullable<DatosTele['ultimo']>} u @returns {Turno} */
export const turnoDeCompra = (u) => ({ k: 'compra', partes: [[u.tipo === 'venta' ? 'venta' : 'compra'], [`${u.tipo === 'venta' ? '−' : '+'}${entero(u.sats)}`, 1], ['sats']] });
/** La meta a la que se acaba de llegar. @param {number} meta @returns {Turno} */
export const turnoDeMeta = (meta) => ({ k: 'meta', partes: [['se llegó a'], [nombreHito(meta), 1]] });

/**
 * Todo lo que se turna: `vale`, que vuelve cada minuto; los `principales`, uno por minuto; y los `otros`, también uno por minuto. Lo que no se sabe (sin precio, sin nodo, sin
 * compras) no tiene turno.
 * @param {DatosTele} d @returns {{ vale: Turno | null, principales: Turno[], otros: Turno[] }}
 */
export function turnosTele(d) {
  /** @type {Turno[]} */
  const principales = [], otros = [], { nodo, ultimo: u } = d, cima = escalaMontana(d.sats, 3).cima, falta = entero(cima - d.sats), [dia, mes] = (fechaEscrita(d.hoy, d.hoy).match(/^(\S+ \d+) de (\S{3})/) ?? ['', fechaCorta(d.hoy), '']).slice(1);
  const pon = (/** @type {Turno[]} */ l, /** @type {string} */ k, /** @type {Partes} */ ...partes) => { l.push({ k, partes }); };
  if (u) principales.push(turnoDeCompra(u)); else pon(principales, 'vacio', ['todavía no hay compras']);
  // Desde diez cifras, el «para 1 BTC» lo dice el rótulo de la cumbre, que se enciende a la vez: así la letra no se encoge.
  pon(principales, 'falta', ['faltan'], [falta, 1], ...(falta.length > 9 ? [] : /** @type {Partes} */ ([[`para ${nombreHito(cima)}`]])));
  // Sin color ni flecha: el signo lo dice.
  if (u && d.precio && d.gan != null && d.inv > 0) pon(principales, 'resultado', ['resultado'], [`${signo(d.gan)}${sinSigno(d.gan)}`, 1]);
  if (nodo) pon(principales, 'bloque', ['bloque'], [entero(nodo.altura), 1], ...(nodo.corte ? /** @type {Partes} */ ([['sin conexión']]) : []));
  pon(principales, 'fecha', [`${dia} ${mes}`.trim(), 1]);

  if (d.precio && !d.vigente && d.desdePrecio) pon(otros, 'precio-viejo', ['precio de las'], [d.desdePrecio, 1]);
  if (!d.precio) pon(otros, 'sin-precio', ['el precio no ha llegado']);
  if (d.precio && d.vigente && d.variacion != null) pon(otros, 'ayer', ['bitcoin'], [pct(d.variacion), 1], ['desde ayer']);
  if (nodo?.hace) pon(otros, 'llego', ['el bloque llegó'], [nodo.hace.replace('hace un momento', 'ahora'), 1]);
  if (u) pon(otros, 'cuando', [`${u.tipo === 'venta' ? 'venta' : 'compra'} del ${fechaCorta(u.fecha)}`], [usdMovimiento(u.monto), 1]);
  if (d.rango) pon(otros, 'rango', [`en ${d.rango.periodo}`], [d.rango.min === d.rango.max ? usd0(d.rango.min) : `${usd0(d.rango.min)} a ${usd0(d.rango.max)}`, 1]);
  if (nodo && nodo.hora != null) pon(otros, 'hora', [String(nodo.hora), 1], [`${nodo.hora === 1 ? 'bloque' : 'bloques'} en una hora`]);
  if (u && d.precio && d.pct != null) pon(otros, 'por-ciento', ['resultado'], [pct(d.pct), 1]);
  for (const [que, cuando] of nodo?.fechas ?? []) if (cuando) pon(otros, 'red', [que[0].toLowerCase() + que.slice(1)], [corta(cuando), 1]); else pon(otros, 'red', [que]);
  if (d.montana) pon(otros, 'montana', [`Montaña «${d.montana}»`, 1]);
  return { vale: u && d.precio ? { k: 'vale', partes: [['hoy valen'], [usd((d.sats * d.precio) / 1e8), 1]] } : null, principales, otros };
}

/**
 * A quién le toca. Sale del reloj: a la misma hora, todas las teles dicen lo mismo. En cada minuto, primero lo que valen, luego uno de los principales y luego uno de los otros;
 * si alguno no está, lo que se decía se queda. @param {number} ms @param {ReturnType<typeof turnosTele>} t @returns {Turno}
 */
export function turnoDe(ms, { vale, principales, otros }) {
  const minuto = Math.floor(ms / 60_000), va = principales[minuto % principales.length], cual = Math.floor((ms % 60_000) / TURNO_MS);
  return (cual === 0 ? vale : cual === 2 ? otros[minuto % Math.max(1, otros.length)] : null) ?? va;
}
/** Lo mismo, en una línea para leerla o para el cielo. @param {Turno} t */
export function enLinea({ partes }) {
  const l = partes.map(([x]) => x).join(' ');
  return l[0].toUpperCase() + l.slice(1);
}
