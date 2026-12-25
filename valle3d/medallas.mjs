// Las medallas de «La vitrina»: `node medallas.mjs <carpeta> [clave…]` saca en PNG cada una terminada (`c100-5.png`), su dorso (`c100-6.png`)
// y sus cinco pasos en madera (`c100-0.png`…). Después, `python medallas.py <carpeta>`. Las claves son las de lib.js: medallas(). Necesita Playwright (o CHROME).
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './mundos.mjs';

const ROJO = ['#c23a2c', '#ffe1b0'], AZUL = ['#1f5f9e', '#ffe1b0'], MORADO = ['#6a3fa6', '#ffe1b0'], VERDE = ['#1f8576', '#ffe9b8'], CIRUELA = ['#8a3f66', '#ffe1c8'];
const compras = [10, 25, 50, 100, 200, 300, 500, 750, 1000].map((v) => ({ clave: `c${v}`, tipo: 'compras', valor: v, grado: v >= 100 ? 3 : v >= 50 ? 2 : 1, texto: [String(v), 'COMPRAS'], cinta: v >= 100 ? MORADO : v >= 50 ? AZUL : ROJO }));
const tiempo = [6, 12, 24, 36, 60, 120].map((v) => ({ clave: `t${v}`, tipo: 'tiempo', valor: v, grado: v >= 36 ? 3 : v >= 12 ? 2 : 1, texto: v < 12 ? [String(v), 'MESES'] : [String(v / 12), v === 12 ? 'AÑO' : 'AÑOS'], cinta: v >= 36 ? CIRUELA : v >= 12 ? AZUL : VERDE }));
const aqui = dirname(fileURLToPath(import.meta.url)), [, , carpeta, ...solo] = process.argv, PASOS = (process.env.PASOS ?? '0,1,2,3,4,5,6').split(',').map(Number);
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(aqui, '../tests/'))('playwright');
const { outputFiles } = await build({ entryPoints: [join(aqui, 'fuente/medalla.js')], write: false, bundle: true, format: 'iife', target: 'es2022', minify: true, logLevel: 'warning' });
const letra = (await readFile(join(aqui, '../app/static/fonts/bricolage.woff2'))).toString('base64');
await mkdir(carpeta, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage();
  p.on('pageerror', (e) => console.error(e.stack.slice(0, 600)));
  p.on('console', (m) => m.type() === 'error' && console.error(m.text().slice(0, 600)));
  await p.setContent(`<!doctype html><style>@font-face{font-family:Bricolage;src:url(data:font/woff2;base64,${letra});font-weight:200 800}</style><body></body>`);
  await p.evaluate(() => Promise.all([document.fonts.load('800 80px Bricolage'), document.fonts.load('700 40px Bricolage')]));
  await p.addScriptTag({ content: outputFiles[0].text });
  await p.waitForFunction(() => window.listo);
  for (const m of [...compras, ...tiempo]) {
    if (solo.length && !solo.includes(m.clave)) continue;
    for (const paso of PASOS) {
      const vista = paso > 4 ? {} : { al: 300, y: 0, d: 7.9 };
      const url = await p.evaluate(([x, n, v]) => window.acuna(x, n, v), [m, paso, vista]);
      await writeFile(resolve(carpeta, `${m.clave}-${paso}.png`), Buffer.from(url.split(',')[1], 'base64'));
    }
    console.log(m.clave);
  }
} finally { await b.close(); }
