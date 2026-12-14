// 266 · Portada independiente. Solo pregunta por los segundos de vida de
// la invitación. El paisaje conoce el calendario y los juegos, no la clave.
import { postalDelValle } from './postal-valle.js';

const $ = id => document.getElementById(id);
const raiz = document.documentElement, escena = $('vv-escena'), boton = $('vv-accion');
const esperas = {
  falta: ['sobre', 'Una visita al valle', 'Abre el enlace original de tu invitación para entrar.'],
  mirando: ['sobre', 'Una visita al valle', 'Comprobando la invitación…'],
  compartido: ['saludan', 'Un atardecer en el valle', 'El enlace comparte la misma puesta de sol. Usa la luz para volver a la hora actual.', 'Ver el atardecer'],
  lista: ['saludan', 'Te invitaron al valle', 'Saluda a los osos, toca la campana y juega con la luz del día.', 'Entrar al valle'],
  entrando: ['saludan', 'Abriendo el valle', 'Un momento…'],
  caducada: ['duerme', 'Esta visita terminó', 'La invitación ya no está activa. Pide un enlace nuevo para volver.'],
  pausa: ['confundido', 'El valle está en pausa', 'No pudimos conectar. Revisa tu conexión y vuelve a intentarlo.', 'Reintentar'],
  adios: ['saludan', '¡Hasta pronto!', 'Puedes cerrar esta pestaña. Si la invitación sigue activa, vuelve a abrir el enlace para entrar.'],
};
let pase = '', conjunto = false, quiereEntrar = false, paisaje, peticion, proxima, limite;

function portada(estado, enfocar = false) {
  if (!escena.hidden) {
    escena.hidden = true;
    document.body.className = 'pag-visita';
    raiz.setAttribute('data-reposo', '');
    paisaje.cerrarPaisaje();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }
  $('vv-portada').hidden = false;
  const [oso, titulo, texto, accion] = esperas[estado];
  const arte = $('vv-arte');
  if (arte.dataset.oso !== oso) {
    arte.innerHTML = postalDelValle(oso);
    arte.dataset.oso = oso;
  }
  $('vv-titulo').textContent = titulo;
  $('vv-texto').textContent = texto;
  boton.hidden = !accion;
  boton.textContent = accion ?? '';
  if (enfocar && !document.hidden) (accion ? boton : $('vv-titulo')).focus({ preventScroll: true });
}

function detener() {
  clearTimeout(proxima);
  clearTimeout(limite);
  peticion?.abort();
  peticion = null;
}
function terminar(estado) {
  detener();
  pase = '';
  quiereEntrar = false;
  portada(estado, true);
}
function sinRed() {
  if (!pase) return;
  detener();
  portada('pausa', true);
}

async function entrar(actual, finOcaso) {
  // Carga el paisaje solo cuando se pide. El servidor versiona cada
  // referencia estática. Para esta importación tardía se hereda su versión.
  const url = new URL('./ambiente.js', import.meta.url);
  url.search = new URL(import.meta.url).search;
  paisaje ??= await import(url.href);
  if (actual !== peticion || document.hidden) return;
  $('vv-portada').hidden = true;
  raiz.removeAttribute('data-reposo');
  document.body.className = 'pag-ambiente';
  escena.hidden = false;
  paisaje.abrirPaisaje(finOcaso);
  $('am-luz').focus({ preventScroll: true });
}

async function comprobar() {
  if (!pase || document.hidden) return;
  clearTimeout(proxima);
  peticion?.abort();
  const actual = new AbortController();
  peticion = actual;
  const inicio = performance.now();
  const espera = setTimeout(() => actual.abort(), 8000);
  try {
    const r = await fetch('/api/valle/visita', {
      headers: { 'X-Visita': pase }, credentials: 'omit', cache: 'no-store',
      redirect: 'error', referrerPolicy: 'no-referrer', signal: actual.signal,
    });
    if (actual !== peticion) return;
    if (r.status === 404) { terminar('caducada'); return; }
    if (!r.ok) throw new Error();
    const { segundos } = await r.json();
    if (actual !== peticion) return;
    clearTimeout(espera);
    if (!Number.isInteger(segundos) || segundos < 1 || segundos > 86400) throw new Error();
    const restantes = segundos * 1000 - (performance.now() - inicio);
    if (restantes <= 0) { terminar('caducada'); return; }
    clearTimeout(limite);
    limite = setTimeout(() => terminar('caducada'), restantes);
    if (!quiereEntrar) { portada(conjunto?'compartido':'lista'); return; }
    // Aunque se quite el enlace justo tras validar, en menos de un
    // minuto el servidor contesta o el navegador suspende por falta de red.
    if (restantes > 40_000) proxima = setTimeout(comprobar, 40_000);
    // Centrar la estimación entre petición y respuesta. La caducidad
    // conserva el límite más corto, independiente del reloj del cielo.
    const finOcaso=conjunto?(performance.now()+inicio)/2+(segundos-.5)*1000:0;
    if (escena.hidden) await entrar(actual, finOcaso);
    else if (conjunto) paisaje.ajustarOcaso(finOcaso);
  } catch {
    if (actual === peticion) sinRed();
  } finally {
    clearTimeout(espera);
    if (actual === peticion) peticion = null;
  }
}

function recibir() {
  detener();
  quiereEntrar = false;
  // No se necesita el fragmento en el historial, el portapapeles
  // ni el almacenamiento de la persona que visita.
  const clave = location.hash.slice(1);
  if (location.hash || location.search) history.replaceState(null, '', '/visita');
  const partes=/^([a-zA-Z0-9_-]{43})(\.ocaso)?$/.exec(clave);
  pase=partes?.[1]??'';
  conjunto=Boolean(partes?.[2]);
  if (!pase) { portada(clave ? 'caducada' : 'falta'); return; }
  portada('mirando');
  comprobar();
}

function ocultar() {
  detener();
  if (pase) portada('mirando');
}
boton.addEventListener('click', () => {
  quiereEntrar = true;
  portada('entrando');
  comprobar();
});
$('am-salir').addEventListener('click', () => terminar('adios'));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) ocultar(); else comprobar();
});
window.addEventListener('offline', sinRed);
window.addEventListener('pagehide', ocultar);
window.addEventListener('pageshow', e => { if (e.persisted) comprobar(); });
window.addEventListener('hashchange', recibir);
recibir();
