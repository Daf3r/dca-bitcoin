import { archivo, primeraPagina, sierraDelMes } from './arte-archivo.js';
import { satsConUnidad, unidadSats, agruparPorMes, comisionesDeRed, cuentaDelMes, hoyISO, nombreWallet, piedritasPorCompra, textoPiedritas, ultimaPiedrita, ultimoMovimiento, entero, etiquetasUsadas, tituloMes, fechasDeMes, fechaCorta, fechaLarga, filtrarMovimientos, inicioDeMes, mempoolUrl, movimientosLista, ordenarMovimientos, pct, textoResultadosLista, textoVerMas, tramoHasta, usdMovimiento, usd0, usdSigno } from './lib.js';
import { avisar } from './avisar.js';
import { cargarCompras } from './datos.js';
import { pegado } from './cifras.js';
import { apacheta, piedrita } from './arte.js';
import { copiarTexto } from './copiar.js';
import { llevarA, pintarFranja, seguirMeses } from './franja-ano.js';
import { ico } from './iconos.js';
import { osito } from './ositos.js';
import { $, R, S, api, esAdmin, normalizar, precioVigente, reducido, vozLibro } from './estado.js';
import { abrirComprobante } from './comprobante.js';
import { abrirHoja, esc } from './hoja.js';
import { cumpleDeHoy, pintar } from './pintar.js';

