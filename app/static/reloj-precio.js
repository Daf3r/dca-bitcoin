// 591 · El reloj del precio: las últimas 24 horas dadas la vuelta, con el mediodía arriba, la medianoche abajo y el cielo de cada hora detrás.
// El reloj, el vallecito y el maquinista son una foto (valle3d/reloj.json); aquí van la línea, la manecilla y lo que se lee. Las velas se piden
// al servidor cuando la tarjeta se acerca (`/api/precio/horas`), y el precio de ahora es el de toda la app.
import { aparta, cuandoFue, giroDeHora, haciaCuando, vueltaDelPrecio } from './cuentas-vivas.js';
import { $, S, api, precioVigente } from './estado.js';
import { usd0 } from './lib.js';
import { seVe } from './vivas.js';

const caja = $('reloj-precio'), DENTRO = 58, FUERA = 88, FRESCO = 600, ESPERA = 300;
/** @type {{ velas: number[][], ts: number, fallo: number, estado: '' | 'pidiendo' | 'listo' | 'nada' }} */
const horas = { velas: [], ts: 0, fallo: 0, estado: '' };
let vuelta, elegido = -1, clave = '', giro = null;

export function pintarReloj() {
  if (!caja.firstChild) { monta(); seVe(caja, trae); setInterval(() => { if (caja.hasAttribute('data-visible') && !document.hidden) { trae(); pinta(); } }, 60_000); }
  pinta();
}

/** Se pregunta una vez y, si las velas vienen en camino, dos más. Un fallo espera cinco minutos. */
async function trae() {
  const t = Date.now() / 1000;
  if (horas.estado === 'pidiendo' || t - horas.ts < FRESCO || t - horas.fallo < ESPERA) return;
  horas.estado = 'pidiendo';
  for (const espera of [1200, 4000, 0]) {
    const j = await api('/api/precio/horas').catch(() => null);
    if (j?.velas.length && !j.cargando) { Object.assign(horas, { velas: j.velas, ts: Date.now() / 1000, estado: 'listo' }); break; }
    if (!j?.cargando || !espera) { Object.assign(horas, { fallo: Date.now() / 1000, estado: horas.velas.length ? 'listo' : 'nada' }); break; }
    await new Promise((ok) => setTimeout(ok, espera));
  }
  pinta();
}

function monta() {
  caja.className = 'viva rp';
  caja.innerHTML = `<div class="rp-cuerpo"><div><h2 id="t-reloj">El reloj del precio</h2>
    <p class="viva-v"><b id="rp-v"></b><span id="rp-k"></span></p>
    <dl class="rp-dos"><div><dt><i class="rp-alto" aria-hidden="true"></i>Lo más alto</dt><dd id="rp-alto"></dd></div><div><dt><i class="rp-bajo" aria-hidden="true"></i>Lo más bajo</dt><dd id="rp-bajo"></dd></div></dl>
    <p class="viva-t">Las últimas 24 horas, en hora de El Salvador: arriba el mediodía, abajo la medianoche. Más afuera, más caro.<span id="rp-h"></span></p></div>
    <div class="rp-escena"><i class="rp-foto"></i><svg viewBox="-199 -156 330 300" aria-hidden="true" focusable="false"><circle r="${DENTRO}" class="rp-guia"/><circle r="${FUERA}" class="rp-guia"/><path class="rp-banda"/><path class="rp-funda"/><path class="rp-linea"/><g class="rp-marcas"></g></svg>
    <i class="rp-mano"></i><svg viewBox="-199 -156 330 300" aria-hidden="true" focusable="false"><g class="rp-punto"><path/><circle r="4.6"/></g></svg>
    <div class="rp-dial" role="slider" tabindex="0" aria-label="El precio a cada hora" aria-valuemin="0"></div></div></div>`;
  const dial = caja.querySelector('.rp-dial');
  /** La hora que hay bajo el dedo; en el centro, la de ahora. */
  const bajo = (e) => {
    const c = dial.getBoundingClientRect(), x = e.clientX - c.left - c.width / 2, y = e.clientY - c.top - c.height / 2;
    if (!vuelta?.puntos.length) return;
    if (Math.hypot(x, y) < c.width * 0.2) { elige(-1); return; }
    const g = (Math.atan2(x, -y) * 180) / Math.PI, lejos = (p) => Math.abs(((giroDeHora(p.ts) - g + 540) % 360 + 360) % 360 - 180);
    elige(vuelta.puntos.reduce((a, p, i, l) => (lejos(p) < lejos(l[a]) ? i : a), 0));
  };
  dial.addEventListener('pointermove', bajo);
  dial.addEventListener('pointerdown', bajo);
  dial.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !dial.matches(':focus-visible')) elige(-1); });
  dial.addEventListener('blur', () => elige(-1));
  dial.addEventListener('keydown', (e) => {
    const n = vuelta?.puntos.length ?? 0, i = elegido < 0 ? n - 1 : elegido;
    const va = { ArrowRight: i + 1, ArrowUp: i + 1, ArrowLeft: i - 1, ArrowDown: i - 1, PageUp: i + 6, PageDown: i - 6, Home: 0, End: n - 1 }[e.key];
    if (e.key === 'Escape' && elegido >= 0) { e.stopPropagation(); elige(-1); return; }
    if (va === undefined || !n) return;
    e.preventDefault();
    elige(Math.max(0, Math.min(n - 1, va)));
  });
}
function elige(i) {
  if (vuelta && i === vuelta.puntos.length - 1) i = -1;
  if (i === elegido) return;
  elegido = i;
  lee(Date.now() / 1000);
}

const en = (g, r) => { const a = (g * Math.PI) / 180; return [Math.sin(a) * r, -Math.cos(a) * r]; };
const xy = (g, r) => en(g, r).map((v) => v.toFixed(1)).join(' ');

