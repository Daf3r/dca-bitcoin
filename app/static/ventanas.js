// (642) Una sola manera de abrir y cerrar ventanas: sale de donde se tocó, vuelve ahí y se puede interrumpir a medio camino. Vale para todas sin que
// ninguna haga nada: se mira el atributo `open` de cada `<dialog>`. Cerrar no espera a la animación: para el código y para el dedo la ventana ya no
// está desde el primer instante; lo que se ve irse ya no recibe toques.
import { CORTO, LARGO, LLEGA, MEDIO, VA, interfazQuieta } from './movimiento.js';

const raiz = document.documentElement;
/** Donde el navegador deja una ventana cerrada en la capa de arriba mientras se va, con su fondo. Donde no (Safari), se pone encima y se le hace el suyo. */
const CAPA = CSS.supports('overlay', 'auto');
/** Las que no: el gráfico crece desde su tarjeta (mercado.js) y la orilla es del valle. La cubierta de los importes tapa al instante, y destapa como las demás. */
const APARTE = new Set(['d-grafico', 'd-orilla', 'd-lente']);
/** @typedef {{ de: Element | null, x: number, y: number }} Toque */
/** @type {WeakMap<HTMLDialogElement, { toque: Toque | null, corre: Animation[], sale: boolean, tras: (() => void)[], fondo: string, sombra: HTMLElement | null, ancho: number, alto: number }>} */
const VENTANAS = new WeakMap();
/** @type {Set<HTMLDialogElement>} */
const saliendo = new Set();
const ficha = (/** @type {HTMLDialogElement} */ d) => {
  const v = VENTANAS.get(d) ?? { toque: null, corre: [], sale: false, tras: [], fondo: '', sombra: null, ancho: 0, alto: 0 };
  VENTANAS.set(d, v);
  return v;
};

/** @type {Toque | null} Lo último que se tocó. Un atajo de teclado no tiene sitio: la ventana sale del centro. */
let toque = null;
document.addEventListener('click', (e) => {
  const de = e.target instanceof Element ? e.target.closest('button, a, summary, label, [role="button"], [tabindex]') : null, r = de?.getBoundingClientRect();
  toque = e.detail || !r ? { de, x: e.clientX, y: e.clientY } : { de, x: r.x + r.width / 2, y: r.y + r.height / 2 };
}, true);
/** Dónde está ahora lo que se tocó: puede haberse corrido con la página. Si ya no se ve, donde estaba. */
function sitio(/** @type {Toque | null} */ t) {
  if (!t) return null;
  const r = t.de?.isConnected ? t.de.getBoundingClientRect() : null;
  if (!r?.width || r.bottom < 0 || r.top > innerHeight || r.width > innerWidth * 0.6) return [t.x, t.y];
  return [r.x + r.width / 2, r.y + r.height / 2];
}
/** De dónde sale y a dónde vuelve: una hoja del teléfono, del borde de abajo; una que llena la pantalla solo se aclara; las demás, de lo que se tocó. */
function lejos(/** @type {HTMLElement} */ d, /** @type {Toque | null} */ t) {
  const w = d.offsetWidth, h = d.offsetHeight, x = d.offsetLeft, y = d.offsetTop, W = innerWidth, H = innerHeight;
  if (w >= W - 1 && h >= H - 1) return { transform: 'none', opacity: 0, ms: MEDIO };
  if (W < 700 && w > W * 0.95 && y + h > H - 2) return { transform: `translate3d(0, ${H - y}px, 0)`, opacity: 1, ms: LARGO };
  const s = w * h > W * H * 0.3 ? 0.94 : 0.88, o = sitio(t) ?? [x + w / 2, y + h / 2];
  return { transform: `translate3d(${((1 - s) * (o[0] - x - w / 2)).toFixed(1)}px, ${((1 - s) * (o[1] - y - h / 2)).toFixed(1)}px, 0) scale(${s})`, opacity: 0, ms: MEDIO };
}
/** Para la hoja de anotar, que no es un `<dialog>`: de dónde sale, en `transform`. */
export const desdeElToque = (/** @type {HTMLElement} */ el) => lejos(el, toque).transform;
const quieta = (/** @type {HTMLDialogElement} */ d) => interfazQuieta() || APARTE.has(d.id) || document.hidden || raiz.hasAttribute('data-discreto') || typeof d.animate !== 'function';
/** Por dónde va ahora, si se estaba moviendo. */
const ahora = (/** @type {HTMLDialogElement} */ d, /** @type {Animation[]} */ corre) => {
  if (!corre.some((a) => a.playState === 'running')) return null;
  const { transform, opacity } = getComputedStyle(d);
  return { transform, opacity, fondo: getComputedStyle(d, '::backdrop').opacity };
};

