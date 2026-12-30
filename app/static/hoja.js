import { paradaEstrenada } from './rumbo.js';
import { ico } from './iconos.js';
import { archivo, escribano } from './arte-archivo.js';
import { hundirMoneda } from './montana.js';
import { satsConUnidad, revisionDeUbicacion, primerFaltante, leerMonto, leerSats, usdMovimiento, avanceEnTexto, comprasEnExchange, etapaDestacada, diaDe, fechaEscrita, sumarDias, textoMeta, etapaAnterior, etapaSiguiente, nombreWallet, walletNetoDe, etiquetasUsadas, partirEtiquetas, avisosAlAnotar, constanciaCruzada, selloNuevo, costoTrasCompra, entero, estimarMonto, extraerTxid, fechaCorta, fechaLarga, hoyISO, leerPrecio, montoCampo, montoDePrecio, montoHabitual, pct, precioCampo, precioDeMonto, precioDelDia, TOPE_DINERO, trasladosEfectivos, txidCruzado, ubicacionSats, usd, usd0, walletNeto } from './lib.js';
import { avisar, avisoAncho } from './avisar.js';
import { celebrar, destello, fiestaVista } from './celebracion.js';
import { actualizarSuave, cargarCompras, cargarHistorico, desdeHistorico } from './datos.js';
import { irAPestana } from './pestanas.js';
import { $, R, S, api, normalizar, precioVigente, reducido, rutaCercana } from './estado.js';
import { MS_SUBIDA, ocuparEscena, pintar } from './pintar.js';
import { preparaRecibo, saleElRecibo } from './recibo.js';
import { paseo } from './tresd.js';
import { resaltar } from './lista.js';
import { avanceCercano, nombreMeta } from './reportes.js';
import { sonarGuardado } from './sonido.js';
import { ASOMA, CORTO, LLEGA, MEDIO } from './movimiento.js';
import { alIrse, desdeElToque } from './ventanas.js';

// ------------------------------------------------------------- hoja de anotar
export const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// `usd` y `precio` son lo que se ve en sus campos y `manda` dice cuál escribió la persona: '' (ninguno: se estima con el precio del día),
// 'usd', 'precio' o 'guardado' (al editar, lo de esa compra tal cual mientras no se toque). El otro campo se calcula.
// (70) `wallet` es la wallet del traslado ('' = «Mi wallet», un id o 'nueva'): la que recibe o entrega en uno con el exchange y la de destino
// («A») en uno entre wallets; `walletDe` es el origen («De») de uno entre wallets.
// (23) `lugar` es dónde quedaron los sats de una compra o de dónde salen los de una venta o gasto: 'q' (Quantfury, el exchange), '' («Mi
// wallet») o el id de otra wallet.
const H = { tipo: 'compra', nota: '', etq: '', sats: '', usd: '', precio: '', manda: '', txid: '', extra: false, lugar: 'q', sentido: 'a_wallet', comision: '', wallet: '', walletDe: '', walletNueva: '', editando: null, original: null, guardando: false, origen: null, confirmadoPara: '', estimado: false, otroDia: false };
export const hoja = $('hoja');

// «Deshacer» tras guardar, corregir o anular (8 s): deshacer una compra nueva la anula, deshacer una anulación la vuelve a anotar con los mismos
// datos y deshacer una corrección devuelve los valores de antes. Todo pasa por las rutas de siempre, así que queda en el Historial
// (la app sigue sin «desanular» de verdad: se vuelve a anotar).
const ESPERA_DESHACER = 8000;
/** `retraso`: cuánto espera el aviso, en ms, o una promesa. */
function conDeshacer(texto, deshacer, retraso = 0, sello = false) {
  const mostrar = () => avisar(texto, async () => {
    avisar('');
    try { await deshacer(); } catch (err) {
      if (err.status === 404 || err.status === 409) void actualizarSuave({ regreso: true });
      avisar(err.message || 'No se pudo deshacer.', null, true);
    }
  }, true, { etiqueta: 'Deshacer', ms: ESPERA_DESHACER, sello });
  if (typeof retraso === 'number') { if (retraso) setTimeout(mostrar, retraso); else mostrar(); } else retraso.then(mostrar);
}
const cuerpoDe = (c) => ({ fecha: c.fecha, monto: c.monto, sats: c.sats, txid: c.txid ?? '', tipo: c.tipo, nota: c.nota ?? '', extra: c.tipo === 'compra' && !!c.extra, etiquetas: c.etiquetas ?? [], destino: c.destino === 'billetera' ? 'billetera' : 'exchange', wallet_id: c.destino === 'billetera' ? (c.wallet_id ?? null) : null });
/** (23) El `lugar` de un movimiento guardado: 'q' si es del exchange, '' si es de «Mi wallet» o el id de su wallet. */
const lugarDe = (c) => (c.destino === 'billetera' ? (c.wallet_id ? String(c.wallet_id) : '') : 'q');
/** Pinta tras deshacer: la montaña baja o sube desde donde estaba, sin celebración. */
/** (59) Anulada la compra de la fiesta de hoy, el servidor suelta su marca: tampoco queda el farol (lo dice el siguiente dibujo). */
function soltarFiesta(id) {
  if (S.fiesta?.hito?.id === id) S.fiesta = { ...S.fiesta, hito: null };
}
// Una corrección o una anulación puede invalidar un cruce posterior. La
// respuesta solo sirve mientras no haya otro cambio de cuenta o del libro.
function revisarFarol() {
  const { compras, usuario, fiesta } = S;
  if (!fiesta?.hito) return;
  api('/api/fiesta').then(actual => {
    if (compras !== S.compras || usuario !== S.usuario || fiesta !== S.fiesta) return;
    if (JSON.stringify(actual) === JSON.stringify(fiesta)) return;
    S.fiesta = actual;
    pintar({ montana: true });
  }).catch(() => { /* la siguiente lectura periódica lo revisa también */ });
}
function repintarTrasDeshacer(mensaje) {
  pintar({ montana: true, desde: R.sats });
  avisar(mensaje, null, true);
}

// Borrador: si cierras la hoja a medias (o suena el teléfono), lo escrito vuelve al abrirla. Va en el navegador, con control de errores,
// conserva la fecha elegida, se borra al guardar la operación y caduca a la semana.
const CLAVE_BORRADOR = 'libro.borrador';
const SEMANA_MS = 7 * 864e5;
const TIPOS_BORRADOR = ['compra', 'venta', 'traslado'];
// 205 · La última ficha conserva el formato anterior. Las otras conservan
// su propia caducidad. Si el aparato bloquea el guardado solo viven en memoria.
const borradores = new Map();
let soloMemoria = false, claveActual = '';
function fichaGuardada(texto) {
  try { return JSON.parse(texto ?? 'null'); } catch { return null; }
}
const claveFicha = tipo => claveActual + '.' + tipo;
const fichasDe = ultimo => [...(Array.isArray(ultimo?.otros) ? ultimo.otros : []), ultimo];
function cargarFichas(fichas, conservar) {
  const ficha = borradores.get(conservar);
  borradores.clear();
  for (const b of fichas) {
    if (!b || b.tipo === conservar || !TIPOS_BORRADOR.includes(b.tipo) || !(Date.now() - b.t < SEMANA_MS)) continue;
    delete b.otros;
    borradores.set(b.tipo, b);
  }
  if (ficha) borradores.set(conservar, ficha);
}
// Dos pestañas pueden leer la misma copia común antes de que una de ellas la reemplace.
// Cada tipo tiene su propia clave. El índice solo desempata dos cambios del mismo milisegundo.
function leerFichas(indice, conservar) {
  const orden = fichasDe(indice).map(b => b?.tipo);
  const fichas = [];
  for (const tipo of TIPOS_BORRADOR) {
    if (tipo === conservar) continue;
    const b = fichaGuardada(localStorage.getItem(claveFicha(tipo)));
    if (b?.tipo === tipo) fichas.push(b);
  }
  fichas.sort((a, b) => a.t - b.t || orden.indexOf(a.tipo) - orden.indexOf(b.tipo));
  cargarFichas(fichas, conservar);
}
function recuperarBorradores() {
  const espacio = S.borradores?.espacio;
  const clave = espacio ? CLAVE_BORRADOR + '.' + espacio : '';
  if (claveActual !== clave) {
    borradores.clear();
    soloMemoria = false;
    claveActual = clave;
  }
  if (!clave || soloMemoria) {
    for (const [tipo, b] of borradores) if (Date.now() - b.t >= SEMANA_MS) borradores.delete(tipo);
    return;
  }
  try {
    const guardado = localStorage.getItem(clave);
    // Con varios autores, el borrador anterior sin dueño permanece sin abrir.
    const anterior = !guardado && S.borradores.unico ? localStorage.getItem(CLAVE_BORRADOR) : null;
    const indice = fichaGuardada(guardado ?? anterior);
    if (indice && !indice.porTipo) {
      cargarFichas(fichasDe(indice));
      persistirBorradores(null);
      if (anterior && !soloMemoria) localStorage.removeItem(CLAVE_BORRADOR);
    } else leerFichas(indice);
  } catch { /* memoria de esta pestaña */ }
}
function persistirBorradores(tipo = H.tipo) {
  if (!claveActual || soloMemoria) return;
  try {
    if (tipo) {
      const ficha = borradores.get(tipo);
      if (ficha) localStorage.setItem(claveFicha(tipo), JSON.stringify(ficha));
      else localStorage.removeItem(claveFicha(tipo));
    } else {
      // Migración de una cuenta antigua. Otra pestaña pudo adelantarse con una ficha nueva.
      for (const [t, b] of borradores) {
        if (localStorage.getItem(claveFicha(t)) == null) localStorage.setItem(claveFicha(t), JSON.stringify(b));
      }
    }
    leerFichas(fichaGuardada(localStorage.getItem(claveActual)), tipo);
    const otros = Array.from(borradores.values());
    const ultimo = otros.pop();
    if (ultimo) localStorage.setItem(claveActual, JSON.stringify({ ...ultimo, otros, porTipo: true }));
    else localStorage.removeItem(claveActual);
    soloMemoria = false;
  } catch { soloMemoria = true; }
}
// Método de compra: el aparato recuerda dónde quedaron los sats de tu última compra (y, aparte, de dónde salieron los de tu última venta)
// para proponerlo en la siguiente. Se guarda 'exchange', 'billetera' («Mi wallet», también lo que guardaba el campamento 70) o
// 'billetera:<id>'; una wallet que ya no está activa vuelve a «Mi wallet».
const CLAVE_METODO = 'libro.metodo';
const claveMetodo = (tipo) => (tipo === 'venta' ? `${CLAVE_METODO}.venta` : CLAVE_METODO);
function lugarDeSiempre(tipo) {
  let v = null;
  try { v = localStorage.getItem(claveMetodo(tipo)); } catch { /* sin almacenamiento: Quantfury */ }
  if (!v?.startsWith('billetera')) return 'q';
  // La primera lectura puede seguir en vuelo. pintarDestino valida el id al tener la lista.
  return v.slice('billetera:'.length);
}
function recordarLugar() {
  if (H.editando || !['compra', 'venta'].includes(H.tipo)) return;
  try { localStorage.setItem(claveMetodo(H.tipo), H.lugar === 'q' ? 'exchange' : H.lugar === '' ? 'billetera' : `billetera:${H.lugar}`); } catch { /* vale para esta vez */ }
}
/** (23) El lugar de un borrador: el que tenía si sigue valiendo; uno del campamento 70 traía `destino`; si no, el de siempre. */
function lugarDelBorrador(b) {
  if (typeof b.lugar === 'string') return b.lugar;
  return b.destino === 'billetera' ? '' : b.destino === 'exchange' ? 'q' : lugarDeSiempre(b.tipo);
}
function olvidarIntento() {
  const codigo = borradores.get(H.tipo)?.consulta?.codigo;
  for (const [datos, previo] of pendientes) if (previo.consulta.codigo === codigo) pendientes.delete(datos);
  reintento = null;
}
function borrarBorrador() {
  if (H.editando) return;
  olvidarIntento();
  borradores.delete(H.tipo);
  persistirBorradores();
}
// 225 · El código de lectura nunca sirve para repetir la escritura.
// Su fecha límite no cambia si el borrador sigue recibiendo retoques.
function consultaVigente(b) {
  const c = b?.consulta;
  if (!b?.sinConfirmar || typeof c?.codigo !== 'string' || !/^[a-f0-9]{32}$/.test(c.codigo) ||
      !Number.isSafeInteger(c.vence) || c.vence <= Date.now() || c.vence > Date.now() + SEMANA_MS) return undefined;
  return { codigo: c.codigo, vence: c.vence };
}
function guardarBorrador() {
  if (H.editando || hoja.hidden || H.guardando) return;
  const { tipo, sats, nota, etq, txid, extra, lugar, sentido, comision, manda, wallet, walletDe, estimado } = H;
  const usd = manda === 'usd' || manda === 'atajo' ? H.usd : '', precio = manda === 'precio' ? H.precio : '';
  // Tras el primer cambio vuelve la revisión manual. La comprobación de
  // identidad definitiva sigue siendo la petición íntegra en anotarUnaVez.
  if (reintento) {
    reintento = null;
    $('h-revisado').parentElement.hidden = false;
    pintarHoja();
  }
  // El campo puede mostrar centavos redondeados. El Baúl conserva el importe real.
  const montoGuardado = manda === 'guardado' ? H.original?.monto : undefined;
  const previo = borradores.get(tipo);
  const sinConfirmar = previo?.sinConfirmar;
  borradores.delete(tipo);
  if (sinConfirmar || sats || usd || precio || nota || etq || txid || comision || extra || (tipo === 'traslado' && H.walletNueva) || $('h-fecha').value !== hoyISO()) {
    borradores.set(tipo, { t: Date.now(), tipo, sats, usd, precio, nota, etq, txid, extra, lugar, sentido, comision,
      fecha: $('h-fecha').value, wallet, walletDe, estimado, montoGuardado, atajo: manda === 'atajo', sinConfirmar, consulta: consultaVigente(previo) });
  } else if (!previo) return recuperarBorradores(); // Pasar por una ficha vacía no descarta lo escrito en otra pestaña.
  persistirBorradores();
}
hoja.addEventListener('input', guardarBorrador);
hoja.addEventListener('change', guardarBorrador);
hoja.addEventListener('click', (e) => { if (e.target.closest('#h-tipo, #h-sentido, #h-destino, #h-dia, #h-qf-todo')) guardarBorrador(); });

// 116 · Solo al volver a pulsar Guardar en esta hoja, sin volver a
// escribir automáticamente. Una nueva hoja es otra intención, aunque
// los importes coincidan. Las claves viven únicamente en memoria.
const pendientes = new Map();
// Una cotización en vivo puede cambiar entre dos toques idénticos.
// Tanto la vista previa como la petición conservan la del primer intento.
const claveEstimacion = (fecha, sats) => JSON.stringify([fecha, H.tipo, sats, H.sentido, H.lugar, H.wallet, H.walletDe, H.sats]);
const cotizacionDeFecha = fecha => precioDelDia(fecha, S.historico, precioVigente());
function precioEnHoja(fecha, sats) {
  if (pendientes.size) {
    const clave = claveEstimacion(fecha, sats);
    for (const intento of pendientes.values()) {
      if (intento.clave === clave) return ['vivo','hoy'].includes(intento.precio?.fuente)
        ? { ...intento.precio, fuente: 'intento' } : intento.precio;
    }
  }
  return cotizacionDeFecha(fecha);
}
// 225 · Se consulta solo a petición de la persona. Cambiar de ficha,
// restablecer, salir o cambiar de cuenta invalida la respuesta en curso.
let consultaActiva = null, reintento = null;
function dejarConsulta() {
  consultaActiva?.abort();
  consultaActiva = null;
  $('h-consultar').removeAttribute('aria-busy');
}
function mostrarRecibo(estado) {
  const arte = $('h-correo-arte');
  if (arte) arte.replaceWith(arte.content);
  const [titulo, texto] = {
    'pendiente': ['Falta la confirmación', 'Puedes comprobar el envío sin repetirlo.'],
    'sin-recibo': ['Falta la confirmación', 'Revisa Movimientos antes de repetirlo.'],
    'consultando': ['Buscando el recibo…', 'Solo se consulta el envío original.'],
    'confirmado': ['Envío confirmado', 'Se guardó el movimiento original.'],
    'parcial': ['Revisa el retiro', 'Se guardó con su comisión y luego se anuló uno de los dos.'],
    'anulado': ['Envío anulado', 'Se guardó y después se anuló.'],
    'sin-confirmar': ['Sin confirmar', 'Todavía no hay recibo. Revisa Movimientos.'],
    'error': ['Consulta pendiente', 'No se pudo comprobar. Inténtalo más tarde.'],
  }[estado];
  if (['confirmado', 'anulado', 'parcial'].includes(estado)) olvidarIntento();
  $('h-incierto').dataset.estado = estado;
  $('h-borrador-no').textContent = 'Descartar borrador';
  $('h-alerta-envio').replaceChildren(Object.assign(document.createElement('strong'), { textContent: titulo }), texto);
  $('h-consultar').hidden = estado === 'sin-recibo';
  $('h-revisado').parentElement.hidden = !!reintento;
  $('h-revisado').checked = false;
  $('h-revisado').disabled = estado === 'consultando';
  $('h-revisado-t').textContent = estado === 'confirmado' || estado === 'parcial' ? 'Quiero anotar otro movimiento' : 'Ya revisé y falta anotarlo';
}
$('h-consultar').addEventListener('click', async () => {
  if (H.guardando || consultaActiva || $('h-incierto').hidden) return;
  const c = consultaVigente(borradores.get(H.tipo));
  if (!c) {
    mostrarRecibo('sin-recibo');
    pintarHoja();
    $('h-movimientos').focus();
    return;
  }
  const espacio = S.borradores?.espacio;
  const controlador = new AbortController();
  consultaActiva = controlador;
  $('h-consultar').setAttribute('aria-busy', 'true');
  limpiarError();
  mostrarRecibo('consultando');
  pintarHoja();
  const limite = setTimeout(() => controlador.abort(), 12000);
  let estado = 'error';
  try {
    const r = await api('/api/envios/estado', { recibo: c.codigo, signal: controlador.signal });
    if (['confirmado','anulado','parcial','sin-confirmar'].includes(r?.estado)) estado = r.estado;
  } catch { /* La ausencia de respuesta tampoco descarta un guardado. */ }
  finally { clearTimeout(limite); }
  if (controlador !== consultaActiva) return;
  dejarConsulta();
  const vigente = consultaVigente(borradores.get(H.tipo));
  mostrarRecibo(espacio === S.borradores?.espacio && vigente?.codigo === c.codigo ? estado : 'sin-recibo');
  pintarHoja();
});
$('h-revisado').addEventListener('change', pintarHoja);
$('h-movimientos').addEventListener('click', () => {
  if (H.guardando) return;
  H.origen = $('t-compras');
  cerrarHoja();
  irAPestana('movimientos', { desplazar: false });
  $('t-compras').scrollIntoView({ behavior: 'instant', block: 'center' });
  void actualizarSuave({ regreso: true });
});

