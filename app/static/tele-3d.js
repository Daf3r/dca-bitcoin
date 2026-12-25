// (495) El modo TV con el valle en 3D. Dos cosas: qué no pueden tapar sus tarjetas (tv.js las coloca) y el paseo de la cámara, que cada poco va a
// ver un lugar y vuelve. Lejos de la portada se quedan el saldo, la hora y el precio, y un cartel cuenta qué se mira. Lo pide paisaje-3d.js.
import { $, R, vozLibro } from './estado.js';
import { cartelDeLaguna, cartelDeMilpa, GEMINIDAS } from './dia-3d.js';
import { cartelConCine } from './cine-del-valle.js';
import { cartelDePlaya } from './playa-3d.js';
import { planoSiguiente } from './director-camara.js';
import { entero, escalaMontana, nombreHito } from './lib.js';
import { datosOrilla } from './orilla-datos.js';
import { hoyDelValle } from './paisaje-3d.js';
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
  if (!valle || tapada() || document.hidden) return;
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

/** Lo que las tarjetas no pueden tapar, en píxeles de la escena: el camino, «Tú», los osos y los refugios, los letreros, la plaza, la estación y lo que luce en cada mapa.
 * `sobre` dice si un rectángulo pisa la montaña; `ancha`, si arriba es tan ancha que bajo el precio no cabe nada (652). Lejos de la portada no hay nada que esquivar. */
function estorbos(base) {
  if (!valle) return null;
  const aqui = $('montana').getBoundingClientRect(), dx = aqui.left - base.left, dy = aqui.top - base.top, duros = [];
  const pon = ([a, b, c, d]) => { duros.push({ x: a + dx, y: b + dy, w: c - a, h: d - b }); return duros.at(-1); };
  for (let a = 0; a <= 1; a += 0.008) { const [x, y] = valle.enAltitud(a); pon([x - 12, y - 12, x + 12, y + 12]); }
  const [ox, oy] = valle.proyecta('punto'), k = Math.abs(valle.proyecta('tu')[0] - ox);
  pon([ox - k * 0.8, oy - k * 1.9, ox + k * 0.8, oy]);
  for (const c of ['b100k', 'b1M', 'bcima']) { const [x, y] = valle.proyecta(c); pon([x - k * 0.9, y - k * 1.3, x + k * 0.9, y + k]); }
  for (const q of [...['osos', 'estacion'].map((c) => valle.caja(c)), ...valle.luce()]) pon(q);
  for (let u = 0; u <= 1; u += 0.06) { const [x, y] = valle.enCable(u); pon(u ? [x - 10, y - 10, x + 10, y + k * 0.9] : [x - k * 1.5, y - k, x + k * 1.5, y + k * 2.2]); }
  for (const b of document.querySelectorAll('.v3-rotulos > b')) { const r = b.getBoundingClientRect(); if (r.width) duros.push({ x: r.x - base.x, y: r.y - base.y, w: r.width, h: r.height }); }
  const plaza = valle.caja('plaza'), lago = pon(valle.caja('laguna')), pueblo = pon([Math.max(0, plaza[0]), plaza[1], plaza[2], aqui.height]);
  // El perfil de la montaña: de la cumbre al pie del camino por un lado, y a la estación por el otro.
  const [cx, cy] = valle.proyecta('bcima'), [px, py] = valle.enAltitud(0), [ex, , ex2, ey] = valle.caja('estacion'), der = Math.max(ex, ex2);
  const sobre = (r) => [0, 0.5, 1].some((f) => [0, 0.5, 1].some((g) => {
    const x = r.x - dx + r.w * f, y = r.y - dy + r.h * g, q = (y - cy) / Math.max(1, (x < cx ? py : ey) - cy);
    return q > 0 && x > cx + (Math.min(px, cx) - cx) * q && x < cx + (der - cx) * q;
  }));
  return { duros, suaves: [], pueblo, lago, sobre, ancha: valle.luce().length > 0 };
}

/** El valle ya está en la tele: se le presta la cámara. Devuelve cómo soltarla. @param {any} suyo */
export function enTele(suyo) {
  valle = suyo;
  antes = ['portada'];
  lugar = 'portada';
  desde = ahora();
  toca = EN_CASA;
  tele.estorbos = estorbos;
  tele.ir = (k, calma = 1.2) => ve(k, calma, 60);
  $('montana').parentElement.append(cartel);
  reloj = window.setInterval(paso, 1000);
  tele.colocar?.();
  return () => {
    clearInterval(reloj);
    raiz.removeAttribute('data-tv-pasea');
    cartel.remove();
    tele.estorbos = tele.ir = null;
    if (lugar !== 'portada') suyo.ve('portada', 1.2);
    valle = null;
  };
}
