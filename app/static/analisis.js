// 85 · Un único corte para las curvas, el calendario, el informe y el CSV.
// El saldo y el costo llegan de resumen(). Nunca se vuelve a restar la
// comisión de un traslado, ya contabilizada como gasto por el servidor.
import { sumarDias, sumarMeses, trasladosEfectivos, revisarUbicacion } from './lib.js';

const valida = (f) => /^\d{4}-\d\d-\d\d$/.test(f) && Number.isFinite(Date.parse(f)) && new Date(f).toISOString().slice(0,10) === f;
const intervalo = (a,b) => valida(a) && valida(b) && a >= '2009-01-03' && a <= b && b <= '9998-12-31' && Date.parse(b)-Date.parse(a) <= 36600*864e5;
const positivo = (v) => Number.isFinite(v) && v > 0;
const cierres = (hist) => new Map(hist.filter(([,p]) => positivo(p)));

/**
 * @param {{items: import('./lib.js').MovimientoAcumulado[], traslados: import('./lib.js').Traslado[],
 *   wallets: {id:number, nombre:string}[], historico: [string,number][], precio: number|null,
 *   desde: string, hasta: string, hoy: string}} datos
 */
export function informePeriodo({ items, traslados, wallets, historico, precio, desde, hasta, hoy }) {
  if (!intervalo(desde,hasta) || hasta > hoy) return null;
  const vistos = items.filter((m) => m.fecha <= hasta);
  const movimientos = traslados.filter((t) => t.fecha <= hasta && !t.anulada_ts);
  const tarifas = new Map();
  for (const t of movimientos) {
    if (t.sentido !== 'entre_wallets' || !t.comision) continue;
    tarifas.set(t.fecha, (tarifas.get(t.fecha) ?? 0) + t.comision);
  }
  let i = 0;
  while (i < vistos.length && vistos[i].fecha < desde) i++;
  const inicial = vistos[i - 1]?.satsAcum ?? 0;
  const precios = cierres(historico);
  let saldo = inicial, base = vistos[i-1]?.inv ?? 0;
  const corte = { entradas: 0, salidas: 0, compras: 0, ventas: 0, comisiones: 0, aportado: 0, diasActivos: 0 };
  const dias = [];
  const precioAnterior = precios.get(sumarDias(desde,-1)) ?? null;
  let anterior = precioAnterior;
  const fin = Date.parse(hasta);
  for (let t = Date.parse(desde); t <= fin; t += 864e5) {
    const fecha = new Date(t).toISOString().slice(0,10);
    let entradas = 0, salidas = 0, compras = 0, ventas = 0, aportado = 0;
    while (i < vistos.length && vistos[i].fecha === fecha) {
      const m = vistos[i++];
      if (m.tipo === 'venta') { salidas += m.sats; ventas++; }
      else { entradas += m.sats; compras++; aportado += m.monto; corte.aportado += m.monto; }
      saldo = m.satsAcum;
      base = m.inv;
    }
    const comisiones = tarifas.get(fecha) ?? 0;
    const p = fecha === hoy ? (precio && positivo(precio) ? precio : null) : precios.get(fecha) ?? null;
    const valor = p == null ? null : saldo * p / 1e8;
    const promedio = saldo > 0 ? base * 1e8 / saldo : null;
    const cambioBTC = p == null || anterior == null ? null : p - anterior;
    dias.push({ fecha, entradas, salidas, compras, ventas, comisiones, saldo, base, promedio, precio: p, valor, aportado, cambioBTC });
    anterior = p;
    if (compras + ventas) corte.diasActivos++;
    corte.entradas += entradas;
    corte.salidas += salidas;
    corte.compras += compras;
    corte.ventas += ventas;
    corte.comisiones += comisiones;
  }
  const { ubicacion, diferencias } = revisarUbicacion(trasladosEfectivos(movimientos, vistos), saldo, wallets);
  // La variación de 1 BTC se calcula entre extremos. Un hueco intermedio
  // sigue siendo un hueco en la vista diaria, aunque ambos extremos existan.
  const cambioBTC = anterior == null || precioAnterior == null ? null : anterior - precioAnterior;
  return { ...corte, desde, hasta, inicial, saldo, dias, ubicacion, diferencias, precio:anterior, cambioBTC };
}

