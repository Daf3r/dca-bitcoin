// (698) Las piezas del letrero de la portada, sueltas y con el fondo transparente, para donde no hay valle en 3D y para mientras llega: `[MUNDO=reino] node letrero-prado.mjs <carpeta>`, y
// se arma la lámina con letrero-prado.py. Se retrata el letrero de verdad, el del monitor y el del teléfono, dos veces, sobre negro y sobre blanco, y de la diferencia sale la transparencia.
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from './mundos.mjs';
import { chromium } from '../tests/node_modules/playwright/index.mjs';

const [, , dir = 'letrero-prado'] = process.argv;
await mkdir(dir, { recursive: true });
/** Las formas que se retratan, con las medidas de app/static/letrero.js en grande: `k` píxeles por metro. La lámina se recorta con estos mismos números (letrero-prado.py). */
const FORMAS = [
  { k: 56, alto: 262, tablas: [[0, 125, 420, 102], [-60, 228, 300, 80]], farol: [140, 200, 90], dice: [] }, // el del monitor: la parada, el precio y el farolito que cuelga
  { k: 45, alto: 230, tablas: [[0, 144, 360, 132]], farol: [0, 230], dice: [] }, // el del teléfono, con el farolito encima
];
const entrada = `import * as T from 'three';
import { montar } from './montar.js';
window.letrero = async (hora, forma) => {
  const c = document.createElement('canvas'); let a;
  const v = await montar(c, { caja: () => [1440, 800], pie: () => 0, margen: () => [330, 26], altitud: 0.3, hora, vista: 'portada', fijo: true, foto: true, dia: { hoy: '2027-06-10' }, poste: () => [720, 640, forma], alArmar: (x) => { a = x; } });
  v.cuadro({ t: 40, dt: 0.1 });
  const G = v.plantaPoste() && v.poste, sale = [];
  if (!G) throw new Error('no se plantó');
  G.children[1].visible = false; // el resplandor, en la página: aquí saldría recortado
  for (const o of a.e.children) if (o !== G && !o.isLight) o.visible = false;
  a.e.fog = null;
  a.r.shadowMap.needsUpdate = true;
  for (const tono of ['#000', '#fff']) { a.e.background = new T.Color(tono); a.r.setRenderTarget(null); a.r.render(a.e, a.cam); sale.push(c.toDataURL('image/png')); }
  return sale;
};`;
const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: fileURLToPath(new URL('fuente', import.meta.url)) }, write: false, bundle: true, format: 'iife', logLevel: 'warning' });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const hora of ['dia', 'tarde', 'noche']) for (const [n, forma] of FORMAS.entries()) {
  const p = await b.newPage();
  p.on('pageerror', (e) => { console.error(e.message); process.exitCode = 1; });
  p.setDefaultTimeout(0);
  await p.addScriptTag({ content: outputFiles[0].text });
  for (const [i, f] of (await p.evaluate(([h, q]) => window.letrero(h, q), [hora, forma])).entries()) await writeFile(`${dir}/prado-${hora}-${n}-${i}.png`, Buffer.from(f.split(',')[1], 'base64'));
  await p.close();
}
await b.close();
console.log('✓ letrero del prado');
