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
  const [, pasos, cabezas] = await Promise.all([corre('peso.mjs', '--json', join(casa, 'peso.json'), 'nada', 'posada', 'desfile'), corre('movimiento.mjs', '--reales', '1/1', 'trompo', 'vistiendose', 'reparte', 'cuentos'), corre('movimiento.mjs', '--fino', '--solo', 'cabeza', 'orilla=faro')]);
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
  const { build } = createRequire(join(VALLE, 'x.js'))('esbuild'), { outputFiles } = await build({ stdin: { contents: "export { temporada } from './temporada.js'; export { vida } from './vida.js'; export { momentos } from './momentos.js'; export { BORDE } from './maqueta-corte.js'; export { altura, PICO } from './terreno.js'; export { paseo } from './camina.js'; export * as T from 'three';", resolveDir: join(VALLE, 'fuente') }, write: false, bundle: true, format: 'esm', platform: 'browser' });
  const { temporada, vida, momentos, BORDE, PICO, T, altura, paseo } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString('base64')}`), epo = temporada(), M = new T.Matrix4(), W = new T.Vector3();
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
  // (649) De la laguna se sale andando cuesta arriba, sin salir disparado al pisar el prado: subía 25 cm en una décima.
  const sale = paseo([[34.4, 97], [35.9, 101.4], [33, 103], [24, 104]], 3.8);
  let sube = 0;
  for (let u = 0; u < sale.dura; u += 1 / 60) { const [a, b] = [u, u + 0.1].map((v) => { const [x, z] = sale.en(v); return altura(x, z); }); sube = Math.max(sube, b - a); }
  cumple(sube < 0.15, `al salir de la laguna se sube ${Math.round(sube * 100)} cm por décima (hasta 15)`);
  // (649) La pose de una hora fija no guarda nada de lo de antes, y con el reloj parado (el modo foto) nadie se mueve.
  const pose = (/** @type {string} */ k, /** @type {number[]} */ horas) => {
    const g = vida(); g.crecen('2026-12-25');
    const m = momentos(g, false, (/** @type {number} */ t) => 36000 + t, () => ({ hoy: '2026-12-25', hora: 10 })); m.pon(k, true, '');
    for (const t of horas) { m.mueve(t); g.anima(t, [0, 0], false, null); m.remata(t); }
    g.grupo.updateMatrixWorld(true);
    return g.todos.filter((/** @type {any} */ s) => s.obj.visible).flatMap((/** @type {any} */ s) => s.huesos.flatMap((/** @type {any} */ b) => b.matrixWorld.elements.slice()));
  };
  const lejos = (/** @type {number[]} */ a, /** @type {number[]} */ b2) => a.length === b2.length ? Math.max(...a.map((v, i) => Math.abs(v - b2[i]))) : Infinity;
  const vivos = (/** @type {number} */ n) => [40, ...Array.from({ length: n }, (_, i) => 40 + (i + 1) * 0.033)];
  let fija = 0, parada = 0;
  for (const k of ['', 'boda', 'gloria', 'despedida']) {
    const sola = pose(k, [40, 40, 40]);
    for (const n of [5, 40, 250]) {
      const v = vivos(n), fin = v[n];
      fija = Math.max(fija, lejos(sola, pose(k, [...v, 40, 40, 40])));
      parada = Math.max(parada, lejos(pose(k, v), pose(k, [...v, fin, fin])));
    }
  }
  cumple(fija < 1e-6 && parada < 1e-6, `a una hora fija, la misma pose venga de donde venga (${(fija * 100).toFixed(1)} cm de diferencia), y con el reloj parado nadie se mueve (${(parada * 100).toFixed(1)} cm)`);
  // (649) Los tres de la orilla se van de noche sin pegar un tirón.
  const peor = Math.max(0, ...[...cabezas.matchAll(/cabeza da un salto \(m\): (\d\.\d+)/g)].map((x) => Number(x[1])));
  cumple(cabezas.includes('orilla=faro') && peor <= 0.14 && !/dentro de|en la cabeza/.test(cabezas), `en la orilla, la cabeza no pasa de ${peor.toFixed(2)} m de tirón (hasta 0.14) y nadie se roza`);
} finally { await rm(casa, { recursive: true }); }
if (mal) process.exit(1);
console.log('OK');
