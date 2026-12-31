// (680) La tele, despejada: en el cielo, solo el saldo; lo demás lo dice el letrero del prado (valle3d/fuente/letrero-tele.js), que se turna. Donde el letrero no cabe o no hay
// valle en 3D, va su foto con las letras encima (686) o, si tampoco cabe, los mismos datos en dos renglones bajo el saldo. Aquí se decide qué se lee y dónde; los textos salen de tv-datos.js. Lo pide tv.js al entrar en la tele.
import { $, avisoPrecio, R, S } from './estado.js';
import { etapaCelebrada, hora as horaDe, medianocheSV, muestrasSismo, nombreHito, satsConUnidad, textoReloj, usd0, variacionDelDia } from './lib.js';
import { redParaTele } from './red.js';
import { horaReloj } from './reloj-tv.js';
import { tele } from './tresd.js';
import { enLinea, turnoDe, turnoDeCompra, turnoDeMeta, turnosTele } from './tv-datos.js';

const raiz = document.documentElement, ANCHA = (/** @type {number} */ desde) => innerWidth / innerHeight > 1.2 && innerWidth >= desde, dia = () => window.libroCielo?.dia() ?? new Date().toISOString().slice(0, 10);
/** Lo que se queda puesta la compra que acaba de entrar, y lo que tiene que pasar para volver a volar. */
const FIJA_MS = 40_000, META_MS = 20_000, OTRO_VUELO_MS = 10 * 60_000;
/** El precio que se ha visto desde que se abrió la tele (o desde medianoche): de ahí sale entre cuánto y cuánto ha andado. @type {{ t: number, p: number }[]} */
let muestras = [];
let ultimaMuestra = 0, dicho = '', enTabla = '', fijo = '', vuelo = 0, enCielo = '', traida = '';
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

/** Dónde se leen: en el letrero, si está plantado; si no, en su foto o bajo el saldo. */
const enPrado = () => Boolean(tele.crece || tele.letrero?.puesto);

