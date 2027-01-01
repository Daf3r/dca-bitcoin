// (711) De Navidad al 6 de enero los Reyes vienen por el frente de la plaza. En el paseo de la tele, cada uno sale entero o no sale, todos los días y con cualquier forma de
// pantalla, y el nombre de la fiesta (807), que es lo único que sale encima, no los tapa. Se veía media corona entre un maguey y el cartel. En los tres mapas y sin pintar un píxel.
//   node tests/reyes_en_la_tele.mjs            · MUNDO=reino, para uno solo
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, SIN_FUNCION, servidor } from './segunda_base.mjs';
import { NACE } from '../valle3d/fuente/donde-nace.js';
import { NACE as EN_EL_PUERTO } from '../valle3d/fuente/islas/donde-nace.js';
import { NACE as EN_LA_PLAYA } from '../valle3d/fuente/tortuga/donde-nace.js';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const UNO = process.env.MUNDO;
delete process.env.MUNDO; // el mapa se pide como lo pide una persona
const s = await servidor('hoy'), b = await chromium.launch();

async function mira(/** @type {string} */ mundo) {
  const { p, cerrar } = await pagina(b, s.url, { width: 1920, height: 1080, dia: '2026-12-28', hora: 18.5, config: { tresd: '3d' } });
  p.setDefaultTimeout(100_000);
  await p.addInitScript(SIN_FUNCION);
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
  // Y en la app, a la hora de las posadas, con el nombre puesto.
  await p.evaluate(() => /** @type {any} */ (window).__valle.tele.letrero?.ve('a', true));
  const versiones = await p.evaluate(() => performance.getEntriesByType('resource').map((e) => e.name).find((x) => x.includes('/tresd.js')) ?? '');
  await p.evaluate(async (/** @type {string} */ q) => (await import(q)).tele.ir('plaza', 0.01), versiones);
  await p.waitForSelector('#tv-cartel[data-reyes] h2');
  const { reyes, tapan } = await p.evaluate(() => {
    const caja = (/** @type {string} */ q) => { const r = /** @type {Element} */ (document.querySelector(q)).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
    return { reyes: /** @type {any} */ (window).__valle.tele.reyes, tapan: [caja('#tv-cartel > div')] };
  });
  assert.equal(reyes.length, 3);
  for (const c of tapan) for (const r of reyes) assert.ok(r[2] <= c[0] || r[0] >= c[2] || r[3] <= c[1] || r[1] >= c[3], `${que}: el nombre no tapa nada (${c.map(Math.round)} y ${r.map(Math.round)})`);
  // (817) Y nadie de los que andan sueltos se les pone delante de la cara, desde la portada ni desde la plaza: el perro se sentaba justo ahí el 5 y el 6 de enero. Al final, que tarda, y el nombre
  // de arriba sale una sola vez.
  const { caras, vistos, dentro } = await p.evaluate(async ([px, pz]) => {
    const W = /** @type {any} */ (window), pide = (/** @type {string} */ q) => performance.getEntriesByType('resource').map((e) => e.name).find((x) => x.includes(`/${q}`)) ?? '';
    const { otroDia } = await import(pide('dia-3d.js')), V = await import(W.libroEfectos.moduloDelValle(pide('paisaje-3d.js'))), l = document.createElement('canvas');
    let t = 0;
    const v = await V.montar(l, { gl: W.sinTarjeta(l), caja: () => [1920, 1080], hora: 'dia', vista: 'portada', t: 0, foto: true, fijo: true, dia: {} });
    const pinta = () => { t += 0.1; v.cuadro({ t, dt: 0.1 }); };
    v.tele.pon(true);
    const { cam, osos } = v.tele.presta, tapan = /** @type {string[]} */ ([]);
    let raiz = osos.todos[0].obj;
    while (raiz.parent) raiz = raiz.parent;
    const en = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => { const q = cam.position.clone().set(x, y, z).applyMatrix4(cam.matrixWorldInverse), l = -q.z; q.applyMatrix4(cam.projectionMatrix); return [q.x * 960, q.y * 540, l]; };
    // La caja en la pantalla de algo de pie en (x, z), de `y0` a `y1` y con `ancho` metros a cada lado; al final, a qué distancia queda.
    const caja1 = (/** @type {number} */ x, /** @type {number} */ z, /** @type {number} */ y0, /** @type {number} */ y1, /** @type {number} */ ancho) => { const [a, b1, l] = en(x, y0, z), [, b2] = en(x, y1, z), k = (ancho * Math.abs(b2 - b1)) / (y1 - y0); return [a - k, Math.min(b1, b2), a + k, Math.max(b1, b2), l]; };
    // El perro va y vuelve detrás del cartero: se mira a lo largo de su vuelta entera, que con el reloj de un solo momento no se le veía sentado.
    const RATOS = 8, dura = (osos.cartero.vuelta * 4) / RATOS;
    let vistos = 0;
    for (let d = 0; d < 13; d++) for (let k = 0; k < RATOS; k++) {
      const h = [7, 10, 12.5, 15][k % 4];
      t += dura;
      const f = new Date(Date.UTC(2026, 11, 25 + d)).toISOString().slice(0, 10);
      v.ponDia({ ...otroDia(f, h), deUna: true });
      for (const vista of ['portada', 'plaza']) {
        v.ve(vista, 0);
        await new Promise((ya) => { setTimeout(ya, 0); });
        pinta();
        cam.updateMatrixWorld(true);
        cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
        if (v.animales(t).perro) vistos++;
        const reyes = /** @type {any[]} */ ([]);
        raiz.traverse((/** @type {any} */ o) => { if (o.name === 'rey' && o.visible) reyes.push(o.position); });
        for (const [n, q] of Object.entries(v.animales(t))) for (const c of reyes) {
          if (!q || !Number.isFinite(q.x)) continue;
          const cara = caja1(c.x, c.z, c.y + 1.05, c.y + 1.95, 0.42), suyo = caja1(q.x, q.z, q.y, q.y + 2.1, 0.5), cubre = (Math.max(0, Math.min(cara[2], suyo[2]) - Math.max(cara[0], suyo[0])) * Math.max(0, Math.min(cara[3], suyo[3]) - Math.max(cara[1], suyo[1]))) / ((cara[2] - cara[0]) * (cara[3] - cara[1]));
          if (suyo[4] < cara[4] && cubre > 0.2) tapan.push(`${f.slice(5)} a las ${h}, ${vista}: ${n} tapa ${Math.round(cubre * 100)} %`);
        }
      }
    }
    // (817) El cartero y su perro dan la vuelta antes de la maceta y del portal, que en diciembre atravesaban: los dos, cada cuarto de segundo y las cuatro vueltas que tardan en repetirse.
    const dentro = /** @type {string[]} */ ([]);
    for (let q = 0; q < osos.cartero.vuelta * 4; q += 0.25) for (const [n, a] of [['el cartero', osos.cartero.cartero(q)], ['el perro', v.animales(q).perro]]) if (a && Math.abs(a.x - px) < 3.3 && Math.abs(a.z - pz) < 1.6) dentro.push(`${n}, al segundo ${q}: ${a.x.toFixed(1)}, ${a.z.toFixed(1)}`);
    v.destruye();
    return { caras: tapan, vistos, dentro };
  }, mundo === 'tortuga' ? EN_LA_PLAYA : mundo === 'islas' ? EN_EL_PUERTO : NACE);
  assert.ok(vistos > 180, `${que}: el perro anda por ahí (${vistos} de 208)`);
  assert.deepEqual(caras, [], `${que}: nadie les tapa la cara`);
  assert.deepEqual(dentro, [], `${que}: nadie atraviesa el portal`);
  await cerrar();
}
try {
  for (const m of UNO === undefined ? ['', 'reino', 'remiendo', 'tortuga', 'islas'] : [UNO]) await mira(m);
  console.log('OK 711 · los Reyes salen enteros en el paseo de la tele, los trece días y en todos los mapas');
} finally { s.parar(); await b.close(); }
