// (647) De una pestaña a otra: lo de antes se va mientras lo nuevo llega, sin un cuadro vacío en medio. La pestaña cambia en el acto (para el código, para
// el dedo y para quien lee la pantalla); lo que se veía se queda un instante donde estaba, ya sin recibir toques, y se desvanece. Son las mismas tarjetas,
// no una copia: nada se vuelve a dibujar ni se mide de nuevo.
import { CORTO, LLEGA, MEDIO, conAmbiente, interfazQuieta } from './movimiento.js';

/** @type {Map<HTMLElement, Animation>} Las tarjetas que se están yendo. */
const yendose = new Map();
const PONE = ['left', 'top', 'width', 'height'];
// No lleva `inert`: obliga al navegador a repasar los estilos de todo lo que hay dentro, y en un teléfono el cambio tardaba un cuarto más. Que no reciba
// toques lo dice la hoja de estilos.

function suelta(/** @type {HTMLElement} */ el) {
  const a = yendose.get(el);
  if (!a) return;
  yendose.delete(el);
  delete el.dataset.sale;
  for (const q of el.querySelectorAll('[data-va-con]')) q.removeAttribute('data-va-con');
  for (const p of PONE) el.style.removeProperty(p);
  a.cancel();
  if (yendose.size) return;
  for (const q of document.querySelectorAll('[data-queda]')) q.removeAttribute('data-queda');
  document.getElementById('principal')?.removeAttribute('data-deja');
}

/**
 * Se llama antes de cambiar de pestaña, y lo que devuelve, después. `lado`: hacia dónde se va (−1, a la izquierda).
 * Si se vuelve a una pestaña que todavía se estaba yendo, regresa desde donde iba.
 */
export function releva(/** @type {HTMLElement} */ cuerpo, /** @type {string} */ de, /** @type {string} */ a, /** @type {number} */ lado) {
  for (const el of [...yendose.keys()]) if (el.dataset.p === a) {
    el.style.setProperty('--pe-op', getComputedStyle(el).opacity);
    suelta(el);
    setTimeout(() => el.style.removeProperty('--pe-op'), 400);
  }
  if (interfazQuieta() || document.hidden) return () => {};
  /** @type {[HTMLElement, DOMRect, string][]} */
  const salen = [];
  for (const el of /** @type {NodeListOf<HTMLElement>} */ (cuerpo.querySelectorAll(`[data-p="${de}"]`))) {
    if (el.parentElement?.closest('[data-p]') || yendose.has(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.height && r.bottom > 0 && r.top < innerHeight) salen.push([el, r, getComputedStyle(el).opacity]);
  }
  if (!salen.length) return () => {};
  // Antes del cambio, para que no lleguen a esconderse ni un instante: si se escondieran, lo que se mueve dentro empezaría de nuevo.
  cuerpo.dataset.deja = de;
  for (const [el, r] of salen) {
    el.dataset.sale = '';
    for (const q of el.querySelectorAll('[data-p]')) q.setAttribute('data-va-con', '');
    el.closest('.col-principal, .col-lateral')?.setAttribute('data-queda', '');
    el.style.left = el.style.top = '0px';
    el.style.width = `${r.width}px`;
    el.style.height = `${r.height}px`;
  }
  return () => {
    const ya = salen.map(([el]) => el.getBoundingClientRect());
    salen.forEach(([el, r, opacity], i) => {
      el.style.left = `${r.x - ya[i].x}px`;
      el.style.top = `${r.y - ya[i].y}px`;
      const va = el.animate([{ opacity, transform: 'none' }, { opacity: 0, transform: `translate3d(${conAmbiente() ? lado * 12 : 0}px, 0, 0)` }], { duration: CORTO, easing: LLEGA, fill: 'forwards' });
      yendose.set(el, va);
      va.finished.then(() => suelta(el), () => {});
    });
  };
}

/**
 * El osito del farol, cuando le toca caminar hacia el otro lado: se agacha tras la barra y asoma ya mirando hacia allá. Antes se daba la vuelta de un
 * cuadro a otro, y con el farol en el mismo sitio el cuerpo entero saltaba de un lado a otro. `antes`: cómo miraba.
 */
export function agacha(/** @type {Element} */ oso, /** @type {string | undefined} */ antes) {
  const g = oso.querySelector('.pe-oso-g'), tira = oso.querySelector('.pe-oso-tira'), llama = oso.querySelector('.oso-llama');
  if (!g || !tira || !llama || interfazQuieta()) return;
  const mira = antes === 'izq' ? 'scaleX(-1)' : 'none';
  g.animate({ transform: [mira, mira] }, MEDIO * 0.4);
  tira.animate([{ translate: '0 0', easing: 'ease-in' }, { translate: '0 100%', offset: 0.4, easing: LLEGA }, { translate: '0 0' }], MEDIO);
  llama.animate({ opacity: [1, 0, 1], offset: [0, 0.4, 1] }, MEDIO);
}
