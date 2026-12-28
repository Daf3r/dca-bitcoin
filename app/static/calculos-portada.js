// Cálculos de la primera cifra. Este módulo sin DOM se descarga antes del
// paisaje. Importar lib.js aquí volvería a poner todo el libro en la espera.
// Los tipos de dinero se comprueban con tsc (tests/tsconfig.json).

/**
 * Una compra, venta o gasto como lo devuelve la API (`/api/compras`).
 * @typedef {object} Movimiento
 * @property {number} id
 * @property {number} [revision] versión al abrir la edición
 * @property {string} fecha AAAA-MM-DD (se compara como texto)
 * @property {number} monto dólares
 * @property {number} precio dólares por BTC
 * @property {number} sats siempre positivos; una venta los resta
 * @property {'compra'|'venta'} tipo un gasto es una venta
 * @property {number} [creado] milisegundos
 * @property {string|null} [txid]
 * @property {string|null} [nota]
 * @property {boolean} [extra] compra extra por una caída
 * @property {string[]} [etiquetas]
 * @property {'exchange'|'billetera'} [destino] dónde están los sats (en una compra, dónde quedaron; en una venta o gasto, de dónde
 *   salieron): Quantfury (exchange, por defecto) o una wallet (billetera, con `wallet_id`)
 * @property {number|null} [wallet_id] con destino billetera, la wallet (null = «Mi wallet», la principal)
 * @property {number|string|null} [anulada_ts] la API solo da las vigentes; si viniera, está anulada
 */
/**
 * Un traslado entre el exchange y tu wallet, o de una wallet a otra (`/api/traslados`).
 * @typedef {object} Traslado
 * @property {number} id
 * @property {string} fecha
 * @property {number} sats lo que llegó a destino
 * @property {'a_wallet'|'a_exchange'|'entre_wallets'} sentido
 * @property {string|null} [txid]
 * @property {string|null} [nota]
 * @property {number} [creado]
 * @property {number|null} [wallet_id] la wallet que recibe o entrega (null = «Mi wallet», la principal); entre wallets, el origen
 * @property {number|null} [wallet_destino_id] (70) entre wallets, la que recibe (null = «Mi wallet»)
 * @property {number|null} [comision] (70) entre wallets, los sats de red que salieron del origen además de `sats`
 * @property {number|null} [comision_id] (70) el gasto (una venta) que descuenta esa comisión del saldo
 * @property {number|string|null} [anulada_ts] la lista normal solo incluye traslados vigentes
 */
/**
 * Un movimiento dentro de `resumen`: lo mismo más lo que va acumulando.
 * @typedef {Movimiento & { inv: number, satsAcum: number, realizada: number|null }} MovimientoAcumulado
 */

const nfUSD = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const nfUSD0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const nfInt = new Intl.NumberFormat('en-US');
const dfDia = new Intl.DateTimeFormat('es-SV', { day: 'numeric', month: 'short', year: 'numeric' });
const dfHora = new Intl.DateTimeFormat('es-SV', { hour: 'numeric', minute: '2-digit' });

const signo = (n) => (n > 0 ? '+' : n < 0 ? '−' : '');
export const usd = (n) => nfUSD.format(n);
export const usd0 = (n) => nfUSD0.format(n);
export const usdSigno = (n) => signo(n) + nfUSD.format(Math.abs(n));
/** La tinta del resumen y de Gráficos sigue los centavos visibles. */
export const importeVisible = n => n == null ? null : Math.abs(n) < .005 ? 0 : n;

export const pct = (n) => Math.abs(n) < .05 ? '0.0%' : signo(n) + Math.abs(n).toFixed(1) + '%';
export const entero = (n) => nfInt.format(Math.round(n));
const nfComp = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
export const btc = (sats) => (sats / 1e8).toFixed(8);
export const hora = (ts) => dfHora.format(new Date(ts));
/** Formas compactas (con signo, como usdSigno) para pantallas muy pequeñas (320 px): «+$1.2K», «−$79», «1.2M». Solo para cifras secundarias; el saldo nunca se abrevia. */
export const usdSignoCorto = (n) => {
  const a = Math.abs(n);
  if (a < .5) return a < .005 ? nfUSD0.format(0) : usdSigno(n);
  return signo(n) + (a < 1000 ? nfUSD0.format(a) : `$${nfComp.format(a)}`);
};