const aleatorio = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, '0')).join('');
async function anotarUnaVez(ruta, cuerpo) {
  const datos = JSON.stringify([ruta,cuerpo]);
  let intento = pendientes.get(datos);
  if (reintento && intento !== reintento) {
    reintento = null;
    mostrarRecibo('pendiente');
    throw new Error('Los datos cambiaron. Comprueba primero el envío original.');
  }
  if (!intento) {
    const envio = aleatorio();
    const sats = ruta === '/api/traslados' ? cuerpo.comision : !H.manda && cuerpo.sats;
    intento = sats ? { envio, clave: claveEstimacion(cuerpo.fecha, sats), precio: precioEnHoja(cuerpo.fecha, sats) } : { envio };
    intento.consulta = { codigo: aleatorio(), vence: Date.now() + SEMANA_MS };
    pendientes.set(datos, intento);
  }
  // 214 · Si se cierra incluso durante el envío, el próximo borrador advierte
  // del posible guardado. Ni la clave de reintento ni la petición salen de memoria.
  const borrador = borradores.get(H.tipo);
  const anterior = borrador?.sinConfirmar, consulta = consultaVigente(borrador);
  if (borrador) {
    borrador.sinConfirmar = true;
    borrador.consulta = intento.consulta;
    persistirBorradores();
  }
  try {
    const resultado = await api(ruta, { metodo: 'POST', cuerpo, envio: intento.envio, recibo: intento.consulta.codigo });
    // Un 201 puede preceder al corte del cuerpo de la respuesta.
    if (!Number.isSafeInteger(resultado?.id) || resultado.id < 1) throw new Error('Respuesta incompleta');
    pendientes.delete(datos);
    return resultado;
  } catch (err) {
    if (err.status >= 400 && err.status < 500 && err.status !== 409) {
      pendientes.delete(datos);
      if (borrador) {
        borrador.sinConfirmar = anterior;
        borrador.consulta = consulta;
        persistirBorradores();
      }
    }
    if (!err.status || err.status >= 500) {
      throw Object.assign(new Error('No llegó la confirmación. Puedes reintentar con los mismos datos.'), { intento });
    }
    throw err;
  }
}
let cierre;
export function abrirHoja(id = null, tipoInicial = 'compra') {
  if (H.guardando) { avisar('Se está guardando el movimiento.'); return; }
  clearTimeout(cierre);
  cierre = null;
  pendientes.clear();
  if (!id) preparaRecibo();
  $('h-fecha').removeAttribute('aria-invalid');
  const c = id ? S.compras.find((x) => x.id === id) : null;
  Object.assign(H, { editando: c?.id ?? null, guardando: false, origen: document.activeElement, confirmadoPara: '', estimado: false, otroDia: false });
  if (!c) recuperarBorradores();
  const tipo = tipoInicial === 'compra' ? Array.from(borradores.keys()).at(-1) ?? tipoInicial : tipoInicial;
  hoja.toggleAttribute('data-anticipo', faltaDestino());
  prepararFicha(c, tipo);
  abrirCambia();
  if (hoja.hidden) { // si todavía se estaba yendo, vuelve desde donde va
    // #principal[inert] es la pantalla de carga. Deja quieto su contenido sin ocultar el libro de fondo.
    for (const el of document.querySelectorAll('body > :is(a,nav,button,section), #principal > *, #aviso-btn')) {
      if (el instanceof HTMLElement && !el.inert) { el.inert = true; detras.push(el); }
    }
    hoja.hidden = false;
    if (!desdeAbajo.matches) hoja.style.setProperty('--h-de', desdeElToque(hoja.querySelector('.hoja-panel')));
  }
  hoja.querySelector('.hoja-panel').scrollTop = 0;
  requestAnimationFrame(() => {
    if (cierre) return;
    hoja.classList.add('abierta');
    mantenerCampo();
  });
  // El foco sigue dentro del gesto que abre el teclado del teléfono.
  const foco = $('h-incierto').hidden ? 'h-sats' : $('h-consultar').hidden ? 'h-movimientos' : 'h-consultar';
  $(foco).focus({ preventScroll: true });
  ajustarTeclado();
}
// Al abrir los detalles, la hoja se corre lo justo para que se vean: si no, los botones de abajo tapan el último. Si los abre la propia hoja
// (al editar, o con un borrador), se queda arriba.
let abiertosSolos = false;
function conDetalles(si) {
  const d = /** @type {HTMLDetailsElement} */ ($('h-avanzado'));
  abiertosSolos = si && !d.open;
  d.open = si;
}
$('h-avanzado').addEventListener('toggle', (e) => {
  const d = /** @type {HTMLDetailsElement} */ (e.currentTarget);
  if (d.open && !abiertosSolos) d.scrollIntoView({ block: 'nearest' });
  abiertosSolos = false;
});
// El nombre de una wallet sin crear solo se conserva al cambiar de ficha en la misma hoja.
function prepararFicha(c, tipoInicial, cambio = false) {
  limpiarLinea();
  H.estimado = false;
  H.original = c ?? null;
  H.sats = c ? String(c.sats) : '';
  // Al editar, los dólares y el precio de esa compra; mientras no se toquen se guarda su monto tal cual (puede llevar más de dos decimales).
  H.manda = c ? 'guardado' : '';
  H.usd = c ? montoCampo(c.monto) : '';
  H.precio = c ? precioCampo(precioDeMonto(c.monto, c.sats)) : '';
  H.txid = c?.txid ?? '';
  H.tipo = c?.tipo ?? (['venta', 'traslado'].includes(tipoInicial) ? tipoInicial : 'compra');
  H.nota = c?.nota ?? '';
  H.etq = (c?.etiquetas ?? []).join(', ');
  H.extra = !!c?.extra;
  H.lugar = c ? lugarDe(c) : lugarDeSiempre(H.tipo);
  H.sentido = 'a_wallet';
  H.wallet = null; // La última wallet se elige al conocer los traslados.
  H.walletDe = '';
  if (!cambio || (H.tipo === 'traslado' && !borradores.has('traslado'))) H.walletNueva = '';
  H.comision = '';
  const b = !c ? borradores.get(H.tipo) : null;
  if (b) {
    H.wallet = b.wallet ?? null;
    H.walletDe = b.walletDe ?? '';
    H.estimado = !!b.estimado;
    Object.assign(H, { tipo: b.tipo, sats: String(b.sats ?? ''), usd: String(b.usd ?? ''), precio: String(b.precio ?? ''), manda: b.precio ? 'precio' : b.usd ? 'usd' : '', nota: b.nota ?? '', etq: b.etq ?? '', txid: String(b.txid ?? ''), extra: !!b.extra, lugar: lugarDelBorrador(b), sentido: b.sentido ?? 'a_wallet', comision: String(b.comision ?? '') });
  }
  if (b && H.tipo !== 'traslado' && Number.isFinite(b.montoGuardado) && b.montoGuardado > 0 && leerSats(H.sats)) {
    H.original = { monto: b.montoGuardado, sats: leerSats(H.sats) };
    H.manda = 'guardado';
    H.usd = montoCampo(H.original.monto);
    H.precio = precioCampo(precioDeMonto(H.original.monto, H.original.sats));
  }
  if (b?.atajo && H.estimado && H.manda === 'usd' && !b.sinConfirmar) H.manda = 'atajo';
  dejarConsulta();
  reintento = null;
  $('h-borrador').hidden = !b;
  $('h-recuperado').hidden = !!b?.sinConfirmar;
  $('h-incierto').hidden = !b?.sinConfirmar;
  if (b?.sinConfirmar) mostrarRecibo(consultaVigente(b) ? 'pendiente' : 'sin-recibo');
  else if (b) {
    const campos = [
      b.sats && 'sats', b.usd && 'USD', b.precio && 'precio', b.txid && 'TXID',
      b.comision && 'comisión', b.extra && 'extra', b.nota && 'nota', b.etq && 'etiquetas',
      b.fecha && 'fecha', b.tipo === 'traslado' ? 'origen y destino' : b.tipo === 'venta' ? 'origen' : 'destino',
    ].filter(Boolean);
    $('h-borrador-tipo').textContent = 'Borrador de ' + H.tipo + ' recuperado';
    $('h-borrador-campos').textContent = campos.join(' · ');
  }
  $('h-destino').dataset.clave = ''; // las fichas se rehacen al abrir (y el foco no se queda en una de la vez anterior)
  $('h-comision').value = $('h-com-e-in').value = satsEnCampo(H.comision);
  $('h-wallet-nueva').value = H.tipo === 'traslado' ? H.walletNueva : '';
  $('h-nota').value = H.nota;
  $('h-extra').checked = H.extra;
  $('h-etq').value = H.etq;
  sugerirEtiquetas();
  $('h-tipo').hidden = !!c;
  $('h-emblema').innerHTML = escribano(H.tipo);
  $('h-txid').value = H.txid;
  $('h-sats').value = satsEnCampo(H.sats);
  $('h-usd').value = H.usd;
  $('h-precio').value = H.precio;
  conDetalles(!!c || !!(b && (b.precio || b.txid || b.extra || b.comision || b.etq)));
  fijarFecha(c?.fecha ?? b?.fecha ?? hoyISO());
  $('hoja-t').textContent = c ? 'Editar compra' : 'Anotar compra';
  $('h-borrar').hidden = !c;
  limpiarError();
  reiniciarQf();
  pintarHoja();
}
/** (481) Desde el baúl: la hoja, llena con lo que decía el movimiento anulado. No guarda nada: se revisa y se guarda como uno nuevo. */
export function anotarOtraVez(m) {
  const tipo = m.tipo ?? 'traslado', wallet = id => String(id || '');
  if (H.guardando) return;
  recuperarBorradores();
  if (borradores.has(tipo)) { abrirHoja(null, tipo); avisar('Hay un borrador a medias. Guárdalo o descártalo, y vuelve al baúl.'); return; }
  abrirHoja(null, tipo);
  if (H.tipo !== tipo) prepararFicha(null, tipo, true);
  Object.assign(H, { sats: String(m.sats), txid: m.txid ?? '', nota: m.nota ?? '' });
  H.original = m;
  if (m.tipo) Object.assign(H, { usd: montoCampo(m.monto), precio: precioCampo(precioDeMonto(m.monto, m.sats)),
    manda: 'guardado', etq: (m.etiquetas ?? []).join(', '), extra: !!m.extra, lugar: lugarDe(m) });
  else {
    const entre = m.sentido === 'entre_wallets';
    Object.assign(H, { sentido: m.sentido, wallet: wallet(entre ? m.wallet_destino_id : m.wallet_id), walletDe: entre ? wallet(m.wallet_id) : '', comision: m.comision ? String(m.comision) : '' });
    $('h-comision').value = $('h-com-e-in').value = satsEnCampo(H.comision);
  }
  $('h-sats').value = satsEnCampo(H.sats);
  $('h-txid').value = H.txid;
  $('h-nota').value = H.nota;
  $('h-etq').value = H.etq;
  $('h-extra').checked = H.extra;
  conDetalles(!!(H.txid || H.etq || H.extra || H.comision));
  fijarFecha(m.fecha);
  pintarHoja();
  guardarBorrador();
}
function sugerirEtiquetas() {
  $('h-etq-lista').replaceChildren(...etiquetasUsadas(S.compras).map(({ nombre }) => Object.assign(document.createElement('option'), { value: nombre })));
}
const desdeAbajo = matchMedia('(max-width: 699px)');
const panel = /** @type {HTMLElement} */ (hoja.querySelector('.hoja-panel')), fondo = /** @type {HTMLElement} */ (hoja.querySelector('.hoja-fondo'));
const detras = [], pie = hoja.querySelector('.hoja-bot');
function cerrarHoja() {
  dejarConsulta();
  reintento = null;
  clearTimeout(cierre);
  pendientes.clear();
  hoja.classList.remove('abierta');
  document.activeElement?.blur?.();
  // Dura lo que su transición (styles.css): antes se borraba a medio camino.
  cierre = setTimeout(() => {
    hoja.hidden = true;
    for (const el of detras.splice(0)) el.inert = false;
    hoja.style.removeProperty('--kb');
    for (const e of [panel, fondo]) for (const k of ['transform', 'transition', 'opacity']) e.style.removeProperty(k);
    H.origen?.focus?.({ preventScroll: true });
  }, reducido() ? 0 : desdeAbajo.matches ? MEDIO : CORTO);
}
// En iPhone el teclado tapa lo de abajo sin cambiar el viewport de maquetación: se sube la hoja la altura del teclado.
function ajustarTeclado() {
  const vv = window.visualViewport;
  if (hoja.hidden) return;
  if (vv) hoja.style.setProperty('--kb', `${Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop))}px`);
  mantenerCampo();
}
// Tras girar, el teclado o el pie pueden tapar el campo activo. Mover solo el panel y sin perder el punto de escritura.
let ajuste = 0, posicion = 0;
function mantenerCampo() {
  if (!hoja.classList.contains('abierta')) return;
  posicion = panel.scrollTop;
  if (ajuste) return;
  ajuste = requestAnimationFrame(() => {
    ajuste = 0;
    // Si ya se desplazó para leer otra parte de la hoja, respetar ese gesto aunque el teclado siga abierto.
    if (panel.scrollTop !== posicion) return;
    const e = document.activeElement;
    if (cierre || !panel.contains(e) || pie.contains(e) || !e.getClientRects().length) return;
    const vv = window.visualViewport, y = vv?.offsetTop || 0;
    const p = panel.getBoundingClientRect(), r = e.getBoundingClientRect();
    const arriba = Math.max(y, p.top) + 6, abajo = Math.min(y + (vv?.height || innerHeight), p.bottom, pie.getBoundingClientRect().top) - 6;
    if (abajo <= arriba) return;
    if (r.height > abajo - arriba) panel.scrollTop += (r.top + r.bottom - arriba - abajo) / 2;
    else if (r.top < arriba) panel.scrollTop += r.top - arriba;
    else if (r.bottom > abajo) panel.scrollTop += r.bottom - abajo;
  });
}
panel.addEventListener('focusin', mantenerCampo);
// Si el giro llega mientras la hoja todavía crece desde el botón, las medidas de ese instante van a otra escala.
panel.addEventListener('transitionend', e => { if (e.target === panel && e.propertyName === 'transform') mantenerCampo(); });
window.addEventListener('resize', ajustarTeclado);
window.visualViewport?.addEventListener('resize', ajustarTeclado);
window.visualViewport?.addEventListener('scroll', ajustarTeclado);

/**
 * Lo que se va a guardar. `origen` dice de dónde salen los dólares y el precio: 'precio' (lo escribió la persona: los dólares van sin
 * redondear, `montoDePrecio`, para que el servidor derive ese mismo precio), 'usd' (dólares escritos o de un atajo), 'guardado'
 * (al editar sin tocarlos: el monto de esa compra tal cual) o ninguno (estimado con el precio de ese día, `fuente`, a centavos).
 */
