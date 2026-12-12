import { pintarTitulo } from './privacidad.js';
export { tituloConSaldo, fijarTituloConSaldo, pintarTitulo } from './privacidad.js';
import { pintarSaldo, pintarMinicab, pintarPrecio } from './saldo.js';
export { pintarLinea, pintarMinicab, pintarPrecio, anchoCifra } from './saldo.js';
import { avanceEnTexto, bosqueFamiliar, escalaFiesta, MS_FIESTA, acentoDe, aniosDelLibro, aniversario, cumpleHoy, eco, efemeride, lluviaEstrellas, cruzo1Btc, entero, etapaCelebrada, hayAurora, hoyISO, llevaTu, mesesDelLibro, nombreHito, primeraCompra, rangoEtapa, resumen, numCorto, tramoEtapas, satsCorto, } from './lib.js';
import { pintarAnillo } from './anillo.js';
import { actualizarRuta } from './ruta.js';
import { avisar } from './avisar.js';
import { pintarFavicon } from './favicon.js';
import { pintarInsignia } from './insignia.js';
import { enMedir } from './medir.js';
import { peliculaAbierta } from './pelicula.js';
import { pintarTV } from './tv.js';
import { dual, pegado } from './cifras.js';
import { dibujarMontana, subir } from './montana.js';
import { pose } from './arte-osos-poses.js';
import { paradaTramo, pintarRefugio } from './arte-refugio.js';
import { enFiesta, terminarFiesta } from './fiesta.js';
import { chocolateHoy, farolEncendido } from './celebracion.js';
import { ofrecerAvisos, pintarSaludo } from './cuenta.js';
import { $, R, S, esAdmin, fijarR, reducido, vozLibro } from './estado.js';
import { actualizarIndice } from './indice.js';
import { pintarLista, pintarUltimaPiedrita } from './lista.js';
import { pintarMercado, pintarSatsDolar, pintarValor, pintarVistas } from './mercado.js';
import { pintarNovedades } from './novedades.js';
import { pintarMedallasResumen, refrescarHistoria } from './historia.js';
import { pintarDiario } from './diario.js';
import { pintarCapsulas } from './capsulas.js';
import { historiaVisible, invitarAnotar } from './pestanas.js';
import { pintarCaida, pintarComienzo, pintarEquilibrio, pintarReportes, pintarToca, pintarUbicacion } from './reportes.js';

// ---------------------------------------------------------------- pintar
// En la primera carga, dejar que el navegador presente el saldo antes
// de dibujar el paisaje y las tarjetas. El límite también cubre una
// pestaña que se oculta antes de llegar al próximo fotograma.
function dejarPintar() {
  return new Promise((fin) => {
    const cuadro = requestAnimationFrame(() => {
      clearTimeout(limite);
      setTimeout(fin, 0);
    });
    const limite = setTimeout(() => { cancelAnimationFrame(cuadro); fin(); }, 100);
  });
}

let abriendo = false;
export async function pintarEntrada() {
  abriendo = true;
  try {
    pintar();
    await dejarPintar();
    if (!abriendo) return;
    pintarMontana(true);
    await dejarPintar();
    if (abriendo) pintarTarjetas();
  } finally {
    abriendo = false;
  }
}

export function pintar({ montana = false, desde = null, festejo = null } = {}) {
  // La cuenta y el precio pueden llegar antes que los movimientos. En ese
  // intervalo solo cambia la cabecera. Las tarjetas siguen en carga y se
  // construyen una sola vez con el saldo real, también si el libro está vacío.
  if (!S.cargado) {
    pintarVoz();
    pintarPrecio();
    return;
  }
  fijarR(resumen(S.compras, S.precio));
  pintarVoz();
  revisarValle();
  pintarPrecio();
  invitarAnotar(!S.errorCarga && !R.n && esAdmin());
  pintarSaldo(desde);
  if (montana) {
    // Una compra o una corrección tiene prioridad sobre la animación de entrada.
    abriendo = false;
    pintarMontana(false, desde, festejo);
  }
  if (!acentoRetenido) pintarAcento();
  if (!abriendo) pintarTarjetas();
}

