// 465 · El valle a solas: con el 3D y la pantalla ancha, tras un rato sin tocar nada se van los menús y queda el valle con la hora, sin una sola
// cifra. Vuelve en el acto, con el foco donde estaba, y no sale si hay algo abierto o a medio escribir.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const srv = await servidor('anio');
const ESPERA = 5000;
try {
  const abre = async (op = {}, solas = String(ESPERA / 60000), tresd = true) => {
    const x = await pagina(b, srv.url, { width: 1280, height: 720, hora: '10', dia: '2026-12-23', hoy: '2026-12-23', ...op });
    const dicho = [];
    x.p.on('console', (m) => { if (['warning', 'error'].includes(m.type())) dicho.push(m.text().slice(0, 200)); });
    x.p.setDefaultTimeout(60000);
    await x.p.addInitScript(({ solas, tresd }) => {
      if (solas !== null) localStorage.setItem('libro.solas', solas);
      if (tresd) localStorage.setItem('libro.tresd', '3d');
    }, { solas, tresd });
    await x.abrir();
    // El valle en 3D tarda en montarse en una máquina sin tarjeta y ocupada: se espera más, y si no llega se dice qué contó la página.
    if (tresd && (op.efectos ?? 'todos') === 'todos') await x.p.waitForFunction(() => document.documentElement.hasAttribute('data-tresd'), null, { timeout: 150_000, polling: 250 }).catch((e) => { throw new Error(`el valle en 3D no llegó: ${dicho.join(' · ') || 'la página no avisó de nada'}`, { cause: e }); });
    return x;
  };
  const { p, cerrar } = await abre();
  const solo = () => p.evaluate(() => document.documentElement.hasAttribute('data-a-solas')), llega = () => p.waitForFunction(() => { const c = document.getElementById('a-solas'); return c && !c.hidden && c.querySelector('canvas'); });

  // En el Resumen: el valle no se mueve; se van las cifras y queda la hora.
  await p.evaluate(() => document.getElementById('cuenta-btn').focus());
  const antes = await p.evaluate(() => { const r = document.querySelector('.valle-3d').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; });
  await llega();
  assert.equal(await p.evaluate(() => document.documentElement.dataset.aSolas), 'aqui');
  assert.deepEqual(await p.evaluate(() => { const r = document.querySelector('#a-solas .valle-3d').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }), antes, 'el encuadre no salta');
  assert.match(await p.innerText('#a-solas'), /^10:00\s*a\. m\.\s*Miércoles 23 de diciembre$/);
  assert.equal(await p.title(), 'Libro DCA', 'ni en el título de la pestaña');
  assert.deepEqual(await p.evaluate(() => {
    // En cada punto de la pantalla lo de arriba es la capa, y la capa no deja ver lo de abajo.
    const c = document.getElementById('a-solas'), fuera = [];
    for (let x = 5; x < innerWidth; x += 53) for (let y = 5; y < innerHeight; y += 41) if (!c.contains(document.elementFromPoint(x, y))) fuera.push([x, y]);
    return [fuera, getComputedStyle(c).opacity, /rgba|transparent/.test(getComputedStyle(c).backgroundColor), c.getAttribute('aria-hidden'), document.querySelectorAll('[inert]:not(main, .hoja *)').length];
  }), [[], '1', false, 'true', 0]);
  assert.ok(await p.evaluate(() => document.querySelector('.saldo').innerText.length > 3), 'para un lector de pantalla, la página sigue entera');
  // Una tecla solo despierta: no abre nada y el foco no se mueve.
  await p.evaluate(() => window.addEventListener('keyup', () => {
    window.vuelta = [document.documentElement.hasAttribute('data-a-solas'), document.activeElement.id, document.querySelectorAll('dialog[open]').length, document.querySelectorAll('.escena > .valle-3d').length, /\d/.test(document.title), getComputedStyle(document.querySelector('.barra')).opacity];
  }, { once: true }));
  await p.keyboard.press('Enter');
  assert.deepEqual(await p.evaluate(() => window.vuelta), [false, 'cuenta-btn', 0, 1, true, '1'], 'todo, en el acto');

  // Desde Gráficos y más abajo: el valle llega por encima; al tocar, se sigue donde se estaba y no se pulsa lo que hubiera debajo.
  await p.evaluate(() => { document.querySelector('#pestanas [data-pestana="graficos"]').click(); });
  await p.waitForTimeout(500);
  await p.evaluate(() => scrollTo({ top: 420, behavior: 'instant' }));
  await llega();
  assert.equal(await p.evaluate(() => document.documentElement.dataset.aSolas), 'lejos');
  const y = await p.evaluate(() => scrollY), ancla = await p.evaluate(() => { window.pulsado = 0; document.addEventListener('click', () => window.pulsado++); const r = document.querySelector('.barra > .anotar, .anotar').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  const toque = ([x, z]) => {
    for (const n of ['pointerdown', 'pointerup', 'click']) document.elementFromPoint(x, z).dispatchEvent(new PointerEvent(n, { bubbles: true, cancelable: true, clientX: x, clientY: z }));
    return [document.documentElement.hasAttribute('data-a-solas'), scrollY, window.pulsado, document.querySelectorAll('#hoja:not([hidden])').length];
  };
  assert.deepEqual(await p.evaluate(toque, ancla), [false, y, 0, 0], 'el primer toque solo despierta');
  await p.waitForTimeout(150);
  assert.deepEqual((await p.evaluate(toque, ancla)).slice(2), [1, 1], 'el segundo ya pulsa');

  // Con la hoja de anotar, una ventana, algo a medio escribir o un video, no sale.
  assert.deepEqual(await p.evaluate(async () => {
    const { puede } = await import(document.querySelector('script[src^="/app.js"]').src.replace('/app.js', '/a-solas.js')), no = {}, $ = (id) => document.getElementById(id);
    no['la hoja de anotar'] = puede();
    $('hoja').hidden = true;
    document.activeElement.blur();
    no.nada = puede();
    $('d-cuenta').showModal(); no['una ventana'] = puede(); $('d-cuenta').close();
    const n = document.createElement('input'), v = document.createElement('video');
    document.querySelector('main').prepend(n);
    n.focus(); no['el cursor en un campo'] = puede(); n.blur();
    n.value = 'a medias'; n.dispatchEvent(new Event('input', { bubbles: true })); no['algo a medio escribir'] = puede();
    n.value = ''; no['el campo ya vacío'] = puede(); n.remove();
    Object.defineProperty(v, 'paused', { get: () => false });
    document.body.append(v); no['un video'] = puede(); v.remove();
    for (const k of ['data-recorre', 'data-lente', 'data-tv', 'data-discreto']) { document.documentElement.setAttribute(k, ''); no[k] = puede(); document.documentElement.removeAttribute(k); }
    return no;
  }), { 'la hoja de anotar': false, nada: true, 'una ventana': false, 'el cursor en un campo': false, 'algo a medio escribir': false, 'el campo ya vacío': true, 'un video': false, 'data-recorre': false, 'data-lente': false, 'data-tv': false, 'data-discreto': false });
  await p.waitForFunction(() => document.documentElement.hasAttribute('data-tresd'));
  await llega();
  // Si algo se abre solo, va delante; en una pantalla estrecha, se vuelve y ya no sale.
  await p.evaluate(() => document.getElementById('d-fauna').showModal());
  await p.waitForFunction(() => !document.documentElement.hasAttribute('data-a-solas'));
  await p.evaluate(() => document.getElementById('d-fauna').close());
  await llega();
  await p.setViewportSize({ width: 900, height: 720 });
  await p.waitForFunction(() => !document.documentElement.hasAttribute('data-a-solas'));
  await p.waitForTimeout(ESPERA + 2600);
  assert.equal(await solo(), false, 'en una pantalla estrecha no sale');
  await cerrar();

  // Apagado, sin efectos o con el movimiento reducido del sistema, no sale. La preferencia va junto a «Valle en 3D».
  for (const [por, op, solas, reducedMotion] of [['está apagado', {}, '0'], ['sin efectos', { efectos: 'ninguno' }], ['con movimiento reducido', {}, undefined, 'reduce']]) {
    const x = await abre(op, solas);
    if (reducedMotion) {
      await x.p.emulateMedia({ reducedMotion });
      // En una máquina lenta pudo salir antes de cambiar el sistema: el aviso llega con el cuadro siguiente y entonces se va.
      await x.p.waitForFunction(() => matchMedia('(prefers-reduced-motion: reduce)').matches && !document.documentElement.hasAttribute('data-a-solas'), null, { polling: 200 });
    }
    await x.p.waitForTimeout(ESPERA + 2600);
    assert.equal(await x.p.evaluate(() => document.documentElement.hasAttribute('data-a-solas')), false, por);
    await x.cerrar();
  }
  const q = await abre({}, null);
  const fila = () => q.p.evaluate(() => { const f = document.getElementById('dc-solas'); return [f.hidden, f.innerText.replace(/\s+/g, ' ').trim(), f.dataset.llave, localStorage.getItem('libro.solas')]; });
  await q.p.evaluate(() => { document.getElementById('cuenta-btn').click(); });
  await q.p.waitForSelector('#d-cuenta[open]');
  assert.deepEqual(await fila().then((f) => [f[0], f[2], f[3]]), [false, 'si', null], 'viene encendido');
  assert.equal(await q.p.evaluate(() => document.getElementById('dc-tresd').nextElementSibling.id), 'dc-solas');
  await q.p.evaluate(() => document.getElementById('dc-solas').click());
  assert.deepEqual(await fila().then((f) => f.slice(2)), ['no', '0']);
  await q.p.evaluate(() => document.getElementById('dc-solas').click());
  assert.deepEqual(await fila().then((f) => f.slice(2)), ['si', null]);
  await q.p.evaluate(() => document.getElementById('dc-tresd').click());
  assert.equal((await fila())[0], true, 'sin el 3D no se ofrece');
  await q.cerrar();
  console.log('465 · El valle a solas: sale solo, sin una cifra, y vuelve en el acto');
} finally { srv.parar(); await b.close(); }
