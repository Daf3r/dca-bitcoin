// (656) «Mapa», en «Tu cuenta» → Apariencia: una tarjeta por mapa; al elegir otro, las nubes se cierran, la página cambia debajo y se abren. La elección va en
// una cookie de este aparato y nada más; las fotos llevan la dirección de su mapa; con «Ninguno», directo; si la red falla, no se mueve nada.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { LISTOS } from '../app/static/mapa.js';
import { pagina, servidor } from './segunda_base.mjs';

const b = await chromium.launch(), s = await servidor('anio');
const abreApariencia = async (/** @type {any} */ p) => { await p.click('#cuenta-btn'); await p.click('[data-grupo="apariencia"]'); await p.waitForSelector('#dc-mapa button'); };
const version = (/** @type {any} */ p) => p.evaluate(() => new URL(/** @type {HTMLScriptElement} */ (document.querySelector('script[src*="/app.js"]')).src).searchParams.get('v'));
/** Anota cada estado de las nubes, también el que ya trae la página al pintarse por primera vez. */
const anota = () => {
  const deja = (/** @type {string} */ q) => sessionStorage.setItem('nubes', `${sessionStorage.getItem('nubes') ?? ''} ${q}`);
  deja('|');
  new MutationObserver(() => deja(document.documentElement.dataset.nubes ?? 'nada')).observe(document, { subtree: true, attributeFilter: ['data-nubes'] });
  addEventListener('DOMContentLoaded', () => deja(`llega:${document.documentElement.dataset.nubes ?? 'nada'}`));
};
const fin = (/** @type {any} */ p, /** @type {string} */ mapa) => p.waitForFunction((/** @type {string} */ m) => (document.documentElement.dataset.mundo ?? 'valle') === m && !document.documentElement.dataset.nubes && /Ahora se ve/.test(document.getElementById('aviso')?.innerText ?? ''), mapa);
try {
  for (const [ancho, alto, efectos] of /** @type {[number, number, string][]} */ ([[390, 844, 'todos'], [1920, 1080, 'esenciales'], [320, 640, 'ninguno']])) {
    const { p, abrir, cerrar } = await pagina(b, s.url, { width: ancho, height: alto, efectos, lector: ancho === 390 });
    await p.addInitScript(anota);
    await abrir('/?motor=svg');
    const deValle = await version(p);
    await abreApariencia(p);
    const cartas = await p.$$eval('#dc-mapa button', (l) => l.map((e) => { const r = e.getBoundingClientRect(), f = /** @type {HTMLElement} */ (e.firstElementChild); return { nombre: /** @type {HTMLElement} */ (e).innerText, puesta: e.getAttribute('aria-pressed'), ancho: r.width, alto: r.height, foto: getComputedStyle(f).backgroundImage, cabe: e.scrollWidth <= e.clientWidth }; }));
    assert.deepEqual(cartas.map((c) => c.nombre), LISTOS.map((m) => m.nombre), 'una tarjeta por mapa, con su nombre');
    assert.deepEqual(cartas.map((c) => c.puesta), LISTOS.map((_, i) => String(!i)), 'la puesta es la que se ve');
    assert.ok(cartas.every((c, i) => c.ancho >= 48 && c.alto >= 48 && c.cabe && c.foto.includes(`/mapa-${LISTOS[i].id}.webp?v=`)), JSON.stringify(cartas));
    // Tocar el que ya está no hace nada.
    await p.click('#dc-mapa [data-op="valle"]');
    assert.ok(await p.isVisible('#dc-mapa'), 'el de ahora no cierra la ventana');
    // Sin red no se cambia nada.
    await p.route('**/api/mapa', (r) => r.abort());
    await p.click('#dc-mapa [data-op="reino"]');
    await p.waitForFunction(() => /No se pudo cambiar de mapa/.test(document.getElementById('aviso')?.innerText ?? ''));
    assert.equal(await p.evaluate(() => document.documentElement.dataset.nubes ?? document.documentElement.dataset.mundo ?? 'igual'), 'igual', 'sin red se queda como estaba');
    await p.unroute('**/api/mapa');
    await abreApariencia(p);
    assert.equal(await p.getAttribute('#dc-mapa [data-op="valle"]', 'aria-pressed'), 'true', 'y la tarjeta vuelve a la suya');
    // Al reino.
    const fotos = /** @type {string[]} */ ([]);
    p.on('request', (r) => { if (/\/(foto|lamina|viva|cuenta)-[^/]*\.webp/.test(r.url())) fotos.push(r.url()); });
    await p.evaluate(() => sessionStorage.setItem('nubes', ''));
    await p.click('#dc-mapa [data-op="reino"]');
    await p.waitForFunction(() => document.documentElement.dataset.mundo === 'reino');
    const antes = fotos.length;
    await fin(p, 'reino');
    const paso = (await p.evaluate(() => sessionStorage.getItem('nubes')))?.trim();
    assert.equal(paso, efectos === 'ninguno' ? '| llega:nada' : 'cierra | cerradas llega:cerradas abre nada', `con «${efectos}» a ${ancho}: ${paso}`);
    const delReino = await version(p);
    assert.notEqual(delReino, deValle, 'cada mapa tiene su dirección');
    assert.ok(fotos.slice(antes).every((u) => u.endsWith(`?v=${delReino}`)), `ya en el reino no se pide ninguna foto del otro: ${fotos.slice(antes).filter((u) => !u.endsWith(delReino))}`);
    const galleta = (await p.context().cookies()).find((c) => c.name === '__Host-mapa');
    assert.deepEqual([galleta?.value, galleta?.httpOnly, galleta?.secure, galleta?.sameSite, (galleta?.expires ?? 0) > Date.now() / 1000 + 390 * 86400], ['reino', true, true, 'Lax', true], 'la cookie, y solo con el nombre');
    assert.equal(await p.evaluate(() => [...Object.entries(localStorage), ...Object.entries(sessionStorage)].filter(([k, v]) => k !== 'nubes' && (/mapa|mundo|cambio/.test(k) || /reino/.test(v))).join()), '', 'nada en el almacén del navegador');
    // Vale en las otras páginas y al salir, en la entrada; lo que se prueba en una pestaña vence.
    const q = await p.context().newPage();
    for (const [ruta, mapa] of [['/', 'reino'], ['/ambiente', 'reino'], ['/visita', 'reino'], ['/?mundo=valle', 'valle']]) {
      await q.goto(s.url + ruta, { waitUntil: 'domcontentloaded' });
      assert.equal(await q.evaluate(() => document.documentElement.dataset.mundo ?? 'valle'), mapa, ruta);
    }
    await q.context().clearCookies({ name: '__Host-sesion' });
    await q.goto(`${s.url}/login`, { waitUntil: 'domcontentloaded' });
    assert.equal(await q.evaluate(() => [location.pathname, document.documentElement.dataset.mundo].join()), '/login,reino', 'la entrada, sin sesión, ya es la suya');
    await q.close();
    await cerrar();
  }
  // Ida y vuelta, y las nubes cerradas lo tapan todo a cualquier tamaño.
  const { p, abrir, cerrar } = await pagina(b, s.url, { width: 1440, height: 900 });
  await abrir('/?motor=svg&mundo=reino');
  await abreApariencia(p);
  assert.equal(await p.getAttribute('#dc-mapa [data-op="reino"]', 'aria-pressed'), 'true', 'lo que se prueba en la pestaña es lo que está puesto');
  await p.click('#dc-mapa [data-op="valle"]');
  await fin(p, 'valle');
  assert.ok(!p.url().includes('mundo='), 'lo elegido vence a lo que se probaba');
  for (const [w, h] of [[320, 640], [390, 844], [844, 390], [768, 1024], [1920, 1080], [3440, 1440]]) {
    await p.setViewportSize({ width: w, height: h });
    const orillas = await p.evaluate(() => {
      const r = document.documentElement;
      r.dataset.nubes = 'cerradas';
      const n = ['::before', '::after'].map((q) => { const e = getComputedStyle(r, q); return { ancho: Number.parseFloat(e.width), alto: Number.parseFloat(e.height), corre: e.translate, foto: e.backgroundImage }; });
      delete r.dataset.nubes;
      return n;
    });
    // En la foto, la hilera más corta llega al 60 % de su ancho.
    for (const n of orillas) assert.ok(n.alto >= h && n.corre === 'none' && n.ancho - 0.4 * Math.max(n.ancho, n.alto * 0.92) >= w / 2 - 1 && /nubes-\w+\.webp\?v=/.test(n.foto), `${w}×${h}: ${JSON.stringify(n)}`);
  }
  await cerrar();
  // (692) El viaje entero, del valle por todos los mapas y de vuelta, con recargas en medio, desde una cuenta que solo mira y sin 3D. Cada aparato recuerda el suyo, y en los que no son el de siempre se ve su foto, no el dibujo.
  for (const [width, height, efectos] of /** @type {[number, number, string][]} */ ([[390, 844, 'esenciales'], [1920, 1080, 'ninguno']])) {
    const q = await pagina(b, s.url, { width, height, efectos, lector: true });
    await q.abrir('/');
    let antes = 'valle';
    for (const va of LISTOS.map((m) => m.id).reverse()) { // (852) todos, los que haya
      await abreApariencia(q.p);
      assert.deepEqual(await q.p.$$eval('#dc-mapa button', (l) => l.filter((e) => e.getAttribute('aria-pressed') === 'true').map((e) => /** @type {HTMLElement} */ (e).dataset.op)), [antes], `${width}, ${va}: puesto, solo el de ahora`);
      await q.p.click(`#dc-mapa [data-op="${va}"]`);
      await fin(q.p, va);
      for (const vez of ['al cambiar', 'al recargar']) {
        if (vez === 'al recargar') await q.p.reload({ waitUntil: 'domcontentloaded' });
        await q.p.waitForSelector(va === 'valle' ? 'html:not([data-fija]) #montana > svg' : 'html[data-fija] .ff-yo > *', { state: 'attached' });
        await q.p.waitForFunction(() => /\d/.test(document.getElementById('s-sats')?.innerText ?? ''));
        const v = await q.p.evaluate(() => ({ mapa: document.documentElement.dataset.mapa ?? 'valle', mundo: document.documentElement.dataset.mundo ?? 'valle', obra: document.documentElement.hasAttribute('data-obra'), foto: getComputedStyle(/** @type {Element} */ (document.getElementById('montana'))).backgroundImage, version: new URL(/** @type {HTMLScriptElement} */ (document.querySelector('script[src*="/app.js"]')).src).searchParams.get('v') }));
        assert.deepEqual([v.mapa, v.mundo, v.obra], [va, va, false], `${width}: ${va} ${vez}`);
        if (va !== 'valle') assert.ok(/\/foto-espera-[\w-]+\.webp\?v=/.test(v.foto) && v.foto.includes(`v=${v.version}`), `${width}: ${va} ${vez}, su foto (${v.foto})`);
      }
      await q.foto(`viaje-${width}-${va}`);
      antes = va;
    }
    await q.cerrar();
  }
  // Los mapas que vienen: con ocho en la lista, las tarjetas caben a cada tamaño y con la letra grande, sin tocar nada más. El que está en obra no sale.
  const NUEVOS = ['Las islas del cielo', 'El volcán', 'La ceiba', 'La gran ola', 'Los pinares'].slice(0, 8 - LISTOS.length);
  for (const [width, height] of [[320, 640], [390, 844], [1920, 1080]]) {
    const q = await pagina(b, s.url, { width, height, config: { letra: 'muy-grande' } });
    await q.p.route('**/mapa.js*', async (r) => { const t = await (await r.fetch()).text(); await r.fulfill({ contentType: 'text/javascript', body: t.replace(/ {2}\{ id: 'reino'.*\n/, (l) => l + NUEVOS.map((n) => l.replace('El reino de la montaña', n)).join('') + l.replace('El reino de la montaña', 'El que falta').replace(' }', ', obra: true }')) }); });
    await q.abrir('/?motor=svg');
    await abreApariencia(q.p);
    // Todo de una vez, y con la ventana ya quieta: mientras se abre, sus tarjetas se corren.
    await q.p.waitForFunction(() => { const e = document.getElementById('dc-mapa')?.closest('dialog'); return e && !e.getAnimations({ subtree: true }).some((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity); });
    const [l, panel] = await q.p.$$eval('#dc-mapa button', (l) => [l.map((e) => { const r = e.getBoundingClientRect(), f = /** @type {HTMLElement} */ (e.firstElementChild), t = /** @type {Element} */ (e.lastElementChild).getBoundingClientRect(); return { x: r.x, foto: (f.offsetParent === e ? /** @type {HTMLElement} */ (e).offsetTop : 0) + f.offsetTop, w: r.width, h: r.height, cabe: t.width <= r.width + 0.5 && t.bottom <= r.bottom + 0.5 }; }), ((e) => [e.left, e.right, document.documentElement.scrollWidth - innerWidth])(/** @type {Element} */ (document.getElementById('dc-mapa')).getBoundingClientRect())]);
    assert.equal(l.length, 8);
    assert.ok(!(await q.p.innerText('#dc-mapa')).includes('El que falta'), 'el que está en obra no se ofrece');
    assert.ok(l.every((c, i) => i % 2 || Math.abs(c.foto - l[i + 1].foto) < 1), `de dos en dos y a la misma altura, a ${width}: ${JSON.stringify(l)}`);
    assert.ok(l.every((c) => c.cabe && c.x >= panel[0] - 1 && c.x + c.w <= panel[1] + 1 && Math.abs(c.w - l[0].w) < 1) && panel[2] <= 0, `ocho mapas a ${width}: ${JSON.stringify([panel, l])}`);
    await q.foto(`ocho-mapas-${width}`);
    await q.cerrar();
  }
  console.log('OK el mapa se elige en Apariencia, las nubes lo cambian sin cortes y cada aparato recuerda el suyo');
} finally { s.parar(); await b.close(); }
