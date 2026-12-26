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
  // El farolero sube de la barra de abajo por donde ahora está el letrero: pasa por su izquierda en lugar de taparle la letra.
  b.onLoad({ filter: /fuente\/luces\.js$/ }, async ({ path }) => {
    const t = await readFile(path, 'utf8'), de = 'ABAJO = [[-6, 127], [-8.5, 120], [-13.4, 113]]';
    if (!t.includes(de)) throw new Error('luces.js cambió: no está el camino del farolero');
    return { contents: t.replace(de, 'ABAJO = [[-13.9, 127], [-13.7, 119], [-14, 113.5]]'), resolveDir: fuente, loader: 'js' };
  });
  // En el prado de delante solo alumbran las lámparas de la plaza y la del momento: aquí también la 14, la del farolito del letrero.
  b.onLoad({ filter: /fuente\/materiales\.js$/ }, async ({ path }) => {
    const t = await readFile(path, 'utf8'), de = '? 11 : 16;\n';
    if (t.split(de).length !== 2) throw new Error('materiales.js cambió: no está la novena lámpara de la villa');
    return { contents: t.replace(de, `${de}  if (villa && vMundo.z > 112. && length(uLamp[14].xyz - vMundo)/uLamp[14].w < length(uLamp[nona].xyz - vMundo)/uLamp[nona].w) nona = 14;\n`), resolveDir: fuente, loader: 'js' };
  });
  b.onLoad({ filter: /fuente\/montar\.js$/ }, async ({ path }) => {
    const t = await readFile(path, 'utf8'), ancla = '  const VISTAS = {\n';
    if (!t.includes(ancla)) throw new Error('montar.js cambió: no está la lista de vistas');
    // La B mira un poco más abajo: así el letrero sube a la zona que ninguna tele recorta (`__baja`: qué parte del alto de la pantalla).
    const casa = '    if (!v) return ancha;\n';
    if (!t.includes(casa)) throw new Error('montar.js cambió: no está el encuadre de la portada');
    return { contents: t.replace(ancla, `${ancla}    get tv() { return globalThis.__tomaTV(portada()); },\n`).replace(casa, `    ancha.o.y -= 340 * Math.tan((ancha.fov * Math.PI) / 360) * (globalThis.__baja ?? 0);\n${casa}`), resolveDir: fuente, loader: 'js' };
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
