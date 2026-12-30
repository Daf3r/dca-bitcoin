// (809) El saldo vuelve atrás: mientras el valle va a un día de antes, la cifra baja hasta lo que había entonces, con la fecha debajo, donde van la hora y el precio; y sube con la luz del camino hasta la de hoy.
// Todo sale de los movimientos del libro: ninguna cifra es de adorno. La cifra de verdad no se toca: esta va encima, en su sitio y con su letra. Lo pide tele-viaje.js.
import { $, R, S } from './estado.js';
import { btc, entero, sumarDias, usd } from './calculos-portada.js';
import { altitud, escalaMontana, hoyISO, precioDelDia, satsEn } from './lib.js';

const raiz = document.documentElement, PASOS = 60, PASA = 900;
const enMes = new Intl.DateTimeFormat('es-SV', { month: 'long', year: 'numeric', timeZone: 'UTC' }), dias = (/** @type {string} */ a, /** @type {string} */ b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 864e5);

/** De aquel día a hoy, o a otro día, a pasos iguales de tiempo: qué día es, cuánto había, por dónde iba en la montaña de hoy y cómo estaba el zacate. @param {string} fecha @param {number} alt la altitud de aquel día @param {string} [hasta] */
export function caminoDesde(fecha, alt, hasta = hoyISO(), items = R.items, hoy = hoyISO()) {
  const total = Math.max(1, dias(fecha, hasta)), n = Math.min(PASOS, total), esc = escalaMontana(satsEn(items, hoy), 3), cielo = window.libroCielo;
  const f = Array.from({ length: n + 1 }, (_, i) => sumarDias(fecha, Math.round((total * i) / n))), sats = f.map((q) => satsEn(items, q));
  return { fechas: f, sats, alts: sats.map((s, i) => (i ? altitud(s, esc) : alt)), secas: f.map((q) => cielo?.sequia(q) ?? 0) };
}

/**
 * La cifra y la fecha encima del saldo. `pon(que, u)`: 'atras' (de 1, hoy, a 0, aquel día), 'alli', 'sube' (de 0 a 1) y 'llego'. `cambia`: ahora se cuenta otro día, y la cifra va de la que hay a la suya.
 * @param {ReturnType<typeof caminoDesde>} camino @param {string} dice lo que se lee aquel día
 */
