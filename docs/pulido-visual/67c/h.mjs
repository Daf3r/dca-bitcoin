import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const RAIZ = process.env.RAIZ || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const require = createRequire(path.join(RAIZ, 'tests/x.js'));
export const { chromium, devices } = require('playwright');
const puertoLibre = () => new Promise((res) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => res(port)); }); });
export async function servidor(escenario = 'mil', raiz = RAIZ) {
  const port = await puertoLibre();
  const hijo = spawn('python3', [path.join(raiz, 'tests/servidor_prueba.py'), String(port), escenario], { stdio: 'ignore', env: { ...process.env, FECHA_PRUEBA: '2026-11-20' } });
  const url = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 100; i++) { try { if ((await fetch(`${url}/healthz`)).ok) return { url, parar: () => hijo.kill() }; } catch {} await new Promise((r) => setTimeout(r, 200)); }
  hijo.kill(); throw new Error('no arrancó');
}
export async function abrir(nav, srv, { dia = '2026-11-25', hora = 12, efectos = 'todos', w = 390, h = 664, tema = 'claro', dpr, ls = {}, antes } = {}) {
  const ctx = w === 390 ? await nav.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: h }, ...(dpr ? { deviceScaleFactor: dpr } : {}) }) : await nav.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr || 1 });
  const p = await ctx.newPage();
  await p.addInitScript(([d, hh, e, t, x]) => { try { localStorage.setItem('libro.dia', d); localStorage.setItem('libro.hora', String(hh)); localStorage.setItem('libro.efectos', e); localStorage.setItem('libro.tema', t); localStorage.setItem('libro.avisos.preguntado', '1'); localStorage.setItem('libro.madrugada', '0'); for (const [k, v] of Object.entries(x)) localStorage.setItem(k, v); } catch {} }, [dia, hora, efectos, tema, ls]);
  if (antes) await antes(p, ctx);
  await p.goto(`${srv.url}/login`, { waitUntil: 'networkidle' });
  await p.fill('input[autocomplete="username"]', 'Daf3r');
  await p.fill('input[autocomplete="current-password"]', 'clave-de-prueba-12');
  await Promise.all([p.waitForURL('**/'), p.click('button[type=submit], .guardar')]);
  await p.waitForTimeout(4000);
  for (let k = 0; k < 4 && await p.locator('dialog[open]').count(); k++) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
  await p.evaluate(() => window.scrollTo(0, 0));
  return { ctx, p };
}
