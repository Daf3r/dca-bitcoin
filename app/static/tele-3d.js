// (495) El modo TV con el valle en 3D. Dos cosas: qué no pueden tapar sus tarjetas (tv.js las coloca) y el paseo de la cámara, que cada poco va a
// ver un lugar y vuelve. Lejos de la portada se quedan el saldo, la hora y el precio, y un cartel cuenta qué se mira. Lo pide paisaje-3d.js.
import { $, R, vozLibro } from './estado.js';
import { cartelDeLaguna, cartelDeMilpa, GEMINIDAS } from './dia-3d.js';
import { cartelConCine } from './cine-del-valle.js';
import { cartelDePlaya } from './playa-3d.js';
import { planoSiguiente } from './director-camara.js';
import { altitud, entero, escalaMontana, nombreHito } from './lib.js';
import { datosOrilla } from './orilla-datos.js';
import { hoyDelValle } from './paisaje-3d.js';
import { estorbos } from './rotulos-3d.js';
import { tele } from './tresd.js';

const raiz = document.documentElement, cielo = window.libroCielo;
/** Los segundos en la portada antes de salir a mirar, y al volver: es la pantalla del libro, y ahí están los datos. */
const EN_CASA = 120;
/** @type {Record<string, () => [string, string]>} */
const CARTELES = {
  tu: () => [vozLibro() ? 'Aquí vamos' : 'Aquí vas', `${entero(R.sats)} sats en el camino.`],
  cumbre: () => [`La cumbre: ${nombreHito(escalaMontana(R.sats, 3).campos.at(-1))}`, 'El guía, el de la camisita y el chiquitín guardan el lugar desde el primer día.'],
  milpa: cartelDeMilpa,
  orilla: cartelDeOrilla,
  playa: () => cartelDePlaya(valle.momento),
  tren: () => ['El viaducto', 'El tren cruza sobre el lago y silba antes de entrar al túnel.'],
};
/** (519) La orilla del lago: la próxima parada, que ya se lee en su letrero, y lo que falta. */
function cartelDeOrilla() {
  const p = datosOrilla()?.lugares.find((l) => !l.hecho);
  return p ? [`Próxima parada: ${p.nombre}`, `${p.abajo} para ${p.cifra}.`] : ['La orilla del lago', ''];
}
/** @type {any} */
let valle = null;
/** Segundos de verdad, no los del valle: si un aparato va lento, el cartel no espera a los cuadros. */
const ahora = () => performance.now() / 1000;
/** @type {number[] | null} */
let donde = null;
let reloj = 0, lugar = 'portada', antes = ['portada'], desde = 0, toca = EN_CASA, porContar = false, dicho = '';
const cartel = Object.assign(document.createElement('div'), { className: 'rv-cartel', id: 'tv-cartel' });
cartel.setAttribute('aria-hidden', 'true');

/** Si la tele enseña otra cosa a toda la pantalla (el álbum, el reposo) o el valle no se ve, no se pinta ni se pasea. */
export const tapada = () => raiz.hasAttribute('data-tv') && (raiz.dataset.tvDuerme === '1' || !$('tv-marco').hidden);

function cuenta() {
  const [titulo, linea] = lugar === 'plaza' ? cartelConCine(valle) : lugar === 'laguna' ? cartelDeLaguna(valle.suena.pesca, valle.momento).map((l) => l.replace(/ y, si tocas el agua.*/, '.')) : lugar === 'cumbre' && valle.suena.estrellas ? GEMINIDAS : CARTELES[lugar]?.() ?? ['', ''];
  dicho = valle.momento;
  const caja = document.createElement('div'), h = document.createElement('h2'), p = document.createElement('p');
  h.textContent = titulo;
  p.textContent = linea;
  caja.append(h, p);
  cartel.replaceChildren(...(titulo ? [caja] : []));
}
function ve(k, calma, segundos) {
  lugar = k;
  antes = [...antes.slice(-20), k];
  desde = ahora();
  toca = segundos;
  porContar = k !== 'portada';
  // El cartel ocupa el lugar de «Último movimiento», que en el paseo no se ve: así no le tapa la cara a nadie de la plaza.
  const base = $('montana').parentElement.getBoundingClientRect(), u = $('tv-ultimo').getBoundingClientRect();
  if (porContar && u.height) { cartel.style.top = `${Math.round(u.top - base.top)}px`; cartel.style.left = `${Math.round(u.left - base.left)}px`; }
  donde = null;
  // La placa del saldo mide lo que miden sus dos renglones, que cambian con la cifra.
  const saldo = $('t-saldo').closest('.saldo'), x0 = saldo.getBoundingClientRect().left;
  $('montana').parentElement.style.setProperty('--tv-placa', `${Math.ceil(Math.max(...[...saldo.querySelectorAll('#t-saldo, #s-saldo-v > *, #s-valor > *')].map((e) => e.getBoundingClientRect().right)) - x0)}px`);
  cartel.replaceChildren();
  raiz.toggleAttribute('data-tv-pasea', true); // al volver, se quita cuando la cámara se para
  valle.ve(k, calma);
}
/** Cada segundo: si hay fiesta se vuelve a la portada, que es donde «Tú» sube; si no, el director dice si toca ir a otro lugar. */
function paso() {
  if (!valle || volando || tapada() || document.hidden) return;
  const { tren, falta, cohetes } = valle.suena, lleva = ahora() - desde, { temporada, tiempo } = hoyDelValle();
  if (!$('tv-fiesta').hidden) { if (lugar !== 'portada') ve('portada', 1.2, EN_CASA); else desde = ahora(); return; }
  if (porContar ? lleva > 4 : lugar === 'plaza' && dicho !== valle.momento) { porContar = false; cuenta(); }
  if (lugar === 'portada' && raiz.hasAttribute('data-tv-pasea')) {
    // La cámara llegó cuando la cumbre ya no se mueve en la pantalla: las tarjetas vuelven a su sitio.
    const aqui = valle.enPortada ? valle.proyecta('bcima') : null;
    if (aqui && donde && Math.hypot(aqui[0] - donde[0], aqui[1] - donde[1]) < 1.5) { raiz.removeAttribute('data-tv-pasea'); tele.colocar?.(); }
    donde = aqui;
  }
  if (lugar === 'portada' && lleva < EN_CASA / 2) return; // ni el tren la saca antes: es la pantalla del libro
  const p = planoSiguiente({ h: cielo.hora(), momento: valle.momento, tren, falta, cohetes: cohetes > 0.05 ? cohetes : 0, milpa: temporada.milpa, faena: temporada.faena, azacuanes: temporada.azacuanes, lluvia: tiempo.lluvia, arco: tiempo.arco, orilla: valle.hayOrilla, estrellas: valle.suena.estrellas }, { antes, lleva, toca });
  if (p) ve(p.lugar, p.calma, p.lugar === 'portada' ? EN_CASA : p.segundos);
}

