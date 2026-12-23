// (483) «Todo de un vistazo»: los cuatro gráficos juntos, sin deslizar, con el valle arriba como una franja. Es para la computadora. Los cuatro
// comparten el eje de los días: al pasar por uno, los otros marcan el mismo día y su cifra. Las cuentas están en vistazo-cuentas.js.
import { $, R, S, precioVigente, vozLibro } from './estado.js';
import { comprasPorMes, entero, hoyISO, ticksDolares, ticksPrecio, UMBRAL_POR_MES, usd0 } from './lib.js';
import { ejeTemporal, margenCifras, tramosDePrecio } from './intervalos.js';
import { diasDelVistazo, indiceDe, leerDia } from './vistazo-cuentas.js';

const raiz = document.documentElement, f1 = (n) => n.toFixed(1), RANGOS = [[30, '1M'], [182, '6M'], [365, '1A'], [0, 'Todo']];
/** @type {[string, string, string][]} */
const PANELES = [
  ['precio', 'El precio de BTC', 'El precio de BTC'],
  ['valor', 'Lo que pusiste y lo que vale', 'Lo que se puso y lo que vale'],
  ['costo', 'Tu costo promedio', 'El costo promedio'],
  ['sats', 'Tus sats', 'Los sats del libro'],
];
/** Qué es cada línea, dicho con su propio trazo. El puesto y lo que vale llevan el suyo junto a su cifra (styles.css). */
const CLAVES = { precio: '<i class="vz-clave vz-es-compra">Compras</i><i class="vz-clave vz-es-costo">Costo promedio</i>' };
const ventana = document.createElement('dialog');
ventana.id = 'd-vistazo';
ventana.setAttribute('aria-labelledby', 'vz-titulo');
const flecha = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
ventana.innerHTML = `<div class="vz-valle" aria-hidden="true"></div>
  <div class="vz-barra">
    <h2 id="vz-titulo">Todo de un vistazo</h2>
    <div class="vz-dia" role="group" aria-label="El día que marcan los cuatro">
      <button type="button" class="vz-paso" data-paso="-1" aria-label="El día anterior">${flecha('m14.5 5.5-6.5 6.5 6.5 6.5')}</button>
      <p><b></b><span></span></p>
      <button type="button" class="vz-paso" data-paso="1" aria-label="El día siguiente">${flecha('m9.5 5.5 6.5 6.5-6.5 6.5')}</button>
      <button type="button" class="enlace vz-hoy">Volver a hoy</button>
    </div>
    <div class="rangos" role="group" aria-label="Rango de los cuatro">${RANGOS.map(([r, n]) => `<button type="button" data-r="${r}">${n}</button>`).join('')}</div>
    <button type="button" class="cierre-libro vz-cerrar" aria-label="Volver a los gráficos"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#i-cerrar"/></svg></button>
  </div>
  <p class="sr" aria-live="polite"></p>
  <div class="vz-rejilla">${PANELES.map(([k]) => `<section class="vz-panel" data-panel="${k}" aria-labelledby="vz-${k}">
    <h3 id="vz-${k}"></h3><p class="vz-cifra">${CLAVES[k] ?? ''}<span></span><em></em><b></b></p><div class="lienzo" role="img"></div></section>`).join('')}</div>`;
document.body.append(ventana);

const valle = ventana.querySelector('.vz-valle'), rejilla = ventana.querySelector('.vz-rejilla'), voz = ventana.querySelector('.sr'), alHoy = /** @type {HTMLElement} */ (ventana.querySelector('.vz-hoy'));
const [elDia, loQuePaso] = ventana.querySelectorAll('.vz-dia p > *'), pasos = /** @type {NodeListOf<HTMLButtonElement>} */ (ventana.querySelectorAll('.vz-paso'));
const paneles = PANELES.map(([k, mio, suyo]) => {
  const el = ventana.querySelector(`[data-panel="${k}"]`), [nota, extra, cifra] = el.querySelectorAll('.vz-cifra > :not(i)');
  return { k, mio, suyo, titulo: el.querySelector('h3'), cifra, nota, extra, host: /** @type {HTMLElement} */ (el.querySelector('.lienzo')) };
});
let rango = 0, dias = [], fijo = '', encima = -1, x = (_t) => 0, W = 0, prestado = null;

