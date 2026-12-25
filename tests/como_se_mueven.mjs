// (645) Que no vuelva el movimiento de antes: los osos pisan sin patinar, voltean primero la cara y, al pasar de una escena a otra, nadie se encima ni salta.
// Mide con las herramientas del valle (valle3d/peso.mjs y movimiento.mjs), sin navegador. Aquí va una muestra; los 120 pasos del calendario, enteros, se miden a
// mano con `node valle3d/movimiento.mjs --reales 1/4`. Necesita npm ci --prefix valle3d.
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const VALLE = fileURLToPath(new URL('../valle3d/', import.meta.url)), casa = await mkdtemp(join(tmpdir(), 'mueven-'));
/** @param {string} f @param {string[]} args @returns {Promise<string>} */
const corre = (f, ...args) => new Promise((listo) => execFile(process.execPath, [join(VALLE, f), ...args], { maxBuffer: 1e8 }, (e, out, err) => { if (e && !out) console.error(err); listo(out); }));
let mal = 0;
const cumple = (/** @type {boolean} */ si, /** @type {string} */ que) => { console.log(`${si ? '✓' : '✗'} ${que}`); if (!si) mal++; };
try {
  const [, pasos] = await Promise.all([corre('peso.mjs', '--json', join(casa, 'peso.json'), 'nada', 'posada', 'desfile'), corre('movimiento.mjs', '--reales', '1/1', 'trompo', 'vistiendose', 'reparte', 'cuentos')]);
  for (const [k, r] of Object.entries(JSON.parse(await readFile(join(casa, 'peso.json'), 'utf8')))) {
    cumple(r.patina <= 0.2, `${k}: el pie que apoya resbala ${Math.round(r.patina * 100)} % (hasta 20)`);
    cumple(r.orejas > 5, `${k}: las orejas llegan después (${r.orejas.toFixed(0)}°)`);
    if (k === 'nada') cumple(r.cabeza >= 0.05, `${k}: la cara va ${r.cabeza.toFixed(2)} s por delante del cuerpo`);
  }
  // Una mano que asoma unos centímetros de más al cruzarse se perdona; un cuerpo en otro, o un salto, no.
  const avisos = pasos.split('\n').filter((l) => / a los .* s: /.test(l)), graves = avisos.filter((l) => / salta de /.test(l) || !/^\S+ \S+ a los \S+ s: \S+ patita/.test(l) || Number(/\((\d\.\d+) m\)/.exec(l)?.[1] ?? 1) > 0.35);
  cumple(pasos.length > 0 && !graves.length, `al pasar de una escena a otra nadie se encima ni salta${graves.length ? `:\n   ${graves.slice(0, 12).join('\n   ')}` : ` (${avisos.length} roces de una mano)`}`);
  // (649) En la maqueta, los azacuanes cruzan por encima de la cumbre y no salen sobre la mesa.
  const nada = new Proxy(() => nada, { get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada), set: () => true });
  /** @type {any} */ (globalThis).document = { createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }), hidden: false, fonts: { status: 'loaded' } };
  const { build } = createRequire(join(VALLE, 'x.js'))('esbuild'), { outputFiles } = await build({ stdin: { contents: "export { temporada } from './temporada.js'; export { BORDE } from './maqueta-corte.js'; export { PICO } from './terreno.js'; export * as T from 'three';", resolveDir: join(VALLE, 'fuente') }, write: false, bundle: true, format: 'esm', platform: 'browser' });
  const { temporada, BORDE, PICO, T } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString('base64')}`), epo = temporada(), M = new T.Matrix4(), W = new T.Vector3();
  epo.pon({ milpa: '', azacuanes: 'norte' });
  const aves = epo.grupo.children.find((/** @type {any} */ o) => o.isInstancedMesh && o.count === 27);
  let fuera = 0, vuelan = 0, bajo = Infinity;
  for (let t = 0; t < 95; t += 0.5) {
    epo.mueve(t, undefined, true);
    for (let i = 0; i < aves.count; i++) {
      aves.getMatrixAt(i, M); W.setFromMatrixPosition(M);
      if (M.getMaxScaleOnAxis() < 1e-3) continue;
      vuelan++; bajo = Math.min(bajo, W.y);
      if (W.x < BORDE.x0 || W.x > BORDE.x1 || W.z < BORDE.z0 || W.z > BORDE.z1) fuera++;
    }
  }
  cumple(vuelan > 1000 && !fuera && bajo > PICO.y, `en la maqueta la bandada no sale del valle (${fuera} de ${vuelan}) y pasa ${(bajo - PICO.y).toFixed(1)} m por encima de la cumbre`);
} finally { await rm(casa, { recursive: true }); }
if (mal) process.exit(1);
console.log('OK');
