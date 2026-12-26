// 499 · El valle en 3D viene encendido: qué se ve desde el primer pintado, con tarjeta gráfica y sin ella, y que el dibujo queda solo de respaldo.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), s = await servidor('anio');
/** Aquí no hay tarjeta: se hace pasar el dibujo por software por una, para probar lo que verá quien sí la tiene. */
const conTarjeta = () => {
  const gl = WebGL2RenderingContext.prototype, lee = gl.getParameter;
  gl.getParameter = function (n) { return n === 0x9246 ? 'NVIDIA GeForce' : lee.call(this, n); };
};
/** Lo que se ve de la escena: la foto de espera, el dibujo y el lienzo, y cuánto mide. */
const mira = (p) => p.evaluate(() => {
  const h = document.getElementById('montana'), raiz = document.documentElement, dibujo = h.firstElementChild;
  return {
    espera: 'espera3d' in raiz.dataset, tresd: raiz.hasAttribute('data-tresd'), foto: /foto-espera-(seca-)?(alta-)?(dia|tarde|noche|alba)/.exec(getComputedStyle(h).backgroundImage)?.[0] ?? '',
    dibujo: Boolean(dibujo) && getComputedStyle(dibujo).visibility === 'visible', lienzo: Boolean(document.querySelector('.valle-3d')), alto: h.clientHeight, motor: h.dataset.motor ?? '',
  };
});
try {
  // ------------------------------------------------------------ con tarjeta y sin haber elegido nada
  // (530) En marzo el zacate está dorado, y la foto también; en agosto, verde.
  for (const [width, height, hora, dia, foto] of [[1920, 1080, 10, '2026-03-10', 'foto-espera-seca-dia'], [390, 844, 20, '2026-08-10', 'foto-espera-alta-noche']]) {
    const { p, foto: captura, cerrar } = await pagina(b, s.url, { width, height, hora, dia });
    p.setDefaultTimeout(150_000);
    await p.addInitScript(conTarjeta);
    // El módulo del valle espera a que se mire lo de antes.
    let suelta;
    const espera = new Promise((r) => { suelta = r; });
    await p.route('**/valle-3d.js*', async (r) => { await espera; await r.continue(); });
    await p.goto(`${s.url}/`, { waitUntil: 'domcontentloaded' });
    await p.waitForSelector('.valle-3d', { state: 'attached' });
    const antes = await mira(p);
    assert.deepEqual({ ...antes, alto: 0 }, { espera: true, tresd: false, foto, dibujo: false, lienzo: true, alto: 0, motor: '' }, `${width}: la foto, y ni rastro del dibujo`);
    const tapa = () => p.evaluate(async () => (await import(performance.getEntriesByType('resource').map((r) => r.name).find((n) => n.includes('/rotulos-3d.js')))).pie());
    const barra = await tapa();
    assert.ok(barra > 60, `el valle se encuadra por encima de la barra desde que se monta (${barra})`);
    await captura(`arranque-${width}-foto`);
    suelta();
    await p.waitForSelector('html[data-tresd]', { state: 'attached' });
    assert.deepEqual([(await mira(p)).alto, await tapa()], [antes.alto, barra], 'la escena no cambia de medidas al llegar el valle');
    await p.waitForSelector('html:not([data-espera3d])', { state: 'attached' });
    const luego = await mira(p);
    assert.deepEqual([luego.tresd, luego.foto, luego.dibujo], [true, '', false], 'el valle queda solo');
    await captura(`arranque-${width}-valle`);
    // Si la tarjeta se cae, vuelve el dibujo entero.
    await p.evaluate(() => { document.documentElement.dataset.efectos = 'esenciales'; });
    await p.waitForSelector('html:not([data-tresd])', { state: 'attached' });
    assert.equal((await mira(p)).dibujo, true, 'el dibujo, de respaldo');
    await cerrar();
  }
  // ------------------------------------------------------------ sin tarjeta, o pidiendo el dibujo
  for (const [caso, ruta, config, tarjeta] of [
    ['sin tarjeta', '/', {}, false],
    ['ayer había tarjeta y hoy no', '/', { tarjeta: '1' }, false],
    ['apagado en «Tu cuenta»', '/', { tresd: '2d' }, true],
    ['?motor=svg', '/?motor=svg', {}, true],
    ['?valle=2d', '/?valle=2d', {}, true],
    ['con «Esenciales»', '/', { efectos: 'esenciales' }, true],
  ]) {
    const { p, abrir, cerrar } = await pagina(b, s.url, { width: 1280, height: 800, hora: 10, config });
    // Vienen detrás de dos valles a toda pantalla pintados por software, y el equipo del CI sigue ocupado con ellos: más de los doce segundos de siempre.
    p.setDefaultTimeout(65_000);
    if (tarjeta) await p.addInitScript(conTarjeta);
    await abrir(ruta);
    await p.waitForSelector('html:not([data-espera3d])', { state: 'attached' });
    const v = await mira(p);
    assert.deepEqual([v.tresd, v.foto, v.dibujo], [false, '', true], `${caso}: el dibujo`);
    await cerrar();
  }
  // ------------------------------------------------------------ una invitación y la tele de la sala: también en 3D, y sin nada que una visita no pueda pedir
  {
    const dueno = await pagina(b, s.url, { width: 1280, height: 720 });
    const r = await dueno.p.context().request.post(`${s.url}/api/valle/invitacion`, { headers: { Origin: s.url, 'X-Libro': '1' }, data: {} });
    const { pase } = await r.json();
    assert.ok(r.ok() && pase, 'hay invitación');
    const fuera = await b.newContext({ viewport: { width: 1280, height: 720 } }), v = await fuera.newPage(), quejas = [];
    await v.addInitScript(conTarjeta);
    await v.addInitScript(() => { localStorage.setItem('libro.hora', '17.6'); localStorage.setItem('libro.efectos', 'todos'); });
    v.setDefaultTimeout(150_000);
    v.on('pageerror', (e) => quejas.push(e.message));
    v.on('response', (x) => { if (x.status() >= 400) quejas.push(`${x.status()} ${new URL(x.url()).pathname}`); });
    await v.goto(`${s.url}/visita#${pase}`);
    await v.locator('#vv-accion').waitFor();
    assert.match(await v.locator('#vv-arte .pv-paisaje').evaluate((e) => getComputedStyle(e).backgroundImage), /foto-entrada-tarde\.webp/, 'la portada de la visita es la foto del valle');
    if (process.env.CAPTURAS) await v.screenshot({ path: `${process.env.CAPTURAS}/visita-portada.png` });
    await v.locator('#vv-accion').click();
    await v.waitForSelector('html[data-tresd]', { state: 'attached' });
    await v.waitForSelector('html:not([data-espera3d])', { state: 'attached' });
    assert.deepEqual(quejas, [], 'la visita');
    assert.equal(await v.locator('#am-prado:visible, #am-lente:visible').count(), 0, 'sin el prado dibujado');
    assert.doesNotMatch(await v.innerText('body'), /sats|\$/, 'una visita no ve cifras');
    if (process.env.CAPTURAS) await v.screenshot({ path: `${process.env.CAPTURAS}/arranque-visita.png`, timeout: 90_000 });
    await fuera.close();
    await dueno.p.addInitScript(conTarjeta);
    dueno.p.setDefaultTimeout(150_000);
    await dueno.p.goto(`${s.url}/ambiente/tv`);
    await dueno.p.waitForSelector('html[data-tresd]', { state: 'attached' });
    if (process.env.CAPTURAS) await dueno.p.screenshot({ path: `${process.env.CAPTURAS}/arranque-ambiente-tv.png`, timeout: 90_000 });
    await dueno.cerrar();
  }
  // ------------------------------------------------------------ se apaga y se queda apagado
  {
    const { p, abrir, cerrar } = await pagina(b, s.url, { width: 1280, height: 800, hora: 10, config: { tresd: '3d' } });
    p.setDefaultTimeout(150_000);
    await abrir('/?valle=3d');
    const u = await p.evaluate(async () => {
      const url = performance.getEntriesByType('resource').map((r) => r.name).find((n) => n.includes('/tresd.js')), m = await import(url);
      m.fijarTresD(false);
      const apagado = [m.tresD(), localStorage.getItem('libro.tresd')];
      m.fijarTresD(true);
      return [...apagado, m.tresD(), localStorage.getItem('libro.tresd')];
    });
    assert.deepEqual(u, [false, '2d', true, '3d']);
    await cerrar();
  }
  // ------------------------------------------------------------ la entrada: una foto, sin dibujo ni montaña que calcular
  {
    const { p, foto, cerrar } = await pagina(b, s.url, { width: 1920, height: 1080, hora: 10 });
    await p.context().clearCookies();
    await p.goto(`${s.url}/login`);
    assert.equal(await p.locator('.escena svg:not(.marca-ico), #l-oso svg').count(), 0, 'la entrada no trae dibujos');
    assert.match(await p.evaluate(() => getComputedStyle(document.querySelector('.escena'), '::before').backgroundImage), /foto-porton-dia/);
    await foto('arranque-entrada');
    await cerrar();
  }
  // ------------------------------------------------------------ (501) con el 3D, el panorama dibujado no se abre: se va al valle
  {
    const { p, abrir, cerrar } = await pagina(b, s.url, { width: 1280, height: 720, hora: 10, config: { tresd: '3d' } });
    p.setDefaultTimeout(120_000);
    const llega = () => p.waitForSelector('html[data-tresd]', { state: 'attached' });
    await abrir('/');
    await llega();
    assert.equal(await p.evaluate(() => getComputedStyle(document.getElementById('eq-prendas')).display), 'none', 'el guardarropa es del dibujo');
    await Promise.all([p.waitForURL((u) => u.pathname === '/ambiente' && u.search === '?lugar=plaza'), p.evaluate(() => document.getElementById('pu-lente').click())]);
    await llega();
    assert.ok(await p.evaluate(() => document.getElementById('am-lente').hidden), 'ni desde el Modo ambiental');
    await p.goto(`${s.url}/`);
    await llega();
    await Promise.all([p.waitForURL((u) => u.pathname === '/ambiente' && u.searchParams.has('pasa')), p.evaluate(() => document.getElementById('eq-familia').click())]);
    await p.waitForSelector('html[data-am-pasa]', { state: 'attached' });
    assert.equal(await p.evaluate(() => document.querySelectorAll('#d-lente').length), 0);
    assert.doesNotMatch(await p.innerText('body'), /sats|\$/, 'sin una cifra');
    await cerrar();
  }
  console.log('arranque_3d: bien');
} finally {
  await b.close();
  s.parar();
}
