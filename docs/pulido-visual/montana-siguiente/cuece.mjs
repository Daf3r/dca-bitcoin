// Cuece el cuerpo de una montaña: lo esculpe una vez, le quita los triángulos que desde el valle no se ven y lo guarda en `montes/<nombre>.cocido`.
// `node cuece.mjs reino [cuánto se puede apartar la peña, en metros] [y los vecinos, en su medida]`. Usa la misma cuenta que ya simplifica las piezas en la app (app/static/detalle-3d.js).
import { createRequire } from 'node:module';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

process.env.CRUDO = '1';
const [n, aparta = '0.16', gente = '1.3'] = process.argv.slice(2), raiz = fileURLToPath(new URL('../../../', import.meta.url)), { build } = createRequire(join(raiz, 'valle3d/package.json'))('esbuild');
const { VESTIDOS } = await import('./vestidos.mjs'), { huellaDe } = await import('./montanas.mjs'), { simplifica } = await import(pathToFileURL(join(raiz, 'app/static/detalle-3d.js')));
const cambios = VESTIDOS[`m-${n}-b`] ?? VESTIDOS[`m-${n}`], sale = join(tmpdir(), `cuece-${process.pid}.mjs`);
await build({ stdin: { contents: "export { refugios, rio } from './camino.js';", resolveDir: join(raiz, 'valle3d/fuente') }, bundle: true, format: 'esm', platform: 'node', outfile: sale, logLevel: 'error', plugins: [{ name: 'v', setup(b) { b.onLoad({ filter: /valle3d\/fuente\/[^/]+\.js$/ }, async ({ path }) => {
  const l = cambios[path.split('/').at(-1)]; if (!l) return; let t = await readFile(path, 'utf8');
  for (const c of l) { if (typeof c === 'function') { t = c(t); continue; } const [de, a, todos] = c; t = todos ? t.replaceAll(de, a) : t.replace(de, typeof a === 'string' && typeof de === 'string' ? () => a : a); }
  return { contents: t, loader: 'js' };
}); } }] });
const q = []; let vecinos = []; globalThis.CUAJADO = ({ P, N, I }, k = 0, h = 0.6) => { q[k] ??= { P: P.slice(), N: N.slice(), I: I.slice(), h }; };
globalThis.VECINDAD = (l) => { vecinos = l.map(([g, c]) => ({ P: g.attributes.position.array, N: g.attributes.normal.array, C: g.attributes.color?.array, I: g.index.array, filo: new Set(c.index.array) })); };
const v = await import(pathToFileURL(sale)); v.refugios(); v.rio(); await rm(sale);
/** Se simplifica por la forma y el color, sin mirar normales: la luz de la peña la da la cara, y a un vecino de cuarenta puntos de alto no se le nota. */
function guarda({ P, N, C, I: ix, filo }, eps, fino) {
  const g = simplifica({ pos: P, indice: ix, col: C }, eps); let r = g.next(); while (!r.done) r = g.next();
  let J = [...(r.value ?? ix)], borde = 0; if (filo) { const a = [], b = []; for (let i = 0; i < J.length; i += 3) (filo.has(J[i]) ? a : b).push(J[i], J[i + 1], J[i + 2]); borde = a.length; J = a.concat(b); } // primero lo que lleva contorno; ojos, nariz y cachetes, al final
  const va = new Map(), I = Array.from(J, (i) => { if (!va.has(i)) va.set(i, va.size); return va.get(i); }), O = [...va.keys()], B = [];
  const pon = (d) => { let u = d < 0 ? -d * 2 - 1 : d * 2; do { const b = u % 128; u = Math.floor(u / 128); B.push(u ? b | 128 : b); } while (u); };
  for (let e = 0; e < 3; e++) { let a = 0; for (const o of O) { const x = Math.round(P[o * 3 + e] * fino); pon(x - a); a = x; } }
  for (const o of O) for (let e = 0; e < 3; e++) B.push(Math.round(N[o * 3 + e] * 127) & 255);
  if (C) for (const o of O) for (let e = 0; e < 3; e++) B.push(Math.round(Math.sqrt(Math.max(0, Math.min(1, C[o * 3 + e]))) * 255));
  let a = 0; for (const i of I) { pon(i - a); a = i; }
  const b = Buffer.concat([Buffer.from(new Uint32Array([O.length, I.length, C ? 1 + borde : 0, fino]).buffer), Buffer.from(B)]);
  console.log(`${n}: ${Math.round(ix.length / 3)} triángulos → ${I.length / 3}; ${O.length} puntos; ${(b.length / 1024).toFixed(0)} KB, ${(gzipSync(b).length / 1024).toFixed(0)} KB comprimido`); return b.toString('base64');
}
const l = [...q.map((x) => guarda(x, Number(aparta) * Math.min(1, x.h / q[0].h), 128)), ...vecinos.map((x) => guarda(x, Number(gente), 8))];
await writeFile(new URL(`./montes/${n}.cocido`, import.meta.url), `${huellaDe(n)}\n${l.join(' ')}`);
