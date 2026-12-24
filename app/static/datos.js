import { inicioHistorico, leerCompras, leerDetalles, leerHistorico, leerPrecio } from './apertura.js';
import { avisar } from './avisar.js';
import { R, S, api, normalizar, vozLibro } from './estado.js';
import { actualizarGraficos } from './mercado.js';
import { pintarSenales } from './senal-precio.js';
import { pintar, pintarEntrada, pintarLinea, pintarPrecio } from './pintar.js';
import { entradaTarjetas } from './entrada.js';
import { refrescarReferencia } from './comprobante.js';
import { actualizarHoja } from './hoja.js';
import { revisarVisita } from './visita-local.js';
import { pintarBalance } from './balance-mes.js';
import { pintarCaida, pintarUbicacion } from './reportes.js';
import { completarInforme, refrescarCotizacion } from './puertas.js';
import { actualizarRuta } from './ruta.js';
import { enTV, fiestaTV, pintarTV, teleEnSilencio } from './tv.js';
import { actualizarFirmas, ponerAnimo, ponerViento } from './montana.js';
import { animoDelValle, hoyISO, vientoDeHoy } from './lib.js';
import { revisarFiesta } from './celebracion.js';
import { enFiesta } from './fiesta.js';
import { MS_SUBIDA } from './pintar.js';

/**
 * Cada minuto, con la app abierta y a la vista, mira si hay movimientos nuevos (los de otra persona, o los tuyos desde otro dispositivo)
 * y solo repinta si algo cambió. No toca los avisos ni muestra errores: si falla, lo reintenta el minuto siguiente.
 */
export async function actualizarSuave({ regreso = false } = {}) {
  // La consulta periódica espera a que termine la fiesta. Al volver a la
  // app se revalida ya, sin repintar la escena si nada ha cambiado.
  if (!S.cargado || S.errorCarga || (!regreso && enFiesta())) return;
  // Si se confirma un movimiento mientras llegan las lecturas, ya no
  // representan el mismo libro. La próxima vuelta pedirá el conjunto entero.
  const { compras: inicio, traslados: retiros, wallets: lugares, usuario, rol } = S;
  try {
    // (Las lecturas salen a la vez: ver `cargarCompras`.)
    const [crudas, traslados, recibidas, mensajes, capsulas, piedritas, cumples, ositos, firmas, montana, fiesta] = await Promise.all([
      api('/api/compras'),
      api('/api/traslados'),
      api('/api/wallets').catch(() => null),
      api('/api/mensajes').catch(() => S.mensajes),
      api('/api/capsulas').catch(() => S.capsulas),
      api('/api/piedritas').catch(() => S.piedritas),
      api('/api/cumples').catch(() => S.cumples),
      api('/api/ositos').catch(() => S.ositos),
      api('/api/firmas').catch(() => S.firmas),
      api('/api/montana').then((r) => r?.nombre ?? null).catch(() => S.montana),
      api('/api/fiesta').catch(() => S.fiesta),
    ]);
    if (inicio !== S.compras || retiros !== S.traslados || lugares !== S.wallets || usuario !== S.usuario || rol !== S.rol) return;
    const compras = crudas.map(normalizar);
    // (59) La fiesta de hoy (de un campamento, una etapa principal o el halving): si cambió, el farol se dibuja o se quita con la montaña.
    const wallets = recibidas ?? S.wallets;
    const recuperaTraslados=!S.lecturaIntegra;
    const recuperaDestinos = recuperaTraslados || (!S.walletsLeidas && recibidas !== null);
    if (recibidas !== null) S.walletsLeidas = true;
    S.lecturaIntegra=true;
    if(regreso)S.visita++;
    const otraFiesta = JSON.stringify(fiesta) !== JSON.stringify(S.fiesta);
    S.fiesta = fiesta;
    // Actualizar juntos los adornos y los movimientos si llegan a la vez.
    const adornos = JSON.stringify(piedritas) !== JSON.stringify(S.piedritas) || JSON.stringify(cumples) !== JSON.stringify(S.cumples) || JSON.stringify(firmas) !== JSON.stringify(S.firmas) || montana !== S.montana;
    if (JSON.stringify(ositos) !== JSON.stringify(S.ositos)) { S.ositos = ositos; window.dispatchEvent(new CustomEvent('libro:ositos')); }
    if (adornos) {
      S.piedritas = piedritas; S.cumples = cumples; S.firmas = firmas; S.montana = montana;
      actualizarFirmas(firmas);
    }
    if (JSON.stringify(compras) === JSON.stringify(S.compras) && JSON.stringify(traslados) === JSON.stringify(S.traslados) && JSON.stringify(wallets) === JSON.stringify(S.wallets)
      && JSON.stringify(mensajes) === JSON.stringify(S.mensajes) && JSON.stringify(capsulas) === JSON.stringify(S.capsulas)) {
      if (recuperaDestinos) actualizarHoja();
      revisarVisita();
      if(recuperaTraslados){pintarBalance();pintarUbicacion();completarInforme();}
      if (otraFiesta) { pintar({ montana: true }); revisarFiesta(); }
      else if (adornos) pintar();
      return;
    }
    // Una compra nueva con la tele a la vista (idea 5): se celebra entera, como al anotarla.
    const antesSats = R.sats;
    const conocidas = enTV() && !teleEnSilencio() ? new Set(S.compras.map(x => x.id)) : null;
    const nuevas = conocidas ? compras.filter(c => c.tipo === 'compra' && !conocidas.has(c.id)) : [];
    S.compras = compras;
    S.traslados = traslados;
    S.wallets = wallets;
    S.mensajes = mensajes;
    S.capsulas = capsulas;
    if (enTV() && nuevas.length && !teleEnSilencio()) { // (dormida, la tele no hace fiesta: al despertar ya está al día)
      const delta = nuevas.reduce((a, c) => a + c.sats, 0);
      pintar({ montana: true, desde: antesSats, festejo: { antes: antesSats, delta } });
      fiestaTV(antesSats, R.sats, delta);
      revisarFiesta(MS_SUBIDA); // (59) y la fiesta del hito, cuando la montaña llega
    } else { pintar({ montana: true }); if (!(enTV() && teleEnSilencio())) revisarFiesta(); }
    if (recuperaDestinos) actualizarHoja();
    if(recuperaTraslados)completarInforme();
  } catch { /* en silencio */ }
}

