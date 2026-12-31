// (438) El valle en tres dimensiones, dentro de la app. Se pide cuando la portada ya está lista, y se pinta encima del
// dibujo de siempre: si aquí no se puede (sin tarjeta gráfica, con ahorro de datos, sin efectos, en la tele), se queda el dibujo.
import { $, R, S, reducido, rutaCercana, vozLibro } from './estado.js';
import { conAmbiente } from './movimiento.js';
import { claveRecuerdos } from './orilla.js';
import { irAPestana } from './pestanas.js';
import { alCambiar, sitioLetrero, sueltaLetrero } from './letrero.js';
import { lleva, marcas, margen, pie, rotulero } from './rotulos-3d.js';
import { cumpleDeHoy, pintarMontana } from './pintar.js';
import { dfHoy } from './calculos-portada.js';
import { verCartas } from './capsulas.js';
import { cofre } from './fechas-3d.js';
import { deLaFamilia, quienSopla } from './ositos-familia.js';
import { altitud, cumpleHoy, escalaMontana, fechaCorta, nombreHito, rangoEtapa } from './lib.js';
import { CAMBIAN, conPizarra, desdeLasDoce, diaDelValle, hiloDelDetalle, HORA } from './dia-3d.js';
import { cristales, delCristal } from './cueva-3d.js';
import { datosOrilla, fijarLlegada } from './orilla-datos.js';
import { calidad, companero, irALaOrilla, orilla3d, paseo, sigueLaTarjeta, tele, tresD } from './tresd.js';
import { peliculaDeHoy } from './cine-del-valle.js';
import { escuchaFaroles, listaDeFaroles } from './faroles-3d.js';
import { DE_PASO, encontrados, encuentra, SITIOS } from './gato.js';
import { elPueblo, noticiaDelPueblo } from './el-pueblo.js';
import * as lugares from './lugares-pestana.js';

const raiz = document.documentElement, host = $('montana'), escena = host.parentElement, CAMPOS = 3;
const conPaisaje = () => conAmbiente() && !navigator.connection?.saveData && !raiz.hasAttribute('data-sin');
const permitido = () => tresD() && conPaisaje();
/** (512) Los días en que se llegó a una meta: la última parada y las etapas del camino. Esa noche se acampa ahí, en la orilla. */
let llegadas = /** @type {string[]} */ ([]);
const miraLlegadas = () => { llegadas = [rutaCercana().ultima?.fecha, ...(R.camino ?? []).map((q) => q.fecha)].filter(Boolean); };
/** Lo que toca hoy en el valle, con el traje de quien sube, los ositos de la familia, los cumpleaños, si hoy se llegó a una meta (o a una cumbre) y el cofre de las cartas (la ventanita no lo lleva:
 * flota encima de lo demás y la ve cualquiera). */
export const hoyDelValle = () => {
  miraLlegadas();
  return { ...diaDelValle({ fauna: $('m-fauna').dataset.visita, traje: claveRecuerdos(rutaCercana()), cumple: cumpleDeHoy(), llegadas: () => llegadas, cumbres: () => (R.camino ?? []).filter((q) => q.fecha && rangoEtapa(q.m) === 'campamento').map((q) => q.fecha), familia: S.ositos, sopla: quienSopla(S.ositos, cumpleHoy(S.cumples, window.libroCielo.dia())) },
    fuera?.ventana ? undefined : cofre(S.capsulas, window.libroCielo.dia(), window.libroCielo.hora(), (ms) => dfHoy.format(ms), cumpleDeHoy())), peli: peliculaDeHoy(raiz.dataset.turno), pueblo: fuera?.ventana ? undefined : elPueblo() };
};
/** Mientras se recorre el valle (recorrido.js), está en su ventanita (ventanita.js), cuenta la película (pelicula-3d.js) o posa (antes-y-hoy.js), quien tiene
 * el lienzo. `margen`: lo que dejan libre sus textos, arriba y abajo; `dia`: lo que se ve, si no es hoy; `quieto`: no se pinta solo, se retrata.
 * @type {{ marco: HTMLElement, pie: () => number, alApagar: () => void, ventana?: Window, margen?: () => number[] | undefined, dia?: () => object, quieto?: boolean } | null} */