/** Compra bruta en centavos, comisión en puntos básicos y cierre en USD
 * con dos decimales. Se trunca una sola vez a sats por operación.
 * @param {number} bruto @param {number} pb @param {number} usd
 */
function convertir(bruto, pb, usd) {
  const precio = Math.round(usd * 100);
  if (precio <= 0 || !Number.isSafeInteger(precio)) return null;
  const resultado = Number(BigInt(bruto) * BigInt(10000 - pb) * 10000n / BigInt(precio));
  return Number.isSafeInteger(resultado) ? resultado : null;
}

/**
 * @param {{desde:string, hasta:string, monto:number, cada:'semana'|'quincena'|'mes',
 *   comision:number, historico:[string,number][], hoyUTC:string}} datos
 */
export function simularDca({ desde, hasta, monto, cada, comision, historico, hoyUTC }) {
  if (!intervalo(desde, hasta) || !valida(hoyUTC) || !['semana','quincena','mes'].includes(cada)
      || !(monto >= .01 && monto <= 1000000) || !(comision >= 0 && comision < 100)) return null;
  const bruto = Math.round(monto * 100), pb = Math.round(comision * 100);
  if (Math.abs(monto * 100 - bruto) > 1e-6 || Math.abs(comision * 100 - pb) > 1e-6 || pb >= 10000) return null;
  const precios = cierres(historico), puntos = [], faltantes = [];
  let sats = 0;
  for (let i = 0; ; i++) {
    // El ancla es siempre el día original. 31 ene → 28 feb → 31 mar.
    const fecha = cada === 'mes' ? sumarMeses(desde, i) : sumarDias(desde, i * (cada === 'semana' ? 7 : 14));
    if (fecha > hasta) break;
    const p = fecha < hoyUTC ? precios.get(fecha) : null;
    if (!p) { faltantes.push(fecha); continue; }
    const compra = convertir(bruto, pb, p);
    if (compra == null || !Number.isSafeInteger(sats + compra)) return null;
    sats += compra;
    puntos.push({ fecha, p, compra, saldo: sats });
  }
  const pagado = bruto * puntos.length;
  const inicial = puntos[0]?.fecha === desde ? convertir(pagado, pb, puntos[0].p) : null;
  const precioFinal = hasta < hoyUTC ? precios.get(hasta) : null;
  return { puntos, faltantes, sats, inicial, pagado: pagado / 100, comisiones: pagado * pb / 1e6,
    promedio: sats > 0 ? pagado * 1e6 / sats : null, valor: precioFinal && puntos.length ? sats * precioFinal / 1e8 : null };
}

// Solo fechas ISO y cifras, sin nombres, notas, etiquetas o identificadores.
export function csvInforme(dias) {
  const usd = (v) => v == null ? '' : v.toFixed(2);
  return ['fecha,compras,salidas,entrada_sats,salida_sats,comision_red_sats,saldo_sats,costo_base_usd,promedio_usd_btc,precio_usd_btc,valor_usd',
    ...dias.map((d) => [d.fecha,d.compras,d.ventas,d.entradas,d.salidas,d.comisiones,d.saldo,usd(d.base),
      usd(d.promedio),usd(d.precio),usd(d.valor)].join(','))].join('\r\n') + '\r\n';
}

/** Dos cortes, una fila por día real. No se rellena con ceros la serie más corta. */
export function csvComparacion(a,b) {
  const usd = (v) => v == null ? '' : v.toFixed(2);
  const lineas = ['periodo,fecha,aporte_usd,entrada_sats,salida_sats,comision_red_sats,saldo_sats,precio_usd_btc,cambio_usd_btc'];
  for (const [periodo,r] of [['A',a],['B',b]]) {
    for (const d of r.dias) {
      lineas.push([periodo,d.fecha,usd(d.aportado),d.entradas,d.salidas,d.comisiones,d.saldo,usd(d.precio),usd(d.cambioBTC)].join(','));
    }
  }
  return lineas.join('\r\n') + '\r\n';
}