export async function cargarCompras() {
  const teniaError = S.errorCarga;
  try {
    // Rendimiento: las lecturas salen A LA VEZ (antes iban una tras otra: siete viajes de red antes de ver el saldo, lo que en
    // un teléfono con datos móviles es más de un segundo de espera). Si fallan las compras, falla todo, como antes; cada una de las
    // demás conserva lo que había si falla (dónde están los sats, frases de las banderas y cartas, apacheta, cumpleaños y ositos).
    const [compras, traslados, wallets, detalles, capsulas, piedritas, ositos, montana] = await Promise.all([
      leerCompras(),
      api('/api/traslados').catch(() => null),
      api('/api/wallets').catch(() => null),
      leerDetalles(),
      api('/api/capsulas').catch(() => S.capsulas),
      api('/api/piedritas').catch(() => S.piedritas),
      api('/api/ositos').catch(() => S.ositos),
      api('/api/montana').then((r) => r?.nombre ?? null).catch(() => S.montana),
    ]);
    S.compras = compras;
    Object.assign(S, detalles);
    S.lecturaIntegra=traslados!==null;
    if(S.lecturaIntegra)S.traslados = traslados;
    if (wallets !== null) {
      S.wallets = wallets;
      S.walletsLeidas = true;
    }
    S.capsulas = capsulas;
    S.piedritas = piedritas;
    S.ositos = ositos;
    S.montana = montana;
    S.errorCarga = false;
    if (teniaError) avisar(''); // solo se quita el aviso de error propio: un «Deshacer» o un «Reconectando…» a la vista se quedan
  } catch (e) {
    S.errorCarga = true;
    avisar(`No se pudieron cargar ${vozLibro() ? 'las compras' : 'tus compras'}. ${e.status === 0 ? e.message : ''}`.trim(), cargarCompras);
  }
  const primeraVez = !S.cargado;
  S.cargado = true;
  // pintarEntrada deja el saldo al día antes de ceder el primer cuadro.
  // La ficha puede usarlo sin esperar al paisaje ni al resto de tarjetas.
  const entrada = primeraVez && !document.hidden && !S.errorCarga ? pintarEntrada() : null;
  if (!entrada) pintar({ montana: true });
  // R ya tiene la compra más antigua. La petición puede viajar mientras
  // se dibuja la montaña, sin retrasar el saldo ni bloquear las tarjetas.
  const historico = primeraVez ? leerSerie() : null;
  actualizarHoja();
  const serieUsada = entrada ? await entrada : null;
  if(!S.errorCarga)completarInforme();
  if (historico) { entradaTarjetas(); pintarSerie(historico, serieUsada); }
  // (59) La fiesta de hoy que este aparato no vio (la familia al abrir): cuando «Tú» termina de subir (2.4 s al abrir).
  if (!S.errorCarga && !(enTV() && teleEnSilencio())) revisarFiesta(primeraVez ? 2600 : 0);
}

