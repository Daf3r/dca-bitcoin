// (Campamento 69, ideas 73 y 77) La paleta de comandos de la computadora: Ctrl+K (o ⌘K) y «?» abren una lista corta de lo que se puede
// hacer (anotar, repetir la última, ir a una pestaña, buscar, tema, unidad, tu cuenta, qué hay de nuevo), con su atajo al lado; se
// escribe para filtrar, se elige con las flechas y Enter. Es la ayuda de los atajos y se apaga con ellos («Tu cuenta»). No hace nada con
// una hoja o un diálogo abierto. Solo ofrece lo que ya está en la interfaz: a quien solo mira no le salen los comandos de anotar.
import { $, esAdmin } from './estado.js';
import { ico } from './iconos.js';
import { trazoCuenta } from './arte-cuenta.js';
import { atajosActivos } from './atajos.js';
import { mostrarCambios } from './cambios.js';
import { siguienteTema } from './cuenta.js';
import { abrirHoja, hoja } from './hoja.js';
import { enPestanas, irAPestana } from './pestanas.js';
import { actualizarMarca } from './historia.js';

const dlg = $('d-paleta'), campo = $('pl-campo'), lista = $('pl-lista'), vacia = $('pl-vacia');
const plano = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Los comandos de ahora mismo: `[texto, atajo, hacer, sinónimos, dibujo decorativo]`. */
function comandos() {
  const c = [];
  if (esAdmin()) {
    c.push(['Anotar compra', 'A', () => abrirHoja(), 'nueva comprar apuntar', ico('sumar')]);
    c.push(['Repetir la última compra', '', () => { abrirHoja(); const b = $('h-repetir'); if (!b.hidden) b.click(); }, 'misma otra vez', ico('copiar')]);
  }
  if (enPestanas()) for (const [id, nombre, mas, dibujo] of [
    ['resumen', 'Resumen', 'inicio montaña saldo', 'cordillera'],
    ['graficos', 'Gráficos', 'precio valor nodo', 'columnas'],
    ['historia', 'Historia', 'medallas sellos diario', 'bitacora'],
    ['movimientos', 'Movimientos', 'lista compras traslados', 'flujos'],
  ]) c.push([`Ir a ${nombre}`, '', () => irAPestana(id), mas, ico(dibujo)]);
  if (!$('l-ctl').hidden) c.push(['Buscar en la lista', '/', () => { if (enPestanas()) irAPestana('movimientos'); $('l-buscar').focus(); }, 'encontrar nota mes monto', trazoCuenta('buscar')]);
  c.push(['Cambiar el tema', 'T', () => siguienteTema(), 'claro oscuro noche dia color', trazoCuenta('tema')]);
  c.push(['Cambiar la unidad del saldo', 'U', () => $('s-saldo-v').click(), 'sats btc bitcoin', ico('monedas')]);
  c.push(['Ocultar importes', 'P', () => $('s-ocultar').click(), 'privacidad tapar saldo discreto', trazoCuenta('ocultar')]);
  const anio = actualizarMarca();
  if (anio) c.push([`Volver al álbum de ${anio}`, '', () => $('dc-retomar').click(), 'historia retomar año marcapáginas', trazoCuenta('retomar')]);
  c.push(['Abrir «Tu cuenta»', '', () => $('cuenta-btn').click(), 'ajustes avisos salir preferencias', trazoCuenta('cuenta')]);
  c.push(['Qué hay de nuevo', '', () => mostrarCambios(), 'novedades cambios version', trazoCuenta('novedades')]);
  return c;
}
let visibles = [], elegido = 0;
function pintar() {
  const q = plano(campo.value.trim());
  visibles = comandos().filter(([t, , , mas]) => !q || plano(`${t} ${mas}`).includes(q));
  elegido = Math.min(elegido, Math.max(0, visibles.length - 1));
  lista.replaceChildren(...visibles.map(([t, atajo, , , dibujo], i) => {
    const li = document.createElement('li');
    li.id = `pl-o${i}`;
    li.setAttribute('role', 'option');
    li.setAttribute('aria-selected', String(i === elegido));
    const s = document.createElement('span');
    s.textContent = t;
    // Solo los trazos locales pasan por HTML. El texto siempre es un nodo.
    li.insertAdjacentHTML('afterbegin', dibujo);
    li.append(s);
    if (atajo) { const k = document.createElement('kbd'); k.textContent = atajo; li.append(k); }
    return li;
  }));
  vacia.hidden = visibles.length > 0;
  if (visibles.length) campo.setAttribute('aria-activedescendant', `pl-o${elegido}`); else campo.removeAttribute('aria-activedescendant');
}
function marcar(i) {
  if (!visibles.length) return;
  elegido = (i + visibles.length) % visibles.length;
  [...lista.children].forEach((li, k) => li.setAttribute('aria-selected', String(k === elegido)));
  campo.setAttribute('aria-activedescendant', `pl-o${elegido}`);
  lista.children[elegido].scrollIntoView({ block: 'nearest' });
}
function hacer(i) {
  const c = visibles[i];
  if (!c) return;
  dlg.close();
  c[2]();
}
export function abrirPaleta() {
  if (dlg.open || !hoja.hidden || document.querySelector('dialog[open]')) return;
  campo.value = '';
  elegido = 0;
  pintar();
  dlg.showModal();
  campo.focus();
  lista.scrollTop = 0;
}
campo.addEventListener('input', () => { elegido = 0; pintar(); lista.scrollTop = 0; });
campo.addEventListener('keydown', (e) => {
  if (e.isComposing) return;
  if (e.key === 'ArrowDown') { e.preventDefault(); marcar(elegido + 1); } else if (e.key === 'ArrowUp') { e.preventDefault(); marcar(elegido - 1); } else if (e.key === 'Home') { e.preventDefault(); marcar(0); } else if (e.key === 'End') { e.preventDefault(); marcar(visibles.length - 1); } else if (e.key === 'Enter') { e.preventDefault(); hacer(elegido); }
});
lista.addEventListener('click', (e) => { const li = e.target.closest('li'); if (li) hacer([...lista.children].indexOf(li)); });
lista.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const li = e.target.closest('li'); if (li && li.getAttribute('aria-selected') !== 'true') marcar([...lista.children].indexOf(li)); });
$('pl-cerrar').addEventListener('click', () => dlg.close());
document.addEventListener('keydown', (e) => {
  if (!atajosActivos() || e.defaultPrevented || e.repeat || e.altKey) return;
  const k = (e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'k';
  const ayuda = e.key === '?' && !e.ctrlKey && !e.metaKey && !e.target.closest?.('input, textarea, select, [contenteditable="true"]');
  if (!k && !ayuda) return;
  if (dlg.open) { if (k) { e.preventDefault(); dlg.close(); } return; }
  if (!hoja.hidden || document.querySelector('dialog[open]')) return;
  e.preventDefault();
  abrirPaleta();
});
