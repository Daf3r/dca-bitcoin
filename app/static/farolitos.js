// 592 · Los farolitos del lago: cada compra, un farolito en su estaca. Más alto si BTC vale hoy más que el día en que se hizo y más bajo si vale
// menos; la cuerda marca el precio de ese día. Todos del mismo color. «Resultado» dice cómo va el libro entero; esto, compra por compra.
// El fondo, los farolitos y la orilla son fotos (valle3d/farolitos.json). Los farolitos se reparten en un lienzo: 200 caben igual que 10.
import { abrirComprobante } from './comprobante.js';
import { farolitos } from './cuentas-vivas.js';
import { $, R, S, traer } from './estado.js';
import { entero, fechaCorta, fechaLarga, pct, usd0 } from './lib.js';
import { seVe } from './vivas.js';

const caja = $('farolitos'), PASO = 5; // al menos 5 px entre uno y otro: si no caben, se juntan
/** @type {HTMLImageElement | null} */
let pieza = null;
let lago = null, sitios = [], elegido = -1, clave = '', leidas = null, ancho = 0, montada = false;
const mes = (f) => fechaLarga(f).replace(/^\d+ /, ''), redondo = (c) => `${c > 0 ? '+' : c < 0 ? '−' : ''}${entero(Math.abs(Math.round(c)))} %`;

export function pintarFarolitos() {
  if (!R.items?.some((c) => c.tipo !== 'venta')) { caja.hidden = true; return; }
  caja.hidden = false;
  if (!S.precio) {
    if (clave !== 'nada') { clave = 'nada'; montada = false; caja.className = 'viva-renglon'; caja.innerHTML = '<p><b id="t-farolitos">Los farolitos del lago.</b> Sin el precio de BTC no se sabe a qué altura va cada uno.</p>'; }
    return;
  }
  if (!montada) monta();
  pinta();
}

function monta() {
  montada = true;
  elegido = -1;
  caja.className = 'viva fl';
  caja.innerHTML = `<h2 id="t-farolitos">Los farolitos del lago</h2>
    <p class="viva-v"><b id="fl-v"></b><span id="fl-k"></span></p><p class="viva-t" id="fl-t"></p>
    <div class="fl-escena"><i class="fl-fondo"></i><i class="fl-cuerda"></i><canvas aria-hidden="true"></canvas><canvas class="fl-luz" aria-hidden="true"></canvas><canvas class="fl-luz" aria-hidden="true"></canvas>
      <i class="fl-orilla"></i><i class="fl-elegido"></i><span class="fl-regla" aria-hidden="true"></span><span class="fl-regla" aria-hidden="true"></span><span class="fl-regla" aria-hidden="true"></span>
      <div class="fl-mando" role="slider" tabindex="0" aria-label="Los farolitos, uno por uno" aria-valuemin="1"></div></div>
    <p class="fl-fechas" aria-hidden="true"><span></span><span></span></p>
    <div class="fl-lee"><p id="fl-lee"></p><button class="enlace" type="button" id="fl-abre"></button></div>`;
  const mando = caja.querySelector('.fl-mando');
  /** El farolito más cerca del dedo: cuenta más la distancia a lo ancho, que es donde se apunta. */
  const toca = (e) => {
    const c = mando.getBoundingClientRect(), x = e.clientX - c.left, y = e.clientY - c.top, lejos = (s) => Math.hypot(s.x - x, (s.y - y) * 0.35);
    if (sitios.length) elige(sitios.reduce((a, s, i) => (lejos(s) < lejos(sitios[a]) ? i : a), 0));
  };
  mando.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons) toca(e); });
  mando.addEventListener('pointerdown', toca);
  mando.addEventListener('keydown', (e) => {
    const n = sitios.length, i = elegido < 0 ? n - 1 : elegido, primera = elegido < 0;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abre(); return; }
    const va = { ArrowRight: primera ? i : i + 1, ArrowUp: primera ? i : i + 1, ArrowLeft: i - 1, ArrowDown: i - 1, PageUp: i + 10, PageDown: i - 10, Home: 0, End: n - 1 }[e.key];
    if (va === undefined || !n) return;
    e.preventDefault();
    elige(Math.max(0, Math.min(n - 1, va)));
  });
  $('fl-abre').addEventListener('click', abre);
  seVe(caja, () => {
    if (pieza) return;
    pieza = new Image();
    pieza.onload = dibuja;
    const u = new URL('./foto-farolito.webp', import.meta.url);
    u.search = new URL(import.meta.url).search;
    pieza.src = u.href;
  });
  new ResizeObserver((a) => { const w = Math.round(a.at(-1).contentRect.width); if (w && w !== ancho && montada) requestAnimationFrame(() => { ancho = w; pinta(); }); }).observe(caja.querySelector('.fl-escena'));
}