function pintarTarjetas() {
  $('sk-cards').hidden = true;
  pintarFavicon(R?.sats ?? 0);
  pintarToca();
  pintarCaida();
  pintarTramo();
  pintarSatsDolar();
  pintarMercado();
  pintarValor();
  pintarVistas();
  pintarEquilibrio();
  pintarLista();
  pintarUltimaPiedrita();
  pintarUbicacion();
  pintarReportes();
  pintarComienzo();
  pintarMedallasResumen();
  pintarDiario();
  pintarCapsulas();
  if (historiaVisible()) refrescarHistoria();
  pintarNovedades();
  pintarSaludo(undefined, { forzar: false }); // (campamento 23) un día como hoy, el saludo lo recuerda: solo mide si cambió
  pintarDelDia();
  ofrecerAvisos();
  pintarMinicab();
  pintarTitulo();
  pintarInsignia();
  actualizarIndice();
  pintarTV();
}

/**
 * Lo del día, una sola vez por día y por dispositivo (ideas 6, 42 y 43): el aniversario de tu primera compra, o una efeméride
 * bitcoiner, o una lluvia de estrellas real. Es un aviso temporal; nunca recomienda nada. Para probar otro día:
 * `localStorage` `libro.dia` = AAAA-MM-DD (como `libro.hora` con el cielo).
 */
let delDiaHecho = false;
const almanaqueActivo = () => { try { return localStorage.getItem('libro.almanaque') === '1'; } catch { return false; } };
export const diaVista = () => { try { return localStorage.getItem('libro.dia') || hoyISO(); } catch { return hoyISO(); } };
/** (Campamento 28) Si hoy cumple años alguien de la familia: el grande de los dibujos de la interfaz estrena su gorrito (no dice de quién). */
export const cumpleDeHoy = () => cumpleHoy(S.cumples ?? [], diaVista()).length > 0;
function pintarDelDia() {
  if (delDiaHecho || !S.cargado || S.errorCarga || document.documentElement.hasAttribute('data-tv') || enMedir()) return;
  delDiaHecho = true;
  const hoy = diaVista();
  let txt = null;
  const an = aniversario(S.compras, hoy);
  if (an) {
    const cuanto = an.anios === 1 ? '1 año' : `${an.anios} años`;
    txt = esAdmin() ? `Hoy hace ${cuanto} que empezaste a subir.` : `Hoy se cumple ${an.anios === 1 ? 'un año' : `${an.anios} años`} de la primera compra del libro.`;
  } else {
    const lluvia = lluviaEstrellas(hoy);
    txt = efemeride(hoy)?.texto ?? (lluvia ? `Noche de ${lluvia.nombre}: hoy se ven más estrellas fugaces.` : null);
  }
  // (Campamento 51, idea 228) Si lo del día no tiene nada que decir, puede contar el foco del valle, solo si es raro (cielo.js:
  // `fraseDelFoco`: una fiesta, el primer día de los zompopos o de los azacuanes, la luna llena). Los días de rutina, nada: lo común es
  // callado. Tampoco si se entró desde el almanaque de la guía (ya lo dice su aviso). Nunca en la entrada ni en un aviso push.
  if (!txt && !almanaqueActivo()) txt = window.libroCielo?.fraseDelFoco?.(hoy) ?? null;
  // (Campamento 69, idea 18) Y si el valle calla, el cielo: el día del solsticio o del equinoccio (calculado: cielo.js, `estacionDelDia`).
  if (!txt && !almanaqueActivo()) txt = window.libroCielo?.fraseDelCielo?.(hoy) ?? null;
  if (!txt) return;
  try { if (localStorage.getItem('libro.delDia') === hoy) return; localStorage.setItem('libro.delDia', hoy); } catch { /* sin almacenamiento: sale en cada visita */ }
  avisar(txt, null, true, { ms: 6000, efemeride: true });
}


