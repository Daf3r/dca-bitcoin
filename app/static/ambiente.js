// El paisaje de visitas es una página independiente. No importa estado.js ni consulta la API.
import { corrimientoReloj, fechaEscrita, modoTele, textoReloj } from './lib.js';
import { horaReloj, luzCompartida, teleDuermeActiva } from './reloj-tv.js';
import { dibujarMontana } from './montana.js';
import { abrirLente, conAmbiente } from './movimiento.js';
import { instalarParallax } from './parallax.js';
import { dibujarMirador, detallesDelValle } from './mirador.js';
import { sonidoValle } from './sonidos-valle.js';
import { pasoDelTren } from './motor.js';
import { sigueLaTarjeta, tresD, yaNoEspera } from './tresd.js';
import './ventanas.js';

const $ = (id) => document.getElementById(id);
const raiz = document.documentElement, cielo = window.libroCielo, host = $('montana');
const invitacion = $('vv-escena'), enPortada = () => Boolean(invitacion?.hidden);
const luces = [['Ahora', null], ['Alba', 5.8], ['Día', 11], ['Ocaso', 17.85], ['Noche', 20.5]];
// (465) Lo que se oye sigue a lo que se ve: el lugar al que mira la cámara o, en el dibujo, si el tren cruza el puente.
let cruza = 0;
const ambiente = sonidoValle(() => {
  if (tres) return tres.oye();
  cruza = !raiz.hasAttribute('data-am-pausa') && pasoDelTren(host) ? cruza || performance.now() : 0;
  return { tren: cruza ? Math.min(.85, (performance.now() - cruza) / 16_000) : null };
}), detalles = detallesDelValle(host);
const pausa = $('am-pausa'), mando = $('am-mando');
let manual = false, conFlechas = false;
const detenidas = new Set();

// (453, 499) La pantalla es el valle en 3D, también en una invitación y en la tele. El dibujo se queda donde no se puede.
let tres = null, pidiendo = false, sinTres = false;
const puede = () => !sinTres && tresD() && conAmbiente() && !navigator.connection?.saveData;
async function montarTres() {
  if (tres || pidiendo || !puede()) return;
  pidiendo = true;
  const url = new URL('./ambiente-3d.js', import.meta.url);
  url.search = new URL(import.meta.url).search;
  try {
    if (!sigueLaTarjeta()) throw new Error('Sin tarjeta gráfica.');
    const v = await (await import(url.href)).montarAmbiente({ host, avisar, alRepartir: (quien) => viaje?.alRepartir(quien), alPerder: () => { sinTres = true; tres = null; volverAlDibujo(); } });
    if (!puede()) { v.destruye(); return; }
    tres = v;
    detalles.retirar();
    tres.pausa(manual);
    viaje?.alMontar();
  } catch (e) {
    console.warn('Se conserva el valle dibujado.', e);
    sinTres = true;
  } finally { pidiendo = false; yaNoEspera(Boolean(tres)); }
}
function volverAlDibujo() {
  tres?.destruye();
  tres = null;
  clave = '';
  pintar();
}

// El reloj, el plazo de una invitación y el altavoz son independientes
// del paisaje. La pausa es de esta vista y conserva el punto del viaje.
function estadoPausa() {
  const reducido = raiz.dataset.efectos === 'ninguno';
  const quieto = manual || reducido;
  pausa.setAttribute('aria-pressed', String(quieto));
  pausa.setAttribute('aria-disabled', String(reducido));
  pausa.title = reducido ? 'Movimiento reducido' : manual ? 'Reanudar el paisaje (P)' : 'Pausar el paisaje (P)';
  const cambia = quieto !== raiz.hasAttribute('data-am-pausa');
  if (!cambia) return;
  raiz.toggleAttribute('data-am-pausa', quieto);
  detalles.pausa();
  tres?.pausa(quieto);
  // El CSS controla los bucles. Los gestos de un toque hechos con
  // Element.animate() tienen su propio reloj.
  if (quieto) {
    for (const a of host.closest('.escena').getAnimations?.({ subtree: true }) ?? []) {
      if (a.playState !== 'running' || 'animationName' in a || 'transitionProperty' in a) continue;
      a.pause();
      detenidas.add(a);
    }
  } else {
    for (const a of detenidas) if (a.playState === 'paused' && a.effect?.target?.isConnected) a.play();
    detenidas.clear();
  }
}

function alternarPausa() {
  if (raiz.dataset.efectos === 'ninguno') { avisar('Movimiento reducido'); return; }
  manual = !manual;
  estadoPausa();
  if (!franja && !viaje?.viajando) cielo.fijarHora(manual ? cielo.hora() : null);
  if (!manual) actualizar();
  avisar(manual ? 'Paisaje en pausa' : 'Paisaje en movimiento');
}
let franja = 0, reposo = false, despertarHasta = 0, clave = '', aviso = 0, inactivo = 0;
let candado, solicitando = false, llovia = false;

