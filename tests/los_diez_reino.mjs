// (720) Los diez vecinos del reino contra el calendario de verdad: del 1 de diciembre de 2026 al 31 de diciembre de 2027, cada cuarto de hora, con los tres hermanos y el cachorrito. Que se turnen con los de
// siempre sin llenar la plaza, que las fiestas y los días de sobriedad les ganen, que nadie quede encima de otro, que si su archivo llega tarde nadie salte, y que la fiesta de una meta sea la suya.
// Arma la plaza con las piezas del valle, sin navegador; necesita npm ci --prefix valle3d. Con CAIDA=1 (y navegador): si sus archivos no bajan, se ve la plaza de siempre.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { build } from '../valle3d/mundos.mjs';

/** (831) La misma prueba, para los diez de la montaña tortuga: `MUNDO=tortuga`. `deNavidad`: lo que solo sale con el portal puesto; `una`: lo de la Nochebuena; `comal`: el rato que le gana al ánimo del precio;
 * `meta`: quién no falta en la fiesta de una meta y cuántos de los diez van al menos; `aparte`: los archivos que bajan después. */
const MAPA = process.env.MUNDO === 'tortuga' ? {
  id: 'tortuga', diez: ['cuidadora', 'nidera', 'coralero', 'buza', 'caracolero', 'lanchero', 'redera', 'coquera', 'vidriero', 'surfito'],
  deNavidad: ['cantomar', 'cenamar', 'misamar', 'docemar'], una: ['cenamar', 'misamar', 'docemar'], comal: 'plancha', comparte: ['reparten'], meta: { siempre: ['caracolero'], menos: {}, son: 4 }, tu: 20, huesos: 20, aparte: ['valle-3d-los-diez-tortuga.js'],
} : {
  id: 'reino', diez: ['reina', 'pescalibros', 'ronda', 'aguadora', 'vidriera', 'cantero', 'colmenera', 'heraldo', 'juglar', 'halconera'],
  deNavidad: ['villancico', 'cenareal', 'misareal', 'docereal'], una: ['cenareal', 'misareal', 'docereal'], comal: 'comal', comparte: [], meta: { siempre: ['heraldo', 'reina'], menos: { misareal: ['reina'] }, son: 5 }, tu: 26, huesos: 18, aparte: ['valle-3d-los-diez-reino.js', 'valle-3d-fiestas-reino.js'],
};

