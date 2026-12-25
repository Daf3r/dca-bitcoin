// La cubierta y el cambio de unidad deben funcionar desde la primera cifra.
import './privacidad.js';
import { textoMeta, btc, enPupusas, numeroBonito, TEXTO_BONITO, entero, etapaAnterior, fechaLarga, haceCuanto, hoyISO, hora, pct, serieValor, usd, usd0, usdSigno, usdSignoCorto, importeVisible, variacionDelDia } from './calculos-portada.js';
import { avisar, cancelarVista, esperarVista } from './avisar.js';
import { ico } from './iconos.js';
import { dual, miniLinea } from './cifras.js';
import { pintarToca } from './cadencia.js';
import { pintarOdometro } from './odometro.js';
import { $, R, S, ajustarRol, esAdmin, avisoPrecio, precioVigente, adelantarResumen, quienAnota, vozLibro, rutaCercana } from './estado.js';
import { dejarPintar, modoCalle, tallerCalle } from './movimiento.js';
import { adelantarDetalles, adelantarHistorico, primerasLecturas } from './apertura.js';

/**
 * La voz de la página (campamento 17): a quien solo mira se le habla «del libro» y no de «tu» saldo. Los textos fijos de la página
 * llevan su otra forma en `data-libro` (y `data-libro-aria` para su `aria-label`); aquí se elige cuál se ve. El dueño ve lo de siempre.
 */
let vozPintada = null;
export function pintarTextos(libro) {
  if (vozPintada === libro) return false;
  vozPintada = libro;
  for (const el of document.querySelectorAll('[data-libro]')) {
    el.dataset.yo ??= el.textContent;
    const texto = libro ? el.dataset.libro : el.dataset.yo;
    if (el.textContent !== texto) el.textContent = texto;
  }
  for (const el of document.querySelectorAll('[data-libro-aria]')) {
    el.dataset.yoAria ??= el.getAttribute('aria-label') ?? '';
    const etiqueta = libro ? el.dataset.libroAria : el.dataset.yoAria;
    if (el.getAttribute('aria-label') !== etiqueta) el.setAttribute('aria-label', etiqueta);
  }
  document.documentElement.dataset.voz = libro ? 'libro' : 'yo';
  return true;
}

/** El texto de la mini-cabecera: el saldo en la unidad que elegiste y el precio de BTC. */
export function pintarMinicab() {
  const u = unidadVista();
  const hay = S.cargado && R.n && !(S.errorCarga && !R.n);
  const saldo = hay ? `${fmtUnidad[u](valorSaldo(u))} ${ETIQUETA_UNIDAD[u]}` : '';
  const precio = S.precio ? usd0(S.precio) : '';
  $('minicab-saldo').textContent = saldo;
  const mini = $('minicab-precio');
  mini.textContent = precio;
  if (precio && avisoPrecio()) {
    const etiqueta = document.createElement('small');
    etiqueta.textContent = 'BTC anterior ';
    mini.prepend(etiqueta);
  }
  // Altímetro: una regla diminuta entre la etapa anterior y la siguiente, con tu punto (el mismo avance que el anillo de «Próxima etapa»).
  const alt = $('minicab-alt');
  alt.hidden = !hay;
  if (hay) {
    const a = etapaAnterior(R.sats), b = R.etapa;
    alt.style.setProperty('--p', String(Math.max(0, Math.min(1, b > a ? (R.sats - a) / (b - a) : 0)).toFixed(3)));
  }
}

