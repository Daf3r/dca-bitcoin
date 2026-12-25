// (438) El valle en tres dimensiones, dentro de la app. Se pide cuando la portada ya está lista, y se pinta encima del
// dibujo de siempre: si aquí no se puede (sin tarjeta gráfica, con ahorro de datos, sin efectos, en la tele), se queda el dibujo.
import { $, R, S, reducido, rutaCercana, vozLibro } from './estado.js';
import { conAmbiente } from './movimiento.js';
import { trajeActual } from './equipo.js';
import { enDock, irAPestana } from './pestanas.js';
import { cumpleDeHoy, pintarMontana } from './pintar.js';
import { dfHoy } from './calculos-portada.js';
import { verCartas } from './capsulas.js';
import { cofre } from './fechas-3d.js';
import { deLaFamilia, quienSopla } from './ositos-familia.js';
import { altitud, cumpleHoy, escalaMontana, fechaCorta, nombreHito, rangoEtapa } from './lib.js';
import { CAMBIAN, conPizarra, desdeLasDoce, diaDelValle, hiloDelDetalle, HORA } from './dia-3d.js';
import { calidad, companero, paseo, sigueLaTarjeta, tresD } from './tresd.js';
import { peliculaDeHoy } from './cine-del-valle.js';
import { escuchaFaroles, listaDeFaroles } from './faroles-3d.js';
import { encontrados, encuentra, SITIOS } from './gato.js';
import * as lugares from './lugares-pestana.js';

const raiz = document.documentElement, host = $('montana'), escena = host.parentElement, CAMPOS = 3;
const permitido = () => tresD() && conAmbiente() && !navigator.connection?.saveData && !raiz.hasAttribute('data-sin');
/** (512) Los días en que se llegó a una meta: la última parada y las etapas del camino. Esa noche se acampa ahí. */
const llegadas = () => [rutaCercana().ultima?.fecha, ...(R.camino ?? []).map((q) => q.fecha)].filter(Boolean);
/** Lo que toca hoy en el valle, con el traje de quien sube, los ositos de la familia, los cumpleaños, si hoy se llegó a una meta y el cofre de las cartas (la ventanita no lo lleva:
 * flota encima de lo demás y la ve cualquiera). */
export const hoyDelValle = () => ({ ...diaDelValle({ fauna: $('m-fauna').dataset.visita, traje: trajeActual(rutaCercana()), cumple: cumpleDeHoy(), llegadas: llegadas(), familia: S.ositos, sopla: quienSopla(S.ositos, cumpleHoy(S.cumples, window.libroCielo.dia())) },
  fuera?.ventana ? undefined : cofre(S.capsulas, window.libroCielo.dia(), window.libroCielo.hora(), (ms) => dfHoy.format(ms), cumpleDeHoy())), peli: peliculaDeHoy(raiz.dataset.turno) });
