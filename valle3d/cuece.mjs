// (651) Cuece las mallas de un mundo: las esculpe una vez (`<mundo>/moldes.js` dice cuáles y con qué detalle), les quita los triángulos que desde el valle no se ven y las guarda en
// app/static/<mundo>.bin. En la app esculpirlas costaría seis segundos al abrir. `node cuece.mjs reino` lo hace siempre; `compilar.mjs --app`, solo si cambió algo de lo que sale de ahí: lo sabe por la huella
// del código que la hace, guardada en cocidos.json. La cuenta que simplifica es la misma que usa la app (app/static/detalle-3d.js).
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { simplifica } from '../app/static/detalle-3d.js';
import { aprieta } from './aprieta.mjs';
import { cocidoDe, delMundo } from './mundos.mjs';

const aqui = fileURLToPath(new URL('.', import.meta.url)), huellas = join(aqui, 'cocidos.json');

/** (656) Solo el pedazo más grande: al esculpir la peña quedaba alguno en el aire. */
function sinSueltos(g) {
  const de = Array.from({ length: g.P.length / 3 }, (_, i) => i), raiz = (i) => { while (de[i] !== i) i = de[i] = de[de[i]]; return i; }, son = new Map();
  for (let i = 0; i < g.I.length; i += 3) { const a = raiz(g.I[i]); de[raiz(g.I[i + 1])] = a; de[raiz(g.I[i + 2])] = a; }
  for (const i of g.I) son.set(raiz(i), (son.get(raiz(i)) ?? 0) + 1);
  const mayor = Math.max(...son.values());
  if (son.size > 1) console.log(`  pedazos de la peña: ${[...son.values()].map((n) => n / 3).sort((a, b) => b - a).join(', ')}`);
  return { ...g, I: g.I.filter((_, i) => son.get(raiz(g.I[i])) === mayor) };
}
/** (663) Al quitar lo escondido quedan pedacitos sueltos en el aire. Los puntos se comparan por su sitio: al simplificar, uno puede estar repetido. */
function sinMigas(J, P, menos) {
  const de = new Map(), llave = (i) => `${Math.round(P[i * 3] * 100)},${Math.round(P[i * 3 + 1] * 100)},${Math.round(P[i * 3 + 2] * 100)}`, raiz = (k) => { while (de.get(k) !== k) k = de.get(k); return k; }, K = J.map(llave), son = new Map();
  for (const k of K) if (!de.has(k)) de.set(k, k);
  for (let i = 0; i < K.length; i += 3) { const a = raiz(K[i]); de.set(raiz(K[i + 1]), a); de.set(raiz(K[i + 2]), a); }
  for (let i = 0; i < K.length; i += 3) { const r = raiz(K[i]); son.set(r, (son.get(r) ?? 0) + 1); }
  return J.filter((_, i) => son.get(raiz(K[i - (i % 3)])) >= menos);
}
/**
 * Un molde: `P`, `N`, `C` (o nada) e `I`, lo de la malla; `aparta`, cuánto se puede apartar al simplificarla; `fino` y `gira`, en cuántos pasos se guarda cada unidad y cada normal (aprieta.mjs);
 * `filo`, los puntos que llevan contorno; `deUna`, sin pedazos sueltos; `escondido`, qué puntos nunca se ven; `migas`, lo que queda suelto al quitarlos, si tiene menos triángulos que esto, tampoco se guarda. Se simplifica por la forma y el color, sin mirar normales.
 */
function guarda({ P, N, C, I: entera, filo, aparta, fino, gira, deUna, escondido, migas }) {
  const { I } = deUna ? sinSueltos({ P, I: entera }) : { I: entera };
  const g = simplifica({ pos: P, indice: I, col: C }, aparta);
  let r = g.next();
  while (!r.done) r = g.next();
  let J = [...(r.value ?? I)]; const a = [], b = [];
  if (escondido) { const no = new Map(), mira = (i) => { if (!no.has(i)) no.set(i, escondido(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])); return no.get(i); }; J = J.filter((_, i) => { const k = i - (i % 3); return !(mira(J[k]) && mira(J[k + 1]) && mira(J[k + 2])); }); }
  if (migas) { const n = J.length; J = sinMigas(J, P, migas); if (J.length < n) console.log(`  migas: ${(n - J.length) / 3} triángulos`); }
  for (let i = 0; i < J.length; i += 3) (!filo || filo.has(J[i]) ? a : b).push(J[i], J[i + 1], J[i + 2]); // primero lo que lleva contorno; ojos, nariz y cachetes, al final
  const { octetos, puntos, triangulos } = aprieta({ P, N, C }, filo ? [a, b] : [a], { fino, gira });
  console.log(`  ${Math.round(I.length / 3)} triángulos → ${triangulos}, en ${puntos} puntos · ${(octetos.length / 1024).toFixed(1)} KB`);
  return octetos;
}

/** Cuece un mundo. `siempre`: aunque nada haya cambiado. */
export async function cuece(mundo, siempre = false) {
  if (!existsSync(join(aqui, 'fuente', mundo, 'moldes.js'))) return; // (830) no todos los mundos traen mallas esculpidas
  const { outputFiles } = await build({
    stdin: { contents: "export { moldes } from './moldes.js';", resolveDir: join(aqui, 'fuente', mundo), sourcefile: join(aqui, 'fuente', mundo, 'cuece.js') },
    bundle: true, format: 'esm', platform: 'neutral', mainFields: ['module', 'main'], minify: true, legalComments: 'none', write: false, plugins: [delMundo(mundo, { cocido: 'crudo' })],
  });
  const codigo = outputFiles[0].text, huella = createHash('sha256').update(codigo).update(await readFile(new URL('../app/static/detalle-3d.js', import.meta.url))).digest('hex').slice(0, 16);
  const sabe = JSON.parse(await readFile(huellas, 'utf8').catch(() => '{}'));
  if (!siempre && sabe[mundo] === huella) return;
  const dir = await mkdtemp(join(tmpdir(), 'cuece-'));
  try {
    await writeFile(join(dir, 'mundo.mjs'), codigo);
    const { moldes } = await import(pathToFileURL(join(dir, 'mundo.mjs')));
    const l = moldes().map(guarda);
    let de = 4 + l.length * 8;
    const todo = Buffer.concat([Buffer.from(new Uint32Array([l.length, ...l.flatMap((b) => { const q = [de, b.length]; de += b.length; return q; })]).buffer), ...l]);
    await writeFile(cocidoDe(mundo), todo);
    await writeFile(huellas, `${JSON.stringify({ ...sabe, [mundo]: huella }, null, 2)}\n`);
    console.log(`${cocidoDe(mundo)} · ${(todo.length / 1024).toFixed(0)} KB, ${(gzipSync(todo).length / 1024).toFixed(0)} KB comprimido`);
  } finally { await rm(dir, { recursive: true }); }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) for (const m of process.argv.slice(2)) await cuece(m, true);
