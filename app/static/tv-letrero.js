// (680) La tele, despejada: en el cielo, solo el saldo; lo demás lo dice el letrero del prado (valle3d/fuente/letrero-tele.js), que se turna. Donde el letrero no cabe o no hay
// valle en 3D, los mismos datos van en dos renglones bajo el saldo. Aquí se decide qué se lee y dónde; los textos salen de tv-datos.js. Lo pide tv.js al entrar en la tele.
import { $, avisoPrecio, R, S } from './estado.js';
import { etapaCelebrada, hora as horaDe, medianocheSV, muestrasSismo, nombreHito, satsConUnidad, textoReloj, usd0, variacionDelDia } from './lib.js';
import { redParaTele } from './red.js';
import { horaReloj } from './reloj-tv.js';
import { tele } from './tresd.js';
import { enLinea, turnoDe, turnoDeCompra, turnoDeMeta, turnosTele } from './tv-datos.js';

const raiz = document.documentElement, dia = () => window.libroCielo?.dia() ?? new Date().toISOString().slice(0, 10);
/** Lo que se queda puesta la compra que acaba de entrar, y lo que tiene que pasar para volver a volar. */
const FIJA_MS = 40_000, META_MS = 20_000, OTRO_VUELO_MS = 10 * 60_000;
/** El precio que se ha visto desde que se abrió la tele (o desde medianoche): de ahí sale entre cuánto y cuánto ha andado. @type {{ t: number, p: number }[]} */
let muestras = [];
let ultimaMuestra = 0, dicho = '', fijo = '', vuelo = 0, enCielo = '', traida = '';
/** Lo que acaba de pasar manda sobre el turno: la compra que entró y, si con ella se llegó a una meta, primero la meta. @type {{ turno: import('./tv-datos.js').Turno, hasta: number }[]} */
let mandados = [];
const mandado = (ahora = Date.now()) => mandados.find((m) => ahora < m.hasta);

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
const enPrado = () => Boolean(tele.letrero?.puesto);

/** La cifra, tan grande como quepa en su columna y nunca más ancha: así no llega a la montaña con ningún saldo. Se mide solo si cambió ella o la pantalla. */
let medida = '';
function mideSaldo() {
  const v = $('s-saldo-v'), caja = v.closest('.saldo'), clave = `${v.textContent} ${innerWidth}×${innerHeight}`;
  if (clave === medida || !v.offsetWidth) return;
  medida = clave;
  caja.style.removeProperty('--tv-cifra'); // a su tamaño de siempre, que es el mayor
  const k = caja.clientWidth / v.scrollWidth;
  if (k < 1) caja.style.setProperty('--tv-cifra', `${Math.floor(Number.parseFloat(getComputedStyle(v).fontSize) * k * 10) / 10}px`);
}

