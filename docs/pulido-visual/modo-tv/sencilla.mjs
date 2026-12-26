// Los bocetos sin el valle en 3D: node sencilla.mjs <carpeta> <plan.json>   plan: [{ n, v: 'p'|'d'|'', efectos, hora, libro, turno, w, h }]
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { navegador, tele } from './estudio.mjs';
const aqui = dirname(fileURLToPath(import.meta.url)), [dir, lista] = process.argv.slice(2), b = await navegador();
const [boceto, css] = await Promise.all(['boceto.js', 'boceto.css'].map((n) => readFile(join(aqui, n), 'utf8')));
for (const q of JSON.parse(await readFile(lista, 'utf8'))) {
  const t = await tele(b, { libro: q.libro, hora: q.hora, efectos: q.efectos ?? 'esenciales', width: q.w ?? 1920, height: q.h ?? 1080 });
  await t.p.waitForSelector('html[data-tv]', { state: 'attached' });
  await t.p.route('**/boceto-tv.js', (r) => r.fulfill({ contentType: 'text/javascript', body: boceto }));
  for (const n of ['dia', 'noche']) await t.p.route(`**/letrero-${n}.webp`, async (r) => r.fulfill({ contentType: 'image/webp', body: await readFile(join(aqui, `letrero-${n}.webp`)) }));
  // El cuadro de la historia pasa cada tanto por encima: aquí se quita, para ver la portada.
  await t.p.evaluate(() => { const h = new CSSStyleSheet(); h.replaceSync('#tv-marco { display: none !important; }'); document.adoptedStyleSheets = [...document.adoptedStyleSheets, h]; });
  await t.p.waitForTimeout(2500);
  if (q.v) await t.p.evaluate(async ([v, css, k]) => { await (await import('/boceto-tv.js')).pon(v, css); window.muestra(k, 1, { gira: false }); }, [q.v, css, q.turno ?? 'vale']);
  await t.p.waitForTimeout(1500);
  await t.p.screenshot({ path: `${dir}/${q.n}.png` });
  console.log(q.n, await t.p.evaluate(() => `${document.documentElement.dataset.efectos} 3d:${document.documentElement.hasAttribute('data-tresd')}`));
  await t.cierra();
}
await b.close();
