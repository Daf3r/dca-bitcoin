// (813, 814) Las tomas de la tele, con el valle de verdad y sin pintar un píxel: que cada una se pueda contar en su mapa y a su hora, que la cámara no dé tirones, que ningún cuadro pase de
// 320 dibujos, que la cámara no se meta en nada ni en nadie (815), que al gato se le vea siempre, y que al acabar, o si entra una compra a la mitad, cada quien vuelva a lo suyo: los que se acercaron a oír, los que madrugaron y el gato.
//   node tests/tomas_tele.mjs            · MUNDO=reino o MUNDO=remiendo; TOMA=cielo para una sola
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { roces } from './roces.mjs';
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
  ['amanece', '2026-12-14', 5.0834, undefined, 12], ['neblina', '2026-12-11', 6.6, undefined, 20], ['gato', '2026-12-14', 10.2, undefined, 18], ['gato', '2026-12-30', 9.2, undefined, 6], ['gato', '2026-12-15', 17.1, undefined, 40], ['fogata', '2026-11-20', 20.6, undefined, 20],
  ['cancion', '2026-11-18', mundo === 'reino' ? 18.1 : 10.1, undefined, 24],
  ...(mundo === 'reino' ? /** @type {[string, string, number, number, number][]} */ ([['cielo', '2026-11-18', 10.2, 10, 20], ['cielo', '2026-11-18', 15.2, 0, 30]]) : []),
];
/** Pasan `seg` segundos del reloj de la página, y el director de la tele mira una vez por segundo. */
const pasan = (/** @type {import('playwright').Page} */ p, /** @type {number} */ seg) => p.evaluate((n) => { const w = /** @type {any} */ (window), de = performance.now(); let ult = de; return new Promise((ya) => { const m = () => { const t = performance.now(); if (t - ult > 1000) { ult = t; w.__paso(); w.__roces.estorbos(w.__valle); } if (t - de > n * 1000) ya(0); else requestAnimationFrame(m); }; m(); }); }, seg);
/** Los que siguen haciendo algo de la toma. */
const QUEDAN = () => { const v = /** @type {any} */ (window).__valle, l = v.tele.mirones.gente.filter((/** @type {any} */ q) => q.s.visita || q.s.aun || q.s.cede?.camina).map((/** @type {any} */ q) => q.quien); if (!['no', undefined].includes(v.aGatas?.fase)) l.push(`el gato: ${v.aGatas.fase}`); return l; };

