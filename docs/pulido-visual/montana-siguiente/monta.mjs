// Arma en node el terreno, el camino y las piezas de una montaña de estos bocetos, sin navegador: lo usan medir-tu.mjs y seis.mjs.
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { VESTIDOS } from './vestidos.mjs';

const valle = join(dirname(fileURLToPath(import.meta.url)), '../../../valle3d'), { build } = createRequire(join(valle, 'package.json'))('esbuild');
/** @param {string} k el vestido, como `m-reino`; `mas`, otras cosas que exportar */
export async function monta(k, mas = '') {
  const dir = await mkdtemp(join(tmpdir(), 'tu-'));
  try {
    const outfile = join(dir, `${k}.mjs`), cambios = VESTIDOS[k];
    await build({
      stdin: { contents: `${mas}\n` + "export * from './terreno.js'; export { refugios, rio } from './camino.js'; export { CANASTA, enLaRuta, radioDeLaTela, TALLA, VUELTA } from './globo.js'; export { CABINA, enElCable } from './teleferico.js'; export * as T from 'three';", resolveDir: join(valle, 'fuente') }, bundle: true, format: 'esm', platform: 'neutral', mainFields: ['module', 'main'], outfile,
      plugins: [{ name: 'vestido', setup(b) { b.onLoad({ filter: /valle3d\/fuente\/[^/]+\.js$/ }, async ({ path }) => {
        const l = cambios[path.split('/').at(-1)]; if (!l) return; let t = await readFile(path, 'utf8');
        for (const c of l) { if (typeof c === 'function') { t = c(t); continue; } const [de, a, todos] = c; t = todos ? t.replaceAll(de, a) : t.replace(de, typeof a === 'string' && typeof de === 'string' ? () => a : a); }
        return { contents: t, loader: 'js' };
      }); } }],
    });
    return await import(pathToFileURL(outfile));
  } finally { await rm(dir, { recursive: true }); }
}
/** Lo empinado del camino, por tramos de metro y medio: [metros recorridos, grados]. */
export function pendientes(v) {
  const L = v.largos.at(-1), l = []; for (let s = 0; s + 1.5 <= L; s += 0.5) { const a = v.enLargo(s).p, b = v.enLargo(s + 1.5).p; l.push([s + 0.75, (Math.atan2(Math.abs(b.y - a.y), Math.hypot(b.x - a.x, b.z - a.z)) * 180) / Math.PI]); }
  return l;
}
