// (806) La Historia dentro del mapa, con el valle de verdad y sin pintar un píxel: se abre en la primera compra, cada fecha lleva el valle a su día, «Hoy» lo trae de vuelta y al cerrar no queda
// nada de aquel día. Y que quepa en el teléfono, acostado y en el monitor.
//   node tests/historia_en_mapa.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const b = await chromium.launch(), s = await servidor('anio');
async function entra(/** @type {number} */ width, /** @type {number} */ height, lector = false) {
  const { p, abrir, cerrar } = await pagina(b, s.url, { width, height, hora: 10, lector, config: { tresd: '3d' } });
  p.setDefaultTimeout(60_000);
  for (const f of [sinTarjeta, appSinTarjeta]) await p.addInitScript(f);
  await p.route('**/paisaje-3d.js*', async (r) => { const q = await r.fetch(); await r.fulfill({ response: q, body: (await q.text()).replace('valle = v;', 'valle = window.__valle = v;') }); });
  await abrir('/');
  await p.waitForFunction(() => /** @type {any} */ (window).__valle && document.documentElement.hasAttribute('data-tresd'));
  await p.evaluate(async () => {
    const w = /** @type {any} */ (window), n = /** @type {string} */ (performance.getEntriesByType('resource').map((r) => r.name).find((x) => x.includes('/tresd.js')));
    w.__tele = (await import(n)).tele;
    w.__abre = (await import(n.replace(/tresd\.js.*/, 'historia-mapa.js'))).abrirMapa;
  });
  return { p, cerrar };
}
/** Y se abre el mapa, en la primera compra. */
async function abierta(/** @type {number} */ width, /** @type {number} */ height, lector = false) {
  const q = await entra(width, height, lector);
  assert.equal(await q.p.evaluate(() => /** @type {any} */ (window).__abre()), true);
  await q.p.waitForSelector('#d-mapa[open]');
  return q;
}
/** Cerrado del todo: sin escena, en la portada y en hoy. */
const enCasa = (/** @type {import('playwright').Page} */ p) => p.waitForFunction(() => { const w = /** @type {any} */ (window); return !document.querySelector('#d-mapa[open]') && !w.__tele.pasado && !w.__valle.tele.escena && w.__valle.vista === 'portada' && document.querySelector('#montana .valle-3d, .escena .valle-3d'); });
/** El valle ya está en ese día (o en hoy, sin día) y la nube se abrió. */
const enDia = (/** @type {import('playwright').Page} */ p, /** @type {string | null} */ dia) => p.waitForFunction((d) => { const w = /** @type {any} */ (window); return (w.__tele.pasado?.dia().hoy ?? null) === d; }, dia);
const dice = (/** @type {import('playwright').Page} */ p) => p.evaluate(() => [...document.querySelectorAll('.hm-cuando, .hm-que')].map((x) => /** @type {HTMLElement} */ (x).innerText));
try {
  await Promise.all([
    (async () => {
      const { p, cerrar } = await abierta(1920, 1080);
      await enDia(p, '2025-12-17');
      assert.deepEqual(await dice(p), ['17 de diciembre de 2025', 'Tu primera compra']);
      const fechas = await p.locator('.hm-fechas button').allInnerTexts();
      assert.deepEqual([fechas[0], fechas[1], fechas.at(-1)], ['17 dic', '14 ene', 'Hoy']);
      assert.equal(await p.locator('.hm-paso').first().isDisabled(), true, 'antes de la primera no hay nada');
      // Con el teclado, y el foco va con la fecha.
      await p.keyboard.press('ArrowRight');
      assert.deepEqual(await dice(p), ['14 de enero de 2026', 'Tu primer campamento']);
      assert.equal(await p.evaluate(() => document.activeElement?.getAttribute('aria-current')), 'date');
      await enDia(p, '2026-01-14');
      // Se toca otra a mitad de camino: gana la última.
      await p.locator('.hm-fechas button').nth(3).click();
      await p.locator('.hm-fechas button').nth(4).click();
      await enDia(p, await p.evaluate(async () => { const e = /** @type {string} */ (performance.getEntriesByType('resource').map((r) => r.name).find((x) => x.includes('/tele-recuerdos.js'))), q = /** @type {string} */ (performance.getEntriesByType('resource').map((r) => r.name).find((x) => x.includes('/estado.js'))); return (await import(e)).recuerdosDelLibro((await import(q)).R.items, '2026-12-12')[4].fecha; }));
      await p.click('.hm-hoy');
      await enDia(p, null);
      assert.deepEqual(await dice(p), ['Hoy', 'Hasta aquí llegaste']);
      assert.equal(await p.locator('.hm-hoy').isDisabled(), true, 'ya es hoy');
      assert.equal(await p.evaluate(() => /** @type {HTMLElement} */ (document.activeElement).innerText), 'Hoy', 'el foco no se pierde con el botón apagado');
      // Y se sale estando en otro día: el valle vuelve a su portada, en hoy.
      await p.locator('.hm-fechas button').nth(1).click();
      await enDia(p, '2026-01-14');
      await p.keyboard.press('Escape');
      await enCasa(p);
      await cerrar();
    })(),
    (async () => {
      // Se cierra mientras la escena se está bajando, y se toca otra fecha antes de que llegue: ni se queda en aquel día, ni empiezan dos.
      const { p, cerrar } = await entra(1280, 720);
      let suelta = () => {};
      const espera = new Promise((r) => { suelta = () => r(null); });
      await p.route('**/valle-3d-tele-viva*', async (r) => { await espera; await r.continue(); });
      await p.evaluate(() => { const w = /** @type {any} */ (window), t = w.__valle.tele, f = t.enVivo; w.__llegan = 0; t.enVivo = async (/** @type {any[]} */ ...a) => { const e = await f(...a); w.__llegan++; return e; }; w.__abre(); });
      await p.keyboard.press('Escape');
      await p.waitForFunction(() => !document.querySelector('#d-mapa[open]'));
      suelta();
      await p.waitForFunction(() => /** @type {any} */ (window).__llegan === 1);
      await enCasa(p);
      await p.evaluate(() => /** @type {any} */ (window).__abre());
      await p.keyboard.press('ArrowRight');
      await enDia(p, '2026-01-14');
      assert.equal(await p.evaluate(() => /** @type {any} */ (window).__llegan), 2, 'una sola escena, aunque se tocaran dos fechas');
      await cerrar();
    })(),
    (async () => {
      const { p, cerrar } = await abierta(390, 844, true);
      assert.deepEqual((await dice(p))[1], 'La primera compra', 'a quien solo mira no se le tutea');
      for (const [width, height] of [[390, 844], [320, 640], [844, 390], [768, 1024], [2560, 1300]]) {
        await p.setViewportSize({ width, height });
        const mal = await p.evaluate(() => {
          const l = [], v = document.querySelector('.hm-valle')?.getBoundingClientRect(), d = document.querySelector('#d-mapa');
          if (!v || v.height < innerHeight * 0.44) l.push(`el valle se queda con ${v?.height} de ${innerHeight}`);
          if (d && (d.scrollWidth > innerWidth + 1 || d.scrollHeight > innerHeight + 1)) l.push('la ventana se desplaza');
          for (const x of document.querySelectorAll('#d-mapa button')) { const r = x.getBoundingClientRect(); if (r.height < 47.5 || r.width < 47.5) l.push(`${x.textContent}: ${r.width}×${r.height}`); }
          for (const x of document.querySelectorAll('.hm-que, .hm-cuando, .hm-manos button, .hm-paso')) { const r = x.getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) l.push(`${x.className} se sale`); }
          return l;
        });
        assert.deepEqual(mal, [], `${width}×${height}`);
      }
      await cerrar();
    })(),
  ]);
  console.log('historia_en_mapa: bien');
} finally { await b.close(); s.parar(); }
