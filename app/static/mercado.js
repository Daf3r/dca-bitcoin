import { aFecha, costoVsPromedio, etapaSiguiente, etapasHasta, entero, rangoEtapa, fechaLarga, hoyISO, masMovieron, numCorto, pct, satsPorDolar, serieCostoPromedio, serieGrafico, serieSatsAcum, serieSatsPorDolar, serieValor, usd0, usdSigno } from './lib.js';
import { dibujarGrafico, instalarLectura, soltarGrafico } from './grafico.js';
import { dibujarValor, instalarLecturaValor } from './valor.js';
import { dibujarEscalera, instalarEscalera } from './escalera.js';
import { caidaVisible } from './reportes.js';
import { conTransicion } from './movimiento.js';
import { abrirHoja } from './hoja.js';
import { $, R, S, esAdmin, vozLibro } from './estado.js';
import { ilustracion } from './iconos.js';
import { pegado } from './cifras.js';

// --------------------------------------------------------------- tamaño de los lienzos
// Los observadores de tamaño no repintan dentro de su notificación: el dibujo cambia el alto del lienzo y, si eso pasa mientras el
// navegador reparte las notificaciones, lanza «ResizeObserver loop completed with undelivered notifications» (benigno, pero llegaba a
// «Estado del sistema» cada vez que alguien abría Gráficos). Se repinta en el cuadro siguiente, una vez aunque lleguen varias.
const alCuadro = (fn) => { let pendiente = 0; return () => { if (!pendiente) pendiente = requestAnimationFrame(() => { pendiente = 0; fn(); }); }; };

// --------------------------------------------------------------- gráfico
const RANGOS = [30, 182, 365, 0];
function rangoPorDefecto() {
  // El menor rango que contenga la primera compra, nunca menos de 6 meses: con una compra se ve contexto.
  const primera = R.items[0];
  if (!primera) return 365;
  const dias = (aFecha(hoyISO()) - aFecha(primera.fecha)) / 864e5;
  return RANGOS.find((r) => r >= 182 && dias <= r) ?? 0;
}
let anchoGrafico = 0;
let anchoCompleto = 0, altoCompleto = 0;
// Lo que se ve en el gráfico y la escala se recuerdan por dispositivo (con try/catch: sin almacenamiento valen para esta visita).
const CLAVE_OCULTAS = 'libro.grafico.ocultas';
const CLAVE_LOG = 'libro.grafico.log';
const SERIES_BASE = ['precio', 'compras', 'costo']; // siempre queda al menos una de estas tres a la vista
const leer = (clave) => { try { return localStorage.getItem(clave); } catch { return null; } };
const guardar = (clave, v) => { try { if (v) localStorage.setItem(clave, v); else localStorage.removeItem(clave); } catch { /* sin almacenamiento */ } };
let ocultas = (leer(CLAVE_OCULTAS) ?? '').split(',').filter(Boolean);
let escalaLog = leer(CLAVE_LOG) === '1';
const editar = (id) => { if (esAdmin()) { if ($('d-grafico').open) $('d-grafico').close(); abrirHoja(id); } };

