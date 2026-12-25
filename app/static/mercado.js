import { aFecha, costoVsPromedio, etapaSiguiente, etapasHasta, entero, rangoEtapa, fechaCorta, fechaLarga, hoyISO, masMovieron, numCorto, pct, perfilDolar, serieCostoPromedio, serieGrafico, serieSatsAcum, serieSatsPorDolar, serieValor, usd0, usdSigno } from './lib.js';
import { encuadrar, periodoAnterior, rangoInicial, tramosDePrecio } from './intervalos.js';
import { altoPara, cuadroDe, dibujarGrafico, instalarLectura, soltarGrafico } from './grafico.js';
import { dibujarValor, instalarLecturaValor } from './valor.js';
import { dibujarEscalera, instalarEscalera } from './escalera.js';
import { caidaVisible } from './reportes.js';
import { actualizarBalanza, anclarPuesto } from './balanza.js';
import { conTransicion, sinMovimiento } from './movimiento.js';
import { acomodando } from './acomodar.js';
import { abrirHoja } from './hoja.js';
import { avisar } from './avisar.js';
import { $, R, S, esAdmin, precioVigente, vozLibro } from './estado.js';
import { ilustracion } from './iconos.js';
import { pintarSenales } from './senal-precio.js';

// --------------------------------------------------------------- tamaño de los lienzos
// Los observadores de tamaño no repintan dentro de su notificación: el dibujo cambia el alto del lienzo y, si eso pasa mientras el
// navegador reparte las notificaciones, lanza «ResizeObserver loop completed with undelivered notifications» (benigno, pero llegaba a
// «Estado del sistema» cada vez que alguien abría Gráficos). Se repinta en el cuadro siguiente, una vez aunque lleguen varias.
// La primera notificación llega también en Resumen, donde las cuatro
// curvas están ocultas. Aprovechar el ancho que ya midió el navegador.
const alCuadro = fn => {
  let pendiente=0;
  return ([entrada])=>{
    if(!entrada.contentRect.width){
      if(pendiente)cancelAnimationFrame(pendiente);
      pendiente=0;
      return;
    }
    if(!pendiente)pendiente=requestAnimationFrame(()=>{pendiente=0;fn();});
  };
};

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
  serie: serieGrafico(S.historico, precioVigente(), hoyISO()), compras: R.items.filter((c) => c.tipo !== 'venta'), ventas: R.items.filter((c) => c.tipo === 'venta'),
  promedio: R.promedio, rango: S.rango, hoy: hoyISO(), maximo30: precioVigente() ? caidaVisible() : null, log: S.rango === 0 && escalaLog, editar: esAdmin() ? editar : null,
  libro: vozLibro(), // a quien solo mira, las lecturas le hablan del libro (campamento 20)
});
// (474) Medir entre dos días. El módulo se pide la primera vez que alguien quiere medir.
let tramo = null, pidiendoTramo = false;
function ajustarTramo(hayDibujo) {
  $('g-medir').hidden = !hayDibujo;
  tramo?.actualizar(hayDibujo);
}
$('g-medir').addEventListener('click', async (e) => {
  if (pidiendoTramo) return;
  if (!tramo) {
    const url = new URL('./tramo.js', import.meta.url);
    url.search = new URL(import.meta.url).search;
    pidiendoTramo = true;
    try { tramo = await import(url.href); }
    catch { avisar('No se pudo abrir la medida. Toca «Medir» para volver a intentarlo.', null, true); return; }
    finally { pidiendoTramo = false; }
  }
  tramo.alternar(e.detail === 0);
});
export function pintarMercado() {
  pintarSenales();
  const host = $('lienzo');
  if (S.rango === null && S.cargado) S.rango = rangoPorDefecto();
  document.querySelectorAll('#rangos button, #dg-rangos button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.r) === S.rango)));
  const listo = S.histEstado === 'ok' && S.cargado;
  const espera = S.histEstado === 'cargando' || !S.cargado;
  host.classList.toggle('esqueleto', espera);
  $('mercado').toggleAttribute('data-espera', espera);
  if (!listo) {
    host.style.setProperty('--g-espera', `${altoPara(host.clientWidth) + 12}px`);
    host.innerHTML = S.histEstado === 'error' ? `<p class="g-vacio">${ilustracion('grafico')}El histórico de precios no está disponible ahora. Lo demás funciona igual.</p>` : '';
    $('g-lectura').textContent = S.histEstado === 'error' ? '' : 'Cargando el histórico de precios…';
    ajustarTramo(false);
    return;
  }
  anchoGrafico = host.clientWidth;
  host.dataset.ocultas = ocultas.join(' ');
  dibujarGrafico(host, $('g-lectura'), { ...datosGrafico(), tarjeta: $('g-tarjeta'), sr: $('g-sr') });
  ajustarTramo(Boolean(cuadroDe(host)));
  // Opciones: la escala logarítmica solo tiene sentido con «Todo»; la leyenda refleja lo que está oculto.
  $('g-log').hidden = S.rango !== 0;
  $('g-log').setAttribute('aria-pressed', String(escalaLog));
  document.querySelectorAll('.mercado .leyenda button[data-serie]').forEach((b) => b.setAttribute('aria-pressed', String(!ocultas.includes(b.dataset.serie))));
  if ($('d-grafico').open) pintarCompleto();
}
instalarLectura($('lienzo'));
instalarLectura($('dg-lienzo'));

// 300 · El encuadre es local al diálogo. Las fechas de sus bordes
// sirven también al ampliar el histórico o actualizar la cotización.
const deslizar = $('dg-desplazar'), comparar = $('dg-comparar'), lienzoGrande = $('dg-lienzo');
const dedos = new Map();
let encuadre, datos, recorte, par = false, gesto, bloquearClick = false, pendienteG = 0;
function periodoDe(serie, i, j) {
  const a = serie[i].fecha, b = serie[j].fecha;
  const fecha = f => fechaCorta(f) + ' ' + f.slice(0,4);
  return (a.slice(0,4) === b.slice(0,4) ? fechaCorta(a) : fecha(a)) + ' – ' + fecha(b);
}
function pintarMini(serie) {
  const camino = $('dg-mini');
  if (ocultas.includes('precio') || serie.length < 2) { camino.removeAttribute('d'); return; }
  const tramos = tramosDePrecio(serie, 112);
  const cortes = new Set(tramos.map(t => t[0]));
  const puntos = tramos.flat();
  const escala = datos.log ? Math.log : n => n;
  const valores = puntos.map(p => escala(p.p));
  const lo = Math.min(...valores), alto = Math.max(...valores) - lo || 1;
  let pos = 0;
  camino.setAttribute('d', puntos.map((p,i) => {
    while (pos < serie.length - 1 && serie[pos] !== p) pos++;
    return (cortes.has(p) ? 'M' : 'L') + (300*pos/(serie.length-1)).toFixed(1) + ' ' + (37-34*(valores[i]-lo)/alto).toFixed(1);
  }).join(''));
}
function pintarCompleto() {
  pintarSenales();
  const anterior = datos?.serie;
  datos = datosGrafico();
  const {serie, hoy, rango} = datos;
  encuadre = rangoInicial(serie, hoy, rango);
  if (recorte && anterior) {
    const a = serie.findIndex(p => p.fecha === anterior[recorte.desde].fecha);
    const b = serie.findIndex(p => p.fecha === anterior[recorte.hasta].fecha);
    if (a >= 0 && b > a) encuadre = recorte = {desde:a, hasta:b};
    else recorte = null;
  }
  lienzoGrande.dataset.ocultas = ocultas.join(' ');
  $('dg-panel').hidden = !encuadre;
  anchoCompleto = lienzoGrande.clientWidth;
  altoCompleto = lienzoGrande.clientHeight;
  pintarMini(serie);
  pintarEncuadre();
}
function pintarEncuadre() {
  const {serie} = datos;
  const sinPrecio = ocultas.includes('precio');
  const comparacion = !sinPrecio && par ? periodoAnterior(serie, encuadre) : null;
  const lectura = $('dg-par');
  const txt = comparacion ? 'Anterior · ' + periodoDe(comparacion.anterior, 0, comparacion.anterior.length - 1) + ' · ' + pct(comparacion.variacion) +
    (comparacion.huecos ? ' · Días sin cierre' : '') :
    'Faltan cierres anteriores. Prueba un periodo más corto.';
  lectura.hidden = !encuadre || !par || sinPrecio;
  lectura.classList.toggle('con-datos', !!comparacion);
  lectura.textContent = lectura.hidden ? '' : txt;
  comparar.hidden = sinPrecio;
  comparar.setAttribute('aria-pressed', String(par && !sinPrecio));
  let fechas = '';
  if (encuadre) {
    const {desde, hasta} = encuadre;
    fechas = periodoDe(serie, desde, hasta);
    const ancho = hasta - desde, max = serie.length - 1 - ancho;
    deslizar.max = String(max);
    deslizar.value = String(desde);
    deslizar.disabled = !max;
    deslizar.style.setProperty('--ventana', 100*ancho/(serie.length-1) + '%');
    deslizar.setAttribute('aria-valuetext', fechas);
    $('dg-mas').disabled = ancho <= 7;
    $('dg-menos').disabled = !max;
    for (const b of $('dg-rangos').querySelectorAll('button')) {
      b.setAttribute('aria-pressed', String(!recorte && Number(b.dataset.r) === datos.rango));
    }
  }
  const texto = fechas + (lectura.hidden ? '' : '. ' + txt);
  if ($('dg-fechas').textContent !== texto) $('dg-fechas').textContent = texto;
  dibujarGrafico(lienzoGrande, $('dg-lectura'), { ...datos, fechas, ventana:encuadre, comparacion, alto:altoCompleto,
    tarjeta:$('dg-tarjeta'), sr:$('dg-sr') });
}
function elegirVista(v) {
  if (!v || !encuadre || (encuadre.desde === v.desde && encuadre.hasta === v.hasta)) return;
  encuadre = recorte = v;
  pintarEncuadre();
}
function zoom(factor) {
  if (!encuadre) return;
  const n = datos.serie.length;
  elegirVista(encuadrar(n, encuadre, factor, encuadre.hasta === n-1 ? 1 : .5));
}
$('dg-mas').addEventListener('click', () => zoom(2));
$('dg-menos').addEventListener('click', () => zoom(.5));
comparar.addEventListener('click', () => { par = !par; pintarEncuadre(); });
deslizar.addEventListener('input', () => {
  const desde = deslizar.valueAsNumber;
  elegirVista({desde, hasta:desde + encuadre.hasta - encuadre.desde});
});
lienzoGrande.addEventListener('keydown', e => {
  if (e.altKey || e.metaKey || e.ctrlKey || !['+', '=', '-'].includes(e.key)) return;
  e.preventDefault();
  zoom(e.key === '-' ? .5 : 2);
});
function medirDedos() {
  const [a,b] = dedos.values();
  const rect = lienzoGrande.getBoundingClientRect();
  const x = ((a.x + b.x)*.5 - rect.left - 12) / Math.max(1, rect.width - 24);
  return { ancho:Math.max(8,Math.hypot(a.x-b.x,a.y-b.y)), x:Math.max(0,Math.min(1,x)) };
}
function moverDedos() {
  pendienteG = 0;
  if (!gesto || dedos.size !== 2) return;
  const ahora = medirDedos();
  elegirVista(encuadrar(datos.serie.length, gesto.encuadre, ahora.ancho / gesto.ancho, gesto.x, ahora.x));
}
lienzoGrande.addEventListener('pointerdown', e => {
  if (!dedos.size) bloquearClick = false;
  if (e.pointerType !== 'touch' || !encuadre || dedos.size >= 2) return;
  dedos.set(e.pointerId, {x:e.clientX, y:e.clientY});
  lienzoGrande.setPointerCapture(e.pointerId);
  if (dedos.size === 2) {
    bloquearClick = true;
    e.stopImmediatePropagation();
    gesto = {...medirDedos(), encuadre};
  }
}, true);
lienzoGrande.addEventListener('pointermove', e => {
  if (e.pointerType !== 'touch' || !bloquearClick) return;
  e.stopImmediatePropagation();
  if (!gesto || !dedos.has(e.pointerId)) return;
  dedos.set(e.pointerId, {x:e.clientX, y:e.clientY});
  if (!pendienteG) pendienteG = requestAnimationFrame(moverDedos);
}, true);
for (const tipo of ['pointerup','pointercancel','lostpointercapture']) {
  lienzoGrande.addEventListener(tipo, e => {
    if (!dedos.has(e.pointerId)) return;
    if (pendienteG) {
      cancelAnimationFrame(pendienteG);
      moverDedos();
    }
    dedos.delete(e.pointerId);
    gesto = null;
  }, true);
}
lienzoGrande.addEventListener('click', e => {
  if (bloquearClick && e.detail) e.stopImmediatePropagation();
}, true);
function soltarEncuadre() {
  cancelAnimationFrame(pendienteG);
  pendienteG = 0;
  dedos.clear();
  gesto = datos = encuadre = recorte = null;
  par = bloquearClick = false;
  $('dg-panel').hidden = $('dg-par').hidden = true;
  $('dg-mini').removeAttribute('d');
  $('dg-fechas').textContent = $('dg-par').textContent = '';
  deslizar.removeAttribute('aria-valuetext');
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
  soltarEncuadre();
  soltarGrafico($('dg-lienzo'));
  $('dg-tarjeta').hidden = true;
  $('dg-lectura').replaceChildren();
  $('dg-sr').replaceChildren();
  if (!document.querySelector('dialog[open]')) $('g-ampliar').focus({ preventScroll: true });
});

