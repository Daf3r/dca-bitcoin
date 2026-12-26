// «Tú» en cada mapa: fotos sueltas y tiras de cuadros. Corre sobre una carpeta donde ya se puso con `pon.mjs`.
//   MUNDO=<'', reino o remiendo> node mira.mjs <carpeta del repositorio> <lista.json> <salida> [nombre…]
// Cada toma: { nombre, an, al, doce (el segundo del día en que empieza), dia, noche, alt (por dónde va «Tú», de 0 a 1), cam: { p, o, fov }, cerca: [grados, alto, metros, fov] (la cámara junto a él, que lo sigue), sube (cuánto anda con la compra; así se le ve andar), companero ('perro', 'gato' o 'buho'), antes (segundos que corren primero), n, cada (segundos entre
// cuadros), col, rec: [x0, y0, x1, y1] (qué parte se guarda, de 0 a 1), compra (a qué segundo de la tira entra una), cambia ([[segundo, lo que cambia del día]…]), k (puntos por punto), efectos ('esenciales', 'ninguno'), margen: [arriba, abajo] (lo que dejan libre los textos en una pantalla de pie) }.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';

const [, , repo, lista, salida, ...cuales] = process.argv, valle = resolve(repo, 'valle3d'), { build } = await import(join(valle, 'mundos.mjs'));
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(resolve(repo), 'tests/'))('playwright');
const entrada = `import * as T from 'three'; import { montar } from './montar.js';
globalThis.DE_CORRIDO = true;
// La escena no corre por su cuenta entre dos fotos: solo la mueven los pasos de cada toma.
const cuadroSolo = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => (/pinta[0-9]*[(]/.test(f) ? 0 : cuadroSolo(f));
let v, a, t = 100, seg = 0, q, ido = -99;
const da = (dt, ver, extra) => { t += dt; seg += dt; ido += dt; a.tiempo.va(dt); if (q.cambia?.[0]?.[0] <= ido) v.ponDia({ hoy: '2027-02-10', turno: '', ...q.dia, ...q.cambia.shift()[1] }); v.cuadro({ t, dt, ver, horas: [q.noche ? 'noche' : 'dia'], altitud: q.sube ? undefined : q.alt ?? 0.6, ...(q.cerca ? tuyo() : q.cam), ...extra }); };
/** La cámara, junto a «Tú». cerca: [grados alrededor, cuánto por encima, metros, fov]. Lo sigue. */
const tuyo = () => { const yo = a.osos.todos.find((o) => o.quien === 'tu').obj.position, [g, y, d, fov = 24] = q.cerca, w = (g * Math.PI) / 180; return { p: [yo.x + Math.sin(w) * d, yo.y + 3.6 + y, yo.z + Math.cos(w) * d], o: [yo.x, yo.y + 3.8, yo.z], fov }; };
window.pon = async (toma) => {
  q = toma; ido = -99; document.documentElement.dataset.efectos = q.efectos ?? 'todos'; seg = q.doce ?? 43200 + 12; const dia = { hoy: '2027-02-10', turno: '', ...q.dia };
  if (!v) { const c = document.createElement('canvas'); document.body.append(c); v = await montar(c, { caja: () => [q.an, q.al], hora: q.noche ? 'noche' : 'dia', altitud: q.alt ?? 0.6, fijo: true, foto: false, doce: () => seg, dia, alArmar: (x) => { a = x; }, ligero: q.ligero ?? q.an < 600, ...(q.margen && { margen: () => q.margen, pie: () => q.pie ?? 0 }) }); window.v = v; window.a = a; }
  t += 50; v.ponDia({ ...dia, deUna: true }); v.sube(q.alt ?? 0.6, 0); v.ponCompanero(q.companero ?? ''); da(1 / 30, false);
  for (let s = q.antes ?? 0.5; s > 0; s -= 1 / 30) da(1 / 30, false);
  ido = 0;
};
window.sigue = (s, compra) => { for (let n = Math.round(s * 30); n-- > 0; ) { da(1 / 30, false); } if (compra !== undefined) v.sube(compra, 2600); };
window.ve = () => { da(1 / 30, true); return a.r.domElement.toDataURL('image/png'); };`;
// El clima solo avanza en la app; aquí se le pide a la escena para llevarlo cuadro a cuadro.
const conClima = { name: 'clima', setup: (x) => x.onLoad({ filter: /fuente[/\\]montar\.js$/ }, async ({ path }) => ({ contents: (await readFile(path, 'utf8')).replace('op.alArmar?.({ e,', 'op.alArmar?.({ tiempo, e,'), loader: 'js' })) };
const { outputFiles } = await build({ plugins: [conClima], stdin: { contents: entrada, resolveDir: join(valle, 'fuente'), sourcefile: 'mira.js' }, nodePaths: [join(valle, 'node_modules')], write: false, bundle: true, format: 'iife', target: 'es2022', logLevel: 'error' });
await mkdir(salida, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), hojas = new Map();
try {
  for (const q of JSON.parse(await readFile(lista, 'utf8'))) {
    if ((q.mundo ?? '') !== (process.env.MUNDO ?? '') || (cuales.length && !cuales.includes(q.nombre))) continue;
    const { an = 1920, al = 980, k = 1 } = q, clave = [an, al, k].join();
    if (!hojas.has(clave)) { const p = await b.newPage({ viewport: { width: an, height: al }, deviceScaleFactor: k }); p.on('pageerror', (e) => console.error(e.stack.slice(0, 900))); p.on('console', (m) => m.type() === 'error' && console.error(m.text().slice(0, 1500))); await p.setContent('<style>body{margin:0}canvas{display:block}</style>'); await p.addScriptTag({ content: outputFiles[0].text }); hojas.set(clave, p); }
    const p = hojas.get(clave); await p.evaluate((t) => window.pon(t), { ...q, an, al });
    const n = q.n ?? 1, cada = q.cada ?? 0.5, col = q.col ?? Math.min(n, 6), [x0, y0, x1, y1] = q.rec ?? [0, 0, 1, 1]; let hecha = 0;
    await p.evaluate(([w, h]) => { window.hoja = Object.assign(document.createElement('canvas'), { width: w, height: h }); }, [Math.round(col * an * k * (x1 - x0)), Math.round(Math.ceil(n / col) * al * k * (y1 - y0))]);
    for (let i = 0; i < n; i++) {
      if (i) await p.evaluate(([s, c]) => window.sigue(s, c), [cada - 1 / 30, q.compra !== undefined && i * cada >= q.compra && !hecha++ ? (q.alt ?? 0.6) + (q.sube || 0.012) : undefined]);
      await p.evaluate(async ([i, col, r, texto]) => { const im = new Image(); im.src = window.ve(); await im.decode(); const g = window.hoja.getContext('2d'), w = im.width * (r[2] - r[0]), h = im.height * (r[3] - r[1]), x = (i % col) * w, y = Math.floor(i / col) * h; g.drawImage(im, im.width * r[0], im.height * r[1], w, h, x, y, w, h); if (texto) { g.font = '600 14px sans-serif'; g.fillStyle = 'rgba(20,24,34,.7)'; g.fillRect(x, y, g.measureText(texto).width + 12, 20); g.fillStyle = '#fff'; g.fillText(texto, x + 6, y + 15); } }, [i, col, [x0, y0, x1, y1], n > 1 ? `${(i * cada).toFixed(1)} s` : '']);
    }
    await writeFile(join(salida, `${q.nombre}.png`), Buffer.from((await p.evaluate(() => window.hoja.toDataURL('image/png'))).split(',')[1], 'base64')); console.log(q.nombre);
  }
} finally { await b.close(); }
