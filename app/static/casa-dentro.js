// (575) Tu casa por dentro. Se entra por la puerta de la cabaña (el valle en 3D), desde «Recorrer» o desde el Mapa de metas. La sala es una foto con la ventana transparente, y detrás está
// el valle de verdad, a la hora que es: el mismo lienzo de la portada, mudado ahí mientras se mira. Sin el valle en 3D, una foto de la montaña a esa hora.
import { R, S, vozLibro } from './estado.js';
import { aFecha, entero, fechaLarga, rotuloHito, textoMeta } from './lib.js';
import { mudar } from './paisaje-3d.js';
import { TABLAS, estante, nivelDeSala, sitioRecuerdo, sitioVentana } from './casa-planos.js';

const flecha = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
const ventana = document.createElement('dialog');
ventana.id = 'd-sala';
ventana.setAttribute('aria-labelledby', 'sa-t');
ventana.innerHTML = `<div class="sa-sala"><div class="sa-ventana" aria-hidden="true"></div><i class="sa-foto" aria-hidden="true"></i><i class="sa-luz" aria-hidden="true"></i><div class="sa-cosas" role="group"></div></div>
  <div class="sa-cab"><h2 id="sa-t" tabindex="-1"></h2><div class="sa-tablas" role="group" aria-label="Qué tablas se ven"><button type="button">Inicio</button><button type="button">Hoy</button></div><button type="button" class="cierre-libro sa-cerrar" aria-label="Salir de la casa"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#i-cerrar"/></svg></button></div>
  <div class="sa-pie"><button type="button" class="sa-antes" aria-label="El recuerdo de antes">${flecha('M15 5 8 12l7 7')}</button><div class="sa-dice" aria-live="polite" aria-atomic="true"><b></b><p></p></div><button type="button" class="sa-sigue" aria-label="El recuerdo que sigue">${flecha('m9 5 7 7-7 7')}</button></div>`;
document.body.append(ventana);

const de = (q) => /** @type {any} */ (ventana.querySelector(q)), sala = de('.sa-sala'), cristal = de('.sa-ventana'), cosas = de('.sa-cosas'), pildoras = de('.sa-tablas'), [inicio, hoy] = pildoras.children, antes = de('.sa-antes'), sigue = de('.sa-sigue');
const ALTA = matchMedia('(max-aspect-ratio: 5/4)');
/** @type {ReturnType<typeof estante>} */
let E = [];
/** `baja`: la tabla del libro que ahora queda abajo del todo. Se ven cuatro. */
let baja = -1, elegido = -1, valle = null, desde = null;
const plano = () => (ALTA.matches ? 'alta' : 'ancha');
const tope = () => Math.max(0, (E.at(-1)?.f ?? 0) - TABLAS + 1);