function pinta() {
  const ahora = Date.now() / 1000;
  vuelta = vueltaDelPrecio(horas.velas, ahora, precioVigente());
  const hay = vuelta.puntos.length && (vuelta.velas.length || horas.estado !== 'nada');
  caja.hidden = false;
  if (!hay && (horas.estado === 'nada' || S.errorPrecio)) {
    if (clave !== 'nada') { clave = 'nada'; caja.className = 'viva-renglon'; caja.innerHTML = '<p><b id="t-reloj">El reloj del precio.</b> Las últimas 24 horas no están disponibles ahora.</p>'; }
    return;
  }
  if (clave === 'nada') monta();
  const nueva = JSON.stringify([Math.floor(ahora / 60), vuelta.puntos.at(-1)?.precio, horas.ts, horas.estado]);
  if (nueva === clave) return;
  clave = nueva;
  if (elegido >= vuelta.puntos.length - 1) elegido = -1;
  const { puntos, alto, bajo, velas } = vuelta, r = (p) => (velas.length && alto.precio > bajo.precio ? DENTRO + ((p - bajo.precio) / (alto.precio - bajo.precio)) * (FUERA - DENTRO) : (DENTRO + FUERA) / 2);
  // La línea, de hora en hora y por el arco; donde falta una hora, se corta. La banda, entre lo más bajo y lo más alto de cada hora.
  let d = '', banda = '', borde = [];
  const cierra = () => { if (borde.length) banda += `M${borde.map(([g, a]) => xy(g, r(a))).join('L')}L${borde.reverse().map(([g, , b]) => xy(g, r(b))).join('L')}Z`; borde = []; };
  puntos.forEach((p, i) => {
    const q = puntos[i - 1], g = giroDeHora(p.ts);
    if (!q || p.corta) { cierra(); d += `M${xy(g, r(p.precio))}`; borde.push([g, p.precio, p.precio]); return; }
    let g0 = giroDeHora(q.ts);
    if (g0 > g) g0 -= 360;
    for (let k = 1; k <= 4; k++) d += `L${xy(g0 + ((g - g0) * k) / 4, r(q.precio + ((p.precio - q.precio) * k) / 4))}`;
    const v = velas.find(([t]) => t === Math.floor(q.ts / 3600) * 3600);
    if (v) borde.push([(g0 + g) / 2, Math.max(v[3], q.precio, p.precio), Math.min(v[2], q.precio, p.precio)]);
    if (!puntos[i + 1] || puntos[i + 1].corta) borde.push([g, p.precio, p.precio]);
  });
  cierra();
  caja.querySelector('.rp-banda').setAttribute('d', velas.length ? banda : '');
  for (const c of ['.rp-funda', '.rp-linea']) caja.querySelector(c).setAttribute('d', velas.length ? d : '');
  // ▲ y ▼, siempre derechos, como en el texto: uno por fuera de la línea y el otro por dentro. Si caen bajo la manecilla, se corren unos grados.
  const marca = (p, s) => {
    const [x, y] = en(aparta(giroDeHora(p.ts + (p.ahora ? 0 : 1800)), giroDeHora(ahora)), r(p.precio) + s * 9);
    return `<path d="M${x.toFixed(1)} ${(y - s * 4.4).toFixed(1)}l4.4 ${s * 7.6}h-8.8Z"/>`;
  };
  caja.querySelector('.rp-marcas').innerHTML = velas.length ? marca(alto, 1) + marca(bajo, -1) : '';
  caja.toggleAttribute('data-listo', velas.length > 0);
  const dice = (p) => (p ? `${usd0(p.precio)}, ${p.ahora ? 'ahora' : haciaCuando(p.ts, ahora)}` : '…');
  $('rp-alto').textContent = velas.length ? dice(alto) : '…';
  $('rp-bajo').textContent = velas.length ? dice(bajo) : '…';
  $('rp-h').textContent = vuelta.huecos ? ' Donde se corta, falta el dato de esa hora.' : '';
  // La manecilla sigue siempre hacia delante, también al pasar la medianoche.
  const { h } = { h: (giroDeHora(ahora) + 180) / 15 }, meta = giroDeHora(ahora);
  giro = giro === null ? meta : meta + 360 * Math.round((giro - meta) / 360);
  caja.style.setProperty('--g', `${giro.toFixed(2)}deg`);
  caja.dataset.astro = h >= 5.5 && h < 18 ? 'sol' : 'luna';
  caja.radio = r;
  lee(ahora);
}

/** Lo que se lee: el precio de ahora o el de la hora elegida, y su punto en la línea. */
function lee(ahora) {
  const { puntos } = vuelta, ultimo = puntos.length - 1, i = elegido < 0 ? ultimo : elegido, p = puntos[i], dial = caja.querySelector('.rp-dial');
  if (!p) { $('rp-v').textContent = '…'; $('rp-k').textContent = ''; return; }
  const cuando = p.ahora ? `ahora, ${cuandoFue(p.ts, ahora, true)}` : cuandoFue(p.ts, ahora);
  $('rp-v').textContent = usd0(p.precio);
  $('rp-k').textContent = cuando;
  dial.setAttribute('aria-valuemax', String(ultimo));
  dial.setAttribute('aria-valuenow', String(i));
  dial.setAttribute('aria-valuetext', `${usd0(p.precio)}, ${cuando}`);
  const g = giroDeHora(p.ts), [x, y] = en(g, caja.radio(p.precio)), punto = caja.querySelector('.rp-punto');
  punto.querySelector('circle').setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
  punto.querySelector('path').setAttribute('d', elegido < 0 ? '' : `M${xy(g, 48)}L${xy(g, 100)}`);
}
