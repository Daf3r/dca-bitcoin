// La maqueta (620 a 623): el valle entero sobre una mesa. Libro de prueba, sin tarjeta gráfica y sin red.
//   node tests/la_maqueta.mjs [recorrido] [ambiente] [telefono] [grandes]    CAPTURA=<carpeta> deja una imagen de cada tamaño.
// En el CI va por partes (PARTE=recorrido, PARTE=ambiente y PARTE=telefono,grandes): dos valles en 3D a la vez, sin tarjeta, se quitan el tiempo uno al otro.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const CAPTURA = process.env.CAPTURA;
const quieto = (p) => p.evaluate(() => new Promise((r) => { requestAnimationFrame(() => requestAnimationFrame(r)); }));
/** Está puesta y el lienzo ya se ve. */
const puesta = (p) => p.waitForFunction(() => document.querySelector('#d-recorrido[open][data-lugar=maqueta][data-maqueta] > canvas:not([data-funde])'));

/** Se entra desde la barra, se mueve con los botones y con el teclado, y Escape o «Volver al valle» regresan a donde se estaba. */
async function enElRecorrido(b, url) {
  const { p, abrir, cerrar } = await pagina(b, url, { width: 700, height: 420, hora: '10', config: { tresd: '3d' } });
  p.setDefaultTimeout(60000);
  await p.emulateMedia({ reducedMotion: 'reduce' }); // sin fundido y con la cámara de una vez
  await abrir('/?valle=3d');
  await p.waitForFunction(() => document.documentElement.hasAttribute('data-tresd'));
  await p.evaluate(() => document.getElementById('m-pueblo').click());
  await p.click('#d-recorrido [data-lugar=laguna]');
  await p.click('#d-recorrido [data-lugar=maqueta]');
  await puesta(p);
  assert.match(await p.innerText('.rv-cartel'), /^La maqueta\s+Dale la vuelta con/);
  assert.equal(await p.isVisible('.rv-barra'), false, 'los lugares dejan sitio a los mandos');
  assert.equal(await p.evaluate(() => /** @type {HTMLElement} */ (document.activeElement).ariaLabel), 'Volver al valle', 'lo primero es la salida');
  /** Lo que se ve, resumido: cambia si la cámara se mueve. */
  const foto = async () => (await p.locator('#d-recorrido > canvas').screenshot()).toString('base64').length;
  await p.waitForTimeout(600);
  let antes = await foto();
  for (const [que, hace] of /** @type {[string, () => Promise<void>][]} */ ([['el botón de girar', () => p.click('.rv-mesa [data-tecla=ArrowRight]')], ['la flecha', () => p.keyboard.press('ArrowLeft').then(() => p.keyboard.press('ArrowLeft'))], ['la tecla +', () => p.keyboard.press('+').then(() => p.keyboard.press('+'))], ['la tecla −', () => p.keyboard.press('-')]])) {
    await hace();
    await p.waitForTimeout(500);
    const ahora = await foto();
    assert.notEqual(ahora, antes, `${que} mueve la maqueta`);
    antes = ahora;
  }
  // Escape sale de la maqueta y no del recorrido; otra vez, sí.
  await p.keyboard.press('Escape');
  await p.waitForSelector('#d-recorrido[open][data-lugar=laguna]:not([data-maqueta])');
  assert.equal(await p.isVisible('.rv-barra'), true);
  assert.equal(await p.evaluate(() => /** @type {HTMLElement} */ (document.activeElement).dataset.lugar), 'maqueta', 'el foco vuelve a su botón');
  await p.keyboard.press('Enter');
  await puesta(p);
  await p.click('.rv-vuelve');
  await p.waitForSelector('#d-recorrido[open][data-lugar=laguna]:not([data-maqueta])');
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => !document.querySelector('#d-recorrido[open]') && document.querySelector('.escena canvas'));
  await cerrar();
}

/** Nada se sale ni se pisa, en ningún tamaño ni con letra grande. */
async function losTamanos(b, url, /** @type {[number, number, string?][]} */ tamanos) {
  const { p, abrir, cerrar } = await pagina(b, url, { width: 700, height: 500, hora: '10', config: { tresd: '3d' } });
  p.setDefaultTimeout(60000);
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await abrir('/?valle=3d');
  await p.waitForFunction(() => document.documentElement.hasAttribute('data-tresd'));
  await p.evaluate(() => document.getElementById('m-pueblo').click());
  await p.waitForSelector('#d-recorrido[open][data-lugar=plaza] > canvas');
  await p.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('#d-recorrido [data-lugar=maqueta]')).click());
  await puesta(p);
  for (const [width, height, letra = ''] of tamanos) {
    await p.setViewportSize({ width, height });
    await p.evaluate((l) => { document.documentElement.dataset.letra = l; }, letra);
    await quieto(p);
    assert.deepEqual(await p.evaluate(() => {
      const caja = (/** @type {Element} */ e) => e.getBoundingClientRect(), choca = (a, c) => a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom, mal = [];
      const cartel = caja(document.querySelector('.rv-cartel > div')), mesa = caja(document.querySelector('.rv-mesa'));
      if (mesa.left < 0 || mesa.right > innerWidth || mesa.bottom > innerHeight) mal.push('los mandos se salen');
      if (choca(cartel, mesa)) mal.push('el cartel pisa los mandos');
      for (const e of document.querySelectorAll('.rv-mandos button:not([hidden])')) if (choca(cartel, caja(e)) || choca(mesa, caja(e))) mal.push(`choca con ${e.className}`);
      for (const e of document.querySelectorAll('.rv-mesa button')) { const r = caja(e); if (r.width < 48 || r.height < 48) mal.push('zona de toque'); if (e.scrollWidth > e.clientWidth + 1) mal.push('un nombre se sale'); }
      return mal;
    }), [], `${width}×${height} ${letra}`);
    if (CAPTURA) { await p.waitForTimeout(900); await p.screenshot({ path: `${CAPTURA}/app-${width}-${height}${letra}.png` }); }
  }
  await cerrar();
}