// El servidor ya informa de los segundos restantes al validar el pase.
// La fase no depende ni del reloj local ni de la hora a la que se entró.
const juntos=luces.length;
let finOcaso=0;
export function ajustarOcaso(fin) {
  finOcaso=fin;
  if(franja===juntos) actualizarOcaso();
}
function actualizarOcaso() {
  if(manual || !finOcaso||franja!==juntos||document.hidden||enPortada())return;
  const h=raiz.dataset.efectos==='ninguno'?17.85:luzCompartida(Math.max(0,finOcaso-performance.now()));
  if(Math.abs(cielo.hora()-h)>.001)cielo.fijarHora(h);
}

function pintar() {
  if (document.hidden || reposo || enPortada() || tres || 'fija' in raiz.dataset) return; // (656) con la foto del reino no hay nada que dibujar
  const w = host.clientWidth, h = host.clientHeight;
  const firma = [w, h, cielo.dia(), franja, raiz.dataset.cielo, raiz.dataset.efectos].join('-');
  if (!w || !h) return;
  const llueve = raiz.dataset.faseLluvia === 'lluvia';
  if (firma === clave) {
    // Al escampar aún es de tarde. Cambia la familia del prado sin
    // volver a dibujar el monte ni reiniciar el viaje del tren.
    if (llueve !== llovia) dibujarMirador(host, ambiente, avisar);
    llovia = llueve;
    return;
  }
  llovia = llueve;
  clave = firma;
  // Silueta y arboleda fijas para todo el mundo. Sin posición del libro, banderas tocables ni iniciales.
  dibujarMontana(host, { ambiente: true, sats: 0, meta: 1e5, techo: Math.min(h * .24, w > 720 ? 98 : 145),
    pie: Math.round(Math.min(h * .1, 66)), compras: 18, personas: 3, meses: 5 });
  dibujarMirador(host, ambiente, avisar);
}

function avisar(t) {
  clearTimeout(aviso);
  $('am-aviso').textContent = t;
  aviso = setTimeout(() => { $('am-aviso').textContent = ''; }, 2800);
}

