// Quién le tapa la cara a quién en la plaza de un boceto: la herramienta de la app (valle3d/caras.mjs, 645), con el valle vestido. Desde las mismas cámaras, durante un minuto.
//   node caras.mjs m-puerto [--todo] [--desde 12] [--hasta 40] [--fotos carpeta] cena doce silencio …      (para medir la app de hoy, su propia herramienta en `main`)
// Se lee del commit del lote 20 porque esta rama guarda el valle de antes, sobre el que se cosen los bocetos.
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url)), valle = join(aqui, '../../../valle3d'), [vestido] = process.argv.splice(2, 1), cambia = (t, de, a) => { if (t.split(de).length !== 2) throw new Error(`caras.mjs cambió: no encuentro «${de.slice(0, 80)}»`); return t.replace(de, () => a); };
let t = execFileSync('git', ['show', 'bffebb8e:valle3d/caras.mjs'], { cwd: aqui, encoding: 'utf8', maxBuffer: 1 << 25 });
t = cambia(t, "import { build } from './mundos.mjs';", `import { VESTIDOS } from ${JSON.stringify(pathToFileURL(join(aqui, 'vestidos.mjs')).href)};\nconst { build } = createRequire(${JSON.stringify(join(valle, 'package.json'))})('esbuild'), CAMBIOS = VESTIDOS[${JSON.stringify(vestido)}];`);
t = cambia(t, 'const aqui = dirname(fileURLToPath(import.meta.url)),', `const aqui = ${JSON.stringify(valle)},`);
t = cambia(t, 'b.onLoad({ filter: /fuente\\/montar\\.js$/ }, async ({ path }) => {', 'b.onLoad({ filter: /valle3d\\/fuente\\/[^/]+\\.js$/ }, async ({ path }) => {');
t = cambia(t, "const s = await readFile(path, 'utf8'), ancla = ", `const f = path.split('/').at(-1); let s = await readFile(path, 'utf8');
  for (const c of CAMBIOS[f] ?? []) { if (typeof c === 'function') { s = c(s); continue; } const [de, a, todos] = c; s = todos ? s.replaceAll(de, a) : s.replace(de, typeof a === 'string' && typeof de === 'string' ? () => a : a); }
  if (f !== 'montar.js') return { contents: s, loader: 'js' };
  const ancla = `);
t = cambia(t, 'chromium.launch({ args:', `chromium.launch({ executablePath: ${JSON.stringify(process.env.CHROME ?? '/opt/pw-browsers/chromium')}, args:`);
t = cambia(t, "if (/^(finde|doce)$/.test(k)) dia.doce = -100;", "if (/^(finde|doce)$/.test(k)) dia.doce = -100; if (k === 'meta') dia.meta = 'campamento';");
const d = await mkdtemp(join(aqui, '.caras-')), f = join(d, 'caras.mjs');
try { await writeFile(f, t); await import(pathToFileURL(f).href); } finally { await rm(d, { recursive: true, force: true }); }