// «Hoy» es siempre el de El Salvador, como en el servidor (TZ del contenedor): así la fecha
// por defecto, la validación y la racha coinciden aunque el navegador esté en otra zona.
export const ZONA = 'America/El_Salvador';
const dfHoy = new Intl.DateTimeFormat('en-CA', { timeZone: ZONA, year: 'numeric', month: '2-digit', day: '2-digit' });
export const hoyISO = () => dfHoy.format(new Date());

/** @param {{pausa:{desde:string,hasta:string}|null}|null|undefined} plan @param {string} fecha */
export function enPausa(plan,fecha){
  return !!plan?.pausa&&plan.pausa.desde<=fecha&&fecha<=plan.pausa.hasta;
}
export const aFecha = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const fechaLarga = (s) => dfDia.format(aFecha(s)).replace('.', '');

// --------------------------------------------------------- hitos y montaña
/** Hitos: potencias de 10 desde 100k sats hasta `tope`. */
function hitosHasta(tope) {
  const out = [];
  for (let m = 1e5; m <= tope; m *= 10) out.push(m);
  return out;
}

/** El siguiente hito por encima de lo acumulado (36,578 → 100k; 100k → 1M). */
export const metaSiguiente = (sats) => {
  let m = 1e5;
  while (m <= sats) m *= 10;
  return m;
};

// Hasta dos decimales y sin ceros de más: 2.5M, 1.25M, 2.25 BTC (las etapas cercanas del campamento 21 tienen cuartos).
const num = (n) => (Number.isInteger(n) ? entero(n) : n.toFixed(2).replace(/0+$/, '').replace(/\.$/, ''));
export const nombreHito = (m) => (m >= 1e8 ? `${num(m / 1e8)} BTC` : m >= 1e6 ? `${num(m / 1e6)}M` : `${num(m / 1e3)}k`);

// Las metas de pocas semanas no siempre caen en múltiplos de 10,000.
// Solo abreviar si al leer el rótulo se recupera el valor exacto.
export function textoMeta(m, unidad=true) {
  if (m>=1e8) return m%1e6===0 ? nombreHito(m) : `${btc(m).replace(/0+$/,'')} BTC`;
  const cifra = m>=1e6 ? (m%1000 ? entero(m) : `${m/1e6}M`) :
    m>=1e3 ? `${m/1e3}k` : entero(m);
  return unidad ? `${cifra} ${m===1?'sat':'sats'}` : cifra;
}

// Etapas (campamento 21, «etapas más cercanas»): además de los campamentos (potencias de 10, las banderas de la montaña), metas
// intermedias. Las «de siempre» (2.5 y 5 de cada potencia: 250k, 500k, 2.5M, 5M…) siguen, y cada tramo entre ellas se parte en pasos
// iguales: 100k, después cada 250k hasta 2.5M, cada 500k hasta 5M, cada 1M hasta 10M, y así ×10 (cada 2.5M hasta 25M, cada 5M hasta
// 50M, cada 10M hasta 1 BTC…). Solo depende de los sats: es la misma escalera para cualquiera. `app/ritmo.py` tiene la misma tabla.
const ETAPAS_INICIO = [1e5, 2.5e5, 5e5, 7.5e5];
// De cada potencia d ≥ 1M, en cuartos de d: 1, 1.25 … 2.25 (cada cuarto), 2.5 … 4.5 (cada medio) y 5 … 9 (cada entero).
const ETAPAS_CUARTOS = [4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36];
/** La escalera de etapas, de menor a mayor (hasta 10^16 sats: de sobra). */
function* escalera() {
  yield* ETAPAS_INICIO;
  for (let d = 1e6; d <= 1e15; d *= 10) for (const k of ETAPAS_CUARTOS) yield (d / 4) * k;
}
export function etapasHasta(tope) {
  const out = [];
  for (const m of escalera()) { if (m > tope) break; out.push(m); }
  return out;
}
export const etapaSiguiente = (sats) => { for (const m of escalera()) if (m > sats) return m; return Number.POSITIVE_INFINITY; };
export const etapaAnterior = (sats) => { let prev = 0; for (const m of escalera()) { if (m > sats) break; prev = m; } return prev; };
/**
 * El rango de una etapa: `campamento` (potencia de 10: una bandera de la montaña), `principal` (las de siempre, 2.5 y 5 de cada potencia:
 * llevan sello de lacre) o `intermedia` (los pasos entre ellas: se celebran en ligero y no llevan sello).
 */