/** Dos cambios seguidos: el primero no destapa el lienzo mientras el segundo no ha puesto lo suyo, y al final no queda tapado. */
async function dosFundidos(p) {
  assert.deepEqual(await p.evaluate(async () => {
    const { fundido } = await import(performance.getEntriesByType('resource').map((r) => r.name).find((n) => n.includes('/maqueta-3d.js'))), e = document.createElement('div'), ve = [];
    const tapado = () => 'funde' in e.dataset, espera = (ms) => new Promise((f) => { setTimeout(f, ms); });
    const uno = fundido(e, () => {}), dos = fundido(e, async () => { await uno; ve.push(tapado()); await espera(50); ve.push(tapado()); });
    await dos;
    return [...ve, tapado()];
  }), [true, true, false], 'lo enciende el último cambio');
}

/** En el Modo ambiental se llega con el botón de los lugares, da la vuelta sola y las flechas la mueven a ella y no a la luz. Lienzo pequeño: aquí sí hay
 * fundido y la cámara no para, y sin tarjeta gráfica cada cuadro cuesta. */
async function enElAmbiente(b, url) {
  const { p, cerrar } = await pagina(b, url, { width: 520, height: 340, hora: '10', config: { tresd: '3d' } });
  p.setDefaultTimeout(60000);
  await p.goto(`${url}/ambiente?lugar=maqueta`, { waitUntil: 'domcontentloaded' });
  const enLaMesa = (/** @type {number | undefined} */ timeout = undefined) => p.waitForFunction(() => document.documentElement.hasAttribute('data-am-maqueta') && document.querySelector('.valle-3d:not([data-funde])'), undefined, { timeout });
  // La primera vez se arma el valle entero: en el CI, con otra prueba al lado, eso ya pasó una vez de un minuto. Cuánto tarda en abrir lo miden `arranque_3d` y `arrancan_los_mapas`.
  await enLaMesa(150_000);
  assert.equal(await p.getAttribute('#am-lugar', 'aria-label'), 'Volver al valle');
  await dosFundidos(p);
  const luz = await p.evaluate(() => document.documentElement.dataset.cielo);
  await p.keyboard.press('ArrowRight');
  assert.equal(await p.evaluate(() => document.documentElement.dataset.cielo), luz, 'la flecha no cambia la luz');
  if (CAPTURA) { await p.waitForTimeout(3500); await p.screenshot({ path: `${CAPTURA}/ambiente.png` }); }
  assert.equal(await p.evaluate(() => document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.className), 'valle-3d', 'el ratón y el dedo llegan a la maqueta');
  // Desde el modo foto también se sale bien de ella.
  const fuera = () => p.waitForFunction(() => !document.documentElement.hasAttribute('data-am-maqueta') && document.querySelector('.valle-3d:not([data-funde])'));
  await p.evaluate(() => document.getElementById('am-foto').click());
  await p.click('#ac-lugares [data-k=laguna]');
  await fuera();
  assert.equal(await p.getAttribute('#am-lugar', 'aria-label'), 'Ir a otro lugar');
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => !document.documentElement.hasAttribute('data-am-foto'));
  // Y se vuelve a entrar con el botón de los lugares: el mismo, dentro, regresa al valle.
  await p.evaluate(() => { const b = document.getElementById('am-lugar'); for (let i = 0; i < 12 && !document.documentElement.hasAttribute('data-am-maqueta'); i++) b.click(); });
  await enLaMesa();
  assert.equal(await p.getAttribute('#am-lugar', 'aria-label'), 'Volver al valle');
  await p.evaluate(() => document.getElementById('am-lugar').click());
  await fuera();
  assert.equal(await p.getAttribute('#am-lugar', 'aria-label'), 'Ir a otro lugar');
  await cerrar();
}

const PARTES = {
  recorrido: enElRecorrido, ambiente: enElAmbiente,
  telefono: (b, url) => losTamanos(b, url, [[390, 844], [390, 844, 'muy-grande'], [320, 568, 'grande'], [320, 568], [844, 390, 'grande'], [844, 390]]),
  grandes: (b, url) => losTamanos(b, url, [[768, 1024, 'muy-grande'], [1440, 900], [1920, 1080], [2560, 1440]]),
};
const pedidas = (process.env.PARTE?.split(',') ?? process.argv.slice(2)).filter((k) => PARTES[k]), partes = pedidas.length ? pedidas : Object.keys(PARTES);
const s = await servidor('anio'), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  // De una en una: cada parte trae su valle en 3D.
  for (const k of partes) { const t = Date.now(); await PARTES[k](b, s.url); console.log(`620 a 623 · ${k}: ${Math.round((Date.now() - t) / 1000)} s`); }
  console.log('622 · La maqueta: se entra, se gira y se sale, en todos los tamaños.');
} finally { await b.close(); s.parar(); }
