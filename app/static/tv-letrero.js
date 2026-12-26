// (680) La tele, despejada: en el cielo, solo el saldo; lo demás lo dice el letrero del prado (valle3d/fuente/letrero-tele.js), que se turna. Donde el letrero no cabe o no hay
// valle en 3D, los mismos datos van en dos renglones bajo el saldo. Aquí se decide qué se lee y dónde; los textos salen de tv-datos.js. Lo pide tv.js al entrar en la tele.
import { $, avisoPrecio, R, S } from './estado.js';
import { entero, hora as horaDe, medianocheSV, muestrasSismo, satsConUnidad, textoReloj, usd0, variacionDelDia } from './lib.js';
import { redParaTele } from './red.js';
import { horaReloj } from './reloj-tv.js';
import { tele } from './tresd.js';
import { enLinea, turnoDe, turnoDeCompra, turnosTele } from './tv-datos.js';

const raiz = document.documentElement, dia = () => window.libroCielo?.dia() ?? new Date().toISOString().slice(0, 10);
/** Lo que se queda puesta la compra que acaba de entrar, y lo que tiene que pasar para volver a volar. */
const FIJA_MS = 40_000, OTRO_VUELO_MS = 10 * 60_000;
/** El precio que se ha visto desde que se abrió la tele (o desde medianoche): de ahí sale entre cuánto y cuánto ha andado. @type {{ t: number, p: number }[]} */
let muestras = [];
let ultimaMuestra = 0, dicho = '', fijo = '', vuelo = 0, enCielo = '';
/** La compra que acaba de entrar manda sobre el turno. @type {{ turno: import('./tv-datos.js').Turno, hasta: number } | null} */
let mandado = null;

const el = (/** @type {string} */ tag, /** @type {string} */ clase, .../** @type {(string | Node)[]} */ que) => { const e = document.createElement(tag); if (clase) e.className = clase; e.append(...que); return e; };

function rango() {
  const ahora = Date.now(), medianoche = medianocheSV(ahora);
  if (S.precio && S.precioTs && S.precioTs !== ultimaMuestra) { muestras.push({ t: ahora, p: S.precio }); ultimaMuestra = S.precioTs; }
  muestras = muestras.filter((m) => m.t >= medianoche).slice(-2000);
  const m = muestrasSismo(muestras, ahora, { desdeMs: medianoche }), min = Math.floor(m.ms / 60_000);
  return m.min == null || m.max == null || min < 5 ? null : { min: m.min, max: m.max, periodo: min < 60 ? `${min} min` : `${Math.floor(min / 60)} h` };
}
const datos = () => ({
  hoy: dia(), sats: R.sats, precio: S.precio, vigente: !avisoPrecio(), desdePrecio: S.precioTs ? horaDe(S.precioTs) : '', inv: R.inv, gan: R.gan, pct: R.pct, variacion: variacionDelDia(S.historico, S.precio)?.pct,
  ultimo: R.items?.at(-1), rango: rango(), nodo: redParaTele(), montana: S.montana,
});

/** Dónde se leen: en el letrero, si está plantado; si no, bajo el saldo. */
const enPrado = () => Boolean(tele.letrero?.en);

/** La cifra, tan grande como quepa en su columna y nunca más ancha: así no llega a la montaña con ningún saldo. */
function mideSaldo() {
  const v = $('s-saldo-v'), caja = v.closest('.saldo'), tope = Number.parseFloat(getComputedStyle(caja).getPropertyValue('--tv-tope'));
  if (!tope || !v.offsetWidth) return;
  const de = Number.parseFloat(getComputedStyle(v).fontSize), ancho = v.scrollWidth, cabe = caja.clientWidth, k = Math.min(tope, Math.floor((de * cabe * 10) / ancho) / 10);
  if (Math.abs(k - de) > 0.4) caja.style.setProperty('--tv-cifra', `${k}px`);
}

