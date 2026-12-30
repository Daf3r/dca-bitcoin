// (813, 814) Las tomas de la tele, con el valle de verdad y sin pintar un píxel: que cada una se pueda contar en su mapa y a su hora, que la cámara no dé tirones, que ningún cuadro pase de
// 320 dibujos, y que al acabar, o si entra una compra a la mitad, cada quien vuelva a lo suyo: los que se acercaron a oír, los que madrugaron y el gato.
//   node tests/tomas_tele.mjs            · MUNDO=reino o MUNDO=remiendo; TOMA=cielo para una sola
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

/** Un reloj parejo: cada cuadro son 50 ms, tarde lo que tarde. Y se cuentan los dibujos de cada uno. */
const RELOJ = () => {
  const pide = window.requestAnimationFrame.bind(window), pon = window.setTimeout.bind(window), quita = window.clearTimeout.bind(window), cola = new Map(), t = () => k * 50;
  let k = 0, visto = -1, id = 1e9;
  performance.now = t;
  const hoy = Date.now(), quieta = hoy - (hoy % 600e3) + 90e3; // un minuto sin turno
  Date.now = () => quieta;
  window.setTimeout = /** @type {any} */ ((/** @type {any} */ f, ms = 0, /** @type {any[]} */ ...a) => { if (ms < 40 || typeof f !== 'function') return pon(f, ms, ...a); cola.set(++id, [t() + ms, f, a]); return id; });
  window.clearTimeout = (i) => { cola.delete(i); quita(i); };
  window.requestAnimationFrame = (f) => pide((r) => { if (r !== visto) { visto = r; k++; for (const [i, [d, g, a]] of [...cola]) if (t() >= d && cola.delete(i)) g(...a); } f(t()); });
  const late = () => pide(() => { window.requestAnimationFrame(() => {}); late(); });
  late();
  const w = /** @type {any} */ (window), hace = w.sinTarjeta;
  w.__dibujos = 0;
  w.sinTarjeta = (/** @type {any} */ c) => { const gl = hace(c), cuenta = () => { w.__dibujos++; }; return new Proxy(gl, { get: (o, q) => (typeof q === 'string' && /^draw(Elements|Arrays)/.test(q) ? cuenta : o[q]) }); };
};
const b = await chromium.launch(), mundo = process.env.MUNDO || 'valle', s = await servidor('anio');
/** Cada toma: qué día y a qué hora se prueba, cuál de las suyas, y en qué segundo le entra una compra. @type {[string, string, number, number | undefined, number][]} */
const TOMAS = [
  ['amanece', '2026-12-14', 5.0834, undefined, 12], ['neblina', '2026-12-11', 6.6, undefined, 20], ['gato', '2026-12-14', 10.2, undefined, 18], ['fogata', '2026-11-20', 20.6, undefined, 20],
  ['cancion', '2026-11-18', mundo === 'reino' ? 18.1 : 10.1, undefined, 24],
  ...(mundo === 'reino' ? /** @type {[string, string, number, number, number][]} */ ([['cielo', '2026-11-18', 10.2, 10, 20], ['cielo', '2026-11-18', 15.2, 0, 30]]) : []),
];
/** Pasan `seg` segundos del reloj de la página, y el director de la tele mira una vez por segundo. */
const pasan = (/** @type {import('playwright').Page} */ p, /** @type {number} */ seg) => p.evaluate((n) => { const w = /** @type {any} */ (window), de = performance.now(); let ult = de; return new Promise((ya) => { const m = () => { const t = performance.now(); if (t - ult > 1000) { ult = t; w.__paso(); } if (t - de > n * 1000) ya(0); else requestAnimationFrame(m); }; m(); }); }, seg);
/** Los que siguen haciendo algo de la toma. */
const QUEDAN = () => { const v = /** @type {any} */ (window).__valle, l = v.tele.mirones.gente.filter((/** @type {any} */ q) => q.s.visita || q.s.aun || q.s.cede?.camina).map((/** @type {any} */ q) => q.quien); if (!['no', undefined].includes(v.aGatas?.fase)) l.push(`el gato: ${v.aGatas.fase}`); return l; };

