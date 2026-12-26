// Las letras de A y las de un momento de D, solas y en transparente, para la película: node letras.mjs <js> <carpeta> <mundo|-> <hora> <toma.json> [turno]
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { navegador, tele } from './estudio.mjs';
const aqui = dirname(fileURLToPath(import.meta.url)), [js, dir, mundo, hora, lista, turno = 'vale', v = 'd'] = process.argv.slice(2), toma = JSON.parse(await readFile(lista, 'utf8'));
const [boceto, css] = await Promise.all(['boceto.js', 'boceto.css'].map((n) => readFile(join(aqui, n), 'utf8')));
const b = await navegador(), t = await tele(b, { js, mundo: mundo === '-' ? '' : mundo, hora: +hora, width: 1280, height: 720 });
await t.p.route('**/boceto-tv.js', (r) => r.fulfill({ contentType: 'text/javascript', body: boceto }));
await t.p.evaluate(async ([css, v]) => {
  await (await import('/boceto-tv.js')).pon(v, css);
  const h = new CSSStyleSheet();
  h.replaceSync('html, body { background: none !important; } body > :not(#boceto), html::before, body::before, body::after { visibility: hidden !important; } body > :not(#boceto) * { visibility: hidden !important; } #boceto { visibility: visible !important; }');
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, h];
}, [css, v]);
const noche = +hora >= 18.5 || +hora < 5.5, foto = (n) => t.p.waitForTimeout(900).then(() => t.p.screenshot({ path: `${dir}/${n}.png`, omitBackground: true }));
await t.p.evaluate((k) => window.muestra(k, 1), turno);
await foto('a');
await t.p.evaluate(([k, op]) => { window.muestra('', 1); window.reposa(false, 1); window.grande(k, 1, op); }, [toma.grande, noche && toma.veloNoche ? { velo: toma.veloNoche } : {}]);
await foto('g');
console.log('letras', mundo, hora, toma.grande); await t.cierra(); await b.close();