// ----------------------------------------------------------------- lista
// Compras, ventas y traslados en una sola lista, agrupada por mes, con búsqueda, filtros y orden (solo cambian lo que se ve aquí:
// los totales de la pantalla son siempre los de todo) y «Ver más» para no pintar cientos de filas de una vez.
const INICIAL = 8;
const PASO = 25;
// (Campamento 475) Al saltar a un mes con la franja se amplía lo pintado, hasta estas filas; más lejos, la lista empieza en ese mes.
const TOPE_SALTO = 100;
// (Campamento 71) En escritorio y por pestañas la lista tiene la página entera para ella: el primer tramo trae 20 (con 8, y las filas de
// un renglón, la página se quedaba a medias). En el teléfono, la tablet y «todo junto», los 8 de siempre.
const ANCHA = window.matchMedia('(min-width: 1100px)');
const primerTramo = () => (ANCHA.matches && document.documentElement.hasAttribute('data-pestanas') ? 20 : INICIAL);
const CLAVE_ORDEN = 'libro.lista.orden';
const ORDENES = ['recientes', 'antiguas', 'monto', 'sats'];
function ordenGuardado() {
  try { const o = localStorage.getItem(CLAVE_ORDEN); return ORDENES.includes(o) ? o : 'recientes'; } catch { return 'recientes'; }
}
const F = { texto: '', filtro: 'todos', desde: '', hasta: '', etiqueta: '', orden: ordenGuardado(), inicio: 0, limite: INICIAL };
const hayFiltros = () => !!(F.texto.trim() || F.filtro !== 'todos' || F.desde || F.hasta || F.etiqueta);
// (Campamento 63) En el teléfono los tipos y «Fechas y orden» van plegados bajo «Filtros». Lo abierto lo decide quien toca: nada lo cierra
// solo (tampoco quitar los filtros), y cerrado, el botón dice qué filtro hay («Filtros: compras»). La búsqueda se ve en su campo.
let filtrosAbiertos = false;
let fechasAbiertas = false;
let visitaHistoria = null;
let filtrosEnLibroCorto = false;
const NOMBRE_FILTRO = { compra: 'compras', venta: 'ventas', traslado: 'traslados', extra: 'extra', txid: 'con TXID' };
function pintarControles() {
  const puestos = [F.filtro !== 'todos' ? NOMBRE_FILTRO[F.filtro] : '', F.desde || F.hasta ? 'fechas' : '', F.etiqueta ? 'etiqueta' : ''].filter(Boolean);
  const b = $('l-filtros');
  b.textContent = !puestos.length ? 'Filtros' : puestos.length === 1 ? `Filtros: ${puestos[0]}` : `Filtros: ${puestos.length}`;
  b.setAttribute('aria-expanded', String(filtrosAbiertos));
  $('l-ctl').dataset.filtros = filtrosAbiertos ? '1' : '';
  $('l-mas').setAttribute('aria-expanded', String(fechasAbiertas));
  $('l-mas-c').hidden = !fechasAbiertas;
}
function quitarFiltros() {
  filtrosEnLibroCorto = false;
  Object.assign(F, { texto: '', filtro: 'todos', desde: '', hasta: '', etiqueta: '', inicio: 0, limite: INICIAL });
  $('l-buscar').value = ''; $('l-desde').value = ''; $('l-hasta').value = ''; $('l-etq').value = '';
  document.querySelectorAll('#l-chips button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.f === 'todos')));
}

/**
 * La apacheta (campamento 15B, idea 47): un lector deja una piedrita en una compra con un toque (una por persona; otro toque la quita); el dueño
 * ve quién las dejó. Una venta o un traslado no reciben piedritas.
 */
function htmlPiedritas(id, porCompra) {
  const lista = porCompra.get(id) ?? [];
  const texto = textoPiedritas(lista);
  if (esAdmin()) return lista.length ? `<span class="f-pie"><span class="f-pie-ico" aria-hidden="true">${apacheta(lista.length)}</span><span>${esc(texto)}</span></span>` : '';
  const mia = lista.some((x) => x.quien === S.usuario);
  const otros = lista.filter((x) => x.quien !== S.usuario); // a ti no se te nombra: tu botón ya lo dice
  return `<button type="button" class="f-pie-b" data-id="${id}" aria-pressed="${mia}"><span class="f-pie-ico" aria-hidden="true">${piedrita()}</span>${mia ? 'Dejaste una piedrita' : 'Dejar una piedrita'}</button>` +
    (otros.length ? `<span class="f-pie f-pie-otros">${esc(textoPiedritas(otros))}</span>` : '');
}
/** Los traslados llevan su propia línea; el botón de TXID y el de la nota van en una fila aparte, hermana del botón de editar (no anidados). */
function htmlExtras(m, porCompra) {
  const partes = [];
  if (mempoolUrl(m.txid)) {
    partes.push(`<a class="f-tx" href="${mempoolUrl(m.txid)}" target="_blank" rel="noopener noreferrer">Ver en mempool.space ${ico('externo')}<span class="sr"> (se abre en otra pestaña)</span></a><span class="f-est" data-txid="${m.txid}"></span>`);
    partes.push(`<button type="button" class="f-copiar" data-txid="${m.txid}">${ico('copiar')} Copiar TXID</button>`);
  }
  if (esAdmin() && m.tipo !== 'traslado' && m.nota) partes.push(`<button type="button" class="f-nota-b" data-id="${m.id}">${ico('lapiz')} Editar nota</button>`);
  if (m.tipo === 'compra') partes.push(htmlPiedritas(m.id, porCompra)); // la apacheta (15B): los demás dejan una piedrita; el dueño las ve
  return partes.length ? `<div class="f-txw">${partes.join('')}</div>` : '';
}
/** La fecha de la fila como una marca del sendero: el día grande y el mes debajo (el texto sigue siendo «11 nov»). */
function htmlFecha(fecha) {
  const [dia, ...mes] = fechaCorta(fecha).split(' ');
  return `<span class="f-fecha"><b>${dia}</b> <small>${mes.join(' ')}</small></span>`;
}
/** Altitud (saldo en sats) al terminar cada mes, para la cota de la bitácora: { 'AAAA-MM': sats }, en orden. */
function cotasPorMes() {
  const cotas = new Map();
  for (const it of R.items) cotas.set(it.fecha.slice(0, 7), it.satsAcum); // R.items va en orden: queda el último de cada mes
  return cotas;
}
/** La cota de un mes: su saldo al cierre o, si ese mes no hubo compras ni ventas, el del último mes anterior que sí. */
function cotaDe(cotas, mes) {
  if (cotas.has(mes)) return cotas.get(mes);
  let v = null;
  for (const [k, sats] of cotas) { if (k > mes) break; v = sats; }
  return v;
}
/** «Traslado a tu wallet»; con más de una wallet, a cuál («a «Ledger»»; la principal, «Mi wallet»). */
function textoTraslado(t, aW) {
  if (t.sentido === 'entre_wallets') {
    // (70) Entre wallets: «Mi wallet → Ledger», cada una en su etiqueta (la flecha se lee «a»), y su comisión de red si la hubo.
    const et = (id) => `<span class="f-wal">${esc(nombreWallet(S.wallets, id ?? 0))}</span>`;
    return `Entre wallets · ${et(t.wallet_id)}<span aria-hidden="true"> → </span><span class="sr"> a </span>${et(t.wallet_destino_id)}${t.comision ? ` · ${satsConUnidad(t.comision)} de comisión` : ''}`;
  }
  const w = !S.wallets.length && !t.wallet_id ? (vozLibro() ? 'la wallet' : 'tu wallet') : (t.wallet_id ? `«${esc(nombreWallet(S.wallets, t.wallet_id))}»` : 'Mi wallet');
  return aW ? `Traslado a ${w}` : `Traslado de ${w} al exchange`;
}
/** Una fila de traslado: no es compra ni venta, solo mueve sats entre el exchange y tu wallet. */
function htmlTraslado(m) {
  const t = m.ref;
  const aW = t.sentido === 'a_wallet';
  return `<li data-clave="${m.clave}"><button type="button" class="fila" data-tras="${t.id}" data-tipo="traslado">` +
    '<span class="sr">Ver el traslado del </span>' + htmlFecha(t.fecha) +
    `<span class="f-sats">${ico('traslado')} ${entero(t.sats)} <small>${unidadSats(t.sats)}</small></span>` +
    `<span class="f-det">${textoTraslado(t, aW)}${t.nota ? ` · ${esc(t.nota)}` : ''}</span>` +
    `<span class="f-var"></span></button>${htmlExtras(m)}</li>`;
}
// Precios en porcentaje para las compras y resultado realizado en
// dólares para las salidas. La tabla y la lista comparten el redondeo.
function comparacion(m) {
  const c=m.ref, venta=m.tipo==='venta';
  const n=venta ? c.realizada : S.precio && c.precio ? (S.precio/c.precio-1)*100 : null;
  if (n == null || m.tipo==='traslado') return {texto:'',tono:''};
  const v=Math.abs(n)<(venta ? .005 : .05) ? 0 : n;
  return {texto:venta?usdSigno(v):pct(v),tono:!v?'':v>0?'sube':'baja'};
}

function htmlFila(m, porCompra, enlaces) {
  if (m.tipo === 'traslado') return htmlTraslado(m);
  const c = m.ref;
  const venta = c.tipo === 'venta';
  const comision = venta && enlaces.has(c.id);
  const {texto,tono} = comparacion(m);
  const origen = comision ? 'comisión de red' : venta ? 'venta o gasto' : 'compra';
  const marca = comision ? 'Comisión de red · ' : venta ? 'Venta o gasto · ' : '';
  const nombre = venta ? 'Realizado' : precioVigente() ? 'BTC' : 'BTC anterior';
  const etiqueta = texto ? `<small class="f-mide"${venta?' aria-hidden="true"':''}>${nombre} </small>` : '';
  const flecha = tono ? `${ico(tono)}<span class="sr">${tono} </span>` : '';
  const textoV = texto ? `${flecha}${texto}<span class="sr">${venta ? ' de ganancia realizada' : ' desde entonces'}</span>` : '';
  const concepto = c.nota && !(comision && c.nota === 'Comisión de red') ? ` · ${esc(c.nota)}` : '';
  // Todos pueden consultar el comprobante. Editar queda dentro para quien anota.
  return `<li data-clave="${m.clave}"><button type="button" class="fila" data-id="${c.id}" data-tipo="${venta ? 'venta' : 'compra'}"${comision?' data-comision=""':''}${c.extra ? ' data-extra="1"' : ''}>` +
    `<span class="sr">Ver la ${origen} del </span>` + htmlFecha(c.fecha) +
    `<span class="f-sats">${venta ? '−' : '+'}${entero(c.sats)} <small>${unidadSats(c.sats)}</small></span>` +
    `<span class="f-det">${marca}${c.extra ? `<b class="f-extra">${ico('rayo')} Extra</b> · ` : ''}${c.destino === 'billetera' ? `<b class="f-bill">${venta ? 'Desde' : 'En'} «${esc(nombreWallet(S.wallets, c.wallet_id ?? 0))}»</b> · ` : ''}${usdMovimiento(c.monto)} a ${usd0(c.precio)}${concepto}${c.etiquetas?.length ? ` · ${c.etiquetas.map((e) => `<span class="f-et">${esc(e)}</span>`).join(' ')}` : ''}</span>` +
    `<span class="f-cambio">${etiqueta}<span class="f-var"${tono ? ` data-tono="${tono}"` : ''}>${textoV}</span></span></button>${htmlExtras(m, porCompra)}</li>`;
}

// 244 · Una cabecera por mes. Se suma el grupo completo que pasó los
// filtros, aunque todavía queden filas por mostrar con «Ver más».
function cabeceraMes(g, enlaces, cota, abierto) {
  const {entradas,salidas,traslados,comisiones,cambio} = cuentaDelMes(g.movs,enlaces);
  const suma = satsConUnidad;
  const acotado = hayFiltros();
  const rotulo = acotado ? 'Cambio del filtro' : 'Cambio del mes';
  const balance = (cambio > 0 ? '+' : cambio < 0 ? '−' : '') + suma(Math.abs(cambio));
  const tope = Math.max(entradas,salidas,1);
  const dato = (nombre,n,clase) => `<div class="mes-${clase}"><dt>${nombre}</dt><dd>${suma(n)}</dd>
    <dd class="mes-peso" aria-hidden="true"><meter min="0" max="${tope}" value="${n}"></meter></dd></div>`;
  const extra = (nombre,n) => `<div><dt>${nombre}</dt><dd>${suma(n)}</dd></div>`;
  const nombres = g.resumen.replace('venta','salida').split(' · ')
    .map((parte,i) => `<span class="nw">${i ? '· ' : ''}${esc(parte)}</span>`).join(' ');
  return `<li class="mes-cab">
    <details data-balance="${g.mes}"${abierto?' open':''}>
      <summary>
        ${sierraDelMes(g.mes)}
        <h3>${g.etiqueta} <small><span class="mes-punto">· </span>${nombres}</small></h3>
        <span class="mes-cota"><span>${rotulo}</span> <b>${balance}</b></span>
      </summary>
      <dl>
        ${dato('Entradas',entradas,'entradas')}
        ${dato('Salidas',salidas,'salidas')}
        ${comisiones ? extra('Comisión incluida en salidas',comisiones) : ''}
        ${traslados ? extra('Traslados sin cambio de saldo',traslados) : ''}
        ${!acotado && cota != null ? extra(g.mes === hoyISO().slice(0,7) ? 'Saldo del libro' : 'Saldo al cierre',cota) : ''}
      </dl>
    </details>
  </li>`;
}

// Resalte de lo recién guardado: cuando la fila se ve por primera vez, brilla un momento (aunque se guarde con la vista arriba).
let resalte = null; // { clave, desplazar, hasta }
/** Pide resaltar un movimiento en la lista (y, al editar, llevarlo a la vista). */
export function resaltar(clave, { desplazar = false } = {}) { resalte = { clave, desplazar, hasta: Date.now() + 5 * 60_000 }; }
let observador = null;
function aplicarResalte(host) {
  observador?.disconnect();
  if (!resalte) return;
  if (Date.now() > resalte.hasta) { resalte = null; return; }
  const li = host.querySelector(`li[data-clave="${resalte.clave}"]`);
  if (!li) return;
  if (resalte.desplazar) { li.scrollIntoView({ block: 'center', behavior: reducido() ? 'auto' : 'smooth' }); resalte.desplazar = false; }
  observador = new IntersectionObserver((avisos) => {
    if (!avisos.at(-1).isIntersecting) return;
    observador.disconnect();
    resalte = null;
    li.classList.add('resalte');
    setTimeout(() => li.classList.remove('resalte'), 2600);
  }, { threshold: 0.6 });
  observador.observe(li);
}

let previas = null; // lo último que se pintó, para animar lo que entra y lo que sale cuando solo cambian los datos
const MAX_ANIMADAS = 3;
function reordenarAnimado(host, viejos, filas, firma) {
  const claves = filas.map((m) => m.clave);
  if (previas && previas.firma === firma && !reducido()) {
    const nuevas = claves.filter((k) => !previas.claves.includes(k));
    const idos = previas.claves.filter((k) => !claves.includes(k));
    if (nuevas.length + idos.length <= MAX_ANIMADAS) {
      for (const k of nuevas) host.querySelector(`li[data-clave="${k}"]`)?.classList.add('entra');
      for (const k of idos) {
        const v = viejos.get(k);
        if (!v) continue;
        const g = v.node.cloneNode(true);
        g.classList.add('sale');
        g.inert = true;
        g.setAttribute('aria-hidden', 'true');
        host.insertBefore(g, host.children[v.idx] ?? null);
        const quitar = () => g.remove();
        g.addEventListener('animationend', quitar);
        setTimeout(quitar, 700);
      }
    }
  }
  previas = { firma, claves };
}

/** El selector «Etiqueta»: solo sale si hay etiquetas; si la elegida ya no existe (se quitó o se anuló la compra), vuelve a «Todas». */
let firmaEtiquetas = '';
function pintarEtiquetas() {
  const usadas = etiquetasUsadas(R.items);
  const firma = usadas.map((e) => `${e.nombre}:${e.n}`).join('|');
  if (F.etiqueta && !usadas.some((e) => e.nombre === F.etiqueta)) F.etiqueta = '';
  if (firma !== firmaEtiquetas) {
    firmaEtiquetas = firma;
    $('l-etq').replaceChildren(Object.assign(document.createElement('option'), { value: '', textContent: 'Todas' }),
      ...usadas.map(({ nombre, n }) => Object.assign(document.createElement('option'), { value: nombre, textContent: `${nombre} (${n})` })));
  }
  $('l-etq').value = F.etiqueta;
  $('l-etq-l').hidden = !usadas.length;
}
/** Lo que se ve ahora: todos los movimientos, filtrados y en el orden elegido. */
function movimientosVisibles() {
  const todos = movimientosLista(R.items, S.traslados);
  const filtrados = hayFiltros() ? filtrarMovimientos(todos, F) : todos;
  // movimientosLista ya entrega el orden reciente y filtrar conserva ese orden.
  return { todos, vistos: F.orden === 'recientes' ? filtrados : ordenarMovimientos(filtrados, F.orden) };
}
// El resumen anticipa el saldo, pero no incluye traslados ni billeteras.
// Esperar al libro completo para crear filas. Si Movimientos está cerrado,
// reservar su primera construcción para el momento de entrar. Los TXID se
// siguen verificando al cargar y una acción que pide resalte tiene prioridad.
let pendientes = false;
document.addEventListener('libro:mostrar-movimientos', () => {
  if (pendientes) pintarLista();
});

// La lista de meses procede del libro entero. Al escribir una búsqueda o
// elegir un tipo se conserva el mes, incluso si la combinación queda vacía.
const selectorMes = $('l-mes');
let claveMeses = '';
function prepararMeses(todos) {
  const meses = [];
  for (const m of todos) {
    const mes = m.fecha.slice(0, 7);
    if (mes !== meses.at(-1)) meses.push(mes);
  }
  const clave = meses.join(',');
  if (clave !== claveMeses) {
    selectorMes.replaceChildren(new Option('Todos los meses', ''), ...meses.map(mes => new Option(tituloMes(mes), mes)));
    claveMeses = clave;
  }
  const mes = F.desde.slice(0, 7);
  const mesCompleto = mes && F.desde === mes + '-01' && F.hasta === fechasDeMes(mes).hasta && meses.includes(mes);
  selectorMes.value = mesCompleto ? mes : '';
  $('l-periodo-t').textContent = mesCompleto ? tituloMes(mes).slice(0, 3) + ' ' + mes.slice(0, 4) : 'Mes';
  $('l-periodo').hidden = meses.length < 2;
}

const recibo = $('t-recibo');
export function pintarRecibo() {
  const ultimo = S.cargado && R.n ? ultimoMovimiento(R.items, S.traslados) : null;
  recibo.hidden = !ultimo;
  if (!ultimo) {
    delete recibo.dataset.clave;
    for (const id of ['t-tipo', 't-fecha', 't-cantidad']) $(id).textContent = '';
    return;
  }
  const { clave, fecha, sats, tipo } = ultimo;
  recibo.dataset.clave = clave;
  const salida = tipo === 'venta' && comisionesDeRed(S.traslados).has(Number(clave.slice(1)));
  $('t-tipo').textContent = { compra:'Última compra', venta:salida ? 'Comisión de red' : 'Última salida', traslado:'Último traslado' }[tipo];
  $('t-fecha').textContent = fechaLarga(fecha);
  const signo = tipo === 'venta' ? '−' : tipo === 'compra' ? '+' : '';
  $('t-cantidad').textContent = signo + satsConUnidad(sats);
}
recibo.addEventListener('click', () => {
  if (recibo.dataset.clave) abrirComprobante(recibo.dataset.clave);
});

export function pintarLista() {
  if (fuenteTabla && (!S.cargado || !mismaTabla(dTabla.open))) {
    descartarTabla();
    if (dTabla.open) {
      if (S.cargado && R.n) pintarTabla();
      else dTabla.close();
    }
  } else if (fuenteTabla && dTabla.open) actualizarComparaciones();
  const host = $('lista');
  const hay = S.cargado && R.n > 0;
  $('csv-out').hidden = !hay;
  $('l-tabla').hidden = !hay;
  if (!hay || R.items.length + S.traslados.length <= INICIAL) $('l-periodo').hidden = true;
  document.documentElement.toggleAttribute('data-carga', !S.cargado); // (69 · 4) mientras carga, el farolero del dock da pasitos
  if (host.querySelector('.f-notaed')) return; // se está editando una nota: no se la quitamos de debajo del dedo
  const tab = $('principal').dataset.pestana;
  pendientes = Boolean(tab && tab !== 'movimientos' && !resalte && !host.querySelector('.fila')
    && (!S.cargado || (hay && !R.items.some(m => m.txid) && !S.traslados.some(m => m.txid))));
  if (pendientes) {
    // El buscador y la paleta conocen el tamaño incluso antes de entrar.
    $('l-ctl').hidden = R.items.length + S.traslados.length <= INICIAL;
    host.replaceChildren();
    return;
  }
  if (!hay) {
    // Sin compras, el grande lee; si no se pudieron cargar, se rasca la cabeza (campamentos 26 y 27). Mientras carga, solo el texto.
    // (69 · 4) Mientras carga, el farolero viene andando con su luz (aparece solo si la carga se alarga: sin parpadeos).
    const ilu = !S.cargado ? `<i class="carga-oso" aria-hidden="true">${osito('farolero', { tam: 72 })}</i>` : osito(S.errorCarga ? 'confundido' : 'lee', { tam: S.errorCarga ? 92 : 96, cumple: cumpleDeHoy() });
    host.innerHTML = `<li class="vacio${ilu ? ' con-ilu' : ''}${!S.cargado ? ' cargando' : ''}">${ilu}${!S.cargado ? 'Cargando compras…' : S.errorCarga ? `<span class="vacio-t">${vozLibro() ? 'No se pudieron cargar las compras.' : 'No se pudieron cargar tus compras.'}</span><span class="vacio-que">Lo anotado sigue guardado en el libro; casi siempre es la conexión.</span><button type="button" class="secundario" id="l-reintentar">Volver a intentar</button>` : ''}</li>`;
    if (S.cargado && !S.errorCarga) {
      const inicio = host.firstElementChild;
      inicio.classList.add('primera-pagina','ar-vivero');
      inicio.insertAdjacentHTML('afterbegin',primeraPagina(false));
      inicio.insertAdjacentHTML('beforeend', esAdmin() ? `<strong>Aún no hay compras</strong>
        <span>Con tu primera compra crecerá un pino en el valle.</span>
        <button type="button" id="l-iniciar">Anotar primera compra</button>
        <button class="enlace" type="button" id="l-importar">Importar desde CSV</button>` :
        '<strong>Aún no hay compras en el libro.</strong>');
    }
    $('ver-todas').hidden = $('ver-antes').hidden = true;
    pintarFranja([], saltarA);
    aLaBodega([]);
    $('l-ctl').hidden = true;
    $('l-col').hidden = true;
    previas = null;
    return;
  }
  pintarEtiquetas();
  let { todos, vistos } = movimientosVisibles();
  // También los libros pequeños deben respetar las fechas de la galería.
  const controles = todos.length > INICIAL || Boolean(visitaHistoria) || (filtrosEnLibroCorto && hayFiltros());
  $('l-ctl').hidden = !controles;
  if (!controles && hayFiltros()) { quitarFiltros(); ({ todos, vistos } = movimientosVisibles()); }
  // Lo recién guardado siempre se ve: si un filtro lo esconde se quitan, y si queda más allá del tramo, se amplía.
  if (resalte) {
    if (!vistos.some((m) => m.clave === resalte.clave) && todos.some((m) => m.clave === resalte.clave)) { quitarFiltros(); ({ vistos } = movimientosVisibles()); }
    const i = vistos.findIndex((m) => m.clave === resalte.clave);
    if (i >= 0) Object.assign(F, tramoHasta(F, i, 1, TOPE_SALTO));
  }
  if (controles) prepararMeses(todos);
  const resumenEnFoco = document.activeElement?.closest?.('#lista details[data-balance]')?.dataset.balance;
  const enFoco = document.activeElement?.closest?.('#lista .fila');
  const foco = enFoco && (enFoco.dataset.id ? `[data-id="${enFoco.dataset.id}"]` : `[data-tras="${enFoco.dataset.tras}"]`);
  const viejos = new Map();
  if (previas && !reducido()) {
    let idx = 0;
    for (const li of host.children) {
      if (li.dataset.clave) viejos.set(li.dataset.clave, { node: li, idx });
      idx++;
    }
  }
  // Donde empieza lo pintado es siempre el principio de un mes, y con una página por debajo aunque sea de los últimos.
  if (F.inicio) F.inicio = inicioDeMes(vistos, Math.min(F.inicio, vistos.length - PASO));
  if (F.limite < F.inicio + primerTramo()) F.limite = F.inicio + primerTramo();
  const filas = vistos.slice(F.inicio, F.limite);
  const porMes = F.orden === 'recientes' || F.orden === 'antiguas';
  pintarFranja(controles && porMes ? vistos : [], saltarA);
  aLaBodega(porMes ? vistos : [], resalte?.clave);
  $('l-col').textContent = precioVigente() ? 'desde entonces' : 'al último precio';
  $('l-col').hidden = !(S.precio && filas.some((m) => m.tipo === 'compra')); // «desde entonces»: solo si alguna fila lleva su porcentaje
  const porCompra = piedritasPorCompra(S.piedritas);
  const enlaces = comisionesDeRed(S.traslados);
  const html = [];
  if (!filas.length) html.push(`<li class="vacio con-ilu primera-pagina">${archivo('buscar')}<strong>Nada coincide con esos filtros.</strong><button class="secundario" id="l-sin-filtros" type="button">Ver todos los movimientos</button></li>`);
  else if (porMes) {
    // Encabezado de cada mes con el resumen del mes entero (no solo de lo que cabe en este tramo).
    // Bitácora (rediseño Fable): cada mes lleva su cota, la altitud (el saldo) con que cerró.
    let pintadas = 0;
    const abiertas = new Set([...host.querySelectorAll('details[open][data-balance]')].map(e=>e.dataset.balance));
    const cotas = cotasPorMes();
    for (const g of agruparPorMes(F.inicio ? vistos.slice(F.inicio) : vistos, filas.length)) {
      if (pintadas >= filas.length) break;
      const cota = cotaDe(cotas, g.mes);
      html.push(cabeceraMes(g,enlaces,cota,abiertas.has(g.mes)));
      for (const m of g.movs) { if (pintadas >= filas.length) break; html.push(htmlFila(m, porCompra, enlaces)); pintadas++; }
    }
  } else for (const m of filas) html.push(htmlFila(m, porCompra, enlaces));
  host.innerHTML = html.join('');
  reordenarAnimado(host, viejos, filas, JSON.stringify([F.texto, F.filtro, F.desde, F.hasta, F.etiqueta, F.orden, F.inicio, F.limite]));
  // Resumen y botones
  // Con una etiqueta elegida, la suma de sus sats (campamento 24): de TODO lo que se ve con los filtros, no solo del tramo pintado, y
  // con «310,000 sats» sin partirse. Sin filtros queda vacío de verdad (`.l-res:empty` no ocupa sitio).
  pegado($('l-res'), hayFiltros() ? textoResultadosLista(vistos.length, todos.length, F.etiqueta ? vistos : null) : '');
  $('l-limpiar').hidden = !hayFiltros();
  pintarControles();
  $('l-baul').hidden = !esAdmin();
  const vt = $('ver-todas');
  const faltan = vistos.length - F.inicio - filas.length;
  vt.hidden = faltan <= 0;
  // «Ver 25 más · quedan 44» (antes «Ver más (44 más)», que repetía «más»): cada pieza en un renglón, nunca partida por dentro.
  const piezas = textoVerMas(faltan, PASO).map((t) => Object.assign(document.createElement('span'), { className: 'nw', textContent: t }));
  vt.replaceChildren(...piezas.flatMap((s, i) => (i ? [' · ', s] : [s])));
  // Si la lista empieza a la mitad (se saltó lejos), lo de arriba se pide igual que lo de abajo, por meses enteros.
  const arriba = F.inicio - (F.inicio ? inicioDeMes(vistos, F.inicio, PASO) : 0);
  $('ver-antes').hidden = !arriba;
  $('ver-antes').textContent = arriba ? `Ver ${arriba === 1 ? 'uno' : entero(arriba)} más ${F.orden === 'recientes' ? 'reciente' : 'antiguo'}${arriba === 1 ? '' : 's'}` : '';
  if (foco) host.querySelector(`.fila${foco}`)?.focus({preventScroll:true});
  if (resumenEnFoco) host.querySelector(`details[data-balance="${resumenEnFoco}"] summary`)?.focus({preventScroll:true});
  aplicarResalte(host);
  seguirMeses();
  pintarEstadoTx();
  verificarTx();
}

/** (Campamento 492) La bodega se pide la primera vez que hay algo que guardar en ella. Si no llega, la lista sigue igual. */
let bodega = null, paraBodega = null;
function aLaBodega(...lo) {
  paraBodega = lo;
  if (bodega) return bodega.pintarBodega(...lo);
  // Mientras llega se ve la repisa vacía, que ya guarda su sitio: así la lista no da un salto.
  const caja = $('bodega');
  caja.hidden = !lo[0].some((m) => m.tipo !== 'traslado');
  if (!caja.hidden) import('./bodega.js').then((m) => { bodega = m; m.pintarBodega(...paraBodega); }, () => { caja.hidden = true; });
}

/** (Campamento 475) La franja lleva a un mes: primero se pinta lo que falte (nunca el libro entero) y después se va a su cabecera. */
function saltarA(mes, fila) {
  const { inicio, limite } = F;
  Object.assign(F, tramoHasta(F, fila, PASO, TOPE_SALTO));
  if (inicio !== F.inicio || limite !== F.limite) pintarLista();
  llevarA(mes, inicio !== F.inicio);
}

// Verificación de los TXID: el servidor la consulta con el nodo de la casa (campamento 60; y la guarda); aquí solo se pinta el estado.
// Sin nodo (`sin_nodo`), la lista enseña el TXID sin estado: no se le pregunta a nadie más.
const estadoTx = {}; // txid → respuesta del servidor, 'error' o 'sin-nodo'; una vez por carga de la página
const enColaTx = new Set();
const pedirTx = (t) => api(`/api/tx/${t}`).catch((e) => (e.datos?.sin_nodo ? 'sin-nodo' : 'error'));
function textoEstadoTx(t) {
  if (t === 'sin-nodo') return { txt: '', estado: '' };
  if (t === 'error') return { txt: 'No se pudo comprobar ahora', estado: 'error' };
  const fee = t.comision != null ? ` · comisión ${satsConUnidad(t.comision)}` : '';
  // «comprobado con tu nodo» (a quien solo mira, «con el nodo del libro»); lo guardado de antes no lo dice.
  const nodo = t.desactualizado ? ' (dato guardado)' : ` · comprobado con ${vozLibro() ? 'el nodo del libro' : 'tu nodo'}`;
  if (t.estado === 'confirmada') return { txt: `Confirmada${t.confirmaciones ? ` · ${entero(t.confirmaciones)} ${t.confirmaciones === 1 ? 'confirmación' : 'confirmaciones'}` : ''}${fee}${nodo}`, estado: 'confirmada' };
  if (t.estado === 'pendiente') return { txt: `Pendiente de confirmar${fee}${nodo}`, estado: 'pendiente' };
  return { txt: `No encontrada en la red${nodo}`, estado: 'no_encontrada' };
}
function pintarEstadoTx() {
  document.querySelectorAll('.f-est[data-txid]').forEach((el) => {
    const t = estadoTx[el.dataset.txid];
    if (!t) return;
    const { txt, estado } = textoEstadoTx(t);
    el.textContent = txt;
    el.dataset.estado = estado;
  });
}
/** (Campamento 69, idea 53) Lo que el nodo dijo de un TXID ya consultado en esta visita (bloque, hora del bloque…), o `null`. */
export const datoDeTx = (txid) => (typeof estadoTx[txid] === 'object' ? estadoTx[txid] : null);
/**
 * (Campamento 69, idea 54) Seguir una transacción que aún no entra en un bloque: se le vuelve a preguntar al nodo cada medio minuto y
 * cada vez que el nodo trae algo nuevo (`libro:nodo`), solo con la página a la vista y solo lecturas. Se detiene sola al confirmarse.
 * Devuelve la función que la suelta (al cerrar el comprobante).
 */
export function seguirTx(txid, alCambiar, cada = 30_000) {
  let vivo = true, reloj = 0, pidiendo = false;
  const soltar = () => { vivo = false; clearTimeout(reloj); document.removeEventListener('libro:nodo', paso); };
  async function paso() {
    clearTimeout(reloj);
    if (!vivo || pidiendo) return;
    if (!document.hidden) {
      pidiendo = true;
      const r = await pedirTx(txid);
      pidiendo = false;
      if (!vivo) return;
      if (typeof r === 'object') {
        estadoTx[txid] = r;
        pintarEstadoTx();
        alCambiar(textoEstadoTx(r), r);
        if (r.estado === 'confirmada') { soltar(); return; }
      }
    }
    reloj = setTimeout(paso, cada);
  }
  reloj = setTimeout(paso, cada);
  document.addEventListener('libro:nodo', paso);
  return soltar;
}
/** El estado de un TXID para el comprobante: lo ya consultado en esta visita o, si falta, lo pide (una sola vez). `{ txt, estado }`. */
export async function estadoDeTx(txid) {
  if (!(txid in estadoTx)) {
    if (enColaTx.has(txid)) return null; // ya está en camino por la lista: se pintará allí
    enColaTx.add(txid);
    estadoTx[txid] = await pedirTx(txid);
    enColaTx.delete(txid);
    pintarEstadoTx();
  }
  return textoEstadoTx(estadoTx[txid]);
}
async function verificarTx() {
  const faltan = [...new Set([...document.querySelectorAll('.f-est[data-txid]')].map((e) => e.dataset.txid))]
    .filter((t) => !(t in estadoTx) && !enColaTx.has(t)).slice(0, 12);
  faltan.forEach((t) => enColaTx.add(t));
  let i = 0;
  const trabajador = async () => {
    while (i < faltan.length) {
      const t = faltan[i++];
      estadoTx[t] = await pedirTx(t);
      enColaTx.delete(t);
      pintarEstadoTx();
    }
  };
  await Promise.all([trabajador(), trabajador()]); // de dos en dos, para ser amable con el nodo
}
$('lista').addEventListener('click', async (e) => {
  if (e.target.closest('#l-iniciar') && esAdmin()) { abrirHoja(); return; }
  if (e.target.closest('#l-importar') && esAdmin()) {
    $('cuenta-btn').click();
    $('dc-datos-btn').click();
    return;
  }
  if (e.target.closest('#l-sin-filtros')) { $('l-limpiar').click(); return; }
  if (e.target.closest('#l-reintentar')) { e.target.closest('#l-reintentar').disabled = true; cargarCompras(); return; } // (69 · 74) el camino claro: qué pasó y un botón
  const cp = e.target.closest('.f-copiar');
  if (cp) { avisar((await copiarTexto(cp.dataset.txid)) ? 'TXID copiado' : 'No se pudo copiar el TXID', null, true); return; }
  const nb = e.target.closest('.f-nota-b');
  if (nb) { editarNota(nb); return; }
  const b = e.target.closest('.fila');
  if (b) abrirComprobante(b.dataset.tras ? `t${b.dataset.tras}` : `c${b.dataset.id}`);
});

/** Cambiar la nota de una compra o venta ahí mismo (solo admin; usa la misma ruta de edición, así que queda en el Historial). */
function editarNota(btn) {
  const li = btn.closest('li');
  const id = Number(btn.dataset.id);
  const c = S.compras.find((x) => x.id === id);
  if (!c || li.querySelector('.f-notaed')) return;
  const f = document.createElement('form');
  f.className = 'f-notaed';
  const inp = document.createElement('input');
  Object.assign(inp, { type: 'text', maxLength: 120, autocomplete: 'off', enterKeyHint: 'done', value: c.nota ?? '' });
  inp.setAttribute('aria-label', 'Nota de este movimiento');
  const ok = document.createElement('button');
  Object.assign(ok, { type: 'submit', textContent: 'Guardar' });
  const no = document.createElement('button');
  Object.assign(no, { type: 'button', textContent: 'Cancelar' });
  f.append(inp, ok, no);
  li.append(f);
  inp.focus();
  const cerrar = () => { f.remove(); btn.focus({ preventScroll: true }); };
  no.addEventListener('click', cerrar);
  f.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); cerrar(); } });
  f.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    ok.disabled = true;
    try {
      const cuerpo = { fecha: c.fecha, monto: c.monto, sats: c.sats, tipo: c.tipo, nota: inp.value.trim(), extra: c.tipo === 'compra' && !!c.extra };
      const g = normalizar(await api(`/api/compras/${id}`, { metodo: 'PUT', cuerpo }));
      S.compras = S.compras.map((x) => (x.id === g.id ? g : x));
      f.remove();
      pintar();
      avisar('Nota guardada.', null, true);
    } catch (err) {
      ok.disabled = false;
      avisar(err.message, null, true);
    }
  });
}

