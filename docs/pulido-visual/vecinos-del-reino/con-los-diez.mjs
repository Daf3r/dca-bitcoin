// Mete a los diez del reino en las herramientas de `valle3d/` sin tocar un solo archivo suyo. Desde `valle3d/`:
//   MUNDO=reino node --import ../docs/pulido-visual/vecinos-del-reino/con-los-diez.mjs vueltas.mjs /tmp/hoja.png reina --cuerpo
// (y lo mismo con postales, movimiento, caras, holgura, tiras, peso-mundo…). Lo de `fuente/` lleva el nombre que tendría en `valle3d/fuente/reino/`:
// · desde aquí, `./x.js` es lo de esta carpeta; si no está, lo del reino; y si tampoco, lo común. `../x.js` es, literalmente, lo del reino.
// · quien pida allá un archivo que aquí existe recibe el de aquí.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire, registerHooks } from 'node:module';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url)), valle = resolve(aqui, '../../../valle3d'), mia = join(aqui, 'fuente'), comun = join(valle, 'fuente'), reino = join(comun, 'reino');
const mios = new Set(readdirSync(mia).filter((n) => n.endsWith('.js')));

export const complemento = () => ({
  name: 'los-diez-del-reino', setup(b) {
    if (process.env.MUNDO !== 'reino') return;
    b.onResolve({ filter: /^\.\.?\/.*\.js$/ }, ({ path, importer, resolveDir }) => {
      const n = basename(path), p = resolve(resolveDir, path);
      if (dirname(importer) === mia) {
        if (path.startsWith('./')) return { path: [mia, reino, comun].map((d) => join(d, n)).find(existsSync) };
        return { path: join(existsSync(join(reino, n)) ? reino : comun, n) };
      }
      if (mios.has(n) && [comun, reino].includes(dirname(p)) && basename(importer) !== n) return { path: join(mia, n) };
    });
    // Las librerías son las de `valle3d/`, que es donde están instaladas.
    b.onResolve({ filter: /^three/ }, ({ path, importer, kind, pluginData }) => (pluginData === 'ya' || dirname(importer) !== mia ? undefined : b.resolve(path, { resolveDir: comun, kind, pluginData: 'ya' })));
    // El estudio de retratos no espera a nadie: ahí ya están desde el principio, con sus animales.
    b.onLoad({ filter: /\/fuente\/retrato\.js$/ }, ({ path }) => ({
      contents: `import { llegan, oso as deLosOsos } from './osos.js';\nimport { visten } from './reino/los-diez.js';\nimport { BICHOS, LLEVA } from './reino/los-diez.js';\nwindow.LLEVA = LLEVA;\n${readFileSync(path, 'utf8').replace("quien.startsWith('grafico:')", "BICHOS[quien] ? BICHOS[quien]({ alto: 100 * K, fase }) : quien.startsWith('grafico:')")}\nllegan(visten);
        window.pesa = (q) => { const o = BICHOS[q] ? BICHOS[q]() : deLosOsos(q, {}); let n = 0, t = 0; o.obj.traverse((h) => { if (!h.isMesh) return; n++; const g = h.geometry; t += (g.index ? g.index.count : g.attributes.position.count) / 3; }); return [n, Math.round(t)]; };`,
      loader: 'js', resolveDir: comun,
    }));
  },
});

// `mundos.mjs` se lee con dos cambios, sin escribirlos: pide el `build` de aquí y sabe que el reino también baja a sus diez.
const de = createRequire(join(valle, 'mundos.mjs'))('esbuild');
/** En las fotos del valle, `quien` también puede ser uno de sus animales (`caracol`, `ronda`, `halcon`). */
const conBichos = (stdin) => stdin && { ...stdin, contents: stdin.contents.includes('oso(q.quien') ? `import { BICHOS } from './reino/los-diez.js';\n${stdin.contents.replaceAll('oso(q.quien', '((c, o) => (BICHOS[c] ?? ((a) => oso(c, a)))(o))(q.quien')}` : stdin.contents };
export const build = (op) => de.build({ ...op, stdin: conBichos(op.stdin), plugins: [complemento(), ...(op.plugins ?? [])] });
registerHooks({
  load(url, contexto, sigue) {
    if (url !== pathToFileURL(join(valle, 'mundos.mjs')).href) return sigue(url, contexto);
    const texto = readFileSync(new URL(url), 'utf8').replace("from 'esbuild'", `from '${import.meta.url}'`).replace('APARTE = {', "APARTE = { reino: ['los-diez'],");
    return { format: 'module', source: texto, shortCircuit: true };
  },
});
