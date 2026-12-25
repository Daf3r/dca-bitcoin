// node graba.mjs carpeta_de_trabajo 540x960 [parte de] [t1,t2,…]  → los cuadros, a 24 por segundo. Con tiempos sueltos, solo esos.
import { createRequire } from 'node:module';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { lanza, RAIZ } from '../el-ultimo-regalo/navegador.mjs';

const [, , trabajo, tam, i = '0', n = '1', sueltos] = process.argv, [w, h] = tam.split('x').map(Number), FPS = 24, DUR = 16;
const V3 = `${RAIZ}valle3d/`, aqui = new URL('.', import.meta.url).pathname;
const { build } = createRequire(V3)('esbuild');
const { outputFiles } = await build({ stdin: { contents: await readFile(`${aqui}../el-ultimo-regalo/escena.js`, 'utf8'), resolveDir: `${V3}fuente` }, write: false, bundle: true, format: 'iife', target: 'es2022', minify: true, logLevel: 'warning' });
const b = await lanza(['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']);
const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
p.setDefaultTimeout(900000);
p.on('pageerror', (e) => console.error(e.stack.slice(0, 900)));
p.on('console', (m) => m.type() === 'error' && console.error(m.text().slice(0, 900)));
await p.setContent('<!doctype html><body></body>');
await p.addScriptTag({ content: outputFiles[0].text });
await p.evaluate(([a, c]) => window.abre(a, c), [w, h]);
await p.evaluate((m) => { window.BOCAS = m; }, JSON.parse(await readFile(`${trabajo}/bocas.json`, 'utf8')));
await p.addScriptTag({ content: await readFile(`${aqui}planos.js`, 'utf8') });
const dir = `${trabajo}/c${w}${sueltos ? '-tira' : ''}`;
await mkdir(dir, { recursive: true });
const toma = async (t, nombre) => { const u = await p.evaluate((x) => window.cuadro(x), t); if (nombre) await writeFile(`${dir}/${nombre}.jpg`, Buffer.from(u.split(',')[1], 'base64')); };
const antes = Date.now();
if (sueltos) {
  // Para la tira: un poco antes de cada instante, para que los gestos lleguen como en la película.
  for (const [j, t] of sueltos.split(',').map(Number).entries()) { for (let k = 8; k > 0; k--) await toma(Math.max(0, t - k / FPS)); await toma(t, String(j).padStart(2, '0')); }
} else {
  const N = Math.round(DUR * FPS), de = Math.floor((N * Number(i)) / Number(n)), a = Math.floor((N * (Number(i) + 1)) / Number(n));
  for (let k = Math.max(0, de - 12); k < a; k++) await toma(k / FPS, k >= de ? String(k).padStart(5, '0') : '');
}
console.log('listo', ((Date.now() - antes) / 1000).toFixed(0), 's');
await b.close();
