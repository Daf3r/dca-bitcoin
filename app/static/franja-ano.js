// La franja del año (campamento 475): los doce meses encima de la lista. Tocas uno y la lista va ahí; el que se está viendo lleva la píldora
// de tinta y cambia al bajar. Con varios años se desliza (en el monitor, un año por página y sus flechas). Aquí va lo que se ve y se toca:
// las cuentas son de `lib.js: franjaDelAno` y qué filas hacen falta lo decide `lista.js: saltarA`.
import { $, reducido } from './estado.js';
import { franjaDelAno } from './lib.js';

const caja = $('franja'), via = $('fr-via'), antes = $('fr-antes'), despues = $('fr-despues');
let meses = new Map(); // 'AAAA-MM' → su mes, solo los que tienen algo
let firma = '', marcado = '', ultimo = '', entro = '', viaja = false, plazo = 0, alTocar = null, alMarcar = null, observador = null;
/** (492) Quién más quiere saber qué mes se está viendo: la bodega. */
export function avisarMes(f) { alMarcar = f; if (marcado) f(marcado); }

const boton = (mes) => via.querySelector(`[data-mes="${mes}"]`);
const cabecera = (mes) => document.querySelector(`#lista details[data-balance="${mes}"]`);

function dibujar(anos) {
  via.replaceChildren(...anos.map(({ ano, meses: doce }) => {
    const g = document.createElement('div');
    g.className = 'fr-ano';
    const rotulo = Object.assign(document.createElement('b'), { textContent: ano });
    rotulo.setAttribute('aria-hidden', 'true'); // cada mes ya dice su año
    g.append(rotulo, ...doce.map((m) => {
      const b = Object.assign(document.createElement('button'), { type: 'button', className: 'fr-mes', tabIndex: -1, disabled: !m.n, title: m.nombre });
      b.dataset.mes = m.mes;
      b.setAttribute('role', 'option');
      b.setAttribute('aria-selected', 'false');
      if (m.n) b.style.setProperty('--fr-alto', `${(0.25 + 0.85 * m.peso).toFixed(2)}rem`);
      // A la vista, tres letras; el resto del nombre va detrás, sin tamaño: así «oct» y lo que se oye o se dicta («Octubre 2026…») son un solo texto.
      b.append(m.nombre.slice(0, 3), Object.assign(document.createElement('small'), { textContent: m.nombre.slice(3) }));
      return b;
    }));
    return g;
  }));
}

/**
 * Deja el mes a la vista dentro de la franja, sin mover la página: su año entero donde cabe y, si no, más o menos en el centro. El año pegado
 * a la izquierda no parte nunca un mes por la mitad: a su lado empieza uno.
 */
function acomodar(b, suave) {
  const g = b.parentElement, ancho = b.getBoundingClientRect().width, van = [...g.children].indexOf(b) - 1;
  const hueco = via.clientWidth - g.firstElementChild.offsetWidth, caben = Math.min(12, Math.floor(hueco / ancho));
  via.lastElementChild.style.paddingRight = caben < 12 ? `${hueco - caben * ancho}px` : ''; // para que también cuadre al llegar al final
  const left = g.offsetLeft + (caben < 12 ? Math.max(0, van - Math.floor((caben - 1) / 2)) * ancho : 0);
  via.scrollTo({ left, behavior: suave && !reducido() ? 'smooth' : 'instant' });
}
/** Un solo punto de entrada con el tabulador: el mes que se está viendo o, con el foco dentro, donde esté. */
function entrada(b) {
  for (const x of via.querySelectorAll('[tabindex="0"]')) x.tabIndex = -1;
  b.tabIndex = 0;
}
// La marca es `aria-selected` y no `aria-current`: hay reglas `:has([aria-current])` en la barra de pestañas y, con ellas, cada cambio de mes
// obligaba al navegador a repasar los estilos de toda la página mientras se baja.
const elegido = () => via.querySelector('[aria-selected="true"]');
function marcar(mes, suave = true) {
  const b = boton(mes);
  if (!b) return;
  elegido()?.setAttribute('aria-selected', 'false');
  b.setAttribute('aria-selected', 'true');
  marcado = mes;
  alMarcar?.(mes);
  if (!via.contains(document.activeElement)) entrada(b);
  acomodar(b, suave);
}
function flechas() {
  antes.disabled = via.scrollLeft < 4;
  despues.disabled = via.scrollLeft + via.clientWidth > via.scrollWidth - 4;
}