export function saldoAtras(camino, dice) {
  const saldo = /** @type {HTMLElement} */ ($('s-saldo-v').closest('.saldo')), caja = document.createElement('div'), linea = document.createElement('p'), num = document.createElement('p'), cifra = document.createElement('span'), unidad = document.createElement('em');
  const cual = $('s-unidad').textContent;
  let largo = 0, anios = false, van = 0, desde = 0, t0 = -Infinity, ancho = 0;
  const lee = () => { largo = camino.fechas.length - 1; anios = dias(camino.fechas[0], camino.fechas[largo]) > 1000; };
  lee();
  const texto = (/** @type {number} */ q) => {
    const i = Math.max(0, Math.min(largo - 1, Math.floor(q))), k = q - i, u = Math.min(1, (performance.now() - t0) / PASA), alli = camino.sats[i] + ((camino.sats[i + 1] ?? camino.sats[i]) - camino.sats[i]) * k, s = Math.round(desde + (alli - desde) * u * u * (3 - 2 * u));
    van = s;
    return cual === 'USD' ? usd((s / 1e8) * (precioDelDia(camino.fechas[Math.round(q)], S.historico, S.precio) ?? 0)) : cual === 'BTC' ? btc(s) : entero(s);
  };
  caja.className = 'tv-atras';
  caja.setAttribute('aria-hidden', 'true');
  num.className = 'saldo-v';
  cifra.className = 'cifra-grande';
  linea.className = 'tva-dia';
  unidad.textContent = cual;
  num.append(cifra, unidad);
  caja.append(num, linea);
  let puesto = false, dicho = '', numero = '', quieta = false;
  /** Cada signo en su casilla: mientras corre, las cifras no bailan. */
  function escribe(/** @type {string} */ n) {
    if (n === numero) return;
    numero = n;
    while (cifra.childElementCount > n.length) cifra.firstElementChild?.remove();
    while (cifra.childElementCount < n.length) cifra.prepend(document.createElement('i'));
    for (const [i, c] of [...n].entries()) { const o = /** @type {HTMLElement} */ (cifra.children[i]); if (o.textContent !== c) { o.textContent = c; o.className = /\d/.test(c) ? '' : 'tva-sep'; } }
  }
  /** Al pararse, cada una se acomoda donde va en la cifra de siempre: así, de la una a la otra no se nota el cambio. */
  function reposa(si, deUna = false) {
    if (si === quieta) return;
    quieta = si;
    caja.toggleAttribute('data-ya', deUna);
    const o = /** @type {HTMLElement[]} */ ([...cifra.children]);
    if (!si) { for (const q of [...o, unidad]) q.style.transform = ''; return; }
    const m = document.createElement('span');
    m.className = 'cifra-grande tva-mide';
    m.textContent = numero;
    num.append(m);
    const x0 = m.getBoundingClientRect().left, r = document.createRange(), t = /** @type {Text} */ (m.firstChild), va = (/** @type {number} */ x) => `translateX(${x.toFixed(2)}px)`;
    for (const [i, q] of o.entries()) { r.setStart(t, i); r.setEnd(t, i + 1); const c = r.getBoundingClientRect(); q.style.transform = va((c.left + c.right) / 2 - x0 - q.offsetLeft - q.offsetWidth / 2); }
    unidad.style.transform = va(m.getBoundingClientRect().width - cifra.offsetWidth);
    m.remove();
  }
  const di = (/** @type {string} */ n, /** @type {string} */ l) => { escribe(n); if (l !== dicho) linea.textContent = dicho = l; };
  const mes = (/** @type {number} */ q) => { const f = camino.fechas[Math.round(q)]; return anios ? f.slice(0, 4) : enMes.format(new Date(`${f}T12:00:00Z`)); };
  /** Lo más largo que se va a leer. */
  function mide() {
    const antes = dicho, anchos = [...saldo.querySelectorAll(':scope > .saldo-v, :scope > #tv-fija')].map((e) => /** @type {HTMLElement} */ (e).offsetWidth);
    linea.textContent = dice;
    anchos.push(linea.offsetWidth, num.offsetWidth);
    linea.textContent = antes;
    ancho = Math.ceil(Math.max(...anchos));
  }
  return {
    pon(/** @type {string} */ que, /** @type {number} */ u) {
      if (que === 'fin') { this.quita(); return; }
      if (que === 'llego') { if (puesto) { raiz.dataset.tvAtras = 'hoy'; reposa(true); } return; } // ya dice la de hoy: la fecha se va y la cifra sigue hasta la portada
      if (!puesto) {
        puesto = true;
        di(texto(largo), mes(largo));
        saldo.append(caja);
        mide();
        reposa(true, true);
        void caja.offsetWidth;
      }
      const q = que === 'alli' ? 0 : Math.max(0, Math.min(1, u)) * largo;
      raiz.dataset.tvAtras = q < 0.001 ? 'alli' : 'va';
      di(texto(q), q < largo * 0.012 ? dice : mes(q));
      reposa((q < 0.001 || q === largo) && performance.now() - t0 > PASA);
    },
    cambia(/** @type {ReturnType<typeof caminoDesde>} */ otro, /** @type {string} */ dira) { camino = otro; dice = dira; desde = van; t0 = performance.now(); lee(); if (puesto) mide(); },
    /** Una se desvanece sobre la otra, que dice lo mismo en el mismo sitio: solo cambia la tinta. */
    quita() { if (!puesto) return; delete raiz.dataset.tvAtras; caja.classList.add('se-va'); setTimeout(() => caja.remove(), 700); puesto = false; },
    /** Hasta dónde llega lo que se lee: su orilla derecha y la de abajo, en la pantalla de -1 a 1. Nadie se queda debajo. */
    cubre() {
      if (!puesto) { di(texto(0), dice); saldo.append(caja); mide(); }
      const { left, bottom } = caja.getBoundingClientRect();
      if (!puesto) caja.remove();
      return [((left + ancho + 24) / innerWidth) * 2 - 1, 1 - ((bottom + 14) / innerHeight) * 2];
    },
  };
}