let anchoMontana = 0, altoMontana = 0;
let vozMontana = false; // con qué voz se dibujó la montaña («Tú» o «Vamos aquí»)
// (Campamento 22) Con qué familia se dibujó el valle (ventanas, piscuchas, iniciales): si la cuenta llega después que las compras, se rehace.
let familiaMontana = '';
const firmaFamilia = () => `${S.familia?.personas ?? 0}:${S.familia?.iniciales ?? ''}`;
let revisionValle = 0;
function revisarValle() {
  if (!S.cargado || !anchoMontana || familiaMontana === firmaFamilia()) return;
  // Si «Tú» está subiendo (o hay celebración), se espera a que acabe: rehacer la escena a medias cortaría la animación.
  clearTimeout(revisionValle);
  revisionValle = setTimeout(() => { if (familiaMontana !== firmaFamilia()) pintarMontana(false); }, Math.max(0, ocupadaHasta - performance.now()));
}
/**
 * La voz de la página (campamento 17): a quien solo mira se le habla «del libro» y no de «tu» saldo. Los textos fijos de la página
 * llevan su otra forma en `data-libro` (y `data-libro-aria` para su `aria-label`); aquí se elige cuál se ve. El dueño ve lo de siempre.
 */
let vozPintada = null;
export function pintarVoz() {
  const libro = vozLibro();
  if (vozPintada === libro) return;
  vozPintada = libro;
  for (const el of document.querySelectorAll('[data-libro]')) {
    el.dataset.yo ??= el.textContent;
    el.textContent = libro ? el.dataset.libro : el.dataset.yo;
  }
  for (const el of document.querySelectorAll('[data-libro-aria]')) {
    el.dataset.yoAria ??= el.getAttribute('aria-label') ?? '';
    el.setAttribute('aria-label', libro ? el.dataset.libroAria : el.dataset.yoAria);
  }
  document.documentElement.dataset.voz = libro ? 'libro' : 'yo';
  // Si la montaña ya estaba dibujada con la otra voz (la cuenta llegó después que las compras), se rehace el rótulo del punto.
  if (S.cargado && vozMontana !== libro && anchoMontana) { clearTimeout(redibujo); redibujo = setTimeout(() => pintarMontana(false), Math.max(0, ocupadaHasta - performance.now())); } // (59) tras la subida o la fiesta
}
pintarVoz(); // con la pista del dispositivo, antes de que llegue la cuenta

// Idea 32: desde 1 BTC el acento de la app es dorado (variables de color en el CSS, `html[data-acento="oro"]`). Con la celebración
// de 1 BTC en marcha se retiene el cambio hasta que acabe.
let acentoRetenido = false;
export function pintarAcento() {
  document.documentElement.dataset.acento = acentoDe(R.sats);
}
// Una etapa que sea potencia de 10 desde 1M (1M, 10M, 1 BTC…) es un hito grande.
export const esHito = (m) => m >= 1e6 && Math.abs(Math.log10(m) - Math.round(Math.log10(m))) < 1e-9;
// (39b · El tempo) La subida al anotar responde a tu dedo: sigue en 1.4 s (decidido con el dueño, no 2.4); lo que la acompaña se alargó.
export const MS_SUBIDA = 1400;