function datosHoja() {
  const sats = leerSats(H.sats);
  if (!sats) return null;
  if (H.tipo === 'traslado') return { sats, traslado: true }; // no lleva dólares ni precio
  const previa = H.manda === 'guardado' ? H.original : null;
  if (previa && previa.sats === sats) return { sats, monto: previa.monto, precio: precioDeMonto(previa.monto, sats), exacto: true, origen: 'guardado' };
  if (H.manda === 'precio') {
    const p = leerPrecio(H.precio);
    if (!(p > 0)) return { sats, precioMal: 'texto' };
    const monto = montoDePrecio(sats, p);
    // Con menos de una cienmillonésima de dólar el servidor lo redondea a cero y lo rechaza; con mil millones o más, tampoco lo acepta.
    if (!(monto > 0)) return { sats, precioMal: 'poco' };
    if (monto >= TOPE_DINERO) return { sats, precioMal: 'mucho' };
    return { sats, monto, precio: p, exacto: true, origen: 'precio' };
  }
  const u = leerMonto(H.usd);
  if (H.manda === 'usd' || H.manda === 'atajo') {
    if (!(u > 0 && u < TOPE_DINERO)) return { sats, precioMal: 'dolares' };
    // En un atajo se repiten los dólares. Solo los sats son una sugerencia.
    if (H.manda === 'atajo' && $('h-incierto').hidden) {
      const p = cotizacionDeFecha($('h-fecha').value);
      if (p) return { sats, monto: u, ...p, exacto: true, origen: 'atajo' };
    }
    const precio = precioDeMonto(u, sats);
    if (precio >= TOPE_DINERO) return { sats, precioMal: 'incompatible' };
    return { sats, monto: u, precio, exacto: true, origen: 'usd' };
  }
  const p = precioEnHoja($('h-fecha').value, sats);
  if (!p) return { sats, sinPrecio: true };
  const monto = estimarMonto(sats, p.precio);
  if (!(monto > 0 && monto < TOPE_DINERO)) return {sats, precioMal: monto ? 'mucho' : 'poco'};
  return { sats, monto, precio: p.precio, fuente: p.fuente, dia: p.dia };
}
const PRECIO_MAL = {
  dolares: 'Escribe un importe positivo en USD o deja el campo vacío.',
  incompatible: 'El precio resultante es demasiado alto. Revisa los sats y los dólares.',
  texto: 'Revisa el precio de BTC: escríbelo como 62,500 o 62500.50.',
  poco: 'Con ese precio, esos sats no valen casi nada: revisa el precio de BTC.',
  mucho: 'Con ese precio, esos sats pasarían de mil millones de dólares: revisa el precio de BTC.',
};
/**
 * Los dólares y el precio en sus campos: el que manda queda como lo escribiste; el otro se calcula y lo dice («· calculado»). Vacíos (ninguno
 * escrito) quedan vacíos: lo estimado ya lo dicen el renglón de la respuesta y su precio.
 */
function pintarDinero(d, faltaPrecio) {
  const venta = H.tipo === 'venta';
  const vale = d && !d.sinPrecio && !d.precioMal && !d.traslado;
  const calc = H.manda === 'precio' ? 'usd' : H.manda ? 'precio' : '';
  if (calc === 'usd') H.usd = vale ? montoCampo(d.monto) : '';
  if (calc === 'precio' && H.manda !== 'guardado') H.precio = vale ? precioCampo(d.precio) : '';
  if (!H.manda) { H.usd = ''; H.precio = ''; }
  for (const [k, campo] of [['usd', 'h-usd'], ['precio', 'h-precio']]) {
    const inp = $(campo);
    if (inp.value !== H[k]) inp.value = H[k];
    inp.dataset.derivado = calc === k && H[k] ? '1' : '';
    $(`${campo}-c`).hidden = !inp.dataset.derivado;
  }
  $('h-precio-t').textContent = venta ? 'Precio de BTC al que vendiste' : 'Precio de BTC al que compraste';
  $('h-dinero-ay').textContent = H.manda === 'precio' ? 'Los dólares salen del precio que escribiste.'
    : H.manda === 'atajo' ? 'El precio sugiere los sats. Confirma la cantidad recibida.'
    : H.manda === 'usd' ? 'El precio sale de los dólares que escribiste.'
      : H.manda === 'guardado' ? `Son los de esta ${venta ? 'venta' : 'compra'}. Si cambias uno, el otro se calcula.`
        : faltaPrecio ? 'Escribe los dólares o el precio de BTC de tu comprobante.'
          : 'Escribe uno y el otro se calcula. Vacíos: el precio de ese día.';
}
// Sin una lectura válida el atajo aún permite copiar dólares, etiquetas
// y la marca de extra. Los sats reales siempre vienen del comprobante.
const satsEstimados = (monto, p) => p ? Math.round(monto / p.precio * 1e8) : null;
function paraLaFecha(monto) {
  // La misma precisión en el atajo, en el campo y en el envío.
  const importe = Number(montoCampo(monto));
  return { usd: importe, sats: satsEstimados(importe, cotizacionDeFecha($('h-fecha').value)) };
}
function compraDeSiempre() {
  const monto = montoHabitual(R.items);
  return monto ? paraLaFecha(monto) : null;
}
function ultimaCompra() {
  let u = null;
  for (const c of S.compras) if (c.tipo === 'compra' && !c.anulada_ts && c.monto > 0 && (!u || c.fecha > u.fecha || (c.fecha === u.fecha && c.id > u.id))) u = c;
  return u && Number(montoCampo(u.monto)) > 0 ? { ...paraLaFecha(u.monto), etq: u.etiquetas ?? [], extra: !!u.extra } : null;
}
function aplicarAtajo(valor) {
  if (!valor) return;
  limpiarLinea();
  if (valor.sats) H.sats = String(valor.sats);
  else if (H.estimado) H.sats = '';
  Object.assign(H, { usd: montoCampo(valor.usd), precio: '', manda: valor.sats ? 'atajo' : 'usd', estimado: !!valor.sats });
  $('h-sats').value = satsEnCampo(H.sats);
  if (valor.etq) {
    H.etq = valor.etq.join(', ');
    H.extra = valor.extra;
    $('h-etq').value = H.etq;
    $('h-extra').checked = H.extra;
    if (H.etq || H.extra) conDetalles(true);
  }
  limpiarError();
  pintarHoja();
  guardarBorrador();
  $('h-sats').focus();
  $('h-sats').select();
}
$('h-repetir').addEventListener('click', () => aplicarAtajo(ultimaCompra()));
$('h-habitual').addEventListener('click', () => aplicarAtajo(compraDeSiempre()));
// ---- (477) En una línea: «25 ayer» llena la hoja. Solo en la computadora; nunca guarda: eso sigue siendo «Guardar».
/** @type {typeof import('./una-linea.js')|null} */
let lector = null;
const linea = /** @type {HTMLInputElement} */ ($('h-linea'));
// Si la frase aportó la nota, al retirarla vuelve la que se había escrito a mano en esta ficha.
let notaAntesDeLinea = null;
function limpiarLinea() {
  linea.value = '';
  notaAntesDeLinea = null;
  linea.removeAttribute('aria-invalid');
  $('h-linea-dice').textContent = '';
}
async function traerLector() {
  if (lector) return;
  const url = new URL('./una-linea.js', import.meta.url);
  url.search = new URL(import.meta.url).search;
  lector = await import(url.href).catch(() => null);
  if (linea.value && !hoja.hidden) leerRenglon();
}
function leerRenglon() {
  if (H.guardando) return;
  const hoy = hoyISO(), v = lector?.leerLinea(linea.value, hoy, walletsActivas(), H.tipo);
  const dice = (t) => { $('h-linea-dice').textContent = t; };
  const revisar = (t) => {
    if (t) linea.setAttribute('aria-invalid', 'true');
    else linea.removeAttribute('aria-invalid');
    dice(t);
    pintarHoja();
  };
  if (!v?.nota && notaAntesDeLinea !== null) {
    $('h-nota').value = H.nota = notaAntesDeLinea;
    notaAntesDeLinea = null;
  }
  if (!v) return revisar(linea.value.trim() ? 'Aún no se pudo leer la frase. También puedes rellenar la ficha.' : '');
  // A medias («25 ay») la ficha conserva las cifras pero ni Intro ni Guardar pueden enviar la operación anterior.
  if (v.no.length) return revisar(`No entiendo «${v.no[0]}».`);
  if (!v.usd && !v.sats) return revisar('Escribe cuánto: 25, o 30,000 sats.');
  if ((v.tipo || H.tipo) === 'traslado' && v.precio) return revisar('En un traslado escribe solo los sats y, si la hubo, la comisión.');
  if (v.usd && v.sats && v.precio && precioCampo(precioDeMonto(v.usd, v.sats)) !== precioCampo(v.precio)) {
    return revisar('Los dólares, los sats y el precio no coinciden. Escribe solo dos de los tres.');
  }
  if (v.tipo && v.tipo !== H.tipo) {
    if (borradores.get(v.tipo)?.sinConfirmar) return revisar('Esa ficha tiene un envío pendiente. Ábrela para comprobarlo.');
    const t = linea.value;
    prepararFicha(null, v.tipo, true);
    linea.value = t;
  }
  linea.removeAttribute('aria-invalid');
  fijarFecha(v.fecha || hoy);
  const traslado = H.tipo === 'traslado', w = v.lugar === 'wallet' ? '' : v.lugar; // «Mi wallet» no es la última por nombre
  if (traslado) {
    qf.automatico = false;
    H.sentido = v.alExchange ? 'a_exchange' : 'a_wallet';
    if (v.lugar) H.wallet = w;
    H.comision = v.comision ? String(v.comision) : '';
    $('h-comision').value = $('h-com-e-in').value = satsEnCampo(H.comision);
    if (H.comision) conDetalles(true);
  } else if (v.lugar) H.lugar = w;
  const porDia = v.usd && !v.sats && !v.precio ? paraLaFecha(v.usd) : null;
  H.sats = String(v.sats || (v.precio ? Math.round((v.usd / v.precio) * 1e8) : porDia?.sats) || '');
  H.usd = v.usd ? montoCampo(v.usd) : '';
  H.precio = v.precio && !v.usd ? precioCampo(v.precio) : '';
  H.manda = porDia?.sats ? 'atajo' : v.usd ? 'usd' : v.precio ? 'precio' : '';
  H.estimado = !v.sats && !!H.sats; // los sats que salen de una cuenta se confirman antes de guardar
  $('h-sats').value = satsEnCampo(H.sats);
  if (v.nota) {
    notaAntesDeLinea ??= H.nota;
    $('h-nota').value = H.nota = v.nota.slice(0, 120);
  }
  if (H.tipo === 'compra' && v.extra !== H.extra) {
    $('h-extra').checked = H.extra = v.extra;
    if (v.extra) conDetalles(true);
  }
  limpiarError();
  pintarHoja();
  guardarBorrador();
  const cuanto = [v.usd && usdMovimiento(v.usd), v.sats && satsConUnidad(v.sats)].filter(Boolean).join(' por ');
  const dia = fechaEscrita(v.fecha || hoy, hoy);
  const ruta = traslado && trayectoTraslado();
  dice(traslado
    ? `Traslado de ${cuanto} · de ${ruta.desde} a ${ruta.hasta} · ${dia}${v.comision ? ` · comisión de ${satsConUnidad(v.comision)}` : ''}`
    : `${H.tipo === 'venta' ? 'Venta' : v.extra ? 'Compra extra' : 'Compra'} de ${cuanto} · ${H.tipo === 'venta' ? 'sale de' : 'en'} ${nombreExtremo(H.lugar)} · ${dia}${v.precio && H.precio ? ` · BTC a $${H.precio}` : ''}`);
}
linea.addEventListener('focus', traerLector);
linea.addEventListener('input', leerRenglon);
// Si corriges la hoja a mano, el renglón ya no dice lo que hay: se vacía.
const A_MANO = new Set(['h-sats', 'h-usd', 'h-precio', 'h-fecha', 'h-extra', 'h-comision', 'h-com-e-in', 'h-wallet-nueva']);
hoja.addEventListener('input', (e) => { if (linea.value && A_MANO.has(/** @type {HTMLElement} */ (e.target).id)) limpiarLinea(); }, true);
for (const id of ['h-dia', 'h-sentido']) $(id).addEventListener('click', limpiarLinea, true);
/** (69 · 38) La wallet del último traslado, si sigue activa: es la que se propone en el siguiente (se puede cambiar). */
function walletDeSiempre() {
  let u = null;
  for (const t of S.traslados ?? []) if (!t.anulada_ts && (!u || t.fecha > u.fecha || (t.fecha === u.fecha && t.id > u.id))) u = t;
  return u?.wallet_id && walletsActivas().some((w) => w.id === u.wallet_id) ? String(u.wallet_id) : '';
}

