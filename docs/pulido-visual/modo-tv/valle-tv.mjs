// El valle de la app con dos cosas de más, solo para estos bocetos: una vista «tv» que mira desde donde se le diga (`window.__tomaTV`) y lo que
// planta escena-tv.js (el letrero del mirador y el cartero de la versión B). No toca app/ ni valle3d/: se compila aparte y estudio.mjs lo sirve en
// lugar de valle-3d.js.   node valle-tv.mjs <carpeta>
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from '../../../valle3d/node_modules/esbuild/lib/main.js';
import { delMundo } from '../../../valle3d/mundos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), fuente = join(aqui, '../../../valle3d/fuente');
/** La vista de más, dentro de la lista de las de siempre. */
const conVista = { name: 'vista-tv', setup(b) {
  // letrero.js vive aquí y usa las piezas del valle.
  b.onResolve({ filter: /letrero(-tv)?\.js$/ }, () => ({ path: join(aqui, 'letrero.js'), namespace: 'letrero-tv' }));
  b.onResolve({ filter: /letrero-prado\.js$/ }, () => ({ path: join(aqui, 'letrero-prado.js'), namespace: 'letrero-tv' }));
  b.onLoad({ filter: /./, namespace: 'letrero-tv' }, async ({ path }) => ({ contents: await readFile(path, 'utf8'), resolveDir: fuente, loader: 'js' }));
  b.onLoad({ filter: /fuente\/montar\.js$/ }, async ({ path }) => {
    const t = await readFile(path, 'utf8'), ancla = '  const VISTAS = {\n';
    if (!t.includes(ancla)) throw new Error('montar.js cambió: no está la lista de vistas');
    return { contents: t.replace(ancla, `${ancla}    get tv() { return globalThis.__tomaTV(portada()); },\n`), resolveDir: fuente, loader: 'js' };
  });
} };
export async function compila(carpeta) {
  const contents = await readFile(join(aqui, 'escena-tv.js'), 'utf8');
  await Promise.all(['', 'reino'].map(async (mundo) => {
    const { outputFiles } = await build({
      stdin: { contents, resolveDir: fuente, sourcefile: 'escena-tv.js' }, write: false, bundle: true, format: 'esm', target: 'es2022', minify: true, legalComments: 'none',
      supported: { 'template-literal': false }, plugins: [conVista, delMundo(mundo, { cocido: 'aparte' })], define: { MUNDO_TV: JSON.stringify(mundo || 'valle') },
    });
    await writeFile(join(carpeta, `valle-3d${mundo && `-${mundo}`}.js`), `;${outputFiles[0].text}`);
  }));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { await compila(process.argv[2]); console.log('listo'); }