export function pintarPrecio() {
  const aviso = avisoPrecio();
  const estado = S.precio ? (aviso ? 'viejo' : 'vivo') : S.errorPrecio ? 'error' : 'cargando';
  const tarjeta = $('cotizacion'), precio = $('precio'), meta = $('precio-meta');
  const cambio = tarjeta.dataset.estado !== estado;
  if (cambio) tarjeta.dataset.estado = estado;
  // Conservar la cifra de apertura. Si solo cambia el tiempo transcurrido,
  // no volver a formar la etiqueta, su fuente ni el separador.
  if (estado === 'error') {
    if (cambio) precio.innerHTML = `${ico('zopilote')}<span class="sr">—</span>`;
  } else {
    const cifra = S.precio ? usd0(S.precio) : '—';
    if (cambio || precio.textContent !== cifra) precio.textContent = cifra;
  }
  if (estado === 'vivo') {
    if (cambio || !meta.querySelector('.cot-hace')) {
      const fuente = document.createElement('span'), sep = document.createElement('span'), hace = document.createElement('span');
      fuente.className = 'cot-fuente';
      sep.className = 'cot-sep'; sep.textContent = ' · ';
      hace.className = 'cot-hace';
      meta.replaceChildren(fuente, sep, hace);
    }
    const tiempo = haceCuanto(S.precioTs);
    if (meta.firstChild.textContent !== S.fuente) meta.firstChild.textContent = S.fuente;
    if (meta.lastChild.textContent !== tiempo) meta.lastChild.textContent = tiempo;
  } else {
    const texto = estado === 'viejo' ? (aviso === 'Sin actualizar' ? `sin actualizar desde las ${hora(S.precioTs)}` : `${aviso} · ${hora(S.precioTs)}`) :
      estado === 'error' ? 'El mensajero no ha llegado' : 'consultando…';
    if (meta.textContent !== texto) meta.textContent = texto;
  }
  // El reloj de la cabecera avanza aunque no haya cambiado el precio.
  // El indicador de dólares debe seguir también las pérdidas de conexión.
  if (cambio && unidadPintada === 'usd') etiquetaUnidad();
  if (cambio && S.cargado) pintarMinicab();
  const v = estado === 'vivo' ? variacionDelDia(S.historico, S.precio) : null;
  const el24 = $('precio-24');
  if (!v) {
    if (!el24.hidden) {
      el24.hidden = true;
      el24.replaceChildren();
      delete el24.dataset.tono;
    }
    return;
  }
  const tono = Math.abs(v.pct) < 0.05 ? '' : v.pct > 0 ? 'sube' : 'baja';
  const texto = ` ${pct(v.pct)} vs ayer`;
  if (!el24.hidden && el24.dataset.tono === tono && el24.lastChild?.textContent === texto) return;
  el24.hidden = false;
  el24.dataset.tono = tono;
  el24.innerHTML = tono ? `${ico(tono)}<span class="sr">${tono}</span>` : '•';
  el24.append(texto);
}

/**
 * Saldo grande: un odómetro (odometro.js) con cifras tabulares; nada se mide en JS. La cifra final reserva el ancho de cada
 * dígito en flujo normal, así que el saldo nunca queda invisible. Si la animación no puede correr (movimiento reducido,
 * pestaña oculta), se ve la cifra final directamente.
 */
function pintarCifraGrande(el, desde, hasta, ms = 1400, fmt = entero) {
  const final = fmt(hasta);
  // Caracteres en ancho de dígito tabular: dígito = 1, separador ≈ 0.31 (0.18 em / 0.575 em).
  el.style.setProperty('--n', (final.replace(/\D/g, '').length + final.replace(/\d/g, '').length * 0.31).toFixed(2));
  el.style.setProperty('--a', anchoCifra(final).toFixed(3)); // lo que mide en em (campamento 20: el CSS le deja sitio a la unidad)
  pintarOdometro(el, desde, hasta, fmt, { ms });
}
// Lo que mide cada carácter de la cifra grande en em (Bricolage 300 con su `letter-spacing`; en el saldo los dígitos son
// proporcionales: el «1» es estrecho). Es una tabla, no una medida de la página: con ella el CSS sabe cuánto ocupa la cifra final.
const ANCHO_CIFRA = { 0: 0.608, 1: 0.25, 2: 0.536, 3: 0.557, 4: 0.56, 5: 0.549, 6: 0.595, 7: 0.478, 8: 0.601, 9: 0.588, ',': 0.097, '.': 0.154, $: 0.576 };
export const anchoCifra = (t) => [...t].reduce((a, c) => a + (ANCHO_CIFRA[c] ?? 0.62), 0);
// Lo que mide la unidad (con su «⇄», y el punto «en vivo» en dólares), en em de su propia letra.
const ANCHO_UNIDAD = { sats: 2.45, btc: 2.67, usd: 3.36 };

