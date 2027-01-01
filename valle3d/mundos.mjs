// (650) Los mundos del valle: un mismo código y, en su carpeta, lo que cada mapa pone distinto. `fuente/` es el valle de siempre; `fuente/<mundo>/x.js` toma
// el lugar de `fuente/x.js` cuando se compila ese mundo. Quien importa `./x.js` no se entera. Reglas:
// · Desde la carpeta de un mundo, `./x.js` es lo del mundo (o, si no lo tiene, lo común) y `../x.js`, literalmente el de siempre.
// · A uno que tiene reemplazo solo lo puede pedir su reemplazo: así nunca hay dos copias del mismo módulo, cada una con su estado.
// Las herramientas de esta carpeta (postales, giros, caras…) dibujan el mundo que diga `MUNDO`: `MUNDO=reino node postales.mjs …`.
import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const aqui = dirname(fileURLToPath(import.meta.url)), fuente = join(aqui, 'fuente'), app = join(aqui, '../app/static');
/** Los mundos con su propio archivo en la app. El de siempre es `valle-3d.js`. */
export const MUNDOS = ['reino', 'remiendo', 'tortuga', 'islas'];
export const archivoDe = (mundo) => join(app, mundo ? `valle-3d-${mundo}.js` : 'valle-3d.js');
/** (665) Lo que cada mundo baja después de pintar, cada cosa en su archivo: `fuente/<mundo>/<nombre>.js` es la entrada, y en la app, `valle-3d-<nombre>.js` (aparte.js).
 * (730) Lo que tienen todos los mapas, como el peluche, tiene su entrada en `fuente/<nombre>.js`, y en la app hay uno por mapa: `valle-3d-peluche.js`, `valle-3d-peluche-reino.js`… */
export const APARTE = { '': ['espalda', 'tren-vestido', 'peluche', 'los-juegos', 'otras-rondas', 'en-la-plaza', 'plaza-viva', 'oficios-casa', 'vuelo-plano', 'cueva', 'tele-viva'], reino: ['tren-vestido', 'los-diez', 'mirador', 'fiestas-reino', 'espalda', 'peluche', 'los-juegos', 'otras-rondas', 'plaza-viva', 'oficios-casa', 'vuelo-plano', 'cueva', 'tele-viva'], remiendo: ['tren-vestido', 'los-guardianes', 'los-diez', 'fiestas-remiendo', 'orilla-remiendo', 'obras-remiendo', 'espalda', 'peluche', 'los-juegos', 'otras-rondas', 'plaza-viva', 'oficios-casa', 'vuelo-plano', 'cueva', 'tele-viva'], tortuga: ['tren-vestido', 'los-diez', 'fiestas-mar', 'fiestas-plaza', 'fiestas-carpa', 'orilla-tortuga', 'playa-tortuga', 'cria-tortuga', 'espalda', 'peluche', 'los-juegos', 'otras-rondas', 'en-la-plaza', 'plaza-viva', 'oficios-casa', 'vuelo-plano', 'cueva', 'tele-viva'], islas: ['los-diez', 'fiestas-islas', 'obras-islas', 'orilla-islas', 'guardia-islas', 'espalda', 'tren-vestido', 'peluche', 'los-juegos', 'otras-rondas', 'en-la-plaza', 'plaza-viva', 'oficios-casa', 'vuelo-plano', 'cueva', 'tele-viva'] };
/** Dónde está la entrada de `n`, y cómo se llama su archivo en la app. */
const entradaDe = (mundo, n) => { const suya = join(fuente, mundo, `${n}.js`); return mundo && existsSync(suya) ? suya : join(fuente, `${n}.js`); };
/** (720) El remendado tuvo primero a los suyos y se quedó con el nombre; los de otro mapa llevan el del mapa. */
const REPITE = { reino: ['los-diez', 'vuelo-plano', 'tren-vestido'], remiendo: ['vuelo-plano', 'tren-vestido'], tortuga: ['los-diez', 'vuelo-plano', 'tren-vestido'], islas: ['los-diez', 'los-juegos', 'cueva', 'vuelo-plano', 'espalda'] };
const salidaDe = (mundo, n) => (mundo && (REPITE[mundo]?.includes(n) || !existsSync(join(fuente, mundo, `${n}.js`))) ? `${n}-${mundo}` : n);
/** Las mallas ya esculpidas de un mundo (cuece.mjs). */
export const cocidoDe = (mundo) => join(app, `${mundo}.bin`);

/**
 * El complemento de esbuild que arma un mundo. `cocido`: de dónde salen sus mallas: 'dentro' del propio archivo (las herramientas y las pruebas, que no tienen
 * a quién pedírselas), 'aparte' (la app las baja) o 'crudo' (sin ellas: se esculpen ahí mismo; es como las hace cuece.mjs). `puestos` junta los que cambiaron.
 */