/** Lo que se va a guardar, para saber si el aviso ya confirmado sigue valiendo (si cambias algo, vuelve a avisar). */
// El precio va leído (no como texto): al salir del campo se ordena («62500» → «62,500») y eso no es otra compra.
const claveHoja = () => `${H.tipo}|${H.sats}|${$('h-fecha').value}|${H.extra}|${H.lugar}|${extraerTxid(H.txid)}|${H.manda}|${H.manda === 'precio' ? leerPrecio(H.precio) : H.manda === 'usd' ? H.usd : datosHoja()?.monto ?? ''}`;
const confirmando = () => H.confirmadoPara !== '' && H.confirmadoPara === claveHoja();
function limpiarError() {
  $('h-fecha').removeAttribute('aria-invalid');
  const e = $('hoja-error');
  e.textContent = '';
  e.classList.remove('hoja-aviso');
  H.confirmadoPara = '';
}
function textoAvisos(avisos) {
  // El TXID de un traslado (un retiro de Quantfury a la billetera) no es una compra ni una venta: se dice tal cual, primero.
  const cruce = avisos.find((a) => a.tipo === 'txid');
  const resto = avisos.filter((a) => a.tipo !== 'txid');
  const txtCruce = !cruce ? '' : cruce.en === 'traslado'
    ? `Este TXID ya está anotado como traslado entre tu exchange y tu wallet, no como ${H.tipo === 'venta' ? 'venta' : 'compra'}.`
    : 'Este TXID ya está anotado en una compra o venta, no como traslado.';
  if (!resto.length) return `${txtCruce} Si está bien, toca «Sí, guardar así».`;
  return `${txtCruce ? `${txtCruce} ` : ''}${textoAvisosLibro(resto)}`;
}
function textoAvisosLibro(avisos) {
  const partes = avisos.map((a) => a.tipo === 'duplicado'
    ? `ya anotaste ${a.n === 1 ? 'otra compra' : `${a.n} compras`} ese día (${satsConUnidad(a.sats)}).`
    : `esto es ${a.veces} veces ${a.sentido === 'mas' ? 'más' : 'menos'} que tu compra habitual (unos ${usd(a.mediana)}). ¿Faltó o sobró un cero?`);
  return `Ojo: ${partes.join(' Además, ')} Si está bien, toca «Sí, guardar así».`;
}
/** Qué campos de la hoja valen para cada tipo: compra, venta o gasto, y traslado. `d`: lo que se va a guardar (`datosHoja`). */
function camposSegunTipo(faltaPrecio, pendiente) {
  const tras = H.tipo === 'traslado';
  $('h-sentido').hidden = !tras || pendiente;
  const faltaTraslado = pintarSelectorWallet(tras && !pendiente);
  if (!tras || pendiente) pintarQf([]);
  // La nota: en una compra es la pregunta de la semana (campamento 18); en una venta o un traslado, la nota de siempre.
  const compra = H.tipo === 'compra';
  $('h-nota-t').textContent = compra ? '¿Qué pasó esta semana en casa?' : 'Nota (opcional)';
  $('h-nota-ay').hidden = !compra;
  // (Campamento 63) «(opcional)» se dice una vez, aquí, y no en cada rótulo. Sin precio del día, los dólares o el precio sí hacen falta.
  const av = faltaPrecio ? 'Más detalles' : 'Más detalles (todo opcional)';
  const entre = tras && H.sentido === 'entre_wallets';
  $('h-av-t').textContent = tras && H.sentido !== 'a_wallet' ? `${av}: TXID` : tras ? `${av}: TXID y comisión` : H.tipo === 'venta' ? `${av}: precio y TXID` : `${av}: precio, TXID y compra extra`;
  $('h-com-e').hidden = !entre; // (70) entre wallets, la comisión va a la vista (en uno a tu wallet sigue en «Más detalles»)
  $('h-usd-t').textContent = H.tipo === 'venta' ? 'Recibiste (USD)' : 'Pagaste (USD)';
  $('h-nota').placeholder = tras ? 'Por ejemplo: a mi Ledger' : compra ? (H.extra ? 'Por ejemplo: cayó 20 %' : 'Por ejemplo: Sofi perdió su primer diente') : 'Por ejemplo: gasté en renta';
  document.querySelectorAll('#h-avanzado [data-solo-compra]').forEach((el) => { el.hidden = H.tipo !== 'compra'; });
  document.querySelectorAll('#hoja [data-no-traslado]').forEach((el) => { el.hidden = tras; });
  document.querySelectorAll('#h-avanzado [data-solo-traslado]').forEach((el) => { el.hidden = !tras || H.sentido !== 'a_wallet'; });
  document.querySelectorAll('#h-tipo button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tipo === H.tipo)));
  document.querySelectorAll('#h-sentido button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sentido === H.sentido)));
  if (pendiente) $('h-destino-caja').hidden = true;
  else return pintarDestino() || faltaTraslado;
}
/** (23) El gasto que descuenta la comisión de un traslado entre wallets: sus sats salen de la wallet de origen por el traslado, no se eligen aquí. */
const esComisionDeTraslado = (id) => !!id && (S.traslados ?? []).some((t) => t.comision_id === id && !t.anulada_ts);
/**
 * (23) Dónde quedaron los sats de una compra, o de dónde salen los de una venta o gasto: Quantfury, «Mi wallet» o cualquiera de tus wallets
 * activas, en fichas como las del traslado, cada una con lo que tiene. Al editar, la wallet archivada de ese movimiento sigue en la fila.
 * No bloquea nada: si una wallet no tiene tantos sats, lo dice el servidor al guardar.
 */
function pintarDestino() {
  const caja = $('h-destino-caja');
  caja.hidden = H.tipo === 'traslado' || esComisionDeTraslado(H.editando);
  if (caja.hidden) return;
  const venta = H.tipo === 'venta';
  const enFila = (v) => v === 'q' || v === '' || S.wallets.some((w) => String(w.id) === v && (!w.archivada || String(previaWallet()) === v));
  // Una preferencia de una ficha nueva puede volver a «Mi wallet».
  // En una operación ya iniciada solo la persona puede cambiar el lugar.
  if (!enFila(H.lugar) && !H.original && !borradores.has(H.tipo)) H.lugar = '';
  const cab = venta ? '¿De dónde salen?' : '¿Dónde quedaron los sats?';
  if ($('h-destino-l').textContent !== cab) $('h-destino-l').textContent = cab;
  const efectivos = trasladosEfectivos(S.traslados, S.compras);
  const ub = ubicacionSats(efectivos, R.sats, S.wallets);
  fichasWallet($('h-destino'), { elegida: H.lugar, quantfury: ub.exchange, incluir: previaWallet(), efectivos, partes: ub.partes });
  if (!enFila(H.lugar)) {
    $('h-destino-ay').textContent = '';
    return venta ? 'origen' : 'destino';
  }
  const f = $('h-fecha').value;
  const desde = !f || f === hoyISO() ? 'desde hoy' : 'desde ese día';
  // Una ayuda corta, la de lo elegido (campamento 63: ayudas de un renglón).
  const nombre = H.lugar === 'q' ? '' : comillas(H.lugar === '' ? 0 : Number(H.lugar));
  const ay = venta
    ? (H.lugar === 'q' ? 'Quantfury: salen del exchange.' : `Salen de ${nombre}: el exchange no cambia.`)
    : H.lugar === 'q' ? 'En Quantfury hasta el traslado.'
      : H.lugar === '' && !walletsActivas().length ? `Billetera: cuenta en tu wallet ${desde}.` : `${nombre}: cuenta en esa wallet ${desde}.`;
  if ($('h-destino-ay').textContent !== ay) $('h-destino-ay').textContent = ay;
}
/** (23) La wallet (no la principal) del movimiento que se edita, para que siga en la fila aunque esté archivada. */
function previaWallet() {
  const c = H.editando ? S.compras.find((x) => x.id === H.editando) : null;
  return c?.destino === 'billetera' && c.wallet_id ? c.wallet_id : null;
}
/** Las wallets que pueden recibir traslados (las archivadas ya no). */
const walletsActivas = () => S.wallets.filter((w) => !w.archivada);
/** El id de la wallet elegida: 0 es la principal, un número es otra y null es una nueva que aún no existe. */
function walletElegida() {
  if (H.wallet === 'nueva') return null;
  return H.wallet === '' ? 0 : Number(H.wallet);
}
/** (70) El origen de un traslado entre wallets (0 = «Mi wallet»). */
const walletDeElegida = () => (H.walletDe === '' ? 0 : Number(H.walletDe));
const nombreExtremo = v => v === 'q' ? 'Quantfury' : v === null || v === 'nueva' ? H.walletNueva.trim() || 'Nueva wallet' : nombreWallet(S.wallets, Number(v));
// (774) Una sola pareja para la frase, el carro, el recibo y el envío. 0 es Mi wallet y null la que se va a crear.
function trayectoTraslado() {
  const sentido = H.sentido, entre = sentido === 'entre_wallets', wallet = walletElegida();
  const de = sentido === 'a_wallet' ? 'q' : entre ? walletDeElegida() : wallet;
  const a = sentido === 'a_exchange' ? 'q' : wallet;
  // La caja del exchange siempre queda a la derecha. Dos bolsillos conservan sus puestos al intercambiar las cuentas.
  const derecha = a === 'q' || (entre && de < (a ?? Infinity));
  const cuentas = { wallet_id: (de === 'q' ? a : de) || null, ...(entre ? { wallet_destino_id: a || null } : {}) };
  const elegidas = de !== a && (a !== null || !!H.walletNueva.trim());
  return { sentido, desde: nombreExtremo(de), hasta: nombreExtremo(a), entre, derecha, cuentas, elegidas };
}
function pintarTrayecto(ruta) {
  const via = $('h-via');
  if (!ruta && via.hidden) return;
  via.hidden = !ruta;
  const desde = ruta?.desde || '', hasta = ruta?.hasta || '';
  if ($('h-via-de').textContent !== desde) $('h-via-de').textContent = desde;
  if ($('h-via-a').textContent !== hasta) $('h-via-a').textContent = hasta;
  via.toggleAttribute('data-entre', !!ruta?.entre);
  via.toggleAttribute('data-derecha', !!ruta?.derecha);
}
/** (70) Una wallet por su nombre, entre comillas latinas como en el resto de la hoja: «Mi wallet», «Ledger». */
const comillas = (id) => `«${nombreWallet(S.wallets, id)}»`;
/**
 * (70) Una fila de fichas de wallet (`role="radiogroup"`, cada ficha un `role="radio"` con `aria-checked`, foco que recorre la fila con las
 * flechas): una por wallet activa, con lo que tiene y el punto de su color en «Dónde están tus sats» (el nombre manda: el color no es lo
 * único que la distingue) y, si `nueva`, «+ Nueva wallet». La de `apagada` (la elegida en la otra fila) no se puede elegir y lo dice.
 * Se rehace solo si cambió algo (así el foco se queda en su ficha).
 */
function fichasWallet(caja, { elegida, apagada = null, razon = '', nueva = false, destaca = false, quantfury = null, incluir = null, efectivos, partes }) {
  const activas = walletsActivas();
  const archivada = incluir && !activas.some((w) => w.id === incluir) ? [{ v: String(incluir), id: incluir }] : [];
  const opciones = [{ v: '', id: 0 }, ...activas.map((w) => ({ v: String(w.id), id: w.id })), ...archivada].map((o) => {
    const i = partes.findIndex((p) => p.id === o.id);
    return { ...o, nombre: nombreWallet(S.wallets, o.id), sats: Math.max(0, walletNetoDe(efectivos, o.id)), color: i < 0 ? '' : i === 0 ? 'ub-w' : `ub-c${Math.min(i, 5)}`, off: o.v === apagada };
  });
  // (23) Quantfury primero, con el punto del exchange de «Dónde están tus sats».
  if (quantfury != null) opciones.unshift({ v: 'q', id: -1, nombre: 'Quantfury', sats: quantfury, color: 'ub-e', off: false });
  if (nueva) opciones.push({ v: 'nueva', nombre: '+ Nueva wallet', off: false, destaca });
  const marcada = opciones.find((o) => o.v === elegida && !o.off);
  const ausente = !marcada && elegida !== apagada;
  const clave = JSON.stringify([opciones, marcada?.v ?? null, razon, ausente]);
  if (caja.dataset.clave === clave) return;
  caja.dataset.clave = clave;
  if (ausente) {
    caja.setAttribute('aria-invalid', 'true');
    caja.setAttribute('aria-describedby', 'hc-revision');
  } else {
    caja.removeAttribute('aria-invalid');
    if (caja.id === 'h-destino') caja.setAttribute('aria-describedby', 'h-destino-ay');
    else caja.removeAttribute('aria-describedby');
  }
  const conFoco = caja.contains(document.activeElement) ? document.activeElement.dataset.v : null;
  const foco = marcada ?? opciones.find((o) => !o.off);
  caja.replaceChildren(...opciones.map((o) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', className: o.v === 'nueva' ? `h-ficha h-ficha-nueva${o.destaca ? ' destaca' : ''}` : 'h-ficha' });
    b.dataset.v = o.v;
    if (o.v !== 'nueva') b.insertAdjacentHTML('afterbegin', ico(o.v === 'q' ? 'exchange' : 'billetera'));
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(o === marcada));
    b.tabIndex = o === foco ? 0 : -1;
    const datos = Object.assign(document.createElement('span'), { className: 'h-ficha-datos' });
    b.append(datos);
    if (o.color) {
      const punto = Object.assign(document.createElement('i'), { className: `h-ficha-c ${o.color}` });
      punto.setAttribute('aria-hidden', 'true');
      datos.append(punto);
    }
    datos.append(Object.assign(document.createElement('span'), { className: 'h-ficha-n', textContent: o.nombre })); // el nombre, siempre como texto
    if (o.v !== 'nueva') datos.append(Object.assign(document.createElement('small'), { className: 'h-ficha-s', textContent: satsConUnidad(o.sats) }));
    if (o.off) {
      b.setAttribute('aria-disabled', 'true');
      b.append(Object.assign(document.createElement('span'), { className: 'sr', textContent: ` (${razon})` }));
    }
    return b;
  }));
  if (conFoco != null) caja.querySelector(`[data-v="${conFoco}"]`)?.focus();
}
/** Las fichas de wallet: solo en un traslado. Con el exchange, una fila; entre wallets, «De» y «A». */
function pintarSelectorWallet(tras) {
  const caja = $('h-wallet-caja');
  caja.hidden = !tras;
  if (!tras) return;
  const activas = walletsActivas();
  const entre = H.sentido === 'entre_wallets';
  const sale = H.sentido === 'a_exchange';
  if (H.wallet === null) H.wallet = walletDeSiempre();
  if (sale && H.wallet === 'nueva') H.wallet = ''; // una wallet nueva no tiene sats que sacar
  const activa = v => v === '' || activas.some(w => String(w.id) === v);
  const faltaDe = entre && !activa(H.walletDe);
  const faltaA = H.wallet !== 'nueva' && !activa(H.wallet);
  const efectivos = trasladosEfectivos(S.traslados, S.compras);
  const partes = ubicacionSats(efectivos, R.sats, S.wallets).partes;
  $('h-de-l').hidden = $('h-de').hidden = !entre;
  if (entre) fichasWallet($('h-de'), { elegida: H.walletDe, apagada: H.wallet, razon: 'es la de «A»', efectivos, partes });
  // Con el exchange y sin otras wallets, sacar al exchange solo puede ser de «Mi wallet»: no hace falta escoger.
  $('h-a-l').hidden = $('h-a').hidden = sale && !activas.length && !faltaA;
  $('h-a-l').textContent = entre ? 'A' : 'Wallet';
  fichasWallet($('h-a'), { elegida: H.wallet, apagada: entre ? H.walletDe : null, razon: 'es la de «De»', nueva: !sale, destaca: entre && !activas.length, efectivos, partes });
  const alta = $('h-wallet-nueva-l');
  alta.hidden = H.wallet !== 'nueva';
  if (!alta.hidden && !alta.querySelector('.ar-oso')) alta.insertAdjacentHTML('afterbegin', archivo('wallet'));
  if (faltaDe || (faltaA && sale)) return 'origen';
  if (faltaA) return 'destino';
}
/** (70) Escoger una ficha: con el dedo, el ratón, Espacio o Enter; las flechas pasan a la siguiente que se pueda escoger (y la escogen). */
for (const [id, campo] of [['h-de', 'walletDe'], ['h-a', 'wallet'], ['h-destino', 'lugar']]) {
  const caja = $(id);
  const escoger = (b, alNombre) => {
    if (!b || b.getAttribute('aria-disabled') === 'true') return;
    H[campo] = b.dataset.v;
    limpiarLinea();
    if (campo === 'lugar') recordarLugar();
    limpiarError();
    pintarHoja();
    guardarBorrador();
    if (alNombre && H[campo] === 'nueva') $('h-wallet-nueva').focus();
    else caja.querySelector(`[data-v="${H[campo]}"]`)?.focus();
  };
  caja.addEventListener('click', (e) => escoger(e.target.closest('[role="radio"]'), true));
  caja.addEventListener('keydown', (e) => {
    const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!paso) return;
    e.preventDefault();
    const todas = [...caja.querySelectorAll('[role="radio"]')].filter((b) => b.getAttribute('aria-disabled') !== 'true');
    const i = todas.indexOf(document.activeElement);
    escoger(todas[(i + paso + todas.length) % todas.length], false);
  });
}
$('h-wallet-nueva').addEventListener('input', (e) => { H.walletNueva = e.target.value; pintarHoja(); });
// (70) Tus compras en Quantfury, en la hoja de un traslado a tu wallet: las que aún estarían allí (`comprasEnExchange`, una estimación con los
// retiros en orden). Seleccionarlas pone su suma en los sats; si después los escribes a mano, no se tocan hasta que cambie la selección.
// Es solo ayuda: la selección no se guarda (ni en el borrador ni en la API: el retiro sigue siendo un traslado agregado, sin vínculo).
const QF_PRIMERAS = 10; // a la vista al abrir; «Ver más» enseña hasta el tope
const QF_TOPE = 30; // con mil compras en Quantfury, la hoja no pinta mil filas
const CLAVE_QF = 'libro.hoja.quantfury';
// (892) Importa quién puso la cifra. Se puede escribir a mano exactamente lo que sugería la selección.
const qf = { marcadas: new Set(), automatico: false, ver: QF_PRIMERAS, clave: '', vistas: [] };
function reiniciarQf() {
  Object.assign(qf, { automatico: false, ver: QF_PRIMERAS, clave: '', vistas: [] });
  qf.marcadas.clear();
  let g = null;
  try { g = localStorage.getItem(CLAVE_QF); } catch { /* sin almacenamiento: según el ancho */ }
  $('h-qf').open = g === '1' || (g !== '0' && anchoHoja.matches);
}
/** Una fila: la casilla, la fecha y los sats (o lo que queda de ellos) con sus dólares. Su nombre: «Compra del 12 nov, 32,000 sats, $25.00». */
function filaQf(x, anio) {
  const sp = (clase, texto) => Object.assign(document.createElement('span'), { className: clase, textContent: texto });
  const fecha = fechaCorta(x.fecha) + (x.fecha.slice(0, 4) === anio ? '' : ` ${x.fecha.slice(0, 4)}`);
  const sats = x.enExchange < x.sats ? `${x.enExchange === 1 ? 'queda' : 'quedan'} ${entero(x.enExchange)} de ${satsConUnidad(x.sats)}` : satsConUnidad(x.sats);
  const l = Object.assign(document.createElement('label'), { className: 'h-qf-fila' });
  const inp = Object.assign(document.createElement('input'), { type: 'checkbox' });
  inp.dataset.id = String(x.id);
  // El nombre, entero y con sus comas (las piezas de la fila son celdas de rejilla: leídas sueltas, salen con espacios de más).
  inp.setAttribute('aria-label', `Compra del ${fecha}, ${sats}${x.monto ? `, ${usdMovimiento(x.monto)}` : ''}`);
  const cif = sp('h-qf-cif', '');
  cif.append(sp('h-qf-s', sats));
  if (x.monto) cif.append(sp('h-qf-u', usdMovimiento(x.monto)));
  l.append(inp, sp('h-qf-f', fecha), cif);
  return l;
}
/** Pinta la lista (solo si cambió) y devuelve lo seleccionado ({ n, sats }) o null. Con la lista vacía, la esconde y suelta la selección. */
function pintarQf(lista) {
  const caja = $('h-qf');
  caja.hidden = !lista.length;
  if (!lista.length) {
    qf.marcadas.clear();
    qf.automatico = false;
    return null;
  }
  const vistas = lista.slice(0, Math.min(qf.ver, QF_TOPE));
  const clave = vistas.map((x) => `${x.id}:${x.enExchange}`).join(',');
  if (clave !== qf.clave) {
    const anio = hoyISO().slice(0, 4);
    $('h-qf-lista').replaceChildren(...vistas.map((x) => filaQf(x, anio)));
    qf.clave = clave;
  }
  qf.vistas = vistas;
  const ids = new Set(vistas.map((x) => x.id));
  for (const id of qf.marcadas) if (!ids.has(id)) qf.marcadas.delete(id); // lo que ya no está (se anuló, se retiró) deja de contar
  for (const inp of $('h-qf-lista').querySelectorAll('input')) inp.checked = qf.marcadas.has(Number(inp.dataset.id));
  const n = qf.marcadas.size;
  if (!n) qf.automatico = false;
  const sats = vistas.reduce((a, x) => a + (qf.marcadas.has(x.id) ? x.enExchange : 0), 0);
  $('h-qf-n').textContent = `(${entero(lista.length)})`;
  $('h-qf-todo').textContent = n === vistas.length ? 'Quitar selección' : 'Seleccionar todo';
  $('h-qf-suma').textContent = n ? `${n === 1 ? '1 compra' : `${entero(n)} compras`}: ${satsConUnidad(sats)}` : '';
  const hasta = Math.min(QF_TOPE, lista.length);
  $('h-qf-ver').hidden = vistas.length >= hasta;
  $('h-qf-ver').textContent = `Ver más (${entero(hasta - vistas.length)})`;
  const fuera = lista.slice(QF_TOPE);
  $('h-qf-mas').hidden = vistas.length < hasta || !fuera.length;
  if (fuera.length) {
    $('h-qf-mas').textContent = `Y ${fuera.length === 1 ? 'una compra más antigua' : `${entero(fuera.length)} compras más antiguas`} (${entero(fuera.reduce((a, x) => a + x.enExchange, 0))} sats): no salen en la lista ni en «Seleccionar todo».`;
  }
  return n ? { n, sats } : null;
}
/** (793) Lo que llega de unas compras seleccionadas: su suma menos la comisión de red, que sale de ahí mismo. */
const lleganDe = (suma) => Math.max(0, suma - (leerSats(H.comision, true) || 0));
/** Cambió la selección o su comisión: los sats pasan a ser lo que llega (sin selección, se vacían, salvo que los hayas escrito tú). */
function aplicarQf() {
  const suma = qf.vistas.reduce((a, x) => a + (qf.marcadas.has(x.id) ? x.enExchange : 0), 0);
  if (qf.marcadas.size) {
    // Una frase a medio escribir sigue bloqueando el envío hasta que se corrija.
    if (linea.value && !linea.hasAttribute('aria-invalid')) limpiarLinea();
    H.sats = String(lleganDe(suma) || '');
  } else if (qf.automatico) H.sats = '';
  qf.automatico = qf.marcadas.size > 0;
  $('h-sats').value = satsEnCampo(H.sats);
  H.estimado = false;
  limpiarError();
  pintarHoja();
}
$('h-qf-lista').addEventListener('change', (e) => {
  const inp = e.target.closest('input[data-id]');
  if (!inp) return;
  if (inp.checked) qf.marcadas.add(Number(inp.dataset.id)); else qf.marcadas.delete(Number(inp.dataset.id));
  aplicarQf();
});
$('h-qf-todo').addEventListener('click', () => {
  if (qf.marcadas.size === qf.vistas.length) qf.marcadas.clear();
  else for (const x of qf.vistas) qf.marcadas.add(x.id);
  aplicarQf();
});
$('h-qf-ver').addEventListener('click', () => {
  const antes = qf.vistas.length;
  qf.ver = QF_TOPE;
  pintarHoja();
  $('h-qf-lista').querySelectorAll('input')[antes]?.focus(); // el foco, a la primera que apareció
});
$('h-qf').querySelector('summary').addEventListener('click', () => {
  try { localStorage.setItem(CLAVE_QF, $('h-qf').open ? '0' : '1'); } catch { /* vale para esta vez */ }
});
/** (70, 226) La comisión de red de un traslado o retiro y sus dólares (con el precio de ese día), o `sinPrecio` si no hay con qué. */
function comisionHoja(fecha) {
  const sats = leerSats(H.comision, true);
  if (!sats) return { sats: 0 };
  const p = precioEnHoja(fecha, sats);
  return p ? { sats, monto: estimarMonto(sats, p.precio) } : { sats, sinPrecio: true };
}
/**
 * (70) Un traslado entre wallets: de «De» a «A», sin pasar por el exchange. Salen del origen los sats que llegaron más la comisión de red
 * (si la hubo); el destino recibe los que llegaron; el exchange no cambia y el saldo baja solo en la comisión.
 */