// El saldo se puede ver en sats, en BTC o en dólares (toque en la cifra, en ese orden); se recuerda por dispositivo.
// En dólares es lo que vale hoy y cambia con el precio en vivo; sin precio se queda en sats.
const CLAVE_UNIDAD = 'libro.unidad';
const UNIDADES = ['sats', 'btc', 'usd'];
const leerUnidad = () => { try { const u = localStorage.getItem(CLAVE_UNIDAD); return UNIDADES.includes(u) ? u : 'sats'; } catch { return 'sats'; } };
let unidad = leerUnidad();
/** La unidad que se ve de verdad: «usd» necesita precio. */
const unidadVista = () => (unidad === 'usd' && R.valor == null ? 'sats' : unidad);
const fmtUnidad = { sats: entero, btc, usd };
const valorSaldo = (u) => (u === 'usd' ? R.valor : R.sats);
const siguienteUnidad = (u) => u === 'sats' ? 'btc' : u === 'btc' && R.valor != null ? 'usd' : 'sats';
const ETIQUETA_UNIDAD = { sats: 'sats', btc: 'BTC', usd: 'USD' };
let mostrado = null; // lo que muestra la cifra grande, en la unidad `unidadPintada`
let unidadPintada = null;
let valorMostrado = null; // el valor en dólares de la línea de abajo
function etiquetaUnidad() {
  const u = unidadVista();
  if ($('s-unidad').textContent !== ETIQUETA_UNIDAD[u]) $('s-unidad').textContent = ETIQUETA_UNIDAD[u];
  const sig = siguienteUnidad(u);
  const vivo = u === 'usd' && S.precio && !avisoPrecio();
  $('s-unidad').dataset.vivo = vivo ? '1' : '';
  $('s-saldo-v').style.setProperty('--u-em', String(ANCHO_UNIDAD[u]));
  const precio = u !== 'usd' ? '' : vivo ? ' en dólares, al precio en vivo' : ' en dólares, con el último precio disponible';
  const ayuda = `${vozLibro() ? 'Saldo del libro' : 'Tu saldo'}${precio}. Toca para verlo en ${sig === 'usd' ? 'dólares' : ETIQUETA_UNIDAD[sig]}.`;
  if ($('s-saldo-ayuda').textContent !== ayuda) $('s-saldo-ayuda').textContent = ayuda;
}
// Huevo de pascua (idea 28): siete toques seguidos en el saldo y el libro dice cuántas pupusas son (a $0.75, solo es una cuenta curiosa).
let toquesSeguidos = 0, ultimoToque = 0;
function contarToque() {
  const ahora = Date.now();
  toquesSeguidos = ahora - ultimoToque < 1500 ? toquesSeguidos + 1 : 1;
  ultimoToque = ahora;
  if (toquesSeguidos < 7) return;
  toquesSeguidos = 0;
  const n = R.valor != null ? enPupusas(R.valor) : null;
  if (n != null) avisar(`${vozLibro() ? 'El saldo del libro' : 'Tu saldo'} equivale a unas ${entero(n)} pupusas, a $0.75 cada una.`, null, true, { ms: 5000 });
}
function alternarUnidad() {
  if (mostrado === null) return; // También cubre la tecla U mientras se abre el libro.
  contarToque();
  unidad = siguienteUnidad(unidadVista());
  try { localStorage.setItem(CLAVE_UNIDAD, unidad); } catch { /* sin almacenamiento: vale para esta visita */ }
  if ((S.cargado || R.n) && !(S.errorCarga && !R.n)) {
    const u = unidadVista();
    pintarCifraGrande($('s-sats'), null, valorSaldo(u), 0, fmtUnidad[u]);
    mostrado = valorSaldo(u);
    unidadPintada = u;
    pintarMinicab();
    pintarLinea();
  }
  etiquetaUnidad();
  pintarBonito();
}
$('s-saldo-v').addEventListener('click', alternarUnidad);
$('s-saldo-v').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); alternarUnidad(); } });
export function pintarSaldo(desde) {
  const el = $('s-sats');
  if (!S.cargado && !R.n) return;
  if (S.errorCarga && !R.n) {
    el.textContent = '—';
    $('s-saldo-v').inert = true;
    $('s-unidad').textContent = '';
    mostrado = null;
    unidadPintada = null;
    $('s-valor').textContent = vozLibro() ? 'No se pudieron cargar las compras.' : 'No se pudieron cargar tus compras.';
    return;
  }
  const u = unidadVista();
  const valor = valorSaldo(u);
  if (mostrado !== valor || unidadPintada !== u) {
    if (mostrado === null) { pintarCifraGrande(el, 0, valor, 2000, fmtUnidad[u]); marcarSaldo(); } // la primera vez, sube desde cero
    else if (unidadPintada !== u) pintarCifraGrande(el, null, valor, 0, fmtUnidad[u]); // cambió la unidad: sin conteo
    else pintarCifraGrande(el, (u === 'sats' ? desde : null) ?? mostrado, valor, u === 'usd' ? 900 : 1400, fmtUnidad[u]);
    mostrado = valor;
    unidadPintada = u;
  }
  etiquetaUnidad();
  if ($('s-saldo-v').inert) $('s-saldo-v').inert = false;
  pintarBonito();
  pintarLinea();
  pintarProx();
  pintarDatosEscena();
}
/**
 * (Campamento 24) Una marca en la línea de tiempo de la página cuando el saldo ya está pintado con su cifra real (el conteo del odómetro
 * empieza ahí, con cualquier nivel de efectos): «Medir este aparato» la lee. Una vez por carga; el fotograma siguiente al pintado.
 */