// Escala logarítmica y series ocultables (leyenda interactiva).
$('g-log').addEventListener('click', () => { escalaLog = !escalaLog; guardar(CLAVE_LOG, escalaLog ? '1' : ''); pintarMercado(); });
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
// La pestaña necesita dos puntos distintos desde la primera operación.
// Una cotización viva del mismo día sustituye al cierre, no lo duplica.
function hayCurvaValor() {
  if (R.nCompras < 3 || !S.cargado || S.histEstado !== 'ok' || !S.precio) return false;
  const nuevo = precioVigente() && S.historico.at(-1)?.[0] < hoyISO();
  const penultimo = S.historico.at(nuevo ? -1 : -2);
  return Boolean(penultimo && penultimo[0] >= R.items[0].fecha);
}
let anchoValor = 0;
export function pintarValor() {
  const serie = hayCurvaValor() ? serieValor(R.items, S.historico, precioVigente(), hoyISO()) : [];
  $('valor').hidden = serie.length < 2;
  if (serie.length < 2) return;
  anchoValor = $('v-lienzo').clientWidth;
  dibujarValor($('v-lienzo'), $('v-lectura'), { serie, libro: vozLibro() });
  const c = precioVigente() && costoVsPromedio(R, S.historico, S.precio, hoyISO());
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
const ajustarValor = () => { const w = $('v-lienzo').clientWidth; if (w && w !== anchoValor) pintarValor(); };
new ResizeObserver(alCuadro(ajustarValor)).observe($('v-lienzo'));
for (const id of ['rangos', 'dg-rangos']) {
  $(id).addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) { recorte = null; S.rango = Number(b.dataset.r); acomodando($('lienzo'), pintarMercado); }
  });
}
const ajustarMercado = () => { const w = $('lienzo').clientWidth; if (w && w !== anchoGrafico) pintarMercado(); };
new ResizeObserver(alCuadro(ajustarMercado)).observe($('lienzo'));

