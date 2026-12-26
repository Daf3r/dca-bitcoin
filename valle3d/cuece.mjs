// (651) Cuece las mallas de un mundo: esculpe su peña una vez, le quita los triángulos que desde el valle no se ven y la guarda en app/static/<mundo>.bin, con sus vecinos de lejos.
// En la app esculpirla costaría seis segundos al abrir. `node cuece.mjs reino` lo hace siempre; `compilar.mjs --app`, solo si cambió algo de lo que sale de ahí: lo sabe por la huella
// del código que la hace, guardada en cocidos.json. La cuenta que simplifica es la misma que usa la app (app/static/detalle-3d.js).
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { simplifica } from '../app/static/detalle-3d.js';
import { aprieta } from './aprieta.mjs';
import { cocidoDe, delMundo } from './mundos.mjs';

/** Cuánto se puede apartar la peña, en metros, y los vecinos, en sus medidas; en cuántos pasos se guarda cada una de esas unidades, y en cuántos, una normal (aprieta.mjs). */
const PENA = { aparta: 0.16, fino: 128, gira: 127 }, GENTE = { aparta: 1.3, fino: 8, gira: 127 };
const aqui = fileURLToPath(new URL('.', import.meta.url)), huellas = join(aqui, 'cocidos.json');

/** (656) Sin los pedazos sueltos: al esculpir la peña quedaba alguno en el aire. */
function sinSueltos(g) {
  const de = Array.from({ length: g.P.length / 3 }, (_, i) => i), raiz = (i) => { while (de[i] !== i) i = de[i] = de[de[i]]; return i; }, son = new Map();
  for (let i = 0; i < g.I.length; i += 3) { const a = raiz(g.I[i]); de[raiz(g.I[i + 1])] = a; de[raiz(g.I[i + 2])] = a; }
  for (const i of g.I) son.set(raiz(i), (son.get(raiz(i)) ?? 0) + 1);
  const mayor = Math.max(...son.values());
  if (son.size > 1) console.log(`  pedazos de la peña: ${[...son.values()].map((n) => n / 3).sort((a, b) => b - a).join(', ')}`);
  return { ...g, I: g.I.filter((_, i) => son.get(raiz(g.I[i])) === mayor) };
}
/** Se simplifica por la forma y el color, sin mirar normales: la luz de la peña la da la cara, y a un vecino de cuarenta puntos de alto no se le nota. */
function guarda({ P, N, C, I, filo }, { aparta, ...pasos }) {
  const g = simplifica({ pos: P, indice: I, col: C }, aparta);
  let r = g.next();
  while (!r.done) r = g.next();
  const J = [...(r.value ?? I)], a = [], b = [];
  for (let i = 0; i < J.length; i += 3) (!filo || filo.has(J[i]) ? a : b).push(J[i], J[i + 1], J[i + 2]); // primero lo que lleva contorno; ojos, nariz y cachetes, al final
  const { octetos, puntos, triangulos } = aprieta({ P, N, C }, filo ? [a, b] : [a], pasos);
  console.log(`  ${Math.round(I.length / 3)} triángulos → ${triangulos}, en ${puntos} puntos · ${(octetos.length / 1024).toFixed(1)} KB`);
  return octetos;
}

/** Cuece un mundo. `siempre`: aunque nada haya cambiado. */
export async function cuece(mundo, siempre = false) {
  const { outputFiles } = await build({
    stdin: { contents: "export { esculpe } from './pena.js'; export { vecindad } from './gente.js';", resolveDir: join(aqui, 'fuente', mundo), sourcefile: join(aqui, 'fuente', mundo, 'cuece.js') },
    bundle: true, format: 'esm', platform: 'neutral', mainFields: ['module', 'main'], minify: true, legalComments: 'none', write: false, plugins: [delMundo(mundo, { cocido: 'crudo' })],
  });
  const codigo = outputFiles[0].text, huella = createHash('sha256').update(codigo).update(JSON.stringify([PENA, GENTE])).update(await readFile(new URL('../app/static/detalle-3d.js', import.meta.url))).digest('hex').slice(0, 16);
  const sabe = JSON.parse(await readFile(huellas, 'utf8').catch(() => '{}'));
  if (!siempre && sabe[mundo] === huella) return;
  const dir = await mkdtemp(join(tmpdir(), 'cuece-'));
  try {
    await writeFile(join(dir, 'mundo.mjs'), codigo);
    const { esculpe, vecindad } = await import(pathToFileURL(join(dir, 'mundo.mjs')));
    const l = [guarda(sinSueltos(esculpe()), PENA), ...vecindad().map(([g, c]) => guarda({ P: g.attributes.position.array, N: g.attributes.normal.array, C: g.attributes.color.array, I: g.index.array, filo: new Set(c.index.array) }, GENTE))];
    let de = 4 + l.length * 8;
    const todo = Buffer.concat([Buffer.from(new Uint32Array([l.length, ...l.flatMap((b) => { const q = [de, b.length]; de += b.length; return q; })]).buffer), ...l]);
    await writeFile(cocidoDe(mundo), todo);
    await writeFile(huellas, `${JSON.stringify({ ...sabe, [mundo]: huella }, null, 2)}\n`);
    console.log(`${cocidoDe(mundo)} · ${(todo.length / 1024).toFixed(0)} KB, ${(gzipSync(todo).length / 1024).toFixed(0)} KB comprimido`);
  } finally { await rm(dir, { recursive: true }); }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) for (const m of process.argv.slice(2)) await cuece(m, true);