let saldoMarcado = false;
function marcarSaldo() {
  if (saldoMarcado) return;
  saldoMarcado = true;
  requestAnimationFrame(() => setTimeout(() => { try { performance.mark('libro:saldo'); } catch { /* sin la API: no hay medida */ } }, 0));
}
/** «Número bonito» (idea 41): solo con el saldo en sats y mientras el número lo sea. */
function pintarBonito() {
  const razon = unidadVista() === 'sats' && R.nCompras ? numeroBonito(R.sats) : null;
  const chip = $('s-bonito');
  chip.hidden = !razon;
  chip.textContent = razon ? TEXTO_BONITO[razon] : '';
  document.querySelector('.saldo').toggleAttribute('data-bonito', Boolean(razon));
}

/** La línea bajo el saldo: lo que valen tus sats (con su propio odómetro) y la ganancia, con formas cortas en pantallas muy pequeñas. */
let resumenMostrado;
export function pintarLinea() {
  const linea = $('s-valor');
  const libro = vozLibro(); // a quien solo mira se le habla del libro, no de «ti» (campamento 17)
  if (!R.n) { linea.textContent = libro ? 'La montaña espera: el libro aún no tiene compras.' : 'Tu montaña te espera. Anota tu primera compra para empezar a subir.'; return; }
  // Saldo en cero tras vender todo (idea 50): estás en el campamento base y el bosque sigue en pie.
  if (R.sats === 0 && R.nCompras) { linea.textContent = libro ? 'El libro volvió al campamento base. Sus pinos siguen aquí.' : 'Volviste al campamento base. Tus pinos siguen aquí.'; return; }
  if (R.valor == null) {
    const otra = unidadVista() === 'btc' ? `${entero(R.sats)} sats` : `${btc(R.sats)} BTC`;
    linea.textContent = `${otra} · ${R.nVentas ? 'inversión neta' : libro ? 'se invirtieron' : 'invertiste'} ${usd(R.inv)}`;
    return;
  }
  // (Campamento 20) El renglón va en piezas que no se parten por dentro: «valen $X», «· píldora» y «· ya realizaste $Y». El CSS
  // (`.saldo-d:has(> .sd-v)`) las acomoda en una fila que se envuelve y esconde el «·» de la pieza que empieza un renglón: nada queda
  // colgando y el monto nunca se separa de su texto. El `textContent` de `#s-valor` es el mismo de siempre.
  // El histórico puede llegar después de la cotización y cambiar la
  // gráfica aunque ni un dígito de la ganancia haya cambiado.
  const clave = [unidadVista(), R.sats, R.valor, R.gan, R.pct, R.nVentas, R.realizada, libro].join('/');
  const anterior = linea.querySelector('.sd-gan');
  if (anterior && clave === resumenMostrado) {
    actualizarMini(anterior, libro);
    return;
  }
  resumenMostrado = clave;
  const pieza = (clase) => { const e = document.createElement('span'); e.className = clase; return e; };
  const sep = () => { const i = document.createElement('i'); i.className = 'sd-sep'; i.textContent = ' · '; return i; };
  const v = pieza('sd-v');
  const b = document.createElement('b');
  if (unidadVista() === 'usd') {
    b.textContent = `${entero(R.sats)} sats`; // el saldo grande ya dice cuánto vale: aquí, cuántos sats son
    v.append(b);
  } else {
    pintarOdometro(b, valorMostrado != null && valorMostrado !== R.valor ? valorMostrado : null, R.valor, usd, { ms: 900 });
    v.append('valen ', b);
  }
  linea.replaceChildren(v);
  valorMostrado = R.valor;
  const gan = document.createElement('span');
  const visible = importeVisible(R.gan);
  gan.dataset.tono = !visible ? '' : visible > 0 ? 'sube' : 'baja';
  dual(gan, usdSigno(visible), usdSignoCorto(visible));
  if (R.pct != null) gan.append(` (${pct(R.pct)})`);
  // Tinta neutra (campamento 17): la flechita y el signo dicen si va arriba o abajo; el color es opcional («Tu cuenta»).
  if (visible) gan.insertAdjacentHTML('afterbegin', ico(gan.dataset.tono));
  // La ganancia y su mini línea van juntas en una píldora (`.sd-gan`); en el teléfono bajan a su propia línea (el «·» se esconde).
  const grupo = pieza('sd-gan');
  grupo.append(gan);
  const g = pieza('sd-g');
  g.append(sep(), grupo);
  linea.append(g);
  // Lo realizado solo se enseña si pesa algo: una comisión de red de unos sats (un «gasto») deja −$0.01 y eso en la cabecera solo confunde.
  // La tarjeta «Ganancia» y el Historial siguen diciendo la cifra exacta.
  if (R.nVentas && Math.abs(R.realizada) >= 1) {
    const real = document.createElement('span');
    real.dataset.tono = R.realizada >= 0 ? 'sube' : 'baja';
    dual(real, usdSigno(R.realizada), usdSignoCorto(R.realizada));
    const t = pieza('sd-rt'); // «ya realizaste −$0.01»: el monto va siempre pegado a su texto
    t.append(libro ? 'ya se realizaron ' : 'ya realizaste ', real);
    const r = pieza('sd-r');
    r.append(sep(), t);
    linea.append(r);
  }
  actualizarMini(grupo, libro);
}

