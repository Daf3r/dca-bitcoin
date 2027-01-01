// (810) La tele puede quedarse abierta días enteros: lo de ayer no se queda. Dos vueltas al mismo día, con las mismas paradas (un rato con un hermano, el gato, un recuerdo, Puppy, la canción y
// las luces de noche) y lo que la tele escoja en medio; al acabar cada una se recoge la basura y se pesa, y la segunda no pesa más de un cinco por ciento más que la primera. Aparte se cuentan las
// formas que siguen en la tarjeta sin estar ya en la escena: eso no se ve en la memoria de la página, y en un día de tele eran ocho osos y letreros. Con el valle de verdad y sin pintar un píxel.
//   node tests/tele_no_crece.mjs            · MUNDO=reino, remiendo, tortuga o islas; DIAS=4, más vueltas; SEGUIDOS=1, cada una en el día que sigue, que además trae cosas nuevas; DICE=1, parada por parada
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { relojDeCine } from '../valle3d/reloj-de-cine.mjs';
import { cuentas } from './cuentas.mjs';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const mundo = process.env.MUNDO || 'valle', SEGUIDOS = Boolean(process.env.SEGUIDOS), DIAS = Number(process.env.DIAS) || 2, DE = Date.parse('2026-12-09T00:00:00-06:00'), CRECE = 1.05;
/** (920) Los programas que se piden a mitad de un dibujo y los materiales que se tiran en la segunda vuelta, por mapa. */
const TARDE = /** @type {Record<string, number[]>} */ ({ valle: [11, 64], reino: [14, 72], remiendo: [15, 72], tortuga: [15, 104], islas: [13, 57] });
/** A qué hora, y qué se le pide. */
const PARADAS = /** @type {[number, string, string][]} */ ([[8.35, 'rato', 'hermano'], [10.1, 'toma', 'gato'], [11.3, 'envivo', 'recuerdo'], [15.8, 'rato', 'peluche'], [18.2, 'toma', 'cancion'], [20.4, 'envivo', 'luzPorSemana']]);
const s = await servidor('anio'), b = await chromium.launch();
try {
  const { p, abrir } = await pagina(b, s.url, { width: 1280, height: 720, diaReal: true, config: { tresd: '3d', 'valle.nivel': 'pleno' } });
  p.setDefaultTimeout(150_000);
  const errores = /** @type {string[]} */ ([]);
  p.on('pageerror', (e) => errores.push(e.message));
  await p.addInitScript(() => { for (const k of ['hora', 'dia', 'madrugada']) localStorage.removeItem(`libro.${k}`); });
  for (const f of [sinTarjeta, cuentas, appSinTarjeta]) await p.addInitScript(f);
  await p.addInitScript({ content: `window.__desde = ${DE + 8.2 * 3600e3}; (${relojDeCine})(0, window.__desde);` });
  await p.route('**/paisaje-3d.js*', async (r) => { const q = await r.fetch(); await r.fulfill({ response: q, body: (await q.text()).replace('valle = v;', 'valle = window.valle = v;').replace('function alaTele() {', 'window.tele = tele;\nfunction alaTele() {') }); });
  // El valle nunca da pasos de más de 50 ms; aquí los da de medio segundo.
  await p.route(/valle-3d(-reino|-remiendo|-tortuga|-islas)?\.js/, async (r) => { const q = await r.fetch(), t = await q.text(), n = t.replace(/Math\.min\(\.05,/, 'Math.min(window.__dt||.05,').replace(/Math\.min\(\.25,/, 'Math.min(window.__dt||.25,'); assert.equal(n.length, t.length + 26, 'montar.js: su paso ya no se llama así'); await r.fulfill({ response: q, body: n }); });
  await abrir('/#tv');
  await p.waitForFunction(() => { const w = /** @type {any} */ (window); return w.valle?.hermanos?.con?.peque && w.tele?.turno && w.valle.tele.va === 1; });
  await p.evaluate(() => {
    const w = /** @type {any} */ (window), t0 = w.__desde;
    w.__congela();
    w.corre = async (/** @type {number} */ seg, ms = 500) => { w.__dt = ms > 50 ? ms / 1000 : 0; for (let i = 0; i < (seg * 1000) / ms; i++) await w.__pasa(ms); };
    /** Va a esa hora de ese día y hace lo que se le pide; devuelve si lo hizo. */
    w.parada = async (/** @type {number} */ seg, /** @type {string} */ que, /** @type {string} */ cual) => {
      w.__salta(t0 + seg * 1000 - Date.now());
      await w.corre(45);
      for (let i = 0; i < 60 && (document.documentElement.hasAttribute('data-tv-pasea') || document.documentElement.hasAttribute('data-tv-vuela')); i++) await w.corre(2);
      await w.corre(6);
      const pide = cual === 'recuerdo' ? 1 : cual, sale = w.tele[que](cual === 'recuerdo' ? (w.recuerdos[pide] ?? w.recuerdos[0]) : cual);
      await w.corre(90);
      return Boolean(sale);
    };
  });
  await p.evaluate(async () => {
    const w = /** @type {any} */ (window), de = (/** @type {string} */ n) => /** @type {string} */ (performance.getEntriesByType('resource').map((r) => r.name).find((x) => x.includes(n)));
    w.recuerdos = (await import(de('/tele-recuerdos.js'))).recuerdosDelLibro((await import(de('/estado.js'))).R.items, '2026-12-09');
  });
  const c = await p.context().newCDPSession(p), pesa = async () => {
    for (let k = 0; k < 3; k++) await c.send('HeapProfiler.collectGarbage');
    const { usedSize } = await c.send('Runtime.getHeapUsage'), { nodes, jsEventListeners } = await c.send('Memory.getDOMCounters');
    return { MB: Math.round(usedSize / 1e5) / 10, nodos: nodes, oyentes: jsEventListeners, ...await p.evaluate(() => { const { geometrias, texturas, programas } = /** @type {any} */ (window).valle.info, q = /** @type {any} */ (window).__pendientes(); return { geometrias, texturas, programas, temporizadores: q.temporizadores }; }) };
  };
  // Desde aquí se apunta cada forma que llega a la tarjeta, y se borra cuando alguien la suelta.
  await p.evaluate(() => {
    const w = /** @type {any} */ (window), una = Object.values(w.valle.visitas).find((/** @type {any} */ x) => x?.grupo);
    let r = /** @type {any} */ (una).grupo, P = null;
    while (r.parent) r = r.parent;
    r.traverse((/** @type {any} */ o) => { P ??= o.geometry; });
    while (!Object.hasOwn(P, 'addEventListener')) P = Object.getPrototypeOf(P);
    const oye = P.addEventListener, vivas = new Map();
    const deQuien = (/** @type {any} */ g) => { let q = null; r.traverse((/** @type {any} */ o) => { if (o.geometry === g) q = o; }); const l = []; for (let o = /** @type {any} */ (q); o; o = o.parent) l.push(o.name || Object.keys(o.userData).slice(0, 4).join('+') || o.type); return `${new Date().toString().slice(16, 24)}, ${g.attributes.position?.count} puntos, ${l.join(' < ')}`; };
    P.addEventListener = function (/** @type {string} */ que, /** @type {any} */ f) {
      if (que === 'dispose' && this.isBufferGeometry && !vivas.has(this)) { vivas.set(this, deQuien(this)); oye.call(this, que, () => vivas.delete(this)); }
      return oye.call(this, que, f);
    };
    /** Las que no están en la escena, ni su versión de lejos o la entera. */
    w.sueltas = () => { const en = new Set(); r.traverse((/** @type {any} */ o) => { if (o.geometry) { en.add(o.geometry); en.add(o.geometry.userData.entera); } }); return [...vivas].filter(([g]) => !en.has(g) && !en.has(g.userData.entera)).map(([, q]) => q); };
  });
  const t0 = Date.now(), dias = [];
  let sueltas = /** @type {string[]} */ ([]), tarde = { alDibujar: 0, tira: 0, quienes: /** @type {string[]} */ ([]) };
  for (let d = 0; d < DIAS; d++) {
    await p.evaluate(() => /** @type {any} */ (window).cuentas.desdeAqui());
    for (const [h, que, cual] of PARADAS) {
      const hizo = await p.evaluate((q) => /** @type {any} */ (window).parada(...q), /** @type {[number, string, string]} */ ([((SEGUIDOS ? d * 24 : 0) + h - 8.2) * 3600, que, cual]));
      if (process.env.DICE) console.log(`${mundo}, vuelta ${d + 1}, ${h}: ${cual}${hizo ? '' : ' (no salió)'} ${JSON.stringify(await pesa())}`);
    }
    dias.push(await pesa());
    tarde = await p.evaluate(() => { const { alDibujar, tira, quienes } = /** @type {any} */ (window).cuentas; return { alDibujar, tira, quienes }; });
    if (process.env.DICE) console.log(tarde.quienes.join('\n'));
    sueltas = await p.evaluate(() => /** @type {any} */ (window).sueltas());
    if (process.env.DICE) console.log(sueltas.join('\n'));
    console.log(`${mundo}, vuelta ${d + 1}: ${JSON.stringify(dias[d])} y ${sueltas.length} formas sueltas; ${tarde.alDibujar} programas pedidos a mitad de un dibujo y ${tarde.tira} materiales tirados (${Math.round((Date.now() - t0) / 1000)} s)`);
  }
  // Las formas se dicen y no se comparan: en la segunda vuelta la tele escoge otras cosas, y lo que se ve por primera vez llega entonces. Las que sobran son las sueltas, y de esas no se queda ninguna.
  const mal = dias.slice(1).flatMap((q, i) => Object.entries(q).filter(([k, n]) => k !== 'geometrias' && n > /** @type {any} */ (dias[i])[k] * CRECE + (k === 'temporizadores' ? 4 : 0)).map(([k, n]) => `la vuelta ${i + 2} acaba con ${n} de ${k}, y la anterior, con ${/** @type {any} */ (dias[i])[k]}`));
  assert.deepEqual(sueltas, [], `${mundo}: formas que siguen en la tarjeta y ya no están en la escena`);
  assert.deepEqual(mal, [], mundo);
  // (920) La segunda vuelta repite lo de la primera: lo que se vuelve a preparar es de algo que se hizo y se tiró. Es lo que hay hoy, y no sube.
  assert.ok(tarde.alDibujar <= TARDE[mundo][0] && tarde.tira <= TARDE[mundo][1], `${mundo}: en la segunda vuelta, ${tarde.alDibujar} programas a mitad de un dibujo y ${tarde.tira} materiales tirados; los topes son ${TARDE[mundo].join(' y ')}`);
  assert.deepEqual(errores, []);
} finally { await b.close(); s.parar(); }
console.log(`tele_no_crece, ${mundo}: bien`);
process.exit(0);