/** Mientras se recorre el valle (recorrido.js), está en su ventanita (ventanita.js), cuenta la película (pelicula-3d.js) o posa (antes-y-hoy.js), quien tiene
 * el lienzo. `margen`: lo que dejan libre sus textos, arriba y abajo; `dia`: lo que se ve, si no es hoy; `quieto`: no se pinta solo, se retrata.
 * @type {{ marco: HTMLElement, pie: () => number, alApagar: () => void, ventana?: Window, margen?: () => [number, number], dia?: () => object, quieto?: boolean } | null} */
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
  const m = rutaCercana().paradas[0]?.m;
  return { esc, alt: altitud(R.sats, esc), parada: m ? altitud(m, esc) : undefined };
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
  if (fuera) return;
  capa.hidden = !valle.enPortada && !raiz.dataset.franja;
  if (raiz.dataset.franja) return; // (563) en la franja de una pestaña no hay cifras ni botones que seguir
  const toca = cuadro++ % 45 === 0;
  if (toca) ladoTu();
  for (const b of capa.children) {
    if (b === dice || b === globo || b.dataset.k === 'etapa') continue;
    if (b.dataset.k === 'tu') lleva(b, ...sitioTu(b.lado ?? 0));
    else lleva(b, valle.proyecta(b.dataset.k), '-100%');
  }
  if (toca) botones();
  if (toca || performance.now() - tVisita > 160) sigueLaVisita();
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
  const b = capa.querySelector('.v3-tu'), w = b.offsetWidth, h = b.offsetHeight / 2, W = host.clientWidth, tapan = valle.cajasOsos(), campo = valle.cajaCampo(), carpa = valle.cajaParada();
  if (carpa) tapan.push(carpa);
  if (campo && !valle.acampada.dentro) tapan.push(campo);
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
  tapan.push(...valle.cajasOsos(), ...[valle.cajaCampo()].filter(Boolean));
  const parada = $('m-parada');
  if (!parada.hidden) { const r = parada.getBoundingClientRect(); tapan.push([r.left - aqui.left - 4, r.top - aqui.top, r.right - aqui.left + 4, r.bottom - aqui.top]); }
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
  caja(plaza, [Math.max(0, x0), y0, Math.min(W, x1), Math.min(H, y1)]);
  letrero(W, H);
  ladoEtapa();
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
  let q = sitio(ella);
  if (q[0] + q[2] / 2 < 0 || q[0] + q[2] / 2 > W || q[1] < 0 || q[1] + q[3] / 2 > H || tapa(q)) q = sitio(valle.caja('claro'));
  const [x, y, w, h] = q;
  // De tamaño cambia solo si se nota; de sitio, con `transform`, que no obliga a recolocar la página.
  if (Math.abs(b.offsetWidth - w) > 7 || Math.abs(b.offsetHeight - h) > 7) Object.assign(b.style, { width: `${w.toFixed(0)}px`, height: `${h.toFixed(0)}px` });
  b.style.left = b.style.top = '0';
  b.style.transform = `translate(${Math.min(Math.max(x, 0), W - w).toFixed(0)}px, ${Math.min(Math.max(y, 0), H - h).toFixed(0)}px)`;
}
/** El botón de la próxima parada: abarca la carpa y su cifra, que va al lado donde no pise nada. */
function letrero(W, H) {
  const b = $('m-parada'), parada = rutaCercana().paradas[0], carpa = valle.cajaParada();
  if (!parada || !carpa || !b.lastElementChild) { b.hidden = true; return; }
  b.hidden = false;
  const cifra = b.querySelector('b');
  cifra.hidden = false;
  const aqui = host.getBoundingClientRect(), w = cifra.offsetWidth, h = cifra.offsetHeight, [x0, y0, x1, y1] = carpa, cx = (x0 + x1) / 2, cy = y0 + (y1 - y0) * 0.6;
  const tapan = [...escena.querySelectorAll('.cima > *, .saldo, .v3-rotulos > b')].map((n) => n.getBoundingClientRect()).filter((r) => r.width).map((r) => [r.left - aqui.left - 6, r.top - aqui.top - 4, r.right - aqui.left + 6, r.bottom - aqui.top + 4]);
  const [ox, oy] = valle.proyecta('punto'), k = Math.abs(valle.proyecta('tu')[0] - ox), estorbos = [];
  tapan.push([ox - k * 0.8, oy - k * 1.9, ox + k * 0.8, oy]);
  for (const c of campos) { const [x, y] = valle.proyecta(c.k); tapan.push([x + 8, y - k * 0.7, x + k * 1.8, y + k * 0.9]); }
  tapan.push(valle.caja('estacion'), ...valle.cajasOsos(), ...[valle.cajaCampo()].filter(Boolean));
  for (let a = 0; a <= 1; a += 0.012) { const [x, y] = valle.enAltitud(a); estorbos.push([x - 6, y - 6, x + 6, y + 6]); }
  const pisa = (l, [x, y]) => l.filter(([a, c, e, g]) => x < e && x + w > a && y < g && y + h > c).length;
  let mejor = null;
  for (const [i, s] of [[x1 + 5, cy - h / 2], [x0 - w - 5, cy - h / 2], [cx - w / 2, y1 + 3], [cx - w / 2, y0 - h - 3], [x1 + 3, y0 - 4], [x0 - w - 3, y0 - 4]].entries()) {
    const fuera = s[0] < 8 || s[0] + w > W - 8 || s[1] < 8 || s[1] + h > H - 8, c = i + pisa(tapan, s) * 40 + pisa(estorbos, s) * 5 + (fuera ? 400 : 0);
    if (!mejor || c < mejor[0]) mejor = [c, ...s];
  }
  // Si en ningún lado cabe sin pisar algo, no se escribe: la cifra ya está bajo el saldo («Faltan … para …»).
  if (mejor[0] >= 40) { cifra.hidden = true; caja(b, carpa); return; }
  const [, x, y] = mejor, a = Math.min(x, x0), c = Math.min(y, y0), an = Math.max(48, Math.max(x + w, x1) - a), al = Math.max(48, Math.max(y + h, y1) - c);
  Object.assign(b.style, { left: `${a.toFixed(0)}px`, top: `${c.toFixed(0)}px`, width: `${an.toFixed(0)}px`, height: `${al.toFixed(0)}px` });
  cifra.style.transform = `translate(${(x - a).toFixed(1)}px, ${(y - c).toFixed(1)}px)`;
}
const ALTA = matchMedia('(min-height: 560px)'); // lo mismo que pide el CSS para que la escena llegue abajo
/** Con la barra flotando sobre el prado, lo que ella tapa no cuenta para encuadrar. También mientras se espera (499): la escena ya mide lo mismo
 * y nadie volvería a medir al llegar el valle. */