function actualizarMini(grupo, libro) {
  const anterior = grupo.querySelector('.mini');
  // Mini línea del valor de tu saldo en los últimos 30 días (solo con histórico; en pantallas muy pequeñas se oculta).
  if (R.nCompras >= 3 && S.histEstado === 'ok' && S.precio) {
    const serie = serieValor(R.items, S.historico, precioVigente(), hoyISO()).slice(-30);
    const mini = miniLinea(serie.map((d) => d.valor), serie.length ? `Valor ${libro ? 'del saldo' : 'de tu saldo'} en los últimos ${serie.length} registros, hasta el ${fechaLarga(serie.at(-1).fecha)}: de ${usd0(serie[0].valor)} a ${usd0(serie.at(-1).valor)}` : '');
    if (mini) {
      if (!anterior) grupo.append(mini);
      else if (!anterior.isEqualNode(mini)) anterior.replaceWith(mini);
      return;
    }
  }
  anterior?.remove();
}

// WebKit puede conservar una precarga fallida tras location.reload().
// Solo al pulsar «Recargar» se vuelven a pedir los archivos afectados.
let archivosPendientes, recuperando = false;
function ofrecerRecarga(texto = 'El libro no terminó de cargar.') {
  if (!recuperando) avisar(texto, recuperarLibro, false, { etiqueta:'Recargar' });
}
async function recuperarLibro() {
  if (recuperando) return;
  recuperando = true;
  const control = new AbortController();
  const limite = setTimeout(() => control.abort(), 8000);
  avisar('Recuperando el libro…', null, true, { ms:8000 });
  try {
    await Promise.all([...archivosPendientes].map(async url => {
      const r = await fetch(url, { cache:'reload', mode:'same-origin', signal:control.signal });
      // Un archivo retirado en una actualización necesita el HTML nuevo.
      if (r.status >= 500) throw new Error('Archivo no disponible');
      await r.arrayBuffer();
    }));
    location.reload();
  } catch {
    control.abort();
    recuperando = false;
    ofrecerRecarga('Sigue sin cargar. Revisa la conexión.');
  } finally { clearTimeout(limite); }
}

