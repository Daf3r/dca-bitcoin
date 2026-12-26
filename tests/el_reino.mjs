// (650) Los mapas en la app: sin pedir nada se baja el valle de siempre y ni un byte de los demás; con `?mundo=reino` o `?mundo=remiendo`, ese mapa y su malla, y el de siempre no.
// Sigue al recargar, se vuelve con `?mundo=valle`, y si la malla no llega o no hay 3D, en el reino queda su foto con «Tú», y en el que aún está en obra, el dibujo: nunca un valle sin su montaña. [656]
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

delete process.env.MUNDO; // aquí el mapa se pide como lo pide una persona
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), s = await servidor('anio');
try {
  const { p, foto, cerrar } = await pagina(b, s.url, { width: 390, height: 844, hora: 10, config: { tresd: '3d' } });
  p.setDefaultTimeout(150_000);
  const pedidos = /** @type {string[]} */ ([]);
  p.on('request', (r) => { const n = /\/(valle-3d(?:-\w+)?\.js|\w+\.bin)\?v=\w/.exec(r.url())?.[1]; if (n) pedidos.push(n); });
  /** Abre una dirección y dice qué va a bajar: lo que se adelanta desde la cabeza y el módulo que se va a montar. */
  const abre = async (/** @type {string} */ ruta) => {
    pedidos.length = 0;
    await p.goto(`${s.url}${ruta}`, { waitUntil: 'domcontentloaded' });
    return p.evaluate(() => {
      const van = [...document.head.querySelectorAll('link')].map((l) => l.href), monta = /** @type {any} */ (window).libroEfectos.moduloDelValle(van.find((h) => h.includes('/paisaje-3d.js')));
      return [...new Set([...van, monta].flatMap((h) => /\/(valle-3d(?:-\w+)?\.js|\w+\.bin)\?v=\w/.exec(h)?.[1] ?? []))].sort();
    });
  };
  const VALLE = ['valle-3d.js'], REINO = ['reino.bin', 'valle-3d-reino.js'], REMIENDO = ['remiendo.bin', 'valle-3d-remiendo.js'];
  assert.deepEqual(await abre('/'), VALLE, 'sin pedir nada, el valle de siempre');
  assert.deepEqual(await abre('/?mundo=reino'), REINO, 'el reino, con su peña y sin el de siempre');
  await p.waitForSelector('html[data-tresd] .escena > .valle-3d', { state: 'attached' });
  assert.deepEqual(pedidos.toSorted(), REINO, 'montado, eso es lo que se bajó, y una sola vez');
  await foto('reino-390');
  assert.deepEqual(await abre('/'), REINO, 'sigue en el reino al volver a entrar');
  // (661) El tercero, igual: lo suyo, una sola vez, y sin nada de los otros dos.
  assert.deepEqual(await abre('/?mundo=remiendo'), REMIENDO, 'el mundo remendado, con su malla');
  await p.waitForSelector('html[data-tresd] .escena > .valle-3d', { state: 'attached' });
  assert.deepEqual(pedidos.toSorted(), REMIENDO, 'montado, eso es lo que se bajó, y una sola vez');
  await foto('remiendo-390');
  assert.deepEqual(await abre('/?mundo=valle'), VALLE, 'y se vuelve al de siempre');
  for (const raro of ['otro', 'constructor', '__proto__']) assert.deepEqual(await abre(`/?mundo=${raro}`), VALLE, `«${raro}» no es un mapa: el de siempre`);
  // La malla no llega: ni valle a medias ni app rota. En el reino queda su foto con «Tú» en su sitio; en el que aún está en obra, que no tiene la suya, el dibujo.
  await p.route('**/re*.bin*', (r) => r.fulfill({ status: 503, body: '' }));
  for (const [mundo, espera] of [['reino', 'html[data-fija]:not([data-tresd]) .ff-yo'], ['remiendo', 'html:not([data-fija]):not([data-espera3d]):not([data-tresd])']]) {
    await p.goto(`${s.url}/?mundo=${mundo}`);
    await p.waitForSelector(espera, { state: 'attached' });
    const queda = await p.evaluate(() => { const m = /** @type {Element} */ (document.getElementById('montana')); return { foto: getComputedStyle(m).backgroundImage, dibujo: getComputedStyle(/** @type {Element} */ (m.firstElementChild)).visibility, lienzo: document.querySelectorAll('.escena > .valle-3d').length }; });
    if (mundo === 'reino') assert.match(queda.foto, /\/foto-espera-[\w-]+\.webp/, 'queda su foto');
    else assert.equal(queda.dibujo, 'visible', 'queda el dibujo');
    assert.equal(queda.lienzo, 0, 'sin un lienzo vacío encima');
    await p.waitForFunction(() => /\d/.test(document.getElementById('s-sats')?.innerText ?? '')); // y el saldo se ve
  }
  await cerrar();
  // (656) En el monitor, la cifra y su renglón se acaban antes de la montaña con cualquier importe: en el reino empieza unos 60 px a la izquierda del centro, y su bandera, unos 100.
  const mil = await servidor('mil');
  for (const mundo of ['valle', 'reino', 'remiendo']) for (const width of [1100, 1366, 1440, 1600, 1920, 2560]) {
    const q = await pagina(b, mil.url, { width, height: Math.round(width * 0.5625), hora: 10 });
    await q.p.goto(`${mil.url}/?mundo=${mundo}`);
    await q.p.waitForFunction(() => document.querySelector('.sd-gan') && document.querySelector('.sd-rt'));
    for (const [v, g, r] of [['$925', '+$31 (+3.5%)', '+$12'], ['$88,420.15', '+$12,310.40 (+16.2%)', '+$1,204.10'], ['$108,234,567.89', '+$42,310,400.12 (+166.2%)', '+$1,204,100.55']]) {
      const m = await q.p.evaluate(([v, g, r]) => {
        const de = (/** @type {string} */ k) => /** @type {HTMLElement} */ (document.querySelector(k)), pon = (/** @type {Element} */ e, /** @type {string} */ t) => { const n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let u = null; while (n.nextNode()) if (/\d/.test(n.currentNode.nodeValue ?? '')) u = n.currentNode; if (u) u.nodeValue = t; };
        pon(de('.sd-v'), v); pon(de('.sd-gan'), g); pon(de('.sd-rt'), r);
        const der = (/** @type {string} */ k) => Math.max(...[...document.querySelectorAll(k)].map((e) => e.getBoundingClientRect().right));
        return { linea: der('.saldo-d > :not([hidden])'), sats: der('.saldo-v *'), centro: innerWidth / 2 };
      }, [v, g, r]);
      assert.ok(m.linea <= m.centro - 90, `${mundo} a ${width}, con ${v}: el renglón acaba en ${m.linea} y la montaña empieza en ${m.centro - 90}`);
      if (mundo === 'reino' && width < 1800) assert.ok(m.sats <= m.centro - 60, `${mundo} a ${width}: «sats» acaba en ${m.sats}, encima de la bandera (${m.centro - 60})`);
    }
    await q.cerrar();
  }
  mil.parar();
  // Con «Esenciales» y «Ninguno» no hay 3D: se ve la foto del reino y no se baja nada de su 3D.
  for (const efectos of ['esenciales', 'ninguno']) {
    const q = await pagina(b, s.url, { width: 390, height: 844, hora: 10, efectos }), baja = /** @type {string[]} */ ([]);
    q.p.on('request', (r) => { if (/\/(valle-3d|reino\.bin)/.test(r.url())) baja.push(r.url()); });
    await q.p.goto(`${s.url}/?mundo=reino`);
    await q.p.waitForSelector('html[data-fija]:not([data-tresd])', { state: 'attached' });
    await q.p.waitForFunction(() => /\d/.test(document.getElementById('s-sats')?.innerText ?? ''));
    assert.match(await q.p.evaluate(() => getComputedStyle(/** @type {Element} */ (document.getElementById('montana'))).backgroundImage), /foto-espera-/, `${efectos}: la foto del reino`);
    assert.deepEqual(baja, [], `${efectos}: ni un byte del valle en 3D`);
    await q.foto(`reino-${efectos}`);
    await q.cerrar();
  }
  console.log('Los mapas: cada uno se baja solo cuando toca, sigue al recargar, sin la peña queda su foto, y el saldo no toca la montaña.');
} finally { await b.close(); s.parar(); }
