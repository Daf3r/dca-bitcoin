// 590 a 592 · Lo que comparten las tarjetas vivas de Gráficos.
/** Una foto del valle como fondo, con la versión de la página. @param {string} n */
export const foto = (n) => { const u = new URL(`./${n}.webp`, import.meta.url); u.search = new URL(import.meta.url).search; return `url("${u.pathname}${u.search}")`; };
const ojo = 'IntersectionObserver' in window ? new IntersectionObserver((avisos) => {
  for (const { target, isIntersecting } of avisos) { target.toggleAttribute('data-visible', isIntersecting); if (isIntersecting) target.dataset.llego = ''; }
}, { threshold: 0.15 }) : null;
const cerca = ojo ? new IntersectionObserver((avisos) => { for (const { target, isIntersecting } of avisos) if (isIntersecting) { target.dataset.cerca = ''; cerca.unobserve(target); } }, { rootMargin: '500px' }) : null;
/** `data-cerca`, cuando toca pedir sus fotos; `data-visible`, mientras se ve (lo que se mueve solo corre ahí); `data-llego`, desde la primera vez. @param {HTMLElement} caja */
export function seVe(caja) {
  if (!ojo) { caja.dataset.cerca = caja.dataset.llego = ''; return; }
  ojo.observe(caja); cerca.observe(caja);
}
