// En qué parte del camino se ve «Tú»: rayos desde las dos cámaras (monitor y teléfono) contra el terreno y las piezas de cada montaña.
// `node medir-tu.mjs m-pinar m-piedra …`. Sin tarjeta y sin navegador; «se ve» es que asomen dos de tres puntos: rodillas, pecho y cara.
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { VESTIDOS } from './vestidos.mjs';

const valle = join(dirname(fileURLToPath(import.meta.url)), '../../../valle3d'), { build } = createRequire(join(valle, 'package.json'))('esbuild');
const dir = await mkdtemp(join(tmpdir(), 'tu-'));
try {
  for (const k of process.argv.slice(2)) {
    const outfile = join(dir, `${k}.mjs`), cambios = VESTIDOS[k];
    await build({
      stdin: { contents: "export { mallaTerreno, enLargo, largos, camino, PARADAS } from './terreno.js'; export { refugios, rio } from './camino.js'; export * as T from 'three';", resolveDir: join(valle, 'fuente') }, bundle: true, format: 'esm', platform: 'neutral', mainFields: ['module', 'main'], outfile,
      plugins: [{ name: 'vestido', setup(b) { b.onLoad({ filter: /valle3d\/fuente\/[^/]+\.js$/ }, async ({ path }) => {
        const l = cambios[path.split('/').at(-1)]; if (!l) return; let t = await readFile(path, 'utf8');
        for (const c of l) { if (typeof c === 'function') { t = c(t); continue; } const [de, a, todos] = c; t = todos ? t.replaceAll(de, a) : t.replace(de, typeof a === 'string' && typeof de === 'string' ? () => a : a); }
        return { contents: t, loader: 'js' };
      }); } }],
    });
    const v = await import(pathToFileURL(outfile)), { T } = v, mallas = [new T.Mesh(v.mallaTerreno(), new T.MeshBasicMaterial({ side: T.DoubleSide }))];
    const mete = (o) => o?.traverse?.((q) => { if (q.isMesh && !q.isInstancedMesh && !q.material.transparent) { q.updateWorldMatrix(true, false); const m = new T.Mesh(q.geometry, mallas[0].material); m.applyMatrix4(q.matrixWorld); m.updateMatrixWorld(); mallas.push(m); } });
    const r = v.refugios(); for (const o of r.isObject3D ? [r] : Object.values(r)) mete(o);
    let tri = 0; for (const m of mallas) { const g = m.geometry; g.computeBoundingSphere(); tri += (g.index ?? g.attributes.position).count / 3; }
    const L = v.largos.at(-1), N = 120, ray = new T.Raycaster(), d = new T.Vector3(), CAM = { monitor: new T.Vector3(0, 23.82, 220), teléfono: new T.Vector3(-102, 45, 200) }, sale = [];
    for (const [c, o] of Object.entries(CAM)) {
      const ve = [];
      for (let i = 0; i <= N; i++) {
        const s = (L * i) / N, p = v.enLargo(s).p, dir = d.clone().subVectors(o, p).setY(0).normalize(); let n = 0;
        for (const y of [1.6, 3.8, 6]) { const q = p.clone().add(new T.Vector3(0, y, 0)).addScaledVector(dir, 1.4), l = q.distanceTo(o); ray.set(o, d.subVectors(q, o).normalize()); ray.far = l; if (!ray.intersectObjects(mallas, false).length) n++; }
        ve.push([s, n >= 2, v.camino.reduce((m, q) => (q.p.distanceTo(p) < m[0] ? [q.p.distanceTo(p), q.que] : m), [99])[1] === 'tunel']);
      }
      const tr = []; let a = null; for (const [s, si] of [...ve, [L, true]]) { if (!si && a === null) a = s; if (si && a !== null) { tr.push(`${a.toFixed(0)}-${s.toFixed(0)}`); a = null; } }
      sale.push(`${c} ${((100 * ve.filter((q) => q[1]).length) / ve.length).toFixed(0)} %${tr.length ? ` (se esconde en ${tr.join(', ')} m)` : ''}`);
      if (c === 'monitor') sale.unshift(`túnel ${((100 * ve.filter((q) => q[2]).length) / ve.length).toFixed(0)} %`);
    }
    console.log(`${k}: ${L.toFixed(0)} m; ${sale.join('; ')}; montaña y piezas, ${(tri / 1000).toFixed(0)} mil triángulos; paradas ${v.PARADAS.map((x) => Math.round((100 * x) / L)).join(', ')} %`);
  }
} finally { await rm(dir, { recursive: true }); }
