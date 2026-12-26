// 495 · El modo TV con el valle en 3D: las tarjetas no tapan nada de la montaña, la cámara sale de paseo y vuelve, y sin el 3D la tele sigue como estaba.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const b = await chromium.launch();
/** Lo que presta el valle a la tele (el mismo objeto que usa tv.js), a mano en `window.__tele`. Espera a que el valle lo llene. */
const prestado = async (p) => {
  await p.evaluate(async () => {
    const url = performance.getEntriesByType('resource').map((r) => r.name).find((n) => n.includes('/tresd.js'));
    window.__tele = (await import(url)).tele;
  });
  await p.waitForFunction(() => window.__tele.ir);
};
/** Las tarjetas que se ven y pisan algo, o se salen; y si el saldo queda a menos de 8 px de la montaña. */
const TAPAN = () => {
  const E = document.querySelector('#montana').parentElement, base = E.getBoundingClientRect();
  const { duros, sobre } = window.__tele.estorbos(base), malas = []; let vistas = 0;
  const caja = (e) => { const r = e.getBoundingClientRect(); return { x: r.x - base.x, y: r.y - base.y, w: r.width, h: r.height }; };
  for (const id of ['tv-ultimo', 'tv-reloj', 'tv-sismo', 'tv-red']) {
    const e = document.getElementById(id), c = caja(e);
    // Sin sitio (`0`) no se ve: en el reino, la traza y el último bloque se turnan uno (652), y la que espera no tapa nada.
    if (e.hidden || !c.w || e.dataset.sitio !== '1') continue;
    vistas++;
    if (c.x < 0 || c.y < 0 || c.x + c.w > base.width || c.y + c.h > base.height) malas.push(id + ' se sale');
    if (duros.some((d) => d.x < c.x + c.w && d.x + d.w > c.x && d.y < c.y + c.h && d.y + d.h > c.y)) malas.push(id + ' tapa');
  }
  for (const e of document.querySelectorAll('#s-sats, #s-unidad, #s-valor > *')) { const c = caja(e); if (c.w && sobre({ x: c.x - 8, y: c.y - 8, w: c.w + 16, h: c.h + 16 })) malas.push('el saldo toca la montaña'); }
  if (vistas < 3) malas.push(`solo ${vistas} tarjetas`);
  return malas;
};
/** (649) Cuántas veces pinta el valle en cada cuadro de la pantalla: `window.__veces`, una cuenta por cuadro. */
const CUENTA = () => {
  const pide = window.requestAnimationFrame.bind(window); let cuadro = -1;
  /** @type {any} */ (window).__veces = [];
  window.requestAnimationFrame = (f) => {
    const suyo = /valle-3d(-\w+)?\.js/.test(new Error().stack ?? '');
    return pide((t) => { if (suyo) { const l = /** @type {any} */ (window).__veces; if (t !== cuadro) { cuadro = t; l.push(0); } l[l.length - 1]++; } f(t); });
  };
};
try {
  for (const [libro, width, height, hora] of [['anio', 1920, 1080, 10], ['milbtc', 1920, 1080, 20], ['anio', 1366, 768, 17]]) {
    const s = await servidor(libro), { p, abrir, foto, cerrar } = await pagina(b, s.url, { width, height, hora, config: { tresd: '3d' } });
    p.setDefaultTimeout(120000);
    await p.addInitScript(CUENTA);
    await abrir('/#tv');
    await p.waitForSelector('html[data-tv][data-tresd]', { state: 'attached' });
    await prestado(p);
    await p.waitForSelector('#tv-reloj[data-sitio]', { state: 'attached' });
    // La tele cuenta segundos de verdad: en una máquina lenta la cámara ya salió sola de paseo, y volver cuadro a cuadro toma minutos. Se le pide que vuelva.
    await p.evaluate(() => window.__tele.ir('portada', 0.01));
    await p.waitForFunction(() => !document.documentElement.hasAttribute('data-tv-pasea'));
    assert.deepEqual(await p.evaluate(TAPAN), [], `${libro} a ${width}`);
    assert.equal(await p.locator('svg.tv-camino').count(), 0, 'el tren ya cruza el valle: no se dibuja otro encima');
    await foto(`tele-3d-${libro}-${width}`);
    if (libro === 'anio' && width === 1920) {
      // Sale a la plaza: se van los datos que acompañan, se queda el saldo, y el cartel cuenta qué pasa sin tapar el saldo.
      await p.evaluate(() => window.__tele.ir('plaza', 0.01));
      await p.waitForSelector('#tv-cartel h2');
      await p.waitForFunction(() => +getComputedStyle(document.querySelector('#tv-red')).opacity === 0 && +getComputedStyle(document.querySelector('.saldo'), '::before').opacity === 1);
      const [saldo, cartel] = await p.evaluate(() => ['#s-valor', '#tv-cartel'].map((x) => { const r = document.querySelector(x).getBoundingClientRect(); return [r.top, r.bottom]; }));
      assert.ok(cartel[0] >= saldo[1], 'el cartel va debajo del saldo');
      await foto('tele-3d-plaza');
      await p.evaluate(() => window.__tele.ir('portada', 0.01));
      await p.waitForFunction(() => !document.documentElement.hasAttribute('data-tv-pasea') && !document.querySelector('#tv-cartel').childElementCount);
      assert.deepEqual(await p.evaluate(TAPAN), [], 'al volver, cada tarjeta está en su sitio');
      // Fuera de la tele, el valle recupera su cámara.
      await p.evaluate(() => { location.hash = ''; });
      await p.waitForFunction(() => !document.querySelector('#tv-cartel'));
      assert.equal(await p.evaluate(() => window.__tele.estorbos), null);
    }
    // (649) Una sola vez por cuadro: quedaban dos bucles y la tele, que pasa horas encendida, trabajaba el doble.
    const veces = await p.evaluate(() => /** @type {any} */ (window).__veces.slice(-6));
    assert.ok(veces.length === 6 && veces.every((n) => n === 1), `cada cuadro se pinta una vez, y no ${veces}`);
    await cerrar();
    s.parar();
  }
  // Sin el valle en 3D, la tele de siempre: con su vía y sin cartel.
  const s = await servidor('anio'), { p, abrir, cerrar } = await pagina(b, s.url, { width: 1920, height: 1080, hora: 10 });
  await abrir('/#tv');
  await p.waitForSelector('#tv-red[data-sitio]', { state: 'attached' });
  assert.equal(await p.locator('#tv-cartel').count(), 0);
  // La última hora sigue dibujada: junto a la montaña o en la propia tarjeta, cuando llega la lectura del nodo.
  // Con la foto del mapa (656) va como con el valle en 3D: en palabras, en su turno de la tarjeta.
  if (await p.evaluate(() => document.documentElement.hasAttribute('data-fija'))) await p.waitForFunction(() => /en la última hora/.test(document.getElementById('tvred-f')?.innerText ?? ''), null, { timeout: 150000 });
  else await p.waitForSelector('.tv-camino, #tvred-via:not([hidden])', { state: 'attached' });
  await cerrar();
  s.parar();
  console.log('tele_3d: bien');
} finally { await b.close(); }
