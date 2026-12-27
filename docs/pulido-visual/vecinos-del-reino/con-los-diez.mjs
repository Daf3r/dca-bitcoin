// Mete a los diez del reino en las herramientas de `valle3d/` sin tocar un solo archivo suyo. Desde `valle3d/`:
//   MUNDO=reino node --import ../docs/pulido-visual/vecinos-del-reino/con-los-diez.mjs vueltas.mjs /tmp/hoja.png reina --cuerpo
// (y lo mismo con postales, movimiento, caras, holgura, tiras, peso-mundo…). Lo de `fuente/` lleva el nombre que tendría en `valle3d/fuente/reino/`:
// · desde aquí, `./x.js` es lo de esta carpeta; si no está, lo del reino; y si tampoco, lo común. `../x.js` es, literalmente, lo del reino.
// · quien pida allá un archivo que aquí existe recibe el de aquí.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire, registerHooks } from 'node:module';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/**
 * Lo que cambiaría en `momentos.js`, el director de escenas, y que iría con el lote. Solo vale para un mapa que mande `fino` (el reino); los demás se quedan igual.
 * · `fino.turnos`: de un rato a otro, quién espera unos segundos antes de echar a andar y a quién se le deja más sitio.
 * · Lo demás: la ronda, que da la vuelta a la pila, llega ya en la dirección en que va; entre dos que llevan algo ancho se cuenta lo de los dos, no lo del más ancho; al buscar camino no se conforma con «casi no se tocan»; y al pasar junto a un mueble también se hace a un lado.
 */
