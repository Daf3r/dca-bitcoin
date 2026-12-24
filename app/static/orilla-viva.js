// (519) Ir a la orilla. Al tocar el letrero del prado la cámara cruza el lago y aquí están sus mandos: las flechas van de lugar en lugar, el letrero
// da la vuelta y «Volver al valle» regresa. Es una ventana transparente encima de la escena: quien usa lector o teclado tiene lo mismo que quien toca.
// Sin 3D, cada lugar es su foto, con los mismos botones. Este módulo se pide al ir.
import { $, R, reducido, vozLibro } from './estado.js';
import { abrirEquipo } from './equipo.js';
import { escribirCarta } from './capsulas.js';
import { entero, escalaMontana, nombreHito } from './lib.js';
import { conFoto } from './orilla.js';
import { conCarta, datosOrilla } from './orilla-datos.js';
import { abrirRuta } from './ruta.js';
import { orilla3d } from './tresd.js';

const raiz = document.documentElement;
const flecha = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
const ventana = document.createElement('dialog');
ventana.id = 'd-orilla';
ventana.setAttribute('aria-labelledby', 'or-t');
ventana.innerHTML = `<h2 class="sr" id="or-t">La orilla del lago</h2>
  <p class="sr" id="or-dice" role="status"></p>
  <div class="or-vista">
    <i class="or-foto" aria-hidden="true"></i>
    <button type="button" class="or-letrero" aria-pressed="false" autofocus><span class="or-tablas" aria-hidden="true"><b></b><strong></strong><span></span></span></button>
    <button type="button" class="or-buzon" aria-haspopup="dialog" aria-controls="d-capsula" hidden><span><i class="pz pz-sobre" aria-hidden="true"></i>Escribir una carta</span></button>
    <button type="button" class="or-tu" aria-haspopup="dialog" aria-controls="d-equipo"><span><i class="pz pz-mochila" aria-hidden="true"></i></span></button>
    <button type="button" class="or-cima" aria-haspopup="dialog" aria-controls="d-ruta"><b></b><small></small></button>
  </div>
  <div class="or-mandos">
    <button type="button" data-paso="-1">${flecha('M15 5 8 12l7 7')}</button>
    <button type="button" class="or-volver">Volver al valle</button>
    <button type="button" data-paso="1">${flecha('m9 5 7 7-7 7')}</button>
  </div>`;
document.body.append(ventana);
const q = (s) => /** @type {HTMLElement} */ (ventana.querySelector(s));
const letrero = /** @type {HTMLButtonElement} */ (q('.or-letrero')), buzon = q('.or-buzon'), tu = q('.or-tu'), cima = q('.or-cima'), foto = q('.or-foto');
const [antes, despues] = ['-1', '1'].map((n) => q(`[data-paso="${n}"]`));

/** @type {NonNullable<ReturnType<typeof datosOrilla>>} */
let d;
/** Dónde se puede parar la mirada, de izquierda a derecha: `con`, 'tu' o la parada; `lugar`, la parada de la que se habla. @type {{ con: any, lugar: any, n: number }[]} */
let puntos = [];
let con = /** @type {any} */ ('tu'), cara = false, valle = /** @type {any} */ (null), origen = /** @type {HTMLElement | null} */ (null), subido = 0, dicho = '';

function leer() {
  const nuevo = datosOrilla();
  if (!nuevo) return false;
  d = nuevo;
  puntos = d.lugares.flatMap((p, n) => {
    if (p.m !== d.sigue) return [{ con: p.m, lugar: p, n }];
    // Una etapa mide el doble: si desde donde va «Tú» no se alcanza a ver el lugar, tiene su propia vista.
    return valle && p.x - d.tu > 16 ? [{ con: 'tu', lugar: p, n }, { con: p.m, lugar: p, n }] : [{ con: 'tu', lugar: p, n }];
  });
  if (!puntos.some((p) => p.con === con)) { con = 'tu'; cara = false; }
  return true;
}
const aqui = () => puntos.findIndex((p) => p.con === con);

