// (644) Lo que crece o se encoge en medio de la página: lo de debajo se corre a su nuevo sitio en vez de saltar. Nada se mide dos veces ni se anima el
// alto: cada pieza ya está en su lugar y solo se dibuja viniendo de donde estaba. Si se vuelve a tocar a medio camino, sigue desde ahí.
import { LLEGA, MEDIO, interfazQuieta } from './movimiento.js';

/** @type {WeakMap<HTMLElement, Animation>} */
const corre = new WeakMap();
/** Lo que va después de `el`, a su altura y a la de cada caja que lo contiene, y que ahora o después puede verse. */
function siguientes(/** @type {Element} */ el) {
  /** @type {HTMLElement[]} */
  const todas = [];
  for (let e = /** @type {Element | null} */ (el); e && e !== document.body && !(e instanceof HTMLDialogElement); e = e.parentElement) {
    for (let s = e.nextElementSibling; s && todas.length < 60; s = s.nextElementSibling) if (s instanceof HTMLElement && s.offsetParent) todas.push(s);
  }
  return todas;
}
/** Hace un cambio que mueve lo que va después de `el`, y lo acompaña. @param {Element} el @param {() => void} cambia */
export function acomodando(el, cambia) {
  const llega = mide(el);
  cambia();
  llega();
}
/** Toma nota de dónde está cada cosa; lo que devuelve, ya hecho el cambio, la trae desde ahí. */
function mide(/** @type {Element} */ el) {
  if (interfazQuieta() || document.hidden) return () => { /* cada cosa a su sitio y ya */ };
  const antes = new Map(siguientes(el).map((s) => [s, s.getBoundingClientRect()]));
  return () => {
    const H = innerHeight, mueve = [];
    for (const s of antes.keys()) corre.get(s)?.cancel(); // `antes` ya cuenta por dónde iban
    for (const [s, a] of antes) {
      const b = s.getBoundingClientRect(), dy = a.top - b.top;
      if (Math.abs(dy) > 1 && Math.abs(a.left - b.left) < 1 && b.height && Math.min(a.top, b.top) < H && Math.max(a.bottom, b.bottom) > 0) mueve.push([s, dy]);
    }
    // `translate` se suma a lo que la pieza ya tuviera en `transform`.
    for (const [s, dy] of mueve) corre.set(s, s.animate([{ translate: `0 ${dy}px`, offset: 0 }], { duration: MEDIO, easing: LLEGA }));
  };
}

/** @type {{ d: HTMLDetailsElement, llega: () => void } | null} El que se acaba de tocar. Uno que abre el programa no se anima. */
let tocado = null;
document.addEventListener('click', (e) => {
  const s = e.target instanceof Element ? e.target.closest('summary') : null, d = s?.parentElement;
  tocado = d instanceof HTMLDetailsElement ? { d, llega: mide(d) } : null;
}, true);
new MutationObserver((c) => {
  const t = tocado;
  if (!t || !c.some((x) => x.target === t.d)) return;
  tocado = null;
  t.llega();
  if (!t.d.open || interfazQuieta()) return;
  for (const n of t.d.children) if (n.tagName !== 'SUMMARY') n.animate([{ opacity: 0, translate: '0 -8px', offset: 0 }], { duration: MEDIO, easing: LLEGA });
}).observe(document.documentElement, { attributeFilter: ['open'], subtree: true });
