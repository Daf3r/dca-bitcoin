// Compila la demostración a una carpeta que se abre sola: index.html, valle.js, valle.css y las letras. Sin llamadas a terceros.
// Uso: node compilar.mjs [carpeta de salida]   · la demostración
//      node compilar.mjs --app                 · la escena para la app: app/static/valle-3d.js y la de cada mundo, valle-3d-<mundo>.js (no se editan a mano)
//      node compilar.mjs --grafica <carpeta>   · la prueba de la gráfica: mide un equipo con el mismo valle
import { build } from 'esbuild';
import { copyFile, mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cuece } from './cuece.mjs';
import { archivoDe, delMundo, MUNDOS } from './mundos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url));
const licencias = await Promise.all(['three', 'delaunator', 'robust-predicates'].map(async (n) => {
  const { version } = JSON.parse(await readFile(join(aqui, 'node_modules', n, 'package.json'), 'utf8'));
  const l = await readFile(join(aqui, 'node_modules', n, 'LICENSE'), 'utf8').catch(() => 'Unlicense (dominio público)');
  return `${n} ${version}\n${l.trim()}`;
}));
/** (660) Las notas que van dentro de los sombreadores son texto, así que esbuild no las quita: aquí sí. En lo ya compilado no queda otra cosa que empiece así y acabe en su renglón. */
const sinNotas = (t) => t.replace(/\/\*(?:[^"'`\\*\n]|\\["'`n])*\*\//g, '').replace(/[ \t]*\/\/(?:[^"'`\\\n]|\\["'`])*\\n/g, '\\n');
if (process.argv.includes('--app')) {
  // Sin plantillas de texto: el recorte de comentarios que hace Flask al servir no toca así los sombreadores.
  for (const m of MUNDOS) await cuece(m);
  await Promise.all(['', ...MUNDOS].map(async (mundo) => {
    const { outputFiles } = await build({
      entryPoints: [join(aqui, 'fuente/montar.js')], write: false, bundle: true, format: 'esm', target: 'es2022', minify: true, legalComments: 'none', supported: { 'template-literal': false },
      plugins: [delMundo(mundo, { cocido: 'aparte' })],
    });
    const destino = archivoDe(mundo);
    await writeFile(destino, `;/*!\n${licencias.join('\n\n').replaceAll('*/', '* /')}\n*/\n${sinNotas(outputFiles[0].text)}`);
    console.log(`${destino} · ${((await stat(destino)).size / 1024).toFixed(0)} KB`);
  }));
  process.exit();
}
const grafica = process.argv[2] === '--grafica', nombre = grafica ? 'grafica' : 'valle';
const salida = resolve(process.argv[grafica ? 3 : 2] || join(aqui, 'salida'));
await mkdir(salida, { recursive: true });
await build({
  entryPoints: [join(aqui, grafica ? 'fuente/grafica.js' : 'fuente/principal.js')], outfile: join(salida, `${nombre}.js`),
  bundle: true, format: 'iife', target: 'es2022', minify: true, legalComments: 'none', logLevel: 'warning', plugins: [delMundo()],
});
const js = join(salida, `${nombre}.js`), PAGINA = grafica ? { 'grafica.html': 'index.html' } : { 'index.html': 'index.html', 'valle.css': 'valle.css' };
await writeFile(js, `/*!\n${licencias.join('\n\n').replaceAll('*/', '* /')}\n*/\n${await readFile(js, 'utf8')}`);
for (const [de, a] of Object.entries(PAGINA)) await copyFile(join(aqui, 'fuente', de), join(salida, a));
for (const f of ['fraunces.woff2', 'bricolage.woff2']) await copyFile(join(aqui, '../docs/pulido-visual', f), join(salida, f));
let total = 0;
for (const f of [...Object.values(PAGINA), `${nombre}.js`, 'fraunces.woff2', 'bricolage.woff2']) total += (await stat(join(salida, f))).size;
console.log(`${salida} · ${(total / 1024).toFixed(0)} KB`);