/** Lo que el dibujo necesita, igual para el gráfico de la página y el de pantalla completa. */
const datosGrafico = () => ({
  serie: serieGrafico(S.historico, S.precio, hoyISO()), compras: R.items.filter((c) => c.tipo !== 'venta'), ventas: R.items.filter((c) => c.tipo === 'venta'),
  promedio: R.promedio, rango: S.rango, hoy: hoyISO(), maximo30: caidaVisible(), log: S.rango === 0 && escalaLog, editar: esAdmin() ? editar : null,
  libro: vozLibro(), // a quien solo mira, las lecturas le hablan del libro (campamento 20)
});
export function pintarMercado() {
  const host = $('lienzo');
  if (S.rango === null && S.cargado) S.rango = rangoPorDefecto();
  document.querySelectorAll('#rangos button, #dg-rangos button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.r) === S.rango)));
  const listo = S.histEstado === 'ok' && S.cargado;
  host.classList.toggle('esqueleto', S.histEstado === 'cargando' || !S.cargado);
  if (!listo) {
    host.innerHTML = S.histEstado === 'error' ? `<p class="g-vacio">${ilustracion('grafico')}El histórico de precios no está disponible ahora. Lo demás funciona igual.</p>` : '';
    $('g-lectura').textContent = S.histEstado === 'error' ? '' : 'Cargando el histórico de precios…';
    return;
  }
  anchoGrafico = host.clientWidth;
  host.dataset.ocultas = ocultas.join(' ');
  dibujarGrafico(host, $('g-lectura'), { ...datosGrafico(), tarjeta: $('g-tarjeta'), sr: $('g-sr') });
  // Opciones: la escala logarítmica solo tiene sentido con «Todo»; la leyenda refleja lo que está oculto.
  $('g-log').hidden = S.rango !== 0;
  $('g-log').setAttribute('aria-pressed', String(escalaLog));
  document.querySelectorAll('.mercado .leyenda button[data-serie]').forEach((b) => b.setAttribute('aria-pressed', String(!ocultas.includes(b.dataset.serie))));
  if ($('d-grafico').open) pintarCompleto();
}
instalarLectura($('lienzo'));
instalarLectura($('dg-lienzo'));

/** El gráfico a pantalla completa: el mismo dibujo con todo el alto de la pantalla (también en horizontal). */
function pintarCompleto() {
  const h = $('dg-lienzo');
  h.dataset.ocultas = ocultas.join(' ');
  anchoCompleto = h.clientWidth;
  altoCompleto = h.clientHeight;
  dibujarGrafico(h, $('dg-lectura'), { ...datosGrafico(), alto: altoCompleto, tarjeta: $('dg-tarjeta'), sr: $('dg-sr') });
}
// (Campamento 69, idea 28) La tarjeta se abre a pantalla completa como una sola pieza: con la transición del navegador (donde existe y hay
// movimiento), la tarjeta del gráfico crece hasta ocupar la pantalla y vuelve a su sitio al cerrar. `html[data-amplia]` le pasa el nombre
// de la transición de la tarjeta al diálogo (nunca los dos a la vez). Donde no hay transición, se abre y se cierra como siempre.
const amplia = (si) => document.documentElement.toggleAttribute('data-amplia', si);
$('g-ampliar').addEventListener('click', () => {
  conTransicion(() => { amplia(true); $('d-grafico').showModal(); pintarCompleto(); $('dg-lienzo').focus({ preventScroll: true }); });
});
const cerrarCompleto = () => conTransicion(() => { amplia(false); $('d-grafico').close(); });
$('dg-cerrar').addEventListener('click', cerrarCompleto);
$('d-grafico').addEventListener('cancel', (e) => { e.preventDefault(); cerrarCompleto(); }); // Escape: la misma salida
// Al abrir llega una notificación por el mismo tamaño que acabamos de
// dibujar. Un giro o un salto de línea sí necesitan un trazado nuevo.
// Los cambios de datos y rango siguen pintando aunque la caja mida igual.
new ResizeObserver(alCuadro(() => {
  if (!$('d-grafico').open) return;
  const h = $('dg-lienzo');
  if (h.clientWidth !== anchoCompleto || h.clientHeight !== altoCompleto) pintarCompleto();
})).observe($('dg-lienzo'));
$('d-grafico').addEventListener('close', () => {
  if ($('d-grafico').open) return;
  amplia(false);
  soltarGrafico($('dg-lienzo'));
  $('dg-tarjeta').hidden = true;
  $('dg-lectura').replaceChildren();
  $('dg-sr').replaceChildren();
  if (!document.querySelector('dialog[open]')) $('g-ampliar').focus({ preventScroll: true });
});

// Escala logarítmica y series ocultables (leyenda interactiva).
$('g-log').addEventListener('click', () => { escalaLog = !escalaLog; guardar(CLAVE_LOG, escalaLog ? '1' : ''); pintarMercado(); });
// En el teléfono la leyenda va plegada (ocupaba tres filas de botones); desde 700 px, abierta.
{ const det = document.getElementById('ley-det'); if (det) det.open = window.matchMedia('(min-width: 700px)').matches; }
document.querySelector('.mercado .leyenda').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-serie]');
  if (!b) return;
  const serie = b.dataset.serie;
  const nuevas = ocultas.includes(serie) ? ocultas.filter((x) => x !== serie) : [...ocultas, serie];
  if (SERIES_BASE.every((s) => nuevas.includes(s))) return; // siempre al menos una línea visible
  ocultas = nuevas;
  guardar(CLAVE_OCULTAS, ocultas.join(','));
  pintarMercado();
});