/** La línea de un valor que cambia de a saltos (el costo y los sats, con cada compra): recta hasta el día en que cambia. */
function escalones(clave, y) {
  let d = '', antes = null;
  for (const p of dias) {
    if (p[clave] === antes || p[clave] === null) continue;
    d += antes === null ? `M${f1(x(p.fecha))} ${f1(y(p[clave]))}` : `H${f1(x(p.fecha))}V${f1(y(p[clave]))}`;
    antes = p[clave];
  }
  return d && `${d}H${f1(x(dias.at(-1).fecha))}`;
}
/** La línea de un valor de cada día. Donde faltan días de precio, se corta. */
function linea(clave, y) {
  return tramosDePrecio(dias.map((p) => ({ fecha: p.fecha, p: p[clave] })), Math.min(420, Math.round(W / 2)))
    .map((t) => t.map((p, i) => `${i ? 'L' : 'M'}${f1(x(p.fecha))} ${f1(y(p.p))}`).join('') + (t.length === 1 ? 'h.1' : '')).join('');
}
/** Los puntos de las compras, a su precio; con muchas, uno por mes. */
function compras() {
  const L = R.items.filter((c) => c.tipo !== 'venta' && c.fecha >= dias[0].fecha);
  return L.length > UMBRAL_POR_MES ? comprasPorMes(L) : L;
}