/**
 * Pinta la franja con los movimientos que enseña la lista (vacío: no sale). `saltar(mes, fila)` lleva la lista a un mes.
 * Si nada cambió, no se toca: se quedan el foco y lo que se haya deslizado.
 */
export function pintarFranja(movs, saltar) {
  const anos = franjaDelAno(movs);
  alTocar = saltar;
  meses = new Map(anos.flatMap((a) => a.meses).filter((m) => m.n).map((m) => [m.mes, m]));
  caja.hidden = !anos.length;
  const nueva = [...meses.values()].map((m) => m.nombre).join();
  if (nueva === firma) return;
  firma = nueva;
  const foco = via.contains(document.activeElement) ? document.activeElement.dataset.mes : '';
  dibujar(anos);
  antes.hidden = despues.hidden = anos.length < 2;
  const mes = meses.has(marcado) ? marcado : '';
  marcado = ultimo = '';
  if (!anos.length) return;
  marcar(mes || movs[0].fecha.slice(0, 7), false);
  if (foco) (boton(foco) ?? boton(marcado)).focus({ preventScroll: true });
  flechas();
}

/** La cabecera del mes marcado está en la pantalla. */
function seVe() {
  const c = cabecera(marcado)?.getBoundingClientRect();
  return Boolean(c && c.bottom > 0 && c.top < innerHeight);
}

/**
 * Mira qué mes va pasando por arriba: el último cuya cabecera ya subió hasta el primer cuarto de la pantalla. Solo se vuelve a marcar cuando
 * ese mes cambia: así, tras tocar uno del final (que no llega hasta arriba porque la página se acaba), la marca se queda en el que se tocó.
 * Con `callado`, el primer aviso solo toma nota; pero si el mes marcado ya no está a la vista (quien sube otra vez nada más llegar), manda lo que se ve.
 */
export function seguirMeses(callado = false) {
  observador?.disconnect();
  if (viaja || caja.hidden || !('IntersectionObserver' in window)) return;
  const todas = [...document.querySelectorAll('#lista details[data-balance]')], pasadas = new Set();
  observador = new IntersectionObserver((avisos) => {
    for (const a of avisos) pasadas[a.isIntersecting ? 'add' : 'delete'](a.target);
    const va = (todas.filter((d) => pasadas.has(d)).at(-1) ?? todas[0]).dataset.balance, cambia = callado ? !seVe() : va !== ultimo;
    ultimo = va;
    if (cambia) marcar(va);
    callado = false;
  }, { rootMargin: '99999px 0px -75% 0px' });
  for (const d of todas) observador.observe(d);
}

/** Se acabó el viaje: si el mes que se tocó está a la vista, sigue marcado; si a medio camino se fue a otra parte, manda lo que se ve. */
function llegar() {
  const esta = seVe();
  viaja = false;
  if (!esta) ultimo = '';
  seguirMeses(esta);
}
window.addEventListener('scrollend', () => { if (viaja) llegar(); });

