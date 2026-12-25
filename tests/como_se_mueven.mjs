// (645) Que no vuelva el movimiento de antes: los osos pisan sin patinar, voltean primero la cara y, al pasar de una escena a otra, nadie se encima ni salta.
// Mide con las herramientas del valle (valle3d/peso.mjs y movimiento.mjs), sin navegador. Aquí va una muestra; los 120 pasos del calendario, enteros, se miden a
// mano con `node valle3d/movimiento.mjs --reales 1/4`. Necesita npm ci --prefix valle3d.
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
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
} finally { await rm(casa, { recursive: true }); }
if (mal) process.exit(1);
console.log('OK');
