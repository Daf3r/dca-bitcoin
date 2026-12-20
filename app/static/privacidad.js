// Cubierta visual reversible. Mantiene el libro y el punto de lectura en la
// pestaña. Para dejar el dispositivo a otra persona hay que cerrar la sesión.
import { pintarFavicon } from './favicon.js';
import { $, R, S } from './estado.js';
import { entero, usd0 } from './calculos-portada.js';
import { osoPortada } from './arte-portada.js';

// Título de la pestaña con el saldo y el precio («121,567 sats · $75,928»): útil en la computadora con otra pestaña a la vista.
// Con una pantalla compartida el saldo quedaría a la vista, así que se puede apagar en «Tu cuenta» (por dispositivo).
const CLAVE_TITULO = 'libro.titulo';
export const tituloConSaldo = () => { try { return localStorage.getItem(CLAVE_TITULO) !== '0'; } catch { return true; } };
export function fijarTituloConSaldo(si) {
  try { if (si) localStorage.removeItem(CLAVE_TITULO); else localStorage.setItem(CLAVE_TITULO, '0'); } catch { /* vale para esta visita */ }
  pintarTitulo();
}
export function pintarTitulo() {
  if (document.documentElement.hasAttribute('data-discreto')) {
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
function ilustrar() {
  // El dibujo de la cubierta es independiente del libro, el saldo y los hitos.
  const luces = Array.from({ length: 33 }, (_,i) =>
    `<circle cx="${(i*151+48)%434}" cy="${3+((i*i+13)*23)%93}" r="${.6+(i%3)*.48}"/>`).join('');
  const pinos = Array.from({ length: 34 }, (_,i) => {
    const x = i * 14, y = 166-Math.abs(x-210)*.16, h = 14+i*31%25;
    return `M${x} ${y}l-10 3 7 -12 -4 2 7 -${h} 7 ${h} -4 -2 7 12Z`;
  }).join('');
  return `<svg class="pr-noche" viewBox="0 0 440 226" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="pr-cielo" x2="0" y2="1">
        <stop stop-color="#132245"/><stop offset=".45" stop-color="#366379"/>
        <stop offset=".69" stop-color="#f3b178"/><stop offset="1" stop-color="#56798d"/>
      </linearGradient>
    </defs>
    <path fill="url(#pr-cielo)" d="M0 0H440V226H0Z"/>
    <circle cx="336" cy="60" r="49" fill="#ffd583" opacity=".08"/>
    <path fill="#ffe6a4" d="M338 30A31 31 0 1 0 362 78A31 31 0 0 1 338 30"/>
    <g class="pr-estrellas" fill="#fff5be">${luces}</g>
    <path fill="#547187" d="M0 66 52 107 87 90 138 51 207 111 292 64 350 114 403 86 440 100V189H0Z"/>
    <path fill="#e2d6cf" d="M88 91 138 51 170 79 138 63 129 77 127 69ZM262 81 292 64 327 94 294 76 285 80 288 74Z"/>
    <path fill="#304960" d="M0 77 82 117 137 58 121 97 149 107 192 151 278 106 328 132 440 73V203H0Z"/>
    <path fill="#183947" d="M0 110Q230 166 440 104V226H0Z"/>
    <path fill="#112e3c" d="${pinos}M0 126Q196 193 440 122V226H0Z"/>
    <path fill="#386073" d="M0 156Q210 166 440 158L440 226H0Z"/>
    <path fill="#152d3b" d="M0 126Q50 140 141 162L2 167 101 182 0 192ZM440 138 295 164 426 171 305 184 440 188Z"/>
    <path fill="#ffd688" d="M316 166h31l-11 3h-25Zm-15 6h57l-40 3Zm16 6h49l-6 3h-55Z"/>
    <path fill="#0e2633" d="M0 160Q109 202 212 194T440 166V226H0Z"/>
    <path class="pr-faro" fill="#ffcc68" d="M64 124h6v8h-6Zm9 0h6v8h-6Zm8 9h6v8h-6Z"/>
    <path fill="#e4baa1" d="M54 124 71 106 92 126 72 114Z"/>
    <path fill="#ffa950" d="M50 177h7v3h-7zm33 7h4v3h-4zm303-3h5v4h-5Z"/>
  </svg>${osoPortada()}`;
}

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
  if (!$('pr-arte').firstChild) $('pr-arte').innerHTML = ilustrar();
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
  cubierta.close();
  delete raiz.dataset.discreto;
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
