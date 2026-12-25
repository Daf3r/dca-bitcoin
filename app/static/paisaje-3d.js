// (438) El valle en tres dimensiones, dentro de la app. Se pide cuando la portada ya está lista, y se pinta encima del
// dibujo de siempre: si aquí no se puede (sin tarjeta gráfica, con ahorro de datos, sin efectos, en la tele), se queda el dibujo.
import { $, R, S, reducido, rutaCercana, vozLibro } from './estado.js';
import { conAmbiente } from './movimiento.js';
import { trajeActual } from './equipo.js';
import { enDock, irAPestana } from './pestanas.js';
import { ponerLetrero } from './arte-paradas.js';
import { cumpleDeHoy, pintarMontana } from './pintar.js';
import { dfHoy } from './calculos-portada.js';
import { verCartas } from './capsulas.js';
import { cofre } from './fechas-3d.js';
import { deLaFamilia, quienSopla } from './ositos-familia.js';
import { altitud, cumpleHoy, escalaMontana, fechaCorta, nombreHito, rangoEtapa } from './lib.js';
import { CAMBIAN, conPizarra, desdeLasDoce, diaDelValle, hiloDelDetalle, HORA } from './dia-3d.js';
import { cristales, delCristal } from './cueva-3d.js';
import { datosOrilla, fijarLlegada } from './orilla-datos.js';
import { calidad, companero, irALaOrilla, orilla3d, paseo, sigueLaTarjeta, tresD } from './tresd.js';
import { peliculaDeHoy } from './cine-del-valle.js';
import { escuchaFaroles, listaDeFaroles } from './faroles-3d.js';
import { encontrados, encuentra, SITIOS } from './gato.js';
import { elPueblo, noticiaDelPueblo } from './el-pueblo.js';
import * as lugares from './lugares-pestana.js';

const raiz = document.documentElement, host = $('montana'), escena = host.parentElement, CAMPOS = 3;
const permitido = () => tresD() && conAmbiente() && !navigator.connection?.saveData && !raiz.hasAttribute('data-sin');
/** (512) Los días en que se llegó a una meta: la última parada y las etapas del camino. Esa noche se acampa ahí, en la orilla. */
let llegadas = /** @type {string[]} */ ([]);
const miraLlegadas = () => { llegadas = [rutaCercana().ultima?.fecha, ...(R.camino ?? []).map((q) => q.fecha)].filter(Boolean); };
/** Lo que toca hoy en el valle, con el traje de quien sube, los ositos de la familia, los cumpleaños, si hoy se llegó a una meta (o a una cumbre) y el cofre de las cartas (la ventanita no lo lleva:
 * flota encima de lo demás y la ve cualquiera). */