// 432 · Una descarga puede seguir pendiente sin emitir load ni error.
// El libro sigue abriendo en segundo plano. Solo el lector puede recargar.
function ofrecerSalida(principal, signal) {
  const boton = $('aviso-btn');
  let accion;
  const mostrar = () => {
    if (!principal.inert || document.documentElement.hasAttribute('data-tv')) return;
    if (document.hidden) {
      document.addEventListener('visibilitychange', mostrar, { once: true, signal });
      return;
    }
    const cubierta = $('d-privado');
    if (cubierta.open) {
      cubierta.addEventListener('close', mostrar, { once: true, signal });
      return;
    }
    if (!$('aviso').hidden) return;
    avisar('Abriendo el libro…', () => {
      if (signal.aborted || !principal.inert) return;
      cancelarVista();
      location.reload();
    }, false, { etiqueta: 'Recargar', sello: 'invita' });
    accion = boton.onclick;
  };
  const demora = setTimeout(mostrar, 15000);
  signal.addEventListener('abort', () => {
    clearTimeout(demora);
    // Si falló habrá un aviso propio. Conservar también cualquier otro
    // mensaje que haya tomado el lugar del botón durante la espera.
    if (!accion || boton.onclick !== accion || principal.inert) return;
    const teniaFoco = document.activeElement === boton;
    avisar('');
    if (teniaFoco) principal.focus({ preventScroll: true });
  }, { once: true });
}

function vigilarApertura(app) {
  const fallos = new Set();
  const escucha = new AbortController();
  ofrecerSalida($('principal'), escucha.signal);
  const comprobar = () => {
    escucha.abort();
    // Un módulo incompleto puede emitir «load» sin activar el libro.
    if (!$('principal').inert) return;
    archivosPendientes = fallos.size ? fallos : new Set([app.src]);
    cancelarVista();
    ofrecerRecarga();
  };
  const marcarFallo = url => { fallos.add(url); comprobar(); };
  window.addEventListener('error', e => {
    if (e.target.rel === 'modulepreload') fallos.add(e.target.href);
    // En WebKit un archivo truncado puede dar solo un error de sintaxis
    // en la ventana, sin notificar carga ni fallo al elemento script.
    if (!app.isConnected || e.error?.name !== 'SyntaxError' || !e.filename) return;
    const enlaces = document.head.querySelectorAll('link[rel="modulepreload"]');
    if (app.src === e.filename || [...enlaces].some(l => l.href === e.filename)) {
      marcarFallo(e.filename);
    }
  }, { capture:true, signal:escucha.signal });
  for (const tipo of ['load','error']) app.addEventListener(tipo, comprobar, { signal:escucha.signal });
  return marcarFallo;
}

// La primera cifra puede aparecer antes de que se dibujen las paradas.
// Solo observar el detalle si se pidió durante ese intervalo.
function solicitarMeta() {
  if (archivosPendientes) { ofrecerRecarga(); return; }
  const tramo = $('tramo');
  const abrirMeta = () => tramo.dispatchEvent(new Event('libro:abrir-meta'));
  if (!tramo.hidden) { abrirMeta(); return; }
  esperarVista('la meta', signal => new Promise(fin => {
    const observador = new MutationObserver(() => fin());
    observador.observe(tramo, { attributes:true, attributeFilter:['hidden'] });
    signal.addEventListener('abort', () => observador.disconnect());
  }), () => {
    if (!S.errorCarga && esAdmin() && $('prox').firstElementChild && !tramo.hidden) abrirMeta();
  });
}

