// (519) Ir a la orilla. Al tocar el letrero del prado la cámara cruza el lago y aquí están sus mandos: las flechas van de lugar en lugar, el letrero
// da la vuelta y «Volver al valle» regresa. Es una ventana transparente encima de la escena: quien usa lector o teclado tiene lo mismo que quien toca.
// Sin 3D, cada lugar es su foto, con los mismos botones. (521) Al guardar una compra se viene solo: «Tú» anda lo que se anotó y, si pasó alguna parada, una
// tarjeta lo cuenta. Mientras anda, el botón del centro dice «Saltar». Este módulo se pide al ir.
import { $, R, reducido, vozLibro } from './estado.js';
import { abrirEquipo } from './equipo.js';
import * as mochila from './mochila.js';
import { escribirCarta } from './capsulas.js';
import { entero, escalaMontana, nombreHito } from './lib.js';
import { alLugar, conArticulo, conFoto, enFila } from './orilla.js';
import { conCarta, datosOrilla, fijarLlegada } from './orilla-datos.js';
import { irAPestana } from './pestanas.js';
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
    <button type="button" class="or-oficio" hidden></button>
    <span class="sr or-estado" aria-live="polite"></span>
    <button type="button" class="or-letrero" aria-pressed="false" autofocus><span class="or-tablas" aria-hidden="true"><b></b><strong></strong><span></span></span></button>
    <button type="button" class="or-buzon" aria-haspopup="dialog" aria-controls="d-capsula" hidden><span><i class="pz pz-sobre" aria-hidden="true"></i>Escribir una carta</span></button>
    <button type="button" class="or-tu" aria-haspopup="dialog" aria-controls="d-equipo"><span><i class="pz pz-mochila" aria-hidden="true"></i></span></button>
    <button type="button" class="or-cima" aria-haspopup="dialog" aria-controls="d-ruta"><b></b><small></small></button>
  </div>
  <div class="or-aviso" hidden><b></b><span></span><strong></strong></div>
  <div class="or-mandos">
    <button type="button" data-paso="-1">${flecha('M15 5 8 12l7 7')}</button>
    <button type="button" class="or-volver">Volver al valle</button>
    <button type="button" data-paso="1">${flecha('m9 5 7 7-7 7')}</button>
  </div>`;
document.body.append(ventana);
const q = (s) => /** @type {HTMLElement} */ (ventana.querySelector(s));
const letrero = /** @type {HTMLButtonElement} */ (q('.or-letrero')), buzon = q('.or-buzon'), tu = q('.or-tu'), cima = q('.or-cima'), foto = q('.or-foto');
const volver = q('.or-volver'), tarjeta = q('.or-aviso'), mandos = q('.or-mandos');
const oficio = q('.or-oficio'), estadoOficio = q('.or-estado');
const [antes, despues] = ['-1', '1'].map((n) => q(`[data-paso="${n}"]`));

/** @type {NonNullable<ReturnType<typeof datosOrilla>>} */
let d;
/** Dónde se puede parar la mirada, de izquierda a derecha: `con`, 'tu' o la parada; `lugar`, la parada de la que se habla. @type {{ con: any, lugar: any, n: number }[]} */
let puntos = [];
let con = /** @type {any} */ ('tu'), cara = false, valle = /** @type {any} */ (null), origen = /** @type {HTMLElement | null} */ (null), subido = 0, dicho = '', junto = /** @type {number | null} */ (null);
/** (521) La compra que trajo hasta aquí: los lugares por los que pasó, la caminata y a quién avisar. `anda`: «Tú» va en camino. @type {any} */
let compra = null, anda = false;

function leer() {
  const nuevo = datosOrilla();
  if (!nuevo) return false;
  d = nuevo;
  // «Tú» está junto al letrero de la parada que sigue o, recién llegado y de noche en su carpa, junto al del lugar al que llegó.
  junto = valle?.juntoA ?? d.llegada;
  puntos = d.lugares.flatMap((p, n) => {
    if (p.m !== (junto ?? d.sigue)) return [{ con: p.m, lugar: p, n }];
    if (junto !== null) return [{ con: 'tu', lugar: p, n }];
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
  buzon.hidden = !(cara && !p.hecho);
  buzon.setAttribute('aria-label', `${conCarta(p.m) ? 'Escribir otra carta' : 'Escribir una carta'} para cuando ${libro ? 'el libro llegue' : 'llegues'} a ${p.nombre}`);
  tu.setAttribute('aria-label', libro ? 'El guía: ver el equipo' : 'Tú: ver el equipo');
  tu.title = 'Equipo';
  const meta = escalaMontana(R.sats, 3).campos.at(-1);
  cima.firstElementChild.textContent = nombreHito(meta);
  cima.lastElementChild.textContent = `faltan ${entero(meta - R.sats)}`;
  cima.setAttribute('aria-label', `La cumbre, ${nombreHito(meta)}. Faltan ${entero(meta - R.sats)} sats. Ver las cumbres`);
  foto.className = `or-foto foto-lugar-${conFoto(p.id) ? p.id : 'prado'}`;
  const oye = cara ? detras : `${con !== 'tu' ? '' : p.hecho ? 'Aquí estás: ' : 'Próxima parada: '}${frente} Lugar ${n + 1} de ${d.lugares.length}.`;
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
  if (a === undefined || a === con || anda) return;
  con = a;
  tarjeta.hidden = true;
  cara = false;
  valle?.miraA(con);
  escribe(true);
  if (!valle) destello();
}
const paso = (n) => ir(puntos[aqui() + n]?.con);

/** En cada cuadro, los botones van con lo que tocan; no se ven moverse. */
let puestos = '';
/** Hasta dónde llega el saldo: abajo y a la derecha. */
let techo = [0, 0];
function coloca() {
  if (!valle || !ventana.open) return;
  // A las seis y media se arma la carpa, y al amanecer se recoge: el letrero de al lado es otro.
  if (!anda && valle.juntoA !== junto) { refresca(); return; }
  const { lugar: p } = puntos[aqui()], cajas = [[letrero, valle.cajaOrilla('letrero', p.m)], [tu, valle.cajaOrilla('tu')], [buzon, buzon.hidden ? null : valle.cajaOrilla('buzon')]], [x, y] = valle.proyecta('sobre');
  const cajaOficio = valle.talleres && valle.cajaOrilla('oficio', p.m);
  if (cajaOficio) cajas.push([oficio, cajaOficio]);
  const de = cajas.map(([, c]) => c?.map(Math.round)).join('|') + [x, y].map(Math.round).join();
  if (de === puestos) return;
  puestos = de;
  oficio.hidden = !cajaOficio;
  if (cajaOficio) {
    const juguete = valle.talleres.lista.find((l) => l.lugar === p.id);
    if (juguete) {
      oficio.dataset.juguete = juguete.id;
      oficio.setAttribute('aria-label', juguete.titulo + '. ' + juguete.tocar);
    } else oficio.hidden = true;
  }
  if (alto && cajas[0][1]) aparta(cajas[0][1]);
  ventana.toggleAttribute('data-llego', Boolean(cajas[0][1]));
  const W = innerWidth, H = innerHeight;
  for (const [n, c] of cajas) {
    n.classList.toggle('or-lejos', !c || c[2] < 24 || c[0] > W - 24);
    if (!c) continue;
    const [a, b, e, f] = [Math.max(0, c[0]), Math.max(0, c[1]), Math.min(W, c[2]), Math.min(H, c[3])], w = Math.max(48, e - a), h = Math.max(48, f - b);
    Object.assign(n.style, { left: `${((a + e - w) / 2).toFixed(0)}px`, top: `${((b + f - h) / 2).toFixed(0)}px`, width: `${w.toFixed(0)}px`, height: `${h.toFixed(0)}px` });
  }
  cima.classList.toggle('or-lejos', x < 24 || x > W - 24 || y < 48 || (y - 44 < techo[0] && x - 60 < techo[1])); // ni pisa el saldo
  cima.style.transform = `translate(-50%, -100%) translate(${x.toFixed(0)}px, ${y.toFixed(0)}px)`;
}
// ── (521) Lo que se anotó ──
const aviso = $('aviso'), casa = { padre: aviso.parentElement, antes: aviso.nextSibling };
/** Falta mirar si la tarjeta o el aviso de abajo pisan el letrero. */
let alto = false;
/** Si lo pisan, la escena sube lo justo. @param {number[]} letra la caja del letrero */
function aparta([a, y0, b, y1]) {
  alto = false;
  // (782) En un teléfono acostado no hay barra reservada. «Volver al valle» y las flechas también ocupan sitio.
  let libre = mandos.getBoundingClientRect().top;
  for (const n of [tarjeta, aviso]) if (!n.hidden && !n.hasAttribute('data-efemeride')) {
    const r = n.getBoundingClientRect();
    if (r.left < b && r.right > a) libre = Math.min(libre, r.top);
  }
  const pie = y1 + (y1 - y0) * 0.12 + valle.alza();
  valle.alza(Math.max(0, Math.min(innerHeight * 0.24, pie - libre + 10)));
}
const mira = () => { alto = true; puestos = ''; valle?.pide(); };
new MutationObserver(() => { if (ventana.open) mira(); }).observe(aviso, { attributeFilter: ['hidden'] });
new MutationObserver(mira).observe(tarjeta, { attributeFilter: ['hidden'] });
// Al girar, «resize» puede llegar un cuadro antes de que el lienzo cambie de tamaño. Medimos con él,
// para no apartar un letrero de tableta de unos mandos que ya son los de un teléfono.
new ResizeObserver(() => { if (ventana.open) { subeElSaldo(); mira(); } }).observe(ventana);
/** Mientras «Tú» anda, lo único que se puede hacer es saltarlo. */
function enCamino(si) {
  anda = si;
  volver.textContent = si ? 'Saltar' : 'Volver al valle';
  ventana.toggleAttribute('data-anda', si);
  q('.or-vista').inert = si;
  for (const b of [antes, despues]) b.inert = si;
  if (si) volver.focus({ preventScroll: true });
}
/** Llegó: si pasó alguna parada, la tarjeta lo dice una sola vez; si no, ya puede salir el aviso de lo anotado. */
function llego(esta) {
  if (compra !== esta || !ventana.open) return;
  enCamino(false);
  leer();
  escribe();
  esta.llego();
  const { paso } = esta, p = d.lugares.find((l) => l.m === d.sigue);
  if (!paso.length) { esta.aviso(); return; }
  const [titulo, cuales, sigue] = tarjeta.children, de = conArticulo(p.nombre);
  titulo.textContent = paso.length > 1 ? `Pasaste ${paso.length} paradas` : `Llegaste ${alLugar(paso[0].nombre)}`;
  cuales.textContent = paso.length > 1 ? `${enFila(paso.map((l) => l.nombre))}, de una compra.` : ''; // con una, la cifra ya está en el letrero
  sigue.textContent = `${/^(los|las) /.test(de) ? 'Siguen' : 'Sigue'} ${de}: ${p.abajo.replace(/ sats?$/, '').toLowerCase()}`;
  tarjeta.hidden = false;
  $('or-dice').textContent = dicho = [...tarjeta.children].map((n) => n.textContent).filter(Boolean).join('. ').replace(/\.\./g, '.');
}
/** Con 3D o sin él. */
function conValle(v) {
  valle = v;
  oficio.hidden = true;
  estadoOficio.textContent = '';
  raiz.dataset.enOrilla = v ? '3d' : 'foto';
  ventana.toggleAttribute('data-foto', !v);
  if (!v) for (const n of [letrero, tu, buzon, cima]) { n.removeAttribute('style'); n.classList.remove('or-lejos'); }
  orilla3d.pinta = v ? coloca : null;
  alto = Boolean(v);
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
  if (!ventana.open || anda) return;
  if (!leer()) { ventana.close(); return; }
  valle?.ponOrilla(d);
  escribe();
}
const vigila = new MutationObserver(refresca);

/** El saldo sube a donde está el nombre de la app: la montaña respira. Se mide sin contar lo que ya se movió (al volver a entrar enseguida, aún va
 * bajando) y otra vez al girar el teléfono. */
function subeElSaldo() {
  const caja = (/** @type {any} */ e) => { let x = 0, y = 0; const { offsetWidth: w, offsetHeight: h } = e; for (; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return { top: y, bottom: y + h, right: x + w }; };
  const [saldo, marca, cifra] = ['.escena > .saldo', '.escena .marca', '#s-saldo-v'].map((s) => caja(document.querySelector(s))), sube = Math.max(0, saldo.top - marca.top);
  techo = [cifra.bottom - sube, cifra.right];
  for (const [k, n] of Object.entries({ sube, saldo: techo[0], lado: techo[1] })) raiz.style.setProperty(`--or-${k}`, `${Math.max(0, n).toFixed(0)}px`);
}

/** @param {HTMLElement | null} desde quien la abrió: al volver, el foco regresa ahí. @param {{ m?: number, compra?: any }} [op] otro lugar para empezar, o la compra que
 * se acaba de guardar (paisaje-3d.js) */
export function abrirOrilla(desde = null, { m, compra: nueva = null } = {}) {
  if (ventana.open) { ir(puntos.find((p) => p.lugar.m === m)?.con); return false; } // (522) desde el equipo se pide ver otro lugar
  valle = orilla3d.valle();
  if (!leer()) return false;
  if (nueva && (document.querySelector('dialog[open]') || !$('hoja').hidden)) return false; // mientras salía el recibo se abrió otra cosa
  compra = nueva;
  origen = desde;
  if (!nueva) valle?.ponOrilla(d); // antes de leer el letrero: el valle dice junto a qué lugar está «Tú»
  con = puntos.find((p) => p.lugar.m === m)?.con ?? 'tu';
  cara = false;
  dicho = '';
  subido = nueva ? 0 : scrollY;
  if (nueva && ($('principal').dataset.pestana ?? 'resumen') !== 'resumen') irAPestana('resumen', { desplazar: false }); // se anota desde cualquier pestaña
  scrollTo({ top: 0, behavior: 'instant' });
  subeElSaldo();
  conValle(valle);
  orilla3d.seFue = sinTresD;
  escribe(!nueva);
  enCamino(Boolean(nueva));
  ventana.append(aviso);
  ventana.showModal();
  if (nueva) {
    volver.focus({ preventScroll: true });
    $('or-dice').textContent = dicho = 'De camino, junto al lago.';
    valle.ve('orilla');
    nueva.anda.then(() => llego(nueva));
  } else if (valle) {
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
  const suya = compra, visto = !anda;
  compra = null;
  enCamino(false);
  fijarLlegada();
  tarjeta.hidden = true;
  casa.padre?.insertBefore(aviso, casa.antes);
  if (suya) { suya.llego(); if (!suya.paso.length) suya.aviso(); suya.volvio(visto); }
  valle = null;
  delete raiz.dataset.enOrilla;
  ventana.removeAttribute('data-llego');
  $('or-dice').textContent = '';
  if (subido) scrollTo({ top: subido, behavior: 'instant' });
  if (origen?.isConnected) origen.focus({ preventScroll: true });
});
// Desde «Tus metas», «Simular aportes» lleva a Gráficos: aquí se sale sin volver a donde se estaba.
document.addEventListener('libro:puerta', () => { if (ventana.open) { origen = null; subido = 0; ventana.close(); } });
oficio.addEventListener('click', () => {
  if (!valle || oficio.hidden) return;
  estadoOficio.textContent = valle.talleres.pulsa(oficio.dataset.juguete) ?? '';
});
letrero.addEventListener('click', () => voltea(!cara));
antes.addEventListener('click', () => paso(-1));
despues.addEventListener('click', () => paso(1));
volver.addEventListener('click', () => ventana.close());
tu.addEventListener('click', () => abrirEquipo(tu, mochila));
buzon.addEventListener('click', () => escribirCarta(puntos[aqui()].lugar.m));
cima.addEventListener('click', () => abrirRuta(escalaMontana(R.sats, 3).campos.at(-1), cima));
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