/** (686) Donde no hay valle en 3D, el letrero es su foto. Va siempre en el mismo sitio (lo dice styles.css) y solo si ahí no pisa el camino, a «Tú» ni un rótulo. Se mide al cambiar la pantalla o el saldo. */
let mirado = '', cabe = false, otra = 0, empieza = 0;
/** Lo último que se leyó. Mientras se pasa de una montaña a otra se queda igual, para que los dos letreros digan lo mismo (687). @type {{ t: { hora: string, sufijo: string }, h: number, m: number, precio: string, turno: import('./tv-datos.js').Turno, corre?: number } | null} */
let ultimo = null;
/** Hasta cuándo, como poco, se están yendo los renglones del cielo: el letrero no brota antes. */
let seVan = 0, veces = 0;
const SE_VAN_MS = 750;
/** (687) Un aparato cargado empieza tarde a desvanecerlos: pasado ese rato se mira si ya no se leen, y en dos segundos más se deja de esperar. */
function yendose() {
  const pasaron = Date.now() - seVan;
  if (pasaron < 0 || (pasaron < 2000 && Number(getComputedStyle($('tv-fija')).opacity) > 0.02)) return true;
  seVan = 0;
  return false;
}
/** Aún no se sabe: se mira enseguida otra vez. Mientras, nada (dos renglones que salen y se van estorban), pero sin quedarse esperando: a los seis segundos se dice en el cielo. */
function aunNo() {
  empieza ||= Date.now();
  clearTimeout(otra);
  otra = setTimeout(pintaLetrero, 200);
  return Date.now() - empieza < 6000 ? null : false;
}
function enFoto() {
  if (tele.letrero || !ANCHA(1000) || innerWidth / innerHeight > 1.95) return false; // más ancha, la foto o el dibujo se recortan y ahí ya no hay prado
  const fija = raiz.hasAttribute('data-fija'), host = $('montana'), camino = /** @type {SVGPathElement | null} */ (host.querySelector('#m-sendero'));
  if (raiz.hasAttribute('data-tresd') || (raiz.hasAttribute('data-espera3d') && !fija)) return aunNo(); // el valle en 3D ya viene, con el suyo
  const clave = `${innerWidth}×${innerHeight} ${R.sats} ${fija || host.querySelector('svg[role="img"]')?.getAttribute('viewBox')}`;
  if (clave === mirado) return cabe;
  const caja = $('s-saldo-v').closest('.saldo'), e = getComputedStyle(caja, '::before'), [x0, y0, w, h] = [e.left, e.top, e.width, e.height].map(Number.parseFloat), m = camino?.getScreenCTM();
  if (!w || !(fija ? document.querySelector('.ff-yo')?.getClientRects().length : m)) return aunNo();
  mirado = clave;
  const puesto = Number.parseFloat(caja.style.getPropertyValue('--tv-lx')) || 0, u = innerWidth / 1920, /** @type {number[][]} */ pts = [];
  // Sin el aire que la foto lleva alrededor del farolito y del tejado.
  const y = y0 + h * 0.17, cajas = [...document.querySelectorAll('#m-etiquetas > *, #m-yo .yo-anillo, #montana .campo-ico, #montana .banderin, .ff-yo, #tv-salir, #tv-visitas, #tv-album')].map((o) => o.getBoundingClientRect()).filter((r) => r.width && r.bottom > y);
  if (!fija && camino && m) for (let l = 0, largo = camino.getTotalLength(); l <= largo; l += 6) { const o = camino.getPointAtLength(l), b = m.b * o.x + m.d * o.y + m.f; if (b > y - 8) pts.push([m.a * o.x + m.c * o.y + m.e, b]); }
  const libre = (/** @type {number} */ dx) => { const x = x0 + (dx - puesto) * u + w * 0.1, x2 = x + w * 0.9; return !cajas.some((r) => r.right > x && r.left < x2) && !pts.some(([a]) => a > x - 8 && a < x2 + 8); };
  const dx = [0, 30, 60, 90, 110].find(libre); // en una pantalla baja la primera curva del camino le queda más cerca: se corre un poco
  cabe = dx !== undefined;
  caja.style.setProperty('--tv-lx', String(dx ?? 0));
  return cabe;
}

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

/** En la foto, una frase larga se escribe un poco más pequeña: que quepa en su tabla. */
function encoge(/** @type {HTMLElement} */ tabla, /** @type {HTMLElement} */ frase) {
  frase.style.fontSize = '';
  const k = (tabla.clientWidth * 0.96) / frase.offsetWidth;
  if (k < 1) frase.style.fontSize = `${Math.floor(k * 100) / 100}em`;
}

/** (816) ¿Cabe el tercer renglón del cielo sin caer sobre un castillo, una isla o un monte? De pie, siempre: la cumbre queda debajo. A lo ancho lo dice el valle, con unos rayos por donde va
 * ese renglón; mientras el valle llega, o donde se ve su foto, no sale. Se mira una vez por pantalla, saldo y largo: la cifra más chica lo sube. */
let clave3 = '', sitio3 = true;
function haySitio() {
  if (innerWidth / innerHeight <= 1.2) return true;
  if (!tele.cielo) return !raiz.hasAttribute('data-espera3d') && !raiz.hasAttribute('data-fija') && !raiz.hasAttribute('data-tresd');
  const caja = $('tv-turno'), r = caja.getBoundingClientRect(), largo = Math.ceil((/** @type {Element} */ (caja.lastElementChild).getBoundingClientRect().width / innerWidth) * 20) / 20;
  const clave = `${innerWidth}×${innerHeight} ${$('s-saldo-v').textContent} ${largo}`;
  if (clave !== clave3) {
    // Con lo que se corre contra las marcas (lib.js: derivaTele), a un lado y al otro.
    const corre = 20 * Math.min(1, innerWidth / 1280), hay = tele.cielo(Math.max(0, r.left - corre), Math.max(0, r.top - corre / 2), r.left + innerWidth * largo + corre, r.top + Number.parseFloat(getComputedStyle(caja).fontSize) * 1.3 + corre / 2);
    // La ventana acaba de cambiar y el valle aún no se ha medido: se vuelve a mirar.
    if (hay === null) { clearTimeout(otra); otra = setTimeout(pintaLetrero, 250); return false; }
    clave3 = clave;
    sitio3 = hay;
  }
  return sitio3;
}

