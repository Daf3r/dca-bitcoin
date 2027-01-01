// (673) Los tres hermanos andan por el valle (con `?hermanos=0` se quedan en la cumbre): bajan de la cumbre por el atajo, caminan entre los vecinos y vuelven. Con el valle de verdad y sin pintar un píxel, cuadro a cuadro en cada
// viaje, se mira que nunca se vean a la vez de grandes y de chicos, que nadie se meta en nadie ni salte de un sitio a otro, que lleguen a la hora y que los de siempre no estén de más.
//   MUNDO=reino node tests/los_tres_hermanos.mjs     en el reino (680); MUNDO=remiendo, en el mundo remendado (686); y MUNDO=tortuga, en la montaña tortuga (830), donde el de la camisita cruza toda la repisa y «Tú» sube más despacio
//   node tests/los_tres_hermanos.mjs [AAAA-MM-DD[@altitud] …]     otros días
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

/** Un miércoles y un domingo corrientes; un miércoles de diciembre, con el portal en la plaza (878); y, ese mismo miércoles, con «Tú» parado junto a la bodega (salen por detrás de las casas) y junto a la escuela (le dan la vuelta). Tras la @, su altitud. */
const pedidos = process.argv.slice(2), DIAS = pedidos.length ? pedidos : ['2026-11-18', '2026-12-16', '2027-02-07', '2026-11-18@.312', '2026-11-18@.165'];
const s = await servidor('hoy'), b = await chromium.launch();
const hora = (/** @type {number} */ x) => new Date(x * 1000).toISOString().slice(11, 21);
let mal = 0;
const cumple = (/** @type {boolean} */ si, /** @type {string} */ que) => { console.log(`${si ? '✓' : '✗'} ${que}`); if (!si) mal++; };
/** Anda los viajes de esos días y cuenta lo que se vio. */
const anda = (/** @type {import('playwright').Page} */ p, /** @type {string[]} */ dias) => p.evaluate(async ([DIAS, ARRIBA]) => {
  const w = /** @type {any} */ (window), pide = (/** @type {string} */ n) => performance.getEntriesByType('resource').map((e) => e.name).find((x) => x.includes(`/${n}`)) ?? '';
  const { otroDia } = await import(pide('dia-3d.js')), V = await import(w.libroEfectos.moduloDelValle(pide('paisaje-3d.js'))), TRES = ['guia', 'camisita', 'chiquitin'], sale = [];
  for (const cual of DIAS) {
    const [f, en] = cual.split('@'), altitud = Number(en ?? 0.6);
    let a = /** @type {any} */ (null), seg = 8.4 * 3600, t = 0;
    const l = document.createElement('canvas'), v = await V.montar(l, { gl: w.sinTarjeta(l), caja: () => [960, 540], hora: 'dia', vista: 'portada', t: 0, fijo: true, altitud, doce: () => seg, dia: otroDia(f, seg / 3600), alArmar: (/** @type {any} */ x) => { a = x; } });
    const r = { f: cual, dos: { cuadros: 0, roces: /** @type {Record<string, any>} */ ({}), rapido: /** @type {Record<string, any>} */ ({}), magia: /** @type {any[]} */ ([]) }, viajes: /** @type {any[]} */ (v.hermanos?.viajes ?? []), dosTallas: 0, deMas: 0, cuadros: 0, magia: /** @type {any[]} */ ([]), roces: /** @type {Record<string, any>} */ ({}), rapido: /** @type {Record<string, any>} */ ({}), llegan: /** @type {any[]} */ ([]) };
    if (!v.hermanos) { v.destruye(); sale.push(r); continue; }
    for (const [i, [de, a1, rato]] of r.viajes.entries()) {
      // (941) Si van a lo suyo en la plaza o vienen de ahí, el pueblo se corre a sus sitios en los cinco minutos de antes: se mira desde ahí, y no con todos llegando a la vez.
      const antesDe = r.viajes[i - 1]?.[2], enPlaza = [rato, antesDe].some((x) => /^(flota|rayuela|tina|serenata|patita|arrullo)$/.test(x)), cuadros = enPlaza ? 440 : 300;
      seg = enPlaza ? Math.floor((de - 34) / 300) * 300 - 45 : de - 34;
      v.ponDia({ ...otroDia(f, seg / 3600), deUna: true });
      // El reloj acaba de brincar varias horas: se les da medio minuto para que cada vecino llegue a su sitio.
      for (let n = 0; n < cuadros; n++, seg += 0.1, t += 0.1) v.cuadro({ t, dt: 0.1, ver: false, altitud });
      let antes = /** @type {any} */ (null), dosAntes = /** @type {any} */ (null);
      for (; seg < a1 + 9; seg += 0.1, t += 0.1) {
        if (Math.floor(seg / 300) !== Math.floor((seg - 0.1) / 300)) v.ponDia(otroDia(f, seg / 3600));
        v.cuadro({ t, dt: 0.1, ver: false, altitud });
        const e = v.hermanos.sitios, van = Object.entries(e), otros = [...a.osos.todos, ...a.vec.todos].filter((/** @type {any} */ o) => o.obj.visible);
        r.cuadros++;
        // De grande, el chiquitín mide 4.5 m; de chico, el guía mide 3.5.
        if (new Set(van.map(([, x]) => /** @type {any} */ (x).alto > 4)).size > 1) r.dosTallas++;
        if (otros.some((/** @type {any} */ o) => TRES.includes(o.quien))) r.deMas++;
        for (const [q, x] of /** @type {[string, any][]} */ (van)) {
          if (antes?.[q] && antes[q].alto === x.alto) { const d = Math.hypot(...x.p.map((/** @type {number} */ y, /** @type {number} */ i) => y - antes[q].p[i])) / 0.1, k = ['brinca', 'trepa'].includes(x.rato) ? x.rato : x.montado ? 'monta' : x.rato === 'rayuela' ? 'salta' : 'anda'; if (!(r.rapido[k]?.[0] > d)) r.rapido[k] = [d, seg, q]; }
          const cerca = (/** @type {string} */ n, /** @type {number[]} */ c, /** @type {number} */ alto) => { if (Math.abs(c[1] - x.p[1]) > 3) return; const h = Math.hypot(c[0] - x.p[0], c[2] - x.p[2]) - 0.3 * (alto + x.alto), k = `${q} con ${n}`; if (h < 0 && !(r.roces[k]?.[0] < h)) r.roces[k] = [h, seg, x.rato]; }, enLaManta = (/** @type {any} */ y) => /^(descansan|cenan|cuento|duermen|despiertan)$/.test(y.rato); // ahí se sientan hombro con hombro
          for (const o of otros) cerca(o.quien, o.obj.position.toArray(), o.quien === 'tu' ? 7.6 : o.alto);
          for (const [n, o] of /** @type {[string, any][]} */ (van)) if (n > q && !x.dentro && !o.dentro && !x.montado && !o.montado && !enLaManta(x) && !enLaManta(o)) cerca(n, o.p, o.alto);
        }
        // Quien se va o llega (y con eso, quien cambia de talla) lo hace adentro: cayendo al hoyo o en lo oscuro de la bodega.
        if (antes) for (const q of TRES) { const x = antes[q], y = e[q]; if (Boolean(x) !== Boolean(y) && !(x ?? y).dentro) r.magia.push([q, seg, (x ?? y).rato]); }
        antes = e;
        // (766) Puppy y el más chico, detrás de ellos: ni encima de nadie, ni a saltos, ni de golpe. Arriba suben las gradas de su tablado y ahí se arriman más.
        const con = /** @type {Record<string, any>} */ (v.hermanos.con ?? {}), gente = [...van.filter(([, x]) => !(/** @type {any} */ (x).dentro)).map(([q, x]) => [q, /** @type {any} */ (x).p, /** @type {any} */ (x).alto]), ...otros.map((/** @type {any} */ o) => [o.quien, o.obj.position.toArray(), o.quien === 'tu' ? 7.6 : o.alto]), ...Object.entries(con).map(([q, x]) => [q, x.p, x.alto])];
        for (const [q, x] of Object.entries(con)) {
          r.dos.cuadros++;
          for (const [n, c, alto] of gente) if (n !== q && Math.abs(c[1] - x.p[1]) < 2) { const enBrazos = antesDe === 'arrullo' && n === 'guia', h = Math.hypot(c[0] - x.p[0], c[2] - x.p[2]) / (0.3 * (alto + x.alto)), k = `${q} con ${n}`; if (h < (enBrazos ? 0.9 : x.p[2] > 60 ? 1 : 0.5) && !(r.dos.roces[k]?.[0] < h)) r.dos.roces[k] = [h, seg]; }
          const y = dosAntes?.[q], d = y && Math.hypot(...x.p.map((/** @type {number} */ n, /** @type {number} */ i) => n - y.p[i])) / 0.1;
          if (d) { const k = x.p[1] > ARRIBA ? 'brinca' : enPlaza && (seg < de - 9 || seg > a1) ? 'juega' : 'anda'; if (!(r.dos.rapido[k]?.[0] > d)) r.dos.rapido[k] = [d, seg, q]; }
        }
        // Se va o llega adentro: en lo oscuro de una puerta, detrás de las casas o, arriba, por la trampilla.
        for (const q of dosAntes ? ['peluche', 'peque'] : []) if (Boolean(con[q]) !== Boolean(dosAntes[q])) { const [x, , z] = (con[q] ?? dosAntes[q]).p; if (z > 72 && Math.hypot(x + 33.6, z - 87) > 0.8) r.dos.magia.push([q, seg, x, z]); }
        dosAntes = con;
      }
      r.llegan.push([rato, a1, Object.values(v.hermanos.sitios).filter((/** @type {any} */ x) => x.rato === rato).length]);
    }
    v.destruye();
    sale.push(r);
  }
  return sale;
}, /** @type {const} */ ([dias, process.env.MUNDO === 'islas' ? 24 : 30])); // (904) desde qué altura es la cumbre: la isla de los tres queda a 30.1
/**
 * Una compra mientras lo saludan: «Tú» sube de una altitud a otra. Devuelve lo más cerca que pasa cada quien de cada quien (1 es tocarse), lo más que se mueve uno de los tres en un cuadro y cuánto le falta a «Tú», al llegar, para
 * quedar mirando a donde se mira en ese sitio. Con [0, 0], de donde no caben a su lado, y lo saludan desde su nieve, a donde sí. El tercer número es a qué hora: mientras vienen a saludarlo, a punto de irse o ya de vuelta (693).
 */
