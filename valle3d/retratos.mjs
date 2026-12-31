// El estudio de los osos: `node retratos.mjs <lista.json> <carpeta>`. La lista son tomas [{ nombre, osos, vista }]; cada una sale en PNG con
// el fondo transparente. Lo usan el farolero de la barra y la portada de «Tu cuenta». Necesita Playwright (o CHROME).
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { alRetrato, build } from './mundos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), [, , lista, carpeta] = process.argv;
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(aqui, '../tests/'))('playwright');
const { outputFiles } = await build({ entryPoints: [join(aqui, 'fuente/retrato.js')], write: false, bundle: true, format: 'iife', target: 'es2022', minify: true, logLevel: 'warning' });
const tomas = JSON.parse(await readFile(lista, 'utf8')).map(alRetrato);
await mkdir(carpeta, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage();
  p.on('pageerror', (e) => console.error(e.stack.slice(0, 600)));
  p.on('console', (m) => m.type() === 'error' && console.error(m.text().slice(0, 600)));
  await p.setContent('<!doctype html><body></body>');
  await p.addScriptTag({ content: outputFiles[0].text });
  await p.waitForFunction(() => window.listo);
  await p.evaluate((n) => { window.lista = n; }, basename(lista, '.json'));
  for (const { nombre, osos, vista } of tomas) {
    const url = await p.evaluate(([o, v]) => window.retrata(o, v), [osos, vista]);
    await writeFile(resolve(carpeta, `${nombre}.png`), Buffer.from(url.split(',')[1], 'base64'));
  }
  console.log(`${tomas.length} tomas en ${resolve(carpeta)}`);
} finally { await b.close(); }
