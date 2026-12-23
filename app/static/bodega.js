// La bodega (campamento 492): tres repisas, una por mes, con un saquito por compra. Tocar uno abre su comprobante. En el monitor va al lado de la
// lista y la acompaña: cuando el mes que se lee ya no está en las repisas, pasa a los tres siguientes. Las cuentas son de `lib.js: repisas`.
import { $ } from './estado.js';
import { abrirComprobante } from './comprobante.js';
import { avisarMes } from './franja-ano.js';
import { entero, fechaCorta, fechaHablada, hoyISO, repisas, satsConUnidad } from './lib.js';

const caja = $('bodega'), via = $('bo-via'), rotulo = $('bo-rotulo'), A_LA_VEZ = 3;
let todas = [], desde = 0, mes = '', firma = '', nueva = '', caben = 0, filas = 1;

function saquito(s, i) {
  const b = Object.assign(document.createElement('button'), { type: 'button', className: 'bo-saco', tabIndex: -1 });
  b.dataset.clave = s.clave;
  b.dataset.tela = String(i % 3);
  if (s.venta) b.dataset.venta = '';
  if (s.clave === nueva) b.dataset.nuevo = '';
  b.style.setProperty('--bo-talla', s.talla.toFixed(3));
  b.dataset.dato = `${fechaCorta(s.fecha)} · ${s.venta ? '−' : ''}${satsConUnidad(s.sats)}`;
  b.setAttribute('aria-label', `${fechaHablada(s.fecha)}: ${s.venta ? 'venta de ' : ''}${satsConUnidad(s.sats)}. Ver comprobante`);
  return b;
}
function fila(sacos, clase) {
  const f = document.createElement('div');
  f.className = clase;
  f.style.setProperty('--bo-n', String(Math.max(sacos.length, 3)));
  f.append(...sacos.map(saquito));
  return f;
}
/** Los que caben a su tamaño van delante; donde hay sitio, el resto detrás. Si aún sobran, están los más nuevos y un cartelito dice cuántos faltan. */
function repisa(r) {
  const caja1 = document.createElement('div'), van = r.sacos.slice(-caben * filas), faltan = r.sacos.length - van.length;
  caja1.className = 'bo-repisa';
  caja1.dataset.mes = r.mes;
  caja1.setAttribute('role', 'group');
  caja1.setAttribute('aria-label', r.nombre);
  // El año, solo si no es este: así la placa cabe en su estante.
  const placa = Object.assign(document.createElement('p'), { className: 'bo-placa', textContent: r.mes.startsWith(hoyISO().slice(0, 4)) ? r.corto : r.nombre });
  placa.setAttribute('aria-hidden', 'true');
  // Detrás van los más viejos: los de delante son los últimos que llegaron.
  if (van.length > caben) caja1.append(fila(van.slice(0, van.length - caben), 'bo-sacos bo-fondo'));
  caja1.append(fila(van.slice(-caben), 'bo-sacos'), placa);
  if (faltan > 0) caja1.append(Object.assign(document.createElement('span'), { className: 'bo-faltan', textContent: `y ${entero(faltan)} más` }));
  return caja1;
}
function dibujar() {
  const ven = todas.slice(desde, desde + A_LA_VEZ), hoy = JSON.stringify([ven.map((r) => [r.nombre, r.sacos]), caben, filas]);
  if (hoy !== firma) {
    firma = hoy;
    const foco = via.contains(document.activeElement) ? document.activeElement.dataset.clave : '';
    via.replaceChildren(...ven.map(repisa));
    via.scrollLeft = 0;
    const b = (foco && via.querySelector(`[data-clave="${foco}"]`)) || via.querySelector('.bo-sacos:not(.bo-fondo) .bo-saco');
    if (b) b.tabIndex = 0;
    if (foco) (b ?? caja).focus({ preventScroll: true });
  }
  for (const r of via.children) r.toggleAttribute('data-leyendo', r.dataset.mes === mes);
}
/** Cuántos saquitos entran en una repisa (una zona de toque cada uno, que crece con la letra) y si hay sitio para otra fila. Con la pestaña cerrada no hay medida: se espera. */
function medir() {
  const ancho = via.firstElementChild?.querySelector('.bo-sacos')?.clientWidth ?? 0;
  if (!ancho) return false;
  const f = getComputedStyle(caja).getPropertyValue('--bo-filas').trim() === '2' ? 2 : 1, toque = parseFloat(getComputedStyle(caja).getPropertyValue('--toque')) || 48, c = Math.max(3, Math.floor(ancho / (f > 1 ? 44 : toque))), cambia = c !== caben || f !== filas;
  [caben, filas] = [c, f];
  return cambia;
}