export const delMundo = (mundo = process.env.MUNDO ?? '', { cocido = 'dentro', puestos = new Set() } = {}) => ({
  name: 'mundo', setup(b) {
    // Lo que en la app se baja después, en una herramienta ya viene.
    const l = APARTE[mundo] ?? [];
    if (cocido !== 'aparte') b.onLoad({ filter: /\/fuente\/aparte\.js$/ }, () => ({ contents: `${l.map((n, i) => `import * as a${i} from './${relative(fuente, entradaDe(mundo, n))}';`).join('')} const l = { ${l.map((n, i) => `'${n}': a${i}`).join(', ')} }; export const hay = (n) => l[n] ?? null; export const trae = async (n) => hay(n);`, loader: 'js', resolveDir: fuente }));
    if (!mundo) return;
    const suya = join(fuente, mundo);
    if (!existsSync(suya)) throw new Error(`No existe el mundo «${mundo}» en ${fuente}`);
    b.onResolve({ filter: /^\.\.?\/[^/]*\.js$/ }, ({ path, importer, resolveDir }) => {
      const p = resolve(resolveDir, path), dentro = dirname(importer) === suya, n = basename(p), de = join(suya, n);
      if (dentro && path.startsWith('./')) return existsSync(p) ? undefined : { path: join(fuente, n) };
      if (dirname(p) !== fuente || !existsSync(de)) return;
      if (!dentro) { puestos.add(n); return { path: de }; }
      if (basename(importer) !== n) return { errors: [{ text: `${mundo}/${basename(importer)} pide «${path}», pero este mundo tiene el suyo: usa «./${n}»` }] };
    });
    if (cocido === 'aparte') return;
    // `cocido.js` (el que las baja) cede su lugar a uno que ya las trae.
    b.onLoad({ filter: /\/cocido\.js$/ }, () => ({ contents: `${cocido === 'crudo' ? 'const l = null;' : `import b from 'mallas:${mundo}'; const l = b.buffer;`} export const trae = async () => {}; export const mallas = () => l;`, loader: 'js', resolveDir: fuente }));
    b.onResolve({ filter: /^mallas:/ }, ({ path }) => ({ path, namespace: 'mallas' }));
    b.onLoad({ filter: /.*/, namespace: 'mallas' }, () => ({ contents: readFileSync(cocidoDe(mundo)), loader: 'binary' }));
  },
});
// (665) La portada ya tiene lo que reparte PRESTA. En cada archivo aparte, esbuild reúne los imports del
// mismo módulo en una sola consulta y puede acortar los nombres locales. Por ejemplo, las llamadas a
// paso y mezcla comparten un «const { paso, mezcla } = require("util.js")». La consulta ocurre al cargar
// esa pieza y solo incluye lo que usa ella. Los imports entre las fuentes de la pieza ya se resolvieron.
function prestados(usa) {
  return { name: 'prestados', setup(b) {
    b.onResolve({ filter: /.*/ }, ({ path, namespace }) => {
      if (namespace === 'prestado') return { path, external: true }; // el require de abajo
      return { path, namespace: 'prestado' };
    });
    b.onLoad({ filter: /.*/, namespace: 'prestado' }, ({ path }) => {
      const nombres = [...usa.get(path)].sort();
      return { contents: `export const {${nombres.join(',')}} = require(${JSON.stringify(path)});` };
    });
  } };
}
/**
 * (665) Un mundo como va a la app: su archivo y los que se bajan después. Son tres vueltas: qué módulos lleva el valle; cada archivo aparte, que solo se lleva los que el valle no
 * tiene y pide los demás prestados; y el valle otra vez, con lo que hay que prestar apuntado en `presta.js`.
 */
