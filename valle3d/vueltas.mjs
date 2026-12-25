// La hoja de revisión de un modelo: cada oso o animal por seis lados, en un solo PNG. `node vueltas.mjs <hoja.png> <quien[+prenda…]> …`,
// por ejemplo `node vueltas.mjs /tmp/hoja.png guia+bonete osezno+gorro caminante-nido animal:gato`. Con `--cuerpo`, de cuerpo entero.
// Qué se mira en ella está en LEEME.md, «Revisión de un modelo». Necesita Playwright (o PLAYWRIGHT), como retratos.mjs.
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './mundos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), cuerpo = process.argv.includes('--cuerpo');
const [salida, ...quienes] = process.argv.slice(2).filter((a) => a !== '--cuerpo');
if (!quienes.length) { console.error('Uso: node vueltas.mjs <hoja.png> <quien[+prenda…]> …'); process.exit(1); }
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(aqui, '../tests/'))('playwright');
const { outputFiles } = await build({ entryPoints: [join(aqui, 'fuente/retrato.js')], write: false, bundle: true, format: 'iife', target: 'es2022', minify: true, logLevel: 'warning' });
// De frente, tres cuartos, un perfil, tres cuartos por detrás, la espalda y el otro perfil.
const LADOS = [0, 0.8, 1.571, 2.5, 3.1416, -1.571], vista = { an: 300, al: 300, x: 0, y: cuerpo ? 54 : 86, d: cuerpo ? 400 : 300, sube: 0.12, k: 1, linea: 0.0019 };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage();
  p.on('pageerror', (e) => console.error(e.stack.slice(0, 600)));
  await p.setContent('<!doctype html><body></body>');
  await p.addScriptTag({ content: outputFiles[0].text });
  await p.waitForFunction(() => window.listo);
  const url = await p.evaluate(async ([filas, lados, v]) => {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = lados.length * v.an; c.height = filas.length * v.al;
    // El fondo es de un verde medio: ni el pelo blanco ni una prenda oscura se pierden en él.
    g.fillStyle = '#7fa26a'; g.fillRect(0, 0, c.width, c.height);
    for (const [y, q] of filas.entries()) for (const [x, ry] of lados.entries()) {
      const [quien, ...prendas] = q.split('+'), i = new Image();
      i.src = window.retrata([{ quien, t: 1, ry, fase: 0.0012, prendas: prendas.map((n) => [n]) }], v);
      await i.decode();
      g.drawImage(i, x * v.an, y * v.al, v.an, v.al);
    }
    return c.toDataURL('image/png');
  }, [quienes, LADOS, vista]);
  await writeFile(salida, Buffer.from(url.split(',')[1], 'base64'));
  console.log(`${quienes.length} × ${LADOS.length} en ${salida}`);
} finally { await b.close(); }
