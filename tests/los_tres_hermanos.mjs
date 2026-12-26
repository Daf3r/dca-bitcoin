// (673) Los tres hermanos andan por el valle (`?hermanos=1`): bajan de la cumbre por el atajo, caminan entre los vecinos y vuelven. Con el valle de verdad y sin pintar un píxel, cuadro a cuadro en cada
// viaje, se mira que nunca se vean a la vez de grandes y de chicos, que nadie se meta en nadie ni salte de un sitio a otro, que lleguen a la hora y que los de siempre no estén de más.
//   node tests/los_tres_hermanos.mjs [AAAA-MM-DD …]     otros días
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

/** Un miércoles y un domingo corrientes. */
const pedidos = process.argv.slice(2), DIAS = pedidos.length ? pedidos : ['2026-11-18', '2027-02-07'];
const s = await servidor('hoy'), b = await chromium.launch();
const hora = (/** @type {number} */ x) => new Date(x * 1000).toISOString().slice(11, 21);
let mal = 0;
const cumple = (/** @type {boolean} */ si, /** @type {string} */ que) => { console.log(`${si ? '✓' : '✗'} ${que}`); if (!si) mal++; };
/** Anda los viajes de esos días y cuenta lo que se vio. */
const anda = (/** @type {import('playwright').Page} */ p, /** @type {string[]} */ dias) => p.evaluate(async (DIAS) => {
  const w = /** @type {any} */ (window), pide = (/** @type {string} */ n) => performance.getEntriesByType('resource').map((e) => e.name).find((x) => x.includes(`/${n}`)) ?? '';
  const { otroDia } = await import(pide('dia-3d.js')), V = await import(w.libroEfectos.moduloDelValle(pide('paisaje-3d.js'))), TRES = ['guia', 'camisita', 'chiquitin'], sale = [];
  for (const f of DIAS) {
    let a = /** @type {any} */ (null), seg = 8.4 * 3600, t = 0;
    const l = document.createElement('canvas'), v = await V.montar(l, { gl: w.sinTarjeta(l), caja: () => [960, 540], hora: 'dia', vista: 'portada', t: 0, fijo: true, altitud: 0.6, doce: () => seg, dia: otroDia(f, seg / 3600), alArmar: (/** @type {any} */ x) => { a = x; } });
    const r = { f, viajes: /** @type {any[]} */ (v.hermanos?.viajes ?? []), dosTallas: 0, deMas: 0, cuadros: 0, roces: /** @type {Record<string, any>} */ ({}), rapido: /** @type {Record<string, any>} */ ({}), llegan: /** @type {any[]} */ ([]) };
    if (!v.hermanos) { v.destruye(); sale.push(r); continue; }
    for (const [de, a1, rato] of r.viajes) {
      seg = de - 4;
      v.ponDia({ ...otroDia(f, seg / 3600), deUna: true });
      // El reloj acaba de brincar varias horas: se le dan unos cuadros para ponerse al día.
      for (let i = 0; i < 8; i++, t += 0.1) v.cuadro({ t, dt: 0.1, ver: false, altitud: 0.6 });
      let antes = /** @type {any} */ (null);
      for (; seg < a1 + 1; seg += 0.1, t += 0.1) {
        if (Math.floor(seg / 60) !== Math.floor((seg - 0.1) / 60)) v.ponDia(otroDia(f, seg / 3600));
        v.cuadro({ t, dt: 0.1, ver: false, altitud: 0.6 });
        const e = v.hermanos.sitios, van = Object.entries(e), otros = [...a.osos.todos, ...a.vec.todos].filter((/** @type {any} */ o) => o.obj.visible && o.quien !== 'tu');
        r.cuadros++;
        // De grande, el chiquitín mide 4.5 m; de chico, el guía mide 3.5.
        if (new Set(van.map(([, x]) => /** @type {any} */ (x).alto > 4)).size > 1) r.dosTallas++;
        if (otros.some((/** @type {any} */ o) => TRES.includes(o.quien))) r.deMas++;
        for (const [q, x] of /** @type {[string, any][]} */ (van)) {
          if (antes?.[q] && antes[q].alto === x.alto) { const d = Math.hypot(...x.p.map((/** @type {number} */ y, /** @type {number} */ i) => y - antes[q].p[i])) / 0.1, k = ['brinca', 'trepa'].includes(x.rato) ? x.rato : x.montado ? 'monta' : 'anda'; if (!(r.rapido[k]?.[0] > d)) r.rapido[k] = [d, seg, q]; }
          const cerca = (/** @type {string} */ n, /** @type {number[]} */ c, /** @type {number} */ alto) => { if (Math.abs(c[1] - x.p[1]) > 3) return; const h = Math.hypot(c[0] - x.p[0], c[2] - x.p[2]) - 0.3 * (alto + x.alto), k = `${q} con ${n}`; if (h < 0 && !(r.roces[k]?.[0] < h)) r.roces[k] = [h, seg, x.rato]; };
          for (const o of otros) cerca(o.quien, o.obj.position.toArray(), o.alto);
          for (const [n, o] of /** @type {[string, any][]} */ (van)) if (n > q && !x.dentro && !o.dentro && !x.montado && !o.montado) cerca(n, o.p, o.alto);
        }
        antes = e;
      }
      r.llegan.push([rato, a1, Object.values(v.hermanos.sitios).filter((/** @type {any} */ x) => x.rato === rato).length]);
    }
    v.destruye();
    sale.push(r);
  }
  return sale;
}, dias);
try {
  const abre = async (/** @type {string} */ ruta) => {
    const { p, cerrar } = await pagina(b, s.url, { width: 390, height: 844, hora: '10', config: { tresd: '3d' } });
    await p.addInitScript(sinTarjeta);
    await p.addInitScript(appSinTarjeta);
    await p.goto(s.url + ruta);
    await p.waitForSelector('html[data-tresd]', { state: 'attached' });
    return { p, cerrar };
  };
  const [con, sin] = await Promise.all([abre('/?hermanos=1'), abre('/')]);
  const [lista, [nada]] = await Promise.all([anda(con.p, DIAS), anda(sin.p, DIAS.slice(0, 1))]);
  cumple(!nada.viajes.length, 'sin el interruptor no anda nadie: la cumbre de siempre');
  for (const r of lista) {
    cumple(r.viajes.length > 0 && r.cuadros > 1000, `${r.f}: ${r.viajes.length} viajes, ${r.cuadros} cuadros mirados`);
    cumple(!r.dosTallas, `${r.f}: nunca se ven a la vez de grandes y de chicos${r.dosTallas ? ` (${r.dosTallas} cuadros)` : ''}`);
    cumple(!r.deMas, `${r.f}: mientras andan, los tres de la cumbre de siempre no están${r.deMas ? ` (${r.deMas} cuadros)` : ''}`);
    const roces = Object.entries(r.roces);
    cumple(!roces.length, `${r.f}: nadie se mete en nadie${roces.map(([k, [h, x, que]]) => `\n   ${k}: ${(-h * 100).toFixed(0)} cm, a las ${hora(x)} (${que})`).join('')}`);
    cumple(r.rapido.anda[0] < 4 && r.rapido.brinca[0] < 20 && (r.rapido.trepa?.[0] ?? 0) < 14 && (r.rapido.monta?.[0] ?? 0) < 9, `${r.f}: sin saltos: andando, ${r.rapido.anda[0].toFixed(1)} m/s lo más (${r.rapido.anda[2]}, ${hora(r.rapido.anda[1])}); al hoyo, ${r.rapido.brinca[0].toFixed(1)}; a hombros, ${(r.rapido.monta?.[0] ?? 0).toFixed(1)}`);
    cumple(r.llegan.every(([, , n]) => n === 3), `${r.f}: llegan los tres a la hora: ${r.llegan.map(([q, x, n]) => `${q} ${hora(x).slice(0, 8)}${n < 3 ? ` (solo ${n})` : ''}`).join(', ')}`);
  }
  await Promise.all([con.cerrar(), sin.cerrar()]);
} finally { await b.close(); s.parar(); }
assert.equal(mal, 0, `${mal} de los tres hermanos no salió como debe`);
console.log('Los tres hermanos: bien');