function entra(/** @type {HTMLDialogElement} */ d) {
  const v = ficha(d), va = ahora(d, v.corre);
  // Lo que se iba a limpiar al irse ya no se limpia: quien la abre acaba de ponerle lo suyo.
  v.tras = [];
  recoge(d);
  v.toque = toque;
  v.ancho = innerWidth;
  v.alto = innerHeight;
  if (quieta(d) || d.id === 'd-privado') return;
  const { ms, ...de } = lejos(d, v.toque), desde = va ? { transform: va.transform, opacity: va.opacity } : de;
  v.corre = [
    d.animate([{ ...desde, offset: 0 }], { duration: ms, easing: LLEGA }),
    d.animate([{ opacity: va?.fondo ?? 0, offset: 0 }], { duration: MEDIO, easing: 'ease-out', pseudoElement: '::backdrop' }),
  ];
}
/** Antes de cerrarse: que el navegador no la quite todavía. Si al final no se cierra, se deshace. */
function prepara(/** @type {HTMLDialogElement} */ d) {
  if (!d.open || quieta(d) || d.querySelector('.valle-3d') || (!CAPA && [...document.querySelectorAll('dialog:modal')].some((o) => o !== d))) return;
  ficha(d).fondo = getComputedStyle(d, '::backdrop').background;
  d.toggleAttribute('data-se-va', true);
  setTimeout(() => { if (d.open) d.removeAttribute('data-se-va'); }, 0);
}
function sale(/** @type {HTMLDialogElement} */ d) {
  if (!d.hasAttribute('data-se-va') || !d.isConnected) { recoge(d); return; }
  const v = ficha(d), va = ahora(d, v.corre), { ms, ...a } = lejos(d, v.toque), corto = { duration: ms === LARGO ? MEDIO : CORTO, easing: VA, fill: /** @type {const} */ ('forwards') };
  for (const x of v.corre) x.cancel();
  v.sale = true;
  saliendo.add(d);
  const luz = [{ opacity: va?.fondo ?? 1 }, { opacity: 0 }];
  if (!CAPA) {
    v.sombra = document.createElement('div');
    v.sombra.className = 'ventana-sombra';
    v.sombra.style.background = v.fondo;
    d.before(v.sombra);
  }
  v.corre = [d.animate([va ? { transform: va.transform, opacity: va.opacity } : { transform: 'none', opacity: 1 }, a], corto),
    v.sombra ? v.sombra.animate(luz, corto) : d.animate(luz, { ...corto, pseudoElement: '::backdrop' })];
  const [mia] = v.corre;
  const fin = () => { if (v.corre[0] === mia) recoge(d); };
  mia.finished.then(fin, () => { /* se volvió a abrir */ });
  setTimeout(fin, corto.duration + 100); // sin cuadros (la página muy ocupada) la animación no termina, y lo que lleva escrito no se queda ahí
}
/** Ya no se ve: ahora sí se limpia lo suyo. */
function recoge(/** @type {HTMLDialogElement} */ d) {
  const v = ficha(d), { tras } = v;
  d.removeAttribute('data-se-va');
  for (const a of v.corre) a.cancel();
  v.sombra?.remove();
  Object.assign(v, { corre: [], sale: false, tras: [], sombra: null });
  saliendo.delete(d);
  for (const fn of tras) fn();
}
/** Para el `close` de una ventana: lo que vacía o quita lo que se ve corre cuando ya se fue. Lo demás (guardar, el foco) va aparte, enseguida. */
export function alIrse(/** @type {HTMLDialogElement} */ d, /** @type {() => void} */ fn) {
  const v = VENTANAS.get(d);
  if (v?.sale) v.tras.push(fn); else fn();
}

/** Al girar la pantalla, la fila o el botón pueden haber quedado fuera o bajo la barra. Sin giro se conserva el punto de lectura. */
export function devolverFoco(/** @type {HTMLDialogElement} */ d, /** @type {HTMLElement|null} */ control) {
  if (!control) return;
  control.focus({ preventScroll: true });
  const v = VENTANAS.get(d);
  if (!v || (v.ancho === innerWidth && v.alto === innerHeight)) return;
  requestAnimationFrame(() => {
    if (document.activeElement !== control || d.open) return;
    const r = control.getBoundingClientRect();
    if (!control.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) {
      control.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    }
  });
}

const { close } = HTMLDialogElement.prototype;
HTMLDialogElement.prototype.close = function (...r) {
  const abierta = this.open;
  prepara(this);
  close.apply(this, r);
  if (abierta) sale(this);
};
document.addEventListener('cancel', (e) => { if (e.target instanceof HTMLDialogElement) prepara(e.target); }, true);
document.addEventListener('submit', (e) => {
  const f = /** @type {HTMLFormElement} */ (e.target), d = f.closest('dialog');
  if (d && (/** @type {any} */ (e.submitter)?.formMethod || f.method) === 'dialog') prepara(d);
}, true);
new MutationObserver((c) => {
  for (const d of new Set(c.map((x) => x.target))) if (d instanceof HTMLDialogElement) {
    if (d.open) entra(d); else if (!ficha(d).sale) sale(d);
  }
}).observe(raiz, { attributeFilter: ['open'], subtree: true });
// Quien va con prisa no espera: si toca otra cosa y la que se va tenía algo que limpiar, se limpia antes de que ese toque haga lo suyo.
const conPrisa = () => { for (const d of [...saliendo]) if (ficha(d).tras.length) recoge(d); };
document.addEventListener('pointerdown', conPrisa, true);
document.addEventListener('keydown', () => { toque = null; conPrisa(); }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) for (const d of [...saliendo]) recoge(d); });
