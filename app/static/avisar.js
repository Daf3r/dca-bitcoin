import { $ } from './estado.js';
import { CORTO, VA, interfazQuieta } from './movimiento.js';
import { osito } from './ositos.js';

// --------------------------------------------------------------- avisos
let avisoTimer = 0;
export const TIEMPO_AVISO = 3500;
let reconectando = false;
// La efeméride pertenece al paisaje. No retirar avisos de datos, deshacer ni errores.
const vistaValle = typeof IntersectionObserver === 'function' ? new IntersectionObserver(avisos=>{
  if (!avisos.at(-1).isIntersecting && $('aviso').hasAttribute('data-efemeride')) avisar('');
}) : null;

// En «Todo junto» el botón vive en su propia columna y la barra está
// oculta. Al desplazar la página puede pasar por debajo de un aviso.
export const avisoAncho = matchMedia('(min-width: 1100px)');
const LETRERO = ['m-parada', 'cotizacion'], enElCielo = (/** @type {string} */ id) => id === 'cotizacion' && !$(id).hasAttribute('data-tabla');
let conLetrero = false; // el aviso llegó con el letrero a la vista
function situarAviso() {
  const caja = $('aviso');
  if (!caja || caja.hidden || !avisoAncho.matches) return;
  caja.removeAttribute('data-en-cielo');
  const { left, right, height } = caja.getBoundingClientRect();
  // 434 · El saludo del calendario cuelga del borde del paisaje y se desplaza con él (el CSS lo pone `absolute`). Fijo abajo a la derecha
  // caía sobre «Anotar un traslado» a 1920 px, y a 2560 lejos de la montaña de la que habla.
  if (caja.hasAttribute('data-efemeride')) {
    let pie = Math.min($('montana').getBoundingClientRect().bottom + height / 2, innerHeight - 12);
    for (const id of ['barra', 'anotar']) {
      const r = $(id)?.getBoundingClientRect();
      if (r?.height && r.right > left && r.left < right && r.top < pie + 12 && r.bottom > pie - height) pie = r.top - 12;
    }
    // (699) En el monitor ahí está el letrero del prado: si lo taparía, el saludo va en el cielo, a la derecha, que está libre; y debajo del precio, si está arriba.
    if (LETRERO.some((id) => { const r = $(id).getBoundingClientRect(); return r.width && r.right > left && r.left < right && r.top < pie + 8 && r.bottom > pie - height - 8 && !enElCielo(id); })) {
      const cielo = $('montana').getBoundingClientRect().top + 22;
      pie = height + (enElCielo('cotizacion') ? Math.max(cielo, $('cotizacion').getBoundingClientRect().bottom + 10) : cielo);
      caja.setAttribute('data-en-cielo', '');
    }
    caja.style.setProperty('--aviso-arriba', `${Math.round(pie - height + scrollY)}px`);
    return;
  }
  let abajo = 32;
  for (const id of ['barra', 'anotar']) {
    const r = $(id)?.getBoundingClientRect();
    if (!r?.height || r.right <= left || r.left >= right || r.top >= innerHeight) continue;
    if (r.bottom > innerHeight - abajo - height - 14) abajo = Math.max(abajo, innerHeight - r.top + 14);
  }
  // (699) Y por encima del letrero del prado. Cuenta dónde está con la página arriba: si no, al bajar se iría con él y luego caería de golpe.
  if (conLetrero) for (const id of LETRERO) {
    const r = $(id).getBoundingClientRect(), y = r.top + scrollY;
    if (r.width && !enElCielo(id) && r.right > left && r.left < right && y < innerHeight && y + r.height > innerHeight - abajo - height - 14) abajo = Math.max(abajo, innerHeight - y + 10);
  }
  const margen = Math.max(0, Math.min(abajo, innerHeight - height - 12));
  caja.style.setProperty('--aviso-abajo', `${Math.ceil(margen)}px`);
}
/** (644) El aviso que se va: para la app ya no está (`hidden`), pero se ve bajar un instante, con lo que decía y sin recibir toques. @type {Animation | null} */
let yendose = null, yendoseBreve = null;
function irse(caja) {
  if (caja.hidden || interfazQuieta() || document.hidden || !caja.getClientRects().length) return false;
  clearTimeout(avisoTimer);
  caja.style.setProperty('display', getComputedStyle(caja).display, 'important');
  caja.style.pointerEvents = 'none';
  caja.hidden = true;
  const baja = (/** @type {HTMLElement} */ e) => e.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 12px' }], { duration: CORTO, easing: VA, fill: 'forwards' });
  const mia = baja(caja), breve = $('aviso-titular');
  yendose = mia;
  if (breve.textContent) yendoseBreve = baja(breve);
  const fin = () => { if (yendose === mia) avisar(''); };
  mia.onfinish = fin;
  setTimeout(fin, CORTO + 100); // sin cuadros no termina
  return true;
}
/**
 * La barra de aviso de abajo. `accion` + `etiqueta` dan un botón propio (p. ej. «Deshacer»); sin `etiqueta`, la acción es «Reintentar».
 * `temporal` la retira sola a los `ms` (con su barra de tiempo); un aviso temporal sin botón propio no lleva botón.
 * (452) `sello`: lo recién anotado llega con el guía asomado detrás del aviso, con su moneda en alto (decorativo; el texto ya lo dice);
 * con el nombre de otro osito (`ositos.js`), ese acompaña al aviso.
 */