function ponSitios() {
  const p = plano(), en = (n, [x, y, w, h]) => Object.assign(n.style, { left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` });
  sala.dataset.plano = p;
  en(cristal, sitioVentana(p));
  for (const b of cosas.children) {
    const q = E[Number(b.dataset.i)], [x, y, w, h, canto] = sitioRecuerdo(p, q.f - baja, q.i, q.de);
    en(b, [x, y, w, h]);
    b.style.setProperty('--canto', `${((canto - y) / h) * 100}%`);
  }
  valle?.mide();
}
/** Lo que se cuenta de un recuerdo: con qué meta llegó, cuándo y cuánto llevaba el libro. */
function cuenta(q) {
  if (!q) return ['El estante espera', 'Lo primero llega con 100,000 sats.'];
  if (!q.fecha) { const n = Math.max(1, q.m - R.sats); return ['Aquí irá algo más', `Llega con ${textoMeta(q.m)}. ${n === 1 ? 'Falta 1 sat' : `Faltan ${entero(n)} sats`}.`]; }
  const dias = Math.round((aFecha(q.fecha).getTime() - aFecha(R.items[0].fecha).getTime()) / 864e5);
  return [q.nombre, `Llegó con ${textoMeta(q.m)}, el ${fechaLarga(q.fecha)}${dias > 0 ? `, a ${entero(dias)} ${dias === 1 ? 'día' : 'días'} de empezar` : ', el primer día'}.`];
}
function elige(i, foco = false) {
  const q = E[i];
  if (!q) return;
  elegido = i;
  // Las tablas se corren lo justo para que se vea.
  llena(Math.min(tope(), Math.max(q.f - TABLAS + 1, Math.min(q.f, baja < 0 ? tope() : baja))));
  for (const b of cosas.children) {
    const suyo = Number(b.dataset.i) === i;
    b.setAttribute('aria-pressed', String(suyo));
    b.tabIndex = suyo ? 0 : -1;
    if (suyo && foco) b.focus({ preventScroll: true });
  }
  dice(q);
}
function dice(q) {
  const [a, b] = cuenta(q);
  de('.sa-dice b').textContent = a;
  de('.sa-dice p').textContent = b;
  antes.disabled = elegido <= 0;
  sigue.disabled = elegido >= E.length - 1;
}
/** Pone en las cuatro tablas lo que les toca, desde la tabla `f`. */
function llena(f) {
  if (f === baja && cosas.firstChild) return;
  baja = f;
  cosas.replaceChildren(...E.filter((q) => q.f >= f && q.f < f + TABLAS).map((q) => {
    const b = document.createElement('button'), cifra = document.createElement('span');
    b.type = 'button';
    b.className = 'sa-cosa';
    b.dataset.i = String(E.indexOf(q));
    b.dataset.hoja = String(q.k);
    b.toggleAttribute('data-falta', !q.fecha);
    b.setAttribute('aria-label', q.fecha ? `${q.nombre}, ${textoMeta(q.m)}` : `Lo que sigue, ${textoMeta(q.m)}`);
    const [cols, filas] = q.k ? [8, 2] : [7, 3], dibujo = document.createElement('i');
    dibujo.style.backgroundPosition = `${((q.n % cols) / (cols - 1)) * 100}% ${(Math.floor(q.n / cols) / (filas - 1)) * 100}%`;
    cifra.textContent = rotuloHito(q.m);
    cifra.setAttribute('aria-hidden', 'true');
    b.append(dibujo, cifra);
    return b;
  }));
  inicio.setAttribute('aria-pressed', String(!baja));
  hoy.setAttribute('aria-pressed', String(baja === tope()));
  ponSitios();
}
cosas.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) elige(Number(b.dataset.i)); });
inicio.addEventListener('click', () => elige(0));
hoy.addEventListener('click', () => elige(ultimo()));
/** Lo último que llegó; antes de la primera meta, lo que sigue. */
const ultimo = () => Math.max(0, E.filter((q) => q.fecha).length - 1);
/** Lo que queda encima o debajo, en la tabla de al lado. */
function junto(paso) {
  const q = E[elegido], lejos = (x) => Math.abs((x.i + 0.5) / x.de - (q.i + 0.5) / q.de), l = E.filter((x) => x.f === q.f + paso);
  return l.length ? E.indexOf(l.reduce((a, b) => (lejos(b) < lejos(a) ? b : a))) : -1;
}
// Con el teclado, el estante es una sola parada: dentro, las flechas van de recuerdo en recuerdo.
cosas.addEventListener('keydown', (e) => {
  const a = { ArrowRight: () => elegido + 1, ArrowLeft: () => elegido - 1, ArrowUp: () => junto(1), ArrowDown: () => junto(-1), Home: () => 0, End: () => E.length - 1 }[e.key];
  if (!a) return;
  e.preventDefault();
  elige(a(), true);
});
for (const [b, paso] of /** @type {[any, number][]} */ ([[antes, -1], [sigue, 1]])) b.addEventListener('click', () => {
  elige(elegido + paso);
  if (b.disabled) (paso > 0 ? antes : sigue).focus({ preventScroll: true });
});
ALTA.addEventListener('change', () => { if (ventana.open) ponSitios(); });
new ResizeObserver(() => valle?.mide()).observe(cristal);
de('.sa-cerrar').addEventListener('click', () => ventana.close());
ventana.addEventListener('close', () => {
  ventana.removeAttribute('data-lista');
  if (valle) { valle = null; mudar(null); }
  desde?.focus?.({ preventScroll: true });
  desde = null;
});

export function abrir() {
  if (ventana.open || !S.cargado) return;
  desde = document.activeElement;
  const libro = vozLibro(), camino = R.camino ?? [];
  E = estante(camino);
  de('#sa-t').textContent = libro ? 'La casa del libro' : 'Tu casa';
  cosas.setAttribute('aria-label', libro ? 'El estante de la casa' : 'Tu estante');
  sala.dataset.nivel = String(nivelDeSala(camino));
  pildoras.hidden = !tope();
  ventana.showModal();
  cosas.replaceChildren();
  baja = -1;
  // Al entrar se mira lo último que llegó.
  elige(ultimo());
  if (!E.some((q) => q.fecha)) dice(null);
  // Por la ventana, el valle de siempre, encuadrado para ella. Si no está, su foto.
  valle = mudar({ marco: cristal, pie: () => 0, margen: () => [4, 4], alApagar: () => { valle = null; cristal.toggleAttribute('data-foto', true); } });
  cristal.toggleAttribute('data-foto', !valle);
  de('#sa-t').focus({ preventScroll: true });
  lista();
}
/** La sala aparece entera: cuando su foto ya se puede pintar. Si falla la red, se ve lo demás. */
async function lista() {
  const foto = new Image();
  foto.src = getComputedStyle(de('.sa-foto')).backgroundImage.slice(5, -2);
  await foto.decode().catch(() => {});
  ventana.toggleAttribute('data-lista', ventana.open);
}
