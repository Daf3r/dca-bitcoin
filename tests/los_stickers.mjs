// 605 · Los stickers del pueblo: los veinticuatro archivos son los de la lista, miden lo que piden los chats y no llevan nada del libro; se abren desde
// «Para llevar», se elige uno y se copia, se guarda o se manda en PNG con el fondo transparente. También para quien solo mira.
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { chromium } from 'playwright';
import { pagina, raiz, servidor } from './segunda_base.mjs';

const lista = JSON.parse(await readFile(`${raiz}valle3d/stickers.json`, 'utf8')), archivos = (await readdir(`${raiz}app/static`)).filter((n) => /^sticker-.+\.webp$/.test(n));
const srv = await servidor('anio'), b = await chromium.launch();
/** Lo que lleva un PNG: lo que mide y si sus esquinas son transparentes. */
const mira = (p, base64) => p.evaluate(async (d) => {
  const im = await createImageBitmap(new Blob([Uint8Array.from(atob(d), (x) => x.charCodeAt(0))], { type: 'image/png' })), c = document.createElement('canvas');
  c.width = im.width; c.height = im.height;
  const k = c.getContext('2d');
  k.drawImage(im, 0, 0);
  return [c.width, c.height, k.getImageData(1, 1, 1, 1).data[3], k.getImageData(256, 200, 1, 1).data[3]];
}, base64);

try {
  await Promise.all([
    (async () => {
      const x = await pagina(b, srv.url, { width: 1920, height: 1080, hora: '20', config: { pestana: 'historia' } }), { p } = x;
      await p.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: srv.url });
      await x.abrir();
      const js = await p.evaluate(async () => (await import(`/stickers.js?${document.querySelector('script[type="module"][src*="app.js"]').src.split('?')[1]}`)).STICKERS);
      assert.deepEqual(js.map(([k, f]) => [k, f]), lista.map((q) => [q.nombre, q.frase]), 'la lista de la app es la de las fotos');
      assert.deepEqual(archivos.sort(), lista.map((q) => `sticker-${q.nombre}.webp`).sort(), 'ni falta ni sobra un archivo');
      for (const n of archivos) assert.ok((await stat(`${raiz}app/static/${n}`)).size < 100_000, `${n} cabe en un chat`);
      assert.ok(!lista.some((q) => /\d|sat|bitcoin|btc|\$/i.test(q.frase)), 'nada del libro');
      await p.click('#dh-stickers');
      await p.waitForSelector('#d-stickers[open]');
      assert.equal(await p.locator('.st-todos button').count(), 24);
      assert.equal(await p.locator('.st-uno img').getAttribute('alt'), 'Buenas noches Lo dice el farolero.', 'de noche se abre por el del farolero');
      await p.locator('.st-todos button[aria-label^="¡Gracias!"]').click();
      assert.equal(await p.locator('.st-todos [aria-pressed="true"]').getAttribute('value'), '5');
      assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.st-pie button:not([hidden])')].map((e) => [e.textContent, !e.classList.contains('secundario')])), [['Copiar', true], ['Guardar', false]], 'un solo botón principal');
      await p.click('.st-copia');
      await p.waitForFunction(() => /^Copiado/.test(document.querySelector('.st-dice').textContent));
      const pegado = await p.evaluate(async () => { const [q] = await navigator.clipboard.read(), b = new Uint8Array(await (await q.getType('image/png')).arrayBuffer()); let s = ''; for (const v of b) s += String.fromCharCode(v); return btoa(s); });
      assert.deepEqual(await mira(p, pegado), [512, 512, 0, 255]);
      const [baja] = await Promise.all([p.waitForEvent('download'), p.click('.st-guarda')]);
      assert.equal(baja.suggestedFilename(), 'sticker-gracias.png');
      assert.deepEqual(await mira(p, (await readFile(await baja.path())).toString('base64')), [512, 512, 0, 255]);
      await p.keyboard.press('Escape');
      await p.waitForSelector('#d-stickers', { state: 'detached' });
      assert.equal(await p.evaluate(() => document.activeElement.id), 'dh-stickers', 'el foco vuelve a su botón');
      await x.cerrar();
    })(),
    (async () => {
      const x = await pagina(b, srv.url, { width: 320, height: 640, lector: true, hora: '8', dia: '2026-12-24', config: { pestana: 'historia', letra: 'grande' } }), { p } = x;
      await p.addInitScript(() => { navigator.canShare = () => true; navigator.share = async (q) => { window.mandado = q.files.map((f) => [f.name, f.type, f.size > 5000]); }; });
      await x.abrir();
      await p.click('#dh-stickers');
      await p.waitForSelector('#d-stickers[open]');
      assert.match(await p.locator('.st-uno img').getAttribute('alt'), /^¡Feliz Navidad!/, 'el 24 se abre por el de Navidad');
      const r = await p.evaluate(() => { const d = document.querySelector('#d-stickers'), a = d.querySelector('.st-uno').getBoundingClientRect(), t = d.querySelector('.st-todos').getBoundingClientRect(); return { ancho: d.scrollWidth - d.clientWidth, monta: a.bottom > t.top + 1, lista: t.height, dedo: Math.min(...[...d.querySelectorAll('button:not([hidden])')].map((e) => e.getBoundingClientRect().height)) }; });
      assert.ok(r.ancho <= 0 && !r.monta && r.lista > 100 && r.dedo >= 47.5, JSON.stringify(r));
      await p.click('.st-manda');
      await p.waitForFunction(() => window.mandado);
      assert.deepEqual(await p.evaluate(() => window.mandado), [['sticker-feliz-navidad.png', 'image/png', true]]);
      await x.cerrar();
    })(),
  ]);
  console.log('OK · veinticuatro stickers sin nada del libro: se copian, se guardan y se mandan');
} finally { srv.parar(); await b.close(); }
