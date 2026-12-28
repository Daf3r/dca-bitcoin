// (Campamento 442) El panel del precio: al tocar «1 BTC», su camino por periodos, frente a tu costo promedio, y un cambio de dólares a
// sats. Solo informa. Usa los cierres diarios que el libro ya tiene y el precio en vivo: no pide nada nuevo. Se descarga al abrirlo.
import { $, R, S, avisoPrecio, vozLibro } from './estado.js';
import { btc, entero, fechaCorta, fechaLarga, haceCuanto, hora, hoyISO, leerMonto, leerPrecio, leerSats, pct, serieGrafico, sumarDias, usdMovimiento, usd0, variacionDelDia } from './lib.js';
import { ico } from './iconos.js';
import { irAPestana } from './pestanas.js';
import { seleccionarVista } from './mercado.js';

const panel = $('d-precio'), graf = $('dpr-graf'), rangos = $('dpr-rangos'), dolares = $('dpr-usd'), sats = $('dpr-sats');
const ALTO = 176, PIE = 22, TECHO = 26;
const FRASE = { 7: 'en 7 días', 30: 'en 30 días', 365: 'en un año' };
let dias = 30, puntos = [], sitio = [], visto = -1, manda = 'usd';

const corte = () => (dias ? sumarDias(hoyISO(), -dias) : '');
/** El periodo elegido, con el precio en vivo al final. */
function leer() {
  const todo = serieGrafico(S.historico, S.precio);
  puntos = todo.filter((d) => d.fecha >= corte());
  if (puntos.length < 2) puntos = todo.slice(-2);
  return todo;
}

