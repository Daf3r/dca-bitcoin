// Gráfico «lo que pusiste y lo que vale»: el invertido neto frente al saldo de sats valorado a cada día.
import { usd0, usdSigno, pct, fechaLarga, muestrear, ticksDolares } from './lib.js';
import { sinMovimiento } from './movimiento.js';
import { ejeTemporal, margenCifras } from './intervalos.js';
import { ilustracion } from './iconos.js';

const f1 = (n) => n.toFixed(1);
let V = null;
let primeraVez = true;

/** serie: salida de `serieValor` (con el precio vivo en el último punto). */
export function dibujarValor(host, lectura, { serie, libro = false }) {
  const W = Math.max(280, host.clientWidth);
  const H = W < 560 ? 220 : W < 900 ? 260 : 280;
  if (serie.length < 2) { host.innerHTML = `<p class="g-vacio">${ilustracion('grafico')}Aún no hay suficiente histórico para este gráfico.</p>`; V = null; return; }
  const pts = muestrear(serie, Math.min(300, Math.round(W / 3)));
  const alto = Math.max(...pts.map((s) => Math.max(s.valor, s.inv))) * 1.1 || 1;
  const ticks = ticksDolares(alto);
  const m = { t: 18, r: 12, b: 28, l: margenCifras(ticks, usd0) };
  const t0 = Date.parse(pts[0].fecha), t1 = Date.parse(pts.at(-1).fecha);
  const x = (f) => m.l + (t0 === t1 ? .5 : (Date.parse(f) - t0) / (t1 - t0)) * (W - m.l - m.r);
  const y = (d) => m.t + (1 - d / alto) * (H - m.t - m.b);
  const trazo = (clave) => pts.map((s, i) => `${i ? 'L' : 'M'}${f1(x(s.fecha))} ${f1(y(s[clave]))}`).join('');
  const base = H - m.b;

  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">`;
  s += '<defs><linearGradient id="v-grad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="va-1"/><stop offset="1" class="va-2"/></linearGradient></defs>';
  s += ejeTemporal(t0, t1, W, H, m);
  for (const v of ticks) s += `<line class="v-rej" x1="${m.l}" x2="${W - m.r}" y1="${f1(y(v))}" y2="${f1(y(v))}"/>`;
  s += `<line class="v-base" x1="${m.l}" x2="${W - m.r}" y1="${base}" y2="${base}"/>`;
  s += `<path class="v-area" d="${trazo('valor')}L${f1(x(pts.at(-1).fecha))} ${base}L${f1(x(pts[0].fecha))} ${base}Z"/>`;
  s += `<path class="v-inv" d="${trazo('inv')}"/><path class="v-valor" d="${trazo('valor')}"/>`;
  for (const v of ticks) s += `<text class="g-t v-eje" x="${m.l - 9}" y="${f1(y(v) + 4)}" text-anchor="end">${usd0(v)}</text>`;
  const u = pts.at(-1);
  s += `<circle class="v-hoy" cx="${f1(x(u.fecha))}" cy="${f1(y(u.valor))}" r="5"/>`;
  s += `<g class="g-cursor" visibility="hidden"><line y1="${m.t}" y2="${base}"/><circle class="vc-v" r="5.5"/><circle class="vc-i" r="4.5"/></g></svg>`;
  host.innerHTML = s;

  const gan = u.valor - u.inv, p = u.inv ? (gan / u.inv) * 100 : null;
  // A quien solo mira se le habla del libro (campamento 20): «se ha puesto» y «el saldo».
  const descripcion = u.vivo
    ? `Hoy ${libro ? 'se ha puesto' : 'pusiste'} <b>${usd0(u.inv)}</b> y ${libro ? 'el' : 'tu'} saldo vale <b>${usd0(u.valor)}</b>`
    : `Al cierre del ${fechaLarga(u.fecha)}, ${libro ? 'el' : 'tu'} saldo valía <b>${usd0(u.valor)}</b> con <b>${usd0(u.inv)}</b> de inversión neta`;
  const defecto = descripcion +
    (p == null ? '.' : ` (<b data-tono="${gan >= 0 ? 'sube' : 'baja'}">${pct(p)}</b>).`);
  V = { host, lectura, pts, x, y, W, defecto, sel: null, libro };
  lectura.innerHTML = defecto;
  // La primera vez, la línea del valor se dibuja de izquierda a derecha (sin movimiento reducido).
  if (primeraVez && !sinMovimiento()) {
    const l = host.querySelector('.v-valor');
    // Longitud normalizada en el SVG. La animación no necesita forzar dos cálculos de estilo.
    l.setAttribute('pathLength','1');
    l.classList.add('curva-entrada');
  }
  primeraVez = false;
}

function marcar(i, anunciar = false) {
  if (!V) return;
  V.sel = i;
  const cur = V.host.querySelector('.g-cursor');
  if (i == null) { cur.setAttribute('visibility', 'hidden'); V.lectura.innerHTML = V.defecto; return; }
  const p = V.pts[i];
  const px = V.x(p.fecha);
  cur.setAttribute('visibility', 'visible');
  const [ln, cv, ci] = cur.children;
  ln.setAttribute('x1', f1(px)); ln.setAttribute('x2', f1(px));
  cv.setAttribute('cx', f1(px)); cv.setAttribute('cy', f1(V.y(p.valor)));
  ci.setAttribute('cx', f1(px)); ci.setAttribute('cy', f1(V.y(p.inv)));
  const gan = p.valor - p.inv;
  V.lectura.innerHTML = `${p.vivo ? 'Ahora' : fechaLarga(p.fecha)} · ${V.libro ? 'se había puesto' : 'pusiste'} <b>${usd0(p.inv)}</b>, valía <b>${usd0(p.valor)}</b>` +
    (p.inv ? ` (<b data-tono="${gan >= 0 ? 'sube' : 'baja'}">${usdSigno(gan)}</b>)` : '');
  if (anunciar) document.getElementById('v-sr').textContent = V.lectura.textContent;
}

function cercano(ev) {
  const caja = V.host.querySelector('svg').getBoundingClientRect();
  const px = ((ev.clientX - caja.left) / caja.width) * V.W;
  let lo = 0, hi = V.pts.length - 1;
  while (lo < hi) { const md = (lo + hi) >> 1; if (V.x(V.pts[md].fecha) < px) lo = md + 1; else hi = md; }
  return lo > 0 && Math.abs(V.x(V.pts[lo - 1].fecha) - px) < Math.abs(V.x(V.pts[lo].fecha) - px) ? lo - 1 : lo;
}

/** Lectura con puntero (dedo o ratón) y con teclado (flechas, Inicio, Fin). */
export function instalarLecturaValor(host) {
  host.addEventListener('pointermove', (e) => V && marcar(cercano(e)));
  host.addEventListener('pointerdown', (e) => V && marcar(cercano(e)));
  host.addEventListener('pointerleave', () => V && document.activeElement !== host && marcar(null));
  host.addEventListener('blur', () => V && marcar(null));
  host.addEventListener('keydown', (e) => {
    if (!V) return;
    const ult = V.pts.length - 1, act = V.sel ?? ult;
    const paso = Math.max(1, Math.round(V.pts.length / 60));
    const sig = { ArrowLeft: act - paso, ArrowRight: act + paso, Home: 0, End: ult }[e.key];
    if (sig == null) return;
    e.preventDefault();
    marcar(Math.max(0, Math.min(ult, sig)), true);
  });
}