export function rangoEtapa(m) {
  if (!Number.isFinite(m)) return 'campamento';
  let d = 1e5;
  while (d * 10 <= m) d *= 10;
  if (m === d) return 'campamento';
  return m * 2 === d * 5 || m === d * 5 ? 'principal' : 'intermedia';
}

/** Un escenario hipotético con aportes vencidos. La primera aportación
 * ocurre dentro de un periodo. En USD se trunca a sats enteros en cada
 * compra. Se omite la fecha si supera los cinco años de la vista habitual.
 * @param {number} falta @param {number} importe @param {string} unidad
 * @param {number | null} precio @param {string} frecuencia @param {string} [hoy]
 */
export function simularAportes(falta, importe, unidad, precio, frecuencia, hoy = hoyISO()) {
  if (!Number.isSafeInteger(falta) || falta < 0 || !Number.isFinite(importe) || importe <= 0) return null;
  if (!['mes', 'semana', 'dos-semanas'].includes(frecuencia)) return null;
  let aporte = importe;
  if (unidad === 'usd') {
    if (!precio || !Number.isFinite(precio) || precio <= 0 || Math.abs(importe * 100 - Math.round(importe * 100)) > .000001) return null;
    aporte = Math.floor((Math.round(importe * 100) * 1e6) / precio);
  } else if (unidad !== 'sats') return null;
  if (!Number.isSafeInteger(aporte) || aporte <= 0) return null;
  const n = Math.ceil(falta / aporte);
  const dias = frecuencia === 'semana' ? 7 : 14;
  const horizonte = sumarMeses(hoy, 60);
  let fecha = null;
  if (frecuencia === 'mes' && n <= 60) fecha = sumarMeses(hoy, n);
  if (frecuencia !== 'mes' && n * dias <= 1830) {
    const d = sumarDias(hoy, n * dias);
    if (d <= horizonte) fecha = d;
  }
  return { aporte, n, fecha };
}

function mesesEntre(a, b) {
  const [ay, am] = a.split('-').map(Number);
  const [by, bm] = b.split('-').map(Number);
  const n = (by - ay) * 12 + bm - am;
  return n <= 0 ? 0 : n - Number(b < sumarMeses(a, n));
}

const SEMANA0 = Date.UTC(2000, 0, 3); // un lunes
export const semana = (f) => {
  const [y, m, d] = f.split('-').map(Number);
  return Math.floor((Date.UTC(y, m - 1, d) - SEMANA0) / (7 * 864e5));
};

/**
 * 1 si compras cada semana (o menos de 10 días entre compras), 2 si cada quincena. Pide al menos 4 semanas con
 * compra. Cuenta una sola fecha por semana (la primera): comprar de más en una caída del precio no cambia tu ritmo.
 */
function pasoSemanas(items) {
  const porSemana = new Map();
  for (const f of items.map((c) => c.fecha).sort()) if (!porSemana.has(semana(f))) porSemana.set(semana(f), f);
  const fechas = [...porSemana.values()].slice(-9);
  if (fechas.length < 4) return 1;
  const d = fechas.slice(1).map((f, i) => (Date.parse(f) - Date.parse(fechas[i])) / 864e5).sort((a, b) => a - b);
  return d[d.length >> 1] >= 10 ? 2 : 1;
}

// ------------------------------------------------------------- constancia
// Hitos de constancia: cuántas compras llevas y cuánto tiempo desde la primera. Premian no fallar.
const HITOS_COMPRAS = [10, 25, 50, 100, 200, 300, 500, 750, 1000];
const HITOS_MESES = [6, 12, 24, 36, 60, 120];