export const pie = () => ((raiz.hasAttribute('data-tresd') || raiz.hasAttribute('data-espera3d')) && enDock() && ALTA.matches ? $('pestanas').offsetHeight + 22 : 0);
function margen() {
  const suelo = host.getBoundingClientRect(), saldo = escena.querySelector(':scope > .saldo').getBoundingClientRect();
  return [saldo.bottom - suelo.top + 34, 26];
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
    const { montar } = await import(url.href), { esc, alt, parada } = sitio();
    rotulos(esc);
    puesto = esc.campos.join();
    const v = await montar(lienzo, {
      hilo: hiloDelDetalle, nivel: calidad.nivel, alAjustar: calidad.alAjustar,
      caja: () => { const n = fuera?.marco ?? host; return [n.clientWidth, n.clientHeight]; }, pie: () => (fuera ? fuera.pie() : pie()), margen: () => (fuera?.margen ? fuera.margen() : fuera?.ventana ? undefined : margen()), hora: hora(), altitud: alt, parada, campos: esc.campos.length,
      franja: lugares.altoFranja, marcas: marcas(esc).map((m) => altitud(m, esc)), letreros: letreros(esc), semanas: listaDeFaroles(), companero: companero(), dia: hoyDelValle(), doce: desdeLasDoce, alPintar: coloca, alPerder: apagar,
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
  raiz.toggleAttribute('data-paseo', false);
  raiz.toggleAttribute('data-tresd', false);
  raiz.toggleAttribute('data-farolero-fuera', false);
  $('m-parada').removeAttribute('style');
  if (estaba) pintarMontana(false);
  avisa(true);
}
function saluda(e) {
  const c = lienzo.getBoundingClientRect(), nombre = valle?.toca(e.clientX - c.left, e.clientY - c.top);
  if (!nombre) { farol?.toca(e); return; }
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
  valle?.pausa(fuera?.quieto || tapada() || (!fuera && (raiz.hasAttribute('data-escena-fuera') || (valle.ligero && (escena.hasAttribute('data-desliza') || lugares.conElDedo())))) || (!fuera?.ventana && raiz.hasAttribute('data-reposo')));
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
    if (lejos) { $('m-parada').removeAttribute('style'); pintarMontana(false); }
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
$('m-fauna').addEventListener('visita', alDia);
new ResizeObserver(() => { cuadro = 0; valle?.mide(); }).observe(host);
document.addEventListener('pointermove', (e) => {
  if (valle && !fuera?.ventana && e.pointerType === 'mouse') valle.raton((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
}, { passive: true });
// ── (510) La cámara te acompaña ──
/** El paseo que pidió la hoja y aún no sale: `sale`, cuándo; `llego` y `acabo`, a quién avisar. @type {any} */
let pedido = null;
paseo.pide = (antes = Promise.resolve()) => {
  if (!valle || valle.vista !== 'portada' || valle.libre || fuera || reducido() || raiz.hasAttribute('data-tv') || document.hidden) return null;
  /** @type {any} */
  const p = { antes };
  pedido = p;
  // Se toma al pintar, en este mismo turno. Si no se dibujó la montaña, no hay paseo.
  setTimeout(() => { if (pedido === p) sinPaseo(); });
  return { llega: new Promise((f) => { p.llego = f; }), acaba: new Promise((f) => { p.acabo = f; }) };
};
async function pasea(alt) {
  const { antes, llego, acabo } = pedido;
  pedido = null;
  raiz.toggleAttribute('data-paseo', true);
  await antes;
  const va = valle && !fuera ? valle.viaja(alt) : null;
  if (!va) valle?.sube(alt, 0);
  farol?.suelta();
  cuadro = 0;
  // Cualquier toque o tecla lo salta, y ese toque sigue a lo suyo.
  const salta = () => va?.salta(), oye = { capture: true, passive: true };
  if (va) for (const ev of ['pointerdown', 'keydown', 'wheel']) addEventListener(ev, salta, oye);
  await va?.llega;
  llego();
  await va?.acaba;
  for (const ev of ['pointerdown', 'keydown', 'wheel']) removeEventListener(ev, salta, true);
  raiz.toggleAttribute('data-paseo', false);
  window.dispatchEvent(new Event('libro:paseo'));
  cuadro = 0;
  valle?.pide();
  acabo();
}
/** Si el paisaje cambió y ya no hay paseo, quien lo pidió no se queda esperando. */
function sinPaseo() { pedido?.llego(); pedido?.acabo(); pedido = null; }

// `pintar.js` acaba de dibujar la montaña: el saldo pudo cambiar.
document.addEventListener('libro:montana', ({ detail: desde }) => {
  if (!valle) { sinPaseo(); encender(); return; }
  const { esc, alt, parada } = sitio();
  if (esc.campos.join() !== puesto) { sinPaseo(); apagar(); encender(); return; }
  rotulos(esc);
  cuadro = 0;
  if (desde !== R.sats && !reducido()) valle.sube(altitud(desde, esc));
  if (pedido) pasea(alt);
  else valle.sube(alt, desde === R.sats ? 0 : 2600);
  valle.ponSemanas(listaDeFaroles());
  valle.ponParada(parada);
  valle.ponLetreros(letreros(esc));
});
encender();