// ----------------------------------------------------- sats por dólar
// 242 · Cada día del calendario ocupa el mismo tramo de cable. Si falta un
// cierre se interrumpe la línea y el control sigue permitiendo consultar la fecha.
let curvaDolar = null, consulta = null, ultimoCable = '';
function trazarCable(puntos) {
  const tramos = [];
  for (const p of puntos) {
    if (p.corte || !tramos.length) tramos.push([]);
    tramos.at(-1).push([+(300*p.x).toFixed(2), +(70*p.y).toFixed(2)]);
  }
  // Los extremos de cada corte quedan a la vista aunque sean puntos sueltos. Entre dos tramos, puntos: ahí no hay cierre que leer.
  const trazo = tramos.map((tramo, i) => {
    const [x,y] = tramo[0], [fin] = tramo.at(-1), siguiente = tramos[i+1]?.[0];
    const hueco = siguiente ? `<path class="spd-hueco" d="M${tramo.at(-1)}L${siguiente}"/>` : '';
    if (tramo.length === 1) return `${hueco}<path class="spd-fin" d="M${x} ${y}h.01"/>`;
    const coords = tramo.join(' ');
    const marcas = tramos.length > 1 ? `<path class="spd-fin" d="M${x} ${y}h.01M${fin} ${tramo.at(-1)[1]}h.01"/>` : '';
    return `${hueco}<path class="spd-forro" d="M${coords}"/><polyline points="${coords}"/>${marcas}`;
  }).join('');
  if (trazo === ultimoCable) return;
  $('spd-trazo').innerHTML = trazo;
  ultimoCable = trazo;
}

