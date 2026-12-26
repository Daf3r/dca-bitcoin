// El estudio de los bocetos del modo TV: abre la app de verdad (libro ficticio de tests/servidor_prueba.py) en `#tv`, con el valle en 3D y a la
// hora y en el mapa que se pida. Lo usan antes.mjs y bocetos.mjs. PYTHON=… si las librerías del servidor están en un entorno aparte.
import { readFile } from 'node:fs/promises';
import { chromium } from '../../../tests/node_modules/playwright/index.mjs';
import { pagina, servidor } from '../../../tests/segunda_base.mjs';

export const navegador = () => chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
/** Una tele abierta y quieta en la portada. */
export async function tele(b, { libro = 'medio', width = 1920, height = 1080, hora = 10, mundo = '', dia = '2026-12-12', efectos = 'todos', lector = true, tema = 'oscuro', js } = {}) {
  const s = await servidor(libro), a = await pagina(b, s.url, { width, height, hora: String(hora), dia, efectos, lector, tema, movil: false, config: { tresd: '3d', madrugada: '0' } });
  a.p.setDefaultTimeout(180000);
  await a.p.addInitScript(() => { try { localStorage.setItem('libro.tv.duerme', '0'); } catch { /* da igual */ } });
  // `js`: la carpeta de valle-tv.mjs. La app pide su valle y recibe el de los bocetos.
  if (js) await a.p.route(/\/valle-3d(-reino)?\.js/, async (r) => r.fulfill({ contentType: 'text/javascript', body: await readFile(`${js}/${new URL(r.request().url()).pathname.split('/').pop()}`) }));
  await a.abrir(`/?mundo=${mundo || 'valle'}#tv`);
  const con3d = efectos === 'todos';
  if (con3d) {
    await a.p.waitForSelector('html[data-tv][data-tresd]', { state: 'attached' });
    await a.p.evaluate(async () => {
      const url = performance.getEntriesByType('resource').map((r) => r.name).find((n) => n.includes('/tresd.js'));
      window.__tele = (await import(url)).tele;
    });
    await a.p.waitForFunction(() => window.__tele.ir);
    await a.p.evaluate(() => window.__tele.ir('portada', 0.01));
    await a.p.waitForFunction(() => !document.documentElement.hasAttribute('data-tv-pasea'));
  }
  return { ...a, cierra: async () => { await a.p.context().close(); s.parar(); } };
}
