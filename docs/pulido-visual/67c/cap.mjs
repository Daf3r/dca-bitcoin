// Campamento 67c (experimento): capturas de la escena con cada variante (base, a, b) contra la copia con las variantes conectadas.
// Uso: node cap.mjs DIR_COPIA DIR_SALIDA [motor=chromium|webkit]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { servidor, abrir, RAIZ } from './h.mjs';
const require = createRequire(path.join(RAIZ, 'tests/x.js'));
const pw = require('playwright');
const [COPIA, SAL, MOTOR = 'chromium'] = process.argv.slice(2);
fs.mkdirSync(SAL, { recursive: true });
const nav = await pw[MOTOR].launch();
const srv = await servidor('mil', COPIA);
const TAM = (process.env.TAM || '390x664,1440x900,2560x1440').split(',').map((t) => t.split('x').map(Number));
const HORAS = (process.env.HORAS || '12,17.5,21').split(',').map(Number);
const TEMAS = (process.env.TEMAS || 'claro,oscuro').split(',');
const VARS = (process.env.VARS || ',a,b').split(',');
for (const [w, h] of TAM) for (const tema of TEMAS) for (const hora of HORAS) for (const v of VARS) {
  const malas = [];
  const { ctx, p } = await abrir(nav, srv, { w, h, hora, tema, efectos: process.env.EFECTOS || 'todos', dpr: w === 390 ? 2 : 1, ls: { 'libro.raster': v }, antes: (pg) => pg.on('response', (r) => { if (/webp/.test(r.url())) malas.push(`${r.status()} ${r.headers()['content-type']} ${r.headers()['cache-control']} ${r.url().split('/').pop()}`); }) });
  const n = await p.evaluate(() => ({ nodos: document.getElementById('montana').querySelectorAll('*').length, caja: document.getElementById('montana').getBoundingClientRect().toJSON(), sendero: document.querySelector('#m-sendero')?.getAttribute('d')?.length }));
  const alto = Math.min(h, Math.round(n.caja.bottom));
  await p.screenshot({ path: path.join(SAL, `${w}-${tema}-${String(hora).replace('.', '_')}-${v || 'base'}.png`), clip: { x: 0, y: 0, width: w, height: alto } });
  console.log(w, tema, hora, v || 'base', 'nodos', n.nodos, 'sendero', n.sendero, malas.join(' | '));
  await ctx.close();
}
await nav.close(); srv.parar();
