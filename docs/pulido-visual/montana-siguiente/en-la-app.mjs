// La app de verdad con otra montaña, sin tocarla: compila la escena con un vestido, la pone en lugar de valle-3d.js en un navegador y toma fotos.
// `node en-la-app.mjs <vestido> <carpeta> [escenario]`; `HORAS=12,20` y `TAMANOS=1920x1080,390x844`, si no se quieren todas; `DIA=2026-12-24`, para una fiesta; `EFECTOS=esenciales`, para otro nivel. Dice cuánto pesa el código, cuánto tarda en salir y si el saldo toca la montaña.
import { spawn } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { VESTIDOS } from './vestidos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), raiz = join(aqui, '../../..'), valle = join(raiz, 'valle3d');
const [, , vestido, carpeta, escenario = 'milbtc'] = process.argv, sale = resolve(carpeta);
const { build } = createRequire(join(valle, 'package.json'))('esbuild');
const plugin = (cambios) => ({ name: 'vestido', setup(b) { b.onLoad({ filter: /valle3d\/fuente\/[^/]+\.js$/ }, async ({ path }) => {
  const l = cambios[path.split('/').at(-1)]; if (!l) return; let t = await readFile(path, 'utf8');
  for (const c of l) { if (typeof c === 'function') { t = c(t); continue; } const [de, a, todos] = c; t = todos ? t.replaceAll(de, a) : t.replace(de, typeof a === 'string' && typeof de === 'string' ? () => a : a); }
  return { contents: t, loader: 'js' };
}); } });
const compila = async (cambios) => (await build({ entryPoints: [join(valle, 'fuente/montar.js')], write: false, bundle: true, format: 'esm', target: 'es2022', minify: !process.env.CLARO, legalComments: 'none', supported: { 'template-literal': false }, plugins: [plugin(cambios)] })).outputFiles[0].text;
// Sin tarjeta gráfica la cámara tarda minutos en cruzar el lago: para la foto de la orilla llega de una vez.
const cambios = VESTIDOS[vestido], DEUNA = { ...cambios, 'montar.js': [...(cambios['montar.js'] ?? []), ['tP = Math.min(1, tP + dt / dura);', 'tP = 1;']], ...(process.env.LUGAR ? { 'lago.js': [...(cambios['lago.js'] ?? []), (t) => `${t}\nfor (const k of Object.keys(LUGARES)) LUGARES[k] = LUGARES['${process.env.LUGAR}'];`] } : {}) };
const js = await compila(process.env.ORILLA ? DEUNA : cambios), base = await compila({}), kb = (t) => gzipSync(t, { level: 6 }).length / 1024;
console.log(`${vestido}: la escena baja ${kb(js).toFixed(0)} KB; ${(kb(js) - kb(base)).toFixed(1)} KB más que la de hoy sola`);
if (process.env.SOLO_PESO) process.exit();
await mkdir(sale, { recursive: true });
const { servidor, pagina } = await import(pathToFileURL(join(raiz, 'tests/segunda_base.mjs'))), { chromium } = createRequire('/')('playwright');
const s = await servidor(escenario, raiz), b = await chromium.launch({ executablePath: process.env.CHROME ?? '/opt/pw-browsers/chromium' });
try {
  for (const hora of (process.env.HORAS ?? '12').split(',')) for (const [an, al] of (process.env.TAMANOS ?? '1920x1080,390x844,320x640').split(',').map((q) => q.split('x').map(Number))) {
    const v = await pagina(b, s.url, { width: an, height: al, escala: an < 500 ? 2 : 1, hora, dia: process.env.DIA ?? '2026-11-10', config: { tresd: '3d', ...(process.env.EFECTOS ? { efectos: process.env.EFECTOS } : {}) } });
    await v.p.route('**/valle-3d.js*', (r) => r.fulfill({ contentType: 'text/javascript', body: js }));
    // Si el valle no abre, la app se queda con el dibujo y lo dice en la consola: aquí se repite, para no tomarlo por bueno.
    v.p.on('console', (m) => /Se conserva el valle dibujado/.test(m.text()) && console.log(`${vestido}: NO ABRE EN 3D. ${m.text().slice(0, 300)}`)); v.p.on('pageerror', (e) => console.log('  ', e.message.slice(0, 300)));
    await v.abrir('/?valle=3d');
    await v.p.waitForFunction(() => document.querySelector('canvas')?.isConnected && document.documentElement.innerHTML.includes('canvas'), null, { timeout: 60000 }).catch(() => console.log('sin lienzo'));
    await v.p.waitForTimeout(6000);
    // `ORILLA=1` va a la orilla, como quien toca el letrero del prado; `ORILLA=3`, además, pasa dos lugares con la flecha. Con `LUGAR=semilla`, el lugar que toca es ese, aunque la app no lo conozca.
    if (process.env.ORILLA) {
      await v.p.evaluate(async () => { const u = performance.getEntriesByType('resource').map((r) => r.name).find((n) => /\/tresd\.js/.test(n)); await (await import(u)).irALaOrilla(); });
      await v.p.waitForTimeout(an > 1000 ? 45000 : 15000);
      for (let i = 1; i < Number(process.env.ORILLA); i++) { await v.p.keyboard.press('ArrowRight'); await v.p.waitForTimeout(an > 1000 ? 30000 : 12000); }
    }
    // El nombre de la cuenta de prueba no hace falta en una foto.
    await v.p.evaluate(() => { const w = document.createTreeWalker(document.body, 4); for (let n = w.nextNode(); n; n = w.nextNode()) if (/Daf3r/.test(n.data)) n.data = n.data.replace(/Daf3r/g, 'Ejemplo'); });
    await v.p.screenshot({ path: join(sale, `app-${an}${hora === '12' ? '' : `-${hora}`}${process.env.EFECTOS ? `-${process.env.EFECTOS}` : ''}.png`) });
    console.log(an, await v.p.evaluate(() => [...document.querySelectorAll('canvas')].map((c) => [c.id || c.className, c.width, c.height, getComputedStyle(c).opacity])));
    await v.cerrar().catch((e) => console.log('avisos', e.message.slice(0, 200)));
  }
} finally { await b.close(); s.parar(); }