export function avisar(texto, accion = null, temporal = false, { etiqueta = null, ms = TIEMPO_AVISO, sello = false, efemeride = false, titular = null } = {}) {
  // El saludo del calendario cede el sitio a los avisos del libro y de red.
  if (efemeride && !$('aviso').hidden) return;
  const caja = $('aviso');
  reconectando = false;
  if (!texto && !yendose && irse(caja)) return;
  clearTimeout(avisoTimer);
  const llega = Boolean(texto) && (caja.hidden || caja.hasAttribute('data-efemeride'));
  if (yendose) {
    for (const a of [yendose, yendoseBreve]) a?.cancel();
    yendose = yendoseBreve = null;
    for (const k of ['display', 'pointer-events']) caja.style.removeProperty(k);
  }
  $('aviso-txt').textContent = texto;
  const breve = $('aviso-titular');
  breve.textContent = efemeride && texto ? titular || texto : '';
  if (efemeride) breve.style.setProperty('--aviso-ms', `${ms}ms`);
  caja.hidden = !texto;
  caja.toggleAttribute('data-efemeride', Boolean(efemeride && texto));
  vistaValle?.disconnect();
  if (efemeride && texto) vistaValle?.observe($('montana'));
  const b = $('aviso-btn');
  b.hidden = !texto || (temporal && !(accion && etiqueta));
  b.textContent = etiqueta ?? (accion ? 'Reintentar' : 'Cerrar');
  // 414 · Dos toques rápidos sobre «Deshacer» no deben repetir un envío.
  // La acción puede abrir otro aviso antes de que se resuelva su promesa.
  b.disabled = false;
  b.removeAttribute('aria-busy');
  b.onclick = accion ? async function ejecutar(e) {
    if (b.disabled) return;
    b.disabled = true;
    b.setAttribute('aria-busy', 'true');
    try { await accion.call(b, e); }
    finally {
      if (b.onclick === ejecutar) {
        b.disabled = false;
        b.removeAttribute('aria-busy');
      }
    }
  } : () => avisar('');
  // La barra fina (CSS) dura lo mismo que el aviso; se reinicia si llega otro temporal seguido.
  const reiniciarBarra = caja.hasAttribute('data-temporal');
  delete caja.dataset.temporal;
  const se = $('aviso-sello');
  se.hidden = !(sello && texto);
  delete caja.dataset.sello;
  const cual = sello === true ? 'sella' : sello || '';
  if (!se.hidden && se.dataset.osito !== cual) {
    se.innerHTML = osito(cual, { tam: 78 });
    se.dataset.osito = cual;
  }
  // Un solo guía a la vez: mientras espera arropado en el aviso, el del dock no está (es el mismo osito).
  document.documentElement.toggleAttribute('data-guia-fuera', !se.hidden && cual === 'cobija');
  caja.style.setProperty('--aviso-ms', `${ms}ms`);
  // Uno que reemplaza a otro también se nota: el cartel no cambia de letra en seco.
  if (texto && !llega && !interfazQuieta()) caja.animate([{ opacity: 0.35, translate: '0 5px', offset: 0 }], { duration: CORTO, easing: 'ease-out' });
  if (texto) {
    conLetrero = scrollY < 90;
    situarAviso();
    window.addEventListener('resize', situarAviso);
    if (efemeride) window.removeEventListener('scroll', situarAviso); // ya va con la página
    else window.addEventListener('scroll', situarAviso, { passive: true });
  } else {
    window.removeEventListener('resize', situarAviso);
    window.removeEventListener('scroll', situarAviso);
  }
  if (temporal && texto) {
    if (reiniciarBarra) void caja.offsetWidth;
    caja.dataset.temporal = '1';
    if (cual === 'sella') caja.dataset.sello = '1';
    avisoTimer = setTimeout(() => avisar(''), ms);
  }
}

