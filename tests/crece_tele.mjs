// (687) Con la tele encendida entra la compra que llega a 1 BTC: la cámara vuela hasta «Tú», dice la meta, la fiesta sale entera y solo después crece la montaña, con un fundido.
// Con el valle de verdad, sin pintar un píxel, y con un reloj parejo: cada cuadro son 50 ms, tarde lo que tarde.
// Y a la entrada, si el valle tarda, los renglones de debajo del saldo se van antes de que brote el letrero.
//   node tests/crece_tele.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, SIN_FUNCION, servidor } from './segunda_base.mjs';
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
  /** Lo que dice el letrero y dónde queda en la pantalla: el de la foto (lo último antes de ponerla) y el de la montaña nueva. @type {Record<string, any>} */
  const letreros = {};
  w.__letreros = letreros;
  const mira = () => {
    const c = document.querySelector('.v3-calco'), x = [raiz.dataset.tvVuela && `vuela:${raiz.dataset.tvVuela}`, raiz.dataset.fiestaHito && 'fiesta', c && (c.classList.contains('va') ? 'se funde' : 'foto encima'), w.__valle !== primero && 'nueva'].filter(Boolean).join(' + ') || 'en calma';
    if (l.at(-1) !== x) l.push(x);
    // A media obra llegan más avisos, como cuando entra el precio: no le quitan el reloj a la montaña que se está armando.
    if (l.includes('fiesta') && w.__valle === primero && !raiz.dataset.fiestaHito) document.dispatchEvent(new CustomEvent('libro:montana'));
    if (c && !w.__dura) w.__dura = getComputedStyle(c).transitionDuration;
    const t = w.__valle.tele;
    if (t.letrero?.en && (c ? !letreros.nuevo && Number(getComputedStyle(c).opacity) < 0.95 : w.__valle === primero)) letreros[c ? 'nuevo' : 'foto'] = { dice: t.letrero.dicho, quieto: t.letrero.quieto, en: [...w.__valle.proyecta('cima').slice(0, 2), ...t.caja] };
    requestAnimationFrame(mira);
  };
  mira();
};
/** Desde que se abre: si los renglones de debajo del saldo llegaron a leerse y si alguna vez se vieron a la vez que el letrero. Se desvanecen con 0.4 s de retraso, como en un aparato cargado. */
const NI_DOS_VECES = () => {
  const w = /** @type {any} */ (window), mira = () => {
    requestAnimationFrame(mira);
    const f = document.querySelector('#tv-fija > *') && document.querySelector('#tv-fija'), ve = f ? Number(getComputedStyle(f).opacity) : 0;
    if (f) /** @type {HTMLElement} */ (f).style.transitionDelay = '0.4s';
    if (ve > 0.9) w.__leidos = true;
    if (ve > 0.03 && w.__valle?.tele.letrero?.grupo.visible) w.__doble = ve;
  };
  mira();
};
const b = await chromium.launch(), s = await servidor('medio');
try {
  const { p, abrir, cerrar } = await pagina(b, s.url, { width: 1920, height: 1080, hora: 11, dia: DIA, config: { tresd: '3d' } });
  p.setDefaultTimeout(100_000);
  await p.addInitScript(SIN_FUNCION);
  await p.addInitScript(sinTarjeta);
  await p.addInitScript(appSinTarjeta);
  await p.addInitScript(RELOJ);
  await p.addInitScript(NI_DOS_VECES);
  await p.route('**/valle-3d.js*', async (r) => { await new Promise((ya) => { setTimeout(ya, 9000); }); await r.continue(); }); // un aparato lento: a los seis segundos la hora y el precio salen bajo el saldo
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
  assert.deepEqual(await p.evaluate(() => { const w = /** @type {any} */ (window); return [w.__leidos, w.__doble]; }), [true, undefined], 'la hora y el precio se van del cielo antes de que brote el letrero: nada se lee dos veces');
  // (816) El letrero está en el otro claro, porque había alguien detrás: la montaña nueva lo hereda, que en el fundido se ven los dos a la vez.
  await p.evaluate(async () => {
    const w = /** @type {any} */ (window), { tele } = await import(performance.getEntriesByType('resource').map((e) => e.name).find((n) => n.includes('/tresd.js')) ?? ''), v = w.__valle;
    tele.ir('plaza', 0.01);
    while (v.enPortada || v.tele.va < 1) await new Promise((ya) => requestAnimationFrame(ya));
    v.tele.actos();
    v.tele.mirones.mira();
    const [a, z] = v.tele.letrero.caja('a').map((/** @type {any} */ q) => q.toArray()), gente = v.tele.mirones.gente, antes = gente.splice(0, gente.length, { quien: 'alguien', x: (a[0] + z[0]) / 2, y: a[1], z: a[2] - 4, alto: 3, anda: 0 });
    w.__claro = v.tele.claro;
    gente.splice(0, 1, ...antes);
    tele.ir('portada', 0.01);
  });
  await p.waitForFunction(() => { const w = /** @type {any} */ (window), v = w.__valle; return w.__claro === 'b' && v.enPortada && v.tele.va === 1 && v.tele.letrero.puesto && v.tele.letrero.en?.claro === 'b'; });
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
  // En el fundido se ven las dos a la vez: tienen que caer en el mismo sitio y el letrero, decir lo mismo; si no, las letras se enciman.
  const { foto, nuevo } = await p.evaluate(() => /** @type {any} */ (window).__letreros), lejos = Math.max(...foto.en.map((/** @type {number} */ q, /** @type {number} */ i) => Math.abs(q - nuevo.en[i])));
  assert.ok(foto.quieto && foto.dice && foto.dice === nuevo.dice, `mientras se funden, los dos letreros dicen lo mismo: ${JSON.stringify([foto, nuevo])}`);
  assert.ok(lejos < 4, `y las dos montañas caen en el mismo sitio (${lejos.toFixed(1)} px)`);
  console.log(`en el fundido: «${nuevo.dice}», a ${lejos.toFixed(1)} px`);
  // El fundido dura lo suyo: una regla más fuerte lo dejaba en un cuarto de segundo, y al saldo también.
  assert.deepEqual(await p.evaluate(() => [/** @type {any} */ (window).__dura, ...['.escena > .saldo', '#tv-vuelo'].map((q) => getComputedStyle(/** @type {Element} */ (document.querySelector(q))).transitionDuration)]), ['1.6s', '0.9s', '1s']);
  await cerrar();
  console.log('crece_tele: bien');
} finally { await b.close(); s.parar(); }
