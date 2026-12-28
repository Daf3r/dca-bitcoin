// Cubierta visual reversible. Mantiene el libro y el punto de lectura en la
// pestaña. Para dejar el dispositivo a otra persona hay que cerrar la sesión.
import { pintarFavicon } from './favicon.js';
import { $, R, S } from './estado.js';
import { entero, usd0 } from './calculos-portada.js';
import { foto } from './foto.js';

// Título de la pestaña con el saldo y el precio («121,567 sats · $75,928»): útil en la computadora con otra pestaña a la vista.
// Con una pantalla compartida el saldo quedaría a la vista, así que se puede apagar en «Tu cuenta» (por dispositivo).
const CLAVE_TITULO = 'libro.titulo';
let tituloDeVisita = null;
export function tituloConSaldo() {
  if (tituloDeVisita !== null) return tituloDeVisita;
  try { return localStorage.getItem(CLAVE_TITULO) !== '0'; } catch { return true; }
}
export function fijarTituloConSaldo(si) {
  try {
    if (si) localStorage.removeItem(CLAVE_TITULO);
    else localStorage.setItem(CLAVE_TITULO, '0');
    tituloDeVisita = null;
  } catch { tituloDeVisita = si; }
  pintarTitulo();
}
// Las demás pestañas de este aparato reciben el cambio enseguida. Al volver de la caché del navegador pueden habérselo perdido.
function sincronizarTitulo() {
  pintarTitulo();
  document.dispatchEvent(new Event('libro:titulo'));
}
window.addEventListener('storage', (e) => {
  if (e.key === CLAVE_TITULO || e.key === null) sincronizarTitulo();
});
window.addEventListener('pageshow', (e) => { if (e.persisted) sincronizarTitulo(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) sincronizarTitulo(); });
export function pintarTitulo() {
  if (document.documentElement.matches('[data-discreto], [data-a-solas], [inert]')) {
    document.title = 'Libro DCA';
    return;
  }
  if ($('d-postales').open) {
    document.title = 'Postales de familia · Libro DCA';
    return;
  }
  if ($('d-cert').open) {
    document.title = 'Certificado de altitud · Libro DCA';
    return;
  }
  if ($('d-anuario').open) {
    document.title = `Anuario del valle · ${$('an-anio').textContent}`;
    return;
  }
  const hay = S.cargado && R.n && !(S.errorCarga && !R.n);
  document.title = tituloConSaldo() && hay ? `${entero(R.sats)} sats · ${S.precio ? usd0(S.precio) : 'Libro DCA'}` : 'Libro DCA';
}

const cubierta = $('d-privado');
const raiz = document.documentElement;
const boton = $('s-ocultar');
const marca = '#discreto';
let vuelta = '', foco;
function direccion(hash) {
  try { history.replaceState(history.state, '', location.pathname + location.search + hash); } catch { /* la cubierta sigue visible */ }
}
function ocultar() {
  if (cubierta.open || (raiz.hasAttribute('data-tv') && location.hash !== marca)) return;
  foco = document.activeElement;
  vuelta = location.hash === marca ? '' : location.hash;
  raiz.dataset.discreto = '';
  pintarTitulo();
  pintarFavicon(0);
  if (location.hash !== marca) direccion(marca);
  // La foto es siempre la misma: no depende del libro, del saldo ni de los hitos.
  if (!$('pr-arte').firstChild) $('pr-arte').innerHTML = foto('privado', [1480, 760]);
  cubierta.showModal();
}
boton.addEventListener('click', ocultar);
// Un Escape accidental no vuelve a enseñar los importes. El botón queda
// enfocado, se puede volver con Intro, espacio o un toque.
cubierta.addEventListener('cancel', (e) => {
  e.preventDefault();
  if ($('pr-paisaje')) cerrarPaisaje();
});
$('pr-abrir').addEventListener('click', () => {
  if ($('pr-paisaje')) return;
  if (location.hash === marca) direccion(vuelta);
  delete raiz.dataset.discreto; // antes de cerrar: así la cubierta se aclara sobre el libro ya a la vista (ventanas.js) [644]
  cubierta.close();
  pintarTitulo();
  pintarFavicon(R.sats);
  (foco?.isConnected && foco !== document.body && foco.getClientRects().length ? foco : boton).focus({ preventScroll:true });
});
// tema.js anticipa la cubierta al primer dibujo. Si esa descarga falla,
// volver a consultar la dirección antes de que saldo.js pinte una cifra.
if (location.hash === marca || raiz.hasAttribute('data-discreto')) ocultar();
window.addEventListener('hashchange', () => {
  if (location.hash === marca) ocultar();
  else if (cubierta.open) direccion(marca);
});

// Una navegación termina la pantalla completa. En ella, el documento
// independiente del paisaje vive dentro de la cubierta, nunca sobre el
// saldo descubierto. Una recarga, un fallo de carga o Esc dejan la cubierta.
const panel = cubierta.querySelector('.pr-libro');
$('pr-cancelar').addEventListener('click', cerrarPaisaje);
function cerrarPaisaje() {
  $('pr-paisaje')?.remove();
  cubierta.classList.remove('pr-en-visita');
  cubierta.removeAttribute('aria-busy');
  $('pr-carga').hidden = true;
  panel.hidden = false;
  $('pr-ambiente').focus({preventScroll:true});
}

export function abrirVisitas() {
  if ($('pr-paisaje')) return;
  ocultar();
  if (!document.fullscreenElement || !cubierta.open) {
    location.assign('/ambiente');
    return;
  }
  const marco=document.createElement('iframe');
  marco.id='pr-paisaje';
  marco.title='El valle en modo visitas';
  marco.src='/ambiente/tv';
  marco.inert=true;
  panel.hidden=true;
  $('pr-carga').hidden=false;
  $('pr-cancelar').focus({preventScroll:true});
  cubierta.setAttribute('aria-busy','true');
  cubierta.classList.add('pr-en-visita');
  marco.addEventListener('load',()=>{
    if (!marco.isConnected) return;
    const salir=marco.contentDocument?.getElementById('am-salir');
    if (!salir) {
      cerrarPaisaje();
      return;
    }
    salir.addEventListener('click',e=>{
      e.preventDefault();
      cerrarPaisaje();
    });
    $('pr-carga').hidden=true;
    marco.inert=false;
    cubierta.removeAttribute('aria-busy');
    marco.focus({ preventScroll:true });
  });
  cubierta.append(marco);
}
$('pr-ambiente').addEventListener('click',e=>{
  if (!document.fullscreenElement || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  abrirVisitas();
});