/** Con lo que enseña la lista, por meses (vacío: no sale). `clave`: la compra recién anotada, que cae en su sitio. */
export function pintarBodega(movs, clave = '') {
  todas = repisas(movs);
  nueva = clave;
  caja.hidden = !todas.length;
  if (!todas.length) return;
  caben ||= 6;
  medir();
  acompanar();
  if (medir()) acompanar();
}
/** Al lado de la lista, si el mes que se lee ya no está en las repisas, pasan los tres que siguen. Encima de ella (el teléfono), siempre los últimos. */
function acompanar() {
  const fin = Math.max(0, todas.length - A_LA_VEZ), i = filas > 1 ? todas.findIndex((r) => r.mes === mes) : 0;
  if (i >= 0 && (i < desde || i >= desde + A_LA_VEZ)) desde = Math.floor(i / A_LA_VEZ) * A_LA_VEZ;
  desde = Math.min(desde, fin);
  dibujar();
}
avisarMes((m) => {
  mes = m;
  if (todas.length) acompanar();
});
if ('ResizeObserver' in window) new ResizeObserver(() => requestAnimationFrame(() => { if (!caja.hidden && medir()) acompanar(); })).observe(caja);

// El cartel de arriba dice qué hay en el saquito que se señala, y al señalar una fila de la lista se asoma el suyo.
const deSaco = (e) => e.target.closest?.('.bo-saco');
const leer = (b) => { rotulo.textContent = b ? b.dataset.dato : 'La bodega'; };
via.addEventListener('pointerover', (e) => { if (e.pointerType !== 'touch') leer(deSaco(e)); });
via.addEventListener('pointerleave', () => leer(null));
via.addEventListener('focusin', (e) => leer(deSaco(e)));
via.addEventListener('focusout', () => leer(null));
via.addEventListener('click', (e) => { const b = deSaco(e); if (b) abrirComprobante(b.dataset.clave); });
const lista = $('lista');
const asomar = (clave) => {
  via.querySelector('.bo-saco[data-asoma]')?.removeAttribute('data-asoma');
  if (clave) via.querySelector(`[data-clave="${clave}"]`)?.setAttribute('data-asoma', '');
};
lista.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') asomar(e.target.closest('li[data-clave]')?.dataset.clave); });
lista.addEventListener('pointerleave', () => asomar(''));

/** Una sola entrada con el tabulador; dentro, las flechas van de saquito en saquito y de repisa en repisa. */
via.addEventListener('keydown', (e) => {
  const b = deSaco(e);
  if (!b || e.altKey || e.ctrlKey || e.metaKey) return;
  const hay = [...via.querySelectorAll('.bo-saco')], i = hay.indexOf(b), r = b.closest('.bo-repisa'), x = b.offsetLeft;
  const cerca = (otra) => [...(otra?.querySelectorAll('.bo-sacos:not(.bo-fondo) .bo-saco') ?? [])].sort((p, q) => Math.abs(p.offsetLeft - x) - Math.abs(q.offsetLeft - x))[0];
  const va = { ArrowLeft: () => hay[i - 1], ArrowRight: () => hay[i + 1], ArrowUp: () => cerca(r.previousElementSibling), ArrowDown: () => cerca(r.nextElementSibling), Home: () => hay[0], End: () => hay.at(-1) }[e.key];
  if (!va) return;
  e.preventDefault();
  const otro = va();
  if (!otro) return;
  b.tabIndex = -1;
  otro.tabIndex = 0;
  otro.focus();
});
