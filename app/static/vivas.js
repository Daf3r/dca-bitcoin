// 590 a 592 · Lo que comparten las tarjetas vivas de Gráficos.
/** Una foto del valle como fondo, con la versión de la página. @param {string} n */
export const foto = (n) => { const u = new URL(`./${n}.webp`, import.meta.url); u.search = new URL(import.meta.url).search; return `url("${u.pathname}${u.search}")`; };
const ojo = 'IntersectionObserver' in window ? new IntersectionObserver((avisos) => {
  for (const { target, isIntersecting } of avisos) { target.toggleAttribute('data-visible', isIntersecting); if (isIntersecting) target.dataset.llego = ''; }
}, { threshold: 0.15 }) : null;
/** Lo que hay que pedir al acercarse. @type {Map<Element, () => void>} */
const pide = new Map();
const cerca = ojo ? new IntersectionObserver((avisos) => { for (const { target, isIntersecting } of avisos) if (isIntersecting) { target.dataset.cerca = ''; pide.get(target)?.(); } }, { rootMargin: '500px' }) : null;
/** `data-cerca`, cuando toca pedir sus fotos (y `alLlegar`, lo que pida al servidor, cada vez que se acerca); `data-visible`, mientras se ve (lo que se mueve solo corre ahí); `data-llego`, desde la primera vez. @param {HTMLElement} caja @param {() => void} [alLlegar] */
export function seVe(caja, alLlegar) {
  if (!ojo) { caja.dataset.cerca = caja.dataset.llego = ''; alLlegar?.(); return; }
  if (alLlegar) pide.set(caja, alLlegar);
  ojo.observe(caja); cerca.observe(caja);
}
let sitio = { e: /** @type {Element | null | undefined} */ (null), y: 0 };
/**
 * Pinta sin mover lo que se está leyendo más abajo: las tarjetas llegan tarde (la luna espera al nodo) y Safari no compensa el salto. Se corrige
 * solo lo que el navegador no haya corregido ya. Se recuerda dónde estaba: si no, el redondeo sumaría un píxel en cada reconexión del nodo.
 * @param {Element} ultima la última de estas tarjetas @param {() => void} pinta
 */
export function sinSalto(ultima, pinta) {
  const y = (/** @type {Element} */ e) => e.getBoundingClientRect().top, sigue = (/** @type {Element | null} */ e) => e && ultima.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING && y(e) > 0 && y(e) < innerHeight;
  const e = scrollY > 0 ? [document.activeElement, document.elementFromPoint(innerWidth / 2, innerHeight / 2)].find(sigue) : null;
  if (e && (e !== sitio.e || Math.abs(y(e) - sitio.y) >= 2)) sitio = { e, y: y(e) };
  pinta();
  const salto = e?.isConnected ? Math.round(y(e) - sitio.y) : 0;
  if (salto) scrollBy({ top: salto, behavior: 'instant' });
}