// Lo que pusiste y lo que vale: desde 3 compras y con histórico y precio; si falta algo, la sección no sale.
let anchoValor = 0;
export function pintarValor() {
  const serie = R.nCompras >= 3 && S.cargado && S.histEstado === 'ok' && S.precio ? serieValor(R.items, S.historico, S.precio, hoyISO()) : [];
  $('valor').hidden = serie.length < 2;
  if (serie.length < 2) return;
  anchoValor = $('v-lienzo').clientWidth;
  dibujarValor($('v-lienzo'), $('v-lectura'), { serie, libro: vozLibro() });
  const c = costoVsPromedio(R, S.historico, S.precio, hoyISO());
  $('v-vs').hidden = !c;
  if (c) $('v-vs').textContent = textoVs(c);
}
/** Tu costo promedio frente al precio promedio del período, en palabras: sin presumir cuando sale por encima. */
function textoVs(c) {
  const meses = Math.round(c.dias / 30.44);
  const periodo = c.dias < 60 ? `estas ${Math.round(c.dias / 7)} semanas` : `estos ${meses} meses`;
  const lb = vozLibro();
  const base = `${lb ? 'El costo promedio del libro' : 'Tu costo promedio'} (${usd0(c.costo)})`;
  const prom = `precio promedio de ${periodo} (${usd0(c.promedio)})`;
  if (Math.abs(c.cambio) < 0.5) return `${base} es casi igual al ${prom}.`;
  const p = Math.abs(c.cambio).toFixed(1);
  return c.cambio < 0
    ? `${base} está un ${p}% por debajo del ${prom}. Es el efecto de comprar poco y seguido: cuando el precio baja, los mismos dólares compran más sats.`
    : `${base} está un ${p}% por encima del ${prom}. Pasa según en qué momentos coincidieron ${lb ? 'las compras' : 'tus compras'} con las subidas y bajadas del precio.`;
}
instalarLecturaValor($('v-lienzo'));
const ajustarValor = () => { if ($('v-lienzo').clientWidth && $('v-lienzo').clientWidth !== anchoValor) pintarValor(); };
new ResizeObserver(alCuadro(ajustarValor)).observe($('v-lienzo'));
for (const id of ['rangos', 'dg-rangos']) {
  $(id).addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) { S.rango = Number(b.dataset.r); pintarMercado(); }
  });
}
const ajustarMercado = () => { if ($('lienzo').clientWidth && $('lienzo').clientWidth !== anchoGrafico) pintarMercado(); };
new ResizeObserver(alCuadro(ajustarMercado)).observe($('lienzo'));