/** Lo que dice la tarjeta y a qué altura va cada uno. */
function pinta() {
  const escena = caja.querySelector('.fl-escena');
  ancho ||= escena.clientWidth;
  if (!ancho) return; // aún no se ve: el observador avisa
  const nueva = `${S.precio} ${ancho} ${escena.clientHeight}`;
  if (nueva === clave && R.items === leidas) return;
  clave = nueva;
  leidas = R.items;
  const letra = Number.parseFloat(getComputedStyle(escena).fontSize), v = farolitos(R.items, S.precio, Math.floor((ancho - letra * 4.5) / PASO)), una = v.compras === 1, igual = v.compras - v.mas - v.menos;
  $('fl-v').textContent = `${entero(v.mas)} de ${entero(v.compras)}`;
  $('fl-k').textContent = una ? 'compra vale hoy más que el día en que se hizo' : 'compras valen hoy más que el día en que se hicieron';
  $('fl-t').textContent = `${v.junta ? `Cada farolito junta las compras de ${v.junta}` : 'Cada farolito es una compra'}. La cuerda es su precio de ese día: por encima, hoy vale más; por debajo, menos.${igual ? ` ${igual === 1 ? 'Una está' : `${entero(igual)} están`} en la cuerda.` : ''}`;
  const alto = escena.clientHeight, arriba = alto * 0.11, abajo = alto * 0.6, en = (a) => abajo + (arriba - abajo) * a, n = v.luces.length;
  caja.style.setProperty('--cuerda', `${en(v.cuerda).toFixed(1)}px`);
  // La regla: lo más alto, el cero y lo más bajo. Si quedan muy juntos, manda el cero. Los farolitos empiezan donde acaba.
  const reglas = /** @type {NodeListOf<HTMLElement>} */ (caja.querySelectorAll('.fl-regla'));
  [[v.arriba, 1, v.mas], [0, v.cuerda, 1], [v.abajo, 0, v.menos]].forEach(([c, a, hay], i) => {
    reglas[i].textContent = redondo(c);
    reglas[i].hidden = !hay || (i !== 1 && Math.abs(en(a) - en(v.cuerda)) < letra * 1.6);
    reglas[i].style.top = `${en(a).toFixed(1)}px`;
  });
  const orilla = 14 + Math.max(...[...reglas].map((e) => e.offsetWidth)), w = ancho - orilla - 14;
  const talla = Math.max(13, Math.min(46, alto * 0.13, (w / n) * 1.5));
  sitios = v.luces.map((l, i) => ({ ...l, x: orilla + (w * (i + 0.5)) / n, y: en(l.alto), fila: (i * 7) % 3 }));
  lago = { alto, talla, junta: v.junta };
  if (elegido >= n) elegido = -1;
  const [de, a] = caja.querySelectorAll('.fl-fechas span');
  de.textContent = n > 1 ? mes(v.luces[0].desde) : '';
  a.textContent = mes(v.luces[n - 1].hasta);
  caja.querySelector('.fl-mando').setAttribute('aria-valuemax', String(n));
  dibuja();
  elige(elegido, true);
}

