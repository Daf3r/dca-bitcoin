// 469 · La foto de fin de año en Historia: un marco por diciembre desde la primera compra, la de este año a partir de las tres y media del
// 31, y la foto en grande, que se recorre con el teclado y se guarda con su año escrito.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright';
import { comprobarToque, pagina, servidor } from './segunda_base.mjs';

const b = await chromium.launch(), srvs = [];
const libro = async (escenario) => { const s = await servidor(escenario); srvs.push(s); return s.url; };
try {
  const largo = await libro('largo'), nuevo = await libro('hoy');
  const abre = async (url, op) => {
    const x = await pagina(b, url, { hora: '11', dia: '2026-12-23', ...op });
    await x.abrir();
    await x.p.evaluate(() => { document.querySelector('[data-pestana="historia"]').click(); document.getElementById('dh-fotos').scrollIntoView({ block: 'center' }); });
    await x.p.waitForFunction(() => document.getElementById('dh-fotos').dataset.clave);
    return x;
  };
  const marcos = (p) => p.evaluate(() => [...document.querySelectorAll('#dh-fotos .fda-marco:has(text)')].map((m) => [Number(m.querySelector('text').textContent), m.querySelector('text').textContent, getComputedStyle(m.querySelector('.foto')).backgroundImage.match(/foto-ano-(\d)/)?.[1]]));
  const debe = (de, a) => Array.from({ length: de - a + 1 }, (_, i) => [de - i, String(de - i), String((de - i) % 4)]);

  for (const op of [{ width: 1920, height: 1080 }, { width: 390 }, { width: 320, tema: 'oscuro', hora: '20' }, { width: 844, height: 390, lector: true }]) {
    const { p, cerrar } = await abre(largo, op);
    const l = await marcos(p);
    assert.deepEqual(l, debe(2025, 2025), 'colgada, la última; las demás se pasan en grande (504)');
    assert.match(await p.innerText('#dh-fotos .secundario'), /^Ver las \d fotos$/);
    assert.match(await p.innerText('#dh-fotos p'), /La de 2026 se toma el 31 de diciembre por la tarde\.$/);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `sin desbordar a ${op.width}`);
    // En grande: el foco entra, los pasos llegan hasta los extremos y, al cerrar, vuelve al marco.
    await p.locator('#dh-fotos button').focus();
    await p.keyboard.press('Enter');
    assert.equal(await p.innerText('#fda-t'), 'La foto de 2025');
    assert.equal(await p.innerText('#fda-dice'), 'Esta vez parpadeó la panadera.');
    assert.equal(await p.locator('#d-foto-ano .sig').isDisabled(), true);
    await p.locator('#d-foto-ano .ant').click();
    assert.equal(await p.innerText('#fda-t'), 'La foto de 2024');
    await comprobarToque(p, ['#d-foto-ano .cerrar', '#d-foto-ano .ant', '#d-foto-ano .fda-guarda']);
    const caja = await p.evaluate(() => { const d = document.getElementById('d-foto-ano'), r = d.getBoundingClientRect(); return [r.left >= 0, r.top >= 0, r.right <= innerWidth, r.bottom <= innerHeight, d.scrollWidth <= d.clientWidth]; });
    assert.deepEqual(caja, [true, true, true, true, true], `la foto cabe a ${op.width}`);
    if (op.width === 1920) {
      const [baja] = await Promise.all([p.waitForEvent('download'), p.locator('.fda-guarda').click()]), jpg = fs.readFileSync(await baja.path());
      assert.equal(baja.suggestedFilename(), 'foto-del-valle-2024.jpg');
      assert.ok(jpg.length > 150_000 && jpg[0] === 0xff && jpg[1] === 0xd8, 'un JPG entero');
    }
    await p.keyboard.press('Escape');
    await p.waitForFunction(() => !document.getElementById('d-foto-ano') && document.activeElement.matches('#dh-fotos button'));
    await cerrar();
  }
  // El 31: antes de las tres y media todavía no; después, ya está colgada.
  for (const [hora, ultimo, texto] of [['15.4', 2025, /La de 2026 se toma hoy a las 3:30 de la tarde\.$/], ['15.6', 2026, /La de este año ya está colgada\.$/]]) {
    const { p, cerrar } = await abre(largo, { width: 1280, height: 800, dia: '2026-12-31', hoy: '2026-12-31', hora });
    assert.equal((await marcos(p))[0][0], ultimo);
    assert.match(await p.innerText('#dh-fotos p'), texto);
    await cerrar();
  }
  // Un libro de este año: un solo renglón, sin marcos vacíos.
  const { p, cerrar } = await abre(nuevo, {});
  assert.deepEqual([await marcos(p), await p.innerText('#dh-fotos p')], [[], 'La primera se toma el 31 de diciembre por la tarde.']);
  assert.ok(await p.evaluate(() => document.getElementById('dh-fotos').offsetHeight) < 130);
  await cerrar();
  console.log('469 · La foto de fin de año: un marco por diciembre, la de hoy a su hora, en grande, con teclado y guardada con su año.');
} finally { for (const s of srvs) s.parar(); await b.close(); }
