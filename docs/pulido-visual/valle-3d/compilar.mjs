// Compila la demostración a una carpeta que se abre sola: index.html, valle.js, valle.css y las letras. Sin llamadas a terceros.
// Uso: node compilar.mjs [carpeta de salida]
import { build } from 'esbuild';
import { copyFile, mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url)), salida = resolve(process.argv[2] || join(aqui, 'salida'));
await mkdir(salida, { recursive: true });
await build({
  entryPoints: [join(aqui, 'fuente/principal.js')], outfile: join(salida, 'valle.js'),
  bundle: true, format: 'iife', target: 'es2022', minify: true, legalComments: 'none', logLevel: 'warning',
});
const licencias = await Promise.all(['three', 'delaunator', 'robust-predicates'].map(async (n) => {
  const { version } = JSON.parse(await readFile(join(aqui, 'node_modules', n, 'package.json'), 'utf8'));
  const l = await readFile(join(aqui, 'node_modules', n, 'LICENSE'), 'utf8').catch(() => 'Unlicense (dominio público)');
  return `${n} ${version}\n${l.trim()}`;
}));
const js = join(salida, 'valle.js');
await writeFile(js, `/*!\n${licencias.join('\n\n').replaceAll('*/', '* /')}\n*/\n${await readFile(js, 'utf8')}`);
for (const f of ['index.html', 'valle.css']) await copyFile(join(aqui, 'fuente', f), join(salida, f));
for (const f of ['fraunces.woff2', 'bricolage.woff2']) await copyFile(join(aqui, '..', f), join(salida, f));
let total = 0;
for (const f of ['index.html', 'valle.css', 'valle.js', 'fraunces.woff2', 'bricolage.woff2']) total += (await stat(join(salida, f))).size;
console.log(`${salida} · ${(total / 1024).toFixed(0)} KB`);