// Buscar, filtrar y ordenar
const reiniciar = () => { Object.assign(F, { inicio: 0, limite: INICIAL }); pintarLista(); };
/**
 * (Campamento 57) «Ver estas compras» de la partitura: la lista con solo las compras de esas fechas (los demás filtros se quitan; el orden
 * se queda). «Fechas y orden» queda abierto para que se vea qué filtro hay y se pueda quitar.
 */
export function verComprasEntre(desde, hasta) {
  const visita = { usuario:S.usuario, rol:S.rol, filtros:{...F}, filtrosAbiertos, fechasAbiertas };
  visitaHistoria = visita;
  quitarFiltros();
  Object.assign(F, { filtro: 'compra', desde, hasta });
  $('l-desde').value = desde; $('l-hasta').value = hasta;
  document.querySelectorAll('#l-chips button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.f === 'compra')));
  fechasAbiertas = Boolean(desde || hasta);
  pintarControles();
  reiniciar();
  // 142 · Conservar las preferencias solo en memoria y durante esta visita.
  // El límite de filas y la apertura de los controles no cambian la consulta.
  const consulta = () => JSON.stringify([F.texto,F.filtro,F.desde,F.hasta,F.etiqueta,F.orden]);
  const temporal = consulta();
  return () => {
    if (visitaHistoria !== visita) return;
    visitaHistoria = null;
    if (S.usuario !== visita.usuario || S.rol !== visita.rol) { quitarFiltros(); pintarControles(); pintarLista(); return; }
    if (consulta() === temporal) {
      Object.assign(F, visita.filtros);
      filtrosAbiertos = visita.filtrosAbiertos;
      fechasAbiertas = visita.fechasAbiertas;
      $('l-buscar').value = F.texto;
      $('l-desde').value = F.desde;
      $('l-hasta').value = F.hasta;
      $('l-etq').value = F.etiqueta;
      $('l-orden').value = F.orden;
      for (const b of $('l-chips').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.f === F.filtro));
    }
    filtrosEnLibroCorto = hayFiltros();
    pintarControles();
    pintarLista();
  };
}
selectorMes.addEventListener('change', () => {
  const mes = selectorMes.value;
  Object.assign(F, mes ? fechasDeMes(mes) : { desde: '', hasta: '' });
  $('l-desde').value = F.desde;
  $('l-hasta').value = F.hasta;
  reiniciar();
});
$('l-buscar').addEventListener('input', (e) => { F.texto = e.target.value; reiniciar(); });
$('l-chips').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-f]');
  if (!b) return;
  F.filtro = b.dataset.f;
  document.querySelectorAll('#l-chips button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  reiniciar();
});
$('l-desde').addEventListener('change', (e) => { F.desde = e.target.value; reiniciar(); });
$('l-hasta').addEventListener('change', (e) => { F.hasta = e.target.value; reiniciar(); });
$('l-etq').addEventListener('change', (e) => { F.etiqueta = e.target.value; reiniciar(); });
$('l-orden').value = F.orden;
$('l-orden').addEventListener('change', (e) => {
  F.orden = ORDENES.includes(e.target.value) ? e.target.value : 'recientes';
  try { if (F.orden === 'recientes') localStorage.removeItem(CLAVE_ORDEN); else localStorage.setItem(CLAVE_ORDEN, F.orden); } catch { /* vale solo para esta visita */ }
  reiniciar();
});
$('l-filtros').addEventListener('click', () => { filtrosAbiertos = !filtrosAbiertos; pintarControles(); });
$('l-mas').addEventListener('click', () => { fechasAbiertas = !fechasAbiertas; pintarControles(); });
$('l-limpiar').addEventListener('click', () => { quitarFiltros(); pintarLista(); $('l-buscar').focus(); });
$('ver-todas').addEventListener('click', () => {
  const antes = F.limite;
  F.limite += PASO;
  pintarLista();
  $('lista').querySelectorAll('.fila')[antes - F.inicio]?.focus({ preventScroll: true });
});
$('ver-antes').addEventListener('click', () => {
  // Lo que se estaba leyendo no se mueve: lo nuevo entra por encima y el foco queda en lo último que entró, como abajo en lo primero.
  const { vistos } = movimientosVisibles(), habia = F.inicio, cab = $('lista').firstElementChild.getBoundingClientRect().top;
  F.inicio = inicioDeMes(vistos, habia, PASO);
  pintarLista();
  const filas = $('lista').querySelectorAll('.fila'), nueva = filas[habia - F.inicio]?.closest('li').previousElementSibling;
  if (nueva) window.scrollBy({ top: nueva.getBoundingClientRect().top - cab, behavior: 'instant' });
  filas[habia - F.inicio - 1]?.focus({ preventScroll: true });
});

