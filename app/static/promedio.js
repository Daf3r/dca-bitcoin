// (503 · idea 77) «Cómo se formó tu promedio»: las compras caen una por una y la línea del costo promedio sube o baja con cada una. Al principio
// salta mucho; con los años casi no se mueve. Las cuentas son las de siempre (`lib.serieCostoPromedio`): aquí solo se dibujan.
// Las dos líneas se pintan una vez y se destapan corriendo una ventana (solo `transform`), también con diez mil compras.
import { $, R, S, vozLibro } from './estado.js';
import { entero, fechaLarga, pct, serieCostoPromedio, usd0 } from './lib.js';
import { sinMovimiento } from './movimiento.js';

const ALTO = 200, MARGEN = 16, DURA = 9000;
/** @type {ReturnType<typeof serieCostoPromedio>} */
let serie = [];
let clave = '', ancho = 0, paso = 0, x = (/** @type {number} */ _i) => 0, y = (/** @type {number} */ _v) => 0;
let pide = 0, desde = 0, elegido = false;
const lamina = $('pm-lamina'), mando = /** @type {HTMLInputElement} */ ($('pm-paso')), ver = $('pm-ver');
const f1 = (/** @type {number} */ n) => n.toFixed(1);

/** Pinta la tarjeta con lo que hay en el libro. `forzar`: cambió el ancho. */
export function pintarPromedio(forzar = false) {
  const nueva = R.nCompras >= 2 ? serieCostoPromedio(R.items) : [];
  const caja = $('pm-dibujo');
  $('rep-ext').classList.toggle('sin-dibujo', nueva.length < 2);
  if (nueva.length < 2) { parar(); serie = []; clave = ''; elegido = false; dicho = ''; lamina.replaceChildren(); return; }
  const w = caja.clientWidth;
  if (!w) return;
  const viejo = Boolean(S.viejo || S.errorPrecio), firma = `${w}|${S.precio}|${viejo}|${vozLibro()}`;
  const iguales = nueva.length === serie.length && nueva.every((p, i) => {
    const a = serie[i];
    return p.id === a.id && p.fecha === a.fecha && p.costo === a.costo && p.precio === a.precio && p.sats === a.sats;
  });
  if (!forzar && firma === clave && iguales) return;
  if (!iguales) parar();
  const id = elegido ? serie[paso]?.id : null;
  paso = id == null ? -1 : nueva.findIndex(p => p.id === id);
  if (paso < 0) { paso = nueva.length - 1; elegido = false; }
  dicho = '';
  serie = nueva; clave = firma; ancho = w;
  const n = serie.length, valores = serie.flatMap((p) => [p.precio, p.costo]);
  if (S.precio) valores.push(S.precio);
  let lo = Infinity, hi = -Infinity;
  for (const v of valores) { if (v < lo) lo = v; if (v > hi) hi = v; }
  const tramo = hi - lo || hi * 0.1 || 1;
  x = (i) => MARGEN + (i / (n - 1)) * (w - 2 * MARGEN);
  y = (v) => MARGEN + (1 - (v - lo) / tramo) * (ALTO - 2 * MARGEN);
  const linea = serie.map((p, i) => `${i ? 'L' : 'M'}${f1(x(i))} ${f1(y(p.costo))}`).join('');
  // Con muchas compras los puntos se tocan: solo se pinta el que queda a la vista.
  const r = n > 120 ? 2 : n > 30 ? 2.8 : 4;
  let px = -9, py = -9;
  const puntos = serie.map((p, i) => {
    const X = x(i), Y = y(p.precio);
    if (Math.hypot(X - px, Y - py) < r) return '';
    px = X; py = Y;
    return `M${f1(X - r)} ${f1(Y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  }).join('');
  const svg = (/** @type {string} */ dentro) => `<svg viewBox="0 0 ${w} ${ALTO}" width="${w}" height="${ALTO}" focusable="false">${dentro}</svg>`;
  const hoy = S.precio ? `<path class="pm-hoy" d="M0 ${f1(y(S.precio))}H${w}"/>` : '';
  lamina.innerHTML = `${svg(`${hoy}<path class="pm-linea" d="${linea}"/>`)}
    <div class="pm-ventana"><div>${svg(`<path class="pm-puntos" d="${puntos}"/><path class="pm-linea" d="${linea}"/>`)}</div></div>
    <i class="pm-marca"></i><i class="pm-moneda pz pz-moneda"></i>`;
  mando.max = String(n);
  $('pm-hoy-t').textContent = S.precio ? `BTC ${viejo ? 'sin actualizar' : 'hoy'} · ${usd0(S.precio)} (${pct((S.precio / serie.at(-1).costo - 1) * 100)})` : '';
  $('pm-hoy-t').hidden = !S.precio;
  if (!pide) colocar(paso);
}

/** Lleva la ventana, la marca del promedio y la moneda hasta `k` (con decimales: entre dos compras). `caida`: lo alta que va la moneda. */
function colocar(/** @type {number} */ k, caida = 0) {
  const [ventana, marca, moneda] = /** @type {NodeListOf<HTMLElement>} */ (lamina.querySelectorAll('.pm-ventana, .pm-marca, .pm-moneda'));
  if (!ventana) return;
  const i = Math.floor(k), p = serie[i], q = serie[Math.min(serie.length - 1, i + 1)], X = x(k), tapa = ancho - X;
  ventana.style.transform = `translateX(${f1(-tapa)}px)`;
  /** @type {HTMLElement} */ (ventana.firstElementChild).style.transform = `translateX(${f1(tapa)}px)`;
  marca.style.transform = `translate(${f1(X)}px, ${f1(y(p.costo + (q.costo - p.costo) * (k - i)))}px)`;
  const cual = caida && k > i ? i + 1 : i;
  moneda.style.transform = `translate(${f1(x(cual))}px, ${f1(y(serie[cual].precio) - caida)}px)`;
  leer(Math.round(k));
}

let leido = -1, dicho = '';
function leer(/** @type {number} */ i) {
  const p = serie[i], ultimo = i === serie.length - 1, lb = vozLibro();
  const firma = `${i}|${clave}|${lb}`;
  if (firma === dicho && leido === i) return;
  leido = i; dicho = firma;
  if (Number(mando.value) !== i + 1) mando.value = String(i + 1);
  const efecto = p.cambio == null ? 'la primera' : Math.abs(p.cambio) < 0.5 ? 'casi no lo movió' : `lo ${p.cambio < 0 ? 'bajó' : 'subió'} ${usd0(Math.abs(p.cambio))} (${pct(p.pct)})`;
  $('pm-lectura').innerHTML = ultimo && !pide
    ? `${lb ? 'El promedio, con' : 'Tu promedio, con'} <b>${entero(serie.length)} compras</b>, es <b>${usd0(p.costo)}</b>. Desliza y lo ves formarse.`
    : `Compra ${entero(i + 1)}, ${fechaLarga(p.fecha)}, a ${usd0(p.precio)}: ${efecto}. Promedio <b>${usd0(p.costo)}</b>.`;
  mando.setAttribute('aria-valuetext', `Compra ${i + 1} de ${serie.length}, ${fechaLarga(p.fecha)}, a ${usd0(p.precio)}. Promedio ${usd0(p.costo)}`);
}

// ---------------------------------------------------------------- verlo formarse
/** Más despacio al principio, que es cuando el promedio salta; el final, de corrido. */
const curva = (/** @type {number} */ u) => u ** 1.9;
function avanzar(/** @type {number} */ ahora) {
  const u = Math.min(1, (ahora - desde) / DURA), k = curva(u) * (serie.length - 1);
  if (u >= 1 || serie.length < 2) { parar(); return; }
  // Cada moneda cae en lo que dura su compra: de más alto cuanto más tiempo tiene.
  const i = Math.floor(k), dura = (((i + 1) / (serie.length - 1)) ** (1 / 1.9) - (i / (serie.length - 1)) ** (1 / 1.9)) * DURA;
  colocar(k, Math.min(64, dura / 9) * (1 - (k - i)) ** 2);
  pide = requestAnimationFrame(avanzar);
}
function parar() {
  if (!pide) return;
  cancelAnimationFrame(pide);
  pide = 0;
  $('rep-ext').removeAttribute('data-forma');
  ver.querySelector('span').textContent = 'Ver cómo se forma';
  if (serie.length) { paso = serie.length - 1; dicho = ''; colocar(paso); }
}
ver.addEventListener('click', () => {
  if (pide) { parar(); return; }
  if (serie.length < 2) return;
  elegido = sinMovimiento();
  if (elegido) { paso = 0; colocar(0); mando.focus({ preventScroll: true }); return; }
  $('rep-ext').setAttribute('data-forma', '');
  ver.querySelector('span').textContent = 'Parar';
  desde = performance.now();
  pide = requestAnimationFrame(avanzar);
});
mando.addEventListener('input', () => {
  const i = mando.valueAsNumber - 1;
  if (pide) { cancelAnimationFrame(pide); pide = 0; $('rep-ext').removeAttribute('data-forma'); ver.querySelector('span').textContent = 'Ver cómo se forma'; }
  elegido = true;
  paso = i;
  dicho = '';
  colocar(paso);
});
// Fuera de la vista no sigue: al volver se ve el final.
new IntersectionObserver((avisos) => { if (!avisos.at(-1).isIntersecting) parar(); }).observe($('pm-dibujo'));
new ResizeObserver(() => requestAnimationFrame(() => { const w = $('pm-dibujo').clientWidth; if (w && w !== ancho) pintarPromedio(true); })).observe($('pm-dibujo'));