if (process.env.CAIDA) {
  const { chromium } = await import('playwright'), { pagina, servidor } = await import('./segunda_base.mjs');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), s = await servidor('anio');
  try {
    // El 24 de diciembre a las 9:35: tocan el vidrio de la vidriera y las galas de Navidad de la montaña.
    const { p, abrir } = await pagina(b, s.url, { width: 700, height: 500, hora: '9.6', dia: '2026-12-22', escala: 1, config: { tresd: '3d', cambios: '9999' } }), mal = /** @type {string[]} */ ([]), pidio = new Set();
    p.setDefaultTimeout(150e3);
    p.on('console', (/** @type {any} */ m) => { if (['error', 'warning'].includes(m.type()) && !/los-diez|fiestas-reino|was preloaded|ERR_FAILED|KHR_|GL Driver/.test(m.text() + m.location().url)) mal.push(m.text()); });
    p.on('pageerror', (/** @type {Error} */ e) => mal.push(e.message));
    await p.route(/valle-3d-(los-diez-reino|fiestas-reino)\.js/, (/** @type {any} */ r) => { pidio.add(r.request().url().match(/los-diez|fiestas/)[0]); return r.abort(); });
    await abrir('/?mundo=reino&valle=3d');
    await p.waitForSelector('html[data-tresd] .escena > .valle-3d', { state: 'attached' });
    for (let i = 0; i < 300 && pidio.size < 2; i++) await p.waitForTimeout(200);
    assert.deepEqual([...pidio].sort(), ['fiestas', 'los-diez'], 'alguno de los dos archivos no se pidió');
    await p.waitForTimeout(3000);
    assert.deepEqual(mal, [], 'sin sus archivos, la app se queja');
    assert.equal(await p.locator('html[data-tresd] .escena > .valle-3d').count(), 1, 'sin sus archivos, se fue el valle');
    console.log('ok   si no bajan los diez del reino ni las galas, la plaza de siempre sigue ahí y nadie se queja');
    await p.close();
    // Y si bajan: cada uno, al tocarlo en un rato suyo, dice quién es; en la portada, en la plaza y en la tele. Sin tarjeta gráfica.
    const { appSinTarjeta, sinTarjeta } = await import('./sin_tarjeta.mjs'), otra = await pagina(b, s.url, { width: 1280, height: 720, hora: 11, dia: '2027-01-14', config: { tresd: '3d', cambios: '9999' } }), q = otra.p;
    q.setDefaultTimeout(150e3); q.on('pageerror', (/** @type {Error} */ e) => mal.push(e.message));
    await q.addInitScript(sinTarjeta); await q.addInitScript(appSinTarjeta);
    await q.goto(`${s.url}/?mundo=reino`);
    await q.waitForSelector('html[data-tresd]', { state: 'attached' });
    /** @type {[string, string[]][]} */
    const RATO = [['anuncio', ['La reina', 'El heraldo', 'La escudera y su caracol', 'El que pesca libros', 'La colmenera']], ['vidrio', ['La vidriera', 'El cantero', 'La aguadora']], ['malabares', ['El juglar']], ['vuelo', ['La halconera']]];
    const dicen = await q.evaluate(async (/** @type {any} */ RATO) => {
      const w = /** @type {any} */ (window), pide = (/** @type {string} */ n) => performance.getEntriesByType('resource').map((e) => e.name).find((x) => x.includes(`/${n}`)) ?? '';
      const { otroDia } = await import(pide('dia-3d.js')), V = await import(w.libroEfectos.moduloDelValle(pide('paisaje-3d.js'))), l = document.createElement('canvas'), f = '2027-01-14', sale = /** @type {any[]} */ ([]);
      let t = 0;
      const v = await V.montar(l, { gl: w.sinTarjeta(l), caja: () => [1920, 1080], hora: 'dia', vista: 'plaza', t: 0, fijo: true, altitud: 0.6, doce: () => 39600 + t, dia: otroDia(f, 11) }), anda = (/** @type {number} */ n) => { for (let i = 0; i < n; i++, t += 0.1) v.cuadro({ t, dt: 0.1, ver: false, altitud: 0.6 }); };
      anda(20); v.ponDia({ ...otroDia(f, 11), turno: 'anuncio', deUna: true });
      for (let i = 0; i < 400 && !v.cabezaDe('La reina'); i++) { await new Promise((r) => setTimeout(r, 100)); anda(2); }
      // Su archivo baja con el rato empezado y entran andando (el heraldo llega unos 7 s después que la reina y pasa por delante de ella). Aquí se mide a cada quien en su puesto: se cambia de rato, y al volver ya están colocados.
      v.ponDia({ ...otroDia(f, 11), turno: 'vuelo', deUna: true }); anda(2);
      for (const vista of ['plaza', 'portada']) {
        v.ve(vista, 0);
        for (const [turno, quienes] of RATO) {
          v.ponDia({ ...otroDia(f, 11), turno, deUna: true }); anda(60);
          for (const n of quienes) { const en = v.cabezaDe(n), baja = vista === 'plaza' ? 40 : 10; sale.push([vista, turno, n, en ? v.toca(en[0], en[1] + baja) : 'no está']); /* en plena cara */ }
        }
      }
      v.destruye();
      return sale;
    }, RATO);
    assert.deepEqual(dicen.filter(([, , n, d]) => n !== d), [], 'al tocarlos no dicen su nombre');
    assert.deepEqual(mal, [], 'con ellos, la app se queja');
    console.log(`ok   los diez dicen su nombre al tocarlos, de cerca y desde la portada (${dicen.length} toques)`);
    await otra.cerrar();
    console.log('OK');
  } finally { await b.close(); s.parar(); }
  process.exit(0);
}

