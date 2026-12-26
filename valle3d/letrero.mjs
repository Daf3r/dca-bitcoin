// (686) La foto del letrero de la tele, solo y con el fondo transparente, para donde no hay valle en 3D: `[MUNDO=reino] node letrero.mjs <carpeta>`, y se revela con letrero.py.
// Se retrata dos veces, sobre negro y sobre blanco, y de la diferencia sale la transparencia. Va sin letras: las pone la página.
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from './mundos.mjs';
import { chromium } from '../tests/node_modules/playwright/index.mjs';

const [, , dir = 'letrero'] = process.argv;
await mkdir(dir, { recursive: true });
const entrada = `import * as T from 'three';
import { montar } from './montar.js';
window.letrero = async (hora) => {
  const c = document.createElement('canvas'); let a;
  const v = await montar(c, { caja: () => [3840, 2160], altitud: 0.3, hora, fijo: true, foto: true, dia: { hoy: '2027-06-10' }, alArmar: (x) => { a = x; } });
  v.tele.pon(true); v.tele.letrero.ve('a', true); v.ve('portada', 0); v.cuadro({ t: 40, dt: 0.1 });
  const G = v.tele.letrero.grupo, sale = [];
  for (const o of a.e.children) if (o !== G && !o.isLight) o.visible = false;
  G.traverse((o) => { if (o.isMesh && o.renderOrder === 3) o.visible = false; });
  a.e.fog = null;
  for (const tono of ['#000', '#fff']) { a.e.background = new T.Color(tono); a.r.setRenderTarget(null); a.r.render(a.e, a.cam); sale.push(c.toDataURL('image/png')); }
  return sale;
};`;
const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: fileURLToPath(new URL('fuente', import.meta.url)) }, write: false, bundle: true, format: 'iife', logLevel: 'warning' });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const hora of ['dia', 'noche']) {
  const p = await b.newPage();
  p.on('pageerror', (e) => { console.error(e.message); process.exitCode = 1; });
  p.setDefaultTimeout(0);
  await p.addScriptTag({ content: outputFiles[0].text });
  for (const [i, f] of (await p.evaluate((h) => window.letrero(h), hora)).entries()) await writeFile(`${dir}/letrero-${hora}-${i}.png`, Buffer.from(f.split(',')[1], 'base64'));
  await p.close();
}
await b.close();
console.log('✓ letrero');
