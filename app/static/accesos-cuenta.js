// Atajos por dispositivo. Solo se guardan los identificadores de las acciones.
// Al abrir, se vuelve a comprobar el permiso de cada fila con la sesión actual.
import { $ } from './estado.js';
import { trazoCuenta } from './arte-cuenta.js';

const CLAVE = 'libro.cuenta.accesos';
const iniciales = ['metas', 'historia', 'tv'];
const nombres = {
  pueblo: 'Pueblo', invitar: 'Invitar',
  metas: 'Metas', historia: 'Historia', tv: 'Modo TV', ambiente: 'Paisaje', cumple: 'Cumpleaños', avisos: 'Avisos',
  tema: 'Tema', efectos: 'Efectos', letra: 'Letra', sesiones: 'Sesiones', novedades: 'Novedades',
  montana: 'Montaña', historial: 'Historial', datos: 'Datos', sistema: 'Sistema',
};
const panel = $('dc-personalizar'), lista = $('dc-favoritos'), cambios = $('dc-opciones');
const editar = $('dc-editar'), ayuda = $('dc-accesos-ayuda'), aviso = $('dc-accesos-aviso');
const acceso = (k) => document.querySelector(`#dc-menu :is([data-cuenta="${k}"], [data-ajuste="${k}"])`);
const autorizado = (k) => Object.hasOwn(nombres, k) && (k === 'metas' || acceso(k)?.hidden === false);
const limite = 3;
let elegidos, temporal;
function leer() {
  let guardados;
  try { guardados = JSON.parse(localStorage.getItem(CLAVE)); } catch { /* solo esta visita */ }
  const ids = temporal ?? (Array.isArray(guardados) ? guardados : iniciales);
  const permitidos = [...new Set(ids.filter((k) => typeof k === 'string' && autorizado(k)))].slice(0, limite);
  return permitidos.length ? permitidos : iniciales;
}

function boton(k) {
  const b = document.createElement('button');
  b.type = 'button';
  b.innerHTML = `${trazoCuenta(k)}<span>${nombres[k]}</span>`;
  return b;
}

function pintar() {
  lista.replaceChildren(...elegidos.map((k) => {
    const b = boton(k);
    b.dataset.acceso = k;
    return b;
  }));
  sincronizarAccesos();
}

export function sincronizarAccesos() {
  for (const btn of lista.children) {
    const k = btn.dataset.acceso;
    const valor = acceso(k)?.querySelector('.dc-v')?.textContent;
    btn.hidden = !autorizado(k);
    btn.setAttribute('aria-label', valor ? `${nombres[k]} · ${valor}` : nombres[k]);
  }
}

function actualizarSeleccion() {
  ayuda.textContent = `${elegidos.length} de ${limite} accesos. ${elegidos.length === limite ? 'Quita uno para elegir otro.' : 'Se muestran en el orden que los elijas.'}`;
  for (const b of cambios.children) {
    const k = b.dataset.opcion;
    const puesto = elegidos.indexOf(k);
    b.setAttribute('aria-pressed', String(puesto >= 0));
    b.disabled = puesto < 0 && elegidos.length === limite;
    if (puesto >= 0) b.dataset.orden = String(puesto + 1); else delete b.dataset.orden;
  }
  $('dc-fijar').disabled = elegidos.length === 0;
}

function terminar() {
  panel.hidden = true;
  lista.hidden = false;
  editar.hidden = false;
  editar.setAttribute('aria-expanded', 'false');
  cambios.replaceChildren();
  pintar();
}

export function prepararAccesos() {
  aviso.textContent = '';
  elegidos = leer();
  terminar();
}

editar.insertAdjacentHTML('afterbegin', trazoCuenta('editar'));
editar.addEventListener('click', () => {
  aviso.textContent = '';
  lista.hidden = true;
  panel.hidden = false;
  editar.setAttribute('aria-expanded', 'true');
  editar.hidden = true;
  cambios.replaceChildren(...Object.keys(nombres).filter(autorizado).map((k) => {
    const b = boton(k);
    b.dataset.opcion = k;
    b.addEventListener('click', () => {
      if (elegidos.includes(k)) elegidos = elegidos.filter((v) => v !== k);
      else if (elegidos.length < limite && autorizado(k)) elegidos.push(k);
      actualizarSeleccion();
    });
    return b;
  }));
  actualizarSeleccion();
  cambios.querySelector('button:enabled')?.focus();
});
$('dc-restablecer').addEventListener('click', () => { elegidos = [...iniciales]; actualizarSeleccion(); });
function descartar(e) {
  if (panel.hidden || $('dc-menu').hidden) return;
  e.preventDefault();
  prepararAccesos();
  editar.focus();
}
$('dc-descartar').addEventListener('click', descartar);
// Tras varias ediciones el navegador puede emitir un «cancel» no cancelable.
// Para el teclado se intercepta antes. El evento nativo conserva «Atrás» en móvil.
$('d-cuenta').addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !e.isComposing) descartar(e);
});
$('d-cuenta').addEventListener('cancel', descartar);
$('dc-fijar').addEventListener('click', () => {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(elegidos));
    temporal = null;
    aviso.textContent = 'Accesos guardados en este dispositivo.';
  } catch {
    temporal = [...elegidos];
    aviso.textContent = 'Accesos guardados solo para esta visita.';
  }
  terminar();
  editar.focus();
});

export function accionAcceso(btn) {
  const k = btn.dataset.acceso;
  return panel.hidden && elegidos?.includes(k) && autorizado(k) ? k : null;
}
