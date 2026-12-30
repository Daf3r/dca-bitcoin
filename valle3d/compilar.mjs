// Compila la demostración a una carpeta que se abre sola: index.html, valle.js, valle.css y las letras. Sin llamadas a terceros.
// Uso: node compilar.mjs [carpeta de salida]   · la demostración
//      node compilar.mjs --app                 · la escena para la app: app/static/valle-3d.js y la de cada mundo, valle-3d-<mundo>.js (no se editan a mano)
//      node compilar.mjs --grafica <carpeta>   · la prueba de la gráfica: mide un equipo con el mismo valle
import { build } from 'esbuild';
import { copyFile, mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cuece } from './cuece.mjs';
import { archivoDe, delMundo, MUNDOS, paraLaApp } from './mundos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url));
const licencias = await Promise.all(['three', 'delaunator', 'robust-predicates'].map(async (n) => {
  const { version } = JSON.parse(await readFile(join(aqui, 'node_modules', n, 'package.json'), 'utf8'));
  const l = await readFile(join(aqui, 'node_modules', n, 'LICENSE'), 'utf8').catch(() => 'Unlicense (dominio público)');
  return `${n} ${version}\n${l.trim()}`;
}));
/** (660) Las notas que van dentro de los sombreadores son texto, así que esbuild no las quita: aquí sí. En lo ya compilado no queda otra cosa que empiece así y acabe en su renglón. */
const sinNotas = (t) => t.replace(/\/\*(?:[^"'`\\*\n]|\\["'`n])*\*\//g, '').replace(/[ \t]*\/\/(?:[^"'`\\\n]|\\["'`])*\\n/g, '\\n');
/**
 * (862) Los espacios de sobra de los sombreadores también viajan: unos 7 KB por mapa. Se quitan en los textos que son de sombreador, renglón por renglón. No se tocan los
 * que empiezan con «#» (ahí un espacio cambia lo que dicen), ni el principio y el final de cada texto, que se pega con otro, ni la llave que abre, que hay quien la busca.
 */
const JUNTO = /(?<=[^\s]) *([=*/,;}()<>?:]|(?<![+-] *)[+-](?! *[+-])) *(?=[^\s])/g;
const enChico = (t, intactos) => t.replace(/"(?:[^"\\]|\\.)*"/g, (l) => (/\b(?:vec[234]|float|smoothstep)\b/.test(l) && !/=>|function/.test(l) ? `"${l.slice(1, -1).split('\\n').map((r, i) => {
  if (/^\s*#/.test(r)) return i ? r.trimStart() : r;
  return (i ? r.trimStart() : r).split(intactos).map((x, k) => (k % 2 ? x : x.replace(JUNTO, '$1'))).join('');
}).join('\\n')}"` : l));
/** (879) Los textos que alguien busca en un sombreador (`.replace('esto', …)`) se quedan como están, donde se buscan y donde se encuentran: acortados solo en un lado, el cambio se perdía sin avisar. Lo vigila tests/los_reemplazos.mjs. */
const buscados = (textos) => {
  const l = new Set(textos.flatMap((t) => [...t.matchAll(/\.replace(?:All)?\("((?:[^"\\]|\\.)*)"/g)].map((m) => m[1])).filter((x) => x.length > 3 && x.replace(JUNTO, '$1') !== x));
  return new RegExp(`(${[...l].sort((a, b) => b.length - a.length || (a < b ? -1 : 1)).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') || '(?!)'})`);
};
if (process.argv.includes('--app')) {
  for (const m of MUNDOS) await cuece(m);
  const guarda = async (destino, texto) => { await writeFile(destino, texto); console.log(`${destino} · ${((await stat(destino)).size / 1024).toFixed(0)} KB`); };
  const hechos = await Promise.all(['', ...MUNDOS].map(async (mundo) => {
    const { valle, aparte } = await paraLaApp(mundo);
    return [[archivoDe(mundo), sinNotas(valle), true], ...Object.entries(aparte).map(([n, t]) => [archivoDe(n), sinNotas(t)])]; // (665) lo que se baja después de pintar
  }));
  const intactos = buscados(hechos.flat().map(([, t]) => t));
  await Promise.all(hechos.flat().map(([destino, t, conLicencia]) => guarda(destino, `${conLicencia ? `;/*!\n${licencias.join('\n\n').replaceAll('*/', '* /')}\n*/\n` : ''}${enChico(t, intactos)}`)));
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
