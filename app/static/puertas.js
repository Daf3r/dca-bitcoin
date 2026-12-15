// 361 · Los accesos pertenecen al libro desde el primer toque. El dibujo
// de cada interior puede llegar después, aunque la conexión vaya muy lenta.
import { $ } from './estado.js';
import { avisar } from './avisar.js';
import { mesAbierto } from './balance-mes.js';
import { portadaObservatorio } from './arte-observatorio.js';

function puerta(nombre, titulo) {
  const url = new URL(nombre, import.meta.url);
  url.search = new URL(import.meta.url).search;
  let modulo, pendiente;
  function cargar() {
    pendiente ??= import(url.href).then(m => {
      modulo = m;
      return m;
    }, error => {
      pendiente = null;
      throw error;
    });
    return pendiente;
  }
  return { titulo, cargar, get modulo() { return modulo; } };
}
const pueblo = puerta('./paseo.js', 'el pueblo');
const refugio = puerta('./interiores.js', 'el refugio');
const informe = puerta('./observatorio.js', 'el Observatorio');

// Al primer cuadro interactivo ya no le quedan descargas obligatorias.
// Dejar la espera compartida con un toque, también en WebKit.
export function prepararVisitas() {
  if (document.hidden || navigator.connection?.saveData || document.documentElement.matches('[data-tv],[data-discreto]')) return;
  for (const visita of [pueblo, refugio, informe]) visita.cargar().catch(() => {});
}

let enCamino;
function entrar(visita, abrir) {
  enCamino?.abort();
  if (visita.modulo) { abrir(visita.modulo); return; }
  const viaje = new AbortController();
  enCamino = viaje;
  const cancelar = () => viaje.abort();
  const espera = $('espera-vista');
  // El gesto siguiente tiene prioridad. Nunca apilar un diálogo que
  // llegó tarde sobre otra sección, una compra o la cubierta de privacidad.
  for (const evento of ['pointerdown','keydown','click','visibilitychange']) {
    document.addEventListener(evento, cancelar, { capture:true, signal:viaje.signal });
  }
  const reloj = setTimeout(() => { espera.textContent = 'Abriendo ' + visita.titulo + '…'; }, 250);
  viaje.signal.addEventListener('abort', () => {
    enCamino = null;
    clearTimeout(reloj);
    espera.textContent = '';
  });
  visita.cargar().then(m => {
    if (viaje.signal.aborted) return;
    cancelar();
    if (document.hidden || document.documentElement.matches('[data-tv],[data-discreto]') ||
        document.querySelector('dialog[open],#hoja:not([hidden])')) return;
    abrir(m);
  }, () => {
    if (viaje.signal.aborted) return;
    cancelar();
    avisar('No se pudo abrir ' + visita.titulo + '. Revisa la conexión y recarga la página.');
  });
}

export function abrirPueblo() { entrar(pueblo, m => m.abrirPueblo()); }
$('m-pueblo').addEventListener('click', abrirPueblo);
document.addEventListener('libro:refugio', e => {
  const boton = $('m-interior');
  entrar(refugio, m => {
    if (boton?.closest('#m-tarjeta:not([hidden])')) m.abrirRefugio(e.detail);
  });
});

export function completarInforme() { informe.modulo?.completarInforme(); }
function abrirInforme(mes) { entrar(informe, m => m.abrir(mes)); }
$('bm-calendario').addEventListener('click', () => abrirInforme(mesAbierto()));
$('ob-atajo').addEventListener('click', () => abrirInforme());
const entrada = $('ob-abrir');
entrada.addEventListener('click', () => abrirInforme());
new IntersectionObserver(([v]) => {
  if (v.isIntersecting && !$('ob-portada').firstChild) $('ob-portada').innerHTML = portadaObservatorio();
  entrada.toggleAttribute('data-visible', v.isIntersecting);
}).observe(entrada);
