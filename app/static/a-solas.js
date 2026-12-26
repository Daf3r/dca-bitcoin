// (465) El valle a solas: con el 3D encendido y la pantalla ancha, tras unos minutos sin tocar nada los menús y las cifras se van despacio y
// queda el valle entero, con la hora y la fecha. Al mover el ratón, tocar o usar el teclado, todo vuelve en el acto y el foco sigue donde
// estaba. Lo pide tresd.js junto con el 3D: sin él, no se descarga.
// La página no se quita, solo deja de verse: encima va una capa opaca con el lienzo (así ninguna cifra queda a la vista, pase lo que pase
// debajo) y quien usa un lector de pantalla la sigue teniendo completa.
import { corrimientoReloj, fechaEscrita, textoReloj } from './lib.js';
import { conAmbiente, quietudCalle } from './movimiento.js';
import { mudar } from './paisaje-3d.js';
import { pie } from './rotulos-3d.js';
import { pintarTitulo } from './privacidad.js';
import { horaReloj } from './reloj-tv.js';
import { esperaSolas } from './tresd.js';

/** Lo que tardan los menús en irse (styles.css: `data-a-solas`). */
const SE_VAN = 2800;
const raiz = document.documentElement, ANCHA = matchMedia('(min-width: 1000px) and (min-height: 560px)');
const capa = Object.assign(document.createElement('div'), { id: 'a-solas', hidden: true, innerHTML: '<div class="as-reloj"><time><b></b> <i></i></time><span></span></div>' });
capa.setAttribute('aria-hidden', 'true');
document.body.append(capa);
const reloj = /** @type {HTMLElement} */ (capa.firstElementChild), [hora, sufijo, fecha] = ['b', 'i', 'span'].map((q) => reloj.querySelector(q));

// ---------------------------------------------------------------- ¿se puede?
const ESCRIBE = 'textarea, select, [contenteditable=""], [contenteditable="true"], input:not([type="button"], [type="checkbox"], [type="radio"], [type="range"], [type="submit"], [type="reset"], [type="file"])';
/** Los campos en que alguien escribió: mientras sigan a la vista con algo, está a medias. @type {Set<HTMLInputElement>} */
const escritos = new Set();
const aMedias = () => document.activeElement?.matches(ESCRIBE) || [...escritos].some((n) => n.isConnected && n.value && n.getClientRects().length);
export const puede = () => esperaSolas() > 0 && ANCHA.matches && conAmbiente() && !quietudCalle?.matches && !document.hidden && raiz.hasAttribute('data-tresd')
  && !raiz.matches('[data-recorre], [data-lente], [data-tv], [data-discreto], [data-reposo], [data-sin]') && !document.querySelector('dialog[open], #hoja:not([hidden]), #hito-cel:not([hidden])')
  && !aMedias() && ![...document.querySelectorAll('video, audio')].some((v) => !(/** @type {HTMLMediaElement} */ (v)).paused);

// ---------------------------------------------------------------- irse y volver
let visto = Date.now(), espera = 0, paso = 0, latido = 0, valle = null, x0 = 0, y0 = 0;
const solo = () => raiz.hasAttribute('data-a-solas');

function escribeReloj() {
  const { h, m } = horaReloj(), dia = window.libroCielo.dia(), t = textoReloj(h, m), { x, y } = corrimientoReloj(60 * h + m, { ax: 8, ay: 6 });
  hora.textContent = t.hora;
  sufijo.textContent = t.sufijo;
  fecha.textContent = fechaEscrita(dia, dia);
  // Se corre unos puntos cada cinco minutos: nada se queda fijo toda la noche en el monitor.
  reloj.style.transform = `translate(${x}px, ${y}px)`;
}
function irse() {
  // Con el valle ya delante, él no se mueve: se apagan los menús y luego pasa a la capa, igual que estaba. Desde otra pestaña, o más abajo, la
  // capa entra despacio por encima de todo.
  const r = document.getElementById('montana').getBoundingClientRect(), aqui = r.width >= innerWidth - 24 && Math.abs(r.top) < 2 && r.bottom >= innerHeight - 2;
  raiz.dataset.aSolas = aqui ? 'aqui' : 'lejos';
  pintarTitulo();
  paso = window.setTimeout(() => {
    escribeReloj();
    capa.hidden = false;
    valle = mudar({ marco: capa, pie, alApagar: () => { valle = null; volver(); } });
    if (!valle) { volver(); return; }
    latido = window.setInterval(escribeReloj, 5000);
  }, aqui ? SE_VAN : 0);
  abiertos.observe(document.body, { subtree: true, attributeFilter: ['open'] });
}
function volver() {
  if (!solo()) return;
  clearTimeout(paso);
  clearInterval(latido);
  abiertos.disconnect();
  if (valle) { valle = null; mudar(null); }
  capa.hidden = true;
  raiz.removeAttribute('data-a-solas');
  pintarTitulo();
}
/** Si se abre una ventana sola (la fiesta de un hito, la sesión que caducó), va delante. */
const abiertos = new MutationObserver(() => { if (document.querySelector('dialog[open]')) volver(); });

function mira() {
  clearTimeout(espera);
  const falta = visto + esperaSolas() - Date.now();
  if (!esperaSolas() || solo()) return;
  if (falta <= 0 && puede()) { irse(); return; }
  espera = window.setTimeout(mira, Math.max(falta, 1000 + Math.min(20_000, esperaSolas() / 4)));
}

// ---------------------------------------------------------------- alguien está ahí
/** @param {Event} [e] El primer toque o la primera tecla solo despiertan: no abren lo que hubiera debajo. */
function aqui(e) {
  visto = Date.now();
  if (!solo()) return;
  volver();
  mira();
  if (e?.type === 'pointerdown') {
    const come = (c) => { c.preventDefault(); c.stopImmediatePropagation(); };
    window.addEventListener('click', come, { capture: true, once: true });
    window.addEventListener('pointerup', () => setTimeout(() => window.removeEventListener('click', come, { capture: true }), 60), { capture: true, once: true });
  }
}
window.addEventListener('pointermove', (e) => {
  if (!solo()) { if (e.screenX !== x0 || e.screenY !== y0) visto = Date.now(); [x0, y0] = [e.screenX, e.screenY]; return; }
  if (Math.hypot(e.screenX - x0, e.screenY - y0) > 4) aqui(e); // un temblor de la mesa no cuenta
}, { capture: true, passive: true });
for (const n of ['pointerdown', 'wheel', 'touchstart', 'focusin', 'scroll']) window.addEventListener(n, aqui, { capture: true, passive: true });
window.addEventListener('keydown', (e) => {
  const estaba = solo();
  aqui(e);
  // Con Ctrl, Alt o una F es una orden del navegador; lo demás solo despierta, y así el foco no se mueve.
  if (estaba && !e.ctrlKey && !e.metaKey && !e.altKey && !/^F\d/.test(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);
window.addEventListener('input', (e) => { const n = /** @type {HTMLInputElement} */ (e.target); if (n.matches?.(ESCRIBE)) escritos.add(n); }, true);
document.addEventListener('visibilitychange', () => aqui());
for (const q of [ANCHA, quietudCalle]) q?.addEventListener('change', () => aqui());
for (const n of ['efectos', 'libro:tresd', 'libro:solas']) window.addEventListener(n, () => { aqui(); mira(); });
mira();