const DIRECTOR = [
  ['ancho = (s) => ANCHO[s.quien] ?? 0;', 'ancho = (s) => ANCHO[s.quien] ?? 0;\n  let fino = null;\n  const losDos = (a, b) => (fino ? ancho(a) + ancho(b) : Math.max(ancho(a), ancho(b))), basta = (s) => (fino && ancho(s) ? 0.05 : 0.3);'],
  ['      van.push({ s, a, b, t0: t, T: t, saludos: [],', '      van.push({ s, a, b, t0: t, T: t, espera: turnos.salen?.[s.quien], saludos: [],'],
  ['    return { guion, nace: null,', '    return { k, guion, nace: null,'],
  ['    yield;\n    nueva.nace = foto', '    const turnos = fino?.turnos(vieja.k, k, enNavidad) ?? {}, suyo = nueva.guion.estan; for (const [q, w] of Object.entries(turnos.ancho ?? {})) if (suyo[q]) { suyo[q] = [...suyo[q]]; suyo[q][4] = { ...suyo[q][4], ancho: w }; }\n    yield;\n    nueva.nace = foto'],
  ['Math.max(ancho(s), ancho(yo))', 'losDos(s, yo)'], ['Math.max(ancho(h.s), ancho(w.s))', 'losDos(h.s, w.s)'],
  ['topa < mejor.topa - 0.3)', 'topa < mejor.topa - basta(v.s))'], ['if (topa < 0.3) break;', 'if (topa < basta(v.s)) break;'], ['if (!v.via || v.topa < 0.3) return;', 'if (!v.via || v.topa < basta(v.s)) return;'],
  ['...(ancho(v.s) ? holgados(', '...(ancho(v.s) ? (fino?.holgados ?? holgados)('], ['          rodea(P, otros);', '          if (w.b && !w.b.sube) fino?.alPaso(v.s, P, w.hacia, sitioEn(v.s, v.b, llega + 0.5));\n          rodea(P, otros);'],
  ['yield* apartan([...van, ...rondan, ...quedan]);', 'yield* apartan([...van, ...rondan, ...quedan], ocupan);'], ['  function* apartan(van) {', `  function* delMueble(v, ocupan) {
    if (!fino || !v.via || !ancho(v.s)) return;
    for (const p of fino.alMueble((u) => anduvo(v, u), v.t0 + 0.4, v.T - 0.4, ancho(v.s), ocupan)) (v.aparta ??= []).push(p);
    yield;
  }
  function* apartan(van, ocupan) {`],
  ['      const p = van[i], q = van[j], ini =', '      if (!j) yield* delMueble(van[i], ocupan);\n      if (i === 1) yield* delMueble(van[0], ocupan);\n      const p = van[i], q = van[j], ini ='],
  ['const cabe = aire(p.s, q.s);', 'const cabe = aire(p.s, q.s) + (fino ? losDos(p.s, q.s) : 0);'],
  ['anchos = {} }, deUna) {', 'anchos = {}, fino: f = null }, deUna) { fino = f;'],
];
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
    b.onLoad({ filter: /\/fuente\/momentos\.js$/ }, ({ path }) => { let c = readFileSync(path, 'utf8'); for (const [a, z] of DIRECTOR) { if (!c.includes(a)) throw new Error(`momentos.js ya no dice: ${a}`); c = c.replace(a, z); } return { contents: c, loader: 'js', resolveDir: dirname(path) }; });
    // METAS=principal (o campamento, intermedia): cada rato con su fiesta, con un nombre que las herramientas pueden pedir (`meta-malabares`; `meta-`, con la plaza vacía).
    const { METAS } = process.env;
    if (METAS) {
      b.onLoad({ filter: /vecinos-del-reino\/fuente\/guiones-reino\.js$/ }, ({ path }) => ({ contents: `${readFileSync(path, 'utf8').replace('  G.meta = conAbrigo(laFiesta.meta);', `  G.meta = conAbrigo(laFiesta.meta); for (const k of ['', ...Object.keys(CAMBIA)]) G['meta-' + k] = conAbrigo(() => laFiesta.meta('${METAS}', k));`)}\nimport { CAMBIA } from './fiesta-reino.js';\nfor (const k of ['', ...Object.keys(CAMBIA)]) invitan['meta-' + k] = [...new Map([...(invitan[k] ?? []), ...invitan.meta].map((x) => [x[0], x])).values()];`, loader: 'js', resolveDir: mia }));
      b.onLoad({ filter: /vecinos-del-reino\/fuente\/horas-reino\.js$/ }, ({ path }) => ({ contents: readFileSync(path, 'utf8').replace(/const RATOS = \[(.*?)\];/, (_, l) => `const RATOS = [${l}, 'meta-', ${l.replaceAll("'", '').split(', ').map((k) => `'meta-${k}'`).join(', ')}];`), loader: 'js', resolveDir: mia }));
    }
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
    // El peso «como corre» mide también la Nochebuena con el pueblo lleno, que allá solo se mide con todo el detalle. PANTALLA=1, solo el teléfono; 0, solo la computadora. RATOS=anuncio,velada: además, esos ratos de los diez; con `meta-` delante, la fiesta de una meta que los encuentra en ese rato.
    if (url === pathToFileURL(join(valle, 'peso-mundo.mjs')).href) return { format: 'module', shortCircuit: true, source: readFileSync(new URL(url), 'utf8').replace("'Nochebuena', 'agosto", "'Nochebuena', 'Nochebuena, pueblo lleno', 'agosto").replace('const DIAS = {', `const DIAS = { ${(process.env.RATOS ?? '').split(',').filter(Boolean).map((k) => `'rato ${k}, pueblo lleno': { hora: '${/(comal|velada|noche)$/.test(k) ? 'noche' : 'dia'}', ${k.startsWith('meta-') ? "luego: 'principal', " : ''}dia: { hoy: '2027-06-10', hora: 11, turno: '${k.replace(/^meta-/, '').replace(/^noche$/, '')}', pueblo: lleno } },`).join(' ')}`).replace("if (!['corriente'", "if (!k.startsWith('rato ') && !['corriente'").replace('    da(60, mesa, () => n.push([v.info.calls, v.info.triangles]));', '    if (op.luego && !mesa) { v.ponDia({ ...op.dia, meta: op.luego }); for (let i = 0; i < 75; i++) { da(2, mesa, () => n.push([v.info.calls, v.info.triangles])); await new Promise((r) => setTimeout(r, 30)); } } else da(60, mesa, () => n.push([v.info.calls, v.info.triangles]));').replace('.slice(0, VIVO ? 2 : 3)', process.env.PANTALLA ? `.slice(${+process.env.PANTALLA}, ${+process.env.PANTALLA + 1})` : '.slice(0, VIVO ? 2 : 3)') };
    // Las caras se miran siempre el 24 de diciembre, también las de un día corriente. En el reino la fecha dice por dónde entran (en diciembre el árbol tapa una puerta): aquí va con el mes.
    if (process.env.MUNDO === 'reino' && url === pathToFileURL(join(valle, 'caras.mjs')).href) return { format: 'module', shortCircuit: true, source: readFileSync(new URL(url), 'utf8').replace("dia: { hoy: '2026-12-24' }", "dia: { hoy: ${DICIEMBRE} ? '2026-12-24' : '2027-02-03' }").replace("hoy: VISITA ? '2027-02-03' : '2026-12-24'", "hoy: VISITA || !${DICIEMBRE} ? '2027-02-03' : '2026-12-24'") };
    if (process.env.MUNDO !== 'reino' || url !== pathToFileURL(join(valle, 'mundos.mjs')).href) return sigue(url, contexto);
    const texto = readFileSync(new URL(url), 'utf8').replace("from 'esbuild'", `from '${import.meta.url}'`).replace('APARTE = {', "APARTE = { reino: ['los-diez'],");
    return { format: 'module', source: texto, shortCircuit: true };
  },
});
