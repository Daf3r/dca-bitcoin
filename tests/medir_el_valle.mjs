// (922) /medir con el valle en 3D: espera a que acabe de llegar, mide el recorrido y la tele (quieta y de viaje) y dice el mapa y lo que cuesta cada cuadro. El informe lo lee el comparador.
// Con la tarjeta de mentira las cifras no valen nada; lo que se mira es que estén, que cuadren y que al salir todo quede como estaba.   · CON_TARJETA=1: con el dibujo por software, para ver el reloj de la tarjeta
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const conTarjeta = Boolean(process.env.CON_TARJETA), srv = await servidor('anio');
const b = await chromium.launch({ args: conTarjeta ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : [] });
/** Mide en ese tamaño y devuelve el informe. */
async function mide(/** @type {number} */ width, /** @type {number} */ height, toca = false) {
  const { p, cerrar, foto } = await pagina(b, srv.url, { width, height, config: { tresd: '3d', 'valle.nivel': 'pleno' } });
  p.setDefaultTimeout(150_000);
  if (!conTarjeta) for (const f of [sinTarjeta, appSinTarjeta]) await p.addInitScript(f);
  await p.goto(srv.url + '/medir'); // (el ayudante de siempre cierra las ventanas, y esta es la suya)
  await p.click('#me-empezar');
  if (toca) { // tocar la pantalla con la tele abierta la detiene y la cierra
    await p.waitForSelector('html[data-tv]');
    await p.mouse.click(300, 300);
  }
  await p.waitForSelector(toca ? '#d-medir[open]' : '#me-otra');
  assert.equal(await p.evaluate(() => document.documentElement.hasAttribute('data-tv')), false, 'la tele se quedó abierta');
  if (conTarjeta) assert.equal(await p.evaluate(() => [...document.querySelectorAll('canvas')].some((c) => Object.hasOwn(c.getContext('webgl2') ?? {}, 'drawElements'))), false, 'el reloj se quedó enganchado');
  const texto = await p.inputValue('#me-texto'), dice = await p.locator('#me-ritmo dt').allTextContents(), costo = await p.innerText('#me-costo').catch(() => '');
  assert.ok(await p.locator('#d-medir').evaluate((d) => d.scrollWidth <= d.clientWidth + 1));
  await foto(`medir-valle-${width}`);
  await cerrar();
  return { texto, dice, costo };
}
try {
  const pc = await mide(1440, 900), l = pc.texto.split('\n');
  console.log(pc.texto + '\n' + pc.costo);
  assert.equal(l.length, 9);
  assert.match(l[2], /^Valle en 3D, calidad [1-4] de 4 al empezar/);
  assert.match(l[7], /^Mapa valle · procesador [\d.]+ ms · tarjeta /);
  assert.match(l[8], /^Tele quieta \d+ fps · de viaje \d+ fps · peor cuadro \d+ ms · pausas \d+ · procesador /);
  assert.match(pc.costo, /^Cada cuadro del valle le lleva [\d.]+ ms al procesador/);
  assert.ok(pc.dice.includes('La tele, quieta') && pc.dice.includes('La tele, de viaje'));
  assert.doesNotMatch(pc.texto, /Luna|Daf3r|sats|BTC|USD|http|@|\$/i);
  // El comparador lo lee.
  const c = await b.newPage();
  await c.setContent(await readFile(new URL('../docs/comparar-medidas.html', import.meta.url), 'utf8'));
  await c.fill('#in-a', pc.texto); await c.fill('#in-b', pc.texto); await c.click('#comparar');
  assert.ok(await c.isEnabled('#exportar'), await c.innerText('#estado'));
  assert.ok((await c.locator('#resultados article').allInnerTexts()).some((t) => t.startsWith('La tele, de viaje')));
  await c.close();
  if (!conTarjeta) {
    const cel = await mide(390, 844); // en el teléfono no se abre la tele
    assert.equal(cel.texto.split('\n').length, 8);
    assert.ok(!cel.dice.includes('La tele, quieta'));
    assert.equal((await mide(1440, 900, true)).texto, '');
  }
  console.log('medir_el_valle: bien');
} finally { await b.close(); srv.parar(); }