// 201 · El siguiente tramo cabe en el mismo renglón. El botón se conserva
// durante las actualizaciones para no perder el foco al cambiar el precio.
function pintarProx() {
  const el = $('prox');
  if (S.rol && vozLibro()) {
    el.textContent = R.n ? `Lo anota ${quienAnota() ?? 'quien lleva el libro'}` : '';
    return;
  }
  const parada=rutaCercana().paradas[0];
  const hasta=parada?.m ?? R.etapa, desde=parada?.desde ?? R.etapaPrev;
  const faltan=hasta-R.sats;
  if (!esAdmin() || !R.nCompras || !(faltan > 0)) { el.textContent = ''; return; }
  let boton = el.querySelector('button');
  if (!boton) {
    boton = document.createElement('button');
    boton.type = 'button';
    boton.setAttribute('aria-controls','t-progreso');
    boton.addEventListener('click', solicitarMeta);
    el.replaceChildren(boton);
  }
  const txt = `${faltan === 1 ? 'Falta' : 'Faltan'} ${entero(faltan)} ${faltan === 1 ? 'sat' : 'sats'} para ${textoMeta(hasta,false)}`;
  if (boton.textContent !== txt) boton.textContent = txt;
  const tramo = (R.sats-desde)/(hasta-desde);
  boton.style.setProperty('--tramo', String(Math.max(0, Math.min(1, tramo))));
}

/**
 * Bajo el saldo, en pantallas anchas (el CSS los oculta en las demás): tu costo promedio, tu racha y cuántas compras llevas.
 * Solo datos que ya están en los reportes, para que esa zona del cielo no quede vacía. Desde 3 compras.
 */
function pintarDatosEscena() {
  const atajos = $('esc-datos');
  if (!S.cargado || !(R.nCompras >= 3)) { atajos.hidden = true; return; }
  $('esc-prom').parentElement.hidden = !(R.promedio > 0);
  $('esc-prom').textContent = R.promedio > 0 ? usd0(R.promedio) : '';
  $('esc-racha').textContent = `${entero(R.racha)} ${R.paso === 2 ? (R.racha === 1 ? 'quincena' : 'quincenas') : R.racha === 1 ? 'semana' : 'semanas'}`;
  $('esc-compras').textContent = entero(R.nCompras);
  atajos.hidden = false;
}

