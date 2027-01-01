// (920) Una computadora dormida entre el 1 y el 6 de enero que despierta del 8 al 12: ya no hay portal y sí hay circo. El portal se decidía por una marca de la página que ese día aún no se
// había puesto al día, así que salían los dos y el camino de los hermanos daba error. Se mira en cada mapa, de verdad: la página abierta, el salto de días y el valle siguiendo.
//
//   node tests/del_portal_al_circo.mjs    · MUNDO=reino, remiendo, tortuga o islas: solo ese
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { relojDeCine } from '../valle3d/reloj-de-cine.mjs';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const MAPAS = process.env.MUNDO ? [process.env.MUNDO] : ['valle', 'reino', 'remiendo', 'tortuga', 'islas'], de = Date.parse('2027-01-06T10:00:00-06:00');
const s = await servidor('anio'), b = await chromium.launch();
try {
  for (const mundo of MAPAS) {
    const { p, abrir, cerrar } = await pagina(b, s.url, { width: 1280, height: 720, diaReal: true, config: { tresd: '3d', solas: '0' } }), fallos = /** @type {string[]} */ ([]);
    p.setDefaultTimeout(120_000);
    p.on('pageerror', (e) => fallos.push(e.message));
    p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fallos.push(m.text().slice(0, 300)); });
    await p.addInitScript(() => { for (const k of ['hora', 'dia', 'madrugada']) localStorage.removeItem(`libro.${k}`); });
    for (const f of [sinTarjeta, appSinTarjeta]) await p.addInitScript(f);
    await p.addInitScript({ content: `(${relojDeCine})(10, ${de});` });
    await p.route('**/paisaje-3d.js*', async (r) => { const q = await r.fetch(); await r.fulfill({ response: q, body: (await q.text()).replace('valle = v;', 'valle = window.valle = v;') }); });
    await abrir(`/?mundo=${mundo}`);
    await p.waitForFunction(() => /** @type {any} */ (window).valle);
    const r = await p.evaluate(async () => {
      const w = /** @type {any} */ (window), marca = () => document.documentElement.hasAttribute('data-navidad'), corre = async (/** @type {number} */ seg) => { for (let i = 0; i < seg * 12; i++) { await w.__pasa(80); if (i % 12 === 0) await w.__aguarda(8); } };
      const { diaDelValle } = await import(new URL('/dia-3d.js', location.href).href + [...document.querySelectorAll('link[rel=modulepreload], script[src]')].map((l) => new URL(l.href || l.src).search).find(Boolean));
      w.__congela();
      await corre(4);
      const antes = [w.libroCielo.dia(), Boolean(diaDelValle({}).navidad), marca()];
      w.__salta(Date.parse('2027-01-08T10:00:00-06:00') - Date.now());
      const d = diaDelValle({}), justo = [w.libroCielo.dia(), Boolean(d.navidad), Boolean(d.hermanos?.portal), Boolean(d.hermanos?.circo), marca()]; // la marca, todavía la de antes: es lo que pasaba
      document.dispatchEvent(new Event('visibilitychange'));
      await corre(10);
      return { antes, justo, quedan: [marca(), Boolean(w.valle)] };
    });
    assert.deepEqual(r.antes, ['2027-01-06', true, true], `${mundo}: el 6 de enero todavía hay portal (${r.antes})`);
    assert.deepEqual(r.justo.slice(0, 4), ['2027-01-08', false, false, true], `${mundo}: al despertar el 8, el circo sin el portal (${r.justo})`);
    assert.equal(r.justo[4], true, `${mundo}: la marca ya no llega tarde, así que esta prueba no mira nada`);
    assert.deepEqual(r.quedan, [false, true], `${mundo}: el valle sigue (${r.quedan})`);
    assert.deepEqual(fallos, [], `${mundo}: sin errores al despertar`);
    console.log(`del_portal_al_circo, ${mundo}: bien`);
    await cerrar();
  }
} finally { await b.close(); s.cierra?.(); s.parar?.(); }
process.exit(0);