let fuera = null;
/** (495) En la tele, la cámara pasea (tele-3d.js): cómo soltarla, y si ahora la pantalla enseña otra cosa. */
let suelta = null, tapada = () => false, llega = false;
/** (509) El globito de los faroles y quien lo mueve. @type {any} */
let farol, globo;
/** Las cifras y los botones de encima (rotulos-3d.js). */
let rot;
let valle, capa, dice, lienzo, puesto, tDice = 0, tVisita = 0, tAbre = 0, fallos = 0;
/** «Tu cuenta» dice si ya se ve, si espera o si aquí no se puede. */
const avisa = (si) => window.dispatchEvent(new CustomEvent('libro:tresd-listo', { detail: si }));

function sitio() {
  const esc = escalaMontana(R.sats, CAMPOS);
  return { esc, alt: altitud(R.sats, esc) };
}
/** (489) Las etapas que ya se pasaron y se ven en esta montaña, de abajo arriba: cada una deja su letrero junto al sendero. */
export function etapasPasadas(esc = escalaMontana(R.sats, CAMPOS)) {
  return (R.camino ?? []).filter((q) => q.fecha && q.m <= R.sats && q.m >= esc.campos[0] && altitud(q.m, esc) < 0.999);
}
export const letreros = (esc) => etapasPasadas(esc).map(({ m, fecha }, i, l) => ({ a: altitud(m, esc), cifra: nombreHito(m), dia: `${fechaCorta(fecha)} ${fecha.slice(0, 4)}`, rango: esc.campos.includes(m) ? 3 : rangoEtapa(m) !== 'intermedia' ? 2 : Number(i === l.length - 1) }));
/** En cada cuadro, los rótulos; los botones, que no se ven moverse, de vez en cuando. */
function coloca() {
  if (!valle) return;
  if (dice.dataset.ver) { const p = valle.cabezaDe(dice.dataset.ver); if (p) lleva(dice, p, '-50%'); }
  farol?.coloca();
  orilla3d.pinta?.();
  if (fuera) return;
  sigueAlLetrero();
  capa.hidden = !valle.enPortada && !raiz.dataset.franja;
  if (alVolver && valle.enPortada) { alVolver(); alVolver = null; rot.otraVez(); }
  if (raiz.dataset.franja) return; // (563) en la franja de una pestaña no hay cifras ni botones que seguir
  if (rot.coloca(valle.llego) || (valle.llego && performance.now() - tVisita > 160)) sigueLaVisita();
}
const conPuntero = matchMedia('(hover: hover)');
/** (614) La visita del claro se ve modelada: su botón es solo la zona de toque, y va donde ella, unas pocas veces por segundo. Se queda quieto
 * mientras alguien tiene encima el puntero o el dedo; y si la visita va por fuera de la pantalla o por detrás del saldo o de otro botón, la espera en el claro. */
