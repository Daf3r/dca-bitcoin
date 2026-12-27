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
    b.onResolve({ filter: /^three/ }, ({ path, importer, kind }) => (dirname(importer) !== mia ? undefined : b.resolve(path, { resolveDir: comun, kind, pluginData: 'ya' })));
    // Dos cambios de una línea en `vida.js`, que irían con el lote: un invitado puede traer quién lo arma (`arma`), y caben más sombras.
    b.onLoad({ filter: /\/fuente\/vida\.js$/ }, ({ path }) => ({ contents: readFileSync(path, 'utf8').replace('const s = oso(quien, {', 'const s = (op.arma ?? oso)(quien, {').replace('SE_SIENTAN.length ? 48 : 22', '48'), loader: 'js', resolveDir: comun }));
    // El estudio de retratos no espera a nadie: ahí ya están desde el principio, con sus animales.
    b.onLoad({ filter: /\/fuente\/retrato\.js$/ }, ({ path }) => ({
      contents: `import { llegan, oso as deLosOsos } from './osos.js';\nimport { visten } from './reino/los-diez.js';\nimport { BICHOS, LLEVA } from './reino/los-diez.js';\nwindow.LLEVA = LLEVA;\n${readFileSync(path, 'utf8').replace("quien.startsWith('grafico:')", "BICHOS[quien] ? BICHOS[quien]({ alto: 100 * K, fase }) : quien.startsWith('grafico:')")}\nllegan(visten);
        // Cuánto le falta a la cabeza (con sus orejas y su corona) para tocar el cuello de la reina, en centésimas de oso: menos de cero, lo atraviesa.
        window.roza = (pose) => {
          const o = deLosOsos('reina', { alto: 100, fase: 0 }), V = new T.Vector3(), C = [], H = []; let c;
          o.obj.traverse((h) => { if (h.isSkinnedMesh) c ??= h; });
          o.anima(-9); o.anima(3, { ...pose, manos: LLEVA.reina }); o.obj.updateMatrixWorld(true); c.skeleton.update();
          const { position: p, skinIndex: s } = c.geometry.attributes;
          for (let i = 0; i < p.count; i++) { const b = s.getX(i), y = p.getY(i), z = p.getZ(i); if (b === 1 && y > 56) C.push(c.getVertexPosition(i, V).toArray()); else if (i % 3 === 0 && (b === 2 || b === 15 || b === 16) && z < 12) H.push([...c.getVertexPosition(i, V).toArray(), b]); }
          // Todo visto desde el cuerpo: por cada punto de la cabeza, el cuello que tiene detrás, a su misma altura y en su mismo rumbo. Más abajo es la nuca, donde el cuello nace pegado.
          const M = c.skeleton.boneInverses[1].clone().invert().multiply(o.huesos[1].matrixWorld.clone().invert()), aqui = (q) => { V.set(q[0], q[1], q[2]).applyMatrix4(c.matrixWorld).applyMatrix4(M); return [Math.atan2(V.x, V.z + 1), V.y, Math.hypot(V.x, (V.z + 1) / 0.94)]; }, K = C.map(aqui);
          let peor = [99, 'libre']; for (const q of H) { const [a, y, r] = aqui(q); if (y < 58) continue; let R = 1e9; for (const [ka, ky, kr] of K) if (Math.abs(ky - y) < 3 && Math.abs(Math.atan2(Math.sin(ka - a), Math.cos(ka - a))) < 0.09 && kr < R) R = kr; if (R - r < peor[0]) peor = [R - r, q[3] === 2 ? 'cabeza o corona' : 'oreja']; }
          return [C.length, H.length, ...peor];
        };
        window.pesa = (q) => { const o = BICHOS[q] ? BICHOS[q]() : deLosOsos(q, {}); let n = 0, t = 0; o.obj.traverse((h) => { if (!h.isMesh) return; n++; const g = h.geometry; t += (g.index ? g.index.count : g.attributes.position.count) / 3; });
          // Hasta dónde llega en planta, en metros, quieto y andando con lo suyo en la mano.
          let R = 0; const V = new T.Vector3(), k = 3.4 / 100 / o.obj.scale.x; for (let i = 0; i < 9; i++) { o.anima(20 + i * 0.2, i ? { anda: 1, zanco: i / 8, va: i / 4, manos: LLEVA[q] } : {}); o.obj.updateMatrixWorld(true); o.obj.traverse((h) => { if (!h.isSkinnedMesh || h.layers.mask === 2) return; h.skeleton.update(); for (let j = 0; j < h.geometry.attributes.position.count; j += 5) { h.getVertexPosition(j, V).applyMatrix4(h.matrixWorld); R = Math.max(R, Math.hypot(V.x, V.z)); } }); }
          // Un punto sin número no se ve en la foto, pero en algunas tarjetas pinta un triángulo suelto.
          const rotos = []; o.obj.traverse((h) => { if (!h.isMesh) return; for (const [n, q] of Object.entries(h.geometry.attributes)) for (let i = 0; i < q.array.length; i++) if (!Number.isFinite(q.array[i])) { const c = h.geometry.attributes.color, v = Math.floor(i / q.itemSize); rotos.push([n, v, h.geometry.attributes.skinIndex?.getX(v), c && [c.getX(v), c.getY(v), c.getZ(v)].map((x) => x.toFixed(2)).join(), [0, 1, 2].map((w) => h.geometry.attributes.position.array[(v - 2) * 3 + w]?.toFixed(1)).join()].join(' ')); } });
          return [n, Math.round(t), R * k, rotos]; };`,
      loader: 'js', resolveDir: comun,
    }));
  },
});

