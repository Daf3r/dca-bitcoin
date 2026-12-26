// La hoja de los «Tú» por seis lados: como `valle3d/vueltas.mjs`, con más aire para los sombreros altos. Se corre desde la carpeta `valle3d` del repositorio de prueba,
// después de `pon.mjs --todos`: `MUNDO= node <aquí>/hoja.mjs <hoja.png> tu-valle tu-reino … [--cuerpo]`. Sin `--cuerpo`, solo la cabeza y el pecho.
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
const { build } = await import(`${process.cwd()}/mundos.mjs`);

const aqui = process.cwd(), cuerpo = process.argv.includes('--cuerpo');
const [salida, ...quienes] = process.argv.slice(2).filter((a) => a !== '--cuerpo');
if (!quienes.length) { console.error('Uso: node vueltas.mjs <hoja.png> <quien[+prenda…]> …'); process.exit(1); }
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(aqui, '../tests/'))('playwright');
const { outputFiles } = await build({ entryPoints: [join(aqui, 'fuente/retrato.js')], write: false, bundle: true, format: 'iife', target: 'es2022', minify: true, logLevel: 'warning' });
// De frente, tres cuartos, un perfil, tres cuartos por detrás, la espalda y el otro perfil.
const LADOS = [0, 0.8, 1.571, 2.5, 3.1416, -1.571], vista = { an: 320, al: 340, x: 0, y: cuerpo ? 62 : 88, d: cuerpo ? 470 : 330, sube: 0.12, k: 1, linea: 0.0019 };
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