export const hoyDelValle = () => {
  miraLlegadas();
  return { ...diaDelValle({ fauna: $('m-fauna').dataset.visita, traje: trajeActual(rutaCercana()), cumple: cumpleDeHoy(), llegadas: () => llegadas, cumbres: () => (R.camino ?? []).filter((q) => q.fecha && rangoEtapa(q.m) === 'campamento').map((q) => q.fecha), familia: S.ositos, sopla: quienSopla(S.ositos, cumpleHoy(S.cumples, window.libroCielo.dia())) },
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
let valle, capa, dice, lienzo, puesto, cuadro = 0, tDice = 0, tVisita = 0, tAbre = 0, fallos = 0;
/** «Tu cuenta» dice si ya se ve, si espera o si aquí no se puede. */
const avisa = (si) => window.dispatchEvent(new CustomEvent('libro:tresd-listo', { detail: si }));
/** Los campamentos que se ven, de abajo arriba: el valor y su refugio en el 3D. */
let campos = [];

function sitio() {
  const esc = escalaMontana(R.sats, CAMPOS);
  return { esc, alt: altitud(R.sats, esc) };
}
/** (489) Las etapas que ya se pasaron y se ven en esta montaña, de abajo arriba: cada una deja su letrero junto al sendero. */
export function etapasPasadas(esc = escalaMontana(R.sats, CAMPOS)) {
  return (R.camino ?? []).filter((q) => q.fecha && q.m <= R.sats && q.m >= esc.campos[0] && altitud(q.m, esc) < 0.999);
}
export const letreros = (esc) => etapasPasadas(esc).map(({ m, fecha }, i, l) => ({ a: altitud(m, esc), cifra: nombreHito(m), dia: `${fechaCorta(fecha)} ${fecha.slice(0, 4)}`, rango: esc.campos.includes(m) ? 3 : rangoEtapa(m) !== 'intermedia' ? 2 : Number(i === l.length - 1) }));
const rotulo = (k, texto, clase = '') => {
  const b = Object.assign(document.createElement('b'), { className: clase, textContent: texto });
  b.dataset.k = k;
  return b;
};
function rotulos(esc) {
  const k = ['c100k', 'c1M', 'cima'].slice(-esc.campos.length);
  campos = esc.campos.map((m, i) => ({ m, k: k[i] }));
  // De las etapas grandes del camino se nombra la próxima, si no es un campamento.
  const etapa = marcas(esc).find((m) => m > R.sats);
  capa.replaceChildren(...campos.map((c) => rotulo(c.k, nombreHito(c.m), c.k === 'cima' ? 'v3-cima' : '')), rotulo('tu', vozLibro() ? 'Vamos aquí' : 'Tú', 'v3-tu'));
  if (etapa && altitud(etapa, esc) - altitud(R.sats, esc) > 0.035) capa.append(Object.assign(rotulo('etapa', nombreHito(etapa), 'v3-etapa'), { value: altitud(etapa, esc) }));
  capa.append(dice, globo);
}
const marcas = (esc) => esc.campos.flatMap((m) => [m / 4, m / 2]).filter((m) => m > esc.base);
const lleva = (n, [x, y], ax) => { n.style.transform = `translate(${ax}, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; };

/** En cada cuadro, los rótulos; los botones, que no se ven moverse, de vez en cuando. */
function coloca() {
  if (!valle) return;
  if (dice.dataset.ver) { const p = valle.cabezaDe(dice.dataset.ver); if (p) lleva(dice, p, '-50%'); }
  farol?.coloca();
  orilla3d.pinta?.();
  if (fuera) return;
  capa.hidden = !valle.enPortada && !raiz.dataset.franja;
  if (alVolver && valle.enPortada) { alVolver(); alVolver = null; cuadro = 0; }
  if (raiz.dataset.franja) return; // (563) en la franja de una pestaña no hay cifras ni botones que seguir
  // Con la cámara en camino se quedan donde estaban, y se colocan al llegar: medidos a medio vuelo, el de la plaza se escondía, y si justo
  // entonces se iba a otra pestaña, ahí no había manera de llegar a él con el teclado.
  if (!valle.llego) cuadro = 0;
  const toca = valle.llego && cuadro++ % 45 === 0;
  if (toca) ladoTu();
  for (const b of capa.children) {
    if (b === dice || b === globo || b.dataset.k === 'etapa') continue;
    if (b.dataset.k === 'tu') lleva(b, ...sitioTu(b.lado ?? 0));
    else lleva(b, valle.proyecta(b.dataset.k), '-100%');
  }
  if (toca) botones();
  if (toca || (valle.llego && performance.now() - tVisita > 160)) sigueLaVisita();
  const etapa = capa.querySelector('.v3-etapa');
  if (etapa?.lado) lleva(etapa, valle.enAltitud(etapa.value, etapa.lado * 2.1, 0.6), etapa.lado > 0 ? '0%' : '-100%');
}
const caja = (n, [a, b, c, d], minimo = 48) => {
  const w = Math.max(minimo, c - a), h = Math.max(minimo, d - b), x = (a + c - w) / 2, y = (b + d - h) / 2;
  Object.assign(n.style, { left: `${x.toFixed(0)}px`, top: `${y.toFixed(0)}px`, width: `${w.toFixed(0)}px`, height: `${h.toFixed(0)}px` });
};
/** El letrero de «Tú»: a su derecha (0), a su izquierda (1) o bajo sus pies (2). Cerca de la cumbre, a la derecha taparía a los osos. */
function sitioTu(i) {
  const [x, y] = valle.proyecta('tu'), [ox, oy] = valle.proyecta('punto');
  return i ? i > 1 ? [[ox, oy + 17], '-50%'] : [[2 * ox - x, y], '-100%'] : [[x, y], '0%'];
}
function ladoTu() {
  const b = capa.querySelector('.v3-tu'), w = b.offsetWidth, h = b.offsetHeight / 2, W = host.clientWidth, tapan = valle.cajasOsos();
  for (const c of campos) { const [x, y] = valle.proyecta(c.k), n = capa.querySelector(`[data-k="${c.k}"]`); tapan.push([x - n.offsetWidth - 4, y - n.offsetHeight / 2, x + 4, y + n.offsetHeight / 2]); }
  b.lado = Math.max(0, [0, 1, 2].findIndex((i) => {
    const [[x, y], ax] = sitioTu(i), x0 = x + (w * Number.parseInt(ax, 10)) / 100;
    return x0 > 6 && x0 + w < W - 6 && !tapan.some(([a, c, d, e]) => x0 < d && x0 + w > a && y - h < e && y + h > c);
  }));
}
/** La cifra de la próxima etapa va a la derecha del camino, o a la izquierda, donde no pise a «Tú», su letrero ni otra cifra; si no cabe, no se escribe. */
function ladoEtapa() {
  const b = capa.querySelector('.v3-etapa');
  if (!b) return;
  b.hidden = false;
  const w = b.offsetWidth, h = b.offsetHeight, [ox, oy] = valle.proyecta('punto'), k = valle.proyecta('tu')[0] - ox, aqui = host.getBoundingClientRect(), t = capa.querySelector('.v3-tu').getBoundingClientRect();
  const tapan = [[ox - k * 1.2, oy - k * 3.1, ox + k * 1.2, oy + 4], [t.left - aqui.left - 4, t.top - aqui.top - 3, t.right - aqui.left + 4, t.bottom - aqui.top + 3]];
  for (const c of campos) { const [x, y] = valle.proyecta(c.k), n = capa.querySelector(`[data-k="${c.k}"]`); tapan.push([x - n.offsetWidth - 6, y - n.offsetHeight / 2 - 3, x + k * 1.8, y + n.offsetHeight / 2 + 3]); }
  tapan.push(...valle.cajasOsos());
  b.lado = [1, -1].find((s) => {
    const [x, y] = valle.enAltitud(b.value, s * 2.1, 0.6), x0 = s > 0 ? x : x - w;
    return x0 > 8 && x0 + w < host.clientWidth - 8 && !tapan.some(([a, c, d, e]) => x0 < d && x0 + w > a && y - h / 2 < e && y + h / 2 > c);
  });
  b.hidden = !b.lado;
}
function botones() {
  if (!valle.enPortada) return;
  const W = host.clientWidth, H = host.clientHeight;
  for (const b of escena.querySelectorAll('.m-bandera')) {
    const c = campos.find((x) => String(x.m) === b.dataset.m);
    b.hidden = !c;
    if (!c) continue;
    const [x, y] = valle.proyecta(c.k.replace('c', 'b').replace('bima', 'bcima'));
    b.style.left = `${Math.min(Math.max(x - 24, 0), W - 48).toFixed(0)}px`;
    b.style.top = `${Math.min(Math.max(y - 24, 0), H - 48).toFixed(0)}px`;
  }
  const plaza = $('m-pueblo'), [x0, y0, x1, y1] = valle.caja('plaza');
  plaza.hidden = x1 < 60;
  alPie = letrero(W, H);
  caja(plaza, sinElLetrero([Math.max(0, x0), y0, Math.min(W, x1), Math.min(H, y1)], alPie));
  valle.plantaPoste();
  ladoEtapa();
}
/** Lo que ocupa el letrero en vertical (`letreroAlPie`), o nada. @type {{ poste: number[], alto: number, letras: number } | null} */
let alPie = null;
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
  let q = sitio(ella);
  if (q[0] + q[2] / 2 < 0 || q[0] + q[2] / 2 > W || q[1] < 0 || q[1] + q[3] / 2 > H || tapa(q)) q = sitio(valle.caja('claro'));
  if (alPie && tapa(q)) q = [alPie.poste[1] + q[2] + 2 < W ? Math.max(q[0], alPie.poste[1] + 2) : Math.min(q[0], alPie.poste[0] - q[2] - 2), alPie.letras - q[3], q[2], q[3]];
  const [x, y, w, h] = q;
  // De tamaño cambia solo si se nota; de sitio, con `transform`, que no obliga a recolocar la página.
  if (Math.abs(b.offsetWidth - w) > 7 || Math.abs(b.offsetHeight - h) > 7) Object.assign(b.style, { width: `${w.toFixed(0)}px`, height: `${h.toFixed(0)}px` });
  b.style.left = b.style.top = '0';
  b.style.transform = `translate(${Math.min(Math.max(x, 0), W - w).toFixed(0)}px, ${Math.min(Math.max(y, 0), H - h).toFixed(0)}px)`;
}
/** (520) El letrero del prado: abajo a la derecha. El poste está plantado en el valle (`plantaPoste`), en el hueco que le deja el botón; el nombre y
 * lo que falta van a su izquierda. Al lado de la barra si cabe, que ahí no tapa el claro donde está el animal que visita; si no, encima de ella. En
 * vertical, lo de `letreroAlPie`. */
function letrero(W, H) {
  const b = $('m-parada'), parada = rutaCercana().paradas[0];
  ponerLetrero(b, parada, R.sats);
  b.removeAttribute('data-corto');
  b.toggleAttribute('data-al-pie', W < H * 1.07);
  if (W < H * 1.07) return b.hidden ? null : letreroAlPie(b, W);
  for (const n of b.children) n.removeAttribute('style');
  const ancho = W >= 1100 && ALTA.matches, alto = ancho ? Math.round(Math.min(112, H * 0.105)) : W >= 700 ? 78 : 60, barra = $('barra').getBoundingClientRect(), dock = $('pestanas').getBoundingClientRect(), arriba = host.getBoundingClientRect().top;
  Object.assign(b.style, { left: '', width: '', right: '18px', top: '', height: `${alto}px` });
  const libre = W - barra.right - 22, alLado = ancho && pie() && libre >= b.offsetWidth;
  if (alLado) b.style.right = `${Math.round(libre - b.offsetWidth + 6)}px`;
  else if (ancho && pie()) b.style.right = `${Math.round(W - barra.right + 6)}px`;
  b.style.top = `${Math.round((alLado ? dock.bottom - arriba : pie() ? dock.top - arriba - (ancho ? 10 : 15) : H - 10) - alto)}px`;
  return null;
}
/** (520) En vertical, el poste va en uno de sus dos sitios del prado (`paseo.js: POSTES`), que los animales rodean, y las letras debajo, entre el
 * poste y la barra: ahí no tapan la fuente ni a nadie. Devuelve lo que ocupan el poste y las letras. */
function letreroAlPie(b, W) {
  const [texto, poste] = b.children, [x, y] = valle.caja('letrero'), arriba = host.getBoundingClientRect().top, techo = $('pestanas').getBoundingClientRect().top - arriba - 2, mas = $('anotar').getBoundingClientRect();
  const alto = W >= 700 ? 78 : W < 360 ? 48 : 60, medio = alto * 0.385, pie = Math.min(y + 3, techo);
  Object.assign(b.style, { left: '0', right: '', width: '', height: '' });
  // El nombre, en un renglón a la derecha de «Anotar». Si se pasa por poco, ese renglón le va por encima al círculo; si no, en dos.
  const orilla = W - 12, desde = mas.top - arriba < techo && mas.width ? mas.right + 4 : 12, cabe = Math.floor(orilla - desde);
  texto.style.maxWidth = '';
  const largo = texto.offsetWidth, encima = largo > cabe && largo < cabe + 46 && Math.min(pie + texto.offsetHeight, techo) - texto.lastElementChild.offsetHeight <= mas.top - arriba + 1;
  if (largo > cabe && !encima) texto.style.maxWidth = `${cabe}px`;
  const w = Math.min(cabe, Math.max(48, texto.offsetWidth)), h = Math.max(48, texto.offsetHeight), izq = Math.round(Math.max(desde, Math.min(x - w / 2, orilla - w))), sube = Math.round(Math.min(pie + texto.offsetHeight, techo) - h);
  b.style.width = `${w}px`;
  Object.assign(b.style, { left: `${izq}px`, top: `${sube}px` });
  Object.assign(poste.style, { left: `${Math.round(x - medio - izq)}px`, top: `${Math.round(pie - alto - sube)}px`, width: `${Math.round(2 * medio)}px`, height: `${alto}px` });
  return { poste: [x - medio, x + medio], alto: pie - alto, letras: sube };
}
/** Lo que queda de la zona de la plaza sin la del letrero: a la izquierda del poste y por encima de las letras, o por encima de los dos. */
function sinElLetrero([x0, y0, x1, y1], l) {
  if (!l) return [x0, y0, x1, y1];
  const abajo = Math.min(y1, l.letras), lado = Math.min(x1, l.poste[0] - 2), encima = Math.min(y1, l.alto - 2);
  const [a, b] = (lado - x0) * (abajo - y0) >= (x1 - x0) * (encima - y0) ? [lado, abajo] : [x1, encima];
  return [x0, Math.min(y0, b - 48), a, b];
}
/** Vuelve a ser el del paisaje dibujado, que lo coloca montana.js. */
function sueltaLetrero() {
  const b = $('m-parada');
  for (const n of [b, ...b.children]) n.removeAttribute('style');
  b.removeAttribute('data-al-pie');
  alPie = null;
}
/** Dónde se planta el poste, en píxeles de la escena: el centro del pie y lo que mide de alto. */
const sitioPoste = () => {
  const b = $('m-parada'), i = b.lastElementChild;
  if (fuera || raiz.hasAttribute('data-tv') || b.hidden || !i) return null;
  const aqui = host.getBoundingClientRect(), r = i.getBoundingClientRect();
  return r.width ? [r.left + r.width / 2 - aqui.left, r.bottom - aqui.top - 3, r.height - 4] : null;
};
const ALTA = matchMedia('(min-height: 560px)'); // lo mismo que pide el CSS para que la escena llegue abajo
/** Con la barra flotando sobre el prado, lo que ella tapa no cuenta para encuadrar. También mientras se espera (499): la escena ya mide lo mismo
 * y nadie volvería a medir al llegar el valle. */
export const pie = () => ((raiz.hasAttribute('data-tresd') || raiz.hasAttribute('data-espera3d')) && enDock() && ALTA.matches ? $('pestanas').offsetHeight + 22 : 0);
function margen() {
  const suelo = host.getBoundingClientRect(), n = escena.querySelector(':scope > .saldo'), saldo = n.getBoundingClientRect();
  // En la orilla el saldo está más arriba (519): aquí cuenta el sitio que tiene en la portada.
  return [saldo.bottom - new DOMMatrixReadOnly(getComputedStyle(n).transform).m42 - suelo.top + 34, 26];
}

async function encender() {
  if (lienzo || fallos > 1 || !permitido() || !S.cargado) return;
  if (!sigueLaTarjeta()) { fallos = 2; avisa(false); return; }
  const mio = Object.assign(document.createElement('canvas'), { className: 'valle-3d' });
  lienzo = mio;
  capa = Object.assign(document.createElement('div'), { className: 'v3-rotulos', hidden: true });
  dice = Object.assign(document.createElement('span'), { className: 'v3-dice' });
  globo = Object.assign(document.createElement('span'), { className: 'v3-dice v3-farol' });
  for (const n of [lienzo, capa]) n.setAttribute('aria-hidden', 'true');
  host.after(lienzo, capa);
  const url = new URL('./valle-3d.js', import.meta.url);
  url.search = new URL(import.meta.url).search;
  try {
    const { montar } = await import(url.href), { esc, alt } = sitio();
    rotulos(esc);
    puesto = esc.campos.join();
    const v = await montar(lienzo, {
      hilo: hiloDelDetalle, nivel: calidad.nivel, alAjustar: calidad.alAjustar,
      caja: () => { const n = fuera?.marco ?? host; return [n.clientWidth, n.clientHeight]; }, pie: () => (fuera ? fuera.pie() : pie()), margen: () => (fuera?.margen ? fuera.margen() : fuera?.ventana ? undefined : margen()), hora: hora(), altitud: alt, poste: sitioPoste, campos: esc.campos.length,
      franja: lugares.altoFranja, marcas: marcas(esc).map((m) => altitud(m, esc)), letreros: letreros(esc), semanas: listaDeFaroles(), companero: companero(), cristales: cristales(), alCristal: delCristal, dia: hoyDelValle(), orilla: datosOrilla(), doce: desdeLasDoce, alPintar: coloca, alPerder: apagar,
      // (468) Mientras prende los faroles de la plaza, el de la barra no está: es el mismo.
      alFarolero: (si) => raiz.toggleAttribute('data-farolero-fuera', si),
    });
    if (lienzo !== mio) { v.destruye(); return; }
    valle = v;
    lienzo.addEventListener('click', saluda);
    farol = escuchaFaroles(globo, lienzo, () => valle);
    raiz.toggleAttribute('data-tresd', true);
    coloca();
    alDia();
    lugares.enciende(v, () => Boolean(fuera), descansa);
    avisa(true);
  } catch (e) {
    console.warn('Se conserva el valle dibujado.', e);
    fallos++;
    apagar();
    avisa(false);
  }
}
/** Vuelve el dibujo de siempre, con sus botones donde estaban. */
function apagar() {
  const estaba = valle, de = fuera;
  fuera = null;
  lugares.apaga();
  suelta?.();
  suelta = null;
  de?.alApagar();
  valle?.destruye();
  lienzo?.remove();
  capa?.remove();
  valle = lienzo = capa = farol = null;
  if (estaba) orilla3d.seFue?.();
  raiz.toggleAttribute('data-tresd', false);
  raiz.toggleAttribute('data-farolero-fuera', false);
  sueltaLetrero();
  if (estaba) pintarMontana(false);
  avisa(true);
}
function saluda(e) {
  const c = lienzo.getBoundingClientRect(), nombre = valle?.toca(e.clientX - c.left, e.clientY - c.top);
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
  requestAnimationFrame(() => { $('diario').scrollIntoView({ block: 'start', behavior: reducido() ? 'instant' : 'smooth' }); t.focus({ preventScroll: true }); });
}
/** (501) La noche de la incursión, si alguien la activó en los retratos: el valle se queda en ella a cualquier hora. */
const incursion = () => $('montana').hasAttribute('data-incursion');
const hora = () => (incursion() ? 'incursion' : HORA[raiz.dataset.cielo]);
function alDia() {
  if (!valle) { encender(); return; }
  if (!permitido()) { apagar(); return; }
  if (fuera?.quieto) { descansa(); return; }
  alaTele();
  valle.ponIncursion(incursion());
  valle.cambiaHora(hora());
  // (572) La semana del libro va en la pizarra solo aquí; en la ventanita, que flota sobre lo que uno esté haciendo, y en un día de otro año, la del pueblo.
  const otro = fuera?.dia?.();
  valle.ponDia(conPizarra(otro ?? hoyDelValle(), alDia, otro || fuera?.ventana ? undefined : R.items));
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
    suelta = m.enTele(valle);
  }).catch(() => { llega = false; });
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
  cuadro = 0;
  valle.mide();
  alDia();
  if (!suyo) lugares.regresa();
  return valle;
}
new MutationObserver(alDia).observe(raiz, { attributeFilter: [...CAMBIAN, 'data-efectos', 'data-escena-fuera', 'data-reposo', 'data-tv', 'data-tv-duerme'] });
new MutationObserver(descansa).observe($('tv-marco'), { attributeFilter: ['hidden'] });
new MutationObserver(() => { if (valle?.ligero) descansa(); }).observe(escena, { attributeFilter: ['data-desliza'] });
for (const e of ['libro:dia', 'libro:turno', 'libro:tresd', 'libro:traje', 'libro:incursion', 'libro:cartas', 'libro:ositos']) window.addEventListener(e, alDia);
window.addEventListener('libro:dia', () => valle?.ponSemanas(listaDeFaroles())); // el lunes empieza otro farol
window.addEventListener('libro:companero', ({ detail }) => valle?.ponCompanero(detail));
document.addEventListener('libro:bloque', () => valle?.destello()); // (551) red.js: llegó un bloque
$('m-fauna').addEventListener('visita', alDia);
new ResizeObserver(() => { cuadro = 0; valle?.mide(); }).observe(host);
document.addEventListener('pointermove', (e) => {
  if (valle && !fuera?.ventana && e.pointerType === 'mouse') valle.raton((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
}, { passive: true });
// ── (521) Al guardar una compra se va a la orilla ──
/** El paseo que pidió la hoja y aún no sale: `antes`, cuándo; `d0`, la orilla de antes de la compra; `llego`, `aviso` y `acabo`, a quién decírselo. @type {any} */
let pedido = null, alVolver = null;
paseo.pide = (antes = Promise.resolve()) => {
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
    await p.antes;
    farol?.suelta();
    fue = valle === v && !fuera && await irALaOrilla(null, { compra: { paso, anda, llego: p.llego, aviso: p.aviso, volvio(visto) { alVolver = () => { p.acabo(visto); setTimeout(p.aviso, 1300); }; setTimeout(() => alVolver?.(), 2600); } } }).catch(() => false);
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
  if (esc.campos.join() !== puesto) { sinPaseo(); apagar(); encender(); return; }
  rotulos(esc);
  miraLlegadas(); // si se llegó con esta compra, esta noche se acampa
  cuadro = 0;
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
