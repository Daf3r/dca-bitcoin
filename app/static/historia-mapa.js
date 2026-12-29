// (806) La Historia dentro del mapa: el valle a pantalla completa y, debajo, la tira de fechas. Se toca una y el valle va a ese día. Cuándo fue cada cosa lo dice tele-recuerdos.js con las compras del libro;
// cómo se ve, valle3d/fuente/historia-viva.js. Se pide al abrirla. Es un boceto que se mueve: se abre con `?historia=mapa`, y aún no tiene botón.
import { otroDia } from './dia-3d.js';
import { R, vozLibro } from './estado.js';
import { fechaCorta, hoyISO } from './lib.js';
import { alDia, hoyDelValle, mudar } from './paisaje-3d.js';
import { farolesDe, recuerdosDelLibro } from './tele-recuerdos.js';
import { tele } from './tresd.js';

const TARDE = 16.9, FLECHA = { va: 'M9 5l7 7-7 7', viene: 'M15 5l-7 7 7 7' };
const trazo = (/** @type {string} */ d) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
const ventana = document.createElement('dialog');
ventana.id = 'd-mapa';
ventana.setAttribute('aria-labelledby', 'hm-que');
ventana.innerHTML = `<div class="hm-valle"></div><div class="hm-pie"><div class="hm-dice" aria-live="polite"><p class="hm-cuando"></p><h2 class="hm-que" id="hm-que"></h2></div>
  <div class="hm-manos"><button type="button" class="secundario hm-lista">Lista</button><button type="button" class="secundario hm-hoy">Volver a hoy</button></div>
  <nav class="hm-tira" aria-label="Fechas"><button type="button" class="hm-paso" aria-label="Fecha anterior">${trazo(FLECHA.viene)}</button><ol class="hm-fechas"></ol><button type="button" class="hm-paso" aria-label="Fecha siguiente">${trazo(FLECHA.va)}</button></nav></div>`;
document.body.append(ventana);
const de = (/** @type {string} */ q) => /** @type {HTMLElement} */ (ventana.querySelector(q)), fechas = de('.hm-fechas'), [antes, luego] = /** @type {HTMLButtonElement[]} */ ([...ventana.querySelectorAll('.hm-paso')]);

/** @type {import('./tele-recuerdos.js').Recuerdo[]} */
let lista = [];
/** @type {any} */
let valle = null, escena = null;
let cual = -1; // el último lugar de la tira es hoy
let viene = false; // la escena se está bajando

function escribe(/** @type {number} */ i) {
  const r = lista[i], caja = de('.hm-dice');
  de('.hm-cuando').textContent = r ? r.cuando : 'Hoy';
  de('.hm-que').textContent = r ? (vozLibro() ? r.titulo : r.tuyo) : vozLibro() ? 'Hasta aquí llega el libro' : 'Hasta aquí llegaste';
  caja.removeAttribute('data-cambia');
  void caja.offsetWidth;
  caja.setAttribute('data-cambia', '');
  for (const [j, li] of [...fechas.children].entries()) {
    li.toggleAttribute('data-andado', j <= i);
    if (j === i) li.firstElementChild?.setAttribute('aria-current', 'date'); else li.firstElementChild?.removeAttribute('aria-current');
  }
  antes.disabled = i <= 0;
  luego.disabled = i >= lista.length;
  /** @type {HTMLButtonElement} */ (de('.hm-hoy')).disabled = i >= lista.length;
  const li = /** @type {HTMLElement} */ (fechas.children[i]);
  // El botón que se acaba de tocar puede quedar apagado (ya es hoy, o no hay más atrás): el foco sigue en la fecha, y con él las flechas.
  if (/** @type {HTMLButtonElement | null} */ (document.activeElement)?.disabled) /** @type {HTMLElement} */ (li.firstElementChild).focus({ preventScroll: true });
  fechas.scrollTo({ left: li.offsetLeft - (fechas.clientWidth - li.offsetWidth) / 2, behavior: 'smooth' });
}
/** El valle va a esa fecha, o a hoy. Se puede tocar otra a mitad de camino, o mientras la escena llega: gana la última. */
async function ve(/** @type {number} */ i) {
  i = Math.max(0, Math.min(lista.length, i));
  if (i === cual) return;
  cual = i;
  escribe(i);
  if (!valle || viene) return;
  if (!escena) {
    if (i === lista.length) return;
    const suyo = valle;
    viene = true;
    const nueva = await suyo.tele.enVivo('visita', { alFin: () => { escena = null; tele.pasado = null; alDia(); } }).catch(() => null);
    viene = false;
    // Se cerró mientras llegaba: se va sin haber empezado, y el valle se queda en hoy.
    if (!valle) { nueva?.corta(() => {}, hoyDelValle); return; }
    if (!nueva) return;
    escena = nueva;
  }
  const r = lista[cual];
  if (!r) { escena.aHoy(() => { tele.pasado = null; return hoyDelValle(); }); return; }
  escena.ve({
    alt: r.alt, bandera: r.campo >= 0 && r.campo < 2 ? r.campo : -1, semanas: farolesDe(R.items, r.fecha),
    dia() {
      const t0 = performance.now(), doce = () => TARDE * 3600 + (performance.now() - t0) / 1000;
      tele.pasado = { doce, dia: () => otroDia(r.fecha, doce() / 3600) };
      return tele.pasado.dia();
    },
  });
}
/** Se cierra, y el valle vuelve a la portada en el día de hoy. */
function cierra() {
  const v = valle, e = escena, ya = () => { tele.pasado = null; mudar(null); alDia(); };
  valle = escena = null;
  if (!v) return;
  if (e) e.corta(ya, () => { tele.pasado = null; return hoyDelValle(); }); else ya();
}
export function abrirMapa(/** @type {number} */ i = 0) {
  if (ventana.open) return false;
  const hoy = hoyISO();
  lista = recuerdosDelLibro(R.items, hoy);
  if (!lista.length) return false;
  fechas.replaceChildren(...[...lista.map((r) => fechaCorta(r.fecha)), 'Hoy'].map((texto, j) => {
    const li = document.createElement('li'), b = Object.assign(document.createElement('button'), { type: 'button' }), t = document.createElement('span');
    t.textContent = texto;
    b.append(document.createElement('i'), t);
    b.addEventListener('click', () => { ve(j); });
    li.append(b);
    return li;
  }));
  ventana.showModal();
  valle = mudar({ marco: de('.hm-valle'), pie: () => 0, margen: () => [16, 16], alApagar: () => { valle = escena = null; ventana.close(); } });
  if (!valle) { ventana.close(); return false; }
  cual = -1;
  ve(i);
  /** @type {HTMLElement} */ (fechas.children[i].firstElementChild).focus({ preventScroll: true });
  return true;
}
/** Con `?historia=mapa`: cuando el valle ya está en pie. */
export function alLlegarElValle() {
  const mira = () => { if (!document.documentElement.hasAttribute('data-tresd') || !abrirMapa()) setTimeout(mira, 400); };
  mira();
}
antes.addEventListener('click', () => { ve(cual - 1); });
luego.addEventListener('click', () => { ve(cual + 1); });
de('.hm-hoy').addEventListener('click', () => { ve(lista.length); });
de('.hm-lista').addEventListener('click', () => ventana.close());
ventana.addEventListener('close', cierra);
ventana.addEventListener('keydown', (e) => {
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (!d || e.altKey || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  ve(cual + d);
  /** @type {HTMLElement} */ (fechas.children[cual].firstElementChild).focus({ preventScroll: true });
});
