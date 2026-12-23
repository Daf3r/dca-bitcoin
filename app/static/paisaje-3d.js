// (438) El valle en tres dimensiones, dentro de la app. Se pide solo si se elige, cuando la portada ya está lista, y se pinta encima del
// dibujo de siempre: si aquí no se puede (sin tarjeta gráfica, con ahorro de datos, sin efectos, en la tele), se queda el dibujo.
import { $, R, S, reducido, rutaCercana, vozLibro } from './estado.js';
import { conAmbiente } from './movimiento.js';
import { trajeActual } from './equipo.js';
import { enDock } from './pestanas.js';
import { cumpleDeHoy, pintarMontana } from './pintar.js';
import { altitud, escalaMontana, nombreHito } from './lib.js';
import { momentoDelDia, tiempoDelValle } from './fechas-3d.js';
import { tresD } from './tresd.js';

const raiz = document.documentElement, host = $('montana'), escena = host.parentElement, CAMPOS = 3;
const permitido = () => tresD() && conAmbiente() && !navigator.connection?.saveData && !raiz.hasAttribute('data-tv') && !raiz.hasAttribute('data-sin');
const HORA = { noche: 'noche', amanecer: 'amanecer', dia: 'dia', atardecer: 'tarde' };
/** Lo que toca según el calendario (`cielo.js` lo deja en `<html>`). Los regalos de la cumbre llegan con los cohetes del 24 y se quedan el 25. */
const delDia = () => {
  const { festivo, turno, mueve, mueve2, animo, fiestaHito } = raiz.dataset, C = window.libroCielo, cohetes = raiz.hasAttribute('data-cohetes'), md = C.dia().slice(5), n = Number(md.slice(3)) + (md < '02' ? 7 : -24);
  // Del 25 de diciembre (1) al 6 de enero (13): el trencito da vueltas al árbol y los Reyes se acercan al portal.
  const fiestas = md >= '12-25' || md <= '01-06';
  // Quién visita el claro lo decide `arte-fauna.js`; quién marca la hora en la plaza y si viaja el teleférico, `cielo.js`.
  const fauna = $('m-fauna').dataset.visita ?? '', animal = C.animalDelPueblo(C.dia(), C.hora());
  return { fauna, animal, teleferico: mueve === 'teleferico' || mueve2 === 'teleferico', navidad: raiz.hasAttribute('data-navidad'), regalos: festivo === 'navidad' || (festivo === 'nochebuena' && cohetes), cohetes, tren: fiestas,
    // El momento de la plaza: la fiesta de una meta, lo que toca en el calendario o, si es un día cualquiera, el ánimo del precio.
    traje: trajeActual(rutaCercana()), flor: raiz.dataset.flor ?? '', turno: momentoDelDia(turno, C.dia(), C.hora(), cumpleDeHoy()), animo: animo ?? '', meta: fiestaHito ?? '', tiempo: tiempoDelValle(raiz.dataset, C.marNiebla(C.hora(), C.dia())), luna: C.faseLunar(),
    reyes: fiestas ? (n - 1) / 12 : null };
};
/** Mientras se recorre el valle (recorrido.js), la ventana que tiene el lienzo. @type {{ marco: HTMLElement, pie: () => number, alApagar: () => void } | null} */
let fuera = null;
let valle, capa, dice, lienzo, puesto, cuadro = 0, tDice = 0, fallos = 0;
/** «Tu cuenta» dice si ya se ve, si espera o si aquí no se puede. */
const avisa = (si) => window.dispatchEvent(new CustomEvent('libro:tresd-listo', { detail: si }));
/** Los campamentos que se ven, de abajo arriba: el valor y su refugio en el 3D. */
let campos = [];

