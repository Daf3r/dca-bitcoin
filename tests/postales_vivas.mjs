// 604 · Las postales que respiran: con el ratón encima, la página del libro de Historia cobra vida (los osos saludan, la bandera ondea, el tren
// cruza) y al quitarlo queda como estaba; en el teléfono, al tocarla. Las tiras solo se piden entonces. La foto del día se mueve igual, con el valle
// de ese día. Con «esenciales» no se mueve nada.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const srv = await servidor('anio'), b = await chromium.launch();
/** Una página en blanco con el libro dentro, y las tiras que ha pedido. */
const libro = async (op) => {
  const x = await pagina(b, srv.url, { width: 1280, height: 800, hora: '15', ...op }), pedidas = [];
  x.p.on('request', (r) => { const n = /\/(viva-[^/?]+)\.webp/.exec(r.url()); if (n) pedidas.push(n[1]); });
  await x.p.goto(`${srv.url}/guia.html`);
  await x.p.evaluate(async () => {
    const v = document.querySelector('link[href*="styles.css"]').href.split('?')[1], m = await import(`/libro-abierto.js?${v}`), n = document.createElement('div');
    document.body.replaceChildren(n);
    n.style.cssText = 'width:320px;margin:60px auto';
    window.L = m.abrirLibro(n);
    window.E = m.escenasDelLibro;
  });
  const pon = async (e) => { await x.p.evaluate((e) => L.pon({ arte: e, fecha: '2026-05-10', sats: 21000 }, 0), e); await x.p.waitForFunction((e) => document.querySelector('.lb').dataset.escena === e, e); };
  return { ...x, pedidas, pon };
};
const vive = (p, si) => p.waitForFunction((si) => (document.querySelector('.lb').dataset.vive !== undefined) === si, si);

try {
  await Promise.all([
    (async () => {
      const { p, pedidas, pon, cerrar } = await libro();
      const escenas = await p.evaluate(() => E);
      assert.equal(escenas.length, 11);
      for (const e of escenas) {
        await p.mouse.move(5, 5);
        await pon(e);
        await vive(p, false);
        const antes = pedidas.length;
        assert.equal(await p.locator('.lb-viva').count(), 0, `${e}: quieta, sin nada de más`);
        await p.locator('.lb').hover();
        await vive(p, true);
        const l = await p.evaluate(() => Promise.all([...document.querySelectorAll('.lb-viva')].map(async (v) => {
          const i = v.firstElementChild, im = new Image(), k = getComputedStyle(i), n = Number(getComputedStyle(v).getPropertyValue('--n')), { width: w, height: h } = v.getBoundingClientRect();
          im.src = /url\("(.+)"\)/.exec(k.backgroundImage)[1];
          await im.decode();
          return { n, cabal: im.naturalWidth % n, forma: (im.naturalWidth / n / im.naturalHeight) / (w / h), anima: i.getAnimations().length, tapada: v.closest('.lb-pie').firstElementChild.className };
        })));
        assert.ok(l.length && l.length === pedidas.length - antes, `${e}: ${l.length} tiras, pedidas al pasar el ratón`);
        for (const x of l) assert.ok([16, 22, 28].includes(x.n) && x.cabal === 0 && Math.abs(x.forma - 1) < 0.12 && x.anima === 1, `${e}: ${JSON.stringify(x)}`);
      }
      // Al quitar el ratón cada uno termina lo suyo, y la página queda como estaba.
      await p.evaluate(() => { for (const a of document.getAnimations()) if (/^lb-(saluda|corre|tren)$/.test(a.animationName)) a.playbackRate = 20; });
      await p.mouse.move(5, 5);
      await vive(p, false);
      assert.equal(await p.locator('.lb-viva').count(), 0);
      // El tren da la vuelta por detrás del puente.
      await pon('tren');
      await p.locator('.lb').hover();
      await vive(p, true);
      assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.lamina-tren-3')).animationName), 'lb-tren');
      // Cambiar de página con el ratón encima: la nueva también cobra vida.
      await pon('carta');
      await p.waitForSelector('.viva-carta-2');
      await vive(p, true);
      assert.equal(await p.locator('.viva-tren-2').count(), 0);
      await cerrar();
    })(),
    (async () => {
      const { p, pedidas, pon, cerrar } = await libro({ efectos: 'esenciales' });
      await pon('campamento');
      await p.locator('.lb').hover();
      await p.waitForTimeout(400);
      assert.deepEqual([pedidas.length, await p.locator('.lb-viva').count()], [0, 0], 'con «esenciales» nada se mueve ni se pide');
      await cerrar();
    })(),
    (async () => {
      const { p, pon, cerrar } = await libro({ width: 390, height: 844 });
      await pon('bosque');
      await p.locator('.lb').dispatchEvent('pointerdown', { pointerType: 'touch' });
      await vive(p, true);
      assert.ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
      await cerrar();
    })(),
    (async () => {
      const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 1280, height: 800, dia: '2026-12-12', hora: '15', config: { tresd: '3d', pestana: 'historia' } });
      await p.addInitScript(sinTarjeta);
      await p.addInitScript(appSinTarjeta);
      await p.addInitScript(() => {
        window.pintadas = 0;
        const de = CanvasRenderingContext2D.prototype.drawImage;
        CanvasRenderingContext2D.prototype.drawImage = function (...a) { if (this.canvas.closest?.('.fd-papel')) window.pintadas++; return de.apply(this, a); };
      });
      await abrir();
      await p.waitForSelector('#dh-foto-dia:not([hidden])', { state: 'attached' });
      await p.locator('#dh-foto-dia-ver').click();
      await p.waitForSelector('.fd-papel canvas[data-ver]');
      await p.mouse.move(2, 2);
      const van = async (ms) => { const a = await p.evaluate(() => window.pintadas); await p.waitForTimeout(ms); return (await p.evaluate(() => window.pintadas)) - a; };
      await van(200);
      assert.equal(await van(300), 0, 'sin el ratón encima es una foto');
      await p.locator('.fd-papel').hover();
      assert.ok(await p.waitForFunction((n) => window.pintadas > n + 4, await p.evaluate(() => window.pintadas)), 'con él, se mueve');
      await p.mouse.move(2, 2);
      await van(200);
      assert.equal(await van(300), 0, 'y al quitarlo vuelve a ser la foto');
      await p.locator('.fd-papel').hover();
      await p.keyboard.press('Escape');
      await p.waitForFunction(() => !document.getElementById('d-foto-dia').open);
      await van(200);
      assert.equal(await van(300), 0, 'cerrado, no se pinta nada');
      await cerrar();
    })(),
  ]);
  console.log('OK · las once páginas del libro cobran vida con el ratón o el dedo, vuelven a quedarse quietas, y la foto del día se mueve igual');
} finally { srv.parar(); await b.close(); }