/** Pone en palabras el lugar que se mira. `habla`: lo dice también el lector de pantalla. */
function escribe(habla = false) {
  const i = aqui(), { lugar: p, n } = puntos[i], libro = vozLibro();
  const texto = cara && p.reverso ? p.reverso : [p.nombre, p.cifra, p.abajo], [a, b, c] = letrero.querySelectorAll('b, strong, .or-tablas > span');
  [a, b, c].forEach((e, k) => { if (e.textContent !== texto[k]) e.textContent = texto[k]; });
  letrero.setAttribute('aria-pressed', String(cara));
  letrero.toggleAttribute('data-hecho', p.hecho);
  const frente = `${p.nombre}, ${p.cifra} sats. ${p.abajo}.`, detras = p.reverso?.join('. ').replace(/≈ /g, 'Aproximadamente ') ?? '';
  letrero.setAttribute('aria-label', cara ? `${detras}. Volver el letrero` : `Letrero: ${frente}${p.reverso ? ` ${p.hecho ? 'Ver ese día' : 'Ver en dólares, en bitcoin y en tiempo'}` : ''}`);
  letrero.setAttribute('aria-disabled', String(!p.reverso));
  for (const [boton, k, dice] of /** @type {[HTMLElement, number, string][]} */ ([[antes, i - 1, 'Atrás'], [despues, i + 1, 'Adelante']])) {
    const v = puntos[k];
    boton.setAttribute('aria-disabled', String(!v));
    boton.setAttribute('aria-label', v ? `${dice}: ${v.con === 'tu' ? (libro ? 'donde vamos' : 'donde vas') : v.lugar.nombre}` : `${dice}: no hay más lugares`);
  }
  buzon.hidden = !(cara && d.buzon && !p.hecho);
  buzon.setAttribute('aria-label', `${conCarta(p.m) ? 'Escribir otra carta' : 'Escribir una carta'} para cuando ${libro ? 'el libro llegue' : 'llegues'} a ${p.nombre}`);
  tu.setAttribute('aria-label', libro ? 'El guía: ver el equipo' : 'Tú: ver el equipo');
  tu.title = 'Equipo';
  const meta = escalaMontana(R.sats, 3).campos.at(-1);
  cima.firstElementChild.textContent = nombreHito(meta);
  cima.lastElementChild.textContent = `faltan ${entero(meta - R.sats)}`;
  cima.setAttribute('aria-label', `La cumbre, ${nombreHito(meta)}. Faltan ${entero(meta - R.sats)} sats. Ver las cumbres`);
  foto.className = `or-foto foto-lugar-${conFoto(p.id) ? p.id : 'prado'}`;
  const oye = cara ? detras : `${con === 'tu' ? 'Próxima parada: ' : ''}${frente} Lugar ${n + 1} de ${d.lugares.length}.`;
  if (habla && oye !== dicho) $('or-dice').textContent = dicho = oye;
}
function voltea(si) {
  const { lugar: p } = puntos[aqui()];
  if (!p.reverso || si === cara) return;
  cara = si;
  valle?.volteaLetrero(p.m, cara, conCarta(p.m) ? 1 : 0);
  escribe(true);
  if (!valle) destello();
}
/** Sin 3D, el cambio es un fundido corto; sin efectos, al momento. */
function destello() {
  if (reducido()) return;
  q('.or-vista').animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
}
/** Se va al punto de al lado, o a donde vaya «Tú». @param {any} a */
function ir(a) {
  if (a === undefined || a === con) return;
  con = a;
  cara = false;
  valle?.miraA(con);
  escribe(true);
  if (!valle) destello();
}
const paso = (n) => ir(puntos[aqui() + n]?.con);

/** En cada cuadro, los botones van con lo que tocan; no se ven moverse. */
let puestos = '';
function coloca() {
  if (!valle || !ventana.open) return;
  const { lugar: p } = puntos[aqui()], cajas = [[letrero, valle.cajaOrilla('letrero', p.m)], [tu, valle.cajaOrilla('tu')], [buzon, buzon.hidden ? null : valle.cajaOrilla('buzon')]], [x, y] = valle.proyecta('sobre');
  const de = cajas.map(([, c]) => c?.map(Math.round)).join('|') + [x, y].map(Math.round).join();
  if (de === puestos) return;
  puestos = de;
  ventana.toggleAttribute('data-llego', Boolean(cajas[0][1]));
  const W = innerWidth, H = innerHeight;
  for (const [n, c] of cajas) {
    n.classList.toggle('or-lejos', !c || c[2] < 24 || c[0] > W - 24);
    if (!c) continue;
    const [a, b, e, f] = [Math.max(0, c[0]), Math.max(0, c[1]), Math.min(W, c[2]), Math.min(H, c[3])], w = Math.max(48, e - a), h = Math.max(48, f - b);
    Object.assign(n.style, { left: `${((a + e - w) / 2).toFixed(0)}px`, top: `${((b + f - h) / 2).toFixed(0)}px`, width: `${w.toFixed(0)}px`, height: `${h.toFixed(0)}px` });
  }
  cima.classList.toggle('or-lejos', y < 48 || x < 24 || x > W - 24);
  cima.style.transform = `translate(-50%, -100%) translate(${x.toFixed(0)}px, ${y.toFixed(0)}px)`;
}
/** Con 3D o sin él. */
function conValle(v) {
  valle = v;
  raiz.dataset.enOrilla = v ? '3d' : 'foto';
  ventana.toggleAttribute('data-foto', !v);
  if (!v) for (const n of [letrero, tu, buzon, cima]) { n.removeAttribute('style'); n.classList.remove('or-lejos'); }
  orilla3d.pinta = v ? coloca : null;
  puestos = '';
}
/** El 3D se apagó estando allá: sigue la foto del mismo lugar. */
function sinTresD() {
  conValle(null);
  leer();
  escribe();
}
/** Cambió el libro, el precio o el día. */
function refresca() {
  if (!ventana.open) return;
  if (!leer()) { ventana.close(); return; }
  valle?.ponOrilla(d);
  escribe();
}
const vigila = new MutationObserver(refresca);