export function pintarMontana(animar, desde, festejo = null) {
  // (Campamento 23) Con la película del ascenso abierta, la escena de la página está vacía (una sola escena en el documento: ver
  // pelicula.js) y no se dibuja; al cerrarla, la película la vuelve a dibujar a la medida de ahora.
  if (peliculaAbierta()) return;
  if (enFiesta()) terminarFiesta(); // (59) redibujar lleva la fiesta en marcha a su estado final (no se corta a medias)
  const host = $('montana');
  anchoMontana = host.clientWidth;
  altoMontana = host.clientHeight;
  const inicio = animar ? 0 : desde ?? R.sats;
  const techo = bajoSaldo() - host.getBoundingClientRect().top;
  techoDibujado = techo;
  const fechas = Object.fromEntries(R.camino.map((h) => [h.m, h.fecha]));
  // Cuánto se reserva al pie para el botón flotante: lo dice el CSS (`--pie` en `.escena`; menos cuando la escena deja la franja
  // de abajo a las pestañas y el botón ya no flota sobre ella). Una lectura de estilo por dibujo.
  const pie = Number.parseFloat(getComputedStyle(host).getPropertyValue('--pie')) || 104;
  vozMontana = vozLibro();
  familiaMontana = firmaFamilia();
  dibujarMontana(host, { pie, libro: vozMontana, sats: R.sats, meta: R.meta, etapa: R.etapa, inicio, techo, fechas, compras: R.nCompras, plantas: bosqueFamiliar(R.items, R.nCompras), ventas: R.nVentas, plantar: Boolean(festejo), tocable: true, mensajes: S.mensajes, puedeEscribir: esAdmin(), firmas: S.firmas, cumples: cumpleHoy(S.cumples, diaVista()), aurora: hayAurora(R.racha), eco: eco(S.compras, R.sats), aniv: Boolean(aniversario(S.compras, diaVista())), lluvia: lluviaEstrellas(diaVista())?.fuerza ?? 0, memoria: R.sats <= 0 ? Math.max(0, ...R.items.map((c) => c.satsAcum ?? 0)) : 0, personas: S.familia?.personas ?? 0, iniciales: S.familia?.iniciales ?? '', primera: primeraCompra(S.compras), meses: mesesDelLibro(S.compras, diaVista()), anios: aniosDelLibro(S.compras, diaVista()), farolHito: farolEncendido(), tazas: chocolateHoy(), lleva: llevaTu(R, diaVista(), { libro: vozMontana }) });
  let f = null;
  if (festejo && R.sats > festejo.antes) {
    // La celebración va en proporción (campamento 21): una etapa intermedia sube como una compra (su marca se enciende al pasar y la
    // tarjeta es breve); una principal planta su bandera con cometa; un campamento desde 1M trae el amanecer; 1 BTC, lo épico.
    const m = etapaCelebrada(festejo.antes, R.sats);
    f = { delta: festejo.delta, etapa: m, nivel: cruzo1Btc(festejo.antes, R.sats) ? 'epico' : !m || rangoEtapa(m) === 'intermedia' ? 'compra' : esHito(m) ? 'hito' : 'etapa' };
    // El acento dorado llega cuando acaba la celebración de 1 BTC, no antes.
    if (f.nivel === 'epico') { acentoRetenido = true; setTimeout(() => { acentoRetenido = false; pintarAcento(); }, reducido() ? 0 : MS_SUBIDA + 3000); }
  }
  const ms = animar ? 2400 : f ? MS_SUBIDA : 1600;
  // La subida y su celebración no se cortan (39b: la de 1 BTC dura unos 9 s después de llegar).
  // (59) Y la fiesta del hito, si la hay (hasta 24 s después de llegar).
  const fiestaMs = festejo?.fiesta && f?.etapa === festejo.fiesta.meta ? MS_FIESTA[escalaFiesta(f.etapa)] : 0;
  // Con movimiento reducido subir() coloca el saldo de inmediato. Si el
  // precio llega después, la cumbre ya puede ceder sitio al nuevo renglón.
  ocupadaHasta = performance.now() + (inicio !== R.sats && !reducido() ? ms : 0) + Math.max(f?.nivel === 'epico' ? 11_000 : f ? 7000 : 0, fiestaMs);
  if (inicio !== R.sats) subir(inicio, R.sats, ms, f, animar);
}
// (Campamento 20) Cuando llegan el precio o la fuente el saldo puede crecer
// o encoger 4 px. El sendero debe acabar en el mismo sitio aunque lleguen
// en otro orden. Se tolera el redondeo y se respeta la subida en curso.
let techoDibujado = 0, ocupadaHasta = 0, redibujo = 0;
/** Dónde acaba el bloque del saldo, sin la deriva de la tele (campamento D: se corre ±12 px y eso no debe redibujar la montaña). */
function bajoSaldo() {
  return document.querySelector('.saldo').getBoundingClientRect().bottom - (Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tv-dy')) || 0);
}
/** (59) La fiesta del hito ocupa la escena `ms` más: los redibujos que esperan (el saldo que crece, la familia, la voz) esperan también. */
export function ocuparEscena(ms) { ocupadaHasta = Math.max(ocupadaHasta, performance.now() + ms); }
new ResizeObserver(() => {
  if (!S.cargado || !anchoMontana) return;
  const techo = bajoSaldo() - $('montana').getBoundingClientRect().top;
  if (Math.abs(techo - techoDibujado) <= 2) return;
  clearTimeout(redibujo);
  redibujo = setTimeout(() => pintarMontana(false), Math.max(0, ocupadaHasta - performance.now()));
}).observe(document.querySelector('.saldo'), { box: 'border-box' });
new ResizeObserver(() => {
  // Se redibuja si cambia el ancho **o el alto** (una barra del navegador que aparece, las herramientas de desarrollo, un cambio de
  // ventana): el SVG se dibuja a la medida de la caja y, si solo cambiara el alto, se vería cortado y con una franja de cielo.
  const m = $('montana');
  if (S.cargado && (!abriendo || anchoMontana) && (m.clientWidth !== anchoMontana || Math.abs(m.clientHeight - altoMontana) > 2)) pintarMontana(false);
}).observe($('montana'));

/** Avance de 0 a 1 entre la etapa anterior y la siguiente. */
export const progresoEtapa = () => (R.sats - R.etapaPrev) / (R.etapa - R.etapaPrev);

// La miniatura suele quedar fuera del primer pliegue. Reutiliza los
// cambios de luz del cielo del libro sin instalar otro reloj.
const valle = document.querySelector('.tr-valle');
const refugio = $('t-refugio');
let tramoVisible;
function actualizarParada() {
  if (!tramoVisible || !valle.hasAttribute('data-visible')) return;
  const { desde, hechas } = tramoVisible;
  const raiz = document.documentElement;
  const escena = paradaTramo(desde, hechas, raiz.dataset.cielo, raiz.dataset.faseLluvia === 'lluvia', raiz.dataset.fiesta, diaVista());
  if (refugio.dataset.actividad === escena.actividad && refugio.dataset.casa === escena.refugio) return;
  refugio.dataset.actividad = escena.actividad;
  refugio.dataset.casa = escena.refugio;
  refugio.innerHTML = pintarRefugio(escena);
}
const tiempoValle = new MutationObserver(actualizarParada);
window.addEventListener('libro:dia', actualizarParada);
new IntersectionObserver(([entrada]) => {
  valle.toggleAttribute('data-visible', entrada.isIntersecting);
  if (entrada.isIntersecting) {
    tiempoValle.observe(document.documentElement, { attributeFilter: ['data-cielo', 'data-fase-lluvia', 'data-fiesta'] });
    actualizarParada();
  } else tiempoValle.disconnect();
}).observe(valle);

function pintarTramo() {
  actualizarRuta();
  $('tramo').hidden = !S.cargado || (S.errorCarga && !R.n);
  const prog = progresoEtapa();
  const meta = R.etapa >= 1e8 ? nombreHito(R.etapa) : `${nombreHito(R.etapa)} sats`;
  $('t-meta').textContent = meta;
  $('t-meta').style.setProperty('--n', String(meta.length)); // la meta va en un renglón: con muchos caracteres, la letra baja (CSS)
  const falta = $('t-falta');
  falta.textContent = R.etapa - R.sats === 1 ? 'falta ' : 'faltan ';
  dual(falta, entero(R.etapa - R.sats), R.etapa - R.sats >= 1e8 ? satsCorto(R.etapa - R.sats) : numCorto(R.etapa - R.sats)); // «6.5B» sería ambiguo: en BTC
  const p = Math.max(0, Math.min(1, prog));
  requestAnimationFrame(() => pintarAnillo($('t-anillo-svg'), [{ clase: 'an-naranja', desde: 0, hasta: p }]));
  const etapa = avanceEnTexto(R.sats, R.etapa, R.etapaPrev);
  $('t-pct').textContent = etapa;
  $('t-anillo').title = `Avance desde ${entero(R.etapaPrev)} sats hasta ${meta}`;
  $('t-anillo').setAttribute('aria-label', `${vozLibro() ? 'El libro va' : 'Vas'} en ${etapa.replace('<', 'menos del ')} de la etapa de ${entero(R.etapaPrev)} sats a ${meta}`);
  // La escalerita del tramo (campamento 21): las etapas entre la última con sello y la siguiente; la que sigue se llena con el avance.
  const tr = tramoEtapas(R.sats), esc = $('t-esc');
  $('t-pasos').hidden = !R.n || tr.pasos.length < 2;
  tramoVisible = $('t-pasos').hidden ? null : tr;
  if (tramoVisible) {
    if (esc.children.length !== tr.pasos.length) esc.replaceChildren(...tr.pasos.map(() => document.createElement('i')));
    esc.style.setProperty('--n', String(tr.pasos.length));
    const viajero = $('t-viajero');
    if (!viajero.firstChild) viajero.innerHTML = pose('mochila', { tam: 46, plantar: false });
    // La escala reparte el espacio entre etapas por igual. El hueco de
    // separación cuenta solo al terminar una etapa, nunca dentro de ella.
    const posicion = (tr.hechas + p) / tr.pasos.length;
    viajero.style.setProperty('--pos', String(posicion));
    valle.toggleAttribute('data-izquierda', posicion > 0.5);
    actualizarParada();
    viajero.style.setProperty('--fraccion', String(p));
    [...esc.children].forEach((el, i) => { el.className = i < tr.hechas ? 'hecha' : i === tr.hechas ? 'sig' : ''; el.style.setProperty('--p', i === tr.hechas ? p.toFixed(3) : '0'); });
    pegado($('t-pasos-t'), `Etapa ${tr.hechas + 1} de ${tr.pasos.length} · ${nombreHito(tr.desde)} a ${nombreHito(tr.hasta)}${tr.hasta >= 1e8 ? '' : ' sats'}`);
  }
  // El anillo reinicia al cruzar una etapa. El mapa cuenta desde cero.
  // Al empezar ambas distancias coinciden y basta con una sola barra.
  $('t-ritmo').textContent = R.proyeccion ? `A este ritmo · ${plazo(R.proyeccion)}` : 'Ver avance en la montaña';
  $('t-parcial').hidden = !R.etapaPrev;
  $('t-desde').textContent = `Desde ${entero(R.etapaPrev)} sats`;
  $('t-pct-etapa').textContent = etapa;
  $('t-parcial').querySelector('progress').value = p;
  const total = R.sats / R.etapa;
  $('t-hasta').textContent = `Total hacia ${entero(R.etapa)} sats`;
  $('t-pct-total').textContent = avanceEnTexto(R.sats, R.etapa);
  $('t-total').querySelector('progress').value = total;
  const cumbre = R.meta >= 1e8 ? nombreHito(R.meta) : `${nombreHito(R.meta)} sats`;
  $('t-altura').textContent = R.sats < 10000
    ? 'El sendero empieza en 10,000 sats. El anillo cuenta desde el primer sat.'
    : `Cumbre de ${cumbre}. Al alcanzarla, la montaña se amplía hasta la siguiente bandera.`;
  $('t-media').hidden = !R.proyeccion;
  $('t-media').textContent = R.proyeccion
    ? `Promedio de 6 meses · ${entero(R.satsMes)} sats/mes${R.nExtra ? ', sin compras extra' : ''}.` : '';
}
export const plazo = (m) => (m < 1 ? 'menos de un mes' : `${Math.round(m)} ${Math.round(m) === 1 ? 'mes' : 'meses'}`);