export async function paraLaApp(mundo) {
  const op = { write: false, bundle: true, target: 'es2022', minify: true, legalComments: 'none', supported: { 'template-literal': false } }; // sin plantillas de texto: el recorte de comentarios que hace Flask al servir no toca así los sombreadores
  const valle = (plugins = [], extra = {}) => esbuild.build({ ...op, entryPoints: [join(fuente, 'montar.js')], format: 'esm', ...extra, plugins: [...plugins, delMundo(mundo, { cocido: 'aparte' })] });
  const nombres = APARTE[mundo] ?? [], salen = {};
  if (!nombres.length) return { valle: (await valle()).outputFiles[0].text, aparte: salen };
  const lleva = new Set(Object.keys((await valle([], { metafile: true })).metafile.inputs).map((n) => resolve(n))), presta = new Map();
  const archivos = new Map(), clave = (f) => (f.includes('node_modules') ? 'three' : relative(fuente, f).replaceAll('\\', '/'));
  const pide = { name: 'presta', setup(b) {
    b.onResolve({ filter: /.*/ }, async ({ path, importer, resolveDir, kind, pluginData }) => {
      if (kind === 'entry-point' || pluginData === 'ya') return;
      const r = await b.resolve(path, { importer, resolveDir, kind, pluginData: 'ya' });
      if (r.errors.length || !lleva.has(r.path)) return r;
      const nombre = clave(r.path);
      archivos.set(nombre, r.path);
      return { path: nombre, external: true };
    });
  } };
  for (const n of nombres) {
    const usa = new Map();
    // Primero, sin apretar, para leer qué nombres pide de cada módulo prestado. Las claves cortas
    // y el directorio fijo hacen que el texto intermedio sea el mismo al compilar desde otra carpeta.
    const [{ text }] = (await esbuild.build({ ...op, absWorkingDir: aqui, entryPoints: [entradaDe(mundo, n)], format: 'esm', minify: false, plugins: [pide, delMundo(mundo, { cocido: 'aparte' })] })).outputFiles;
    for (const [, que, de] of text.matchAll(/^import ([^;"]+?) from "([^"]+)";/gm)) {
      const van = usa.get(de) ?? usa.set(de, new Set()).get(de), todo = /^\* as (\S+)$/.exec(que)?.[1];
      for (const x of todo ? [...text.matchAll(new RegExp(`\\b${todo.replaceAll('$', '\\$')}\\.(\\w+)`, 'g'))].map((m) => m[1]) : que.replace(/[{}]/g, '').split(',').map((q) => q.trim().split(' as ')[0])) if (x) van.add(x);
    }
    // La portada presta la unión de lo pedido por todos los archivos del mapa.
    for (const [nombre, van] of usa) {
      const de = archivos.get(nombre);
      if (!de) throw new Error(`No se encontró el módulo prestado «${nombre}» de ${n}`);
      if (!presta.has(de)) presta.set(de, new Set());
      for (const x of van) presta.get(de).add(x);
    }
    const [{ text: listo }] = (await esbuild.build({ ...op, stdin: { contents: text }, format: 'cjs', plugins: [prestados(usa)] })).outputFiles;
    salen[salidaDe(mundo, n)] = `export default (require, module = {}) => {${listo}return module.exports;};\n`;
  }
  // Por su nombre y no por su carpeta: así sale igual en cualquier máquina.
  // (854) Lo prestado se junta al pedirlo, no al arrancar: un módulo que está en un ciclo con este corre después, y lo suyo se copiaba vacío (el oro de Navidad de la tortuga).
  const l = [...presta].sort(([a], [b]) => (clave(a) + a < clave(b) + b ? -1 : 1)).map(([f, van], i) => ({ de: JSON.stringify(f), k: JSON.stringify(clave(f)), van: [...van].sort().map((x) => [x, `p${i}_${x}`]) }));
  const contents = `${l.map(({ de, van }) => `import { ${van.map(([x, y]) => `${x} as ${y}`).join(', ')} } from ${de};`).join('\n')}\nexport const PRESTA = { ${l.map(({ k, van }) => `${k}: () => ({ ${van.map(([x, y]) => `${x}: ${y}`).join(', ')} })`).join(', ')} };\nexport const COMO = ${JSON.stringify(Object.fromEntries(nombres.map((n) => [n, salidaDe(mundo, n)]).filter(([a, b]) => a !== b)))};`;
  return { valle: (await valle([{ name: 'apunta', setup(b) { b.onLoad({ filter: /\/fuente\/presta\.js$/ }, () => ({ contents, loader: 'js', resolveDir: fuente })); } }])).outputFiles[0].text, aparte: salen };
}
/** El `build` de esbuild para las herramientas: el valle del mundo que diga `MUNDO`, con sus mallas dentro. */
export const build = (op) => esbuild.build({ target: 'es2022', ...op, plugins: [delMundo(), ...(op.plugins ?? [])] });

/** (656) Lo que en otro mapa se retrata distinto: `tomas-<mundo>.json`, por el nombre de la toma o por cómo empieza. */
const suyas = process.env.MUNDO && existsSync(join(aqui, `tomas-${process.env.MUNDO}.json`)) ? Object.entries(JSON.parse(readFileSync(join(aqui, `tomas-${process.env.MUNDO}.json`), 'utf8'))).sort((a, b) => a[0].length - b[0].length) : [];
/** Una toma, como se retrata en el mapa que diga `MUNDO`. */
export const alModo = (t) => suyas.filter(([k]) => t.nombre === k || t.nombre?.startsWith(`${k}-`)).reduce((q, [, { reparto, capas, dia, ...f }]) => ({
  ...q, dia: { ...q.dia, ...dia }, foto: { ...q.foto, ...f, ...(reparto && { reparto: { ...q.foto.reparto, ...reparto } }), ...(capas && { capas: q.foto.capas.map((c, i) => ({ ...c, ...capas[i] })) }) },
}), t);
/** (852) Y un retrato (retratos.mjs): lo que ese mapa cambia de su `vista`. */
export const alRetrato = (t) => suyas.filter(([k, { vista }]) => vista && (t.nombre === k || t.nombre?.startsWith(`${k}-`))).reduce((q, [, { vista }]) => ({ ...q, vista: { ...q.vista, ...vista } }), t);