$('l-baul').addEventListener('click', async () => {
  const url = new URL('./baul.js', import.meta.url);
  url.search = new URL(import.meta.url).search;
  try { (await import(url.href)).abrirBaul(); } catch { avisar('No se pudo abrir. Prueba otra vez.', null, true); }
});

// Tabla compacta (solo en pantallas anchas): los mismos movimientos, con los filtros y el orden de ahora.
const MAX_TABLA = 600;
const dTabla = $('d-tabla');
const txCorto = (t) => `${t.slice(0, 8)}…${t.slice(-6)}`;
// Las altas, ediciones y anulaciones reemplazan las listas completas.
// Solo reutilizamos el DOM del mismo libro, vista y permisos.
let fuenteTabla = null;
function claveTabla() {
  return [S.usuario, esAdmin(), vozLibro(), S.compras, S.traslados, S.wallets];
}
function mismaTabla(conFiltros = true) {
  return fuenteTabla && claveTabla().every((valor, i) => valor === fuenteTabla.libro[i])
    && (!conFiltros || fuenteTabla.filtros === JSON.stringify(F));
}
// 144 · Apartar las filas mientras el diálogo está cerrado evita que el
// resto de la página recorra miles de celdas. El fragmento caduca junto con
// su clave de datos y permisos. «close» puede llegar después de otra apertura.
function descartarTabla() {
  fuenteTabla = null;
  $('dt').replaceChildren();
  $('dt-nota').textContent = '';
}
// Hasta 600 filas apartadas. Solo compensa guardarlas mientras se siga usando la página.
function soltarTablaCerrada() {
  if (fuenteTabla && !dTabla.open) descartarTabla();
}
window.addEventListener('pagehide', soltarTablaCerrada);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) soltarTablaCerrada();
});
dTabla.addEventListener('close', () => {
  if (document.hidden) { soltarTablaCerrada(); return; }
  if (dTabla.open || !fuenteTabla || !$('dt').tBodies.length) return;
  const guardadas = document.createDocumentFragment();
  guardadas.append(...$('dt').children);
  fuenteTabla.guardadas = guardadas;
});
// El precio no altera las fechas, el orden o las acciones. Conservar los
// botones de edición y el desplazamiento aunque la tabla tenga 600 filas.
function actualizarComparaciones() {
  const fuente = fuenteTabla;
  const anterior = !!S.precio && !precioVigente();
  if (fuente.anterior !== anterior || !!S.precio !== !!fuente.precio) {
    const n = fuente.total;
    const total = `${entero(n)} ${n === 1 ? 'movimiento' : 'movimientos'}${hayFiltros() ? ' con los filtros de la lista' : ''}.`;
    const limite = n > MAX_TABLA ? ` Se muestran los primeros ${entero(MAX_TABLA)}.` : '';
    const precio = anterior ? ' El porcentaje compara cada compra con el último precio guardado.'
      : S.precio ? ' El porcentaje indica el cambio de BTC desde la compra.' : ' Sin precio para comparar las compras.';
    $('dt-nota').textContent = total + limite + precio + ' Las salidas muestran el resultado en dólares.';
    fuente.anterior = anterior;
  }
  if (fuente.precio === S.precio) return;
  const filas = $('dt').tBodies[0].rows;
  fuente.filas.forEach((m, i) => {
    if (m.tipo !== 'compra') return;
    const celda = filas[i].cells[5];
    const { texto, tono } = comparacion(m);
    if (texto === celda.textContent) return;
    celda.textContent = texto;
    if (tono) celda.dataset.tono = tono;
    else delete celda.dataset.tono;
  });
  fuente.precio = S.precio;
}
function pintarTabla() {
  if (mismaTabla()) {
    if (fuenteTabla.guardadas) {
      $('dt').append(fuenteTabla.guardadas);
      fuenteTabla.guardadas = null;
    }
    if ($('dt').tBodies.length) return actualizarComparaciones();
  }
  const { vistos } = movimientosVisibles();
  const filas = vistos.slice(0, MAX_TABLA);
  const enlaces = comisionesDeRed(S.traslados);
  const cuerpo = filas.map((m) => {
    const c = m.ref;
    const trasl = m.tipo === 'traslado';
    const venta = m.tipo === 'venta';
    const {texto,tono} = comparacion(m);
    const fecha = esAdmin() && !trasl ? `<button type="button" class="enlace dt-edit" data-id="${c.id}">${fechaLarga(m.fecha)}<span class="sr"> (editar)</span></button>` : fechaLarga(m.fecha);
    const tipo = trasl ? (c.sentido === 'a_wallet' ? 'Traslado a wallet' : c.sentido === 'entre_wallets' ? `Entre wallets: ${esc(nombreWallet(S.wallets, c.wallet_id ?? 0))} → ${esc(nombreWallet(S.wallets, c.wallet_destino_id ?? 0))}` : 'Traslado al exchange') : `${venta ? (enlaces.has(c.id) ? 'Comisión de red' : 'Venta o gasto') : c.extra ? 'Compra extra' : 'Compra'}${c.destino === 'billetera' ? ` ${venta ? 'desde' : 'en'} «${esc(nombreWallet(S.wallets, c.wallet_id ?? 0))}»` : ''}`;
    const apunte = trasl ? 'traslado' : venta ? (enlaces.has(c.id) ? 'comision' : 'venta') : c.extra ? 'extra' : 'compra';
    return `<tr data-apunte="${apunte}"><th scope="row">${fecha}</th><td>${tipo}</td><td class="num">${venta ? '−' : trasl ? `${ico('traslado')} ` : '+'}${entero(m.sats)}</td>` +
      `<td class="num">${trasl ? '' : usdMovimiento(m.monto)}</td><td class="num">${trasl ? '' : usd0(c.precio)}</td>` +
      `<td class="num"${tono ? ` data-tono="${tono}"` : ''}>${texto}</td>` +
      `<td>${esc(m.nota)}</td><td>${mempoolUrl(m.txid) ? `<a href="${mempoolUrl(m.txid)}" target="_blank" rel="noopener noreferrer">${txCorto(m.txid)}<span class="sr"> (se abre en otra pestaña)</span></a>` : ''}</td></tr>`;
  }).join('');
  $('dt').innerHTML = `<caption class="sr">${vozLibro() ? 'Las compras, ventas y traslados del libro' : 'Tus compras, ventas y traslados'}</caption>` + '<thead><tr><th scope="col">Fecha</th><th scope="col">Tipo</th><th scope="col" class="num">Sats</th><th scope="col" class="num">Dólares</th>' +
    '<th scope="col" class="num">Precio de BTC</th><th scope="col" class="num">BTC % / Realizado USD</th><th scope="col">Nota</th><th scope="col">TXID</th></tr></thead><tbody>' + cuerpo + '</tbody>';
  fuenteTabla = { libro: claveTabla(), filtros: JSON.stringify(F), filas, total: vistos.length, precio: S.precio };
  actualizarComparaciones();
}
$('l-tabla').addEventListener('click', () => { pintarTabla(); dTabla.showModal(); });
$('dt-cerrar').addEventListener('click', () => dTabla.close());
$('dt').addEventListener('click', (e) => {
  const b = e.target.closest('.dt-edit');
  if (!b) return;
  dTabla.close();
  abrirHoja(Number(b.dataset.id));
});