// «Reconectando…»: `api()` avisa (evento `libro:red`) cuando una lectura no llega y la reintenta sola. Conserva los avisos de operaciones que ya estén a la vista.
window.addEventListener('libro:red', (e) => {
  const estado = e.detail?.estado;
  if (estado === 'reintentando') {
    // (69 · 6) Sin señal: el farolero espera arropado, con el farol apagado; el texto tranquiliza y no pide nada.
    if ($('aviso').hidden || $('aviso').hasAttribute('data-efemeride')) { avisar('Reconectando… el libro sigue aquí.', null, false, { sello: 'cobija' }); reconectando = true; }
  } else if (reconectando) avisar('');
});

/**
 * (Campamento 39, idea 135) Si se entró desde el almanaque de la guía (`libro.almanaque`), un aviso dice qué día y hora se está viendo y
 * ofrece volver a hoy (quita el día, la hora y la marca). Las pruebas fijan `libro.hora` y `libro.dia` sin la marca: a ellas no les sale.
 */
function avisoAlmanaque() {
  let dia = null, hora = null;
  try { if (localStorage.getItem('libro.almanaque') !== '1') return; dia = localStorage.getItem('libro.dia'); hora = Number.parseFloat(localStorage.getItem('libro.hora')); } catch { return; }
  const h = Number.isFinite(hora) ? ` a las ${Math.floor(hora)}:${String(Math.round((hora % 1) * 60)).padStart(2, '0')}` : '';
  avisar(`Estás viendo otro día: ${dia ?? 'hoy'}${h}.`, () => {
    try { for (const k of ['libro.dia', 'libro.hora', 'libro.almanaque']) localStorage.removeItem(k); } catch { /* sin almacenamiento */ }
    location.reload();
  }, false, { etiqueta: 'Volver a hoy' });
}
if (document.getElementById('aviso')) setTimeout(avisoAlmanaque, 1200);

let enCamino;
export function cancelarVista() { enCamino?.abort(); }

// Un solo destino pendiente desde el saldo, el pueblo o los interiores. `sobre`: la ventana desde la que se pidió, si se abre encima de ella.
export function esperarVista(titulo, cargar, abrir, sobre = null) {
  cancelarVista();
  const viaje = new AbortController();
  enCamino = viaje;
  const cancelar = () => viaje.abort();
  const espera = $('espera-vista');
  // El gesto siguiente tiene prioridad. Nunca apilar un diálogo que
  // llegó tarde sobre otra sección, una compra o la cubierta de privacidad.
  for (const evento of ['pointerdown','keydown','click','wheel','visibilitychange']) {
    document.addEventListener(evento, cancelar, { capture:true, passive:true, signal:viaje.signal });
  }
  const reloj = setTimeout(() => { espera.textContent = 'Abriendo ' + titulo + '…'; }, 250);
  viaje.signal.addEventListener('abort', () => {
    enCamino = null;
    clearTimeout(reloj);
    espera.textContent = '';
  });
  cargar(viaje.signal).then(m => {
    if (viaje.signal.aborted) return;
    cancelar();
    if (document.hidden || document.documentElement.matches('[data-tv],[data-discreto]') ||
        [...document.querySelectorAll('dialog[open],#hoja:not([hidden])')].some(d => d !== sobre)) return;
    abrir(m);
  }, () => {
    if (viaje.signal.aborted) return;
    cancelar();
    avisar('No se pudo abrir ' + titulo + '. Revisa la conexión y recarga la página.');
  });
}