/** Pone al día la hora, el precio y lo que toca. `deUna`: sin girar. */
export function pintaLetrero(ahora = Date.now(), deUna = false) {
  if (!S.cargado || !R.items || !raiz.hasAttribute('data-tv')) return;
  planta();
  const { h, m } = horaReloj(ahora), t = textoReloj(h, m), precio = S.precio ? usd0(S.precio) : '—', prado = enPrado(), donde = prado ? 'prado' : 'cielo';
  const letrero = tele.letrero;
  letrero?.fijo(t.hora, t.sufijo, precio, h * 60 + m);
  const manda = mandado(ahora), turno = manda?.turno ?? turnoDe(ahora, turnosTele(datos())), linea = enLinea(turno);
  // Mientras la cámara sale, la tabla se queda como estaba: cambiarla con prisa se vería.
  const espera = raiz.hasAttribute('data-tv-vuela') && !manda;
  if ((`${donde}${linea}` !== dicho && !espera) || deUna) {
    if (letrero && (!prado || linea !== dicho.slice(5) || deUna)) letrero.dice(turno.partes, deUna || raiz.hasAttribute('data-tv-vuela'));
    // En el cielo, uno se va y el otro llega.
    const p = $('tv-turno'), viejo = p.lastElementChild, nuevo = el('span', 'tvt-llega', ...turno.partes.flatMap(([q, n], i) => { const x = i ? q : q[0].toUpperCase() + q.slice(1); return [i ? ' ' : '', n ? el('b', '', x) : x]; }));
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
  laCarta();
}

/** El letrero, en el claro que le toque: el valle dice cuál está libre. `null`: se guarda. */
function planta(deUna = false) {
  tele.letrero?.ve(innerWidth / innerHeight > 1.2 && innerWidth >= 1000 ? tele.claro?.() ?? null : null, deUna);
}

/** Escribe en el cielo lo grande: qué es, la cifra (con su unidad en `em`) y un renglón debajo. `libre`: hasta dónde llega, en partes del ancho. */
function escribe({ k, v, em = '', p = '', lado = 1, velo = false, libre, clase = '' }) {
  const caja = $('tv-vuelo'), cifra = el('p', `tvv-v ${clase}`.trim(), v, ...(em ? [el('em', '', ` ${em}`)] : []));
  caja.dataset.lado = lado > 0 ? 'izquierda' : 'derecha';
  caja.toggleAttribute('data-velo', velo);
  caja.firstElementChild.replaceChildren(el('p', 'tvv-k', k), cifra, ...(p ? [el('p', 'tvv-p', p)] : []));
  caja.hidden = false;
  const cabe = (innerWidth * (innerWidth / innerHeight > 1.2 ? libre - 0.085 : 0.86)) / cifra.scrollWidth; // desde el 7 % de la orilla hasta donde empieza lo que hay al otro lado
  if (cabe < 1) cifra.style.fontSize = `${Math.floor(Number.parseFloat(getComputedStyle(cifra).fontSize) * cabe)}px`;
  void caja.offsetWidth;
  caja.classList.add('vis');
}
const borra = () => $('tv-vuelo').classList.remove('vis');
/** (682) La meta, en el cielo. @param {{ k: string, v: string, p?: string }} m */
const enElCielo = (m) => ({ alLlegar: () => escribe({ ...m, libre: 0.5, clase: 'tvv-meta' }), alVolver: borra });
const laMeta = (/** @type {number} */ m) => ({ k: 'Se llegó a', v: nombreHito(m), p: `Ya son ${satsConUnidad(R.sats)}` });

/** (681) Entró una compra: la cámara va con «Tú» y sale la cifra; mientras tanto el letrero ya dice cuál fue. Sin 3D, o si acaba de haber otro vuelo, la tabla gira y ya. */
export function entraCompra(/** @type {number} */ antes, /** @type {number} */ sats) {
  const ahora = Date.now(), m = etapaCelebrada(antes, R.sats);
  const deja = (/** @type {number} */ hasta, /** @type {typeof mandados} */ primero = []) => { if (raiz.hasAttribute('data-tv')) { mandados = [...primero, { turno: turnoDeCompra(R.items.at(-1)), hasta }]; pintaLetrero(); } };
  const va = (m || ahora - vuelo > OTRO_VUELO_MS) && tele.compra?.({
    antes,
    alSalir() { vuelo = Date.now(); },
    alLlegar({ lado, cielo, libre }) {
      const [n, unidad] = satsConUnidad(sats).split(' ');
      escribe({ k: 'Entró una compra', v: `+${n}`, em: unidad, p: `Ya son ${satsConUnidad(R.sats)}`, lado, velo: !cielo, libre });
      setTimeout(deja, 2500, Number.POSITIVE_INFINITY); // detrás, el letrero ya dice la compra: al volver se encuentra puesta
    },
    alVolver: borra,
    meta: m ? enElCielo(laMeta(m)) : null,
    alTerminar() { deja(Date.now() + FIJA_MS); },
  });
  if (!va && !raiz.hasAttribute('data-tv-vuela')) deja(ahora + FIJA_MS + (m ? META_MS : 0), m ? [{ turno: turnoDeMeta(m), hasta: ahora + META_MS }] : []); // si está volando, la última es la que se lee al volver
}
/** (682) Hay fiesta por una meta, o por la red. Si puede, la tele lo dice en el cielo; si no, le da un turno. Cuando la meta la trajo una compra que se acaba de ver, ya está dicho.
 * @param {{ meta?: number | null, k?: string, v?: string, p?: string }} f */
export function cuentaMeta({ meta, k = '', v = '', p = '' }) {
  if (raiz.dataset.tvVuela === 'meta' || mandados.some((m) => m.turno.k === 'meta') || tele.meta?.(enElCielo(meta ? laMeta(meta) : { k, v, p }))) return;
  mandados = [{ turno: meta ? turnoDeMeta(meta) : { k: 'meta', partes: [[v, 1]] }, hasta: Date.now() + META_MS }, ...mandados];
  pintaLetrero();
}

/** (683) Una vez por hora, desde y veinte, el cartero trae la última compra: la tabla gira cuando cuelga la carta. No sale mientras el farolero anda por ahí (de 17:30 a 18:15) ni
 * cuando la plaza descansa. La hora es la del valle, así que en todas las teles sale a la vez. */
function laCarta() {
  const h = window.libroCielo?.hora() ?? 0, hora = Math.floor(h), cual = `${dia()} ${hora}`;
  if (cual === traida || !enPrado() || !R.items?.length || mandado() || h - hora < 1 / 3 || h - hora > 0.93 || h < 5 || h >= 22 || (h > 17.4 && h < 18.3)) return;
  const salio = tele.reparte?.(() => {
    if (!raiz.hasAttribute('data-tv') || mandado()) return;
    mandados = [{ turno: turnoDeCompra(R.items.at(-1)), hasta: Date.now() + FIJA_MS }];
    dicho = `${enCielo}`; // aunque ya dijera la compra, la tabla da la vuelta con la carta
    pintaLetrero();
  });
  if (salio) traida = cual;
}

/** ¿Se está leyendo la compra que acaba de entrar? */
export const compraReciente = () => Boolean(mandado());

/** Se entra en la tele, o el valle acaba de llegar o de irse. */
export function abreLetrero() {
  planta(!tele.letrero || document.hidden);
  pintaLetrero(Date.now(), true);
}
export function cierraLetrero() {
  dicho = fijo = enCielo = medida = '';
  document.querySelector('.saldo').style.removeProperty('--tv-cifra');
  mandados = [];
  delete raiz.dataset.tvDatos;
  raiz.removeAttribute('data-tv-rotula');
  $('tv-vuelo').classList.remove('vis');
  $('tv-vuelo').hidden = true;
  $('tv-turno').replaceChildren();
}
tele.alCambiar = abreLetrero;
addEventListener('resize', () => { if (raiz.hasAttribute('data-tv')) pintaLetrero(); });
document.fonts?.ready.then(() => { medida = ''; if (raiz.hasAttribute('data-tv')) mideSaldo(); });