async function una(/** @type {(typeof TOMAS)[number]} */ [cual, hoy, hora, n, compra]) {
  const { p, abrir, cerrar } = await pagina(b, s.url, { width: 1920, height: 1080, hora: String(hora), dia: hoy, hoy, config: { tresd: '3d' } }), nombre = `${mundo}, ${cual}${n ?? ''} (${hoy.slice(5)}, ${hora})`;
  p.setDefaultTimeout(150_000);
  for (const f of [sinTarjeta, appSinTarjeta, RELOJ, roces]) await p.addInitScript(f);
  await p.route('**/tele-3d.js*', async (r) => { const q = await r.fetch(); await r.fulfill({ response: q, body: (await q.text()).replace('valle = suyo;', 'valle = window.__valle = suyo;').replace('reloj = window.setInterval(paso, 1000);', 'window.__paso = paso;') }); });
  await abrir('/#tv');
  await p.evaluate(async () => { const w = /** @type {any} */ (window), de = (/** @type {string} */ x) => performance.getEntriesByType('resource').map((r) => r.name).find((y) => y.includes(x)); w.__tele = (await import(/** @type {string} */ (de('/tresd.js')))).tele; w.__R = (await import(/** @type {string} */ (de('/estado.js')))).R; });
  await p.waitForFunction(() => { const w = /** @type {any} */ (window); return w.__tele.toma && w.__R.items?.length && w.__valle.tele.va === 1; });
  // Hasta que el valle sabe qué estorba y la gente se asentó.
  await pasan(p, 6);
  // La cámara de verdad: la del reflejo del agua mira desde abajo.
  await p.evaluate(() => { const w = /** @type {any} */ (window); w.__roces.escena(w.__valle).onBeforeRender = (/** @type {any} */ _r, /** @type {any} */ _e, /** @type {any} */ c) => { if (c.isPerspectiveCamera && c.position.y > 0) w.__cam = c; }; });
  await pasan(p, 8);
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
        const w = /** @type {any} */ (window), v = w.__valle, de = performance.now(), este = v.tele.mirones.este.id, r = { segundos: 0, dibujos: 0, cuando: 0, tiron: 0, donde: 0, gente: 9, quien: '', corte: '', sinEl: 0, cuandoEl: 0, roce: /** @type {any} */ (null) };
        /** @type {any} */
        let antes = null, ult = de, antesT = de, sinEl = 0;
        /** @type {number[][]} */
        const camino = [];
        w.__dibujos = 0;
        return new Promise((ya) => {
          const mira = () => {
            const t = performance.now(), s1 = (t - de) / 1000;
            if (w.__dibujos > r.dibujos) Object.assign(r, { dibujos: w.__dibujos, cuando: s1 });
            w.__dibujos = 0;
            if (v.vista !== 'acto' || v.tele.mirones.este.id !== este || s1 > 90) { r.roce = w.__roces.mide(v, camino); ya(r); return; }
            r.segundos = s1;
            const q = v.tele.mirones.pose, p1 = q.p.toArray(), o = q.o.toArray(), l = Math.hypot(...o.map((/** @type {number} */ x, /** @type {number} */ i) => x - p1[i])), d = o.map((/** @type {number} */ x, /** @type {number} */ i) => (x - p1[i]) / l);
            // Cuánto cambia de un cuadro al otro lo que se mueve la cámara, según lo cerca que está de lo que mira.
            if (antes) { const m = Math.hypot(...d.map((/** @type {number} */ x, /** @type {number} */ i) => x - antes.d[i])) + Math.hypot(...p1.map((/** @type {number} */ x, /** @type {number} */ i) => x - antes.p[i])) / l; if (Math.abs(m - (antes.m ?? m)) > r.tiron) Object.assign(r, { tiron: Math.abs(m - antes.m), donde: s1 }); antes = { p: p1, d, m }; } else antes = { p: p1, d };
            // Dónde está la cámara de verdad, también mientras va y viene. De cada quien, lo que hay hasta su cuerpo: un poste redondo de los pies a la coronilla.
            const c = w.__cam.position.toArray(), M = w.__cam.matrixWorld.elements, mira1 = { d: [-M[8], -M[9], -M[10]], cerca: w.__cam.near, t: Math.tan((w.__cam.fov * Math.PI) / 360), as: w.__cam.aspect };
            camino.push([s1, ...c, mira1]); { const g = v.tele.mirones.gente.find((x) => x.quien === 'abuela'); if (g && s1 > 9 && s1 < 21 && Math.floor(s1 * 2) !== w.__zz) { w.__zz = Math.floor(s1 * 2); (w.__zl ??= []).push([s1.toFixed(1), 'cam', ...c.map((x) => x.toFixed(2)), 'abuela', g.x.toFixed(2), g.z.toFixed(2), 'anda', g.anda.toFixed(2), 'libre', ...v.tele.mirones.suPose0.map((x) => x.toFixed(2)), (Math.hypot(g.x - c[0], g.z - c[2]) - 0.36 * g.alto).toFixed(2)].join(' ')); } }
            for (const g of v.tele.mirones.gente) { const l1 = Math.hypot(Math.max(0, Math.hypot(g.x - c[0], g.z - c[2]) - 0.36 * g.alto), Math.max(0, g.y - c[1], c[1] - g.y - g.alto)); if (l1 < r.gente) Object.assign(r, { gente: l1, quien: `${g.quien} a los ${s1.toFixed(1)} s` });
              // Y nadie cortado por el plano cercano: se le vería por dentro.
              for (let k = 0.1; k < 1 && !r.corte; k += 0.2) for (const m of [-0.3, 0, 0.3]) { const q = [g.x + m * g.alto * mira1.d[2] - c[0], g.y + k * g.alto - c[1], g.z - m * g.alto * mira1.d[0] - c[2]], f = 0.3 * g.alto; if (w.__roces.corta(q.map((x, i) => x - f * mira1.d[i]), mira1)) { r.corte = `${g.quien}, a los ${s1.toFixed(1)} s`; break; } } }
            // El gato, desde que se llega: en el cuadro, y nadie delante más de un segundo.
            if (este === 'toma:gato' && s1 > 5) {
              const g = v.aGatas, l1 = Math.hypot(g.x - c[0], g.z - c[2]), tapan = !g.pantalla || Math.abs(g.pantalla[0] / 960 - 1) > 0.94 || g.pantalla[1] > 1080 || g.pantalla[1] < 0 || v.tele.mirones.gente.some((/** @type {any} */ q) => { const a1 = q.x - c[0], b1 = q.z - c[2], k = (a1 * (g.x - c[0]) + b1 * (g.z - c[2])) / l1; return k > 0.3 && k < l1 - 0.4 && c[1] + ((g.y + 0.8 - c[1]) * k) / l1 < q.y + q.alto * 1.05 && Math.abs(a1 * (g.z - c[2]) - b1 * (g.x - c[0])) / l1 < 0.24 * q.alto; });
              sinEl = tapan ? sinEl + t - antesT : 0;
              if (sinEl / 1000 > r.sinEl) Object.assign(r, { sinEl: sinEl / 1000, cuandoEl: s1 });
            }
            antesT = t;
            if (t - ult > 1000) { ult = t; w.__paso(); w.__roces.estorbos(v); }
            requestAnimationFrame(mira);
          };
          mira();
        });
      });
      console.log((await p.evaluate(() => { const l = window.__zl; window.__zl = []; return l; })).join('\n')); assert.ok(a.segundos > 30 && a.segundos < 82, `${nombre}: dura ${a.segundos} s`);
      assert.ok(a.dibujos > 60 && a.dibujos <= 320, `${nombre}: ningún cuadro pasa de 320 dibujos (${a.dibujos}, a los ${a.cuando.toFixed(1)} s)`);
      assert.ok(a.tiron < 0.02, `${nombre}: la cámara da un tirón de ${a.tiron.toFixed(4)} a los ${a.donde.toFixed(1)} s`);
      assert.ok(a.gente > 1, `${nombre}: la cámara pasa a ${a.gente.toFixed(2)} m de ${a.quien}`);
      assert.ok(a.roce.m > 1, `${nombre}: la cámara pasa a ${a.roce.m.toFixed(2)} m de algo (${a.roce.que}, en ${a.roce.donde}) a los ${a.roce.s.toFixed(1)} s`);
      assert.ok(!a.corte && !a.roce.corte, `${nombre}: se ve algo cortado por estar demasiado cerca (${a.corte || a.roce.corte})`);
      assert.ok(a.sinEl <= 1.2, `${nombre}: ${a.sinEl.toFixed(1)} s seguidos sin ver al gato, hasta los ${a.cuandoEl.toFixed(1)}`);
      console.log(`${nombre}: ${a.segundos.toFixed(1)} s, hasta ${a.dibujos} dibujos a los ${a.cuando.toFixed(1)} s, el mayor tirón ${a.tiron.toFixed(4)} a los ${a.donde.toFixed(1)} s; lo más cerca, ${a.quien} (${a.gente.toFixed(2)} m) y ${a.roce.que ? `${a.roce.que} en ${a.roce.donde} (${a.roce.m.toFixed(2)} m, a los ${a.roce.s.toFixed(1)} s)` : 'ninguna cosa a menos de 1.2 m'}${cual === 'gato' ? `; sin verlo, ${a.sinEl.toFixed(1)} s` : ''}`);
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