const sube = (/** @type {import('playwright').Page} */ p, /** @type {[number, number, number?][]} */ compras) => p.evaluate(async ([COMPRAS, DURA]) => {
  const w = /** @type {any} */ (window), pide = (/** @type {string} */ n) => performance.getEntriesByType('resource').map((e) => e.name).find((x) => x.includes(`/${n}`)) ?? '';
  const { otroDia } = await import(pide('dia-3d.js')), V = await import(w.libroEfectos.moduloDelValle(pide('paisaje-3d.js'))), sale = [];
  let a = /** @type {any} */ (null), seg = 7.7 * 3600, t = 0;
  const l = document.createElement('canvas'), v = await V.montar(l, { gl: w.sinTarjeta(l), caja: () => [960, 540], hora: 'dia', vista: 'portada', t: 0, fijo: true, altitud: 0.5, doce: () => seg, dia: otroDia('2026-11-18', 7.7), alArmar: (/** @type {any} */ x) => { a = x; } });
  const tu = a.osos.todos.find((/** @type {any} */ o) => o.quien === 'tu'), anda = (/** @type {number} */ s, /** @type {() => void} */ mira = () => {}) => { for (let i = 0; i < s / 0.05; i++, seg += 0.05, t += 0.05) { v.cuadro({ t, dt: 0.05, ver: false }); mira(); } };
  /** De lejos, como al abrir el libro de otra persona: si solo se corre un poco, ellos van con él. */
  const brinca = (/** @type {number} */ s) => { v.sube(s > 0.5 ? s - 0.3 : s + 0.3); anda(0.05); v.sube(s); };
  for (let [i, [de, hasta, h = 7.7]] of COMPRAS.entries()) {
    const cerca = /** @type {Record<string, number>} */ ({}), eran = /** @type {Record<string, number[]>} */ ({});
    let salto = 0, solo = false;
    seg = h * 3600 - 1.5;
    if (!hasta) {
      const cabe = (/** @type {number} */ s) => { brinca(s); v.ponDia({ ...otroDia('2026-11-18', 7.7), deUna: true }); anda(0.05); return v.hermanos.viajes.some((/** @type {any} */ x) => x[2] === 'saludan'); };
      for (de = 0.03; cabe(de) && de < 0.9;) de += 0.003;
      for (hasta = de + 0.02; !cabe(hasta) && hasta < 0.9;) hasta += 0.01;
      solo = true;
    }
    brinca(de);
    seg = h * 3600 - 1.5;
    v.ponDia({ ...otroDia(`2026-11-${10 + i}`, h), deUna: true }); // cada una, otro día: quien ya corrió a su casa no vuelve a salir
    anda(1.5);
    v.sube(hasta, 2600);
    anda(DURA, () => {
      const e = v.hermanos?.sitios ?? {};
      for (const q of ['guia', 'camisita', 'chiquitin']) if (!e[q] || e[q].dentro) delete eran[q]; // en el hoyo o en la bodega cambia de sitio sin que se vea
      for (const [q, x] of /** @type {[string, any][]} */ (Object.entries(e))) { if (x.dentro) continue; if (eran[q]) salto = Math.max(salto, Math.hypot(...x.p.map((/** @type {number} */ n, /** @type {number} */ k) => n - eran[q][k]))); eran[q] = x.p; }
      const todos = [...['guia', 'camisita'].filter((q) => e[q] && !e[q].dentro).map((q) => [q, e[q].p, e[q].alto]), ['tu', tu.obj.position.toArray(), 7.6]];
      for (const [q, c, m] of todos) for (const [n, d, k] of todos) if (n > q && Math.abs(c[1] - d[1]) < 3) cerca[`${q} con ${n}`] = Math.min(cerca[`${q} con ${n}`] ?? 9, Math.hypot(c[0] - d[0], c[2] - d[2]) / (0.3 * (m + k)));
    });
    const quedo = tu.obj.rotation.y;
    v.sube(hasta);
    sale.push({ de, hasta, h, solo, cerca, salto, chueco: Math.abs(quedo - tu.obj.rotation.y) });
  }
  v.destruye();
  return sale;
}, /** @type {const} */ ([compras, process.env.MUNDO === 'tortuga' ? 22 : 14]));
try {
  const abre = async (/** @type {string} */ ruta) => {
    const { p, cerrar } = await pagina(b, s.url, { width: 390, height: 844, hora: '10', config: { tresd: '3d' } });
    await p.addInitScript(sinTarjeta);
    await p.addInitScript(appSinTarjeta);
    await p.goto(s.url + ruta);
    await p.waitForSelector('html[data-tresd]', { state: 'attached' });
    // Los diez del mapa bajan después de pintar: sin esperarlos, la plaza se mira a veces con ellos y a veces sin ellos.
    if (/^(reino|tortuga)$/.test(process.env.MUNDO ?? '')) { await p.waitForFunction(() => performance.getEntriesByType('resource').some((r) => r.name.includes('/valle-3d-los-diez') && r.responseEnd > 0), null, { timeout: 180000 }); await p.waitForTimeout(500); }
    return { p, cerrar };
  };
  const [con, sin] = await Promise.all([abre('/'), abre('/?hermanos=0')]);
  const [lista, [nada]] = await Promise.all([anda(con.p, DIAS), anda(sin.p, DIAS.slice(0, 1))]);
  cumple(!nada.viajes.length, 'con `?hermanos=0` no anda nadie: la cumbre de siempre');
  for (const r of lista) {
    cumple(pedidos.length > 0 || (r.viajes.length > 0 && r.cuadros > 1000), `${r.f}: ${r.viajes.length} viajes, ${r.cuadros} cuadros mirados`);
    cumple(!r.dosTallas, `${r.f}: nunca se ven a la vez de grandes y de chicos${r.dosTallas ? ` (${r.dosTallas} cuadros)` : ''}`);
    cumple(!r.deMas, `${r.f}: mientras andan, los tres de la cumbre de siempre no están${r.deMas ? ` (${r.deMas} cuadros)` : ''}`);
    cumple(!r.magia.length, `${r.f}: nadie aparece ni desaparece a la vista${r.magia.map(([q, x, que]) => `\n   ${q}, a las ${hora(x)} (${que})`).join('')}`);
    const roces = Object.entries(r.roces);
    cumple(!roces.length, `${r.f}: nadie se mete en nadie${roces.map(([k, [h, x, que]]) => `\n   ${k}: ${(-h * 100).toFixed(0)} cm, a las ${hora(x)} (${que})`).join('')}`);
    cumple(r.rapido.anda[0] < 4 && r.rapido.brinca[0] < 20 && (r.rapido.trepa?.[0] ?? 0) < 14 && (r.rapido.monta?.[0] ?? 0) < 9 && (r.rapido.salta?.[0] ?? 0) < 7, `${r.f}: sin saltos: andando, ${r.rapido.anda[0].toFixed(1)} m/s lo más (${r.rapido.anda[2]}, ${hora(r.rapido.anda[1])}); al hoyo, ${r.rapido.brinca[0].toFixed(1)}; a hombros, ${(r.rapido.monta?.[0] ?? 0).toFixed(1)}`);
    const D = r.dos;
    cumple(D.cuadros > 1000, `${r.f}: Puppy y el más chico van con ellos (${D.cuadros} veces vistos)`);
    cumple(!Object.keys(D.roces).length, `${r.f}: y no se meten en nadie${Object.entries(D.roces).map(([k, [h, x]]) => `\n   ${k}: ${h.toFixed(2)}, a las ${hora(x)}`).join('')}`);
    cumple(D.rapido.anda?.[0] < 5 && (D.rapido.brinca?.[0] ?? 0) < 20 && (D.rapido.juega?.[0] ?? 0) < 8, `${r.f}: ni dan saltos: andando, ${D.rapido.anda?.[0].toFixed(1)} m/s lo más (${D.rapido.anda?.[2]}, ${hora(D.rapido.anda?.[1] ?? 0)}); por la trampilla y las gradas, ${(D.rapido.brinca?.[0] ?? 0).toFixed(1)}`);
    cumple(!D.magia.length, `${r.f}: ni aparecen de golpe${D.magia.map(([q, x, a, z]) => `\n   ${q}, a las ${hora(x)} (${a.toFixed(1)}, ${z.toFixed(1)})`).join('')}`);
    cumple(r.llegan.every(([, , n]) => n === 3), `${r.f}: llegan los tres a la hora: ${r.llegan.map(([q, x, n]) => `${q} ${hora(x).slice(0, 8)}${n < 3 ? ` (solo ${n})` : ''}`).join(', ')}`);
  }
  /** (693) Las de la mala hora de cada mapa: les pasaba por encima. */
  const T = (/** @type {number} */ h, /** @type {number} */ x) => h + x / 3600, MALA = /** @type {Record<string, [number, number, number][]>} */ ({
    '': [[0.28, 0.36, T(7.5, -20)], [0.5, 0.9, T(7.5, -12)], [0.4, 0.5, T(7.5, -30)], [0.15, 0.35, T(8, 705)], [0.4, 0.6, T(8, 751)], [0.5, 0.95, T(8, 757)]],
    reino: [[0.37, 0.87, T(7.5, -47)], [0.26, 0.34, T(7.5, -95)], [0.65, 0.8, T(7.5, -6)], [0.56, 0.71, T(8, 747)], [0.6, 0.78, T(8, 4)]],
    tortuga: [[0.848, 0.99, T(7.5, -32)], [0.698, 0.738, T(8, 240)], [0.533, 0.883, T(7.5, -20)], [0.6, 0.78, T(8, 4)]],
    islas: [[0.28, 0.36, T(7.5, -20)], [0.5, 0.9, T(7.5, -12)], [0.4, 0.6, T(8, 751)], [0.6, 0.78, T(8, 4)]],
    remiendo: [[0.2, 0.7, T(7.5, -44)], [0.24, 0.54, T(7.5, -15)], [0.57, 0.99, T(7.5, -5)], [0.66, 0.7, T(8, 675)], [0.4, 0.62, T(8, 778)]],
  })[process.env.MUNDO ?? ''];
  const COMPRAS = /** @type {[number, number, number?][]} */ ([[0.46, 0.52], [0.62, 0.95], [0.3, 0.9], [0.5, 0.93], .../** @type {[number, number][]} */ (process.env.MUNDO === 'islas' ? [] : [[0, 0]]) /* (904) en las islas lo saludan siempre desde la suya */, ...MALA]), [ellos, solo] = await Promise.all([sube(con.p, COMPRAS), sube(sin.p, COMPRAS.slice(0, 2))]);
  for (const { de, hasta, h, solo, cerca, salto, chueco } of ellos) {
    if (solo) { cumple(hasta < 0.9 && salto < 1.2, `si «Tú» pasa de donde no caben a donde sí (${de.toFixed(3)} a ${hasta.toFixed(3)}), no aparecen de golpe a su lado: lo más que se mueve uno en un cuadro, ${salto.toFixed(2)} m`); continue; }
    cumple(salto < 4, `${h === 7.7 ? '' : `a las ${hora(h * 3600).slice(0, 8)}, `}al subir de ${de} a ${hasta} ninguno salta de un sitio a otro: ${salto.toFixed(2)} m en un cuadro`);
    const c = Object.entries(cerca).sort((x, y) => x[1] - y[1]);
    cumple(c.length > 0 && c[0][1] > 1 && chueco < 0.02, `${h === 7.7 ? '' : `a las ${hora(h * 3600).slice(0, 8)}, `}al subir de ${de} a ${hasta} nadie se roza: ${c.map(([q, x]) => `${q}, ${x.toFixed(2)}`).join('; ')}`);
  }
  // (vida.js: ponTu) Al llegar se quedaba a medio voltear.
  cumple(solo.every((x) => x.chueco < 0.02), `«Tú» acaba de voltearse al llegar: ${solo.map((x) => `${x.hasta}, le faltan ${x.chueco.toFixed(3)} rad`).join('; ')}`);
  await Promise.all([con.cerrar(), sin.cerrar()]);
} finally { await b.close(); s.parar(); }
assert.equal(mal, 0, `${mal} de los tres hermanos no salió como debe`);
console.log('Los tres hermanos: bien');
