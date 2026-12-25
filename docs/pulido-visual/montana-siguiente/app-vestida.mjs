// La app de verdad, con el libro de prueba, vestida de otro valle: `node app-vestida.mjs <vestido> <carpeta> [ancho alto ruta…]`.
// No toca app/static: compila el valle con su vestido aparte y se lo entrega al navegador en lugar del de siempre, junto con unos colores.
import { readFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { VESTIDOS } from './vestidos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), raiz = join(aqui, '../../..'), pide = createRequire(join(raiz, 'valle3d/'));
const [, , vestido, carpeta, ancho = 1920, alto = 1080] = process.argv, cambios = VESTIDOS[vestido];
const { build } = pide('esbuild'), { chromium } = createRequire(join(raiz, 'tests/'))('playwright');
const { servidor, pagina } = await import(join(raiz, 'tests/segunda_base.mjs'));
const papel = JSON.parse(await readFile(join(aqui, 'tomas/app-vestida.json'), 'utf8'));
/** En el valle nuevo cada vecino toma el sitio y los gestos de uno de los de antes. */
const TOMA_EL_SITIO = `const deAntes = cual.split('~')[0], RELEVO = ${JSON.stringify(papel.relevo)}; cual = RELEVO[deAntes] ?? cual;`;
const vestir = { name: 'vestido', setup(b) { b.onLoad({ filter: /valle3d\/fuente\/[^/]+\.js$/ }, async ({ path }) => {
  const n = path.split('/').at(-1); let t = await readFile(path, 'utf8');
  for (const c of cambios[n] ?? []) t = typeof c === 'function' ? c(t) : t.replace(c[0], typeof c[1] === 'string' && typeof c[0] === 'string' ? () => c[1] : c[1]);
  if (n === 'osos.js' && vestido !== 'hoy') t = t.replace('  PIEL ??= materialOso();', `  ${TOMA_EL_SITIO}\n  PIEL ??= materialOso();`).replace('cambia, quien, alto,', 'cambia, quien: deAntes, alto,');
  return { contents: t, loader: 'js' };
}); } };
const { outputFiles } = await build({ entryPoints: [join(raiz, 'valle3d/fuente/montar.js')], plugins: [vestir], write: false, bundle: true, format: 'esm', target: 'es2022', minify: true, legalComments: 'none', logLevel: 'warning' });
await mkdir(carpeta, { recursive: true });
const srv = await servidor('anio', raiz);
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const x = await pagina(b, srv.url, { width: +ancho, height: +alto, escala: +(process.env.ESCALA ?? 1), tema: process.env.TEMA ?? 'claro', hora: process.env.HORA ?? '10', dia: papel.dia, config: { tresd: '3d', ...(process.env.PESTANA && { pestana: process.env.PESTANA }) } });
  if (vestido !== 'hoy') {
    await x.p.route(/\/valle-3d\.js/, (r) => r.fulfill({ contentType: 'text/javascript', body: outputFiles[0].text }));
    for (const [de, a] of Object.entries(papel.fotos)) await x.p.route(new RegExp(de), async (r) => r.fulfill({ contentType: 'image/webp', body: await readFile(resolve(process.env.FOTOS ?? carpeta, a)) }));
  }
  if (vestido !== 'hoy') {
    // El libro de prueba, en la segunda montaña: una compra grande de ejemplo, y la escala que se propone (de 10 a 20 millones, parejo).
    const q = await x.p.context().request.post(`${srv.url}/api/compras`, { headers: { Origin: srv.url, 'X-Libro': '1' }, data: papel.compra });
    if (!q.ok()) throw new Error(await q.text());
    await x.p.route(/\/lib\.js/, async (r) => { const o = await r.fetch(), t = await o.text(); r.fulfill({ response: o, body: t
      .replace(/export function escalaMontana\([^)]*\) \{/, "export function escalaMontana(sats, maxCampos = 4) { if (sats >= 1e7) return { cima: 2e7, campos: [1.25e7, 1.5e7, 2e7].slice(-maxCampos), base: 1e7 };")
      .replace(/export const altitud = \([^)]*\) => \{/, 'export const altitud = (s, esc) => { if (esc.base === 1e7) return Math.min(1, Math.max(0, (s - 1e7) / 1e7));')
      .replace(/export function satsEnAltitud\([^)]*\) \{/, 'export function satsEnAltitud(alt, esc) { if (esc.base === 1e7) return 1e7 + Math.min(1, Math.max(0, alt)) * 1e7;') }); });
  }
  const fotos = new Set(); x.p.on('request', (r) => { const f = r.url().split('/').pop().split('?')[0]; if (/\.webp$/.test(f)) fotos.add(f); });
  if (process.env.DICE) { x.p.on('console', (m) => console.log('·', m.type(), m.text().slice(0, 300))); x.p.on('pageerror', (e) => console.log('!', e.stack.slice(0, 500))); }
  await x.abrir('/?valle=3d');
  if (vestido !== 'hoy') await x.p.evaluate((css) => { const s = new CSSStyleSheet(); s.replaceSync(css); document.adoptedStyleSheets = [...document.adoptedStyleSheets, s]; }, papel.css);
  await x.p.waitForFunction(() => document.documentElement.hasAttribute('data-tresd'), null, { timeout: +(process.env.ESPERA ?? 45000) });
  await x.p.evaluate(() => { for (const n of document.querySelectorAll('body *')) for (const h of n.childNodes) if (h.nodeType === 3 && /Daf3r/.test(h.data)) h.data = h.data.replace(/,? ?Daf3r/, n.closest('header, button, a') && !/Buen/.test(h.data) ? 'Ejemplo' : ''); });
  await x.p.waitForTimeout(2500);
  // «TIRA=8»: la portada cada cinco segundos, para escoger un momento en que nadie le tape la cara a otro.
  for (let i = 0; i < +(process.env.TIRA ?? 0); i++) { await x.p.waitForTimeout(5000); await x.p.screenshot({ path: join(carpeta, `tira-${i}.png`), timeout: 45000 }); }
  await x.p.screenshot({ path: join(carpeta, `app-${vestido}-${ancho}.png`), timeout: +(process.env.ESPERA ?? 45000) });
  for (const [i, y] of (process.env.BAJA ?? '').split(',').filter(Boolean).entries()) { await x.p.evaluate((n) => scrollTo(0, n), +y); await x.p.waitForTimeout(1200); await x.p.screenshot({ path: join(carpeta, `app-${vestido}-${ancho}-${i + 1}.png`), timeout: +(process.env.ESPERA ?? 45000) }); }
  console.log([...fotos].join(' '));
} finally { await b.close(); srv.parar(); }
