// (941) Lo que hacen los cinco en la plaza va en un archivo aparte. Con la app ya compilada, se pide solo el día y en el mapa en que salen, y corre sin fallos: dentro no lleva su propia copia de los juegos, que no conocería estas actividades.
// Libros de prueba, sin tarjeta gráfica y sin red.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

for (const f of ['valle-3d-en-la-plaza', 'valle-3d-en-la-plaza-tortuga', 'valle-3d-en-la-plaza-islas']) {
  const js = readFileSync(new URL(`../app/static/${f}.js`, import.meta.url), 'utf8');
  assert.ok(!js.includes('escondidas'), `${f} lleva una copia de juegos.js: lo que necesite de ahí se lo presta los-juegos.js (con-ellos.js)`);
  assert.ok(js.length < 48_000, `${f} pesa ${js.length} bytes`);
}

const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), s = await servidor('anio');
try {
  // La serenata y el arrullo, que siguen a los cinco segundo a segundo; el Viernes Santo no salen, y en el reino todavía no están.
  for (const [mundo, hoy, hora, sale] of /** @type {const} */ ([['valle', '2027-01-20', '11', true], ['tortuga', '2027-01-20', '16.3', true], ['islas', '2027-01-20', '9.7', true], ['valle', '2027-03-26', '11', false], ['reino', '2027-01-20', '11', false]])) {
    const { p, abrir, cerrar } = await pagina(b, s.url, { width: 640, height: 400, hora, hoy, dia: hoy, config: { tresd: '3d' } }), pedidos = /** @type {string[]} */ ([]);
    p.on('request', (r) => { if (r.url().includes('valle-3d-')) pedidos.push(r.url()); });
    await abrir(`/?valle=3d&mundo=${mundo}`);
    await p.waitForFunction(() => document.documentElement.hasAttribute('data-tresd'), null, { timeout: 120_000 });
    const llego = async (/** @type {string} */ que) => { for (const fin = Date.now() + 90_000; !pedidos.some((u) => u.includes(que)); await p.waitForTimeout(200)) assert.ok(Date.now() < fin, `${mundo}, ${hoy}: no pidió ${que}`); };
    await llego('los-juegos');
    if (sale) await llego('en-la-plaza');
    // Ocho cuadros con ellos ya puestos: aquí, sin tarjeta, son unos segundos.
    await p.evaluate(() => new Promise((ya) => { let n = 0; const pasa = () => (++n > 8 ? setTimeout(ya, 1500) : requestAnimationFrame(pasa)); setTimeout(pasa, 1500); }));
    assert.equal(pedidos.some((u) => u.includes('en-la-plaza')), sale, `${mundo}, ${hoy}: lo de la plaza ${sale ? 'no llegó' : 'se pidió de más'}`);
    await cerrar(); // aquí se comprueba que la página no tuvo ningún error
    console.log('ok  ', mundo, hoy, hora, sale ? 'salen y corre sin fallos' : 'no lo pide');
  }
} finally { await b.close(); s.parar(); }