/** Pone al día la hora, el precio y lo que toca. `deUna`: sin girar. */
export function pintaLetrero(ahora = Date.now(), deUna = false) {
  if (!S.cargado || !R.items || !raiz.hasAttribute('data-tv')) return;
  const { h, m } = horaReloj(ahora), t = textoReloj(h, m), precio = S.precio ? usd0(S.precio) : '—', prado = enPrado(), donde = prado ? 'prado' : 'cielo';
  const letrero = tele.letrero;
  letrero?.fijo(t.hora, t.sufijo, precio, h * 60 + m);
  if (mandado && ahora > mandado.hasta) mandado = null;
  const turno = mandado?.turno ?? turnoDe(ahora, turnosTele(datos())), linea = enLinea(turno);
  // Mientras la cámara sale, la tabla se queda como estaba: cambiarla con prisa se vería.
  const espera = raiz.hasAttribute('data-tv-vuela') && !mandado;
  if ((`${donde}${linea}` !== dicho && !espera) || deUna) {
    if (letrero && (!prado || linea !== dicho.slice(5) || deUna)) letrero.dice(turno.partes, deUna || raiz.hasAttribute('data-tv-vuela'));
    // En el cielo, uno se va y el otro llega.
    const p = $('tv-turno'), viejo = p.lastElementChild, nuevo = el('span', 'tvt-llega', ...turno.partes.flatMap(([x, n], i) => [i ? ' ' : '', n ? el('b', '', x) : i ? x : x[0].toUpperCase() + x.slice(1)]));
    p.replaceChildren(...(viejo && !deUna ? [Object.assign(viejo, { className: 'tvt-va' })] : []), nuevo);
    viejo?.setAttribute('aria-hidden', 'true');
    setTimeout(() => viejo?.remove(), 900);
    dicho = `${donde}${linea}`;
  }
  // Al decir lo que falta se encienden en la montaña el rótulo de la cumbre y el de «Tú».
  if (!espera) raiz.toggleAttribute('data-tv-rotula', turno.k === 'falta');
  const f = `${t.hora}${t.sufijo}${precio}`;
  if (f !== fijo) { fijo = f; $('tv-fija').replaceChildren(el('b', '', t.hora), ' ', el('small', '', t.sufijo), el('i', ''), el('small', '', 'BTC'), ' ', el('b', '', precio)); }
  if (donde !== enCielo) { enCielo = donde; raiz.dataset.tvDatos = donde; }
  mideSaldo();
}

/** El letrero, en su claro. `null`: se guarda. */
function planta(deUna = false) {
  tele.letrero?.ve(innerWidth / innerHeight > 1.2 && innerWidth >= 1000 ? 'a' : null, deUna);
}

/** (681) Entró una compra: la cámara va con «Tú» y sale la cifra; mientras tanto el letrero ya dice cuál fue. Sin 3D, o si acaba de haber otro vuelo, la tabla gira y ya. */
export function entraCompra(/** @type {number} */ antes, /** @type {number} */ sats) {
  const ahora = Date.now();
  const deja = (/** @type {number} */ hasta) => { if (raiz.hasAttribute('data-tv')) { mandado = { turno: turnoDeCompra(R.items.at(-1)), hasta }; pintaLetrero(); } };
  const va = ahora - vuelo > OTRO_VUELO_MS && tele.compra?.({
    antes,
    alSalir() { vuelo = Date.now(); },
    alLlegar({ lado, cielo, libre }) {
      const caja = $('tv-vuelo'), txt = caja.firstElementChild, v = el('p', 'tvv-v', `+${entero(sats)}`, el('em', '', ` ${satsConUnidad(sats).split(' ').at(-1)}`));
      caja.dataset.lado = lado > 0 ? 'izquierda' : 'derecha';
      caja.toggleAttribute('data-velo', !cielo);
      txt.replaceChildren(el('p', 'tvv-k', 'Entró una compra'), v, el('p', 'tvv-p', `Ya son ${satsConUnidad(R.sats)}`));
      caja.hidden = false;
      v.style.removeProperty('font-size');
      const k = (innerWidth * (innerWidth / innerHeight > 1.2 ? libre - 0.085 : 0.86)) / v.scrollWidth; // desde el 7 % de la orilla hasta donde empieza «Tú»
      if (k < 1) v.style.fontSize = `${Math.floor(Number.parseFloat(getComputedStyle(v).fontSize) * k)}px`;
      void caja.offsetWidth;
      caja.classList.add('vis');
      setTimeout(deja, 2500, Number.POSITIVE_INFINITY); // detrás, el letrero ya dice la compra: al volver se encuentra puesta
    },
    alVolver() { $('tv-vuelo').classList.remove('vis'); },
    alTerminar() { deja(Date.now() + FIJA_MS); },
  });
  if (!va && !raiz.hasAttribute('data-tv-vuela')) deja(ahora + FIJA_MS); // si está volando, la última es la que se lee al volver
}

/** Se entra en la tele, o el valle acaba de llegar o de irse. */
export function abreLetrero() {
  planta(!tele.letrero || document.hidden);
  pintaLetrero(Date.now(), true);
}
export function cierraLetrero() {
  dicho = fijo = enCielo = '';
  mandado = null;
  delete raiz.dataset.tvDatos;
  raiz.removeAttribute('data-tv-rotula');
  $('tv-vuelo').classList.remove('vis');
  $('tv-vuelo').hidden = true;
  $('tv-turno').replaceChildren();
}
tele.alCambiar = abreLetrero;
addEventListener('resize', () => { if (raiz.hasAttribute('data-tv')) { planta(); pintaLetrero(); } });
document.fonts?.ready.then(() => { if (raiz.hasAttribute('data-tv')) mideSaldo(); });