/** Pone al día la hora, el precio y lo que toca. `deUna`: sin girar. */
export function pintaLetrero(ahora = Date.now(), deUna = false) {
  if (!S.cargado || !R.items || !raiz.hasAttribute('data-tv')) return;
  planta();
  const letrero = tele.letrero, prado = enPrado(), pasa = !prado && Boolean(letrero?.asoma || (letrero && yendose())), foto = pasa ? null : !prado && enFoto(), donde = prado ? 'prado' : foto ? 'foto' : foto === null ? '' : 'cielo';
  const quieta = tele.quieta && ultimo, manda = mandado(ahora), { h, m } = quieta || horaReloj(ahora), t = textoReloj(h, m), precio = quieta ? quieta.precio : S.precio ? usd0(S.precio) : '—';
  seLee(donde);
  // Mientras el letrero brota o se hunde, o los renglones se van, no se lee en ningún lado: se vuelve a mirar enseguida, sin esperar al pulso.
  if (!pasa) veces = 0;
  else if (veces++ < 24) { clearTimeout(otra); otra = setTimeout(pintaLetrero, 250); }
  letrero?.fijo(t.hora, t.sufijo, precio, h * 60 + m);
  const turno = quieta ? quieta.turno : manda?.turno ?? turnoDe(ahora, turnosTele(datos())), linea = enLinea(turno);
  // Mientras la cámara sale, la tabla se queda como estaba: cambiarla con prisa se vería.
  const espera = raiz.hasAttribute('data-tv-vuela') && !manda;
  if ((`${donde}${linea}` !== dicho && !espera) || deUna) {
    if (letrero && (linea !== enTabla || deUna)) letrero.dice(turno.partes, deUna || raiz.hasAttribute('data-tv-vuela'), quieta ? quieta.corre : undefined);
    enTabla = letrero ? linea : '';
    // En el cielo, uno se va y el otro llega.
    const p = $('tv-turno'), viejo = p.lastElementChild, nuevo = el('span', 'tvt-llega', ...turno.partes.flatMap(([q, n], i) => { const x = i ? q : q[0].toUpperCase() + q.slice(1); return [i ? ' ' : '', n ? el('b', '', x) : x]; }));
    p.replaceChildren(...(viejo && !deUna ? [Object.assign(viejo, { className: 'tvt-va' })] : []), nuevo);
    viejo?.setAttribute('aria-hidden', 'true');
    setTimeout(() => viejo?.remove(), 900);
    dicho = `${donde}${linea}`;
    if (foto) encoge(p, nuevo);
  }
  if (!quieta && !espera) ultimo = { t, h, m, precio, turno, corre: letrero?.corre };
  // Al decir lo que falta se encienden en la montaña el rótulo de la cumbre y el de «Tú».
  if (!espera) raiz.toggleAttribute('data-tv-rotula', turno.k === 'falta');
  const f = `${t.hora}${t.sufijo}${precio}${h % 2}`;
  if (f !== fijo) {
    fijo = f;
    $('tv-fija').replaceChildren(el('span', '', el('b', '', t.hora), ' ', el('small', '', t.sufijo)), el('i', ''), el('span', '', el('small', '', 'BTC'), ' ', el('b', '', precio)));
    $('tv-fija').toggleAttribute('data-alla', h % 2 === 1); // en la foto, como en el letrero, se cambian de tabla cada hora
  }
  mideSaldo();
  if (donde === 'cielo') raiz.toggleAttribute('data-tv-corto', !haySitio()); // con la cifra ya a su tamaño
  laCarta();
}