function dibujar() {
  if (!ventana.open || !paneles[0].host.clientWidth) return;
  dias = diasDelVistazo(R.items, S.historico, precioVigente(), hoyISO(), rango);
  if (dias.length < 2) { rango = 0; dias = diasDelVistazo(R.items, S.historico, precioVigente(), hoyISO(), 0); }
  if (dias.length < 2) { ventana.close(); return; }
  for (const b of ventana.querySelectorAll('.rangos button')) b.setAttribute('aria-pressed', String(Number(/** @type {HTMLElement} */ (b).dataset.r) === rango));
  const H = paneles[0].host.clientHeight, C = compras(), t0 = Date.parse(dias[0].fecha), t1 = Date.parse(dias.at(-1).fecha);
  W = paneles[0].host.clientWidth;
  const de = (k) => dias.map((d) => d[k]).filter((v) => v !== null), ajusta = (vs, aire = 0.1) => { const lo = Math.min(...vs), hi = Math.max(...vs), a = (hi - lo) * aire || hi * 0.02; return [lo - a, hi + a]; };
  const costo = ajusta(de('costo'), 0.16), sats = ajusta(de('sats'), 0.12), desdeCero = Math.min(...de('sats')) < sats[1] * 0.35;
  /** De dónde a dónde va cada uno. Lo que vale y los sats parten de cero; los sats de un mes, no: serían una raya. */
  const escala = { precio: ajusta([...de('precio'), ...de('costo'), ...C.map((c) => c.precio)]), valor: [0, Math.max(...de('valor'), ...de('inv')) * 1.08], costo, sats: desdeCero ? [0, sats[1]] : sats };
  const marcas = { precio: ticksPrecio(...escala.precio), valor: ticksDolares(escala.valor[1]), costo: ticksPrecio(...costo), sats: desdeCero ? ticksDolares(sats[1]) : ticksPrecio(...sats) };
  // El mismo margen en los cuatro: el día cae en la misma vertical arriba y abajo.
  const m = { t: 12, r: 16, b: 28, l: Math.max(...Object.entries(marcas).map(([k, v]) => margenCifras(v, k === 'sats' ? entero : usd0))) }, base = H - m.b;
  x = (f) => m.l + ((Date.parse(f) - t0) / (t1 - t0)) * (W - m.l - m.r);
  const eje = ejeTemporal(t0, t1, W, H, m), libro = vozLibro();
  for (const p of paneles) {
    const [lo, hi] = escala[p.k], y = (v) => m.t + (1 - (v - lo) / (hi - lo)) * (base - m.t), fin = f1(x(dias.at(-1).fecha)), cierra = (d) => `${d}L${fin} ${base}L${f1(m.l)} ${base}Z`;
    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><defs><linearGradient id="vz-g-${p.k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="${p.k === 'precio' ? 'ga-1' : 'va-1'}"/><stop offset="1" class="va-2"/></linearGradient></defs>${eje}`;
    for (const v of marcas[p.k]) if (y(v) > m.t + 4 && y(v) < base - 6) s += `<line class="v-rej" x1="${m.l}" x2="${W - m.r}" y1="${f1(y(v))}" y2="${f1(y(v))}"/><text class="g-t v-eje" x="${m.l - 10}" y="${f1(y(v) + 4)}" text-anchor="end">${p.k === 'sats' ? entero(v) : usd0(v)}</text>`;
    s += `<line class="v-base" x1="${m.l}" x2="${W - m.r}" y1="${base}" y2="${base}"/>`;
    const area = (d) => `<path class="vz-area" fill="url(#vz-g-${p.k})" d="${cierra(d)}"/>`;
    if (p.k === 'precio') {
      const d = linea('precio', y), r = C.length > 90 ? 3 : 4.2;
      s += `${d.indexOf('M', 1) < 0 ? area(d) : ''}<path class="g-prom" fill="none" d="${escalones('costo', y)}"/><path class="g-linea vz-precio" d="${d}"/>`;
      s += `<path class="g-compras" d="${C.map((c) => `M${f1(x(c.fecha) - r)} ${f1(y(c.precio))}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`).join('')}"/>`;
    } else if (p.k === 'valor') {
      const d = linea('valor', y);
      s += `${d.indexOf('M', 1) < 0 ? area(d) : ''}<path class="v-inv" d="${escalones('inv', y)}"/><path class="v-valor" d="${d}"/>`;
    } else {
      const d = escalones(p.k, y);
      s += `${p.k === 'sats' && desdeCero ? area(d) : ''}<path class="s-linea" d="${d}"/>`;
    }
    p.host.innerHTML = `${s}</svg><i class="vz-guia"></i>${p.k === 'valor' ? '<i class="vz-punto vz-puesto"></i>' : ''}<i class="vz-punto"></i>`;
    p.y = y;
    p.guia = p.host.querySelector('.vz-guia');
    p.guia.style.top = `${m.t}px`;
    p.guia.style.height = `${base - m.t}px`;
    [p.punto, p.otro] = [...p.host.querySelectorAll('.vz-punto')].reverse();
    p.titulo.textContent = libro ? p.suyo : p.mio;
  }
  marcar();
}
/** Todos marcan el mismo día: el que está bajo el ratón; si no, el fijado; si no, el último. */
function marcar(anuncia = false) {
  const ult = dias.length - 1, elegido = encima >= 0 || Boolean(fijo), i = encima >= 0 ? Math.min(encima, ult) : fijo ? indiceDe(dias, fijo) : ult, d = dias[i];
  const L = leerDia(dias, i, { elegido, libro: vozLibro(), rango }), px = x(d.fecha), pon = (el, v, y) => { el.hidden = v === null; if (v !== null) el.style.transform = `translate(${f1(px)}px,${f1(y(v))}px)`; };
  elDia.textContent = L.fecha;
  loQuePaso.textContent = L.paso;
  alHoy.toggleAttribute('data-ver', Boolean(fijo));
  alHoy.tabIndex = fijo ? 0 : -1;
  pasos[0].disabled = i === 0;
  pasos[1].disabled = i === ult;
  for (const p of paneles) {
    const [cifra, nota, extra = ''] = L.paneles[p.k];
    p.cifra.textContent = cifra;
    p.nota.textContent = nota;
    p.extra.textContent = extra;
    p.guia.hidden = !elegido;
    p.guia.style.transform = `translateX(${f1(px)}px)`;
    pon(p.punto, d[p.k], p.y);
    if (p.otro) pon(p.otro, d.inv, p.y);
    p.host.setAttribute('aria-label', `${p.titulo.textContent}: ${cifra}. ${nota}${extra ? `, ${extra}` : ''}.`);
    if (p.k === 'valor') p.extra.setAttribute('data-tono', L.tono);
  }
  if (anuncia) voz.textContent = L.frase;
}
/** Fija el día que está a `n` días con precio del que se lee; `Infinity` y `-Infinity`, los extremos. */
function mover(n) {
  const i = encima >= 0 ? encima : fijo ? indiceDe(dias, fijo) : dias.length - 1, j = Math.max(0, Math.min(dias.length - 1, i + n));
  encima = -1;
  fijo = j === dias.length - 1 ? '' : dias[j].fecha;
  marcar(true);
}
/** El día que hay bajo el ratón. */
function bajo(e) {
  const caja = /** @type {HTMLElement} */ (e.currentTarget).getBoundingClientRect(), a = x(dias[0].fecha), t = Math.max(0, Math.min(1, (e.clientX - caja.left - a) / (x(dias.at(-1).fecha) - a)));
  const t0 = Date.parse(dias[0].fecha);
  return indiceDe(dias, new Date(t0 + Math.round((t * (Date.parse(dias.at(-1).fecha) - t0)) / 864e5) * 864e5).toISOString().slice(0, 10));
}
for (const p of paneles) {
  p.host.addEventListener('pointermove', (e) => { const i = bajo(e); if (i !== encima) { encima = i; marcar(); } });
  // El que está marcado: el clic trae la posición redondeada y podía caer en el día de al lado.
  p.host.addEventListener('click', (e) => { const f = dias[encima >= 0 ? encima : bajo(e)].fecha; fijo = f === fijo ? '' : f; marcar(true); });
}
rejilla.addEventListener('pointerleave', () => { encima = -1; marcar(); });
for (const b of pasos) b.addEventListener('click', () => mover(Number(b.dataset.paso)));
alHoy.addEventListener('click', () => { mover(Infinity); pasos[0].focus(); });
ventana.querySelector('.rangos').addEventListener('click', (e) => {
  const b = /** @type {HTMLElement} */ (/** @type {Element} */ (e.target).closest('[data-r]'));
  if (b) { rango = Number(b.dataset.r); encima = -1; if (fijo && rango && fijo < new Date(Date.parse(hoyISO()) - rango * 864e5).toISOString().slice(0, 10)) fijo = ''; dibujar(); }
});
ventana.addEventListener('keydown', (e) => {
  const n = { ArrowLeft: -1, ArrowRight: 1, PageUp: -30, PageDown: 30, Home: -Infinity, End: Infinity }[e.key];
  if (!n || e.altKey || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  mover(n);
});
ventana.querySelector('.vz-cerrar').addEventListener('click', () => ventana.close());
ventana.addEventListener('close', () => {
  fijo = '';
  encima = -1;
  if (prestado) { const { mudar, v } = prestado; prestado = null; mudar(null); v.ve('portada', 1.3); }
});
let pide = 0;
new ResizeObserver(() => { if (!pide) pide = requestAnimationFrame(() => { pide = 0; dibujar(); prestado?.v.mide(); }); }).observe(rejilla);

/** El valle de la portada se muda a la franja. Sin 3D, o si está en la ventanita, se queda la foto. */
async function traerValle() {
  if (!ventana.open || prestado || !raiz.hasAttribute('data-tresd')) return;
  const { mudar } = await import('./paisaje-3d.js');
  if (!ventana.open || prestado) return;
  const v = mudar({ marco: valle, pie: () => 0, alApagar: () => { prestado = null; } });
  if (v) { prestado = { mudar, v }; v.ve('franja', 0.01); }
}
new MutationObserver(traerValle).observe(raiz, { attributeFilter: ['data-tresd'] }); // el valle termina de encenderse con la ventana ya abierta
/** Hay precio, compras o fecha nueva: se vuelve a dibujar con lo de ahora. */
export function actualizar() { dibujar(); }
export function abrir() {
  if (ventana.open) return;
  rango = S.rango ?? 365;
  ventana.showModal();
  dibujar();
  /** @type {HTMLElement} */ (ventana.querySelector('.rangos [aria-pressed="true"]') ?? $('vz-titulo')).focus({ preventScroll: true });
  traerValle();
}