function sitio() {
  const esc = escalaMontana(R.sats, CAMPOS);
  const m = rutaCercana().paradas[0]?.m;
  return { esc, alt: altitud(R.sats, esc), parada: m ? altitud(m, esc) : undefined };
}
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
  capa.append(dice);
}
const marcas = (esc) => esc.campos.flatMap((m) => [m / 4, m / 2]).filter((m) => m > esc.base);
const lleva = (n, [x, y], ax) => { n.style.transform = `translate(${ax}, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; };

/** En cada cuadro, los rótulos; los botones, que no se ven moverse, de vez en cuando. */
function coloca() {
  if (!valle) return;
  if (dice.dataset.ver) { const p = valle.cabezaDe(dice.dataset.ver); if (p) lleva(dice, p, '-50%'); }
  if (fuera) return;
  capa.hidden = !valle.enPortada;
  const toca = cuadro++ % 45 === 0;
  if (toca) ladoTu();
  for (const b of capa.children) {
    if (b === dice || b.dataset.k === 'etapa') continue;
    if (b.dataset.k === 'tu') lleva(b, ...sitioTu(b.lado ?? 0));
    else lleva(b, valle.proyecta(b.dataset.k), '-100%');
  }
  if (toca) botones();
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
  const b = capa.querySelector('.v3-tu'), w = b.offsetWidth, h = b.offsetHeight / 2, W = host.clientWidth, tapan = [valle.caja('osos')], carpa = valle.cajaParada();
  if (carpa) tapan.push(carpa);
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
  // El tablón y la visita del claro se ven modelados: sus botones son solo la zona de toque.
  const tablon = $('m-retrato'), t = valle.caja('tablon');
  tablon.hidden = t[2] < 40 || t[0] > W - 40;
  caja(tablon, t);
  caja($('m-fauna'), valle.caja('visita'));
  letrero(W, H);
  ladoEtapa();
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
  tapan.push(valle.caja('estacion'), valle.caja('osos'));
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
/** Con la barra flotando sobre el prado, lo que ella tapa no cuenta para encuadrar. */
const pie = () => (raiz.hasAttribute('data-tresd') && enDock() && ALTA.matches ? $('pestanas').offsetHeight + 22 : 0);
function margen() {
  const suelo = host.getBoundingClientRect(), saldo = escena.querySelector(':scope > .saldo').getBoundingClientRect();
  return [saldo.bottom - suelo.top + 34, 26];
}

async function encender() {
  if (lienzo || fallos > 1 || !permitido() || !S.cargado) return;
  const mio = Object.assign(document.createElement('canvas'), { className: 'valle-3d' });
  lienzo = mio;
  capa = Object.assign(document.createElement('div'), { className: 'v3-rotulos', hidden: true });
  dice = Object.assign(document.createElement('span'), { className: 'v3-dice' });
  for (const n of [lienzo, capa]) n.setAttribute('aria-hidden', 'true');
  host.after(lienzo, capa);
  const url = new URL('./valle-3d.js', import.meta.url);
  url.search = new URL(import.meta.url).search;
  try {
    const { montar } = await import(url.href), { esc, alt, parada } = sitio();
    rotulos(esc);
    puesto = esc.campos.join();
    const v = await montar(lienzo, {
      caja: () => { const n = fuera?.marco ?? host; return [n.clientWidth, n.clientHeight]; }, pie: () => (fuera ? fuera.pie() : pie()), margen, hora: HORA[raiz.dataset.cielo], altitud: alt, parada, campos: esc.campos.length,
      marcas: marcas(esc).map((m) => altitud(m, esc)), dia: delDia(), laminas: ['/observatorio-polar-mini.webp', '/latveria-mini.webp'], alPintar: coloca, alPerder: apagar,
    });
    if (lienzo !== mio) { v.destruye(); return; }
    valle = v;
    lienzo.addEventListener('click', saluda);
    raiz.toggleAttribute('data-tresd', true);
    coloca();
    alDia();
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
  de?.alApagar();
  valle?.destruye();
  lienzo?.remove();
  capa?.remove();
  valle = lienzo = capa = null;
  raiz.toggleAttribute('data-tresd', false);
  $('m-parada').removeAttribute('style');
  if (estaba) pintarMontana(false);
  avisa(true);
}
function saluda(e) {
  const c = lienzo.getBoundingClientRect(), nombre = valle?.toca(e.clientX - c.left, e.clientY - c.top);
  if (!nombre) return;
  dice.textContent = nombre === 'Tú' && vozLibro() ? 'Vamos aquí' : nombre;
  dice.dataset.ver = nombre;
  clearTimeout(tDice);
  tDice = setTimeout(() => delete dice.dataset.ver, 2400);
}
function alDia() {
  if (!valle) { encender(); return; }
  if (!permitido()) { apagar(); return; }
  valle.cambiaHora(HORA[raiz.dataset.cielo]);
  valle.ponDia(delDia());
  valle.pausa((!fuera && raiz.hasAttribute('data-escena-fuera')) || raiz.hasAttribute('data-reposo'));
}
/** Muda el lienzo a la ventana del recorrido, o de vuelta a la portada con `null`. Devuelve el valle, si está. @param {typeof fuera} suyo */
export function mudar(suyo) {
  if (!valle) return null;
  fuera = suyo;
  delete dice.dataset.ver;
  if (suyo) suyo.marco.prepend(lienzo, dice);
  else { host.after(lienzo); capa.append(dice); }
  cuadro = 0;
  valle.mide();
  alDia();
  return valle;
}
new MutationObserver(alDia).observe(raiz, { attributeFilter: ['data-cielo', 'data-efectos', 'data-escena-fuera', 'data-reposo', 'data-tv', 'data-navidad', 'data-festivo', 'data-flor', 'data-cohetes', 'data-turno', 'data-mueve', 'data-mueve2', 'data-hora-valle', 'data-tiempo', 'data-viento', 'data-arcos', 'data-suelo', 'data-animo', 'data-fiesta-hito', 'data-mar-niebla'] });
for (const e of ['libro:dia', 'libro:turno', 'libro:tresd', 'libro:traje']) window.addEventListener(e, alDia);
$('m-fauna').addEventListener('visita', alDia);
new ResizeObserver(() => { cuadro = 0; valle?.mide(); }).observe(host);
document.addEventListener('pointermove', (e) => {
  if (valle && e.pointerType === 'mouse') valle.raton((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
}, { passive: true });
// `pintar.js` acaba de dibujar la montaña: el saldo pudo cambiar.
document.addEventListener('libro:montana', ({ detail: desde }) => {
  if (!valle) { encender(); return; }
  const { esc, alt, parada } = sitio();
  if (esc.campos.join() !== puesto) { apagar(); encender(); return; }
  rotulos(esc);
  cuadro = 0;
  if (desde !== R.sats && !reducido()) valle.sube(altitud(desde, esc));
  valle.sube(alt, desde === R.sats ? 0 : 2600);
  valle.ponParada(parada);
});
encender();
