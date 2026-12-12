// Las visitas se pueden mirar sin anotarlas. Se guarda solo la primera
// fecha de cada especie en este dispositivo, sin datos del libro.
import { especies, figuraFauna, paraje } from './arte-fauna.js';
import { $ } from './estado.js';
import { fechaLarga } from './lib.js';

const CLAVE = 'libro.fauna.vistas';
const ventana = $('d-fauna'), lista = $('fa-lista'), visita = $('m-fauna');
const accion = $('fa-marca'), aviso = $('fa-aviso');
const ids = Object.keys(especies), vistas = {};
let seleccion = null;
const actual = () => visita.hidden ? '' : visita.dataset.visita;
function leer() {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE));
    for (const id of ids) {
      const f = datos?.[id];
      if (typeof f === 'string' && /^\d{4}-\d\d-\d\d$/.test(f) && Number.isFinite(Date.parse(f)) &&
          new Date(f).toISOString().slice(0, 10) === f) vistas[id] = f;
      else delete vistas[id];
    }
  } catch { /* disponible sin almacenamiento */ }
}

/** Primera fecha anotada en este cuaderno. Si hubo varias aves o
 * animales ese día no sabemos cuál llegó antes. */
export function primeraVisita() {
  leer();
  const fecha = Object.values(vistas).sort()[0];
  if (!fecha) return null;
  const igual = ids.filter(id=>vistas[id]===fecha);
  const nombre = igual.length === 1 ? especies[igual[0]][0] : `${igual.length} especies`;
  return { fecha, nombre, svg:paraje(igual[0]) };
}

function dibujar() {
  const [nombre, sitio, pista] = especies[seleccion], presente = actual();
  const donde = vistas[seleccion] ? `Visto el ${fechaLarga(vistas[seleccion])}` : sitio;
  $('fa-nombre').textContent = nombre;
  $('fa-sitio').textContent = seleccion === presente ? 'Ahora en el valle' : sitio;
  $('fa-desc').textContent = vistas[seleccion] ? `${pista} ${donde}.` : pista;
  $('fa-animal').innerHTML = paraje(seleccion,true);
  accion.textContent = vistas[seleccion] ? 'Quitar del cuaderno' :
    seleccion === presente ? 'Anotar avistamiento' : presente ? `Ver ahora · ${especies[presente][0]}` : 'El valle descansa';
  accion.dataset.tipo = vistas[seleccion] ? 'quitar' : seleccion === presente ? 'anotar' : 'ahora';
  accion.disabled = !presente && !vistas[seleccion];
  $('fa-cuenta').textContent = `${Object.keys(vistas).length} de ${ids.length}`;
  for (const b of lista.children) {
    const id = b.dataset.especie;
    b.setAttribute('aria-pressed', String(id === seleccion));
    b.toggleAttribute('data-ahora', id === presente);
    b.toggleAttribute('data-visto', Boolean(vistas[id]));
    b.setAttribute('aria-label', `${especies[id][0]}${id === presente ? ', ahora en el valle' : ''}${vistas[id] ? ', anotado' : ''}`);
  }
}

function abrir() {
  if (ventana.open) return;
  leer();
  seleccion = actual() || ids.find((id) => vistas[id]) || ids[0];
  lista.innerHTML = ids.map((id) =>
    `<button type="button" data-especie="${id}" title="${especies[id][0]}">${figuraFauna(id)}</button>`).join('');
  aviso.textContent = 'Elige un animal para conocer su horario. Tus notas se guardan en este dispositivo.';
  dibujar();
  ventana.showModal();
  $('fa-hoja').scrollTop = 0;
}

lista.addEventListener('click', (e) => {
  const id = e.target.closest('[data-especie]')?.dataset.especie;
  if (!id) return;
  seleccion = id;
  dibujar();
  $('fa-hoja').scrollTop = 0;
  $('fa-nombre').focus({ preventScroll: true });
});
accion.addEventListener('click', () => {
  if (accion.dataset.tipo === 'ahora') {
    if (actual()) seleccion = actual();
    dibujar();
    return;
  }
  const quitar = accion.dataset.tipo === 'quitar';
  if (!quitar && actual() !== seleccion) { dibujar(); return; }
  if (quitar) delete vistas[seleccion];
  else vistas[seleccion] = window.libroCielo.dia();
  try {
    localStorage.setItem(CLAVE, JSON.stringify(vistas));
    aviso.textContent = quitar ? 'Se quitó la anotación de este dispositivo.' : `Anotaste un avistamiento de ${especies[seleccion][0].toLowerCase()}.`;
  } catch { aviso.textContent = 'El cambio solo se conservará durante esta visita.'; }
  dibujar();
});
$('fa-nombre').tabIndex = -1;
$('fa-cerrar').addEventListener('click', () => ventana.close());
ventana.addEventListener('close', () => { lista.replaceChildren(); $('fa-animal').replaceChildren(); });
visita.addEventListener('click', abrir);
$('pu-fauna').addEventListener('click', abrir);
visita.addEventListener('visita', () => { if (ventana.open) dibujar(); });
