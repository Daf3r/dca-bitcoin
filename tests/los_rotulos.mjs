// (657) En el reino, ninguna cifra ni el letrero de «Tú» pisa la cara de nadie: ni la de los vecinos, ni la de los osos de la cumbre, ni las de piedra. En el mundo remendado (669), tampoco la de un
// guardián, vaya «Tú» por donde vaya. En once tamaños de pantalla y con dos saldos, con la app de verdad y una tarjeta gráfica de mentira. Necesita npm ci --prefix valle3d.
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

// Dónde está cada cara, sacado de los modelos: [quién, x, y, z, radio].
const MAPA = process.env.MAPA ?? 'reino', REINO = MAPA === 'reino';
process.env.MUNDO = MAPA;
const nada = new Proxy(() => nada, { get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada), set: () => true });
/** @type {any} */ (globalThis).document = { createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }), hidden: false, fonts: { status: 'loaded' } };
const { build } = await import('../valle3d/mundos.mjs'), { outputFiles } = await build({
  stdin: { contents: REINO ? "export { caras } from './reino/gente.js'; export { ANCLAS } from './reino/taller.js'; export { refugios } from './ladera.js';" : "export const caras = () => [], refugios = () => {};", resolveDir: fileURLToPath(new URL('../valle3d/fuente', import.meta.url)) },
  write: false, bundle: true, format: 'esm', platform: 'browser', logLevel: 'error',
});
const casa = await mkdtemp(join(tmpdir(), 'rotulos-')), archivo = join(casa, 'm.mjs');
await writeFile(archivo, outputFiles[0].text);
const v = await import(pathToFileURL(archivo).href);
await rm(casa, { recursive: true });
v.refugios();
const CARAS = /** @type {[string, number, number, number, number][]} */ (REINO ? [
  ...v.caras().map((/** @type {number[]} */ c, /** @type {number} */ i) => [`vecino ${i + 1}`, ...c, 1.1]), ...v.ANCLAS.gargolas.slice(-2).map(([c]) => [`la gárgola de ${c.map(Math.round)}`, c[0], c[1] + 0.4, c[2] - 1, 1.1]), // las dos con cabeza de oso; las demás son caños
] : MAPA === 'islas' ? [] : MAPA === 'tortuga' ? [['Marea', 8, 15.6, 46, 5.2]] : [['la máscara', 27, 46.4, 8.6, 4.4]]); // (663) en el mundo remendado, la del rey; (852) en la tortuga, la suya; (902) la tripulación de las islas va con los osos de la cumbre
assert.ok(!REINO || CARAS.length === v.caras().length + 2 && v.caras().length > 7, 'las caras de los vecinos y las de piedra');
delete process.env.MUNDO; // de aquí en adelante, el mapa se pide como lo pide una persona

const TALLAS = [[320, 640], [360, 640], [375, 667], [390, 844], [768, 1024], [844, 390], [1100, 700], [1366, 768], [1440, 900], [1920, 1080], [2560, 1440]], malos = [];
/** (669) En las pantallas más justas, además, «Tú» en las partes del camino donde menos sitio tiene su letrero. @type {Record<number, (number | null)[]>} */
const JUSTAS = [null, 0.52, 0.56, 0.84, 1], ALTURAS = { 320: JUSTAS, 360: JUSTAS, 390: JUSTAS, 844: JUSTAS };
const b = await chromium.launch();
try {
  for (const saldo of process.env.SALDO ? [process.env.SALDO] : ['anio', 'mil']) { // (692) con SALDO, uno solo: el remendado va en dos partes
    const s = await servidor(saldo);
    for (const [width, height] of TALLAS) {
      const { p, cerrar } = await pagina(b, s.url, { width, height, hora: 10, config: { tresd: '3d' } });
      await p.addInitScript(sinTarjeta);
      await p.addInitScript(appSinTarjeta);
      // El valle de la app, a la vista de la prueba.
      await p.route('**/paisaje-3d.js*', async (r) => { const q = await r.fetch(), t = await q.text(); assert.ok(t.includes('valle = v;'), 'dónde se guarda el valle'); await r.fulfill({ response: q, body: t.replace('valle = v;', 'valle = globalThis.EL_VALLE = v;') }); });
      await p.goto(`${s.url}/?mundo=${MAPA}`);
      await p.waitForFunction(() => /** @type {any} */ (globalThis).EL_VALLE && [...document.querySelectorAll('.v3-rotulos > [data-k]')].length > 3);
      const alturas = ALTURAS[saldo === 'anio' && !REINO ? width : 0] ?? [null];
      if (alturas.length > 1 && MAPA === 'remiendo') await p.waitForFunction(() => /** @type {any} */ (globalThis).EL_VALLE.guardia === 3); // los tres guardianes, ya en su puesto
      await p.waitForTimeout(700); // llegan a su sitio en los primeros cuadros
      const pisan = await p.evaluate(async ({ caras, alturas, roce }) => {
        const valle = /** @type {any} */ (globalThis).EL_VALLE, ojo = valle.ojo(), aqui = /** @type {HTMLElement} */ (document.querySelector('.v3-rotulos')).getBoundingClientRect(), W = ojo.v().constructor, malas = [];
        let letras = [];
        const mide = (/** @type {number | null} */ alto) => {
          const ven = [...caras.map(([n, x, y, z, m]) => { const [a, c, , r] = ojo.en(new W(x, y, z), m); return [n, a - r, c - r, a + r, c + r]; }), ...valle.cajasOsos().map((/** @type {number[]} */ q, /** @type {number} */ i) => [`oso de la cumbre ${i + 1}`, ...q])], hay = [];
          letras = [...document.querySelectorAll('.v3-rotulos > [data-k]')].map((n) => ({ n: `«${n.textContent}»`, r: n.getBoundingClientRect() })).filter((q) => q.r.width);
          for (const { n, r } of letras) for (const [quien, a, c, d, e] of ven) if (r.left - aqui.left < d - roce && r.right - aqui.left > a + roce && r.top - aqui.top < e - roce && r.bottom - aqui.top > c + roce) hay.push(`${n} encima de ${quien}${alto === null ? '' : `, con «Tú» a ${alto} del camino`}`);
          return hay;
        };
        for (const alto of alturas) {
          if (alto === null) { malas.push(...mide(null)); continue; }
          // Los letreros buscan sitio cada 45 cuadros, y un guardián se aparta mientras «Tú» pasa: cuenta lo que se queda así.
          valle.sube(alto, 0);
          let hay = [];
          for (let n = 0; n < 5; n++) { for (let i = 0; i < 60; i++) await new Promise((r) => requestAnimationFrame(r)); hay = mide(alto); if (n && !hay.length) break; }
          malas.push(...hay);
        }
        return { malas, letras: letras.length };
      }, { caras: CARAS, alturas, roce: MAPA === 'islas' ? 2 : 0 }); // (904) la caja de una cara es la de un guardián; la tripulación es más chica, y dos píxeles de su caja no son su cara
      assert.ok(pisan.letras > 3, `${width}×${height}: se leen las cifras`);
      malos.push(...pisan.malas.map((m) => `${saldo}, ${width}×${height}: ${m}`));
      await cerrar();
    }
    s.parar();
  }
} finally { await b.close(); }
assert.deepEqual(malos, [], 'ningún rótulo pisa una cara');
console.log(`Los rótulos: en ${TALLAS.length} tamaños y ${process.env.SALDO ? 'con un saldo' : 'con dos saldos'}, ninguno pisa una cara (${CARAS.length} en la montaña, y las de la cumbre).`);