// 464 · La cabina va por el cable hasta el día que se mira: un muelle sin rebote, con la velocidad topada para que un mes entero dure
// unos tres segundos, y un vaivén que sale de su propio arranque y su frenada. Las cifras no la esperan.
const viaje = { dia: 0, va: 0, meta: 0, giro: 0, gira: 0, antes: 0, pide: 0 };
/** La altura del cable en un día cualquiera, también entre dos cierres. */
function alturaCable(dia) {
  const {puntos} = curvaDolar, i = puntos.findIndex(p => p.dia >= dia);
  if (i < 1) return puntos.at(i).y;
  const a = puntos[i-1], b = puntos[i];
  return a.y + (b.y-a.y) * (dia-a.dia) / (b.dia-a.dia);
}
function colgarCabina() {
  const cabina = $('spd-cabina');
  cabina.style.transform = `translate(calc(${(100*viaje.dia/curvaDolar.dias).toFixed(3)}cqw - 50%),calc(${(100*alturaCable(viaje.dia)).toFixed(3)}cqh - 10.6%))`;
  cabina.firstElementChild.style.transform = viaje.giro ? `rotate(${viaje.giro.toFixed(2)}deg)` : '';
}
function viajar(ahora) {
  const v = viaje, FUERZA = 3.4, tope = curvaDolar ? curvaDolar.dias / 1.7 : 0;
  v.pide = 0;
  if (!curvaDolar) return;
  // Pasos cortos: igual de suave a 60 que a 240 cuadros por segundo.
  let falta = Math.min(.05, (ahora - v.antes) / 1000);
  v.antes = ahora;
  while (falta > 0) {
    const dt = Math.min(falta, 1/240), va = v.va, lado = Math.sign(v.meta-v.dia);
    let empuje = FUERZA*FUERZA*(v.meta-v.dia) - 2*FUERZA*v.va;
    if (empuje*lado > 1.7*tope) empuje = 1.7*tope*lado; // arranca despacio; al llegar frena lo que haga falta
    v.va = Math.min(tope, Math.max(-tope, v.va + empuje*dt));
    v.dia += v.va * dt;
    v.gira += (-46*v.giro - 5*v.gira + 7*(v.va-va)/dt * 30/curvaDolar.dias) * dt;
    v.giro = Math.min(7, Math.max(-7, v.giro + v.gira*dt));
    falta -= dt;
  }
  const llega = Math.abs(v.meta-v.dia) < .01 && Math.abs(v.va) < .05 && Math.abs(v.giro) < .06 && Math.abs(v.gira) < .4;
  if (llega) Object.assign(v, {dia: v.meta, va: 0, giro: 0, gira: 0});
  else v.pide = requestAnimationFrame(viajar);
  $('spd').toggleAttribute('data-viaja', !llega);
  colgarCabina();
}
/** Lleva la cabina a un día: con calma si se está viendo, o de una vez. */
function irAlDia(dia, calma) {
  const v = viaje;
  // Un precio nuevo a mitad del viaje no la hace saltar: sigue hacia el mismo día.
  if (v.pide && (calma || dia === v.meta)) { v.meta = dia; return; }
  v.meta = dia;
  if (calma && dia !== v.dia && !sinMovimiento()) {
    v.antes = performance.now();
    v.pide = requestAnimationFrame(viajar);
    $('spd').toggleAttribute('data-viaja', true);
    return;
  }
  cancelAnimationFrame(v.pide);
  Object.assign(v, {dia, va: 0, giro: 0, gira: 0, pide: 0});
  $('spd').removeAttribute('data-viaja');
  colgarCabina();
}
new IntersectionObserver((avisos) => $('spd').toggleAttribute('data-visible', avisos.at(-1).isIntersecting)).observe($('spd'));