function pintarHojaEntre(d) {
  const de = walletDeElegida();
  const a = walletElegida();
  const nueva = a === null;
  const sinNombre = nueva && !H.walletNueva.trim();
  const misma = !nueva && a === de;
  const nombreDe = comillas(de);
  const nombreA = nueva ? (H.walletNueva.trim() ? `«${H.walletNueva.trim()}»` : 'la wallet nueva') : comillas(a);
  const efectivos = trasladosEfectivos(S.traslados, S.compras);
  const enDe = Math.max(0, walletNetoDe(efectivos, de));
  const enA = nueva ? 0 : Math.max(0, walletNetoDe(efectivos, a));
  const com = comisionHoja($('h-fecha').value);
  const sale = d ? d.sats + com.sats : 0;
  const falla = !!d && sale > enDe;
  pintarQf([]);
  tituloTraslado(misma ? 'entre tus wallets' : `de ${nombreDe} a ${nombreA}`);
  $('hc-uno').dataset.resp = '';
  $('hc-pie').hidden = true;
  $('h-cambia').hidden = true;
  // (70) Con una sola wallet, la ayuda lo explica; sin cifra, dice también de dónde sale la comisión de red (el campo va sin párrafo propio).
  $('hc-uno').textContent = misma ? (walletsActivas().length ? `Elige a qué wallet van (en ${nombreDe} hay ${satsConUnidad(enDe)}).` : 'Solo tienes «Mi wallet». Para mover sats a otra, toca «+ Nueva wallet» y ponle nombre.')
    : !d ? (enDe ? `En ${nombreDe} hay ${satsConUnidad(enDe)}. Escribe los que llegaron a ${nombreA}; si pagaste comisión de red, sale de ${nombreDe} y baja tu saldo.` : `En ${nombreDe} no hay sats para mover.`)
      : falla ? `No tienes tantos sats en ${nombreDe}: tienes ${entero(enDe)}${com.sats ? ` y saldrían ${entero(sale)} con la comisión` : ''}.${com.sats && enDe > com.sats ? ` Si moviste todo, ${enDe - com.sats === 1 ? 'llegó' : 'llegaron'} ${entero(enDe - com.sats)}.` : ''}`
        : com.sinPrecio ? 'Sin precio ahora no se puede anotar la comisión: vuelve a intentarlo cuando cargue el precio.'
          : (com.sats ? `Saldrán ${satsConUnidad(sale)} de ${nombreDe}: ${d.sats===1 ? 'llega' : 'llegan'} ${entero(d.sats)} a ${nombreA} y ${entero(com.sats)} de comisión.`
            : `${d.sats===1 ? 'Pasa' : 'Pasan'} ${satsConUnidad(d.sats)} de ${nombreDe} a ${nombreA}.`)
            + ` Quedarán ${entero(enDe - sale)} en ${nombreDe} y ${entero(enA + d.sats)} en ${nombreA}. ${com.sats ? `Tu saldo baja ${entero(com.sats)} (la comisión); el exchange no cambia.` : 'El saldo y el exchange no cambian.'}`;
  const falta = H.guardando ? '' : misma ? 'Elige a qué wallet van' : !d && sinNombre ? 'Escribe los sats y la wallet' : !d ? 'Escribe los sats para guardar'
    : sinNombre ? 'Escribe el nombre de la wallet' : falla ? 'Revisa los sats para guardar' : com.sinPrecio ? 'Sin precio para la comisión' : '';
  pintarGuardar(!!falta || H.guardando, falta || (H.guardando ? 'Guardando…' : confirmando() ? 'Sí, guardar así' : 'Guardar traslado'), falta);
}
/** Traslado: el saldo total no cambia, solo cambia dónde están los sats. */
function pintarHojaTraslado() {
  const d = datosHoja();
  if (H.sentido === 'entre_wallets') return pintarHojaEntre(d);
  const aWallet = H.sentido === 'a_wallet';
  const id = walletElegida();
  const nuevaAbierta = id === null;
  const nombreW = id === null ? (H.walletNueva.trim() || 'la wallet nueva') : id === 0 ? 'tu wallet' : `«${nombreWallet(S.wallets, id)}»`;
  // Las compras anotadas en la billetera ya están en tu wallet (traslados virtuales): no se pueden retirar otra vez del exchange.
  const efectivos = trasladosEfectivos(S.traslados, S.compras);
  const neto = id === null ? 0 : walletNetoDe(efectivos, id);
  const todas = walletNeto(efectivos);
  const enExchange = ubicacionSats(efectivos, R.sats, S.wallets).exchange;
  const marcadas = pintarQf(aWallet ? comprasEnExchange(S.compras, S.traslados, R.sats, S.wallets) : []);
  const sinNombre = id === null && !H.walletNueva.trim();
  tituloTraslado(aWallet ? `a ${nombreW}` : `de ${nombreW} al exchange`);
  const com = aWallet ? comisionHoja($('h-fecha').value) : { sats: 0 };
  const falla = !!d && (aWallet ? todas + d.sats + com.sats > R.sats : d.sats > neto);
  const enWallet = d ? Math.max(0, neto + (aWallet ? d.sats : -d.sats)) : neto;
  const enTodas = d ? Math.max(0, todas + (aWallet ? d.sats : -d.sats)) : todas;
  const queda = entero(Math.max(0, R.sats - enTodas - com.sats));
  const parte = id === 0 && !S.wallets.length ? '' : ` (${enWallet === 0 ? 'nada' : entero(enWallet)} en ${nombreW})`;
  $('hc-uno').dataset.resp = '';
  $('hc-pie').hidden = true;
  $('h-cambia').hidden = true;
  // (70) Con compras seleccionadas, la ayuda empieza por su suma (y, si escribiste otra cifra, la que escribiste: la comisión de red ya va restada, 793).
  const llegan = marcadas && com.sats ? lleganDe(marcadas.sats) : 0;
  const resta = !marcadas || !com.sats ? ''
    : com.sats > marcadas.sats ? ' La comisión es mayor que esa suma.'
    : com.sats === marcadas.sats ? ' La comisión se lleva toda la suma.'
    : qf.automatico ? ` Menos ${entero(com.sats)} de comisión, ${llegan === 1 ? 'llega' : 'llegan'} ${entero(llegan)}.` : '';
  const escrito = d && !qf.automatico ? ` En los sats escribiste ${entero(d.sats)}.` : '';
  const sel = !marcadas ? '' : `Seleccionaste ${marcadas.n === 1 ? '1 compra' : `${entero(marcadas.n)} compras`}: ${satsConUnidad(marcadas.sats)}.${resta}${escrito} `;
  // (793) Si la comisión no cabe por poco, lo más probable es que se retirara todo: se dice qué cifra cuadra.
  const cabe = Math.max(0, enExchange - com.sats);
  const ex = aWallet ? 'Quantfury' : 'el exchange'; // (70) hacia tu wallet, el exchange es Quantfury (palabras de la casa)
  $('hc-uno').textContent = sel + (!d ? (aWallet ? `En Quantfury hay ${satsConUnidad(enExchange)} para retirar. Un retiro puede juntar varias compras.` : `Escribe los sats que sacaste de ${nombreW} hacia el exchange (hay ${entero(Math.max(0, neto))}).`)
    : falla && com.sats ? `Con la comisión de ${satsConUnidad(com.sats)} superas los ${entero(enExchange)} disponibles en Quantfury.${cabe ? ` Si retiraste todo, ${cabe === 1 ? 'llegó' : 'llegaron'} ${entero(cabe)}.` : ''}`
    : com.sinPrecio ? 'Falta el precio para anotar la comisión. El retiro sigue en tu borrador.'
    : falla ? (aWallet ? `No tienes tantos sats en Quantfury: hay ${entero(enExchange)} para retirar (tu saldo es ${entero(R.sats)} y ya tienes ${entero(todas)} en tus wallets).` : `No tienes tantos sats en ${nombreW}: tienes ${entero(neto)}.`)
      : id === 0 && !S.wallets.length ? `${enWallet===1 ? 'Quedará' : 'Quedarán'} ${satsConUnidad(enWallet)} en tu wallet y ${queda} en ${ex}.`
        : `${enTodas===1 ? 'Quedará' : 'Quedarán'} ${satsConUnidad(enTodas)} en tus wallets${parte} y ${queda} en ${ex}.`);
  // (Campamento 63) Apagado, «Guardar» dice qué falta (y va en contorno, no en naranja); «Guardando…» sigue en naranja.
  const falta = H.guardando ? '' : !d && nuevaAbierta && sinNombre ? 'Escribe los sats y la wallet' : !d ? 'Escribe los sats para guardar'
    : nuevaAbierta && sinNombre ? 'Escribe el nombre de la wallet' : falla ? 'Revisa los sats para guardar' : com.sinPrecio ? 'Sin precio para la comisión' : '';
  pintarGuardar(!!falta || H.guardando, falta || (H.guardando ? 'Guardando…' : confirmando() ? 'Sí, guardar así' : 'Guardar traslado'), falta);
}
// Campamento 143. Cada hoja usa su propio detalle, también cuando se
// superpone la confirmación de anular. Las etiquetas de wallets son texto.
function quitarDetalle(ancla) {
  if (ancla.nextElementSibling?.classList.contains('hc-cierre')) ancla.nextElementSibling.remove();
}
function textoFaltante({fecha, faltan}, fechaVisible = '') {
  const cuando = fecha === fechaVisible ? '' : ' el ' + fechaLarga(fecha);
  return `${faltan===1?'Faltaría':'Faltarían'} ${satsConUnidad(faltan)}${cuando}.`;
}
function avisoSaldo(revision, ancla, fechaAnulacion = '') {
  if (!revision) return '';
  const {aviso} = revision;
  const detalle = document.createElement('details'), titulo = document.createElement('summary');
  detalle.className = 'h-avanzado hc-cierre';
  titulo.textContent = 'Ver el cierre de ese día';
  detalle.append(titulo);
  detalle.addEventListener('toggle',()=>{
    if (!detalle.open || detalle.childElementCount > 1) return;
    const {cuenta,previo,apertura,lineas,cierre} = revision.desglose();
    const encabezado = document.createElement('strong');
    encabezado.textContent = cuenta+' · '+fechaLarga(aviso.fecha);
    const lista = document.createElement('dl');
    const agregar = (concepto,sats,signo=false)=>{
      const k = document.createElement('dt'), valor = document.createElement('dd');
      k.textContent = concepto;
      valor.textContent = (sats<0?'−':signo && sats>0?'+':'')+satsConUnidad(Math.abs(sats));
      lista.append(k,valor);
    };
    agregar('Al abrir',apertura);
    for (const l of lineas) agregar(l.concepto,l.sats,true);
    agregar(fechaAnulacion ? 'Al anular' : 'Con el cambio',cierre);
    agregar(fechaAnulacion ? 'Sin anular' : 'Sin el cambio',previo);
    detalle.append(encabezado,lista);
  });
  ancla.after(detalle);
  if (fechaAnulacion && aviso.negativa) return aviso.nombre + ' · ' + textoFaltante(aviso, fechaAnulacion);
  const {faltan} = aviso;
  const cantidad = satsConUnidad(faltan);
  return fechaLarga(aviso.fecha) + ' · ' + aviso.nombre + (aviso.negativa
    ? ' quedaría con un faltante de ' + cantidad + '.'
    : ' · Los traslados superarían el saldo en ' + cantidad + '.');
}

// Resumen junto a Guardar. Los nombres de las wallets solo se insertan como texto.
function pintarRecibo(d, ruta) {
  const caja = $('h-recibo');
  // Si se editó el borrador antes de comprobarlo, sus importes podrían
  // diferir de los confirmados. Solo se resumen al elegir un nuevo envío.
  const incierto = !$('h-incierto').hidden && !$('h-revisado').checked && !reintento;
  pintarTrayecto(!incierto && ruta?.elegidas ? ruta : null);
  caja.hidden = !d || !!d.precioMal || !!d.sinPrecio || incierto || (d.traslado && !ruta.elegidas);
  if (caja.hidden) { caja.textContent = ''; return; }
  if (d.traslado) {
    const coste = H.sentido !== 'a_exchange' && leerSats(H.comision) ? ` · comisión ${satsConUnidad(Number(H.comision))}` : '';
    caja.textContent = `${ruta.desde} → ${ruta.hasta} · ${satsConUnidad(d.sats)}${coste}`;
  } else {
    const lugar = nombreExtremo(H.lugar);
    caja.textContent = `${H.estimado ? '≈ ' : ''}${satsConUnidad(d.sats)} ${H.tipo === 'venta' ? 'de' : 'en'} ${lugar} · ${d.exacto ? '' : '≈ '}${usdMovimiento(d.monto)}`;
  }
}
// La cotización o los saldos pueden llegar mientras se escribe. Actualizar
// los cálculos sin sustituir los campos del usuario ni tocar un envío.
export function actualizarHoja() {
  // Los datos pueden llegar antes del primer cuadro. Al cerrar, ignorar las
  // respuestas tardías aunque la animación todavía mantenga la hoja visible.
  if (hoja.hidden || cierre || H.guardando || consultaActiva) return;
  pintarHoja();
}

