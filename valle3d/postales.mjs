// Fotos del valle en 3D para las tarjetas de la app: `node postales.mjs <lista.json> <carpeta>`. Cada toma es
// { nombre, an, al, dia, foto }, y `foto` es lo que recibe `cuadro` (montar.js): { t, p, o, fov, horas, altitud, anda },
// más `junto`. Sale en PNG.
import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url)), [, , lista, carpeta] = process.argv;
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(aqui, '../tests/'))('playwright');
const entrada = `import { montar } from './montar.js';
let v, lienzo;
window.abre = async (an, al, dia) => {
  v?.destruye();
  lienzo?.remove();
  lienzo = document.createElement('canvas');
  document.body.append(lienzo);
  v = await montar(lienzo, { caja: () => [an, al], hora: 'dia', vista: 'portada', t: 0, foto: true, fijo: true, dia });
};
// \`junto\`: la cámara y lo que mira, contados desde un sitio del valle («tu», un refugio) en vez de desde el centro.
window.toma = ({ junto, ...q }) => {
  if (junto) {
    if (q.altitud !== undefined) v.cuadro(q);
    const d = v.donde(junto);
    q.p = q.p.map((n, i) => n + d[i]);
    q.o = q.o.map((n, i) => n + d[i]);
  }
  v.cuadro(q); 
  return lienzo.toDataURL('image/png');
};
window.donde = (k) => v.donde(k);
window.listo = true;`;
const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: join(aqui, 'fuente') }, write: false, bundle: true, format: 'iife', target: 'es2022', minify: true, logLevel: 'warning' });
const tomas = JSON.parse(await readFile(lista, 'utf8'));
await mkdir(carpeta, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  p.setDefaultTimeout(180000);
  p.on('pageerror', (e) => console.error(e.stack.slice(0, 600)));
  p.on('console', (m) => m.type() === 'error' && console.error(m.text().slice(0, 600)));
  await p.setContent('<!doctype html><body></body>');
  await p.addScriptTag({ content: outputFiles[0].text });
  await p.waitForFunction(() => window.listo);
  let antes = '';
  for (const { nombre, an, al, dia = {}, foto } of tomas) {
    const clave = JSON.stringify([an, al, dia]);
    if (clave !== antes) await p.evaluate(([w, h, d]) => window.abre(w, h, d), [an, al, dia]);
    antes = clave;
    const url = await p.evaluate((q) => window.toma(q), foto);
    await writeFile(resolve(carpeta, `${nombre}.png`), Buffer.from(url.split(',')[1], 'base64'));
  }
  console.log(`${tomas.length} fotos en ${resolve(carpeta)}`);
} finally { await b.close(); }