/** Lo que se lee del día elegido. `calma`: la cabina viaja hasta él. */
function leerCable(calma) {
  if (!curvaDolar) return;
  const {dias,puntos} = curvaDolar, inicio = puntos[0];
  const control = $('spd-dia'), i = control.valueAsNumber;
  const dato = puntos.find(p=>p.dia===i);
  const fecha = dato?.fecha ?? new Date(Date.parse(inicio.fecha) + i * 864e5).toISOString().slice(0,10);
  const ahora = i === dias;
  consulta = ahora ? null : fecha;
  const valor = dato ? entero(dato.spd) : '—';
  const viejo = S.viejo || S.errorPrecio;
  const guardada = ahora && viejo;
  const cuando = ahora ? (guardada ? `Sin actualizar, ${fechaLarga(fecha)}` : 'Hoy') : fechaCorta(fecha);
  const etiqueta = ahora ? cuando : `${fechaLarga(fecha)}, ${dato ? 'cierre UTC' : 'sin cierre'}`;
  // La resta compara los dos números enteros que la persona puede leer.
  const diferencia = !ahora && dato && !viejo ? Math.round(puntos.at(-1).spd) - Math.round(dato.spd) : null;
  const cuantos = entero(Math.abs(diferencia ?? 0));
  const unidad = Math.abs(diferencia) === 1 ? 'sat' : 'sats';
  const voz = diferencia == null ? '' : diferencia === 0 ? '. Hoy la misma cantidad' :
    `. Hoy ${cuantos} ${unidad} ${diferencia > 0 ? 'más' : 'menos'}`;
  const comparacion = diferencia == null ? 'Cierre UTC' : diferencia === 0 ? 'Igual que hoy' :
    `Hoy ${diferencia > 0 ? '+' : '−'}${cuantos} ${unidad}`;
  control.setAttribute('aria-valuetext', dato ? `${etiqueta}, ${valor} sats por dólar${voz}` : etiqueta);
  $('spd-v').textContent = valor;
  $('spd-v').nextElementSibling.hidden = !dato;
  const cambio = ahora ? (dato.spd/inicio.spd-1)*100 : 0;
  $('spd-dato').textContent = guardada ? usd0(S.precio) : ahora ? pct(cambio) : cuando;
  $('spd-cuando').textContent = guardada ? 'Sin actualizar' : ahora ? `en ${dias} días` : dato ? comparacion : 'Sin cierre';
  $('spd').toggleAttribute('data-consulta',!ahora);
  $('spd-cabina').toggleAttribute('hidden', !dato);
  const pista = control.parentElement;
  pista.style.setProperty('--dia', `${100*i/dias}%`);
  if (dato) pista.style.setProperty('--altura', `${100*dato.y}`);
  irAlDia(i, dato && calma === true);
}