function actualizar() {
  if (document.hidden || enPortada()) return;
  actualizarOcaso();
  const ahoraMs = Date.now(), { h, m } = horaReloj(ahoraMs);
  const noche = !invitacion && modoTele({ hora: h + m / 60, ahoraMs, duerme: teleDuermeActiva(), despiertaHasta: despertarHasta }).modo === 'duerme';
  if (reposo !== noche) {
    reposo = noche;
    raiz.toggleAttribute('data-reposo', noche);
    tres?.pausa(manual);
    if (reposo) { silenciar(); document.querySelector('#d-lente[open]')?.close(); }
  }
  // De viaje, el reloj dice el día y la hora de allá.
  const dia = cielo.dia(), alla = viaje?.viajando ? Math.floor(cielo.hora() * 60 + .01) : null;
  const t = alla === null ? textoReloj(h, m) : textoReloj(Math.floor(alla / 60), alla % 60);
  if ($('am-hora').textContent !== t.hora || $('am-reloj').dataset.dia !== dia || $('am-ap').textContent !== t.sufijo) {
    $('am-reloj').dataset.dia = dia;
    $('am-hora').textContent = t.hora;
    $('am-ap').textContent = t.sufijo;
    $('am-fecha').textContent = fechaEscrita(dia, cielo.diaReal());
    const [hh, mm] = alla === null ? [h, m] : [Math.floor(alla / 60), alla % 60];
    $('am-reloj').querySelector('time').dateTime = `${dia}T${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    const { x, y } = corrimientoReloj(60 * h + m, { ax: 8, ay: 6 });
    $('am-reloj').style.transform = `translate(${x}px, ${y}px)`;
  }
  pintar();
  if (tres) tres.paso();
  else detalles.paso();
}

function iluminar(paso, atajo = false) {
  detalles.retirar();
  const total = luces.length + Number(Boolean(finOcaso));
  franja = (franja + paso + total) % total;
  if (franja !== juntos) {
    cielo.fijarHora(luces[franja][1]);
    if (manual && !franja) cielo.fijarHora(cielo.hora());
  } else if (manual) cielo.fijarHora(17.85);
  $('am-franja').textContent = franja === juntos ? 'Juntos' : luces[franja][0];
  actualizar();
  tres?.luz();
  viaje?.luz();
  if (atajo || $('am-franja').offsetWidth < 2) avisar($('am-franja').textContent + (atajo ? ' · ↓ Controles' : ''));
  ambiente.cambiar();
}

// (472) Viajar a otro día. El mando se pide al tocar la fecha del reloj, o si se llega desde el almanaque con `?dia=AAAA-MM-DD&hora=9.5`.
/** @type {any} */
let viaje = null;
async function conViaje() {
  if (viaje) return viaje;
  const url = new URL('./viaje.js', import.meta.url);
  url.search = new URL(import.meta.url).search;
  const { mandoDeViaje } = await import(url.href);
  viaje ??= mandoDeViaje({
    tres: () => tres, abre: $('am-viajar'), avisar, despierta: controles,
    alCambiar(deUna = true) { actualizar(); tres?.luz(deUna); },
    alVolver() { horaPropia(); actualizar(); tres?.luz(true); },
    enMarcha() { if (manual) alternarPausa(); },
  });
  return viaje;
}
/** La hora que toca: la de la luz elegida o la de ahora. */
const horaPropia = () => cielo.fijarHora(franja === juntos ? 17.85 : luces[franja][1] ?? (manual ? cielo.hora() : null));

// (476) El modo foto, con el valle en 3D. También se pide al tocarlo.
/** @type {any} */
let camara = null;
async function conCamara() {
  if (camara) return camara;
  const url = new URL('./modo-foto.js', import.meta.url);
  url.search = new URL(import.meta.url).search;
  const { camaraDeFotos } = await import(url.href);
  camara ??= camaraDeFotos({ tres: () => tres, abre: $('am-foto'), avisar, alAbrir() { viaje?.muestra(false); }, alVolver() { if (viaje?.viajando) cielo.fijarHora(viaje.hora); else horaPropia(); controles(); } });
  return camara;
}
$('am-foto')?.addEventListener('click', async (e) => { const conTeclado = e.detail === 0; (await conCamara()).muestra(true, conTeclado); });
if ($('am-viajar')) {
  // En la sala, la pantalla es de todos: ahí no se viaja.
  $('am-viajar').disabled = location.pathname === '/ambiente/tv';
  $('am-viajar').addEventListener('click', async (e) => { const conTeclado = e.detail === 0, v = await conViaje(); v.muestra(!v.abierto, conTeclado); });
  const pedido = new URLSearchParams(location.search), d = pedido.get('dia') ?? '', x = pedido.has('hora') ? Number(pedido.get('hora')) : null;
  if (/^20\d\d-\d\d-\d\d$/.test(d) && !Number.isNaN(Date.parse(d)) && (x === null || (x >= 0 && x < 24)) && !$('am-viajar').disabled) conViaje().then((v) => { v.ve(d, x); v.muestra(true); });
  // (501) «Un día en familia»: el día de hoy, entero, desde la cumbre. Empieza cuando el valle en 3D ya está.
  else if (pedido.has('pasa') && !$('am-viajar').disabled) conViaje().then((v) => { v.muestra(true); v.pasa(pedido.get('lugar') ?? undefined); });
}

function silenciar() {
  ambiente.parar();
  $('am-sonido').setAttribute('aria-pressed', 'false');
}

function controles() {
  if (enPortada()) return;
  raiz.removeAttribute('data-sin-mando');
  clearTimeout(inactivo);
  inactivo = setTimeout(() => raiz.toggleAttribute('data-sin-mando', true), 4900);
}

function despertar() {
  if (reposo || despertarHasta) {
    despertarHasta = Date.now() + 60_000;
    actualizar();
  }
  controles();
}

async function mantenerPantalla() {
  if (invitacion || solicitando || candado && !candado.released || document.hidden) return;
  solicitando = true;
  try {
    candado = await navigator.wakeLock?.request('screen');
    if (document.hidden) await candado?.release();
  } catch { /* el dispositivo decide cuándo apagar */ }
  finally { solicitando = false; }
}

estadoPausa();
window.addEventListener('efectos', () => {
  detalles.retirar();
  estadoPausa();
  if (tres && !puede()) volverAlDibujo();
  else montarTres();
});
pausa.addEventListener('click', alternarPausa);
$('am-luz').addEventListener('click', () => iluminar(1));
$('am-lente').addEventListener('click',e=>{
  silenciar();
  abrirLente(e.currentTarget,{zona:'monte',ambiente:true});
});
$('am-hora-btn').addEventListener('click', (e) => {
  $('am-reloj').hidden = !$('am-reloj').hidden;
  e.currentTarget.setAttribute('aria-pressed', String(!$('am-reloj').hidden));
});
$('am-sonido').addEventListener('click', async () => {
  if (ambiente.activo()) { silenciar(); avisar('Valle en silencio'); return; }
  try {
    await ambiente.empezar();
    if (!ambiente.activo() || document.hidden || reposo || enPortada()) { silenciar(); return; }
    $('am-sonido').setAttribute('aria-pressed', 'true');
    avisar('Sonidos del valle activados');
  } catch { silenciar(); avisar('El sonido no está disponible'); }
});
// En la sala, la pantalla completa pertenece al documento de la TV.
const pantalla = location.pathname === '/ambiente/tv' && window.parent !== window ? window.parent.document : document;
$('am-pantalla').hidden = !pantalla.fullscreenEnabled;
$('am-pantalla').addEventListener('click', async () => {
  try {
    if (pantalla.fullscreenElement) await pantalla.exitFullscreen(); else await pantalla.documentElement.requestFullscreen();
  } catch { avisar('La pantalla completa no está disponible'); }
});
const estadoPantalla = () => $('am-pantalla').setAttribute('aria-pressed', String(Boolean(pantalla.fullscreenElement)));
estadoPantalla();
pantalla.addEventListener('fullscreenchange', estadoPantalla);
if (pantalla !== document) window.addEventListener('pagehide', () => pantalla.removeEventListener('fullscreenchange', estadoPantalla));
document.addEventListener('keydown', (e) => {
  if (enPortada() || document.querySelector('#d-lente[open]') || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
  despertar();
  if (e.key === 'Escape') $('am-salir').click();
  if (e.key === 'Tab') conFlechas = false;
  if (e.key.toLowerCase() === 'p' || e.key === 'MediaPlayPause') {
    e.preventDefault();
    if (!e.repeat) alternarPausa();
    return;
  }
  // El mando entra en la barra con ↓. Fuera de ella se conserva el
  // atajo de cambiar la luz. Intro siempre activa el botón enfocado.
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    conFlechas = true;
    if (!mando.contains(document.activeElement)) $('am-luz').focus({ preventScroll:true });
    avisar('← → Elegir · Intro Activar · ↑ Volver');
    return;
  }
  if (conFlechas && e.key === 'ArrowUp') {
    e.preventDefault();
    conFlechas = false;
    if (mando.contains(document.activeElement)) document.activeElement.blur();
    avisar('← → Cambiar la luz');
    return;
  }
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    if (e.repeat) return;
    const paso = e.key === 'ArrowRight' ? 1 : -1;
    if (conFlechas && mando.contains(document.activeElement)) {
      const botones = Array.from(mando.querySelectorAll('button:not([hidden]),a'));
      const i = botones.indexOf(document.activeElement);
      botones[(i + paso + botones.length) % botones.length].focus({ preventScroll:true });
    } else iluminar(paso, true);
  }
});
document.addEventListener('pointerdown', () => { conFlechas = false; despertar(); }, { passive: true });
document.addEventListener('pointermove', controles, { passive: true });
function suspender() {
  detalles.pausa();
  silenciar();
  candado?.release().catch(() => {});
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) suspender();
  else { actualizar(); mantenerPantalla(); }
});
window.addEventListener('pagehide', suspender);
window.addEventListener('pageshow', () => { actualizar(); mantenerPantalla(); });
window.addEventListener('libro:dia', () => queueMicrotask(actualizar));
new ResizeObserver(pintar).observe(host);
new MutationObserver(pintar).observe(raiz, { attributeFilter: ['data-efectos', 'data-cielo', 'data-fase-lluvia'] });
// El aparato propio entra al cargar. En la visita remota la portada
// controla cuándo se puede pintar y cuándo se corta el sonido y el reloj.
let reloj;
export function abrirPaisaje(fin = 0) {
  if (enPortada()) return;
  if (invitacion) {
    if (fin && !finOcaso) franja = juntos;
    if (!fin && finOcaso) {
      franja = 0;
      cielo.fijarHora(null);
    }
    finOcaso = fin;
    $('am-franja').textContent = franja === juntos ? 'Juntos' : luces[franja][0];
  }
  actualizar();
  controles();
  if (!reloj) {
    // Se puede cambiar de luz en la misma visita. El reloj, la fauna y el
    // pueblo mantienen su frecuencia habitual durante el atardecer.
    let pulso=0;
    reloj=fin ? setInterval(()=>{
      if(++pulso%5) actualizarOcaso();
      else actualizar();
    },1000) : setInterval(actualizar,5000);
  }
}
export function cerrarPaisaje() {
  document.querySelector('#d-lente[open]')?.close();
  suspender();
  conFlechas = false;
  detalles.retirar();
  detenidas.clear();
  clearTimeout(aviso);
  clearTimeout(inactivo);
  clearInterval(reloj);
  reloj = undefined;
  $('am-aviso').textContent = '';
  raiz.removeAttribute('data-sin-mando');
}
abrirPaisaje();
instalarParallax();
montarTres();