// ── (681) El vuelo de la compra ──
/** En segundos: lo que tarda en irse el saldo, el vuelo de ida o el de vuelta, y lo que se queda con él. */
const SALE = 1.2, VUELA = 5, QUEDA = 5;
/** @type {object | null} */
let volando = null;
/** Espera a que pase algo, no a que pasen los segundos: un aparato lento tarda más en volar. @param {() => boolean} listo */
const hasta = (listo, tanda) => new Promise((ya) => { const mira = () => (volando !== tanda ? ya(false) : listo() ? ya(true) : setTimeout(mira, 60)); mira(); });
/** La cámara va con «Tú», que anda lo que subió con esta compra y saluda; al otro lado sale la cifra; y vuelve. Devuelve si pudo. */
function compra({ antes, alSalir, alLlegar, alVolver, alTerminar }) {
  const esc = escalaMontana(R.sats, 3), de = altitud(antes, esc), a = altitud(R.sats, esc);
  if (!valle || volando || tapada() || document.hidden || raiz.dataset.efectos !== 'todos') return false;
  volando = {};
  const tanda = volando, v = valle, dura = (s) => { const t = ahora() + s; return hasta(() => ahora() >= t, tanda); }, anda = Math.min(3.6, Math.max(1.6, v.tele.metros(de, a) / 3));
  v.sube(de);
  (async () => {
    alSalir();
    if (lugar !== 'portada') { ve('portada', 1.2, EN_CASA); if (!(await hasta(() => v.enPortada && v.tele.va === 1, tanda))) return; }
    if (!(await dura(SALE))) return;
    raiz.removeAttribute('data-tv-pasea');
    const donde = v.tele.aTu(VUELA, a);
    // Sale a tiempo para llegar un poco antes que la cámara: se le ve subir de espaldas y, cuando ella llega, ya se volteó.
    if (!(await hasta(() => v.tele.va * VUELA >= VUELA - anda - 0.9, tanda))) return;
    v.sube(a, anda * 1000, 0.7 / anda);
    // La patita ya está en alto cuando sale la cifra, y ahí sigue hasta que la cámara se va.
    if (!(await hasta(() => v.tele.va > 0.76, tanda))) return;
    v.tele.saluda();
    if (!(await hasta(() => v.tele.va > 0.89, tanda))) return;
    alLlegar(donde);
    if (!(await hasta(() => v.tele.va === 1, tanda))) return;
    if (!(await dura(QUEDA))) return;
    alVolver();
    if (!(await dura(0.7))) return;
    v.ve('portada', 1, VUELA);
    if (!(await hasta(() => v.vista === 'portada' && v.tele.va > 0.16, tanda))) return;
    v.tele.saluda(false);
    if (!(await hasta(() => v.vista === 'portada' && v.tele.va > 0.86, tanda))) return;
    lugar = 'portada';
    desde = ahora();
    volando = null;
    raiz.removeAttribute('data-tv-vuela');
    alTerminar();
  })();
  raiz.setAttribute('data-tv-vuela', '');
  return true;
}

/** El valle ya está en la tele: se le presta la cámara. Devuelve cómo soltarla. @param {any} suyo */
export function enTele(suyo) {
  valle = suyo;
  antes = ['portada'];
  lugar = 'portada';
  desde = ahora();
  toca = EN_CASA;
  tele.estorbos = (base) => valle && estorbos(valle, base);
  tele.ir = (k, calma = 1.2) => ve(k, calma, 60);
  suyo.tele.pon(true);
  tele.letrero = suyo.tele.letrero;
  tele.compra = compra;
  tele.alCambiar?.();
  $('montana').parentElement.append(cartel);
  reloj = window.setInterval(paso, 1000);
  tele.colocar?.();
  return () => {
    clearInterval(reloj);
    raiz.removeAttribute('data-tv-pasea');
    cartel.remove();
    suyo.tele.saluda(false);
    tele.estorbos = tele.ir = tele.letrero = tele.compra = null;
    raiz.removeAttribute('data-tv-vuela');
    if (lugar !== 'portada' || volando) suyo.ve('portada', 1.2);
    volando = null;
    suyo.tele.pon(false);
    tele.alCambiar?.();
    valle = null;
  };
}
