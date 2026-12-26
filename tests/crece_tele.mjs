// (687) Con la tele encendida entra la compra que llega a 1 BTC: la cámara vuela hasta «Tú», dice la meta, la fiesta sale entera y solo después crece la montaña, con un fundido.
// Con el valle de verdad, sin pintar un píxel, y con un reloj parejo: cada cuadro son 50 ms, tarde lo que tarde.
//   node tests/crece_tele.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const TIENE = 99_900_000, NUEVA = 125_000, META = 100_000_000, DIA = '2026-12-12';
const RELOJ = () => {
  const pide = window.requestAnimationFrame.bind(window), pon = window.setTimeout.bind(window), quita = window.clearTimeout.bind(window), cola = new Map(), t = () => k * 50;
  let k = 0, visto = -1, id = 1e9;
  performance.now = t;
  window.setTimeout = /** @type {any} */ ((/** @type {any} */ f, ms = 0, /** @type {any[]} */ ...a) => { if (ms < 40 || typeof f !== 'function') return pon(f, ms, ...a); cola.set(++id, [t() + ms, f, a]); return id; });
  window.clearTimeout = (i) => { cola.delete(i); quita(i); };
  window.requestAnimationFrame = (f) => pide((r) => { if (r !== visto) { visto = r; k++; for (const [i, [d, g, a]] of [...cola]) if (t() >= d && cola.delete(i)) g(...a); } f(t()); });
  const late = () => pide(() => { window.requestAnimationFrame(() => {}); late(); });
  late();
};
/** Apunta, cuadro a cuadro, lo que va cambiando: el vuelo, la fiesta, si la foto de la montaña vieja está encima y si la nueva ya está puesta. */
const APUNTA = () => {
  const w = /** @type {any} */ (window), raiz = document.documentElement, l = /** @type {string[]} */ ([]), primero = w.__valle;
  w.__pasos = l;
  const mira = () => {
    const c = document.querySelector('.v3-calco'), x = [raiz.dataset.tvVuela && `vuela:${raiz.dataset.tvVuela}`, raiz.dataset.fiestaHito && 'fiesta', c && (c.classList.contains('va') ? 'se funde' : 'foto encima'), w.__valle !== primero && 'nueva'].filter(Boolean).join(' + ') || 'en calma';
    if (l.at(-1) !== x) l.push(x);
    if (c && !w.__dura) w.__dura = getComputedStyle(c).transitionDuration;
    requestAnimationFrame(mira);
  };
  mira();
};
const b = await chromium.launch(), s = await servidor('medio');
try {
  const { p, abrir, cerrar } = await pagina(b, s.url, { width: 1920, height: 1080, hora: 11, dia: DIA, config: { tresd: '3d' } });
  p.setDefaultTimeout(100_000);
  await p.addInitScript(sinTarjeta);
  await p.addInitScript(appSinTarjeta);
  await p.addInitScript(RELOJ);
  let factor = 0, entro = false;
  await p.route('**/api/compras*', async (r) => {
    if (r.request().method() !== 'GET') return r.continue();
    const headers = { ...r.request().headers() };
    delete headers['if-none-match'];
    const q = await r.fetch({ headers }), l = await q.json(), items = Array.isArray(l) ? l : l.compras ?? l.items;
    factor ||= TIENE / items.reduce((/** @type {number} */ a, /** @type {any} */ c) => a + (c.tipo === 'venta' ? -c.sats : c.sats), 0);
    for (const c of items) c.sats = Math.max(1, Math.round(c.sats * factor));
    await r.fulfill({ response: q, json: l });
  });
  await p.route('**/api/fiesta*', async (r) => { const q = await r.fetch(), l = await q.json(); await r.fulfill({ response: q, json: entro ? { ...l, dia: DIA, hito: { id: 999, meta: META, rango: 'principal' } } : l }); });
  await p.route('**/tele-3d.js*', async (r) => { const q = await r.fetch(); await r.fulfill({ response: q, body: (await q.text()).replace('valle = suyo;', 'valle = window.__valle = suyo;') }); });
  await abrir('/#tv');
  await p.waitForFunction(() => /** @type {any} */ (window).__valle?.tele.letrero?.en);
  entro = true;
  await p.evaluate(APUNTA);
  await p.evaluate(async (sats) => {
    const m = performance.getEntriesByType('resource').map((r) => r.name).find((q) => q.includes('/datos.js')) ?? '';
    await fetch('/api/compras', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Libro': '1' }, body: JSON.stringify({ fecha: '2026-12-12', monto: 30, sats }) });
    await (await import(m)).actualizarSuave();
  }, Math.round(NUEVA / factor));
  await p.waitForFunction(() => { const l = /** @type {any} */ (window).__pasos; return l.includes('se funde + nueva') && l.at(-1) === 'nueva'; });
  const pasos = await p.evaluate(() => /** @type {any} */ (window).__pasos), cuando = (/** @type {string} */ q) => pasos.findIndex((/** @type {string} */ x) => x.includes(q)), ultima = (/** @type {string} */ q) => pasos.findLastIndex((/** @type {string} */ x) => x.includes(q));
  console.log(pasos.join(' → '));
  assert.ok(cuando('vuela:compra') >= 0 && cuando('vuela:meta') > cuando('vuela:compra'), 'la cámara va con «Tú» y después alza la mirada');
  assert.ok(cuando('fiesta') > cuando('vuela:compra') && ultima('fiesta') > ultima('vuela:'), 'la fiesta sale, y sigue cuando la cámara ya volvió: nadie la corta');
  assert.ok(cuando('foto encima') > ultima('fiesta') && cuando('nueva') > ultima('vuela:') && cuando('nueva') >= cuando('foto encima'), 'la montaña crece al final, con la foto de la vieja encima');
  assert.ok(await p.evaluate(() => /** @type {any} */ (window).__valle.tele.letrero.en && document.documentElement.dataset.tvDatos === 'prado'), 'y el letrero ya está plantado en la nueva');
  // El fundido dura lo suyo: una regla más fuerte lo dejaba en un cuarto de segundo, y al saldo también.
  assert.deepEqual(await p.evaluate(() => [/** @type {any} */ (window).__dura, ...['.escena > .saldo', '#tv-vuelo'].map((q) => getComputedStyle(/** @type {Element} */ (document.querySelector(q))).transitionDuration)]), ['1.6s', '0.9s', '1s']);
  await cerrar();
  console.log('crece_tele: bien');
} finally { await b.close(); s.parar(); }