export function desdeHistorico() {
  return inicioHistorico(R.items[0]?.fecha);
}

let ultimaSerie = 0;
export function cargarHistorico(intento = 0) {
  return pintarSerie(leerSerie(intento));
}

async function leerSerie(intento = 0) {
  const orden = ++ultimaSerie, desde = desdeHistorico();
  let completo = false;
  try {
    const j = await leerHistorico(desde);
    if (orden !== ultimaSerie) return;
    // Se pudo añadir una compra antigua antes de tener la primera serie.
    if (desdeHistorico() < desde) return leerSerie();
    S.historico = j.precios;
    S.histDesde = desde;
    S.histPendiente = Boolean(j.cargando || j.desactualizado);
    S.histError = false;
    completo = !j.cargando;
    // El servidor rellena en segundo plano: se vuelve a preguntar mientras diga «cargando».
    if (j.cargando && intento < 10) setTimeout(() => {
      if (orden === ultimaSerie) cargarHistorico(intento + 1);
    }, 3000);
    S.histEstado = j.precios.length > 1 ? 'ok' : j.cargando && intento < 10 ? 'cargando' : 'error';
  } catch {
    if (orden !== ultimaSerie) return;
    S.histError = true;
    S.histEstado = S.historico.length > 1 ? 'ok' : 'error';
  }
  return { orden, completo };
}

// Las vistas dependientes ya están montadas. Si la lectura terminó antes,
// el primer Resumen ya pudo calcular el aviso de caída con esos precios.
async function pintarSerie(lectura, serieUsada = null) {
  const serie = await lectura;
  if (serie?.orden !== ultimaSerie) return;
  const { completo } = serie;
  if (S.histError || serieUsada !== S.historico) {
    actualizarGraficos();
    pintarCaida();
    pintarBalance();
  }
  mirarViento();
  pintarPrecio(); // la variación desde ayer sale del histórico
  refrescarCotizacion();
  if (S.cargado && !(S.errorCarga && !R.n)) pintarLinea(); // y la mini línea del valor
  refrescarReferencia();
  actualizarHoja();
  // (Campamento E) El ánimo del valle sale de los cierres diarios, cuando están completos (mientras el servidor rellena, espera: así
  // los vecinos no se rehacen varias veces al abrir). Cambia a lo sumo una vez al día (lib.js: `animoDelValle`).
  if (completo && S.histEstado === 'ok') { S.animoDia = hoyISO(); ponerAnimo(animoDelValle(S.historico)); }
}

function mirarViento() {
  const vigente = !S.viejo && !S.errorPrecio && !S.histError && !S.histPendiente;
  ponerViento(vigente ? vientoDeHoy(S.historico, S.precio, S.precioTs) : 0, S.precioTs);
}

let diaDelPrecio;
export async function consultarPrecio() {
  const hoy=hoyISO();
  const mismoDia=diaDelPrecio===hoy;
  diaDelPrecio=hoy;
  let igual=false;
  try {
    const j = await leerPrecio();
    igual=mismoDia && !S.errorPrecio && S.precio===j.precio && S.viejo===j.viejo;
    Object.assign(S, { precio: j.precio, precioTs: j.ts, precioRecibido: Date.now(), fuente: j.fuente, viejo: j.viejo, errorPrecio: false });
  } catch {
    igual=mismoDia && S.errorPrecio;
    S.errorPrecio = true;
  }
  S.reconectandoPrecio = false;
  pintarSenales();
  mirarViento();
  // Una nueva muestra al mismo precio cambia la edad de la cotización
  // y la gráfica de la TV. Mantener el foco y los nodos de las tarjetas.
  if (igual && S.cargado && !S.errorCarga) {
    pintarPrecio();
    actualizarRuta();
    pintarTV();
  } else {
    pintar();
    refrescarReferencia();
    actualizarHoja();
  }
  refrescarCotizacion();
}
