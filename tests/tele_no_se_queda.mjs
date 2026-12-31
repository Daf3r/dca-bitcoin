// (815) La tele está prendida todo el día y nadie la toca: un fallo no puede dejarla quieta. Aquí se le rompe algo a propósito en cada paso (al buscar a quién mirar, en un cuadro del paseo,
// en el vuelo de una compra) y tiene que volver sola a la portada, con su saldo, y seguir con otra cosa. El fallo se avisa siempre.
//   node tests/tele_no_se_queda.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, SIN_FUNCION, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const s = await servidor('anio'), b = await chromium.launch();
try {
  const { p, abrir } = await pagina(b, s.url, { width: 1920, height: 1080, dia: '2026-12-14', hora: 10.05, config: { tresd: '3d' } });
  p.setDefaultTimeout(60_000);
  await p.addInitScript(SIN_FUNCION);
  /** @type {string[]} */
  const fallos = [];
  p.on('pageerror', (e) => fallos.push(e.message));
  for (const f of [sinTarjeta, appSinTarjeta]) await p.addInitScript(f);
  await p.route('**/tele-3d.js*', async (r) => { const q = await r.fetch(); await r.fulfill({ response: q, body: (await q.text()).replace('valle = suyo;', 'valle = window.__valle = suyo;') }); });
  await abrir('/#tv');
  await p.evaluate(async () => { const w = /** @type {any} */ (window), de = (/** @type {string} */ x) => /** @type {string} */ (performance.getEntriesByType('resource').map((r) => r.name).find((y) => y.includes(x))); w.__tele = (await import(de('/tresd.js'))).tele; w.__R = (await import(de('/estado.js'))).R; });
  await p.waitForFunction(() => { const w = /** @type {any} */ (window); return w.__tele.toma && w.__R.items?.length && w.__valle.tele.va === 1 && w.__valle.tele.actos().length && w.__valle.tele.mirones; });
  /** En la portada, con el saldo puesto, y pintando. */
  const vuelve = async (/** @type {string} */ que) => {
    await p.waitForFunction(() => { const v = /** @type {any} */ (window).__valle, r = document.documentElement; return v.enPortada && v.tele.va === 1 && !r.hasAttribute('data-tv-pasea') && !r.dataset.tvVuela; }).catch(() => { throw new Error(`${que}: la tele no volvió a la portada`); });
    const n = await p.evaluate(() => /** @type {any} */ (window).__valle.tele.presta.reloj);
    await p.waitForFunction((n1) => /** @type {any} */ (window).__valle.tele.presta.reloj > n1 + 0.5, n).catch(() => { throw new Error(`${que}: el valle se quedó congelado`); });
    assert.deepEqual(fallos.splice(0), [que], 'el fallo se avisa, y una sola vez');
  };
  /** Y sigue con otra cosa: un rato con alguien, hasta que la cámara llega. */
  const sigue = async (/** @type {string} */ que) => {
    assert.ok(await p.evaluate(() => /** @type {any} */ (window).__tele.rato('vecino')), `${que}: después no sale otra cosa`);
    await p.waitForFunction(() => { const v = /** @type {any} */ (window).__valle; return v.vista === 'acto' && v.tele.va === 1; }).catch(() => { throw new Error(`${que}: después no fue con nadie`); });
  };
  // Al buscar a quién mirar.
  await p.evaluate(() => { const w = /** @type {any} */ (window), m = w.__valle.tele.mirones, bien = m.rato; m.rato = async () => { m.rato = bien; throw new Error('al buscar'); }; w.__tele.rato('vecino'); });
  await p.waitForFunction(() => !document.documentElement.dataset.tvVuela);
  await vuelve('al buscar');
  await sigue('al buscar');
  // En un cuadro, con la cámara al lado de alguien.
  await p.evaluate(() => { const m = /** @type {any} */ (window).__valle.tele.mirones, bien = /** @type {any} */ (Object.getOwnPropertyDescriptor(m, 'suPose')); Object.defineProperty(m, 'suPose', { configurable: true, get() { Object.defineProperty(m, 'suPose', bien); throw new Error('en un cuadro'); } }); });
  await vuelve('en un cuadro');
  await sigue('en un cuadro');
  // En el vuelo de una compra: el letrero también se entera de que se acabó.
  await p.evaluate(() => { const w = /** @type {any} */ (window), v = w.__valle.tele, bien = v.aTu; w.__fin = 0; v.aTu = () => { v.aTu = bien; throw new Error('en la compra'); }; w.__tele.compra({ antes: w.__R.sats - 25_000, alSalir() {}, alLlegar() {}, alVolver() { w.__fin++; }, alTerminar() { w.__fin++; } }); });
  await p.waitForFunction(() => /** @type {any} */ (window).__fin === 2);
  await vuelve('en la compra');
  console.log('tele_no_se_queda: bien');
} finally { await b.close(); s.parar(); }