/** Lleva la lista a la cabecera de un mes ya pintado, justo bajo la franja. De lejos (o sin efectos) va directo: solo se anima lo cercano. */
export function llevarA(mes, directo) {
  const cab = cabecera(mes);
  if (!cab) return;
  const e = getComputedStyle(caja), pegada = e.position === 'sticky' ? parseFloat(e.top) + caja.offsetHeight : $('minicab').offsetHeight;
  const falta = cab.getBoundingClientRect().top - pegada - 10;
  const top = Math.min(Math.max(0, scrollY + falta), document.documentElement.scrollHeight - innerHeight);
  // Durante el viaje no se van marcando los meses que pasan de largo.
  viaja = !directo && !reducido() && Math.abs(falta) < innerHeight * 3 && Math.abs(top - scrollY) > 2;
  observador?.disconnect();
  marcar(mes);
  window.scrollTo({ top, behavior: viaja ? 'smooth' : 'instant' });
  if (!viaja) {
    cab.classList.add('fr-llega');
    cab.addEventListener('animationend', () => cab.classList.remove('fr-llega'), { once: true });
    llegar();
  }
  // Donde no hay `scrollend`, el viaje se da por terminado a los 0.9 s; donde lo hay, el plazo es solo por si se corta antes de moverse.
  clearTimeout(plazo);
  if (viaja) plazo = setTimeout(() => { if (viaja) llegar(); }, 'onscrollend' in window ? 2500 : 900);
}

via.addEventListener('click', (e) => {
  const m = meses.get(e.target.closest('.fr-mes')?.dataset.mes);
  if (m) alTocar?.(m.mes, m.fila);
});
/** Con el teclado: flechas de mes en mes (salta los vacíos), Inicio y Fin, y Re Pág y Av Pág de año en año. */
via.addEventListener('keydown', (e) => {
  const mes = e.target.closest('.fr-mes')?.dataset.mes;
  if (!mes || e.altKey || e.ctrlKey || e.metaKey) return;
  // Lo que sigue a la franja es el mes marcado, que es lo que se ve debajo; no la primera fila, que puede quedar cien más arriba.
  if (e.key === 'Tab' && !e.shiftKey) {
    const s = cabecera(marcado)?.querySelector('summary');
    if (s) { e.preventDefault(); entro = marcado; s.focus(); }
    return;
  }
  const hay = [...meses.keys()], i = hay.indexOf(mes), otro = (n) => `${Number(mes.slice(0, 4)) + n}${mes.slice(4)}`;
  const va = {
    ArrowLeft: () => hay[i - 1], ArrowRight: () => hay[i + 1], Home: () => hay[0], End: () => hay.at(-1),
    PageUp: () => hay.filter((m) => m <= otro(-1)).at(-1) ?? hay[0], PageDown: () => hay.find((m) => m >= otro(1)) ?? hay.at(-1),
  }[e.key];
  if (!va) return;
  e.preventDefault();
  const b = boton(va() ?? mes);
  entrada(b);
  b.focus({ preventScroll: true });
  acomodar(b, true);
});
$('lista').addEventListener('keydown', (e) => {
  if (e.key !== 'Tab' || !e.shiftKey || caja.hidden || !e.target.matches('summary') || e.target.parentElement.dataset.balance !== entro) return;
  e.preventDefault();
  via.querySelector('[tabindex="0"]')?.focus({ preventScroll: true });
});

/** Las flechas de año: solo donde el año cabe entero (el monitor); con el dedo, la franja se desliza. */
function pasarAno(n) {
  const anos = [...via.children], i = anos.filter((g) => g.offsetLeft <= via.scrollLeft + 8).length - 1;
  via.scrollTo({ left: (anos[i + n] ?? anos[i]).offsetLeft, behavior: reducido() ? 'instant' : 'smooth' });
}
antes.addEventListener('click', () => pasarAno(-1));
despues.addEventListener('click', () => pasarAno(1));
via.addEventListener('scroll', flechas, { passive: true });
// Al volver a la pestaña, girar el teléfono o cambiar la letra, el mes marcado sigue a la vista.
if ('ResizeObserver' in window) new ResizeObserver(() => {
  const b = elegido();
  if (b && via.clientWidth) acomodar(b, false);
  flechas();
}).observe(via);