// El resto de la interfaz es la misma página, con las mismas URL versionadas.
// Las precargas del paisaje y de los diálogos esperan al primer fotograma
// del saldo. Si se demora una consulta, el menú y los reintentos siguen
// disponibles sin depender de ella.
function abrirLibro(plantilla) {
  if (!plantilla) return;
  pintarTextos(vozLibro()); // La pista local cubre también una red lenta.
  let portada;
  async function continuar() {
    if (!plantilla.isConnected) return;
    clearTimeout(limite);
    // Pedir primero los estilos. El resto de las precargas puede compartir
    // la cola con el primer gesto sin clonar ni insertar cien enlaces juntos.
    const contenido = plantilla.content;
    const app = contenido.querySelector('script').cloneNode(true);
    const estilos = contenido.querySelector('link[rel="stylesheet"]');
    plantilla.remove();
    const marcarFallo = vigilarApertura(app);
    const lista = new Promise((fin) => {
      estilos.addEventListener('load', () => {
        // WebKit puede dar por buena una respuesta interrumpida. Comprobar
        // la última regla antes de activar la hoja evita recalcular el diseño.
        const reglas = estilos.sheet?.cssRules;
        if (!reglas?.[reglas.length - 1]?.style?.getPropertyValue('--fin-estilos')) {
          fin(false);
          return;
        }
        // Al cambiar el atributo media del enlace, WebKit puede volver a
        // descargar la hoja y dejar un instante el libro sin estilos.
        // Activar directamente las reglas que ya llegaron.
        const medios = estilos.sheet?.media;
        if (medios) medios.mediaText = 'all';
        else estilos.removeAttribute('media');
        $('estilos-inicio')?.remove(); // la hoja completa contiene la apertura
        fin(true);
      }, { once: true });
      estilos.addEventListener('error', () => fin(false), { once: true });
    });
    // Mantener la cubierta mientras llega la hoja completa. Si las dos
    // se aplican a la vez, el navegador calcula toda la cabecera al llegar
    // styles.css y de nuevo al quitar inicio.css en el siguiente turno.
    estilos.media = 'not all';
    estilos.fetchPriority = 'high';
    document.head.append(estilos);
    // La hoja grande ya está en camino. Dejar que se vea la cifra
    // antes de pedir los módulos del paisaje y del resto del libro.
    if (saldoMarcado && !document.hidden) await dejarPintar();
    const enlaces = [...contenido.querySelectorAll('link[rel="modulepreload"]')];
    // La calle puede ir llegando mientras entra el libro. Solo se
    // montará al terminar el paisaje, tras consultar de nuevo el turno.
    const host = $('montana');
    if (host && !document.hidden && !document.documentElement.hasAttribute('data-discreto')) {
      const modo = modoCalle(host);
      if (modo !== 'fuera') tallerCalle(modo).pendiente.catch(() => {}); // Quedan los vecinos del SVG.
    }
    if (portada && !document.hidden && !document.documentElement.matches('[data-tv],[data-discreto]')) {
      const valle = contenido.querySelector('link[href^="/valle-inicial.js"]');
      const ultima = enlaces.indexOf(valle);
      document.head.append(...enlaces.splice(0, ultima + 1));
      adelantarHistorico(R.items[0]?.fecha);
      // No detener la descarga del resto si falta algún detalle del paisaje.
      const relevo = lista.then(async ok => {
        if (ok) await dejarPintar();
        return ok;
      });
      Promise.all([import(valle.href), adelantarDetalles(), relevo]).then(([modulo, detalles, conEstilos]) => {
        if (!detalles || !conEstilos) return;
        const dibujar = () => modulo.adelantarValle(portada.yo, portada.compras, detalles);
        // El rato libre dice cuándo empezar; el dibujo va en su propio turno. Dentro del callback, cada `scheduler.yield()` quedaría con prioridad
        // de fondo y, con el valle en 3D sin dejar ratos libres, la montaña no terminaba nunca de dibujarse.
        if (globalThis.requestIdleCallback) requestIdleCallback(() => setTimeout(dibujar), { timeout: 280 });
        else dibujar();
      }).catch(error => console.warn('Apertura sin anticipo del paisaje.', error.name));
      // Dejar avanzar los interiores en paralelo sin quitar la prioridad a la calle.
      for (const enlace of enlaces) enlace.fetchPriority = 'low';
    }
    const lote = 20;
    for (let i = 0; i < enlaces.length; i += lote) {
      if (i || portada) {
        if (globalThis.scheduler?.yield) await globalThis.scheduler.yield();
        else await new Promise(fin => setTimeout(fin, 0));
      }
      document.head.append(...enlaces.slice(i, i + lote));
    }
    // La montaña se mide con la hoja definitiva, también si ya estaba en caché.
    if (!await lista) {
      // La hoja de la portada no incluye el dibujo ni los controles de las tarjetas.
      marcarFallo(estilos.href);
      return;
    }
    app.fetchPriority = 'high';
    document.head.append(app);
  }
  const limite = setTimeout(continuar, 350);
  primerasLecturas().then(([yo, cotizacion, compras]) => {
    if (!plantilla.isConnected) return;
    // Con la cubierta no anticipamos cifras. La carga completa también
    // se ocupa de la bienvenida de un libro vacío y del mantenimiento.
    if (!yo?.rol || yo.mantenimiento || !compras.length || document.documentElement.hasAttribute('data-discreto')) {
      continuar();
      return;
    }
    // S.cargado solo cambia cuando datos.js tiene el libro completo.
    S.rol = yo.rol;
    ajustarRol(yo);
    if (!new URLSearchParams(location.search).has('ir') && !location.hash) portada = { yo, compras };
    S.plan = yo.plan ?? null;
    pintarTextos(vozLibro()); // Con la respuesta del servidor, antes de enseñar la cifra.
    Object.assign(S, { precio: cotizacion.precio, precioTs: cotizacion.ts, precioRecibido: Date.now(), fuente: cotizacion.fuente, viejo: cotizacion.viejo });
    adelantarResumen(compras, S.precio);
    pintarPrecio();
    pintarSaldo(null);
    pintarToca();
    clearTimeout(limite);
    // El límite de red deja de ser necesario. No dejar que se cuele
    // entre el saldo completo y su primer fotograma.
    const oculto = setTimeout(continuar, 100);
    // El primer cuadro ya tiene las cifras. Iniciar el resto en el
    // siguiente evita que su ráfaga de solicitudes compita con ese pintado.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      clearTimeout(oculto);
      continuar();
    }));
  }, continuar);
}
abrirLibro($('modulos'));
