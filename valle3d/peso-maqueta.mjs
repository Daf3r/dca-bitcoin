// (623) Lo que pesa la maqueta en vivo, con el detalle según la distancia (detalle.js) y las sombras guardadas (sombras.js) andando, como en la app:
//   node peso-maqueta.mjs [--ligero] [--dia '{...}'] [--hora noche] [--s 40] [--valle]   llamadas y triángulos cada pocos segundos
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { build } from './mundos.mjs';

const s = { type: 'string' }, { values: o } = parseArgs({ options: { ligero: { type: 'boolean', default: false }, valle: { type: 'boolean', default: false }, dia: { ...s, default: '{}' }, hora: { ...s, default: 'dia' }, s: { ...s, default: '18' } } });
const aqui = dirname(fileURLToPath(import.meta.url)), { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(aqui, '../tests/'))('playwright'), [an, al] = o.ligero ? [390, 844] : [1280, 720];
// Aquí no hay tarjeta gráfica y pintar tarda: como solo se cuenta, las órdenes de dibujo no hacen nada.
const entrada = `for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) WebGL2RenderingContext.prototype[k] = () => {};
import { montar } from './montar.js';
window.abre = async (an, al, op) => {
  const c = document.createElement('canvas'); document.body.append(c); c.style.cssText = 'width:' + an + 'px;height:' + al + 'px';
  window.v = await montar(c, { caja: () => [an, al], hora: op.hora, altitud: 0.6, ligero: op.ligero, dia: JSON.parse(op.dia), fijo: true, hilo: () => new Worker(URL.createObjectURL(new Blob([op.hilo], { type: 'text/javascript' })), { type: 'module' }) });
  if (!op.valle) { const t = performance.now(); await v.maqueta.prepara(); const u = performance.now(); v.ve('maqueta'); return Math.round(u - t); }
};
window.listo = true;`;
const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: join(aqui, 'fuente') }, write: false, bundle: true, format: 'iife', target: 'es2022', minify: true, logLevel: 'warning' });
const hilo = await readFile(join(aqui, '../app/static/detalle-3d.js'), 'utf8');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage({ viewport: { width: an, height: al }, deviceScaleFactor: 1 });
  p.setDefaultTimeout(240000);
  p.on('pageerror', (e) => console.error(e.stack.slice(0, 900)));
  await p.setContent('<!doctype html><body style="margin:0"></body>');
  await p.addScriptTag({ content: outputFiles[0].text });
  await p.waitForFunction(() => window.listo);
  console.log('armarla:', await p.evaluate((q) => window.abre(...q), [an, al, { ...o, hilo }]), 'ms');
  for (let t = 0; t <= Number(o.s); t += 3) {
    const q = await p.evaluate(() => { const { calls, triangles } = window.v.info, { piezas, faltan } = window.v.ahorro; return { calls, triangles, piezas, faltan }; });
    console.log(`${String(t).padStart(3)} s  ${String(q.calls).padStart(4)} llamadas  ${(q.triangles / 1e6).toFixed(2)} M   faltan ${q.faltan} de ${q.piezas}`);
    await p.waitForTimeout(3000);
  }
} finally { await b.close(); }