/** @param {HTMLElement | null} desde quien la abrió: al volver, el foco regresa ahí. @param {{ m?: number }} [op] otro lugar para empezar */
export function abrirOrilla(desde = null, { m } = {}) {
  if (ventana.open) return false;
  valle = orilla3d.valle();
  if (!leer()) return false;
  origen = desde;
  con = m !== undefined && m !== d.sigue && puntos.some((p) => p.con === m) ? m : 'tu';
  cara = false;
  dicho = '';
  subido = scrollY;
  scrollTo({ top: 0, behavior: 'instant' });
  // El saldo sube a donde está el nombre de la app, y lo que falta, a su lado: la montaña respira. Se mide sin contar lo que ya se movió:
  // al volver a entrar enseguida, aún va bajando.
  const caja = (/** @type {any} */ e) => { let x = 0, y = 0; const { offsetWidth: w, offsetHeight: h } = e; for (; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return { top: y, bottom: y + h, right: x + w }; };
  const [saldo, marca, cifra, falta] = ['.escena > .saldo', '.escena .marca', '#s-saldo-v', '#prox'].map((s) => caja(document.querySelector(s)));
  const sube = Math.max(0, saldo.top - marca.top), junta = Math.max(0, falta.top - cifra.bottom - 8);
  for (const [k, n] of Object.entries({ sube, prox: junta, saldo: falta.bottom - sube - junta, lado: Math.max(cifra.right, falta.right) })) raiz.style.setProperty(`--or-${k}`, `${Math.max(0, n).toFixed(0)}px`);
  conValle(valle);
  orilla3d.seFue = sinTresD;
  escribe(true);
  ventana.showModal();
  if (valle) {
    valle.ponOrilla(d);
    valle.miraA(con, 0);
    valle.ve('orilla');
  }
  vigila.observe($('precio'), { childList: true, characterData: true, subtree: true });
  return true;
}
ventana.addEventListener('close', () => {
  vigila.disconnect();
  orilla3d.pinta = orilla3d.seFue = null;
  valle?.ve('portada');
  valle = null;
  delete raiz.dataset.enOrilla;
  ventana.removeAttribute('data-llego');
  $('or-dice').textContent = '';
  if (subido) scrollTo({ top: subido, behavior: 'instant' });
  if (origen?.isConnected) origen.focus({ preventScroll: true });
});
letrero.addEventListener('click', () => voltea(!cara));
antes.addEventListener('click', () => paso(-1));
despues.addEventListener('click', () => paso(1));
q('.or-volver').addEventListener('click', () => ventana.close());
tu.addEventListener('click', () => abrirEquipo(tu));
buzon.addEventListener('click', () => escribirCarta(puntos[aqui()].lugar.m));
cima.addEventListener('click', () => abrirRuta(null, cima));
ventana.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (n) { e.preventDefault(); paso(n); return; }
  // La página de atrás no se mueve mientras se está aquí.
  if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key) || (e.key === ' ' && !(e.target instanceof HTMLButtonElement))) e.preventDefault();
});
ventana.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });
// Con el dedo, se pasa de lugar como una hoja.
let dedo = /** @type {{ x: number, y: number } | null} */ (null), arrastro = false;
ventana.addEventListener('pointerdown', (e) => { dedo = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY }; arrastro = false; });
ventana.addEventListener('pointerup', (e) => {
  if (!dedo) return;
  const x = e.clientX - dedo.x, y = e.clientY - dedo.y;
  dedo = null;
  if (Math.abs(x) < 46 || Math.abs(x) < Math.abs(y) * 1.4) return;
  arrastro = true;
  paso(x < 0 ? 1 : -1);
});
ventana.addEventListener('pointercancel', () => { dedo = null; });
// Un deslizamiento que empezó sobre un botón no lo pulsa.
ventana.addEventListener('click', (e) => { if (arrastro) { arrastro = false; e.stopPropagation(); } }, true);
for (const e of ['libro:dia', 'libro:traje']) addEventListener(e, refresca);
document.addEventListener('libro:montana', refresca);
