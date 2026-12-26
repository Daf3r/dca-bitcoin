// Los tres guardianes vivos, en su mapa: tiras de cuadros seguidos, fotos sueltas y la medida de su movimiento. Corre sobre una carpeta donde ya los puso `pon.mjs`.
//   node mira.mjs <carpeta del repositorio> <lista.json> <salida> [nombre…]
// Cada toma: { nombre, an, al, doce (el segundo del día en que empieza), dia, noche, alt (por dónde va «Tú», de 0 a 1), cam: { p, o, fov }, antes (segundos que corren primero), n, cada (segundos entre
// cuadros), col, rec: [x0, y0, x1, y1] (qué parte se guarda, de 0 a 1), compra (a qué segundo de la tira entra una), k (puntos por punto), guardia (lo que se le dice a la escena), mide: true, dura (cuántos segundos), pesa: true, efectos ('esenciales', 'ninguno'), margen: [arriba, abajo] (lo que dejan libre los textos en una pantalla de pie) }.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';

process.env.MUNDO = 'remiendo';
const [, , repo, lista, salida, ...cuales] = process.argv, valle = resolve(repo, 'valle3d'), { build } = await import(join(valle, 'mundos.mjs'));
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(resolve(repo), 'tests/'))('playwright');
const entrada = `const DETALLE = ${JSON.stringify(await readFile(resolve(repo, 'app/static/detalle-3d.js'), 'utf8')).replace(/`/g, '\\u0060').replace(/\$\{/g, '$\\u007b')};
import * as T from 'three'; import { montar } from './montar.js';
globalThis.DE_CORRIDO = true;
let v, a, t = 100, seg = 0, q;
const da = (dt, ver, extra) => { t += dt; seg += dt; v.cuadro({ t, dt, ver, horas: [q.noche ? 'noche' : 'dia'], altitud: q.sube ? undefined : q.alt ?? 0.6, ...q.cam, ...extra }); };
window.pon = async (toma) => {
  q = toma; document.documentElement.dataset.efectos = q.efectos ?? 'todos'; seg = q.doce ?? 43200 + 12; const dia = { hoy: '2026-12-24', turno: '', ...q.dia, guardia: q.guardia };
  if (!v) { const c = document.createElement('canvas'); document.body.append(c); v = await montar(c, { caja: () => [q.an, q.al], hora: q.noche ? 'noche' : 'dia', altitud: q.alt ?? 0.6, fijo: true, foto: false, hilo: q.pesa && (() => new Worker(URL.createObjectURL(new Blob([DETALLE], { type: 'text/javascript' })), { type: 'module' })), doce: () => seg, dia, alArmar: (x) => { a = x; }, ligero: q.ligero ?? q.an < 600, ...(q.margen && { margen: () => q.margen, pie: () => q.pie ?? 0 }) }); window.v = v; window.a = a; }
  t += 50; v.ponDia({ ...dia, deUna: true }); v.sube(q.alt ?? 0.6, 0); da(1 / 30, false);
  for (let s = q.antes ?? 0.5; s > 0; s -= 1 / 30) da(1 / 30, false);
};
window.sigue = (s, compra) => { for (let n = Math.round(s * 30); n-- > 0; ) { da(1 / 30, false); } if (compra !== undefined) v.sube(compra, 2600); };
window.ve = () => { da(1 / 30, true); return a.r.domElement.toDataURL('image/png'); };
const gua = () => { let g; a.e.traverse((o) => { if (o.name?.startsWith('guardian-')) (g ??= {})[o.name.slice(9)] = o; }); return g; };
// Cuánto pesan, con el dibujo según la distancia ya hecho (detalle.js), como corre en la app: lo que se dibuja con ellos y sin ellos en el mismo cuadro. Aquí solo se cuenta: no se pinta.
window.pesa = async () => {
  for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) WebGL2RenderingContext.prototype[k] = () => {};
  let g; a.e.traverse((o) => { if (o.name === 'guardianes') g = o; });
  for (let i = 0, fin = performance.now() + 5e5; performance.now() < fin; i++) { da(1 / 30, true); if (i > 20 && !v.ahorro.faltan) break; if (!(i % 3)) await new Promise((r) => setTimeout(r, 20)); }
  const uno = (si) => { g.visible = si; da(1 / 30, true); da(1 / 30, true); g.visible = true; return [v.info.triangles, v.info.calls]; }, con = uno(true), sin = uno(false);
  return con.join(' triángulos y ') + ' llamadas en total; ellos, ' + (con[0] - sin[0]) + ' triángulos y ' + (con[1] - sin[1]) + ' llamadas (por simplificar: ' + v.ahorro.faltan + ')';
};
// Lo mismo que pide \`valle3d/movimiento.mjs --fino\`, a talla de vecino: cuánto se aparta un hueso de donde lo llevaba su propio paso (tope 0.1 m), cuánto gira una muñeca de un cuadro a otro (34°) y cuánto se
// estira un brazo (1.31 veces). Las piezas sueltas vuelan: esas se miran en la tira.
const TALLA = 8 / 3.55, NOMBRES = { 2: 'cabeza', 7: 'hombro izq.', 8: 'hombro der.', 9: 'codo izq.', 10: 'codo der.', 11: 'mano izq.', 12: 'mano der.' };
window.mide = (s, compra) => {
  const g = gua(), sale = {}, V = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3();
  for (const k in g) { const m = []; g[k].traverse((h) => { if (h.isBone && h.matrixAutoUpdate) m.push({ h, i: m.length }); }); sale[k] = { m, salto: [0], muneca: [0], brazo: [0], se: 0 }; }
  for (let n = 0; n < s * 30; n++) {
    if (n === 90 && compra) v.sube((q.alt ?? 0.6) + 0.012, 2600);
    da(1 / 30, false);
    for (const k in g) { const r = sale[k]; if (!g[k].visible) { r.m.forEach((b) => { b.p = b.v = b.q = null; }); continue; }
      r.se++; g[k].updateMatrixWorld(true);
      for (const b of r.m) { b.h.matrixWorld.decompose(V, Q, S); const w = b.p && V.clone().sub(b.p);
        if (b.v) { const j = w.clone().sub(b.v).length() / TALLA; if (j > r.salto[0]) r.salto = [j, NOMBRES[b.i] ?? 'hueso ' + b.i, seg]; }
        if (b.q && (b.i === 11 || b.i === 12)) { const a = (Q.angleTo(b.q) * 180) / Math.PI; if (a > r.muneca[0]) r.muneca = [a, NOMBRES[b.i], seg]; }
        if (b.i === 9 || b.i === 10) { const l = b.h.position.length(); b.l = Math.min(b.l ?? l, l); if (l / b.l > r.brazo[0]) r.brazo = [l / b.l, NOMBRES[b.i], seg]; }
        b.v = w; b.p = V.clone(); b.q = Q.clone(); } }
  }
  return Object.entries(sale).map(([k, r]) => '  ' + k.padEnd(6) + (r.se ? ' salto ' + r.salto[0].toFixed(3) + ' m (' + r.salto[1] + ', s ' + r.salto[2]?.toFixed(1) + ') · muñeca ' + r.muneca[0].toFixed(1) + '° (s ' + r.muneca[2]?.toFixed(1) + ') · brazo ' + r.brazo[0].toFixed(2) + ' (s ' + r.brazo[2]?.toFixed(1) + ')' : ' no está')).join(' ~ ');
};`;
const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: join(valle, 'fuente'), sourcefile: 'mira.js' }, nodePaths: [join(valle, 'node_modules')], write: false, bundle: true, format: 'iife', target: 'es2022', logLevel: 'error' });
await mkdir(salida, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), hojas = new Map();
try {
  for (const q of JSON.parse(await readFile(lista, 'utf8'))) {
    if (cuales.length && !cuales.includes(q.nombre)) continue;
    const { an = 1920, al = 980, k = 1 } = q, clave = [an, al, k].join();
    if (!hojas.has(clave)) { const p = await b.newPage({ viewport: { width: an, height: al }, deviceScaleFactor: k }); p.on('pageerror', (e) => console.error(e.stack.slice(0, 900))); p.on('console', (m) => m.type() === 'error' && console.error(m.text().slice(0, 1500))); await p.setContent('<style>body{margin:0}canvas{display:block}</style>'); await p.addScriptTag({ content: outputFiles[0].text }); hojas.set(clave, p); }
    const p = hojas.get(clave); await p.evaluate((t) => window.pon(t), { ...q, an, al });
    if (q.pesa) { console.log(q.nombre + ': ' + await p.evaluate(() => window.pesa())); continue; }
    if (q.mide) { console.log([q.nombre, ...(await p.evaluate((a) => window.mide(...a), [q.dura ?? 30, q.compra])).split(' ~ ')].join('\n')); continue; }
    const n = q.n ?? 1, cada = q.cada ?? 0.5, col = q.col ?? Math.min(n, 6), [x0, y0, x1, y1] = q.rec ?? [0, 0, 1, 1]; let hecha = 0;
    await p.evaluate(([w, h]) => { window.hoja = Object.assign(document.createElement('canvas'), { width: w, height: h }); }, [Math.round(col * an * k * (x1 - x0)), Math.round(Math.ceil(n / col) * al * k * (y1 - y0))]);
    for (let i = 0; i < n; i++) {
      if (i) await p.evaluate(([s, c]) => window.sigue(s, c), [cada - 1 / 30, q.compra !== undefined && i * cada >= q.compra && !hecha++ ? (q.alt ?? 0.6) + 0.012 : undefined]);
      await p.evaluate(async ([i, col, r, texto]) => { const im = new Image(); im.src = window.ve(); await im.decode(); const g = window.hoja.getContext('2d'), w = im.width * (r[2] - r[0]), h = im.height * (r[3] - r[1]), x = (i % col) * w, y = Math.floor(i / col) * h; g.drawImage(im, im.width * r[0], im.height * r[1], w, h, x, y, w, h); if (texto) { g.font = '600 14px sans-serif'; g.fillStyle = 'rgba(20,24,34,.7)'; g.fillRect(x, y, g.measureText(texto).width + 12, 20); g.fillStyle = '#fff'; g.fillText(texto, x + 6, y + 15); } }, [i, col, [x0, y0, x1, y1], n > 1 ? `${(i * cada).toFixed(1)} s` : '']);
    }
    await writeFile(join(salida, `${q.nombre}.png`), Buffer.from((await p.evaluate(() => window.hoja.toDataURL('image/png'))).split(',')[1], 'base64')); console.log(q.nombre);
  }
} finally { await b.close(); }