function sigueLaVisita() {
  tVisita = performance.now();
  if (!valle.enPortada) return;
  const b = $('m-fauna'), ella = valle.caja('visita');
  b.style.visibility = ella ? '' : 'hidden';
  if (!ella || !b.offsetWidth || b.matches(':active') || (conPuntero.matches && b.matches(':hover'))) return;
  const W = host.clientWidth, H = host.clientHeight, aqui = host.getBoundingClientRect();
  const sitio = ([a, c, d, e]) => { const w = Math.min(160, Math.max(48, d - a)), h = Math.min(160, Math.max(48, e - c)); return [(a + d - w) / 2, (c + e - h) / 2, w, h]; };
  const tapa = ([x, y, w, h]) => [...escena.querySelectorAll('.saldo, .m-bandera, #m-parada')].map((n) => n.getBoundingClientRect()).some((r) => r.width && x < r.right - aqui.left && x + w > r.left - aqui.left && y < r.bottom - aqui.top && y + h > r.top - aqui.top);
  // (697) Lo que pisa del letrero lo cede por donde menos se mueva: hacia arriba o hacia la izquierda.
  const l = sitioLetrero()?.caja, cede = ([x, y, w, h]) => { if (!l || x + w <= l[0] - 1 || x >= l[2] + 1 || y + h <= l[1] - 1) return [x, y, w, h]; const sube = y + h - l[1] + 2, corre = x + w - l[0] + 2; return sube <= corre ? [x, y - sube, w, h] : [x - corre, y, w, h]; };
  let q = cede(sitio(ella));
  if (q[0] + q[2] / 2 < 0 || q[0] + q[2] / 2 > W || q[1] < 0 || q[1] + q[3] / 2 > H || tapa(q)) q = cede(sitio(valle.caja('claro')));
  const [x, y, w, h] = q;
  // De tamaño cambia solo si se nota; de sitio, con `transform`, que no obliga a recolocar la página.
  if (Math.abs(b.offsetWidth - w) > 7 || Math.abs(b.offsetHeight - h) > 7) Object.assign(b.style, { width: `${w.toFixed(0)}px`, height: `${h.toFixed(0)}px` });
  b.style.left = b.style.top = '0';
  b.style.transform = `translate(${Math.min(Math.max(x, 0), W - w).toFixed(0)}px, ${Math.min(Math.max(y, 0), H - h).toFixed(0)}px)`;
}
/** Dónde y cómo se planta el letrero del prado (letrero.js), en píxeles de la escena. */
const sitioPoste = () => {
  const l = fuera || raiz.hasAttribute('data-tv') ? null : sitioLetrero();
  return l && [l.x, l.y, l.forma];
};
/** (697) Sus letras son de la página: siguen al letrero en el vaivén de la cámara y se van si ella se va (allá lejos el valle pone las suyas). */
function sigueAlLetrero() {
  const [x, y] = valle.correPoste(), va = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`, lejos = !(valle.enPortada && valle.llego);
  for (const n of [$('m-parada'), $('cotizacion')]) {
    if (n.id === 'cotizacion' && !n.hasAttribute('data-tabla')) continue;
    if (n.style.transform !== va) n.style.transform = va;
    if (n.hasAttribute('data-lejos') !== lejos) n.toggleAttribute('data-lejos', lejos);
  }
}
// (890) Al volver puede haber tarjeta otra vez. Se prueba una vez, aunque se agotaran los dos intentos
// normales. Mientras no vuelva, los cambios del paisaje no han de montar y desmontar el valle sin parar.
function reintenta() {
  if (fallos && !document.hidden) encender(true);
}
async function encender(alVolver = false) {
  if (lienzo || !S.cargado || !conPaisaje() || (!alVolver && (fallos > 1 || !tresD()))) return;
  if (!sigueLaTarjeta()) { fallos = 2; avisa(false); return; }
  const mio = Object.assign(document.createElement('canvas'), { className: 'valle-3d' });
  mio.addEventListener('webglcontextrestored', reintenta, { once: true });
  lienzo = mio;
  const esperaba = raiz.hasAttribute('data-espera3d');
  capa = Object.assign(document.createElement('div'), { className: 'v3-rotulos', hidden: true });
  dice = Object.assign(document.createElement('span'), { className: 'v3-dice' });
  globo = Object.assign(document.createElement('span'), { className: 'v3-dice v3-farol' });
  for (const n of [lienzo, capa]) n.setAttribute('aria-hidden', 'true');
  host.after(lienzo, capa);
  try {
    const { montar } = await import(window.libroEfectos.moduloDelValle(import.meta.url)), { esc, alt } = sitio();
    // Se puede apagar el 3D durante la descarga o mientras se arma. No dejar las pestañas
    // enganchadas a un valle que ya se destruyó ni reservarle una franja en el dibujo.
    if (lienzo !== mio) return;
    if (!permitido()) { apagar(); return; }
    rot = rotulero(capa, () => valle, [dice, globo]);
    rot.rotulos(esc);
    puesto = esc.campos.join();
    const v = await montar(lienzo, {
      hilo: hiloDelDetalle, nivel: calidad.nivel, alAjustar: calidad.alAjustar,
      caja: () => { const n = fuera?.marco ?? host; return [n.clientWidth, n.clientHeight]; }, pie: () => (fuera ? fuera.pie() : pie()), margen: () => (fuera?.margen ? fuera.margen() : fuera?.ventana ? undefined : margen()), hora: hora(), altitud: alt, poste: sitioPoste, campos: esc.campos.length,
      franja: lugares.altoFranja, marcas: marcas(esc).map((m) => altitud(m, esc)), letreros: letreros(esc), semanas: listaDeFaroles(), companero: companero(), cristales: cristales(), alCristal: delCristal, dia: hoyDelValle(), orilla: datosOrilla(), doce: () => tele.pasado?.doce() ?? desdeLasDoce(), t: sigue, alPintar: coloca, alPerder: apagar,
      // (468) Mientras prende los faroles de la plaza, el de la barra no está: es el mismo.
      alFarolero: (si) => raiz.toggleAttribute('data-farolero-fuera', si),
      // (872) El velo del saldo en la tele, del color del cielo de esa hora.
      alVelo: (c) => { const s = host.parentElement?.querySelector(':scope > .saldo'); if (s && s.style.getPropertyValue('--tv-cielo') !== c) s.style.setProperty('--tv-cielo', c); },
    });
    if (lienzo !== mio) { v.destruye(); return; }
    if (!permitido()) { v.destruye(); apagar(); return; }
    valle = v;
    lienzo.addEventListener('click', saluda);
    farol = escuchaFaroles(globo, lienzo, () => valle);
    raiz.toggleAttribute('data-tresd', true);
    if (!esperaba) valle.mide(); // (687) se armó sin que nadie lo esperara, y entonces lo que tapa la barra no contaba: en la tele, la montaña nueva quedaba 21 px más abajo que la vieja
    coloca();
    alDia();
    lugares.enciende(v, () => Boolean(fuera), descansa);
    fallos = 0;
    avisa(true);
  } catch (e) {
    if (lienzo !== mio) return;
    console.warn('Se conserva el valle dibujado.', e);
    fallos++;
    apagar();
    avisa(false);
  }
}
/** (922) El valle que se está viendo y su lienzo, para medirlo (medir-valle.js). */
export const elValle = () => (valle && lienzo ? { valle, lienzo } : null);
/** Vuelve el dibujo de siempre, con sus botones donde estaban. */
function apagar() {
  const estaba = valle, de = fuera;
  fuera = null;
  lugares.apaga();
  suelta?.();
  suelta = null;
  de?.alApagar();
  clearTimeout(tDice);
  farol?.suelta();
  valle?.destruye();
  lienzo?.remove();
  capa?.remove();
  // El rotulero conserva el último valle que midió. Los globos también pueden estar fuera de la capa.
  dice?.remove();
  globo?.remove();
  valle = lienzo = capa = farol = rot = dice = globo = null;
  if (estaba) orilla3d.seFue?.();
  raiz.toggleAttribute('data-tresd', false);
  raiz.toggleAttribute('data-farolero-fuera', false);
  document.querySelector('.escena > .saldo')?.style.removeProperty('--tv-cielo');
  // Si no se llegó a montar, el letrero sigue siendo el del dibujo. Quitarle su sitio
  // dejaría la próxima parada encima de la cabecera hasta el siguiente cambio de tamaño.
  if (estaba) { sueltaLetrero(); pintarMontana(false); }
  avisa(true);
}
function saluda(e) {
  const c = lienzo.getBoundingClientRect(), x = e.clientX - c.left, y = e.clientY - c.top;
  if (!raiz.hasAttribute('data-tv') && valle?.enMirador?.(x, y)) {
    farol?.suelta();
    document.dispatchEvent(new Event('libro:mirador'));
    return;
  }
  const nombre = valle?.toca(x, y);
  if (!nombre) {
    // (552) Detrás de la cascada hay una cueva: se abre en el recorrido.
    if (!farol?.toca(e) && !raiz.hasAttribute('data-tv') && valle?.enCascada(e.clientX - c.left, e.clientY - c.top)) document.dispatchEvent(new Event('libro:cueva'));
    // (553) En la cumbre uno se sienta con los tres a mirar el valle.
    else if (!raiz.hasAttribute('data-tv') && valle?.enCumbre(e.clientX - c.left, e.clientY - c.top)) document.dispatchEvent(new Event('libro:cumbre'));
    return;
  }
  farol?.suelta();
  if (nombre === 'La pesca') return; // (606) tocar el agua fue lanzar o jalar
  if (nombre === 'El gato escondido') { maulla(); return; }
  if (nombre === 'La rockola') { document.dispatchEvent(new Event('libro:rockola')); return; } // (601) recorrido.js
  // (561, 562) Tocaron una cabina o el globo: se sube (puertas.js). Donde no se puede recorrer el valle, solo dice qué es.
  const paseo = { 'El teleférico': 'teleferico', 'El globo': 'globo' }[nombre];
  if (paseo && (fuera ? fuera.marco.id === 'd-recorrido' : $('m-pueblo') && !raiz.hasAttribute('data-tv'))) { document.dispatchEvent(new Event(`libro:${paseo}`)); return; }
  dice.textContent = nombre === 'Tú' && vozLibro() ? 'Vamos aquí' : deLaFamilia(nombre, S.ositos);
  dice.dataset.ver = nombre;
  clearTimeout(tDice);
  tDice = setTimeout(() => delete dice.dataset.ver, 2400);
  clearTimeout(tAbre); // si se tocan dos cosas seguidas, se abre solo la última
  // (480) El domingo por la mañana el osezno vende el periódico: se abre el Diario.
  if (nombre === 'La cabaña') { dice.textContent = vozLibro() ? 'La casa del libro' : 'Tu casa'; tAbre = setTimeout(aLaCasa, 700); } // (575) se toca la puerta y se entra
  if (nombre === 'El cofre') tAbre = setTimeout(alCofre, 700); // (573) las cartas, donde se leen
  if (nombre === 'El osezno' && valle.momento === 'voceador' && !$('diario').hidden) { dice.textContent = '¡El Diario, el Diario!'; tAbre = setTimeout(alDiario, 900); }
}
const cierra = () => { if (fuera && !fuera.ventana) /** @type {HTMLDialogElement} */ ($('d-recorrido')).close(); };
/** (573) Del cofre de la ceiba a las cartas: si hoy se abrió una, esa; si no, la lista. */
export function alCofre() {
  cierra();
  irAPestana('resumen', { desplazar: false });
  requestAnimationFrame(verCartas);
}
/** (575) De la puerta de la cabaña, adentro. */
export function aLaCasa() {
  cierra();
  requestAnimationFrame(() => import('./puertas.js').then((m) => m.abrirSala()));
}
/** (600) Encontraron al gato: maúlla (si el altavoz está encendido) y, la primera vez en cada sitio, queda en el cuaderno. */
function maulla() {
  const id = valle.gato?.id, nuevo = id && encuentra(id, window.libroCielo.dia()), n = Object.keys(encontrados()).length;
  dice.textContent = !nuevo ? '¡Miau!' : n === SITIOS.length ? '¡Lo encontraste en todos sus escondites!' : `¡Miau! Lo encontraste · ${n} de ${SITIOS.length}`;
  dice.dataset.ver = 'El gato escondido';
  clearTimeout(tDice);
  tDice = setTimeout(() => delete dice.dataset.ver, nuevo ? 4200 : 2000);
  document.dispatchEvent(new Event('libro:gato'));
}
function alDiario() {
  cierra();
  irAPestana('resumen', { desplazar: false });
  const t = $('t-diario');
  t.tabIndex = -1;
  t.focus({ preventScroll: true });
  requestAnimationFrame(() => $('diario').scrollIntoView({ block: 'start', behavior: reducido() ? 'instant' : 'smooth' }));
}
/** (501) La noche de la incursión, si alguien la activó en los retratos: el valle se queda en ella a cualquier hora. */
const incursion = () => $('montana').hasAttribute('data-incursion');
const hora = () => (incursion() ? 'incursion' : HORA[raiz.dataset.cielo]);
export function alDia() {
  if (!valle) { encender(); return; }
  if (!permitido()) { apagar(); return; }
  if (fuera?.quieto) { descansa(); return; }
  alaTele();
  valle.ponIncursion(incursion());
  valle.cambiaHora(hora());
  // (572) La semana del libro va en la pizarra solo aquí; en la ventanita, que flota sobre lo que uno esté haciendo, y en un día de otro año, la del pueblo.
  const otro = fuera?.dia?.() ?? tele.pasado?.dia(), dia = otro ?? hoyDelValle();
  raiz.toggleAttribute('data-gato-paseo', dia.gato in DE_PASO); // (678) para la pista del cuaderno
  valle.ponDia(conPizarra(dia, alDia, otro || fuera?.ventana ? undefined : R.items));
  valle.ponOrilla(datosOrilla());
  noticiaDelPueblo();
  descansa();
}
/** Entra o sale de la tele. */
function alaTele() {
  const si = raiz.hasAttribute('data-tv');
  if (!si) { suelta?.(); suelta = null; return; }
  if (suelta || llega) return;
  llega = true;
  const url = new URL('./tele-3d.js', import.meta.url);
  url.search = new URL(import.meta.url).search;
  import(url.href).then((m) => {
    llega = false;
    if (!valle || suelta || !raiz.hasAttribute('data-tv')) return;
    tapada = m.tapada;
    suelta = m.enTele(valle, puesto);
  }).catch(() => { llega = false; });
}
/** (687) Al llegar a un campamento la montaña crece: se arma otra, con su cumbre más arriba. En la tele se espera a que «Tú» llegue a la de siempre y acabe la fiesta, y de una a
 * otra se pasa con un fundido: su foto se queda encima mientras se arma la nueva. Desde la foto hasta que se va, el letrero no cambia (`tele.quieta`): el de abajo dice lo mismo, en el mismo sitio. */
let espera = 0, creciendo = false;
/** El reloj del valle que se va: el que llega sigue desde ahí, y la cámara, la gente y las hojas no cambian de paso a medio fundido. */
let sigue = 0;
function creceLuego(ms = 0) {
  if (creciendo) return; // otro aviso a media obra (llegó el precio, o los datos) le quitaba el reloj a la que se estaba armando, y su cámara venía andando debajo de la foto
  clearTimeout(espera);
  tele.crece = true;
  espera = setTimeout(async () => {
    if (valle && suelta && (raiz.hasAttribute('data-tv-vuela') || raiz.hasAttribute('data-fiesta-hito') || valle.tele.cartero?.aLaVista)) { creceLuego(500); return; }
    let foto = null;
    tele.quieta = creciendo = true;
    for (let i = 0; i < 80 && valle?.tele.letrero && !valle.tele.letrero.quieto; i++) await new Promise((ya) => { setTimeout(ya, 50); }); // si la tabla iba girando, que acabe
    if (valle && suelta && !document.hidden) {
      const { width, height, clientWidth, clientHeight } = lienzo;
      foto = Object.assign(document.createElement('canvas'), { className: 'v3-calco', width, height });
      const v = valle, cuadro = await v.retrata(width, height, [0, 0, clientWidth, clientHeight]).then(createImageBitmap).catch(() => null);
      if (cuadro && valle === v) { foto.getContext('2d')?.drawImage(cuadro, 0, 0); foto.setAttribute('aria-hidden', 'true'); capa.after(foto); } else foto = null;
    }
    sigue = foto ? valle.suena.t : 0;
    if (valle && sitio().esc.campos.join() !== puesto) { apagar(); encender(); } // al apagar se dibuja la montaña, y con eso ya se enciende
    for (let i = 0; i < 1200 && lienzo && !(valle && suelta) && raiz.hasAttribute('data-tv'); i++) await new Promise((ya) => { setTimeout(ya, 50); });
    tele.alCambiar?.(); // el letrero sale ya plantado, debajo de la foto
    tele.crece = false;
    sigue = 0;
    foto?.classList.add('va');
    setTimeout(() => {
      foto?.remove();
      tele.quieta = creciendo = false;
      if (valle && suelta && sitio().esc.campos.join() !== puesto) creceLuego(); // si en ese rato llegó a otro campamento, ahora sí
    }, 1800);
  }, ms);
}
/** El valle se para si no se ve. En un teléfono, también mientras la página se desliza, como el dibujo (efectos.js: `data-desliza`): retoma
 * donde iba al soltar. En el PC sigue vivo, que va sobrado. */
function descansa() {
  valle?.pausa(fuera?.quieto || tapada() || (!fuera && (raiz.hasAttribute('data-escena-fuera') || lugares.tapada() || (valle.ligero && ((escena.hasAttribute('data-desliza') && !lugares.yendo()) || lugares.conElDedo())))) || (!fuera?.ventana && raiz.hasAttribute('data-reposo')));
}
/** Muda el lienzo a la ventana del recorrido, o de vuelta a la portada con `null`. Devuelve el valle, si está. Con una `ventana` aparte, la página
 * se queda con el dibujo de siempre hasta que vuelva. @param {typeof fuera} suyo */
export function mudar(suyo) {
  if (!valle) return null;
  const lejos = Boolean(suyo?.ventana), estaba = Boolean(fuera?.ventana);
  fuera = suyo;
  delete dice.dataset.ver;
  farol?.suelta();
  if (suyo) suyo.marco.prepend(lienzo);
  else host.after(lienzo);
  if (suyo && !lejos) lienzo.after(dice, globo);
  else capa.append(dice, globo);
  if (lejos !== estaba) {
    capa.hidden = lejos;
    raiz.toggleAttribute('data-tresd', !lejos);
    if (lejos) { sueltaLetrero(); pintarMontana(false); }
    valle.enVentanita(suyo?.ventana ?? null);
  }
  rot.otraVez();
  valle.mide();
  alDia();
  if (!suyo) lugares.regresa();
  return valle;
}
new MutationObserver(alDia).observe(raiz, { attributeFilter: [...CAMBIAN, 'data-efectos', 'data-escena-fuera', 'data-reposo', 'data-tv', 'data-tv-duerme'] });
new MutationObserver(descansa).observe($('tv-marco'), { attributeFilter: ['hidden'] });
new MutationObserver(() => { if (valle?.ligero) descansa(); }).observe(escena, { attributeFilter: ['data-desliza'] });
window.addEventListener('libro:tresd', () => { fallos = 0; alDia(); });
document.addEventListener('visibilitychange', reintenta);
window.addEventListener('online', reintenta);
window.addEventListener('pageshow', (e) => { if (e.persisted) reintenta(); });
for (const e of ['libro:dia', 'libro:turno', 'libro:traje', 'libro:incursion', 'libro:cartas', 'libro:ositos']) window.addEventListener(e, alDia);
window.addEventListener('libro:dia', () => valle?.ponSemanas(listaDeFaroles())); // el lunes empieza otro farol
window.addEventListener('libro:companero', ({ detail }) => valle?.ponCompanero(detail));
document.addEventListener('libro:bloque', () => valle?.destello()); // (551) red.js: llegó un bloque
alCambiar.avisa = () => rot?.otraVez(); // (697) llegó el precio y su tabla mide otra cosa: se planta en el cuadro que sigue
$('m-fauna').addEventListener('visita', alDia);
new ResizeObserver(() => { rot?.otraVez(); valle?.mide(); }).observe(host);
document.addEventListener('pointermove', (e) => {
  // (810) En la tele la cámara no sigue al ratón: un ratón quieto en una esquina dejaba cada toma corrida hasta cinco metros.
  if (valle && !fuera?.ventana && !raiz.hasAttribute('data-tv') && e.pointerType === 'mouse') valle.raton((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
}, { passive: true });
// ── (521) Al guardar una compra se va a la orilla ──
/** El paseo que pidió la hoja y aún no sale: `antes`, cuándo; `d0`, la orilla de antes de la compra; `llego`, `aviso` y `acabo`, a quién decírselo. @type {any} */
let pedido = null, alVolver = null;
paseo.pide = (antes = Promise.resolve(false)) => {
  const d0 = valle && (valle.vista === 'portada' || raiz.dataset.franja) && !valle.libre && !fuera && !reducido() && !raiz.hasAttribute('data-tv') && !document.hidden ? datosOrilla() : null;
  if (!d0) return null;
  /** @type {any} */
  const p = { antes, d0 }, promete = (n) => new Promise((f) => { p[n] = f; });
  pedido = p;
  // Se toma al pintar, en este mismo turno. Si no se dibujó la montaña, no hay paseo.
  setTimeout(() => { if (pedido === p) sinPaseo(); });
  p.llega = promete('llego');
  return { llega: p.llega, avisa: promete('aviso'), acaba: promete('acabo') };
};
const suelta1 = (p, visto = false) => { p.llego(); p.aviso(); p.acabo(visto); };
/** Mientras sale el recibo se arma el tramo; después la cámara cruza el lago y «Tú» lo anda. En la montaña queda ya en su nueva altura. */
async function alaOrilla(p, alt) {
  const v = valle, antes = new Set(p.d0.lugares.filter((q) => !q.hecho).map((q) => q.m)), paso = datosOrilla()?.lugares.filter((q) => q.hecho && antes.has(q.m)) ?? [];
  fijarLlegada(paso.at(-1)?.m);
  const anda = v.camina(datosOrilla(), p.d0.tu);
  let fue = false;
  if (anda) {
    const otra = await p.antes;
    farol?.suelta();
    fue = !otra && valle === v && !fuera && await irALaOrilla(null, { compra: { paso, anda, llego: p.llego, aviso: p.aviso, volvio(visto) { alVolver = () => { p.acabo(visto); setTimeout(p.aviso, 1300); }; setTimeout(() => alVolver?.(), 2600); } } }).catch(() => false);
  }
  if (fue) { p.llega.then(() => valle?.sube(alt, valle.enPortada ? 1600 : 0)); return; }
  valle?.deja();
  fijarLlegada();
  valle?.sube(alt, 2600);
  setTimeout(() => suelta1(p), 2600);
}
orilla3d.valle = () => (fuera ? null : valle);
/** Si el paisaje cambió y ya no hay paseo, quien lo pidió no se queda esperando. */
function sinPaseo() { if (pedido) suelta1(pedido); pedido = null; }

// `pintar.js` acaba de dibujar la montaña: el saldo pudo cambiar.
document.addEventListener('libro:montana', ({ detail: desde }) => {
  if (!valle) { sinPaseo(); encender(); return; }
  const { esc, alt } = sitio();
  if (esc.campos.join() !== puesto) { sinPaseo(); if (suelta) creceLuego(); else { apagar(); encender(); } return; }
  rot.rotulos(esc);
  miraLlegadas(); // si se llegó con esta compra, esta noche se acampa
  rot.otraVez();
  if (desde !== R.sats && !reducido()) valle.sube(altitud(desde, esc));
  valle.ponSemanas(listaDeFaroles());
  if (pedido) { alaOrilla(pedido, alt); pedido = null; } else {
    valle.sube(alt, desde === R.sats ? 0 : 2600);
    valle.ponOrilla(datosOrilla());
  }
  valle.ponLetreros(letreros(esc));
  valle.ponCristales(cristales());
});
encender();
