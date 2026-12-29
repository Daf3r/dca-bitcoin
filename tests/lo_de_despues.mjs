// (871) Lo que se baja después de abrir: las tomas del vuelo, al entrar a la tele, y la cueva y la espalda de la maqueta, al ir para allá. Si la descarga falla, la tele y el recorrido siguen, y se vuelve a pedir.
//   node tests/lo_de_despues.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

/** La espera antes de volver a pedir, de segundos a un cuarto de segundo. */
const DEPRISA = () => { const pon = window.setTimeout.bind(window); window.setTimeout = /** @type {any} */ ((/** @type {any} */ f, ms = 0, /** @type {any[]} */ ...a) => pon(f, ms === 30_000 || ms === 4000 ? 250 : ms, ...a)); };
const b = await chromium.launch(), s = await servidor('anio');
/** Una página en la que la primera vez no llega `archivo`, y la segunda espera a que se le deje pasar. Devuelve cuántas veces se pidió. */
async function sin(/** @type {string} */ archivo, /** @type {string} */ ruta) {
  const { p, abrir, cerrar } = await pagina(b, s.url, { width: 1920, height: 1080, hora: 11, config: { tresd: '3d' } }), veces = { n: 0, deja: () => {} }, puerta = new Promise((ya) => { veces.deja = () => ya(true); });
  p.setDefaultTimeout(60_000);
  for (const f of [sinTarjeta, appSinTarjeta, DEPRISA]) await p.addInitScript(f);
  await p.route(`**/${archivo}*`, async (r) => { if (!veces.n++) return r.abort(); await puerta; await r.continue(); });
  await p.route('**/paisaje-3d.js*', async (r) => { const q = await r.fetch(); await r.fulfill({ response: q, body: (await q.text()).replace('const v = await montar(', 'const v = window.__valle = await montar(') }); });
  await abrir(ruta);
  await p.waitForFunction(() => /** @type {any} */ (window).__valle);
  return { p, cerrar, veces };
}
try {
  {
    const { p, cerrar, veces } = await sin('valle-3d-vuelo-plano', '/#tv');
    await p.evaluate(async () => { const w = /** @type {any} */ (window), url = performance.getEntriesByType('resource').map((r) => r.name).find((n) => n.includes('/tresd.js')); w.__tele = (await import(/** @type {string} */ (url))).tele; });
    await p.waitForFunction(() => /** @type {any} */ (window).__tele.compra);
    const VUELA = () => { const nada = () => {}, w = /** @type {any} */ (window); return w.__tele.compra({ antes: 1_100_000, alSalir: nada, alLlegar: nada, alVolver: nada }); };
    assert.deepEqual(await p.evaluate(() => [/** @type {any} */ (window).__valle.tele.lista, document.documentElement.hasAttribute('data-tv-vuela')]), [false, false], 'sin las tomas, la tele sigue en lo suyo');
    assert.equal(await p.evaluate(VUELA), false, 'y la compra la dice el letrero');
    veces.deja();
    await p.waitForFunction(() => /** @type {any} */ (window).__valle.tele.lista);
    assert.equal(veces.n, 2, 'se volvió a pedir');
    await p.waitForFunction(VUELA); // en cuanto la tele está libre
    await p.waitForFunction(() => document.documentElement.dataset.tvVuela === 'compra');
    await cerrar();
  }
  {
    const { p, cerrar, veces } = await sin('valle-3d-cueva', '/?valle=3d');
    assert.equal(veces.n, 0, 'al abrir no se baja la cueva');
    await p.evaluate(() => /** @type {any} */ (window).__valle.ve('cueva'));
    veces.deja();
    await p.waitForFunction(() => /** @type {any} */ (window).__valle.cueva.dentro);
    assert.equal(veces.n, 2, 'la cueva se volvió a pedir y se entró');
    await p.evaluate(() => /** @type {any} */ (window).__valle.ve('portada'));
    await p.waitForFunction(() => !(/** @type {any} */ (window).__valle.cueva.dentro));
    await cerrar();
  }
  {
    // (874) La espalda de la maqueta: al abrir no se baja; si falla, la maqueta sale igual, sin ese bosque.
    const { p, cerrar, veces } = await sin('valle-3d-espalda', '/?valle=3d');
    assert.equal(veces.n, 0, 'al abrir no se baja la espalda');
    await p.evaluate(async () => { const v = /** @type {any} */ (window).__valle; await v.maqueta.prepara(); v.ve('maqueta'); });
    assert.equal(veces.n, 1, 'se pidió al ir a la maqueta');
    await cerrar();
  }
  console.log('871 · Sin las tomas del vuelo la tele sigue y las vuelve a pedir; con la cueva, igual; y la maqueta sale sin su espalda. Al abrir no se baja ninguna.');
} finally { await b.close(); s.parar(); }