$('spd-dia').addEventListener('input', () => leerCable(true));
$('spd-hoy').addEventListener('click', () => {
  const control = $('spd-dia');
  control.value = control.max;
  leerCable(true);
  control.focus({preventScroll:true});
});

export function pintarSatsDolar() {
  const viejo = S.viejo || S.errorPrecio;
  const instante = viejo && Number.isFinite(S.precioTs) && S.precioTs > 0 ? Math.min(S.precioTs, Date.now()) : Date.now();
  const hasta = new Date(instante).toISOString().slice(0,10);
  const serie = serieSatsPorDolar(S.historico, S.precio, 30, hasta);
  const ver = S.cargado && serie != null;
  $('spd').hidden = !ver;
  if (!ver) { curvaDolar = consulta = null; return; }
  curvaDolar = perfilDolar(serie);
  const {dias,puntos} = curvaDolar, inicio = puntos[0], hoy = puntos.at(-1).spd;
  const cambio = (hoy / inicio.spd - 1) * 100;
  const actual = viejo ? fechaCorta(hasta) : 'Hoy';
  const resumen = Math.abs(cambio) < 0.5
    ? `Casi igual que hace ${dias} días (${entero(inicio.spd)} sats).`
    : `Hace ${dias} días eran ${entero(inicio.spd)} sats: hoy son un ${Math.abs(cambio).toFixed(1)}% ${cambio > 0 ? 'más' : 'menos'}.`;
  $('spd-t').textContent = viejo ? `Última cotización del ${fechaLarga(hasta)}, sin actualizar.` : resumen;
  $('spd-inicio').textContent = `${fechaCorta(inicio.fecha)} · ${entero(inicio.spd)}`;
  $('spd-hoy').textContent = `${actual} · ${entero(hoy)}`;
  const faltan = dias + 1 - puntos.length;
  const hueco = !faltan ? '' : faltan === 1 ? '. Un día sin cierre.' : `. ${faltan} días sin cierre.`;
  const periodo = viejo ? `hasta el ${fechaLarga(hasta)}, sin actualizar` : `en los últimos ${dias} días`;
  $('spd-l').setAttribute('aria-label', `Sats por dólar ${periodo}: de ${entero(inicio.spd)} a ${entero(hoy)}${hueco}`);
  trazarCable(puntos);
  const control = $('spd-dia');
  control.max = String(dias);
  const i = consulta ? Math.round((Date.parse(consulta)-Date.parse(inicio.fecha))/864e5) : dias;
  control.value = String(i < 0 || i > dias ? dias : i);
  leerCable();
}