// Mantener el teclado y el borrador desde el primer toque. Hasta recibir los
// saldos y los nombres no podemos sustituir una wallet por la principal.
let reintentando = false;
const faltaDestino = () => !S.cargado || S.errorCarga || !S.lecturaIntegra || !S.walletsLeidas;
$('h-reintentar').addEventListener('click', e => {
  if (cierre || reintentando || !faltaDestino()) return;
  e.currentTarget.focus({preventScroll:true});
  void consultarSaldos();
});
async function consultarSaldos() {
  const aviso = $('hoja-error');
  const motivo = aviso.textContent;
  reintentando = true;
  actualizarHoja();
  try { await cargarCompras(); }
  finally {
    reintentando = false;
    if (faltaDestino()) actualizarHoja();
    // Si la hoja ya explica el faltante con las cifras actuales, sobra
    // el error del envío anterior. Respetar los avisos que llegaron después.
    else if (motivo && aviso.textContent === motivo && $('hc-revision').matches('.hc-faltante:not([hidden])')) aviso.textContent = '';
  }
}
// El recorrido se ve en las fichas y en el recibo. Conservarlo en el
// nombre accesible sin que dos nombres largos desplacen los campos.
function tituloTraslado(recorrido = '') {
  const titulo = $('hoja-t');
  const ruta = recorrido ? ' ' + recorrido : '';
  if (titulo.textContent !== 'Anotar traslado' + ruta) {
    titulo.textContent = 'Anotar traslado';
    if (ruta) titulo.append(Object.assign(document.createElement('span'), { className: 'sr', textContent: ruta }));
  }
  $('h-sats-l').textContent = H.sentido === 'a_exchange' ? 'Sats que salieron' : 'Sats que llegaron';
}
function esperarDestino() {
  const caja = $('hoja-calc');
  if (!caja.dataset.destino) caja.insertAdjacentHTML('afterbegin', archivo('wallet'));
  caja.dataset.destino = H.tipo;
  const boton = $('h-reintentar');
  boton.hidden = !S.cargado;
  boton.setAttribute('aria-busy', String(reintentando));
  boton.setAttribute('aria-disabled', String(reintentando));
  if (H.tipo === 'traslado') tituloTraslado();
  $('hc-pie').hidden = $('h-cambia').hidden = true;
  const texto = S.cargado && !reintentando ? 'No se pudieron consultar los saldos.' : 'Consultando tus saldos…';
  const ayuda = $('hc-uno');
  ayuda.dataset.resp = '';
  if (ayuda.textContent !== texto) ayuda.textContent = texto;
  pintarGuardar(true, 'Guardar', true);
}
function pintarAtajo(boton, titulo, valor) {
  boton.hidden = !valor;
  if (!valor) { boton.replaceChildren(); return; }
  const { usd: monto, sats, etq, extra } = valor;
  const importe = Number.isInteger(monto) ? usd0(monto) : usdMovimiento(monto);
  const resto = (sats ? ` ≈ ${satsConUnidad(sats)}` : '') +
    (etq?.length ? ` · ${etq.join(', ')}` : '') + (extra ? ' · extra' : '');
  if (boton.textContent === titulo + ' ' + importe + resto) return;
  const rotulo = document.createElement('span');
  rotulo.textContent = titulo;
  rotulo.insertAdjacentHTML('afterbegin', ico(boton.id === 'h-habitual' ? 'monedas' : 'rayo'));
  const dolares = document.createElement('strong');
  dolares.textContent = importe;
  boton.replaceChildren(rotulo, ' ', dolares, resto);
}
// Solo sigue a la cotización la cifra propuesta, nunca los sats escritos ni
// los de un envío que todavía se está comprobando.
function ajustarAtajo(cotizacion) {
  if (H.manda !== 'atajo' || H.guardando || !$('h-incierto').hidden || pendientes.size) return;
  const sats = satsEstimados(Number(H.usd), cotizacion);
  if (!sats) { H.manda = 'usd'; H.estimado = false; }
  const texto = sats ? String(sats) : '';
  if (texto === H.sats) return;
  H.sats = texto;
  const campo = $('h-sats');
  campo.value = sats ? entero(sats) : '';
  if (document.activeElement === campo) campo.select();
}
function pintarHoja() {
  if ($('h-fecha').max !== hoyISO()) pintarFecha();
  const fecha = $('h-fecha').value;
  const cotizacion = H.tipo === 'traslado' ? null : cotizacionDeFecha(fecha);
  ajustarAtajo(cotizacion);
  if (H.confirmadoPara && !confirmando()) limpiarError();
  const d = datosHoja();
  const faltaPrecio = H.tipo !== 'traslado' && !H.manda && (d ? d.sinPrecio : !cotizacion);
  const pendiente = faltaDestino();
  $('h-borrar').disabled = pendiente;
  const faltaWallet = camposSegunTipo(faltaPrecio, pendiente);
  if (!pendiente && $('hoja-calc').dataset.destino) {
    const caja = $('hoja-calc');
    delete caja.dataset.destino;
    sugerirEtiquetas();
    caja.querySelector('.ar-wallet')?.remove();
    const boton = $('h-reintentar');
    if (document.activeElement === boton) {
      const destino = H.tipo === 'traslado' ? $('h-a') : $('h-destino');
      const marcada = destino.querySelector('[aria-checked="true"]');
      (marcada?.getClientRects().length ? marcada : $('h-sats')).focus();
    }
    boton.hidden = true;
  }
  $('h-linea-caja').hidden = !!H.editando || !$('h-incierto').hidden;
  const h = H.tipo === 'compra' && !H.editando ? compraDeSiempre() : null;
  const u = H.tipo === 'compra' && !H.editando ? ultimaCompra() : null;
  pintarAtajo($('h-habitual'), 'Compra de siempre:', h);
  const igual = u && h && u.usd === h.usd && !u.etq.length && !u.extra;
  pintarAtajo($('h-repetir'), 'Repetir la última:', igual ? null : u);
  $('h-sats').dataset.estimado = H.estimado ? '1' : '';
  const revision = $('hc-revision');
  quitarDetalle(revision);
  revision.hidden = true;
  const incompleto = pendiente || faltaWallet || (H.tipo === 'traslado' && $('h-linea').hasAttribute('aria-invalid'));
  const trayecto = !incompleto && H.tipo === 'traslado' ? trayectoTraslado() : null;
  pintarRecibo(incompleto ? null : d, trayecto);
  const venta = H.tipo === 'venta';
  if (H.tipo !== 'traslado') {
    pintarDinero(d, faltaPrecio);
    $('hoja-t').textContent = venta ? (H.editando ? 'Editar venta' : 'Anotar venta o gasto') : H.editando ? 'Editar compra' : 'Anotar compra';
    $('h-sats-l').textContent = venta ? 'Sats que salieron' : 'Sats que recibiste';
  }
  if (pendiente) return esperarDestino();
  if (faltaWallet) {
    if (H.tipo === 'traslado') { tituloTraslado(); pintarQf([]); }
    $('hc-uno').textContent = '';
    $('hc-pie').hidden = $('h-cambia').hidden = true;
    revision.classList.add('hc-faltante');
    const origen = faltaWallet === 'origen' && H.sentido === 'entre_wallets';
    const id = H.tipo !== 'traslado' ? H.lugar : origen ? H.walletDe : H.wallet;
    const w = S.wallets.find(x => String(x.id) === id);
    revision.textContent = w ? `La wallet de ${faltaWallet} «${w.nombre}» no está disponible porque está archivada. Elige otra.`
      : 'La wallet de ' + faltaWallet + ' ya no está disponible.';
    revision.hidden = false;
    return pintarGuardar(true, 'Elige otra wallet', true);
  }
  if (H.tipo === 'traslado') return pintarHojaTraslado();
  const previa = H.editando ? S.compras.find((x) => x.id === H.editando) : null;
  // Saldo sin el movimiento que se edita (una venta editada devuelve sus sats, una compra editada los quita).
  const saldo = R.sats - (previa ? (previa.tipo === 'venta' ? -previa.sats : previa.sats) : 0);
  const sinSaldo = venta && d && d.sats > saldo;
  const resto = d && !d.sinPrecio && !d.precioMal ? saldo + (venta ? -d.sats : d.sats) : 0;
  const vivo = cotizacion?.precio;
  const habitual = !venta && vivo ? montoHabitual(R.items) : null;
  // Con «Compra de siempre» a la vista, lo que valen tus dólares de siempre ya lo dice ese botón: aquí queda solo el cambio.
  const referencia = !habitual ? '' : cotizacion.fuente === 'cierre' ? ` Cierre del ${fechaCorta(cotizacion.dia)} · $1 ≈ ${entero(1e8 / vivo)} sats.` : h ? ` Hoy $1 = ${entero(1e8 / vivo)} sats.` : ` Hoy ${usd0(habitual)} son ≈ ${entero((habitual / vivo) * 1e8)} sats ($1 = ${entero(1e8 / vivo)} sats).`;
  // Una respuesta (campamento 18): los dólares y cómo queda el saldo, en un renglón que se lee de un vistazo. Lo demás va debajo, plegado.
  const resp = Boolean(d && !d.sinPrecio && !d.precioMal && !sinSaldo);
  const nueva = resp && !venta && !H.editando;
  const cierreDia = resp && !nueva && fecha && !esComisionDeTraslado(H.editando)
    ? revisionDeUbicacion(S.compras, S.traslados, H.editando, {
      id: H.editando || Number.MAX_SAFE_INTEGER, fecha, sats: d.sats, tipo: H.tipo,
      destino: H.lugar === 'q' ? 'exchange' : 'billetera', wallet_id: Number(H.lugar) || null,
    }, S.wallets) : null;
  const aviso = avisoSaldo(cierreDia, revision);
  // Las wallets se comprueban hasta el último cierre afectado. El desfase
  // histórico de un retiro del exchange conserva su aviso al editar compras.
  const faltaGlobal = resp && !nueva && fecha && !cierreDia?.aviso.negativa
    ? primerFaltante(S.compras, H.editando, {tipo:H.tipo, fecha, sats:d.sats}) : null;
  const faltaOrigen = cierreDia?.aviso.negativa || !!faltaGlobal;
  if (revision.textContent !== aviso) revision.textContent = aviso;
  revision.hidden = !aviso;
  revision.classList.toggle('hc-faltante', !!faltaOrigen);
  if (faltaOrigen || sinSaldo) $('h-recibo').hidden = true;
  const uno = $('hc-uno');
  uno.dataset.resp = resp ? '1' : '';
  $('h-usd').placeholder = faltaPrecio ? 'Importe en dólares' : 'Opcional';
  uno.textContent = !d ? H.manda ? 'Escribe los sats del comprobante.' : faltaPrecio
      ? 'Sin cotización. Usa los sats y dólares del comprobante.' : `Dólares al precio del día.${referencia}`
    : d.sinPrecio ? 'Sin precio disponible. Escribe los dólares o abre «Más detalles» para indicar el precio.'
      : d.precioMal ? PRECIO_MAL[d.precioMal]
      : sinSaldo ? `No tienes tantos sats: tu saldo es ${entero(saldo)}.`
      : faltaGlobal ? textoFaltante(faltaGlobal) + ' Revisa la fecha o la cantidad.'
      : faltaOrigen ? 'Revisa la cantidad o la wallet de origen.'
        : `${d.exacto ? '' : '≈ '}${usdMovimiento(d.monto)}${venta ? ' por la venta' : ''} · quedas en ${satsConUnidad(resto)}`;
  if (H.estimado) {
    const est = document.createElement('span');
    est.className = 'hc-est';
    est.textContent = 'Estimación' + (d?.fuente === 'vivo' ? ' con el precio de hoy' : '') + '. Comprueba los sats recibidos. ';
    uno.prepend(est);
  }
  // El precio con que se hizo la cuenta, y de dónde sale (estimado con el de ahora o con un cierre, o lo que escribiste): a la vista si no
  // es el de ahora (un cierre, o el de hoy porque falta el de ese día) y en ventas y ediciones; en una compra nueva de hoy va con lo plegado.
  const precioTxt = resp ? `1 BTC a ${usd0(d.precio)}` : '';
  const deDonde = !resp ? '' : d.fuente === 'cierre' ? ` (cierre del ${fechaCorta(d.dia)})` : d.fuente === 'hoy' ? ' (sin precio de ese día: uso el de hoy)'
    : d.fuente === 'intento' ? ' (precio del intento anterior)' : d.fuente === 'vivo' ? ' (precio de ahora)' : d.origen === 'precio' ? ' (el que escribiste)' : d.origen === 'usd' ? ' (según tus dólares)'
      : ` (el de esta ${venta ? 'venta' : 'compra'})`;
  const precioFuera = resp && (!nueva || d.fuente === 'cierre' || d.fuente === 'hoy' || d.fuente === 'intento');
  $('hc-pie').hidden = !precioFuera;
  $('hc-pie').textContent = precioFuera ? precioTxt + deDonde : '';
  const lineas = [];
  const linea = (clase, texto) => { const s = document.createElement('span'); s.className = clase; s.textContent = texto; lineas.push(s); return s; };
  // «Tú» fantasma (16B, idea 2): la regla de tu etapa con dónde quedarías si guardas esto (solo al anotar una compra).
  const ruta = $('h-ruta');
  ruta.hidden = !nueva;
  if (nueva) {
    const parada = rutaCercana().paradas[0];
    const a = parada?.desde ?? etapaAnterior(saldo), b = parada?.m ?? etapaSiguiente(saldo), tras = saldo + d.sats, q = b > a ? (tras - a) / (b - a) : 0;
    ruta.style.setProperty('--p', String(Math.max(0, Math.min(1, b > a ? (saldo - a) / (b - a) : 0)).toFixed(3)));
    ruta.style.setProperty('--q', String(Math.max(0, Math.min(1, q)).toFixed(3)));
    const meta = parada ? textoMeta(b) : nombreMeta(b);
    linea('ruta-txt', tras >= b ? `Llegarías a ${meta}.` : `${parada ? 'Parada' : 'Etapa'} de ${meta} · quedarías al ${avanceEnTexto(tras, b, a)}.`);
  }
  // El «ajuste» del DCA: cómo mueve esta compra tu costo promedio (solo al crear una compra con precio).
  const c = nueva ? costoTrasCompra(R, d.monto, d.sats, $('h-fecha').value) : null;
  if (c) {
    linea('costo', Math.abs(c.cambio) < 0.05 ? `Tu costo promedio casi no cambia (${usd0(c.antes)}).`
      : `Tu costo promedio ${c.despues < c.antes ? 'baja' : 'sube'} de ${usd0(c.antes)} a ${usd0(c.despues)} (${pct(c.cambio)}).`).dataset.tono = c.despues < c.antes ? 'sube' : '';
  }
  if (nueva && !precioFuera) linea('hc-precio', `${d.origen === 'precio' ? 'Precio que escribiste' : d.origen === 'atajo' ? 'Precio de referencia' : d.exacto ? 'Precio que pagaste' : 'Precio de ahora'}: ${precioTxt}.`);
  $('hc-lineas').replaceChildren(...lineas);
  $('h-cambia').hidden = !nueva;
  const falta = H.guardando ? '' : !d ? 'Escribe los sats para guardar' : d.precioMal === 'dolares' ? 'Revisa los dólares para guardar' : d.precioMal ? 'Revisa el precio para guardar'
    : d.sinPrecio ? 'Escribe los dólares o el precio' : sinSaldo || faltaOrigen ? 'Revisa los sats para guardar' : '';
  pintarGuardar(!d || d.sinPrecio || d.precioMal || sinSaldo || faltaOrigen || H.guardando,
    falta || (H.guardando ? 'Guardando…' : confirmando() ? 'Sí, guardar así' : H.editando ? 'Guardar cambios' : venta ? 'Guardar venta' : 'Guardar'), falta);
}
function txidValido() {
  return !H.txid || (H.txid.length <= 400 && /^[0-9a-f]{64}$/.test(extraerTxid(H.txid)));
}
// Cada error se asocia a su campo. El aviso del servidor y la confirmación
// de un envío pendiente tienen su propio canal, incluso al repintar precios.
function validarEntradas() {
  let falta = linea.hasAttribute('aria-invalid') ? 'la frase' : '';
  function campo(id, nombre, mensaje) {
    const entrada = $(id), aviso = $(id + '-error');
    if (mensaje) {
      falta ||= nombre;
      entrada.setAttribute('aria-invalid','true');
    } else entrada.removeAttribute('aria-invalid');
    if (aviso.textContent !== (mensaje || '')) aviso.textContent = mensaje || '';
    aviso.hidden = !mensaje;
  }
  const sats = leerSats(H.sats);
  $('h-sats').toggleAttribute('data-uno', sats === 1);
  campo('h-sats','los sats', H.sats && !sats && 'Escribe un entero positivo de hasta 13 cifras.');
  campo('h-usd','los dólares', H.manda === 'usd' && !leerMonto(H.usd) && PRECIO_MAL.dolares);
  campo('h-precio','el precio', H.manda === 'precio' && !(leerPrecio(H.precio) > 0) && PRECIO_MAL.texto);
  const f = $('h-fecha').value;
  campo('h-fecha','la fecha', !f || f > hoyISO() ? 'Elige una fecha de hoy o anterior.'
    : f < '2009-01-03' && 'La primera fecha posible es el 3 de enero de 2009.');
  const txidMal = !txidValido();
  campo('h-txid','el TXID', txidMal && 'Usa 64 caracteres hexadecimales (0–9 y a–f) o deja el TXID vacío.');
  if ($('h-txid-ay').hidden !== txidMal) {
    $('h-txid-ay').hidden = txidMal;
    $('h-txid').setAttribute('aria-describedby', txidMal ? 'h-txid-error' : 'h-txid-error h-txid-ay');
  }
  const mal = H.tipo === 'traslado' && H.comision && !Number.isFinite(leerSats(H.comision, true))
    && 'Usa un número entero de sats o deja la comisión vacía.';
  campo('h-comision','la comisión', H.sentido === 'a_wallet' && mal);
  campo('h-com-e-in','la comisión', H.sentido === 'entre_wallets' && mal);
  return falta;
}
/** «Guardar»: encendido, el naranja de la acción; apagado porque falta algo, un contorno que dice qué (`data-falta`). */
function pintarGuardar(apagado, texto, falta) {
  const g = $('guardar');
  const invalido = validarEntradas();
  if (invalido && !H.guardando) {
    apagado = true;
    falta = texto = `Revisa ${invalido} para guardar`;
  }
  const revisar = !$('h-incierto').hidden && !H.guardando && !$('h-revisado').checked;
  const estado = revisar ? $('h-incierto').dataset.estado : '';
  const bloqueo = estado === 'confirmado' ? 'Original guardado' : estado === 'parcial' ? 'Revisa Movimientos' : '';
  g.disabled = apagado || !!consultaActiva || !!bloqueo;
  g.textContent = consultaActiva ? 'Comprobando…' : bloqueo ? bloqueo :
    !apagado && revisar && !reintento ? 'Revisar antes de guardar' :
    !apagado && reintento && !$('hoja-error').classList.contains('hoja-aviso') ? 'Reintentar el envío' : texto;
  g.dataset.falta = falta || bloqueo || consultaActiva ? '1' : '';
}
// «Qué cambia con esta compra»: se abre con un toque y el dispositivo recuerda cómo lo dejaste; si nunca lo tocaste, va cerrado en el
// teléfono (lo que importa es el renglón de arriba y que «Guardar» quede a la vista) y abierto donde sobra sitio.
const CLAVE_CAMBIA = 'libro.hoja.cambia';
const anchoHoja = matchMedia('(min-width: 700px)');
function abrirCambia() {
  let g = null;
  try { g = localStorage.getItem(CLAVE_CAMBIA); } catch { /* sin almacenamiento: según el ancho */ }
  $('h-cambia').open = g === '1' || (g !== '0' && anchoHoja.matches);
}
$('h-cambia').querySelector('summary').addEventListener('click', () => {
  // El clic llega antes de que <details> cambie: se guarda lo contrario de como está.
  try { localStorage.setItem(CLAVE_CAMBIA, $('h-cambia').open ? '0' : '1'); } catch { /* vale para esta vez */ }
});
$('h-tipo').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (H.editando || H.guardando || b.dataset.tipo === H.tipo) return;
  guardarBorrador();
  prepararFicha(null, b.dataset.tipo, true);
  b.focus({ preventScroll: true });
});
$('h-nota').addEventListener('input', (e) => { notaAntesDeLinea = null; H.nota = e.target.value; });
$('h-etq').addEventListener('input', (e) => { H.etq = e.target.value; });
// Marcar o desmarcar «extra» reinicia el aviso: lo que se confirmó ya no es lo mismo.
$('h-extra').addEventListener('change', (e) => { H.extra = e.target.checked; limpiarError(); pintarHoja(); });
$('h-sentido').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  H.sentido = b.dataset.sentido;
  // (70) Entre wallets se propone de «Mi wallet» a la primera de las otras (como «Mi wallet → Ledger»); se cambia con un toque.
  const otra = walletsActivas()[0];
  if (H.sentido === 'entre_wallets' && H.wallet === H.walletDe && otra) H.wallet = H.walletDe === String(otra.id) ? '' : String(otra.id);
  limpiarError();
  pintarHoja();
});
// Solo se quitan las comas de miles que ya estaban en una cifra bien
// formada al insertar dígitos o borrar. El pegado se analiza entero.
function satsEnCampo(texto) {
  const n = leerSats(texto, true);
  return Number.isFinite(n) ? entero(n) : texto;
}
function alEscribirSats(inp, cambio) {
  let agrupado = false;
  inp.addEventListener('beforeinput', e => {
    agrupado = inp.value.includes(',') && inp.value === satsEnCampo(inp.value) &&
      Number.isFinite(leerSats(inp.value, true)) &&
      (e.inputType?.startsWith('delete') || (e.inputType === 'insertText' && /^\d+$/.test(e.data)));
  });
  inp.addEventListener('input', e => {
    const original = inp.value;
    const texto = agrupado && !e.isComposing ? original.replaceAll(',', '') : original;
    agrupado = false;
    const n = leerSats(texto, true);
    if (!Number.isFinite(n) || e.isComposing) {
      cambio(original);
      return;
    }
    const antes = original.slice(0, inp.selectionStart ?? original.length).replace(/\D/g, '').length;
    inp.value = entero(n);
    let i = 0;
    for (let c = 0; i < inp.value.length && c < antes; i++) if (/\d/.test(inp.value[i])) c++;
    inp.setSelectionRange(i, i);
    cambio(String(n));
  });
}
for (const [campo, otro] of [['h-comision','h-com-e-in'], ['h-com-e-in','h-comision']]) {
  alEscribirSats($(campo), valor => {
    H.comision = valor;
    $(otro).value = $(campo).value;
    if (qf.automatico) { aplicarQf(); return; }
    limpiarError();
    pintarHoja();
  });
}
alEscribirSats($('h-sats'), valor => {
  qf.automatico = false;
  H.sats = valor;
  if (H.manda === 'atajo') H.manda = 'usd';
  H.estimado = false;
  // Si corriges los sats de una compra sin tocar los dólares ni el precio, se recalculan con el precio del día (no se sabe si los de
  // antes eran exactos o estimados: se ve el «≈» y se puede escribir el precio).
  if (H.manda === 'guardado') { H.manda = ''; H.usd = ''; H.precio = ''; }
  limpiarError();
  pintarHoja();
});
// Los dólares y el precio: el último que escribes manda y el otro se calcula. Vaciar cualquiera de los dos vacía los dos y vuelve a la
// estimación con el precio de ese día (como si no hubieras escrito nada).
function escribioDinero(cual, v) {
  H[cual] = v;
  H.manda = v.trim() ? cual : '';
  if (!H.manda) { H.usd = ''; H.precio = ''; }
  limpiarError();
  pintarHoja();
}
$('h-usd').addEventListener('input', (e) => escribioDinero('usd', e.target.value));
// El precio se deja tal cual lo escribes mientras escribes (una coma a medias, «62,5», no se convierte en decimal); se lee al vuelo
// (`leerPrecio`) y al salir del campo se ordena con sus comas de miles.
$('h-precio').addEventListener('input', (e) => escribioDinero('precio', e.target.value));
$('h-precio').addEventListener('change', (e) => {
  const p = leerPrecio(e.target.value);
  if (H.manda === 'precio' && p > 0) { e.target.value = H.precio = precioCampo(p); guardarBorrador(); }
});
// Un número calculado no se edita a medias: lo primero que escribes (o pegas) encima lo reemplaza; borrar sí va cifra por cifra. Se hace a
// mano (cancelar y poner lo escrito): vaciar el campo y dejar que el navegador inserte funciona en Chromium, pero WebKit pierde esa tecla.
for (const id of ['h-usd', 'h-precio']) {
  const inp = $(id);
  inp.addEventListener('beforeinput', (e) => {
    if (!inp.dataset.derivado || !e.inputType.startsWith('insert') || !e.cancelable) return;
    const t = e.data ?? e.dataTransfer?.getData('text/plain') ?? '';
    if (!t) return; // sin texto (algún teclado lo manda así), que el navegador haga lo suyo: no se borra lo calculado
    e.preventDefault();
    inp.value = t;
    inp.setSelectionRange(t.length, t.length);
    inp.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
$('h-txid').addEventListener('input', (e) => {
  H.txid = e.target.value.trim();
  limpiarError();
  pintarHoja();
});
// Al salir solo se normaliza un TXID válido. Si hay un error queda tal como lo escribiste.
$('h-txid').addEventListener('change', (e) => {
  if (txidValido()) e.target.value = H.txid = extraerTxid(e.target.value);
});
$('h-fecha').addEventListener('input', () => { limpiarError(); pintarFecha(); pintarHoja(); });
// Fecha con «Hoy · Ayer · Otro día» (campamento 18): casi siempre se anota el mismo día o al siguiente, así que el calendario del
// teléfono (que además puede salir en formato de fuera, 11/15/2026) solo aparece si lo pides. El valor sigue viviendo en `#h-fecha`.
function pintarFecha() {
  const f = $('h-fecha').value, hoy = hoyISO();
  $('h-fecha').max = hoy;
  const modo = H.otroDia ? 'otro' : diaDe(f, hoy);
  document.querySelectorAll('#h-dia button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.dia === modo)));
  $('h-fecha-otro').hidden = modo !== 'otro';
  const txt = f ? fechaEscrita(f, hoy) : 'elige un día';
  if ($('h-fecha-txt').textContent !== txt) $('h-fecha-txt').textContent = txt;
}
// La operación pertenece al día elegido al escribir. Si pasa la medianoche
// salvadoreña conserva su fecha y cambian el botón, el máximo y la cotización.
function alCambiarDia() {
  if (hoja.hidden || H.guardando || $('h-fecha').max === hoyISO()) return false;
  H.confirmadoPara = '';
  pintarHoja();
  return true;
}
window.addEventListener('libro:dia', alCambiarDia);
document.addEventListener('visibilitychange', () => { if (!document.hidden) alCambiarDia(); });
window.addEventListener('pageshow', alCambiarDia);
/** Pone la fecha de la hoja y deja el selector en «Hoy», «Ayer» u «Otro día» según corresponda. */
function fijarFecha(f) {
  H.otroDia = diaDe(f, hoyISO()) === 'otro';
  $('h-fecha').value = f;
  pintarFecha();
}
$('h-dia').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-dia]');
  if (!b) return;
  const hoy = hoyISO();
  if (b.dataset.dia === 'otro') {
    H.otroDia = true;
    pintarFecha();
    const inp = $('h-fecha');
    inp.focus({ preventScroll: true });
    // En pantallas táctiles el calendario se abre en el mismo toque (un toque menos); con ratón basta el campo, que ya tiene el foco.
    if (matchMedia('(pointer: coarse)').matches) { try { inp.showPicker?.(); } catch { /* el navegador no lo permite: queda el campo */ } }
  } else fijarFecha(b.dataset.dia === 'hoy' ? hoy : sumarDias(hoy, -1));
  limpiarError();
  pintarHoja();
});
// La confirmación de Anular es otra ventana. Mientras esté encima recibe sus propias teclas.
document.addEventListener('keydown', (e) => {
  if (hoja.hidden || cierre || e.defaultPrevented || e.isComposing || document.querySelector('dialog[open]')) return;
  if (e.key === 'Escape') { e.preventDefault(); cerrarHoja(); }
  if (e.key !== 'Tab' || e.altKey || e.ctrlKey || e.metaKey) return;
  // Guardar y las secciones desplegables cambian los extremos de la vuelta.
  const focos = [...panel.querySelectorAll('button,input,summary,a[href],[tabindex]')].filter(t =>
    t.tabIndex >= 0 && !t.matches(':disabled') && !t.closest('[inert], details:not([open]) > :not(summary)') &&
    t.getClientRects().length && getComputedStyle(t).visibility === 'visible');
  const primero = focos[0], ultimo = focos.at(-1);
  if (!panel.contains(document.activeElement) || document.activeElement === (e.shiftKey ? primero : ultimo)) {
    e.preventDefault();
    (e.shiftKey ? ultimo : primero)?.focus();
  }
});
hoja.addEventListener('keydown', (e) => {
  if (!e.isComposing && e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'date' && e.target.type !== 'checkbox') { e.preventDefault(); $('guardar').click(); }
});
$('anotar').addEventListener('click', () => abrirHoja());
$('h-borrador-no').addEventListener('click', () => { borrarBorrador(); prepararFicha(null, H.tipo); $('h-sats').focus(); });
document.querySelectorAll('[data-cerrar]').forEach((b) => b.addEventListener('click', cerrarHoja));

// Cerrar arrastrando: el dedo toma el asa o la cabecera y baja la hoja; si pasa de cierto tramo (o va rápido) se cierra,
// y si no, rebota a su sitio con un resorte. Solo cuando la hoja sube desde abajo (móvil y tablet pequeña).
const ARRASTRE_CIERRA = 110; // px
const ARRASTRE_VELOCIDAD = 0.7; // px/ms
{
  let arrastre = null;
  const zona = (t) => t.closest('.hoja-asa, .hoja-cab') && !t.closest('button, a, input');
  panel.addEventListener('pointerdown', (e) => {
    if (!desdeAbajo.matches || !zona(e.target) || (e.pointerType === 'mouse' && e.button !== 0)) return;
    arrastre = { id: e.pointerId, y0: e.clientY, dy: 0, t0: e.timeStamp, y1: e.clientY, t1: e.timeStamp };
    panel.setPointerCapture(e.pointerId);
    panel.style.transition = fondo.style.transition = 'none';
  });
  panel.addEventListener('pointermove', (e) => {
    if (!arrastre || e.pointerId !== arrastre.id) return;
    arrastre.dy = Math.max(0, e.clientY - arrastre.y0);
    arrastre.y1 = e.clientY; arrastre.t1 = e.timeStamp;
    panel.style.transform = `translateY(${arrastre.dy}px)`;
    fondo.style.opacity = String(1 - arrastre.dy / panel.offsetHeight);
  });
  const soltar = (e) => {
    if (!arrastre || e.pointerId !== arrastre.id) return;
    const { dy, t0 } = arrastre;
    const v = dy / Math.max(1, e.timeStamp - t0);
    arrastre = null;
    if (e.type === 'pointercancel' || (dy < ARRASTRE_CIERRA && v < ARRASTRE_VELOCIDAD)) {
      for (const k of ['transform', 'transition', 'opacity']) { panel.style.removeProperty(k); fondo.style.removeProperty(k); }
      if (dy > 2 && !reducido()) panel.animate([{ transform: `translateY(${dy}px)` }, { transform: 'translateY(0)' }], { duration: 380, easing: ASOMA });
      return;
    }
    // Sigue bajando desde donde la dejó el dedo, y sin volver a arrancar de cero: por eso frena en vez de acelerar.
    panel.style.transition = `transform ${MEDIO}ms ${LLEGA}`;
    fondo.style.transition = `opacity ${MEDIO}ms ease-out`;
    panel.style.transform = 'translateY(100%)';
    fondo.style.opacity = '0';
    cerrarHoja();
  };
  panel.addEventListener('pointerup', soltar);
  panel.addEventListener('pointercancel', soltar);
}

// Conservar el borrador de la petición hasta recibir respuesta. Cerrar sigue disponible.
function guardando(si) {
  H.guardando = si;
  $('guardar').setAttribute('aria-busy', String(si));
  for (const el of hoja.querySelectorAll('.hoja-panel > :not(.hoja-cab,.hoja-bot,.hoja-asa,#hoja-error), #h-borrar')) el.inert = si;
}
function errorAlGuardar(err) {
  guardando(false);
  $('hoja-error').classList.remove('hoja-aviso');
  $('hoja-error').textContent = err.message;
  if (err.datos?.revisar_saldos) {
    // Otro aparato pudo gastar mientras la hoja estaba abierta. Conservar
    // los campos y bloquear Guardar hasta volver a leer todos los saldos.
    H.confirmadoPara = '';
    S.lecturaIntegra = S.walletsLeidas = false;
    void consultarSaldos();
    verAviso();
    return;
  }
  if (H.editando && (err.status === 409 || err.status === 404)) {
    // Mantener el texto escrito para comparar. La versión queda congelada
    // hasta cerrar y abrir la ficha nueva, incluso si llega una lectura.
    void actualizarSuave({ regreso: true });
  }
  if (err.intento && hoja.classList.contains('abierta')) {
    reintento = err.intento;
    $('h-borrador').hidden = $('h-incierto').hidden = false;
    $('h-recuperado').hidden = true;
    mostrarRecibo('pendiente');
    pintarHoja();
    hoja.querySelector('.hoja-panel').scrollTop = 0;
    $('h-consultar').focus({ preventScroll: true });
    return;
  }
  pintarHoja();
  verAviso();
}
function verAviso() {
  if (!hoja.classList.contains('abierta')) return;
  const aviso = $('hoja-error');
  if (!hoja.contains(document.activeElement)) {
    aviso.tabIndex = -1;
    aviso.focus({ preventScroll: true });
  }
  aviso.scrollIntoView({block:'nearest',behavior:'instant'});
}

/** Guarda un traslado. Si pagaste comisión de red, se anota también como un gasto (baja tu saldo). */
async function guardarTraslado(d, fecha) {
  guardando(true);
  pintarHoja();
  const antes = R;
  try {
    const entre = H.sentido === 'entre_wallets';
    const comE = H.sentido === 'a_exchange' ? { sats: 0 } : comisionHoja(fecha);
    if (comE.sinPrecio) throw new Error('Falta el precio para anotar la comisión.');
    if (H.wallet === 'nueva') {
      // La wallet nueva se crea antes del traslado; si el traslado falla, queda creada y el reintento ya no la crea otra vez.
      const w = await api('/api/wallets', { metodo: 'POST', cuerpo: { nombre: H.walletNueva.trim() } });
      S.wallets = [...S.wallets, w];
      H.wallet = String(w.id);
      H.walletNueva = '';
    }
    // Se vuelve a leer el par después del alta porque la nueva wallet ya tiene su id.
    const { sentido, cuentas } = trayectoTraslado();
    // El gasto de retiro se escribe junto al traslado, pero después
    // sigue siendo editable y anulable por separado. El servidor anterior
    // rechaza la comisión en a_wallet y no puede guardar solo una parte.
    const cuerpo = { fecha, sats: d.sats, sentido, txid: extraerTxid(H.txid), nota: H.nota.trim(), ...cuentas,
      ...(comE.sats ? { comision: comE.sats, comision_monto: comE.monto } : {}),
      ...(comE.sats && !entre ? { gasto_retiro: true } : {}) };
    const { gasto = null, ...t } = await anotarUnaVez('/api/traslados', cuerpo);
    S.traslados = [...S.traslados.filter(x => x.id !== t.id), t];
    if (gasto) S.compras = [...S.compras.filter(x => x.id !== gasto.id), normalizar(gasto)];
    borrarBorrador();
    resaltar(`t${t.id}`);
    const nota = !entre && gasto ? ` Comisión de ${satsConUnidad(gasto.sats)} anotada como gasto.` : '';
    guardando(false);
    cerrarHoja();
    pintar({ montana: true, desde: antes.sats });
    const adonde = !t.wallet_id && !S.wallets.length ? 'tu wallet' : `«${nombreWallet(S.wallets, t.wallet_id)}»`;
    const textoT = entre
      ? `Traslado anotado: ${satsConUnidad(d.sats)} de ${comillas(t.wallet_id ?? 0)} a ${comillas(t.wallet_destino_id ?? 0)}${t.comision ? `, y ${entero(t.comision)} de comisión anotados como gasto` : ''}.`
      : `Traslado anotado: ${satsConUnidad(d.sats)} ${H.sentido === 'a_wallet' ? `a ${adonde}` : `de ${adonde} al exchange`}.${nota}`;
    if (nota) avisar(textoT, null, true, { sello: true }); // con comisión anotada aparte, deshacer solo el traslado dejaría el gasto: no se ofrece
    else conDeshacer(textoT, async () => {
      // Entre wallets, anular el traslado anula también su comisión (lo hace el servidor): se quitan los dos.
      await api(`/api/traslados/${t.id}`, { metodo: 'DELETE' });
      S.traslados = S.traslados.filter((x) => x.id !== t.id);
      if (t.comision_id) S.compras = S.compras.filter((x) => x.id !== t.comision_id);
      repintarTrasDeshacer('Deshecho: el traslado quedó anulado. Queda en el historial.');
    }, 0, true);
  } catch (err) {
    errorAlGuardar(err);
  }
}

$('guardar').addEventListener('click', async () => {
  if (alCambiarDia()) {
    $('hoja-error').textContent = 'Cambió el día. Revisa la fecha y el precio antes de guardar.';
    return;
  }
  if ($('guardar').disabled || validarEntradas()) return;
  const d = datosHoja();
  const fecha = $('h-fecha').value;
  if (cierre || faltaDestino() || !d || d.sinPrecio || d.precioMal || H.guardando || consultaActiva) return;
  if (!$('h-incierto').hidden && !reintento && !$('h-revisado').checked) {
    $('h-revisado').focus({preventScroll:true});
    $('h-borrador').scrollIntoView({block:'center',behavior:'instant'});
    return;
  }
  if (H.tipo === 'traslado') {
    // El TXID de una compra o venta no es el de un traslado: se avisa y se pide un segundo toque (no bloquea).
    const cruce = txidCruzado(extraerTxid(H.txid), { compras: S.compras, traslados: S.traslados, tipo: 'traslado' });
    if (cruce && !confirmando()) {
      const e = $('hoja-error');
      e.textContent = textoAvisos([{ tipo: 'txid', ...cruce }]);
      e.classList.add('hoja-aviso');
      H.confirmadoPara = claveHoja();
      pintarHoja();
      verAviso();
      return;
    }
    return guardarTraslado(d, fecha);
  }
  // Una estimación no se guarda como si fuera lo real: se pide un segundo toque (o corregir los sats).
  if (H.estimado && !confirmando()) {
    const e = $('hoja-error');
    e.textContent = 'Estos sats son una estimación. Escribe los que recibiste o toca «Sí, guardar así» si coinciden.';
    e.classList.add('hoja-aviso');
    H.confirmadoPara = claveHoja();
    pintarHoja();
    verAviso();
    return;
  }
  // Antes de guardar: si algo se ve raro (cifra 10 veces fuera de lo normal, compra repetida ese día), se avisa
  // una vez y se pide confirmar con un segundo toque. No bloquea: tú decides.
  if (!confirmando()) {
    const avisos = avisosAlAnotar(S.compras, { tipo: H.tipo, sats: d.sats, monto: d.monto, fecha, editando: H.editando, extra: H.tipo === 'compra' && H.extra });
    const cruce = txidCruzado(extraerTxid(H.txid), { compras: S.compras, traslados: S.traslados, tipo: H.tipo });
    if (cruce) avisos.unshift({ tipo: 'txid', ...cruce });
    // El exchange puede tener traslados sin conciliar. Mantiene la regla
    // histórica de la API, pero se requiere reconocer el desfase en la hoja.
    const desfase = H.tipo === 'venta' && H.lugar === 'q' && !$('hc-revision').hidden;
    if (avisos.length || desfase) {
      const e = $('hoja-error');
      const aviso = desfase ? 'La venta supera lo disponible en el exchange. Revisa el cierre del día.' : '';
      e.textContent = [aviso, avisos.length ? textoAvisos(avisos) : 'Si el origen es correcto, confirma la venta.'].filter(Boolean).join(' ');
      e.classList.add('hoja-aviso');
      H.confirmadoPara = claveHoja();
      pintarHoja();
      verAviso();
      return;
    }
  }
  guardando(true); pintarHoja();
  const antes = R;
  const paradasAntes = rutaCercana().paradas;
  try {
    const previa = H.editando ? H.original : null;
    const cuerpo = { ...(previa ? { revision: previa.revision } : {}), fecha, monto: d.monto, sats: d.sats, txid: extraerTxid(H.txid), tipo: H.tipo, nota: H.nota.trim(), extra: H.tipo === 'compra' && H.extra, etiquetas: partirEtiquetas(H.etq),
      ...(esComisionDeTraslado(H.editando) ? {} : { destino: H.lugar === 'q' ? 'exchange' : 'billetera', wallet_id: H.lugar === 'q' || H.lugar === '' ? null : Number(H.lugar) }) };
    // (59) `fiesta`: la etapa que esta compra cruzó por primera vez (lo decide el servidor, que guarda la marca); no se queda en la compra.
    const { fiesta = null, ...resp } = H.editando ? await api(`/api/compras/${H.editando}`, { metodo: 'PUT', cuerpo }) : await anotarUnaVez('/api/compras', cuerpo);
    const g = normalizar(resp);
    const comprasAntes = S.compras;
    S.compras = H.editando || S.compras.some(x => x.id === g.id) ? S.compras.map((x) => (x.id === g.id ? g : x)) : [...S.compras, g];
    const editando = H.editando;
    borrarBorrador();
    resaltar(`c${g.id}`, { desplazar: !!editando });
    // Hitos de constancia (10 compras, 6 meses…): solo por una compra nueva, nunca al editar ni en ventas.
    const constancia = !editando && g.tipo === 'compra' ? constanciaCruzada(comprasAntes, S.compras) : [];
    guardando(false);
    cerrarHoja();
    const festejo = !editando && g.tipo === 'compra' ? { antes: antes.sats, delta: g.sats, fiesta } : null;
    // (643) Lo primero es saber que se guardó: el comprobante (94, 513) sale en cuanto la hoja se va, aunque la página todavía esté subiendo.
    const recibo = festejo ? saleElRecibo(g) : null;
    // Una compra nueva se celebra en la montaña: si estás más abajo, se sube con suavidad a verla.
    if (festejo && !reducido() && window.scrollY > 40) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      await new Promise((ok) => setTimeout(ok, 480));
    }
    // (521) Después del comprobante se va a la orilla a ver a «Tú» andar lo que se anotó. Todo está ya guardado y pintado: solo se mira.
    const va = festejo && !reducido() ? paseo.pide?.(recibo) ?? null : null;
    pintar({ montana: true, desde: antes.sats, festejo });
    if (va) ocuparEscena(14_000);
    if (fiesta) { // (59) la fiesta de hoy: deja el farol en los dibujos que vengan y este aparato no la repite al volver a abrir
      // (Si hoy ya hubo otra, queda la destacada de las dos, como en el servidor.)
      const previa = S.fiesta?.dia === hoyISO() ? S.fiesta.hito : null;
      S.fiesta = { dia: hoyISO(), hito: previa && etapaDestacada([previa.meta, fiesta.meta]) === previa.meta ? previa : { ...fiesta, id: g.id }, halving: S.fiesta?.dia === hoyISO() && Boolean(S.fiesta.halving) };
      fiestaVista(`${S.fiesta.dia}#${g.id}`);
    }
    if (!editando && g.tipo === 'venta' && g.nota !== 'Comisión de retiro' && !reducido()) hundirMoneda(); // 16A: la venta queda en el lago
    if (festejo) sonarGuardado(antes.sats, R.sats); // solo si lo activaste en «Tu cuenta»
    if (va) va.acaba.then(destello);
    else if (festejo && !reducido()) setTimeout(() => destello(), MS_SUBIDA);
    if (S.histDesde && desdeHistorico() < S.histDesde) cargarHistorico();
    const texto = (editando ? 'Movimiento corregido.' : g.tipo === 'venta' ? `Venta anotada: −${satsConUnidad(g.sats)}` : `Anotado: +${satsConUnidad(g.sats)} · ${avanceCercano()}`) + (editando || g.destino !== 'billetera' ? '' : g.tipo === 'venta' ? ` Desde ${comillas(g.wallet_id ?? 0)}.` : walletsActivas().length || g.wallet_id ? ` En ${comillas(g.wallet_id ?? 0)}.` : ' En tu billetera.')
      + (g.txid_repetido?.length ? ' Ojo: ese TXID ya está en otra compra.' : '') + (g.txid_en_traslado?.length ? ' Ojo: ese TXID es de un traslado.' : '');
    // (643) El aviso, con su «Deshacer», sale enseguida donde no tapa nada; en el teléfono, cuando el comprobante deja su sitio.
    if (editando) revisarFarol();
    const deshacer = editando
      ? async () => {
        const v = normalizar(await api(`/api/compras/${editando}`, { metodo: 'PUT', cuerpo: { ...cuerpoDe(previa), revision: g.revision } }));
        S.compras = S.compras.map((x) => (x.id === v.id ? v : x));
        revisarFarol();
        repintarTrasDeshacer('Cambio deshecho: vuelven los datos de antes.');
      }
      : async () => {
        await api(`/api/compras/${g.id}`, { metodo: 'DELETE', cuerpo: { revision: g.revision } });
        S.compras = S.compras.filter((x) => x.id !== g.id);
        soltarFiesta(g.id);
        repintarTrasDeshacer('Deshecho: lo que anotaste quedó anulado. Queda en el historial.');
      };
    conDeshacer(texto, deshacer, va ? va.avisa : festejo && !avisoAncho.matches ? recibo : 0, !editando); // (69) lo nuevo llega sellado
    // Si es la primera compra de su semana, nace el sello de esa semana (campamento 13C).
    const llegada = festejo ? paradaEstrenada(antes,R,g.id,paradasAntes) : null;
    celebrar(antes, constancia, festejo ? selloNuevo(R.items, g.fecha) : null, fiesta, llegada, va);
  } catch (err) {
    errorAlGuardar(err);
  }
});