function dibujar(entra) {
  const todo = leer();
  // «Todo» solo si el libro guarda más de un año de cierres.
  rangos.lastElementChild.hidden = !(todo.length && todo[0].fecha < sumarDias(hoyISO(), -400));
  graf.hidden = puntos.length < 2;
  $('dpr-vacio').hidden = !graf.hidden;
  if (graf.hidden) { $('dpr-lee').hidden = true; return; }
  $('dpr-lee').hidden = false;
  const W = Math.max(240, Math.round(graf.clientWidth));
  let alto = 0, bajo = 0;
  puntos.forEach((d, i) => { if (d.p > puntos[alto].p) alto = i; if (d.p < puntos[bajo].p) bajo = i; });
  let min = puntos[bajo].p, max = puntos[alto].p;
  const tramo = Math.max(max - min, max * 0.004), costo = R.promedio;
  // Tu costo entra en el dibujo si no aplasta la línea; si queda lejos, lo dice la frase de abajo.
  const conCosto = costo > 0 && Math.max(max, costo) - Math.min(min, costo) <= tramo * 2.4;
  if (conCosto) { min = Math.min(min, costo); max = Math.max(max, costo); }
  const y = (p) => TECHO + (ALTO - PIE - 14 - TECHO) * (1 - (p - min) / Math.max(max - min, max * 0.004));
  const x = (i) => 6 + (W - 16) * i / (puntos.length - 1);
  sitio = puntos.map((d, i) => [x(i), y(d.p)]);
  const n1 = (v) => v.toFixed(1), d = sitio.map(([a, b], i) => `${i ? 'L' : 'M'}${n1(a)} ${n1(b)}`).join('');
  const [ux, uy] = sitio.at(-1), dia = new Map(puntos.map((q, i) => [q.fecha, i]));
  const compras = R.items.filter((c) => c.sats > 0 && c.tipo !== 'venta' && dia.has(c.fecha));
  const lado = (i) => (i < puntos.length * 0.2 ? 'start' : i > puntos.length * 0.8 ? 'end' : 'middle');
  const marca = (i, sube) => `<text x="${n1(Math.min(W - 6, Math.max(6, sitio[i][0])))}" y="${n1(sitio[i][1] + (sube ? -9 : 18))}" text-anchor="${lado(i)}">${usd0(puntos[i].p)}</text>`;
  const yc = y(costo);
  const lejos = (i) => ux - sitio[i][0] > 40; // el de hoy ya se lee arriba, en grande
  graf.querySelector('svg')?.remove();
  graf.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 ${W} ${ALTO}" aria-hidden="true" focusable="false">
    <defs><linearGradient id="dpr-luz" x2="0" y2="1"><stop class="dpr-l1"/><stop class="dpr-l2" offset="1"/></linearGradient></defs>
    <g class="dpr-sube"><path class="dpr-area" fill="url(#dpr-luz)" d="M0 ${ALTO}V${n1(sitio[0][1])}L${d.slice(1)}H${W}V${ALTO}Z"/><path class="dpr-linea" d="${d}"/></g>
    ${conCosto ? `<path class="dpr-costo" d="M6 ${n1(yc)}H${W - 6}"/>` : ''}
    ${compras.length <= 80 ? `<g class="dpr-compras">${compras.map((c) => { const [cx, cy] = sitio[dia.get(c.fecha)]; return `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${compras.length > 12 ? 2.3 : 4.6}"/>`; }).join('')}</g>` : ''}
    <g class="dpr-txt">${lejos(alto) ? marca(alto, true) : ''}${bajo !== alto && lejos(bajo) ? marca(bajo, false) : ''}${conCosto && Math.min(Math.abs(yc - sitio[alto][1]), Math.abs(yc - sitio[bajo][1])) > 20 ? `<text class="dpr-tc" x="8" y="${n1(yc - 6)}">${vozLibro() ? 'Costo del libro' : 'Tu costo'}</text>` : ''}
      <text class="dpr-eje" x="6" y="${ALTO - 5}">${fechaCorta(puntos[0].fecha)}</text><text class="dpr-eje" x="${W - 6}" y="${ALTO - 5}" text-anchor="end">hoy</text></g>
    <circle class="dpr-halo" cx="${n1(ux)}" cy="${n1(uy)}" r="9"/><circle class="dpr-hoy" cx="${n1(ux)}" cy="${n1(uy)}" r="4.5"/>
    <g class="dpr-mira"><path d="M0 8V${ALTO - PIE}"/><circle r="5"/></g></svg>`);
  if (entra) { delete graf.dataset.entra; void graf.offsetWidth; graf.dataset.entra = ''; }
  graf.setAttribute('aria-valuemax', String(puntos.length - 1));
  mirar(-1);
}

/** Lo que se lee sobre el gráfico: el periodo entero o el día señalado (`i`). */
function mirar(i) {
  visto = i;
  const k = i < 0 ? puntos.length - 1 : i, d = puntos[k], cambio = (d.p / puntos[0].p - 1) * 100;
  const $v = $('dpr-dia'), $t = $('dpr-cambio');
  $v.textContent = i < 0 ? 'Cambio' : usd0(d.p);
  const tono = Math.abs(cambio) < 0.05 ? '' : cambio > 0 ? 'sube' : 'baja';
  $t.dataset.tono = tono;
  $t.innerHTML = tono && i < 0 ? ico(tono) : '';
  $t.append(i < 0 ? `${pct(cambio)} ${FRASE[dias] ?? `desde ${fechaCorta(puntos[0].fecha)} ${puntos[0].fecha.slice(0, 4)}`}` : d.vivo ? 'ahora' : fechaLarga(d.fecha));
  graf.toggleAttribute('data-mira', i >= 0);
  if (i >= 0) {
    const g = graf.querySelector('.dpr-mira');
    g.style.transform = `translateX(${sitio[k][0]}px)`;
    g.lastElementChild.style.transform = `translateY(${sitio[k][1]}px)`;
  }
  graf.setAttribute('aria-valuenow', String(k));
  graf.setAttribute('aria-valuetext', `${d.vivo ? 'Ahora' : fechaLarga(d.fecha)}: ${usd0(d.p)}`);
}

/** El cambio: manda el campo que se escribió; el otro lo sigue, también cuando se mueve el precio. */
function cambiar() {
  if (!S.precio) return;
  const enUsd = manda === 'usd', campo = enUsd ? dolares : sats;
  // El importe admite la coma decimal y fracciones de centavo. Para miles agrupados se usa la misma lectura que en Precio.
  const v = enUsd ? leerMonto(campo.value) || leerPrecio(campo.value) : leerSats(campo.value);
  const n = enUsd ? Math.round(v / S.precio * 1e8) : v;
  if (enUsd) sats.value = v ? entero(n) : '';
  else dolares.value = v ? usdMovimiento(v * S.precio / 1e8).slice(1) : '';
  for (const entrada of [sats, dolares]) entrada.removeAttribute('aria-invalid');
  const invalido = campo.value.trim() && !v;
  if (invalido) campo.setAttribute('aria-invalid', 'true');
  const aviso = invalido ? enUsd ? 'Escribe un importe positivo, por ejemplo 1,50.' : 'Escribe un número entero de sats, por ejemplo 1,500.' : '';
  if ($('dpr-error').textContent !== aviso) $('dpr-error').textContent = aviso;
  $('dpr-btc').textContent = n ? `${btc(n)} BTC` : '';
  for (const b of $('dpr-rapidos').children) b.setAttribute('aria-pressed', String(enUsd && v === Number(b.dataset.usd)));
}

function cifras() {
  const aviso = avisoPrecio(), hay = Boolean(S.precio), libro = vozLibro(), costo = R.promedio;
  $('dpr-v').textContent = hay ? usd0(S.precio) : '—';
  $('dpr-fuente').textContent = !hay ? 'El precio no ha llegado' : aviso ? `${aviso} · ${hora(S.precioTs)}` : `${S.fuente} · ${haceCuanto(S.precioTs).replaceAll(' ', '\u00a0')}`;
  panel.toggleAttribute('data-vivo', hay && !aviso);
  // (695) Cuánto cambió desde ayer: antes iba en la portada, junto al precio.
  const v = hay && !aviso ? variacionDelDia(S.historico, S.precio) : null, tono = !v || Math.abs(v.pct) < 0.05 ? '' : v.pct > 0 ? 'sube' : 'baja', ayer = $('dpr-ayer');
  ayer.hidden = !v;
  ayer.dataset.tono = tono;
  ayer.innerHTML = tono ? ico(tono) : '';
  if (v) ayer.append(tono ? `${pct(v.pct)} desde ayer` : 'Igual que ayer');
  $('dpr-tu').hidden = !(hay && costo > 0);
  if (hay && costo > 0) {
    const c = (S.precio / costo - 1) * 100;
    $('dpr-tu-k').textContent = libro ? 'Costo promedio del libro' : 'Tu costo promedio';
    $('dpr-tu-v').textContent = usd0(costo);
    $('dpr-tu-t').textContent = Math.abs(c) < 0.05 ? 'BTC está igual.' : `BTC está ${Math.abs(c).toFixed(1)}% por ${c > 0 ? 'encima' : 'debajo'}.`;
  }
  $('dpr-cambia').hidden = !hay;
}

/** Con el panel abierto, cada precio nuevo mueve la cifra, la punta de la línea y el cambio (si no se está señalando un día). */
export function refrescar() {
  if (!panel.open) return;
  cifras(); cambiar();
  if (visto < 0) dibujar(false);
}

function colocar() {
  // Nace de la etiqueta del precio: su misma esquina, sin salirse de la pantalla (en el teléfono es una hoja y manda el CSS). La del letrero está abajo (697): si no cabe
  // hacia abajo, se apoya en el pie de la pantalla y crece hacia arriba, aunque al cambiar de periodo tenga un renglón más.
  const r = $('cotizacion').getBoundingClientRect(), ancho = panel.offsetWidth || 432, { clientWidth: w, clientHeight: h } = document.documentElement, y = Math.max(12, r.top - 6), cabe = y + panel.offsetHeight + 40 <= h;
  panel.style.setProperty('--dpr-x', `${Math.round(Math.max(16, Math.min(r.left - 6, w - ancho - 16)))}px`);
  panel.style.setProperty('--dpr-y', cabe ? `${Math.round(y)}px` : 'auto');
  panel.style.setProperty('--dpr-b', cabe ? 'auto' : '16px');
}

export function abrir() {
  if (panel.open) return;
  if (!dolares.value && !sats.value) { manda = 'usd'; dolares.value = '20'; }
  cifras();
  panel.showModal();
  dibujar(true); cambiar();
  colocar();
}

rangos.addEventListener('click', (e) => {
  const b = e.target.closest('[data-dias]');
  if (!b) return;
  dias = Number(b.dataset.dias);
  for (const x of rangos.children) x.setAttribute('aria-pressed', String(x === b));
  dibujar(true);
});
const cerca = (e) => { const r = graf.getBoundingClientRect(), f = (e.clientX - r.left - 6) / (r.width - 16); mirar(Math.max(0, Math.min(puntos.length - 1, Math.round(f * (puntos.length - 1))))); };
graf.addEventListener('pointermove', cerca);
graf.addEventListener('pointerdown', cerca);
graf.addEventListener('pointerleave', () => mirar(-1));
graf.addEventListener('pointercancel', () => mirar(-1));
graf.addEventListener('blur', () => mirar(-1));
graf.addEventListener('keydown', (e) => {
  const ult = puntos.length - 1, k = visto < 0 ? ult : visto, salto = Math.max(1, Math.round(puntos.length / 12));
  const a = { ArrowLeft: k - 1, ArrowDown: k - 1, ArrowRight: k + 1, ArrowUp: k + 1, PageDown: k - salto, PageUp: k + salto, Home: 0, End: ult }[e.key];
  if (a == null) return;
  e.preventDefault();
  mirar(Math.max(0, Math.min(ult, a)));
});
dolares.addEventListener('input', () => { manda = 'usd'; cambiar(); });
sats.addEventListener('input', () => { manda = 'sats'; cambiar(); });
// Al salir de un campo, la cifra queda con sus comas.
sats.addEventListener('change', () => { const v = leerSats(sats.value); if (v) sats.value = entero(v); });
$('dpr-rapidos').addEventListener('click', (e) => {
  const b = e.target.closest('[data-usd]');
  if (!b) return;
  manda = 'usd'; dolares.value = b.dataset.usd; cambiar();
});
$('dpr-ver').addEventListener('click', () => {
  panel.close();
  irAPestana('graficos', { desplazar: false });
  if ($('principal').dataset.vista !== 'precio') seleccionarVista('precio', false);
  const titulo = $('t-mercado');
  titulo.focus({ preventScroll: true });
  titulo.scrollIntoView({ block: 'start', behavior: 'instant' });
});
$('dpr-cerrar').addEventListener('click', () => panel.close());
panel.addEventListener('click', ({ target, clientX: x, clientY: y }) => {
  if (target !== panel) return;
  const r = panel.getBoundingClientRect();
  if (x < r.left || x > r.right || y < r.top || y > r.bottom) panel.close();
});
// El ancho del gráfico puede no cambiar al estrechar la ventana. Y sin cierres ni siquiera se ve.
let ancho = 0, ajuste = 0, trazar = false;
function ajustarPanel() {
  if (ajuste || !panel.open) return;
  ajuste = requestAnimationFrame(() => {
    ajuste = 0;
    if (panel.open && trazar) dibujar(false);
    trazar = false;
    if (panel.open) colocar();
  });
}
const medidas = new ResizeObserver((avisos) => {
  for (const a of avisos) {
    if (a.target !== graf || !a.contentRect.width) continue;
    const w = Math.round(a.contentRect.width);
    if (ancho && w !== ancho) trazar = true;
    ancho = w;
  }
  ajustarPanel();
});
medidas.observe(graf);
medidas.observe(panel);
window.addEventListener('resize', ajustarPanel);