// ----------------------------------------------------- vistas: Precio, Valor, Costo promedio y Sats
// Un selector decide qué gráfico se ve (los demás se ocultan con CSS: `.cuerpo[data-vista]`); solo salen las vistas con datos.
const CLAVE_VISTA = 'libro.grafico.vista';
let vista = leer(CLAVE_VISTA) ?? 'precio';
const disponibles = () => ({
  precio: true,
  valor: hayCurvaValor(),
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

// (483) Los cuatro gráficos juntos, en la computadora. El módulo se pide la primera vez que se abre.
let vistazo = null;
$('vz-abrir').addEventListener('click', async () => {
  if (!vistazo) {
    const url = new URL('./vistazo.js', import.meta.url);
    url.search = new URL(import.meta.url).search;
    try { vistazo = await import(url.href); }
    catch { avisar('No se pudieron abrir los cuatro gráficos. Vuelve a tocar el botón.', null, true); return; }
  }
  vistazo.abrir();
});

// Las cotizaciones cambian también fuera de Gráficos. Conservar sólo la
// invalidación, nunca una copia del saldo, y dibujar al entrar con ancho real.
let pendiente = false;
export function actualizarGraficos() {
  const tab = $('principal').dataset.pestana;
  pendiente = Boolean(tab && tab !== 'graficos' && !$('d-grafico').open);
  if (pendiente) return;
  const volver=anclarPuesto();
  pintarSatsDolar();
  actualizarBalanza(R.anios,S.usuario,S.rol);
  pintarVistas();
  pintarCurvasVisibles();
  vistazo?.actualizar();
  volver?.();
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
  // (647) «Valor» espera el histórico: su sitio está desde el principio, y al llegar no corre a los demás de debajo del dedo.
  const espera = !d.valor && S.histEstado === 'cargando' && R.nCompras >= 3;
  document.querySelectorAll('#vistas button[data-vista]').forEach((b) => { b.disabled = espera && b.dataset.vista === 'valor'; b.hidden = !d[b.dataset.vista] && !b.disabled; b.setAttribute('aria-pressed', String(b.dataset.vista === vista)); });
  $('vz-abrir').hidden = !d.valor || $('vistas').hidden;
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
const ajustarCosto = () => { const w = $('c-lienzo').clientWidth; if (w && w !== anchoCosto) pintarCosto(); };
const ajustarSats = () => { const w = $('s-lienzo').clientWidth; if (w && w !== anchoSats) pintarSatsAcum(); };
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