// `mundos.mjs` se lee con dos cambios, sin escribirlos: pide el `build` de aquí y sabe que el reino también baja a sus diez.
const de = createRequire(join(valle, 'mundos.mjs'))('esbuild');
/** En las fotos del valle, `quien` también puede ser uno de sus animales (`caracol`, `ronda`, `halcon`). */
const conBichos = (stdin) => {
  if (!stdin) return stdin;
  let { contents: c } = stdin;
  if (c.includes('oso(q.quien')) c = `import { BICHOS } from './reino/los-diez.js';\n${c.replaceAll('oso(q.quien', '((c, o) => (BICHOS[c] ?? ((a) => oso(c, a)))(o))(q.quien')}`;
  // Las tiras de cuadros (tiras.mjs) arman la plaza sin el valle: ahí hay que presentarlos.
  if (c.includes('m = momentos(g, false,') && c.includes('window.pinta')) c = `import * as DIEZ from './reino/los-diez.js'; import { llegan } from './osos.js'; llegan(DIEZ.visten);\n${c.replace('e.add(g.grupo);', 'm.suma(DIEZ); e.add(g.grupo);')}`;
  return { ...stdin, contents: c };
};
/** La entrada del archivo aparte también es la de aquí. */
const entra = (l) => (Array.isArray(l) ? l.map((p) => (dirname(p) === reino && !existsSync(p) && mios.has(basename(p)) ? join(mia, basename(p)) : p)) : l);
export const build = (op) => de.build({ ...op, ...(op.entryPoints && { entryPoints: entra(op.entryPoints) }), stdin: conBichos(op.stdin), plugins: [...(op.plugins ?? []).filter((p) => p.name === 'presta'), complemento(), ...(op.plugins ?? []).filter((p) => p.name !== 'presta')] });
registerHooks({
  load(url, contexto, sigue) {
    // El peso «como corre» mide también la Nochebuena con el pueblo lleno, que allá solo se mide con todo el detalle. PANTALLA=1, solo el teléfono; 0, solo la computadora. RATOS=anuncio,velada: además, esos ratos de los diez.
    if (url === pathToFileURL(join(valle, 'peso-mundo.mjs')).href) return { format: 'module', shortCircuit: true, source: readFileSync(new URL(url), 'utf8').replace("'Nochebuena', 'agosto", "'Nochebuena', 'Nochebuena, pueblo lleno', 'agosto").replace('const DIAS = {', `const DIAS = { ${(process.env.RATOS ?? '').split(',').filter(Boolean).map((k) => `'rato ${k}, pueblo lleno': { hora: '${/^(comal|velada)$/.test(k) ? 'noche' : 'dia'}', dia: { hoy: '2027-06-10', hora: 11, turno: '${k}', pueblo: lleno } },`).join(' ')}`).replace("if (!['corriente'", "if (!k.startsWith('rato ') && !['corriente'").replace('.slice(0, VIVO ? 2 : 3)', process.env.PANTALLA ? `.slice(${+process.env.PANTALLA}, ${+process.env.PANTALLA + 1})` : '.slice(0, VIVO ? 2 : 3)') };
    if (process.env.MUNDO !== 'reino' || url !== pathToFileURL(join(valle, 'mundos.mjs')).href) return sigue(url, contexto);
    const texto = readFileSync(new URL(url), 'utf8').replace("from 'esbuild'", `from '${import.meta.url}'`).replace('APARTE = {', "APARTE = { reino: ['los-diez'],");
    return { format: 'module', source: texto, shortCircuit: true };
  },
});