async function una(/** @type {(typeof TOMAS)[number]} */ [cual, hoy, hora, n, compra]) {
  const { p, abrir, cerrar } = await pagina(b, s.url, { width: 1920, height: 1080, hora: String(hora), dia: hoy, hoy, config: { tresd: '3d' } }), nombre = `${mundo}, ${cual}${n ?? ''}`;
  p.setDefaultTimeout(150_000);
  for (const f of [sinTarjeta, appSinTarjeta, RELOJ]) await p.addInitScript(f);
  await p.route('**/tele-3d.js*', async (r) => { const q = await r.fetch(); await r.fulfill({ response: q, body: (await q.text()).replace('valle = suyo;', 'valle = window.__valle = suyo;').replace('reloj = window.setInterval(paso, 1000);', 'window.__paso = paso;') }); });
  await abrir('/#tv');
  await p.evaluate(async () => { const w = /** @type {any} */ (window), de = (/** @type {string} */ x) => performance.getEntriesByType('resource').map((r) => r.name).find((y) => y.includes(x)); w.__tele = (await import(/** @type {string} */ (de('/tresd.js')))).tele; w.__R = (await import(/** @type {string} */ (de('/estado.js')))).R; });
  await p.waitForFunction(() => { const w = /** @type {any} */ (window); return w.__tele.toma && w.__R.items?.length && w.__valle.tele.va === 1; });
  // Hasta que el valle sabe qué estorba y la gente se asentó.
  await pasan(p, 14);
  for (const corta of [false, true]) {
    await p.evaluate(([c, k]) => { const w = /** @type {any} */ (window); w.__dibujos = 0; w.__tele.toma(c, k); }, /** @type {[string, number | undefined]} */ ([cual, n]));
    await p.waitForFunction(() => /** @type {any} */ (window).__valle.vista === 'acto');
    const tomada = await p.evaluate(() => /** @type {any} */ (window).__valle.tele.mirones.este.id);
    assert.equal(tomada, `toma:${cual}`, `${nombre}: no se pudo contar, y la tele se fue con otro (${tomada}; ${JSON.stringify(await p.evaluate(() => /** @type {any} */ (window).__valle.tele.mirones.tomada))})`);
    if (corta) {
      await pasan(p, compra);
      const tarda = await p.evaluate(async () => { const w = /** @type {any} */ (window), t = performance.now(); let sale = 0; w.__compra = 0; w.__tele.compra({ antes: w.__R.sats - 25_000, alSalir() { sale = performance.now(); }, alLlegar() {}, alVolver() {}, alTerminar() { w.__compra = 3; } }); await new Promise((ya) => { const m = () => (sale ? ya(0) : requestAnimationFrame(m)); m(); }); return (sale - t) / 1000; });
      assert.ok(tarda < 2, `${nombre}: la compra espera ${tarda} s`);
      await p.waitForFunction(() => /** @type {any} */ (window).__compra === 3);
    } else {
      const a = await p.evaluate(() => {
        const w = /** @type {any} */ (window), v = w.__valle, de = performance.now(), este = v.tele.mirones.este.id, r = { segundos: 0, dibujos: 0, cuando: 0, tiron: 0, donde: 0 };
        /** @type {any} */
        let antes = null, ult = de;
        w.__dibujos = 0;
        return new Promise((ya) => {
          const mira = () => {
            const t = performance.now(), s1 = (t - de) / 1000;
            if (w.__dibujos > r.dibujos) Object.assign(r, { dibujos: w.__dibujos, cuando: s1 });
            w.__dibujos = 0;
            if (v.vista !== 'acto' || v.tele.mirones.este.id !== este || s1 > 90) { ya(r); return; }
            r.segundos = s1;
            const q = v.tele.mirones.pose, p1 = q.p.toArray(), o = q.o.toArray(), l = Math.hypot(...o.map((/** @type {number} */ x, /** @type {number} */ i) => x - p1[i])), d = o.map((/** @type {number} */ x, /** @type {number} */ i) => (x - p1[i]) / l);
            // Cuánto cambia de un cuadro al otro lo que se mueve la cámara, según lo cerca que está de lo que mira.
            if (antes) { const m = Math.hypot(...d.map((/** @type {number} */ x, /** @type {number} */ i) => x - antes.d[i])) + Math.hypot(...p1.map((/** @type {number} */ x, /** @type {number} */ i) => x - antes.p[i])) / l; if (Math.abs(m - (antes.m ?? m)) > r.tiron) Object.assign(r, { tiron: Math.abs(m - antes.m), donde: s1 }); antes = { p: p1, d, m }; } else antes = { p: p1, d };
            if (t - ult > 1000) { ult = t; w.__paso(); }
            requestAnimationFrame(mira);
          };
          mira();
        });
      });
      assert.ok(a.segundos > 30 && a.segundos < 75, `${nombre}: dura ${a.segundos} s`);
      assert.ok(a.dibujos > 60 && a.dibujos <= 320, `${nombre}: ningún cuadro pasa de 320 dibujos (${a.dibujos}, a los ${a.cuando.toFixed(1)} s)`);
      assert.ok(a.tiron < 0.02, `${nombre}: la cámara da un tirón de ${a.tiron.toFixed(4)} a los ${a.donde.toFixed(1)} s`);
      console.log(`${nombre}: ${a.segundos.toFixed(1)} s, hasta ${a.dibujos} dibujos a los ${a.cuando.toFixed(1)} s, el mayor tirón ${a.tiron.toFixed(4)} a los ${a.donde.toFixed(1)} s`);
    }
    // Cada quien, a lo suyo.
    for (let i = 0; i < 12 && (await p.evaluate(QUEDAN)).length; i++) await pasan(p, 5);
    assert.deepEqual(await p.evaluate(QUEDAN), [], `${nombre}: ${corta ? 'tras la compra' : 'al acabar'}, no han vuelto`);
  }
  await cerrar();
}
try {
  const van = TOMAS.filter(([c]) => !process.env.TOMA || c === process.env.TOMA), malas = [];
  for (let i = 0; i < van.length; i += 3) for (const r of await Promise.allSettled(van.slice(i, i + 3).map(una))) if (r.status === 'rejected') malas.push(r.reason?.message ?? r.reason);
  assert.deepEqual(malas, []);
  console.log(`tomas_tele, ${mundo}: bien`);
} finally { await b.close(); s.parar(); }
