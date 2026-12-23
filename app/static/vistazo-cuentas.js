// (483) «Todo de un vistazo»: las cuentas. Los cuatro gráficos comparten un solo calendario, así que hay un renglón por día y se lee igual en
// todos: el precio, lo que vale el saldo, lo que se puso, el costo promedio y los sats. Aquí no se toca la página.
import { entero, fechaLarga, pct, serieValor, usd0, usdSigno } from './lib.js';

/** @typedef {{ fecha: string, precio: number, valor: number, inv: number, sats: number, costo: number | null, compras: number, compra: number, venta: number, vivo: boolean }} Dia */

/** Un renglón por día con precio, desde la primera compra o desde que empieza el rango (`rango` en días; 0, todo). `compra` y `venta` son los sats
 * de ese día (y de los días sin precio que lo preceden); `compras`, cuántas iban.
 * @param {any[]} items @param {any[]} historico @param {number | null} vivo @param {string} hoy @param {number} rango @returns {Dia[]} */
export function diasDelVistazo(items, historico, vivo, hoy, rango) {
  const corte = rango ? new Date(Date.parse(hoy) - rango * 864e5).toISOString().slice(0, 10) : '', dias = [];
  let k = 0, compras = 0;
  for (const d of serieValor(items, historico, vivo, hoy)) {
    let compra = 0, venta = 0;
    for (; k < items.length && items[k].fecha <= d.fecha; k++) {
      if (items[k].tipo === 'venta') venta += items[k].sats;
      else { compra += items[k].sats; compras++; }
    }
    if (d.fecha >= corte) dias.push({ fecha: d.fecha, precio: d.precio, valor: d.valor, inv: d.inv, sats: d.sats, costo: d.sats > 0 ? (d.inv * 1e8) / d.sats : null, compras, compra, venta, vivo: Boolean(d.vivo) });
  }
  return dias;
}

/** El día con precio más cercano a una fecha. @param {Dia[]} dias @param {string} fecha */
export function indiceDe(dias, fecha) {
  let lo = 0, hi = dias.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (dias[m].fecha < fecha) lo = m + 1; else hi = m; }
  return lo && Date.parse(dias[lo].fecha) - Date.parse(fecha) > Date.parse(fecha) - Date.parse(dias[lo - 1].fecha) ? lo - 1 : lo;
}

const PLAZO = { 30: 'en 1 mes', 182: 'en 6 meses', 365: 'en 1 año' };
const cuantas = (n) => `${entero(n)} ${n === 1 ? 'compra' : 'compras'}`;

/** Lo que se lee de un día en los cuatro a la vez: su fecha, lo que pasó y, por gráfico, la cifra y su nota. `elegido`: es un día que se escogió, no el
 * de hoy. `libro`: a quien solo mira no se le tutea. `tono`: si lo que vale va por encima o por debajo de lo puesto.
 * @param {Dia[]} dias @param {number} i @param {{ elegido?: boolean, libro?: boolean, rango?: number }} [como] */
export function leerDia(dias, i, { elegido = false, libro = false, rango = 0 } = {}) {
  const d = dias[i], u = dias.at(-1), a = dias[0];
  // Con un rango más largo que el libro, los gráficos empiezan en la primera compra: se dice así.
  const desde = a.compras > (a.compra ? 1 : 0) && PLAZO[rango] ? PLAZO[rango] : `desde ${libro ? 'la' : 'tu'} primera compra`;
  const gan = d.valor - d.inv, dif = d.costo ? (d.precio / d.costo - 1) * 100 : 0, subio = d.sats - a.sats;
  const fecha = d.vivo ? 'Hoy' : fechaLarga(d.fecha);
  const paso = [d.compra && `${libro ? 'Compra de' : 'Compraste'} ${entero(d.compra)} sats`, d.venta && `${libro ? 'Salida de' : 'Vendiste o gastaste'} ${entero(d.venta)} sats`].filter(Boolean).join('. ') || (d.vivo ? fechaLarga(d.fecha) : d === u ? 'El último cierre' : 'Ese día no hubo movimientos');
  const lejos = Math.abs(dif) < 0.5 ? 'casi igual' : `un ${Math.abs(dif).toFixed(1)}% por ${dif < 0 ? 'debajo' : 'encima'}`;
  const paneles = {
    precio: [usd0(d.precio), elegido ? (d === u ? '' : `${pct((u.precio / d.precio - 1) * 100)} desde entonces`) : `${pct((d.precio / a.precio - 1) * 100)} ${desde}`],
    valor: [usd0(d.valor), `${libro ? 'Se puso' : 'Pusiste'} ${usd0(d.inv)}`, d.inv > 0 ? `${usdSigno(gan)} (${pct((gan / d.inv) * 100)})` : ''],
    costo: [d.costo ? usd0(d.costo) : '—', d.costo ? `BTC ${elegido && d !== u ? 'estaba' : 'está'} ${lejos}` : ''],
    sats: [entero(d.sats), elegido ? `${cuantas(d.compras)} hasta ese día` : `${cuantas(d.compras)}${subio > 0 && PLAZO[rango] && desde === PLAZO[rango] ? `, +${entero(subio)} ${desde}` : ''}`],
  };
  const frase = `${fecha}. ${paso}. Precio ${paneles.precio[0]}. ${libro ? 'El saldo vale' : 'Tu saldo vale'} ${paneles.valor[0]}. ${paneles.valor[1]}. Costo promedio ${paneles.costo[0]}. ${paneles.sats[0]} sats.`;
  return { fecha, paso, paneles, frase, tono: gan >= 0 ? 'sube' : 'baja' };
}