// ----------------------------------------------------- piedritas (campamento 15B)
$('lista').addEventListener('click', async (e) => {
  const b = e.target.closest('.f-pie-b');
  if (!b || b.disabled) return;
  b.disabled = true;
  const id = Number(b.dataset.id), tenia = b.getAttribute('aria-pressed') === 'true';
  try {
    await api(`/api/piedritas/${id}`, { metodo: tenia ? 'DELETE' : 'POST' });
    S.piedritas = await api('/api/piedritas').catch(() => S.piedritas);
    pintarLista();
    const nuevo = document.querySelector(`.f-pie-b[data-id="${id}"]`);
    nuevo?.focus();
    if (!tenia && nuevo) { nuevo.classList.add('recien'); setTimeout(() => nuevo.classList.remove('recien'), 1000); } // la piedra cae y se asienta (CSS)
    avisar(tenia ? 'Quitaste tu piedrita.' : 'Dejaste una piedrita. Se la avisamos a quien anotó la compra.', null, true);
  } catch (err) { b.disabled = false; avisar(err.message, null, true); }
});
/** La última piedrita que dejó alguien de la familia: una línea del Resumen para el dueño. */
export function pintarUltimaPiedrita() {
  const p = esAdmin() ? ultimaPiedrita(S.piedritas, S.compras) : null;
  $('pie-ultima').hidden = !p;
  if (!p) return;
  $('pie-ico').innerHTML = piedrita();
  $('pie-txt').textContent = `${p.quien} dejó una piedrita en tu compra del ${fechaLarga(p.fecha)}.`;
}
if (window.innerWidth < 360) $('l-buscar').placeholder = 'Buscar…'; // (69) a 320 px el texto de ejemplo no cabe entero
