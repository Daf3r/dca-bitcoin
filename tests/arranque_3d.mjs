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
    espera: 'espera3d' in raiz.dataset, tresd: raiz.hasAttribute('data-tresd'), foto: /foto-espera-(alta-)?(dia|tarde|noche|alba)/.exec(getComputedStyle(h).backgroundImage)?.[0] ?? '',
    dibujo: Boolean(dibujo) && getComputedStyle(dibujo).visibility === 'visible', lienzo: Boolean(document.querySelector('.valle-3d')), alto: h.clientHeight, motor: h.dataset.motor ?? '',
  };
});
try {
  // ------------------------------------------------------------ con tarjeta y sin haber elegido nada
  for (const [width, height, hora, foto] of [[1920, 1080, 10, 'foto-espera-dia'], [390, 844, 20, 'foto-espera-alta-noche']]) {
    const { p, foto: captura, cerrar } = await pagina(b, s.url, { width, height, hora });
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
    const tapa = () => p.evaluate(async () => (await import(performance.getEntriesByType('resource').map((r) => r.name).find((n) => n.includes('/paisaje-3d.js')))).pie());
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
    if (tarjeta) await p.addInitScript(conTarjeta);
    await abrir(ruta);
    await p.waitForSelector('html:not([data-espera3d])', { state: 'attached' });
    const v = await mira(p);
    assert.deepEqual([v.tresd, v.foto, v.dibujo], [false, '', true], `${caso}: el dibujo`);
    await cerrar();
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
    assert.match(await p.evaluate(() => getComputedStyle(document.querySelector('.escena'), '::before').backgroundImage), /foto-entrada-dia/);
    await foto('arranque-entrada');
    await cerrar();
  }
  console.log('arranque_3d: bien');
} finally {
  await b.close();
  s.parar();
}
