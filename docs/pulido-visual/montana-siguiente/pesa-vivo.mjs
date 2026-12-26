// Lo que pesa una vista en la app de verdad: con el dibujo según la distancia (detalle.js) y las sombras guardadas (sombras.js) andando. Las fotos de bocetos.mjs no llevan ninguno de los dos y cuentan más del doble.
//   node pesa-vivo.mjs <vestido> <tomas.json> [ancho alto] [ligero]     por grupo de la escena, en miles: lo que se ve, lo que se dibuja para la sombra y su número en e.children
import { readFile } from 'node:fs/promises'; import { createRequire } from 'node:module'; import { join } from 'node:path';
import { VESTIDOS } from './vestidos.mjs';
const raiz = new URL('../../../', import.meta.url).pathname, valle = raiz + 'valle3d/', { build } = createRequire(valle + 'package.json')('esbuild'), { chromium } = createRequire(raiz + 'tests/')('playwright');
const [, , vestido, tomas, an = 1920, al = 1080, lig] = process.argv, cambios = VESTIDOS[vestido] ?? {};
const entrada = `for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) WebGL2RenderingContext.prototype[k] = () => {};
import { montar } from './montar.js'; import * as T from 'three'; let e, t = 6;
window.abre = async (an, al, op) => { const c = document.createElement('canvas'); document.body.append(c); c.style.cssText = 'width:' + an + 'px;height:' + al + 'px';
  window.v = await montar(c, { caja: () => [an, al], hora: op.hora, altitud: 0.6, ligero: op.ligero, dia: { hoy: '2027-02-03', hora: 11, turno: '', ...op.dia }, doce: () => 39600 + t, fijo: true, alArmar: (a) => { e = a.e; }, hilo: () => new Worker(URL.createObjectURL(new Blob([op.hilo], { type: 'text/javascript' })), { type: 'module' }) }); };
window.da = (q, n) => { for (let i = 0; i < n; i++) { t += 0.1; v.cuadro({ ...q, t, dt: 0.1, deUna: undefined }); } };
window.cuenta = () => { const C = {}, gt = (o) => { const g = o.geometry, n = g.index?.count ?? g.attributes.position.count; return Math.min(n, g.drawRange.count) / 3 * (o.isInstancedMesh ? o.count : g.isInstancedBufferGeometry ? g.instanceCount : 1); };
  e.traverse((o) => { if (!o.isMesh) return; let p = o; while (p.parent !== e) p = p.parent; const k = e.children.indexOf(p), c = (C[k] ??= [0, 0]); const a = o.onBeforeRender, b = o.onBeforeShadow; o.onBeforeRender = function (...x) { c[0] += gt(o); return a?.apply(this, x); }; o.onBeforeShadow = function (...x) { c[1] += gt(o); return b?.apply(this, x); }; });
  return () => C; };
window.listo = true;`;
const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: valle + 'fuente' }, write: false, bundle: true, format: 'iife', target: 'es2022', logLevel: 'error', plugins: [{ name: 'v', setup(b) { b.onLoad({ filter: /valle3d\/fuente\/[^/]+\.js$/ }, async ({ path }) => { let t = await readFile(path, 'utf8'); for (const c of cambios[path.split('/').at(-1)] ?? []) { if (typeof c === 'function') { t = c(t); continue; } const [de, a, todos] = c; t = todos ? t.replaceAll(de, () => a) : t.replace(de, () => a); } return { contents: t, loader: 'js' }; }); } }] });
const hilo = await readFile(raiz + 'app/static/detalle-3d.js', 'utf8'), b = await chromium.launch({ executablePath: process.env.CHROME ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  for (const T of JSON.parse(await readFile(tomas, 'utf8'))) {
    const p = await b.newPage({ viewport: { width: +an, height: +al }, deviceScaleFactor: 1 }); p.setDefaultTimeout(240000); p.on('pageerror', (e) => console.error(e.stack.slice(0, 600)));
    await p.setContent('<!doctype html><body style="margin:0"></body>'); await p.addScriptTag({ content: outputFiles[0].text }); await p.waitForFunction(() => window.listo);
    const { t: _t, reparto: _r, horas = ['dia'], ...q } = T.foto;
    await p.evaluate((q) => window.abre(...q), [+an, +al, { hilo, dia: T.dia, hora: horas[0], ligero: !!lig }]);
    let ult = '';
    for (let i = 0; i < 40; i++) { await p.evaluate(([q, n]) => window.da(q, n), [{ ...q, horas }, 12]); const x = await p.evaluate(() => ({ ...window.v.info, ...window.v.ahorro })); ult = `${T.nombre} ${x.calls} llamadas ${(x.triangles / 1e6).toFixed(2)} M · faltan ${x.faltan} de ${x.piezas} · sombras rehechas ${x.rehechas}`; if (!x.faltan && i > 5) break; await p.waitForTimeout(2500); }
    console.log(ult);
    const G = await p.evaluate((q) => { const f = window.cuenta(); window.da(q, 1); return f(); }, { ...q, horas });
    console.log(Object.entries(G).map(([k, [a, s]]) => [Math.round(a / 1000), Math.round(s / 1000), '#' + k]).sort((x, y) => y[0] + y[1] - x[0] - x[1]).slice(0, 14).map((x) => x.join(' ')).join(' | ')); await p.close();
  }
} finally { await b.close(); }
