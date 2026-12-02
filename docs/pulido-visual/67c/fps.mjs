// Campamento 67c: fotogramas en reposo y al deslizar con la montaña a la vista, por variante (interruptor `libro.raster`), intercalado.
// Uso: node fps.mjs COPIA motor(chromium|webkit) RONDAS [cpu]   — teléfono 390×664, efectos «todos», mil compras.
import path from 'node:path';
import { createRequire } from 'node:module';
import { servidor, RAIZ } from './h.mjs';
const require = createRequire(path.join(RAIZ, 'tests/x.js'));
const pw = require('playwright');
const [COPIA, MOTOR, R, CPU = '1'] = process.argv.slice(2);
const srv = await servidor('mil', path.resolve(COPIA));
const lg = await fetch(`${srv.url}/api/login`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Libro': '1' }, body: JSON.stringify({ usuario: 'Daf3r', clave: 'clave-de-prueba-12' }) });
const cookie = (lg.headers.get('set-cookie') ?? '').split(';')[0];
const nav = await pw[MOTOR].launch();
const VARS = (process.env.VARS ?? ',a,b').split(','), HORAS = [12, 21]; // 'x' = el techo: la escena sin sierra lejana, sin sierra media y sin relieve (lo más que podría ahorrar una imagen)
const res = {};
const med = (xs) => { const o = [...xs].sort((a, b) => a - b); return o[Math.floor(o.length / 2)]; };
for (let k = 0; k < Number(R); k++) for (const hora of HORAS) for (const v of VARS) {
  const ctx = await nav.newContext({ viewport: { width: 390, height: 664 }, deviceScaleFactor: MOTOR === 'webkit' ? 1 : 3, isMobile: MOTOR !== 'webkit' ? true : undefined, hasTouch: true });
  await ctx.route('**/*', async (route) => { try { const r = await route.fetch({ headers: { ...route.request().headers(), cookie } }); await route.fulfill({ response: r }); } catch { await route.abort().catch(() => {}); } });
  const p = await ctx.newPage();
  await p.addInitScript(([hh, x]) => { try { localStorage.setItem('libro.dia', '2026-11-25'); localStorage.setItem('libro.hora', String(hh)); localStorage.setItem('libro.efectos', 'todos'); localStorage.setItem('libro.avisos.preguntado', '1'); localStorage.setItem('libro.madrugada', '0'); localStorage.setItem('libro.raster', x); } catch {} }, [hora, v]);
  const t0 = Date.now();
  await p.goto(`${srv.url}/`, { waitUntil: 'load' });
  await p.waitForSelector('#montana > svg.frente', { timeout: 20000 });
  const escenaMs = Date.now() - t0;
  await p.waitForTimeout(4000);
  for (let i = 0; i < 4 && await p.locator('dialog[open]').count(); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
  if (v === 'x') await p.evaluate(() => { for (const e of document.querySelectorAll('#montana svg.par-lejos, #montana svg.par-medio, #montana .relieve')) e.remove(); });
  if (MOTOR === 'chromium' && CPU !== '1') { const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(CPU) }); }
  const r = await p.evaluate(async () => {
    const cuenta = (ms, paso) => new Promise((ok) => { const t = []; const f = (x) => { t.push(x); paso?.(x - t[0]); if (x - t[0] < ms) requestAnimationFrame(f); else ok((t.length - 1) / ((t.at(-1) - t[0]) / 1000)); }; requestAnimationFrame(f); });
    window.scrollTo(0, 0);
    const reposo = await cuenta(3000);
    const alto = Math.min(520, document.getElementById('montana').getBoundingClientRect().height * 0.8);
    const desliza = await cuenta(3000, (t) => window.scrollTo(0, alto * (0.5 - 0.5 * Math.cos((t / 3000) * 2 * Math.PI))));
    return { reposo: Math.round(reposo * 10) / 10, desliza: Math.round(desliza * 10) / 10, nodos: document.getElementById('montana').querySelectorAll('*').length };
  });
  const clave = `${hora}h ${v || 'base'}`;
  (res[clave] ??= []).push({ ...r, escenaMs });
  console.log(k, clave, JSON.stringify(r), escenaMs);
  await ctx.close();
}
console.log(`--- ${MOTOR} cpu×${CPU}: medianas`);
for (const [c, xs] of Object.entries(res)) console.log(c, 'reposo', med(xs.map((x) => x.reposo)), 'desliza', med(xs.map((x) => x.desliza)), 'escena ms', med(xs.map((x) => x.escenaMs)), '| reposo:', xs.map((x) => x.reposo).join(' '), '| desliza:', xs.map((x) => x.desliza).join(' '));
await nav.close(); srv.parar();