// ----------------------------------------------------------------- borrar
const dialogo = $('d-borrar');
const confirmarAnulacion = dialogo.querySelector('[value="si"]');
function mostrarAnulacion(titulo, bloqueada = false) {
  $('d-titulo').textContent = bloqueada ? 'No se puede anular' : titulo;
  $('d-conserva').hidden = bloqueada;
  dialogo.setAttribute('aria-describedby', bloqueada ? 'd-texto' : 'd-texto d-conserva');
  dialogo.querySelector('[value="no"]').textContent = bloqueada ? 'Volver' : 'Cancelar';
  confirmarAnulacion.hidden = confirmarAnulacion.disabled = bloqueada;
  dialogo.returnValue = '';
  dialogo.showModal();
}
$('h-borrar').addEventListener('click', () => {
  const c = H.editando ? H.original : null;
  if (!c) return;
  $('d-texto').textContent = `${fechaLarga(c.fecha)} · ${usdMovimiento(c.monto)} · ${satsConUnidad(c.sats)}`;
  quitarDetalle($('d-texto'));
  // Anular quita el movimiento guardado, aunque los campos tengan cambios sin guardar.
  const cierreDia = revisionDeUbicacion(S.compras, S.traslados, c.id, null, S.wallets);
  const faltaWallet = cierreDia?.aviso.negativa;
  const faltaGlobal = !faltaWallet && primerFaltante(S.compras, c.id, null);
  const comision = esComisionDeTraslado(c.id);
  const bloqueada = !!(comision || faltaWallet || faltaGlobal);
  const aviso = comision ? 'Para quitar esta comisión, anula el traslado que la generó.'
    : faltaGlobal ? textoFaltante(faltaGlobal, c.fecha) : avisoSaldo(cierreDia, $('d-texto'), c.fecha);
  if (aviso) {
    const motivo = document.createElement(bloqueada ? 'strong' : 'span');
    motivo.textContent = aviso;
    $('d-texto').append(motivo);
  }
  mostrarAnulacion(c.tipo === 'venta' ? '¿Anular esta venta?' : '¿Anular esta compra?', bloqueada);
});
/** Un traslado no se edita: se anula (queda en el historial) y se vuelve a anotar bien. */
export function abrirAnularTraslado(id) {
  const t = S.traslados.find((x) => x.id === id);
  if (!t) return;
  const w = !t.wallet_id && !S.wallets.length ? 'tu wallet' : `«${nombreWallet(S.wallets, t.wallet_id)}»`;
  $('d-texto').textContent = t.sentido === 'entre_wallets'
    ? `${fechaLarga(t.fecha)} · ${satsConUnidad(t.sats)} de ${comillas(t.wallet_id ?? 0)} a ${comillas(t.wallet_destino_id ?? 0)}${t.comision ? ` (se anula también su comisión de ${satsConUnidad(t.comision)})` : ''}`
    : `${fechaLarga(t.fecha)} · ${satsConUnidad(t.sats)} ${t.sentido === 'a_exchange' ? `de ${w} al exchange` : `a ${w}`}`;
  dialogo.dataset.tras = String(id);
  mostrarAnulacion('¿Anular este traslado?');
}
dialogo.addEventListener('close', async () => {
  alIrse(dialogo, () => quitarDetalle($('d-texto')));
  const tid = Number(dialogo.dataset.tras || 0);
  delete dialogo.dataset.tras;
  if (tid) {
    if (dialogo.returnValue !== 'si') return;
    try {
      await api(`/api/traslados/${tid}`, { metodo: 'DELETE' });
    } catch (err) {
      if (err.status === 404) void actualizarSuave({ regreso: true });
      avisar(err.status === 404 ? 'Este traslado ya se había anulado.' : err.message, null, true);
      return;
    }
    const anulado = S.traslados.find((x) => x.id === tid);
    // (70) Entre wallets con comisión: el servidor anuló también su gasto (el saldo vuelve a subir).
    const gastoAnulado = anulado?.comision_id ? S.compras.find((x) => x.id === anulado.comision_id) : null;
    const antesT = R;
    S.traslados = S.traslados.filter((x) => x.id !== tid);
    if (gastoAnulado) { S.compras = S.compras.filter((x) => x.id !== gastoAnulado.id); pintar({ montana: true, desde: antesT.sats }); } else pintar();
    if (!anulado || (anulado.comision_id && !gastoAnulado)) { avisar('Traslado anulado. Queda en el historial.', null, true); return; }
    conDeshacer(gastoAnulado ? 'Traslado y su comisión anulados. Quedan en el historial.' : 'Traslado anulado. Queda en el historial.', async () => {
      const entre = anulado.sentido === 'entre_wallets';
      const cuerpo = { reponer_de: tid, fecha: anulado.fecha, sats: anulado.sats, sentido: anulado.sentido, wallet_id: anulado.wallet_id ?? null, txid: anulado.txid ?? '', nota: anulado.nota ?? '',
        ...(entre ? { wallet_destino_id: anulado.wallet_destino_id ?? null } : {}),
        ...(entre && anulado.comision ? { comision: anulado.comision, comision_monto: gastoAnulado.monto } : {}) };
      const { gasto = null, ...t } = await api('/api/traslados', { metodo: 'POST', cuerpo });
      S.traslados = [...S.traslados, t];
      if (gasto) S.compras = [...S.compras, normalizar(gasto)];
      resaltar(`t${t.id}`);
      repintarTrasDeshacer('Vuelve a estar anotado el traslado.');
    });
    return;
  }
  const id = H.editando;
  if (dialogo.returnValue !== 'si' || !id || confirmarAnulacion.disabled) return;
  const antes = R;
  const anulada = H.original;
  guardando(true);
  pintarHoja();
  try {
    await api(`/api/compras/${id}`, { metodo: 'DELETE', cuerpo: { revision: anulada.revision } });
  } catch (err) {
    if (err.status !== 404) {
      if (H.editando === id && hoja.classList.contains('abierta')) errorAlGuardar(err);
      else { guardando(false); avisar(err.message, null, true); }
      return;
    }
    guardando(false);
    cerrarHoja();
    void actualizarSuave({ regreso: true });
    avisar('Este movimiento ya se había anulado.', null, true);
    return;
  }
  guardando(false);
  S.compras = S.compras.filter((x) => x.id !== id);
  soltarFiesta(id);
  revisarFarol();
  H.origen = $('t-compras');
  cerrarHoja();
  pintar({ montana: true, desde: antes.sats });
  conDeshacer(`${anulada.tipo === 'venta' ? 'Venta' : 'Compra'} anulada. Queda en el historial.`, async () => {
    const g = normalizar(await api('/api/compras', { metodo: 'POST', cuerpo: { ...cuerpoDe(anulada), reponer_de: id } }));
    S.compras = [...S.compras, g];
    resaltar(`c${g.id}`);
    repintarTrasDeshacer('Vuelve a estar anotada. En el historial queda como una anotación nueva.');
  });
});