/** Dónde se lee ahora (`data-tv-datos`): en el prado, en la foto, en el cielo o, mientras se pasa de uno a otro, en ninguno. */
function seLee(/** @type {string} */ donde) {
  if (donde !== enCielo) { enCielo = donde; raiz.dataset.tvDatos = donde; }
}
/** El letrero, en el claro que le toque: el valle dice cuál está libre. `null`: se guarda. Nada se lee dos veces: si la hora y el precio estaban en el cielo, primero se van y después brota. */
function planta(deUna = false) {
  const letrero = tele.letrero;
  if (!letrero) return;
  const k = ANCHA(740) ? tele.claro?.() ?? null : null;
  if (k && !deUna && (enCielo === 'cielo' || enCielo === 'foto')) { seLee(''); seVan = Date.now() + SE_VAN_MS; }
  letrero.ve(deUna || !yendose() ? k : null, deUna);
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
  const h = window.libroCielo?.hora() ?? 0, m = h % 1;
  if (m < 1 / 3 || m > 0.93 || (h > 17.4 && h < 18.3)) return;
  const alColgar = carta();
  if (alColgar && tele.reparte?.(alColgar)) traida = estaHora();
}
const estaHora = () => `${dia()} ${Math.floor(window.libroCielo?.hora() ?? 0)}`;
/** Lo que pasa en la tabla cuando cuelga la carta de esta hora, o nada si ya la trajo o no toca. La pide también el rato con un vecino: entonces sale con la cámara detrás. (811) */
function carta() {
  const h = window.libroCielo?.hora() ?? 0, cual = estaHora();
  if (cual === traida || !enPrado() || !R.items?.length || mandado() || h < 5 || h >= 22) return null;
  return () => {
    traida = cual;
    if (!raiz.hasAttribute('data-tv') || mandado()) return;
    mandados = [{ turno: turnoDeCompra(R.items.at(-1)), hasta: Date.now() + FIJA_MS }];
    dicho = enTabla = ''; // aunque ya dijera la compra, la tabla da la vuelta con la carta
    pintaLetrero();
  };
}
tele.carta = carta;

/** ¿Se está leyendo la compra que acaba de entrar? */
export const compraReciente = () => Boolean(mandado());

/** Se entra en la tele, o el valle acaba de llegar o de irse. */
export function abreLetrero() {
  planta(!tele.letrero || tele.crece || document.hidden);
  pintaLetrero(Date.now(), true);
}
export function cierraLetrero() {
  dicho = enTabla = fijo = enCielo = medida = mirado = '';
  ultimo = null;
  seVan = veces = 0;
  for (const v of ['--tv-cifra', '--tv-lx']) document.querySelector('.saldo').style.removeProperty(v);
  mandados = [];
  clearTimeout(otra);
  empieza = 0;
  delete raiz.dataset.tvDatos;
  raiz.removeAttribute('data-tv-corto');
  raiz.removeAttribute('data-tv-rotula');
  $('tv-vuelo').classList.remove('vis');
  $('tv-vuelo').hidden = true;
  $('tv-turno').replaceChildren();
}
tele.alCambiar = abreLetrero;
document.addEventListener('libro:montana', () => { if (raiz.hasAttribute('data-tv') && !tele.letrero) pintaLetrero(); }); // la montaña se volvió a dibujar: puede que ahí ya no quepa
addEventListener('resize', () => { if (raiz.hasAttribute('data-tv')) pintaLetrero(); });
/** Con la letra de la casa todo mide distinto que con la de reserva: al llegar, se mide otra vez. */
function conSuLetra() {
  medida = '';
  if (!raiz.hasAttribute('data-tv')) return;
  mideSaldo();
  const p = $('tv-turno'), frase = /** @type {HTMLElement | null} */ (p.querySelector('.tvt-llega'));
  if (frase && raiz.dataset.tvDatos === 'foto') encoge(p, frase);
}
document.fonts?.ready.then(conSuLetra);
document.fonts?.addEventListener('loadingdone', conSuLetra);