// ----------------------------------------------------- sats por dólar
const SVG_NS = 'http://www.w3.org/2000/svg';
/** Cuántos sats compra $1 hoy y cómo cambió en el último mes, con una línea. Sin precio o con menos de 14 días de histórico, la tarjeta se oculta. */
export function pintarSatsDolar() {
  const hoy = satsPorDolar(S.precio);
  const serie = serieSatsPorDolar(S.historico, S.precio);
  const ver = S.cargado && hoy != null && serie != null;
  $('spd').hidden = !ver;
  if (!ver) return;
  $('spd-v').textContent = entero(hoy);
  const inicio = serie[0], dias = Math.round((aFecha(serie.at(-1).fecha) - aFecha(inicio.fecha)) / 864e5);
  const cambio = (hoy / inicio.spd - 1) * 100;
  pegado($('spd-t'), Math.abs(cambio) < 0.5
    ? `Casi igual que hace ${dias} días (${entero(inicio.spd)} sats).`
    : `Hace ${dias} días eran ${entero(inicio.spd)} sats: hoy son un ${Math.abs(cambio).toFixed(1)}% ${cambio > 0 ? 'más' : 'menos'}.`);
  const lin = $('spd-l');
  const vals = serie.map((p) => p.spd);
  const mn = Math.min(...vals), mx = Math.max(...vals), rango = mx - mn || 1;
  const pts = vals.map((v, i) => [(i / (vals.length - 1)) * 120, 36 - ((v - mn) / rango) * 32]);
  lin.setAttribute('aria-label', `Sats por dólar en los últimos ${dias} días: de ${entero(inicio.spd)} a ${entero(hoy)}`);
  const poly = document.createElementNS(SVG_NS, 'polyline');
  poly.setAttribute('points', pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '));
  const punto = document.createElementNS(SVG_NS, 'circle');
  punto.setAttribute('cx', pts.at(-1)[0].toFixed(1));
  punto.setAttribute('cy', pts.at(-1)[1].toFixed(1));
  punto.setAttribute('r', '3');
  lin.replaceChildren(poly, punto);
}

// ----------------------------------------------------- vistas: Precio, Valor, Costo promedio y Sats
// Un selector decide qué gráfico se ve (los demás se ocultan con CSS: `.cuerpo[data-vista]`); solo salen las vistas con datos.
const CLAVE_VISTA = 'libro.grafico.vista';
let vista = leer(CLAVE_VISTA) ?? 'precio';
const disponibles = () => ({
  precio: true,
  valor: R.nCompras >= 3 && S.cargado && S.histEstado === 'ok' && Boolean(S.precio),
  costo: R.nCompras >= 3,
  sats: R.nCompras >= 2,
});
let anchoCosto = 0, anchoSats = 0;

function pintarCosto() {
  const serie = R.nCompras >= 3 ? serieCostoPromedio(R.items) : [];
  const h = $('c-lienzo');
  anchoCosto = h.clientWidth;
  const u = serie.at(-1), p0 = serie[0];
  const dif = u && p0 ? (u.costo / p0.costo - 1) * 100 : 0;
  const mov = masMovieron(serie, 3);
  const lb = vozLibro();
  dibujarEscalera(h, $('c-lectura'), $('c-sr'), {
    puntos: serie.map((p) => ({ ...p, v: p.costo })), escalon: false, desdeCero: false, fmtEje: usd0,
    defecto: u ? `${lb ? 'El costo promedio' : 'Tu costo promedio'} empezó en <b>${usd0(p0.costo)}</b> y hoy es <b>${usd0(u.costo)}</b> (${pct(dif)}).` : '',
    texto: (p) => `${fechaLarga(p.fecha)} · costo promedio <b>${usd0(p.costo)}</b>` +
      (p.cambio == null ? (lb ? ' (la primera compra)' : ' (tu primera compra)') : ` · esta compra lo ${p.cambio <= 0 ? 'bajó' : 'subió'} <b>${usdSigno(Math.abs(p.cambio)).replace('+', '')}</b> (${pct(p.pct)})`),
    aria: lb ? 'El costo promedio del libro con cada compra. Usa las flechas para recorrerlo.' : 'Tu costo promedio con cada compra. Usa las flechas para recorrerlo.',
  });
  $('c-mov').textContent = mov.length ? `Las compras que más lo movieron: ${mov.map((p) => `${fechaLarga(p.fecha)} (${pct(p.pct)})`).join(' · ')}.` : '';
}

function pintarSatsAcum() {
  const serie = R.nCompras >= 2 ? serieSatsAcum(R.items, hoyISO()) : [];
  const h = $('s-lienzo');
  anchoSats = h.clientWidth;
  const lb = vozLibro();
  dibujarEscalera(h, $('s-lectura'), $('s-sr'), {
    // El perfil rotula las etapas con sello y la siguiente (campamento 21: las intermedias de antes amontonarían el eje).
    puntos: serie.map((p) => ({ ...p, v: p.sats })), escalon: true, desdeCero: true, perfil: { etapas: etapasHasta(etapaSiguiente(R.sats)).filter((m, i, a) => rangoEtapa(m) !== 'intermedia' || i === a.length - 1), rotulo: lb ? 'Vamos aquí' : 'Tú' }, fmtEje: (v) => `${numCorto(v)} sats`,
    defecto: lb ? `Hoy el libro tiene <b>${entero(R.sats)} sats</b>.` : `Hoy tienes <b>${entero(R.sats)} sats</b>.`,
    texto: (p) => (p.hoy ? `Hoy · <b>${entero(p.sats)} sats</b>` : `${fechaLarga(p.fecha)} · ${p.delta >= 0 ? '+' : '−'}${entero(Math.abs(p.delta))} sats · <b>${entero(p.sats)}</b> en total${p.tipo === 'venta' ? ' (venta o gasto)' : ''}`),
    aria: lb ? 'Los sats del libro, acumulados con cada compra. Usa las flechas para recorrerlo.' : 'Tus sats acumulados con cada compra. Usa las flechas para recorrerlo.',
  });
}

// Las cotizaciones cambian también fuera de Gráficos. Conservar sólo la
// invalidación, nunca una copia del saldo, y dibujar al entrar con ancho real.
let pendiente = false;
export function actualizarGraficos() {
  const tab = $('principal').dataset.pestana;
  pendiente = Boolean(tab && tab !== 'graficos' && !$('d-grafico').open);
  if (pendiente) return;
  pintarSatsDolar();
  pintarVistas();
  pintarCurvasVisibles();
}
function pintarCurvasVisibles() {
  // En la navegación por pestañas, preparar solo la curva que se va a
  // leer. En vista continua siguen disponibles ambas lecturas de apoyo.
  const todas = !$('principal').dataset.pestana;
  if (todas || vista === 'precio' || $('d-grafico').open) pintarMercado();
  if (todas || vista === 'valor') pintarValor();
}
/** Pone el selector y deja visible solo la vista elegida (si ya no tiene datos, vuelve a Precio). */
export function pintarVistas() {
  const d = disponibles();
  const hay = d.valor || d.costo || d.sats;
  $('vistas').hidden = !(S.cargado && hay);
  if (!d[vista]) vista = 'precio';
  document.querySelector('.cuerpo').dataset.vista = vista;
  document.querySelectorAll('#vistas button[data-vista]').forEach((b) => { b.hidden = !d[b.dataset.vista]; b.setAttribute('aria-pressed', String(b.dataset.vista === vista)); });
  $('costo-prom').hidden = !d.costo;
  $('sats-acum').hidden = !d.sats;
  if (vista === 'costo') pintarCosto();
  if (vista === 'sats') pintarSatsAcum();
}
$('vistas').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-vista]');
  if (!b) return;
  seleccionarVista(b.dataset.vista);
});
// Elegir la curva antes de abrir la pestaña evita dibujar primero Precio.
// La visita no modifica la preferencia. Una elección explícita sí se conserva.
let eleccion = 0;
export function visitarCosto() {
  const anterior = vista, alEntrar = eleccion;
  vista = 'costo';
  pendiente = true;
  return () => {
    if (eleccion !== alEntrar || vista === anterior) return;
    vista = anterior;
    actualizarGraficos();
  };
}
export function seleccionarVista(nombre, animar = true) {
  if (!disponibles()[nombre]) return;
  eleccion++;
  vista = nombre;
  guardar(CLAVE_VISTA, vista === 'precio' ? '' : vista);
  const pintar = () => { pintarVistas(); pintarCurvasVisibles(); };
  if (animar) conTransicion(pintar);
  else pintar();
}
instalarEscalera($('c-lienzo'));
instalarEscalera($('s-lienzo'));
const ajustarCosto = () => { if ($('c-lienzo').clientWidth && $('c-lienzo').clientWidth !== anchoCosto) pintarCosto(); };
const ajustarSats = () => { if ($('s-lienzo').clientWidth && $('s-lienzo').clientWidth !== anchoSats) pintarSatsAcum(); };
new ResizeObserver(alCuadro(ajustarCosto)).observe($('c-lienzo'));
new ResizeObserver(alCuadro(ajustarSats)).observe($('s-lienzo'));
// Ajustar la curva elegida antes del primer cuadro. Cuando se acaba de
// dibujar ya tiene el ancho real. Volver a medir los cuatro lienzos aquí
// obligaba a calcular otra vez toda la distribución antes de pintar la red.
document.addEventListener('libro:mostrar-graficos', () => {
  if (pendiente) { actualizarGraficos(); return; }
  if (!$('principal').dataset.pestana) { ajustarMercado(); ajustarValor(); ajustarCosto(); ajustarSats(); return; }
  if (vista === 'costo') ajustarCosto();
  else if (vista === 'valor') ajustarValor();
  else if (vista === 'sats') ajustarSats();
  else ajustarMercado();
});