// ── La app, sin navegador ──
/** @type {any} */
const nada = new Proxy(() => nada, { get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada), set: () => true });
/** @type {any} */ (globalThis).document = { createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }), hidden: false, fonts: { status: 'loaded' }, documentElement: { dataset: { mundo: MAPA.id } } };
/** @type {any} */ (globalThis).DE_CORRIDO = true;
const /** @type {any} */ ctx = { localStorage: { getItem: () => null }, document: { documentElement: { style: { setProperty() {} }, dataset: {}, toggleAttribute() {} }, querySelectorAll: () => [], addEventListener() {} }, console };
ctx.window = ctx;
vm.runInNewContext(readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
const C = ctx.libroCielo, { momentoEn } = await import('../app/static/fechas-3d.js'), { conEllos, ratosDe } = await import('../app/static/hermanos-3d.js'), { MOMENTOS } = await import('../app/static/dia-3d.js');
process.env.MUNDO = MAPA.id; // mundos.mjs lo lee al empezar
const { outputFiles } = await build({
  stdin: { contents: "export { vida, CORREN } from './vida.js'; export { hay } from './aparte.js'; export { llegan } from './osos.js'; export * from './guiones-mundo.js'; export { momentos, MOMENTO } from './momentos.js'; export { DIARIO } from './guiones.js'; export { aire } from './camina.js';", resolveDir: new URL('../valle3d/fuente', import.meta.url).pathname },
  write: false, bundle: true, format: 'esm', target: 'es2022', platform: 'node', logLevel: 'error',
});
const R = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`), diez = R.hay('los-diez'), pel = R.hay('peluche'), { ratoMundo, MOMENTO_MUNDO } = diez;
const DIEZ = MAPA.diez, OCHO = ['panadera', 'abuela', 'cartero', 'maestra', 'globero', 'musico', 'osezna', 'osezno'], RATOS = Object.keys(MOMENTO_MUNDO);
const NO_CUENTAN = ['guia', 'camisita', 'chiquitin', 'tu', 'peluche', 'pescador'], CABEZA = 2, FUENTE = [-45.6, 104.2], ok = (/** @type {string} */ q) => console.log(`ok   ${q}`);
assert.deepEqual(Object.keys(diez.anchos).sort(), [...DIEZ].sort());

// ── Las fechas ──
const DIAS = Array.from({ length: 396 }, (_, k) => new Date(Date.UTC(2026, 11, 1 + k)).toISOString().slice(0, 10)), HORAS = Array.from({ length: 96 }, (_, i) => i / 4);
/** Los días callados, como dia-3d.js: galaDelDia. @param {string} f */
const gala = (f) => { const d = Math.round((Date.parse(`${C.pascua(+f.slice(0, 4))}T12:00:00Z`) - Date.parse(`${f}T12:00:00Z`)) / 864e5); return d === 2 || d === 3 ? 'calla' : /-11-0[12]$/.test(f) ? 'difuntos' : ''; };
const epoca = (/** @type {string} */ f) => f.slice(5) >= '12-01' || f.slice(5) <= '01-06', ratosHoy = new Map();
const datos = (/** @type {string} */ f, /** @type {number} */ h, turno = '') => {
  if (!ratosHoy.has(f)) ratosHoy.set(f, ratosDe(C, f, {}, MAPA.id));
  return { turno: turno || conEllos(momentoEn(C, f, h), ratosHoy.get(f), h, MAPA.id), hora: h, hoy: f, escuela: C.escuela(f), navidad: epoca(f), gala: gala(f) };
};
const deSiempre = (/** @type {string} */ turno) => (turno === 'cocina' ? 'cocina' : R.MOMENTO[turno] ?? R.DIARIO[turno] ?? '');

// ── Quién está en la plaza en cada rato ──
const nuevos = (/** @type {string} */ hoy, conDiez = true) => {
  const g = R.vida(); g.crecen(hoy); R.llegan(diez.visten); R.llegan(pel.visten);
  const m = R.momentos(g, false, (/** @type {number} */ t) => 36000 + t, () => ({ hoy, hora: 10, s: 0 })); if (conDiez) m.suma(diez); m.suma(pel);
  return [g, m];
};
const [g, m] = nuevos('2026-12-09'), vistos = new Map();
/** Cuánto mide de lado a lado lo que va en la cabeza: los bigotes y la boca que se mueven son chiquitos; un gorro, no. @param {any} o */
const ancho = (o) => { let a = 0; o.traverse((/** @type {any} */ h) => { if (h.geometry) { h.geometry.computeBoundingBox(); const b = h.geometry.boundingBox; a = Math.max(a, b.max.x - b.min.x); } }); return a; };
/** Quién se ve en un rato ya empezado, y dónde. @param {string} k @param {boolean} navidad */
function enPlaza(k, navidad) {
  const clave = `${k} ${navidad}`; if (vistos.has(clave)) return vistos.get(clave);
  m.pon('', true, '', navidad); m.pon(k, true, '', navidad);
  for (const t of [40, 40.03, 40.06]) { m.mueve(t); g.anima(t, [0, 0], false, null); m.remata(t); }
  g.grupo.updateMatrixWorld(true);
  const l = g.todos.filter((/** @type {any} */ s) => s.obj.visible && !NO_CUENTAN.includes(s.quien)).map((/** @type {any} */ s) => ({ quien: s.quien, x: s.obj.position.x, y: s.obj.position.y, z: s.obj.position.z, encima: s.huesos[CABEZA].children.filter((/** @type {any} */ o) => !o.isBone && o.visible && ancho(o) > 24).length }));
  vistos.set(clave, l); return l;
}
const lista = (/** @type {any[]} */ l) => l.map((s) => s.quien).join(', ');

// 1. No hay más osos que antes de que llegaran, y a ninguno de los de siempre se le echa de menos medio día.
{
  const veces = /** @type {Record<string, number>} */ ({}), van = Object.fromEntries(OCHO.map((o) => [o, 0])), comparados = new Set(), sale = Object.fromEntries(DIEZ.map((o) => [o, new Set()]));
  const faltan = Object.fromEntries(OCHO.map((o) => [o, 0]));
  let antes = '', mas = -9;
  for (const f of DIAS) {
    const hubo = new Set([...HORAS, 23.9].map((h) => ratoMundo(datos(f, h))).filter(Boolean));
    for (const h of HORAS.filter((x) => x >= 4.5 && x < 22)) {
      const d = datos(f, h), r = ratoMundo(d), pasa = `${f} ${r || d.turno}`;
      if (pasa === antes) continue; // el mismo rato, que sigue
      antes = pasa;
      if (!r) { for (const o of OCHO) van[o] = 0; continue; }
      const ahora = enPlaza(r, d.navidad), clave = `${r} por ${deSiempre(d.turno) || 'la plaza'} ${d.navidad}`;
      for (const s of ahora) if (sale[s.quien]) sale[s.quien].add(r);
      if (!comparados.has(clave)) {
        comparados.add(clave);
        const hoyHay = enPlaza(deSiempre(d.turno), d.navidad); mas = Math.max(mas, ahora.length - hoyHay.length);
        assert.ok(ahora.length <= Math.max(9, hoyHay.length), `${clave}: ${ahora.length} osos (${lista(ahora)}) y antes había ${hoyHay.length} (${lista(hoyHay)})`);
        assert.ok(ahora.some((/** @type {any} */ s) => DIEZ.includes(s.quien)) && ahora.some((/** @type {any} */ s) => OCHO.includes(s.quien)), `${r}: ${lista(ahora)}`);
      }
      for (const o of OCHO) { van[o] = ahora.some((/** @type {any} */ s) => s.quien === o) ? 0 : van[o] + 1; faltan[o] = Math.max(faltan[o], van[o]); }
    }
    for (const r of hubo) veces[r] = (veces[r] ?? 0) + 1;
  }
  const UNA = new Set(MAPA.una); // la Nochebuena, dos veces en trece meses
  for (const r of RATOS) assert.ok(veces[r] >= (UNA.has(r) ? 2 : 6), `«${r}» sale ${veces[r] ?? 0} días en trece meses`);
  for (const q of DIEZ) assert.ok(sale[q].size >= 4, `${q} solo sale en ${[...sale[q]]}`);
  for (const [q, x] of Object.entries(faltan)) assert.ok(x <= (q === 'globero' ? 40 : 12), `${q} lleva ${x} ratos sin salir`); // (el de los globos sale los domingos y en sus visitas: así se aprobó)
  ok(`en ${comparados.size} cambios de rato, ${mas > 0 ? `hasta ${mas} más` : 'ninguno más'} que antes y nunca más de nueve; ratos seguidos sin salir, ${Object.entries(faltan).map(([q, x]) => `${q} ${x}`).join(', ')}: ${Object.entries(veces).map(([k, n]) => `${k} ${n}`).join(' · ')}`);
}

// 2. En una fiesta, en una fecha de la familia o con el precio movido manda lo de siempre; y en los días de sobriedad, nada de esto.
{
  const CORRIENTES = new Set(['alba', 'amanece', 'manana', 'mananaLibre', 'mercado', 'misa', 'tortillas', 'salida', 'siesta', 'tarde', 'vuelta', 'pupusas', 'fresca', 'tp-lluvia', 'posada', 'nb-cena', 'nb-misa', 'nb-doce', 'arribaCartas', 'comen', 'siestaTres', ...MAPA.comparte]), fechas = new Set();
  for (const f of DIAS) for (const h of HORAS) { const d = datos(f, h); if (d.turno && !CORRIENTES.has(d.turno)) { fechas.add(d.turno); assert.equal(ratoMundo(d), '', `${f} ${h}: «${d.turno}» pierde contra un rato de los diez`); } }
  for (const turno of ['cumple', 'palmas', 'inaugura', 'voceador', 'capsula', 'meta', 'cocina']) assert.equal(ratoMundo(datos('2027-03-10', 10, turno)), '');
  for (const animo of ['sube', 'baja']) { assert.equal(ratoMundo({ ...datos('2027-03-10', 15.5), animo }), '', 'el ánimo del precio sigue mandando'); assert.equal(ratoMundo({ ...datos('2027-03-10', 12, 'pupusas'), animo }), MAPA.comal); }
  const callados = DIAS.filter(gala);
  assert.equal(callados.length, 4);
  for (const f of callados) for (const h of HORAS) assert.equal(ratoMundo(datos(f, h)), '', `${f} ${h}`);
  ok(`${fechas.size} momentos con fecha, el ánimo del precio y la cocina del cachorrito les ganan, y en ${callados.length} días de sobriedad no sale ninguno`);
}

// 3. Un solo sombrero, la fuente libre y cada oso con sus huesos.
{
  let cerca = Infinity;
  for (const k of RATOS) for (const nav of [false, true]) for (const s of enPlaza(k, nav)) {
    if (!DIEZ.includes(s.quien)) continue;
    assert.equal(s.encima, 0, `${k}: ${s.quien} lleva otra cosa en la cabeza`);
    const l = Math.hypot(s.x - FUENTE[0], s.z - FUENTE[1]);
    if (s.y < 4.5) { cerca = Math.min(cerca, l); assert.ok(l >= 3, `${k}: ${s.quien} está a ${l.toFixed(1)} m del centro de la fuente`); }
  }
  // Los de la tortuga llevan dos de más, para lo que cuelga y para lo que se les mueve en la mano; la redera, otro para su red; y el osezno de allá, uno para los anteojitos que lleva en la frente.
  // (691) «Tú» lleva aparte lo de su traje: la vara, el libro (dos tapas y una hoja) y sus cuatro chispas.
  for (const s of g.todos) if (s.quien !== 'peluche') assert.equal(s.huesos.length, s.quien === 'tu' ? MAPA.tu : DIEZ.includes(s.quien) ? MAPA.huesos + (s.quien === 'redera' ? 1 : 0) : 18 + (MAPA.id === 'tortuga' && s.quien === 'osezno' ? 1 : 0), s.quien);
  ok(`ninguno lleva dos cosas en la cabeza, el que más se acerca a la fuente queda a ${cerca.toFixed(1)} m y todos tienen sus huesos`);
}

// 4. En cada rato, dos minutos seguidos y con el cachorrito en la plaza: nadie se roza. Y si el archivo de los diez llega con el rato empezado, entran sin que nadie salte.
{
  let peor = Infinity, justo = '', salto = 0, sentado = 0;
  for (const k of RATOS) for (const nav of [false, true]) {
    if (!nav && MAPA.deNavidad.includes(k)) continue;
    const hoy = nav ? '2026-12-09' : '2027-02-03', dice = `${k}${nav ? ' en diciembre' : ''}`;
    for (const tarde of [false, true]) {
      const [g1, m1] = nuevos(hoy, !tarde), antes = new Map(), dt = tarde ? 1 / 30 : 0.1; let hay = 0;
      m1.pon(tarde ? '' : k, true, '', nav);
      for (let n = 0; n * dt < (tarde ? 40 : 90); n++) {
        const t = n * dt;
        if (tarde && n === 150) { m1.suma(diez); m1.pon(k, false, '', nav); }
        m1.mueve(t); g1.anima(t, [0, 0], false, null); m1.remata(t);
        const ven = g1.todos.filter((/** @type {any} */ s) => s.obj.visible && !['guia', 'camisita', 'chiquitin', 'tu'].includes(s.quien)); hay = Math.max(hay, ven.filter((/** @type {any} */ s) => DIEZ.includes(s.quien)).length);
        if (tarde) {
          for (const s of ven) { const p = s.obj.position.toArray(), l = antes.get(s) ?? []; if (l.length === 2 && n > 148 && p[2] > 95) { const d = Math.hypot(...p.map((/** @type {number} */ v, /** @type {number} */ i) => v - 2 * l[1][i] + l[0][i])); salto = Math.max(salto, d); assert.ok(d < 0.3, `${dice}: al llegar tarde, ${s.quien} salta ${d.toFixed(2)} m a los ${(t - 5).toFixed(2)} s`); } antes.set(s, [...l, p].slice(-2)); }
          for (const s of antes.keys()) if (!ven.includes(s)) antes.delete(s);
        } else if (n % 2 === 0) for (const [i, a] of ven.entries()) for (const b of ven.slice(i + 1)) {
          if (!DIEZ.includes(a.quien) && !DIEZ.includes(b.quien) && a.quien !== 'peluche' && b.quien !== 'peluche') continue;
          if (n === 200 && (a.quien === 'peluche' || b.quien === 'peluche')) sentado++;
          const p = a.obj.position, q = b.obj.position; if (Math.abs(p.y - q.y) > 2.4) continue;
          const l = Math.hypot(p.x - q.x, p.z - q.z) - R.aire(a, b); if (l < peor) { peor = l; justo = `${a.quien} y ${b.quien}, ${dice}`; }
          assert.ok(l > -0.6, `${dice}: ${a.quien} y ${b.quien} se rozan a los ${t.toFixed(0)} s (${l.toFixed(2)} m)`);
        }
      }
      assert.ok(hay >= 3, `${dice}${tarde ? ', con su archivo tarde' : ''}: salen ${hay} de los diez`);
    }
  }
  assert.ok(sentado, 'el cachorrito no sale en ningún rato');
  ok(`en los ${RATOS.length} ratos nadie se roza (lo más justo, ${justo}: ${peor.toFixed(2)} m), y si llegan tarde nadie salta (lo peor, ${(salto * 100).toFixed(0)} cm)`);
}

// 5. La fiesta de una meta, de las tres clases, desde cada rato: la hacen ellos, y a nadie se le encima otro mientras corren a su sitio.
{
  let menos = 99, mas = 0, n = 0;
  for (const k of RATOS) for (const nav of [false, true]) for (const cual of ['etapa', 'principal', 'campamento']) {
    if (!nav && MAPA.deNavidad.includes(k)) continue;
    const [g1, m1] = nuevos(nav ? '2026-12-09' : '2027-02-03');
    m1.pon(k, true, '', nav); for (let t = 0; t < 20; t += 0.2) { m1.mueve(t); g1.anima(t, [0, 0], false, null); m1.remata(t); }
    m1.pon('meta', false, cual, nav);
    const suyos = new Set();
    for (let t = 20; t < 32; t += 0.1) { m1.mueve(t); g1.anima(t, [0, 0], false, null); m1.remata(t); if (t > 24) for (const s of g1.todos) if (s.obj.visible && DIEZ.includes(s.quien)) suyos.add(s.quien); }
    for (const q of MAPA.meta.menos[/** @type {'misareal'} */ (k)] ?? MAPA.meta.siempre) assert.ok(suyos.size >= MAPA.meta.son && suyos.has(q), `meta (${cual}) desde ${k}: falta ${q}; están ${[...suyos]}`);
    menos = Math.min(menos, suyos.size); mas = Math.max(mas, suyos.size); n++;
  }
  ok(`en ${n} fiestas de meta, desde cada rato, salen de ${menos} a ${mas} de los diez, ${MAPA.id === 'reino' ? 'siempre con la reina y, menos en la misa del gallo, con el heraldo' : `siempre con ${MAPA.meta.siempre}`}`);
}

// 6. Cada rato tiene su cartel, y ningún nombre tapa uno de siempre.
for (const k of RATOS) {
  assert.ok(!(k in R.MOMENTO) && !Object.values({ ...R.MOMENTO, ...R.DIARIO }).includes(k), `«${k}» ya era un momento`);
  const [titulo, dice] = /** @type {any} */ (MOMENTOS)[k] ?? []; assert.ok(titulo && dice && titulo.length <= 28 && dice.length <= 110, `«${k}»: ${titulo} · ${dice}`);
}
ok('cada rato tiene su cartel, y ninguno se llama como otro momento');

// 7. El valle les presta a sus archivos todo lo que piden.
{
  const lee = (/** @type {string} */ f) => readFileSync(new URL(`../app/static/${f}`, import.meta.url), 'utf8'), valle = lee(`valle-3d-${MAPA.id}.js`);
  const presta = valle.match(/\{(?:"?[\w./-]+"?:\(\)=>\(\{[^{}]*\}\),?)*three:\(\)=>\(\{[^{}]*\}\)(?:,"?[\w./-]+"?:\(\)=>\(\{[^{}]*\}\))*\}/)?.[0] ?? '';
  for (const f of MAPA.aparte) {
    const pide = new Set([...lee(f).matchAll(/require\("([^"]+)"\)/g)].map((q) => q[1]));
    assert.ok(pide.size > 1, `no se lee qué pide ${f}`);
    for (const q of pide) assert.ok(presta.includes(`"${q}":()=>({`) || presta.includes(`${q}:()=>({`), `el valle no presta «${q}» a ${f}`);
  }
  ok(`el valle presta todo lo que piden ${MAPA.aparte.length > 1 ? 'el archivo de los diez y el de las galas' : 'el archivo de los diez'}`);
}
console.log('OK');
