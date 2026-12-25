// Solo números, sin imágenes: cuánto se parecen las montañas de `vestidos.mjs` entre sí, qué ve cada cámara y si otro camino cabe en ellas.
// `node medir-montana.mjs` (tarda unos segundos). Lo que dice está explicado en LA-MONTANA.md.
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { VESTIDOS } from './vestidos.mjs';

const valle = join(dirname(fileURLToPath(import.meta.url)), '../../../valle3d'), { build } = createRequire(join(valle, 'package.json'))('esbuild');
const dir = await mkdtemp(join(tmpdir(), 'montana-')), V = {}, { hypot, atan, sin, cos, PI, abs, max, min } = Math;
for (const k of ['hoy', 'pinar', 'piedra', 'costa', 'nieve']) {
  const outfile = join(dir, `${k}.mjs`);
  await build({
    stdin: { contents: "export * from './terreno.js'; export { Vector3, CatmullRomCurve3 } from 'three'; export { OJO } from './encuadre.js'; export { RUTA } from './geometria.js';", resolveDir: join(valle, 'fuente') }, bundle: true, format: 'esm', platform: 'node', outfile,
    plugins: [{ name: 'forma', setup(b) { b.onLoad({ filter: /geometria\.js$/ }, async ({ path }) => ({ contents: (VESTIDOS[k]['geometria.js'] ?? []).reduce((t, f) => f(t), await readFile(path, 'utf8')) })); } }],
  });
  V[k] = await import(pathToFileURL(outfile));
}
await rm(dir, { recursive: true });
const { Vector3, CatmullRomCurve3, OJO, enLargo, largos } = V.hoy, L = largos.at(-1);
/** La cámara del teléfono de pie (montar.js: `ALTO`). */
const TEL = new Vector3(-102, 45, 200), CAM = [['monitor', OJO], ['teléfono', TEL]];
const ve = (alt, p, q) => { const d = p.distanceTo(q); for (let k = 1; k < d - 2.4; k += 0.6) { const t = k / d; if (alt(p.x + (q.x - p.x) * t, p.z + (q.z - p.z) * t) > p.y + (q.y - p.y) * t + 0.3) return false; } return true; };

console.log('El camino de cada valle, frente al de hoy');
for (const [k, v] of Object.entries(V)) {
  let m = 0;
  for (let i = 0; i <= 100; i++) m += v.enLargo((v.largos.at(-1) * i) / 100).p.distanceTo(enLargo((L * i) / 100).p) / 101;
  console.log(`  ${k}: ${v.largos.at(-1).toFixed(0)} m; se aparta ${m.toFixed(1)} m de media${v.RUTA === V.hoy.RUTA ? '; es el mismo trazo' : ''}`);
}
const g = V.hoy.mallaTerreno();
console.log(`El terreno entero: ${g.index.count / 3} triángulos. La cumbre, a ${V.hoy.PICO.y.toFixed(0)} m.`);

/** Un camino trazado en planta [x, z] desde la plaza, posado en la ladera de `k`. */
function senda(nombre, k, planta) {
  const v = V[k], c = new CatmullRomCurve3(planta.map(([x, z]) => new Vector3(x, 0, z)), false, 'centripetal'), P = c.getSpacedPoints(320).map((p) => p.setY(v.altura(p.x, p.z))), S = [0];
  for (let i = 1; i < P.length; i++) S.push(S[i - 1] + P[i].distanceTo(P[i - 1]));
  let m = 0;
  for (let i = 0; i <= 100; i++) m += P[Math.round((i / 100) * 320)].distanceTo(enLargo((L * i) / 100).p) / 101;
  const mira = ([n, cam]) => {
    const o = P.map((p) => ve(v.altura, cam, p.clone().setY(p.y + 2.4))), r = [];
    for (let i = 0, a = -1; i < o.length; i++) { if (!o[i] && a < 0) a = i; if (a >= 0 && (o[i] || i === o.length - 1)) { if (S[i] - S[a] > 2) r.push(`${S[a].toFixed(0)} a ${S[i].toFixed(0)}`); a = -1; } }
    return `${n}, ${((100 * o.filter(Boolean).length) / o.length).toFixed(0)} %${r.length ? ` (se esconde de ${r.join(' y de ')} m)` : ''}`;
  };
  const cuesta = P.slice(3).map((p, i) => (atan(abs(p.y - P[i].y) / (hypot(p.x - P[i].x, p.z - P[i].z) || 1)) * 180) / PI).sort((a, b) => a - b);
  console.log(`  ${nombre} [${k}]: ${S.at(-1).toFixed(0)} m; se aparta ${m.toFixed(0)} m del de hoy; se ve: ${CAM.map(mira).join('; ')}; cuesta media ${cuesta[cuesta.length >> 1].toFixed(0)}°, lo peor ${cuesta[Math.floor(cuesta.length * 0.9)].toFixed(0)}°`);
}
console.log('Otras subidas, a mano alzada');
const X = V.hoy.PICO.x, plaza = [-31, 104], vuelta = (n) => [plaza, ...Array.from({ length: 60 }, (_, i) => { const t = i / 59, a = -0.35 + n * 2 * PI * t, r = max(7, min(74, 74 - 67 * t ** 0.9)); return [X + sin(a) * r, cos(a) * r]; })];
senda('una vuelta entera al cono', 'piedra', vuelta(1));
senda('vuelta y media', 'piedra', vuelta(1.5));
senda('tres diagonales largas', 'pinar', [plaza, [X - 34, 84], [X + 30, 60], [X + 36, 50], [X - 22, 32], [X - 24, 26], [X + 10, 18], [X + 10, 13], [X - 4, 6]]);
senda('cruza la ladera y rodea la boca', 'piedra', [plaza, [X - 26, 72], [X + 6, 62], [X + 34, 40], [X + 40, 18], [X + 22, 22], [X - 4, 28], [X - 22, 16], [X - 14, 6], [X - 6, 6]]);
senda('por el prado y al borde del acantilado', 'costa', [plaza, [X - 20, 84], [X + 24, 70], [X + 46, 46], [X + 40, 34], [X + 24, 30], [X + 4, 24], [X + 14, 14], [X + 2, 6]]);
senda('por la izquierda y por el filo', 'nieve', [plaza, [X - 52, 70], [X - 58, 46], [X - 46, 26], [X - 34, 14], [X - 22, 7], [X - 12, 3.5], [X - 4, 4]]);