const soloCompras = (compras) => compras.filter((c) => c.tipo !== 'venta');
function medidasConstancia(compras) {
  const f = soloCompras(compras).map((c) => c.fecha).sort();
  return { n: f.length, primera: f[0] ?? null, meses: f.length ? mesesEntre(f[0], f[f.length - 1]) : 0 };
}

/** Suma meses a una fecha AAAA-MM-DD (sin pasar al mes siguiente: el 31 + 1 mes es el último día del mes). */
export function sumarMeses(f, n) {
  const [y, m, d] = f.split('-').map(Number);
  const t = Date.UTC(y, m - 1 + n, 1);
  const ult = new Date(Date.UTC(new Date(t).getUTCFullYear(), new Date(t).getUTCMonth() + 1, 0)).getUTCDate();
  return new Date(Date.UTC(new Date(t).getUTCFullYear(), new Date(t).getUTCMonth(), Math.min(d, ult))).toISOString().slice(0, 10);
}

/** Lo que falta para el siguiente hito de cantidad y de tiempo (tiempo medido hasta hoy). */
export function proximosHitosConstancia(compras, hoy = hoyISO()) {
  const { n, primera } = medidasConstancia(compras);
  const meses = primera ? mesesEntre(primera, hoy) : 0;
  const pn = HITOS_COMPRAS.find((h) => h > n);
  const pm = HITOS_MESES.find((m) => m > meses);
  return { n, meses, compras: pn ? { valor: pn, faltan: pn - n } : null, tiempo: pm ? { valor: pm, faltan: pm - meses } : null };
}

