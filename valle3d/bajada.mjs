// (803) Desde dónde se mira «Cuesta abajo»: lo que rueda, a la vista de arriba abajo, sin que una casa, un muro o un árbol se le ponga delante, y sin que la cámara dé tirones. Se mide contra todo lo
// levantado en el mapa y queda escrito en `bajada-plano.js`, cada mundo el suyo: tres sitios donde pararse, y la tele escoge el que en ese momento no tenga a nadie.
//   node bajada.mjs [--mira]     · MUNDO=reino|remiendo|tortuga|islas; con `--mira` no escribe
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './mundos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(aqui, '../tests/'))('playwright'), MIRA = process.argv.includes('--mira'), MUNDO = process.env.MUNDO ?? '';
const entrada = `import * as T from 'three'; import { montar } from './montar.js'; import { enLargo, largos, altura } from './terreno.js'; import { baldosas } from './choca.js'; import { CASA } from './recuerdo-ruta.js'; import { BAJADA, desdeDonde, porDonde, rutaDeLaBajada } from './tele-ideas.js';
const M = Math, L = largos.at(-1), q = new T.Vector3(), o = new T.Vector3(), w = new T.Vector3(), cam = new T.PerspectiveCamera(34, 16 / 9, 0.5, 900); let mundo;
window.arma = async () => {
  const c = document.createElement('canvas'); document.body.append(c); let a;
  await montar(c, { caja: () => [960, 540], hora: 'dia', altitud: 0.6, fijo: true, foto: true, dia: { hoy: '2026-01-14', hermanos: { f: '2026-01-14', ratos: [] } }, alArmar: (x) => { a = x; } });
  a.e.updateMatrixWorld(true);
  mundo = baldosas(a.e, new T.Box3().setFromPoints(Array.from({ length: M.floor(L) }, (_, i) => enLargo(i).p)).expandByScalar(60), new Set([a.osos.grupo, a.vec.grupo]));
  return [mundo.cuantos, L];
};
const LADOS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [0.7, 0, -0.7], [-0.7, 0, -0.7], [0, -0.7, -0.7]].map((x) => new T.Vector3(...x).normalize());
/** Lo que se tapa de una bola de \`r\` metros en \`p\`, de 0 a 1. */
const tapa = (o, p, r, alto) => { w.subVectors(p, o).setY(0).normalize(); let n = 0, k = 0; for (const x of [-1, 0, 1]) for (const y of [0.25, 0.6, 1]) { if (!mundo.libre(o, q.set(p.x - w.z * x * r, p.y + y * alto, p.z + w.x * x * r))) k++; n++; } return k / n; };
/** Y sus pies, donde se queda: un farol o un poste delante de ellos afea el final aunque tape poco. Los rayos van juntos: un farol es delgado. */
const pies = (o, p) => { w.subVectors(p, o).setY(0).normalize(); let k = 0, n = 0; for (let x = -1.8; x < 1.9; x += 0.18) for (const y of [0.45, 1.1]) { n++; if (!mundo.libre(o, q.set(p.x - w.z * x - w.x * 0.9, p.y + y, p.z + w.x * x - w.z * 0.9))) k++; } return k / n; };
/** ¿Cabe sentado ahí? Lo que haya dentro de su huella, un farol o un mojón, se le metería en los pies. */
const huella = (p) => { let k = 0; for (let i = 0; i < 40; i++) for (const y of [0.4, 0.75]) { const g = (i / 20) * M.PI; if (!mundo.libre(w.set(p.x, p.y + y, p.z), q.set(p.x + M.sin(g) * 1.9, p.y + y, p.z + M.cos(g) * 1.9))) k++; } return k / 80; };
const GIROS = [0, 0.18, -0.18, 0.36, -0.36, 0.54, -0.54, 0.74, -0.74, 0.96, -0.96], una = (t, abajo) => {
  const fin = t > BAJADA.llega, p = enLargo(porDonde(t, abajo)).p, k = M.min(1, (t - BAJADA.sale) / (BAJADA.llega - BAJADA.sale)), l = [], quiere = fin ? (t > 30 ? 13.5 : 17) : 42 - 14 * k;
  for (const giro of GIROS) for (const lejos of fin ? [13, 15, 17, 20] : [24, 28, 33, 38, 45]) for (const alto of fin ? [3, 4.4, 6] : [5, 8, 11, 14, 18, 23]) {
    o.set(...desdeDonde(p, giro, lejos, alto));
    if (o.y < altura(o.x, o.z) + 2.2) continue;
    const t1 = tapa(o, p, fin ? 2.4 : 1.7, fin ? 5 : 3.4);
    let cerca = 0; for (const x of LADOS) if (mundo.choca(o, x, 3) < 3) cerca++;
    let nota = t1 * 26 + (fin ? pies(o, p) * 40 : 0) + cerca * 2.5 + M.abs(giro) * 1.1 + M.abs(lejos - quiere) * 0.06 + M.abs(alto - (fin ? 4.6 : 10)) * 0.09;
    if (nota > 16) continue;
    cam.position.copy(o); cam.lookAt(p.x, p.y + 1.8, p.z); cam.updateMatrixWorld();
    let delante = 0; for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) if (mundo.choca(o, w.set(i * 0.3, j * 0.42, 0.5).unproject(cam).sub(o).normalize(), 13) < 13) delante++;
    l.push({ t, giro, lejos, alto, nota: nota + (delante / 35) * 9, o: o.clone(), p, t1 });
  }
  return l.sort((a, b) => a.nota - b.nota).slice(0, 70);
};
window.suelo = () => { const l = []; for (let s = 3; s < L - 3; s += 2) for (const w of [0]) { const p = enLargo(s).p, d = mundo.choca(q.copy(p).setY(p.y + 2.2), new T.Vector3(0, -1, 0), 6); l.push(+(2.2 - d).toFixed(2)); } l.sort((a, b) => a - b); return [0, 0.05, 0.25, 0.5, 0.75, 0.95, 1].map((k) => l[M.round(k * (l.length - 1))]); };
window.busca = () => {
  // Primero, dónde pararse: tres sitios del pie, separados.
  const sitios = []; for (let s = 6; s < 60; s += 1) { const l = una(34.6, s), cuesta = M.abs(enLargo(s + 2.5).p.y - enLargo(s - 2.5).p.y); if (l.length) sitios.push({ s, nota: l[0].nota + cuesta * 2.2 + s * 0.045 + huella(enLargo(s).p) * 30 }); }
  sitios.sort((a, b) => a.nota - b.nota); const van = []; for (const x of sitios) if (van.length < 7 && van.every((y) => M.abs(x.s - y.s) > 5)) van.push(x);
  return van.map(({ s: abajo, nota }) => {
    const T0 = []; for (let t = BAJADA.sale - 0.2; t < BAJADA.llega - 0.4; t += 0.65) T0.push(t); T0.push(BAJADA.llega + 1.4, BAJADA.mira);
    const filas = T0.map((t) => una(t, abajo)); if (filas.some((f) => !f.length)) return { abajo, falta: T0[filas.findIndex((f) => !f.length)] };
    for (const f of filas[0]) f.van = f.nota;
    // Entre una toma y la que sigue, la cámara hace lo mismo que lo que rueda: lo que se aparte de eso se paga.
    for (let i = 1; i < filas.length; i++) for (const b of filas[i]) { b.van = Infinity; for (const a of filas[i - 1]) { const d = w.subVectors(b.o, a.o).sub(q.subVectors(b.p, a.p)).length(), k = a.van + b.nota + (d * d) * 0.018 + d * 0.05; if (k < b.van) { b.van = k; b.de = a; } } }
    let x = filas.at(-1).reduce((a, b) => (b.van < a.van ? b : a)); const total = x.van, l = []; while (x) { l.unshift([+x.t.toFixed(2), x.giro, x.lejos, x.alto]); x = x.de; }
    // Y el viaje de verdad, ya alisado: cuándo se tapa y cuánto corre la cámara.
    const via = rutaDeLaBajada(16 / 9, CASA, { abajo, tomas: l }), mal = [], roza = []; let corre = 0, antes = null, brinco = 0;
    for (let t = BAJADA.sale; t < BAJADA.mira; t += 0.2) { const { p } = via(t), c = enLargo(porDonde(M.min(t, BAJADA.llega), abajo)).p, k = tapa(p, c, 1.6, 3.2); if (k > 0.34) mal.push(t.toFixed(1)); if (p.y < altura(p.x, p.z) + 1.8 || LADOS.some((d) => mundo.choca(p, d, 1.6) < 1.6)) roza.push(t.toFixed(1)); if (antes) { const d = p.clone().sub(antes.p); corre = M.max(corre, d.length() / 0.2); if (antes.d) brinco = M.max(brinco, d.clone().sub(antes.d).length() / 0.04); antes = { p, d }; } else antes = { p }; }
    return { abajo, vale: mal.length * 1.6 + roza.length * 2 + total * 0.08 + nota, nota: +nota.toFixed(2), total: +total.toFixed(1), mal, roza, corre: +corre.toFixed(1), brinco: +brinco.toFixed(1), tomas: l };
  }).filter((x) => x.tomas).sort((a, b) => a.vale - b.vale).reduce((l, x) => (l.length < 3 && l.every((y) => M.abs(x.abajo - y.abajo) > 7) ? [...l, x] : l), []);
};`;
const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: join(aqui, 'fuente'), sourcefile: 'bajada.js' }, nodePaths: [join(aqui, 'node_modules')], write: false, bundle: true, format: 'iife', target: 'es2022', logLevel: 'error' });
const b = await chromium.launch({ executablePath: process.env.NAVEGADOR || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage({ viewport: { width: 960, height: 540 } });
  p.on('pageerror', (e) => console.error(e.message));
  p.setDefaultTimeout(0);
  await p.addScriptTag({ content: outputFiles[0].text });
  if (process.argv.includes('--suelo')) { await p.evaluate(() => window.arma()); console.log(MUNDO || 'valle', JSON.stringify(await p.evaluate(() => window.suelo()))); await b.close(); process.exit(); }
  const [n, L] = await p.evaluate(() => window.arma()), t0 = Date.now(), l = await p.evaluate(() => window.busca());
  console.log(`${MUNDO || 'valle'}: ${(n / 1e3).toFixed(0)} mil triángulos; ${L.toFixed(0)} m; ${((Date.now() - t0) / 1e3).toFixed(0)} s`);
  for (const { tomas, ...x } of l) console.log(JSON.stringify(x), tomas?.map((t) => t.join('/')).join(' '));
  if (!MIRA) await writeFile(join(aqui, 'fuente', MUNDO, 'bajada-plano.js'), `// (803) Lo escribe \`${MUNDO ? `MUNDO=${MUNDO} ` : ''}node bajada.mjs\`: no se edita a mano. Desde dónde se mira lo que baja rodando: en qué metro se para, y sus tomas, [segundo, giro, a cuántos metros, cuánto más alto].\nexport const BAJADAS = [\n${l.filter((x) => x.tomas).map((x) => `  { abajo: ${x.abajo}, tomas: ${JSON.stringify(x.tomas)} },`).join('\n')}\n];\n`);
} finally { await b.close(); }
