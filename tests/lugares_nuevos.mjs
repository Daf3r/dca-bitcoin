// Los lugares nuevos del valle (550 a 555). Libros de prueba, sin tarjeta gráfica y sin red.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

/** (551) Con cada bloque que llega mientras se mira, un aviso para el faro; ni al abrir, ni con la misma altura, ni tras un rato sin mirar. */
async function elFaroYLosBloques(b, url) {
  const { p, abrir, cerrar } = await pagina(b, url, { width: 900, height: 700, hora: '10' });
  let altura = 900_010;
  await p.route('**/api/red', async (r) => { const de = await (await r.fetch()).json(); await r.fulfill({ json: { ...de, configurado: true, estado: 'al-dia', bloque: { ...de.bloque, altura } } }); });
  await p.addInitScript(() => { window.destellos = 0; document.addEventListener('libro:bloque', () => window.destellos++); });
  await abrir('/?motor=svg');
  const pide = () => Promise.all([p.waitForResponse('**/api/red'), p.evaluate(() => window.dispatchEvent(new Event('libro:nodo-ya')))]).then(() => p.waitForTimeout(150));
  await pide();
  assert.equal(await p.evaluate(() => window.destellos), 0, 'la altura de siempre no es un bloque nuevo');
  for (const n of [1, 2]) {
    altura++;
    await pide();
    assert.equal(await p.evaluate(() => window.destellos), n, 'cada bloque, un destello, también dentro de los diez minutos de la campana');
  }
  await p.evaluate(() => { const a = Date.now; Date.now = () => a() + 400_000; });
  altura += 3;
  await pide();
  assert.equal(await p.evaluate(() => window.destellos), 2, 'lo que llegó mientras no se miraba no cuenta');
  await cerrar();
}

const b = await chromium.launch(), s = await servidor('hoy');
try {
  await elFaroYLosBloques(b, s.url);
  console.log('550 a 555 · El faro da un destello con cada bloque que llega, y solo entonces.');
} finally { await b.close(); s.parar(); }