/** Los tres lienzos: las estacas con sus farolitos, y el resplandor de cada mitad, que titila por turnos. */
function dibuja() {
  if (!pieza?.complete || !lago) return;
  const { alto, talla } = lago, k = Math.min(2, devicePixelRatio || 1), h = talla * 1.5, estaca = talla * 0.2;
  const lienzos = [...caja.querySelectorAll('canvas')].map((c) => { c.width = ancho * k; c.height = alto * k; const g = c.getContext('2d'); g.scale(k, k); return g; });
  const [g, ...luz] = lienzos, brilla = (l, x, y, r, a) => { const d = l.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, `rgba(255, 196, 96, ${a})`); d.addColorStop(0.35, `rgba(255, 170, 70, ${a * 0.4})`); d.addColorStop(1, 'rgba(255, 150, 60, 0)'); l.fillStyle = d; l.fillRect(x - r, y - r, r * 2, r * 2); };
  sitios.forEach((s, i) => { s.i = i; });
  for (const s of [...sitios].sort((a, b) => a.fila - b.fila)) {
    const pie = alto * (0.78 + s.fila * 0.055), l = luz[s.i % 2];
    // Su reflejo: una estela que se apaga hacia la orilla.
    const r = g.createLinearGradient(0, pie, 0, pie + talla * 1.9);
    r.addColorStop(0, 'rgba(255, 190, 96, .5)'); r.addColorStop(1, 'rgba(255, 170, 80, 0)');
    g.fillStyle = r;
    for (let j = 0; j < 6; j++) { const y = pie + talla * (0.1 + j * 0.3), a = talla * (0.34 - j * 0.03) * (j % 2 ? 0.8 : 1); g.beginPath(); g.ellipse(s.x + (j % 2 ? 1 : -1) * talla * 0.04, y, a, talla * 0.07, 0, 0, 7); g.fill(); }
    g.drawImage(pieza, 120, 0, 24, 120, s.x - estaca / 2, s.y + h * 0.3, estaca, pie - s.y - h * 0.3);
    g.drawImage(pieza, 0, 0, 120, 180, s.x - talla / 2, s.y - h / 2, talla, h);
    brilla(l, s.x, s.y, talla * 1.5, sitios.length > 90 ? 0.34 : 0.55);
  }
  caja.dataset.listo = '';
}

/** Lo que se lee del farolito elegido y a dónde lleva. */
function elige(i, otraVez = false) {
  if (i === elegido && !otraVez) return;
  elegido = i;
  const s = sitios[i < 0 ? sitios.length - 1 : i], mando = caja.querySelector('.fl-mando'), boton = $('fl-abre'), marca = caja.querySelector('.fl-elegido');
  if (!s) return;
  const n = s.ids.length, hoy = Math.abs(s.cambio) < 0.05 ? 'hoy vale lo mismo' : `hoy ${pct(s.cambio)}`;
  const texto = n > 1 ? `${s.desde === s.hasta ? '' : `${s.desde.slice(0, 4) === s.hasta.slice(0, 4) ? fechaCorta(s.desde) : fechaLarga(s.desde)} a `}${fechaLarga(s.hasta)} · ${entero(n)} compras, ${entero(s.sats)} sats a ${usd0(s.precio)} de promedio · ${hoy}` : `${fechaLarga(s.desde)} · ${entero(s.sats)} sats a ${usd0(s.precio)} · ${hoy}`;
  mando.setAttribute('aria-valuenow', String((i < 0 ? sitios.length - 1 : i) + 1));
  mando.setAttribute('aria-valuetext', texto);
  $('fl-lee').textContent = i < 0 ? `Toca un farolito para ver ${lago.junta ? 'sus compras' : 'su compra'}.` : texto;
  boton.hidden = i < 0;
  boton.textContent = n > 1 ? 'Ver esas compras' : 'Comprobante';
  marca.hidden = i < 0;
  marca.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px)`;
  marca.style.setProperty('--talla', `${Math.max(34, lago.talla * 1.25).toFixed(1)}px`);
}
function abre() {
  const s = sitios[elegido < 0 ? sitios.length - 1 : elegido];
  if (!s) return;
  if (s.ids.length > 1) traer('reportes').then((m) => m.abrirPeriodo(s, null, 'fl-abre')).catch(() => {});
  else abrirComprobante(`c${s.ids[0]}`);
}
