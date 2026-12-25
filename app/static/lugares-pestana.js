// (563) Las pestañas son lugares. Con el valle en 3D, al ir a una pestaña queda arriba, bajo la mini-cabecera, una franja de la escena, y la
// cámara vuela al sitio de esa pestaña: por donde vas (Resumen), la laguna (Gráficos), la plaza (Historia) o el viaducto (Movimientos).
// Arriba del todo sigue la portada, con el saldo. No se crea ni se mide nada nuevo: es el mismo lienzo, que asoma un poco. Desde dónde se
// mira cada lugar está en `valle3d/fuente/franjas.js`. Sin 3D, con «Esenciales», en «Todo junto» o en la tele, las pestañas van como siempre.
import { $, reducido } from './estado.js';
import { asoma, enDock } from './pestanas.js';

const raiz = document.documentElement, escena = /** @type {HTMLElement} */ (document.querySelector('.escena'));
/** @type {any} el valle, mientras está en la portada */
let valle = null;
let presta = () => false, avisa = () => {};
let pestana = $('principal').dataset.pestana || 'resumen', puesta = '', viene = 0, tope = 0, toca = false;

/** Cuánto asoma, en píxeles. En una pantalla muy baja, nada: ahí hace falta todo el alto para leer. Se cuenta con el alto del documento:
 * `innerHeight` cambia un instante en el teléfono, con la barra del navegador y mientras entra una pestaña. */
export const altoFranja = () => { const h = raiz.clientHeight; return h < 560 ? 0 : Math.round(Math.min(200, Math.max(96, h * (h < 800 ? 0.145 : 0.17)))); };
const cabe = () => Boolean(valle) && !presta() && enDock() && !raiz.hasAttribute('data-tv') && !raiz.hasAttribute('data-en-orilla') && altoFranja() > 0;
/** Hasta dónde se baja al llegar a una pestaña: ahí se ve la franja entera. */
const mide = () => { tope = $('principal').getBoundingClientRect().top + scrollY - $('minicab').offsetHeight - altoFranja(); };
/** Se mira el lugar desde la mitad del camino hacia abajo, y la portada, más arriba; entre las dos, lo que ya estaba. */
const abajo = () => viene > 0 || (tope > 0 && scrollY > tope * (puesta ? 0.42 : 0.6));

/** Lleva la cámara a donde toca, si no está ya. `deUna`: sin vuelo, cuando la escena no se ve. */
function pon(deUna = false) {
  if (!valle) return;
  const va = cabe() && abajo() ? pestana : '';
  if (va === puesta) return;
  const seVe = !raiz.hasAttribute('data-escena-fuera') && scrollY < tope + altoFranja();
  const de = puesta;
  puesta = va;
  if (va) raiz.dataset.franja = va; else delete raiz.dataset.franja;
  // De pie, entre la portada y un lugar la cámara gira bastante más: va un poco más despacio.
  valle.ve(va || 'portada', deUna || !seVe ? 0.01 : valle.ligero && !(va && de) ? 1.35 : 1);
  if (encima) avisa();
}
asoma.alto = () => (cabe() ? altoFranja() : 0);
asoma.va = () => {
  if (!cabe()) return;
  mide();
  clearTimeout(viene);
  viene = setTimeout(() => { viene = 0; pon(); avisa(); }, 900); // lo que tarda la página en llegar
  pon();
};

/** El valle ya está en la portada. `ocupado`: si ahora lo tiene otra ventana. `descansa`: a quién avisar cuando el dedo va por el contenido. */
export function enciende(/** @type {any} */ v, /** @type {() => boolean} */ ocupado, /** @type {() => void} */ descansa) {
  valle = v;
  presta = ocupado;
  avisa = descansa;
  mide();
  pon(true);
}
export function apaga() {
  valle = null;
  puesta = '';
  delete raiz.dataset.franja;
}
/** Volvió de otra ventana, que deja la cámara en la portada: se la lleva a su lugar. */
export function regresa() {
  puesta = '';
  delete raiz.dataset.franja;
  if (encima) avisa();
  requestAnimationFrame(() => { mide(); pon(); });
}
/** Si la página va camino de una pestaña: entonces el valle no se para al deslizar, y los dos llegan juntos. */
export const yendo = () => viene > 0;
/** En el teléfono, con el dedo sobre el contenido (un gráfico, una fila), el valle espera: todo el aparato es para lo que se toca. */
export const conElDedo = () => toca && Boolean(puesta);
/** Con la hoja de anotar o una ventana encima, la franja no se mira: el valle espera, como cuando quedaba fuera de la vista, y retoma donde iba. */
export const tapada = () => encima && Boolean(puesta);
let encima = false, tEncima = 0;
const miraEncima = () => {
  clearTimeout(tEncima);
  const si = Boolean(document.querySelector('dialog[open], .hoja.abierta')), cambia = () => { if (encima === si) return; encima = si; avisa(); };
  // Se para cuando lo de atrás ya se oscureció, y se despierta en el acto.
  if (si) tEncima = setTimeout(cambia, 320); else cambia();
};
new MutationObserver(miraEncima).observe(document.body, { subtree: true, attributeFilter: ['open'] });
new MutationObserver(miraEncima).observe($('hoja'), { attributeFilter: ['class'] });

document.addEventListener('libro:pestana', (e) => {
  pestana = /** @type {CustomEvent} */ (e).detail.pestana || 'resumen';
  if (puesta) pon();
});
addEventListener('scroll', () => pon(), { passive: true });
new ResizeObserver(() => { if (valle) { mide(); pon(); } }).observe($('montana'));
new MutationObserver(() => { if (raiz.hasAttribute('data-tv')) pon(true); else regresa(); }).observe(raiz, { attributeFilter: ['data-tv'] });
// (517) A la orilla de las paradas la cámara va por su cuenta: aquí solo se suelta, y al volver se mira otra vez dónde quedó la página.
new MutationObserver(() => {
  if (!raiz.hasAttribute('data-en-orilla')) { if (valle) regresa(); return; }
  clearTimeout(viene);
  viene = 0;
  puesta = '';
  delete raiz.dataset.franja;
  avisa();
}).observe(raiz, { attributeFilter: ['data-en-orilla'] });
// Los botones de la portada siguen ahí con el teclado, aunque en la franja no se vean: al llegar a uno, la página sube a donde está.
escena.addEventListener('focusin', () => { if (puesta) scrollTo({ top: 0, behavior: reducido() ? 'auto' : 'smooth' }); });
const dedo = (/** @type {boolean} */ si) => () => { if (toca === si || !valle?.ligero) return; toca = si; avisa(); };
$('principal').addEventListener('pointerdown', dedo(true), { passive: true });
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, dedo(false), { passive: true });
