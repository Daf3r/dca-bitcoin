// (711) De Navidad al 6 de enero los Reyes vienen por el frente de la plaza. En el paseo de la tele, cada uno sale entero o no sale, todos los días y con cualquier forma de
// pantalla, y ni la placa del saldo ni el nombre de la fiesta (807) los tapan. Se veía media corona entre un maguey y el cartel. En los tres mapas y sin pintar un píxel.
//   node tests/reyes_en_la_tele.mjs            · MUNDO=reino, para uno solo
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const UNO = process.env.MUNDO;
delete process.env.MUNDO; // el mapa se pide como lo pide una persona
const s = await servidor('hoy'), b = await chromium.launch();

async function mira(/** @type {string} */ mundo) {
  const { p, cerrar } = await pagina(b, s.url, { width: 1920, height: 1080, dia: '2026-12-28', hora: 18.5, config: { tresd: '3d' } });
  p.setDefaultTimeout(100_000);
  for (const f of [sinTarjeta, appSinTarjeta]) await p.addInitScript(f);
  await p.route('**/tele-3d.js*', async (r) => { const q = await r.fetch(); await r.fulfill({ response: q, body: (await q.text()).replace('valle = suyo;', 'valle = window.__valle = suyo;') }); });
  await p.goto(`${s.url}/?mundo=${mundo}#tv`);
  await p.waitForFunction(() => /** @type {any} */ (window).__valle);
  // Todos los días, en un valle aparte: aquí solo cuenta la cámara.
  const dias = await p.evaluate(async () => {
    const W = /** @type {any} */ (window), pide = (/** @type {string} */ q) => performance.getEntriesByType('resource').map((e) => e.name).find((x) => x.includes(`/${q}`)) ?? '';
    const { otroDia } = await import(pide('dia-3d.js')), V = await import(W.libroEfectos.moduloDelValle(pide('paisaje-3d.js'))), l = document.createElement('canvas');
    let caja = [1920, 1080], t = 0;
    const v = await V.montar(l, { gl: W.sinTarjeta(l), caja: () => caja, hora: 'dia', vista: 'portada', t: 0, foto: true, fijo: true, dia: {} }), r = [];
    const pinta = () => { t += 0.1; v.cuadro({ t, dt: 0.1 }); };
    v.tele.pon(true);
    for (let d = 0; d < 14; d++) for (const forma of [[1920, 1080], [1909, 937], [1920, 1200], [844, 390], [1024, 768]]) {
      const f = new Date(Date.UTC(2026, 11, 25 + d)).toISOString().slice(0, 10);
      caja = forma;
      v.mide();
      v.ponDia({ ...otroDia(f, 15), deUna: true });
      v.ve('portada', 0);
      pinta();
      v.ve('plaza', 0);
      pinta();
      pinta();
      const q = v.tele.reyes;
      r.push({ f, forma, reyes: q.length, dentro: q.filter((/** @type {number[]} */ c) => c[2] > 0 && c[0] < caja[0]).length, cortados: q.filter((/** @type {number[]} */ c) => (c[0] < 0 && c[2] > 0) || (c[0] < caja[0] && c[2] > caja[0]) || c[3] > caja[1]).length });
    }
    v.destruye();
    return r;
  });
  const que = mundo || 'el valle', deReyes = dias.filter((x) => x.reyes);
  assert.equal(deReyes.length, 65, `${que}: los trece días, con cinco pantallas (${deReyes.length})`);
  assert.deepEqual(deReyes.filter((x) => x.cortados).map((x) => `${x.f} a ${x.forma.join('×')}: ${x.cortados}`), [], `${que}: nadie sale cortado`);
  assert.ok(deReyes.filter((x) => x.f >= '2026-12-28').every((x) => x.dentro === 3), `${que}: desde el 28 se ven los tres`);
  // Y en la app, a la hora de las posadas, con la placa y el nombre puestos.
  await p.evaluate(() => /** @type {any} */ (window).__valle.tele.letrero?.ve('a', true));
  const versiones = await p.evaluate(() => performance.getEntriesByType('resource').map((e) => e.name).find((x) => x.includes('/tresd.js')) ?? '');
  await p.evaluate(async (/** @type {string} */ q) => (await import(q)).tele.ir('plaza', 0.01), versiones);
  await p.waitForSelector('#tv-cartel[data-reyes] h2');
  const { reyes, tapan } = await p.evaluate(() => {
    const caja = (/** @type {string} */ q) => { const r = /** @type {Element} */ (document.querySelector(q)).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
    return { reyes: /** @type {any} */ (window).__valle.tele.reyes, tapan: [caja('.escena > .saldo'), caja('#tv-cartel > div')] };
  });
  assert.equal(reyes.length, 3);
  for (const [i, c] of tapan.entries()) for (const r of [...reyes, tapan[1 - i]]) assert.ok(r[2] <= c[0] || r[0] >= c[2] || r[3] <= c[1] || r[1] >= c[3], `${que}: ${i ? 'el nombre' : 'la placa'} no tapa nada (${c.map(Math.round)} y ${r.map(Math.round)})`);
  await cerrar();
}
try {
  for (const m of UNO === undefined ? ['', 'reino', 'remiendo'] : [UNO]) await mira(m);
  console.log('OK 711 · los Reyes salen enteros en el paseo de la tele, los trece días y en los tres mapas');
} finally { s.parar(); await b.close(); }