/** «hace 12 s», «hace 3 min», «hace 2 h»: para el precio en vivo. */
export function haceCuanto(ts, ahora = Date.now()) {
  const s = Math.max(0, Math.round((ahora - ts) / 1000));
  if (s < 5) return 'ahora';
  if (s < 60) return `hace ${s} s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `hace ${m} min`;
  return `hace ${Math.floor(m / 60)} h`;
}

/** Base que se retira en una venta, también al previsualizar una compra atrasada. */
function costoVendido(inv, saldo, sats) {
  return saldo > 0 ? Math.min(inv, (inv / saldo) * sats) : 0;
}

/**
 * Todo lo que muestran la cabecera y los reportes, sin tocar el DOM.
 * @param {Movimiento[]} compras compras, ventas y gastos (en cualquier orden)
 * @param {number|null|undefined} precio el precio vivo de BTC en dólares, si se conoce
 * @param {string} [hoy] AAAA-MM-DD de El Salvador
 */
export function resumen(compras, precio, hoy = hoyISO()) {
  // Movimientos: compras (suman sats) y ventas o gastos (restan). Mismo orden que el servidor: por fecha y,
  // dentro del mismo día, las compras antes que las ventas.
  const orden = [...compras].sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : Number(a.tipo === 'venta') - Number(b.tipo === 'venta') || a.id - b.id));
  // Costo promedio ponderado: al vender, el costo base baja en proporción a los sats que salen y la
  // ganancia realizada es lo recibido menos ese costo. Sin impuestos: es contabilidad, no declaración.
  let inv = 0, sats = 0, realizada = 0, comprado = 0, vendido = 0, satsComprados = 0;
  const items = orden.map((c) => {
    const venta = c.tipo === 'venta';
    let real = null;
    if (venta) {
      const base = costoVendido(inv, sats, c.sats);
      real = c.monto - base;
      inv -= base; sats -= c.sats; realizada += real; vendido += c.monto;
      if (sats <= 0) { sats = 0; inv = 0; }
    } else { inv += c.monto; sats += c.sats; comprado += c.monto; satsComprados += c.sats; }
    return { ...c, tipo: venta ? 'venta' : 'compra', inv, satsAcum: sats, realizada: real };
  });
  const n = items.length;
  const comprasItems = items.filter((c) => c.tipo !== 'venta');
  const nCompras = comprasItems.length;
  // Una venta total deja un resultado realizado que ya no depende de la cotización.
  const valor = n && !sats ? 0 : n && precio ? (sats / 1e8) * precio : null;
  const meta = metaSiguiente(sats);
  const etapa = etapaSiguiente(sats), etapaPrev = etapaAnterior(sats);

  // Las primeras llegadas pertenecen a la historia, incluso después de una venta.
  // Las etapas tienen orden creciente. Cada movimiento se visita a lo sumo una vez.
  const maximo = items.reduce((m, c) => Math.max(m, c.satsAcum), 0);
  const grandes = hitosHasta(Math.max(1e8, meta, maximo));
  let pos = 0;
  const camino = [...new Set([...etapasHasta(Math.max(etapa, maximo)), ...grandes])].sort((a, b) => a - b).map((m) => {
    while (pos < n && items[pos].satsAcum < m) pos++;
    const c = items[pos];
    return { m, mayor: grandes.includes(m), rango: rangoEtapa(m), fecha: c?.fecha ?? null, meses: c ? mesesEntre(items[0].fecha, c.fecha) : null };
  });
  const hitos = camino.filter(h => h.mayor).map(({ m, fecha, meses }) => ({ m, fecha, meses }));

  const limite = restarDias(hoy, 182);
  const ventana = items.filter((c) => c.fecha >= limite);
  // Ritmo neto de los últimos 6 meses (compras menos ventas); sin ritmo positivo no hay proyección.
  // Las compras extra (por una caída) no son tu ritmo habitual: no inflan la proyección.
  const netoVentana = ventana.reduce((a, c) => a + (c.tipo === 'venta' ? -c.sats : c.extra ? 0 : c.sats), 0);
  const satsMes = ventana.filter((c) => c.tipo !== 'venta' && !c.extra).length >= 3 && netoVentana > 0 ? (netoVentana / 182) * 30.44 : null;
  const meses = satsMes ? (etapa - sats) / satsMes : null;

  const anios = new Map();
  for (const c of comprasItems) {
    const y = c.fecha.slice(0, 4);
    const a = anios.get(y) ?? {
      anio: y, usd: 0, sats: 0, n: 0, meses: Array(12).fill(0),
      satsMes: Array(12).fill(0), nMes: Array(12).fill(0),
    };
    const mes = Number(c.fecha.slice(5, 7)) - 1;
    a.usd += c.monto; a.sats += c.sats; a.n++;
    a.meses[mes] += c.monto; a.satsMes[mes] += c.sats; a.nMes[mes]++;
    anios.set(y, a);
  }

  // La compra de la semana (racha, ritmo, «te toca», recordatorio) es la habitual: una compra extra por una caída no la cubre.
  const habituales = comprasItems.filter((c) => !c.extra);
  const porSemana = new Map();
  for (const c of habituales) porSemana.set(semana(c.fecha), (porSemana.get(semana(c.fecha)) ?? 0) + c.monto);
  // Semana = lunes a domingo en hora local. La semana en curso sin compra aún no rompe
  // la racha (le quedan días): entonces la referencia es la semana anterior, y la ventana
  // de 52 semanas termina en esa misma referencia para que ambas cuenten lo mismo.
  const actual = semana(hoy);
  const enCurso = porSemana.has(actual);
  const ref = enCurso ? actual : actual - 1;
  // Ritmo: cada semana o cada quincena (mediana de días entre tus últimas compras). Una racha es una
  // corrida de compras con no más de `paso` semanas entre una y otra; sigue viva mientras la última
  // compra no quede a más de `paso` semanas de hoy (la semana en curso aún no la rompe).
  const paso = pasoSemanas(habituales);
  let mejorRacha = 0, corrida = 0, previa = null, ini = null, mejorIni = null, mejorFin = null;
  for (const s of [...porSemana.keys()].sort((a, b) => a - b)) {
    if (previa !== null && s - previa <= paso) corrida++;
    else { corrida = 1; ini = s; }
    if (corrida > mejorRacha) { mejorRacha = corrida; mejorIni = ini; mejorFin = s; }
    previa = s;
  }
  // Cuándo empezó y acabó la mejor racha (primera compra de su primera semana y última de la última): «Tu historia».
  const fechasDe = (sem) => habituales.filter((c) => semana(c.fecha) === sem).map((c) => c.fecha).sort();
  const mejorRachaDesde = mejorIni === null ? null : fechasDe(mejorIni)[0], mejorRachaHasta = mejorFin === null ? null : fechasDe(mejorFin).at(-1);
  const racha = previa !== null && actual - previa <= paso ? corrida : 0;
  const venceSemanas = previa !== null ? previa + paso - actual : 0;
  const ultimas52 = Array.from({ length: 52 }, (_, i) => porSemana.get(ref - 51 + i) ?? 0);
  const semanasDesdePrimera = nCompras ? actual - semana(comprasItems[0].fecha) + 1 : 0;

  const porPrecio = [...comprasItems].sort((a, b) => a.precio - b.precio);
  return {
    items, n, nCompras, nVentas: n - nCompras, inv, sats, valor, sinCotizacion: !precio, realizada, comprado, vendido, satsComprados,
    total: valor == null ? null : realizada + (valor - inv),
    gan: valor == null ? null : valor - inv,
    pct: valor == null || !inv ? null : ((valor - inv) / inv) * 100,
    promedio: sats ? (inv * 1e8) / sats : null,
    meta, hitos, etapa, etapaPrev, camino,
    nExtra: comprasItems.filter((c) => c.extra).length,
    satsHabituales: habituales.reduce((a, c) => a + c.sats, 0),
    nHabituales: habituales.length,
    satsMes,
    // Solo la siguiente meta y solo si es alcanzable en un plazo razonable.
    proyeccion: meses != null && meses > 0 && meses <= 60 ? meses : null,
    anios: [...anios.values()],
    constancia: proximosHitosConstancia(comprasItems, hoy),
    racha, mejorRacha, mejorRachaDesde, mejorRachaHasta, paso, venceSemanas, ultimas52, semanaRef: ref, semanasConCompra: porSemana.size, semanaEnCurso: enCurso, semanasDesdePrimera,
    mejor: porPrecio[0] ?? null, peor: porPrecio.at(-1) ?? null,
  };
}

/**
 * Qué toca según tu ritmo (con 3 compras habituales o más), a partir del resumen:
 * hecho (ya compraste esta semana) · aldia (quincenal, aún sobra una semana) · toca (esta semana vence la racha)
 * · ultimo (es domingo) · perdida (la racha se reinició). Es un recordatorio, no un reproche.
 */
export function tocaComprar(R, hoy = hoyISO()) {
  if (!R || R.nHabituales < 3) return null;
  const d = R.paso - R.venceSemanas; // semanas desde tu última compra (0 = esta semana)
  if (d <= 0) return { estado: 'hecho', vence: R.venceSemanas };
  if (d < R.paso) return { estado: 'aldia', vence: R.venceSemanas };
  if (d === R.paso) return { estado: aFecha(hoy).getDay() === 0 ? 'ultimo' : 'toca', racha: R.racha };
  return { estado: 'perdida', mejor: R.mejorRacha };
}

// ---------------------------------------------------------- gráfico de precio
/** Serie [{fecha, p}] desde los cierres diarios; el último punto es siempre el precio en vivo. */
export function serieGrafico(historico, precioVivo, hoy = hoyISO()) {
  const s = historico.map(([fecha, p]) => ({ fecha, p }));
  if (!precioVivo) return s;
  const ult = s.at(-1);
  // Las velas son UTC: por la noche en El Salvador la última ya puede ser "mañana".
  if (ult && ult.fecha >= hoy) s[s.length - 1] = { fecha: ult.fecha, p: precioVivo, vivo: true };
  else s.push({ fecha: hoy, p: precioVivo, vivo: true });
  return s;
}

/**
 * Lo que pusiste y lo que vale, día a día desde tu primera compra. `items` son los movimientos de `resumen()`
 * (con `inv`, el invertido neto, y `satsAcum`, el saldo, tras cada uno). `valor` es el saldo de sats al precio de
 * cada día; el último punto usa el precio vivo. Cada punto lleva `p: valor` para poder decimarlo con `muestrear`.
 */
export function serieValor(items, historico, vivo, hoy = hoyISO()) {
  if (!items.length) return [];
  const primera = items[0].fecha;
  const out = [];
  let k = -1; // último movimiento con fecha <= día
  for (const d of serieGrafico(historico, vivo, hoy)) {
    if (d.fecha < primera) continue;
    while (k + 1 < items.length && items[k + 1].fecha <= d.fecha) k++;
    if (k < 0) continue;
    const it = items[k];
    const valor = (it.satsAcum * d.p) / 1e8;
    out.push({ fecha: d.fecha, inv: it.inv, sats: it.satsAcum, precio: d.p, valor, p: valor, vivo: d.vivo });
  }
  return out;
}

/**
 * Cuánto subió o bajó el precio desde el cierre de ayer (UTC, que es como se guardan los cierres diarios): { pct, cierre, fecha }.
 * Con menos de 3 cierres, sin precio o sin ningún cierre anterior a hoy, no hay dato (null).
 */
export function variacionAyer(historico, vivo, hoyUtc = new Date().toISOString().slice(0, 10)) {
  if (!vivo || !historico || historico.length < 3) return null;
  // El histórico viene ordenado. Casi siempre basta leer uno o dos cierres.
  for (let i = historico.length - 1; i >= 0; i--) {
    const [fecha, cierre] = historico[i];
    if (fecha >= hoyUtc) continue;
    if (!(cierre > 0) || !Number.isFinite(cierre)) return null;
    return { pct: (vivo / cierre - 1) * 100, cierre, fecha };
  }
  return null;
}


/** «Ayer» exige el cierre UTC de ayer. Una laguna en la serie no se rellena con otra fecha. */
export function variacionDelDia(historico, precio, ahora = Date.now()) {
  const v = variacionAyer(historico, precio, new Date(ahora).toISOString().slice(0, 10));
  return v && v.fecha === new Date(ahora - 864e5).toISOString().slice(0, 10) ? v : null;
}

/**
 * «Número bonito» (idea 41): el saldo es capicúa (1,234,321), repite una cifra (777,777), es una escalera (123,456) o
 * recuerda a los 21 millones (2,100,000). Devuelve la razón en una palabra o null. Con menos de 4 cifras no cuenta:
 * 11 o 22 sats no son una rareza.
 */
export function numeroBonito(sats) {
  const s = String(Math.floor(sats));
  if (!(sats >= 1000) || s.length < 4) return null;
  if (/^(\d)\1+$/.test(s)) return 'repetido';
  if (s.length >= 5 && '0123456789'.includes(s)) return 'escalera';
  if (s.length >= 5 && s === [...s].reverse().join('')) return 'capicúa';
  if (/^21(0+)$/.test(s) && s.length >= 6) return '21';
  return null;
}
export const TEXTO_BONITO = { repetido: 'número bonito · todo repetido', escalera: 'número bonito · una escalera', 'capicúa': 'número bonito · capicúa', 21: 'número bonito · como los 21 millones' };

/** Cuántas pupusas (idea 28, huevo de pascua): a un precio fijo en dólares; sin precio no se calcula. */
export function enPupusas(valorUsd, precio = 0.75) {
  return valorUsd > 0 ? Math.floor(valorUsd / precio) : null;
}
const restarDias = (hoy, n) => {
  const [y, m, d] = hoy.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d - n)).toISOString().slice(0, 10);
};
/** Suma (o resta, con `n` negativo) días a una fecha AAAA-MM-DD. */
export const sumarDias = (f, n) => restarDias(f, -n);

// Compartidos con lib.js, fuera de su interfaz pública.
export {
  HITOS_COMPRAS, HITOS_MESES, SEMANA0, costoVendido, dfHoy, hitosHasta, medidasConstancia, mesesEntre, nfComp,
  num, restarDias,
};

/** Por dónde va la talla de la próxima medalla (487): 0, el dibujo a lápiz; 1, el canto; 2, el cerro o los pinos; 3, el número; 4, tallada y encerada. */
export const pasoDeTalla = (/** @type {number} */ avance) => [0.15, 0.4, 0.65, 0.9].filter((x) => avance >= x).length;
