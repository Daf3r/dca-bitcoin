// (666) Los diez del mundo remendado contra el calendario de verdad: del 1 de diciembre de 2026 al 31 de diciembre de 2027, cada media hora. Que se turnen con los vecinos sin
// llenar la plaza ni dejar a nadie fuera todo el día, que las fiestas y los días de sobriedad les ganen, y que en los otros mapas no exista nada de esto (los del reino tienen su prueba: los_diez_reino.mjs). Arma la plaza con las
// piezas del valle, sin navegador; necesita npm ci --prefix valle3d. Con CAIDA=1 (y navegador): si su archivo no baja, se ve la plaza de siempre.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { build } from '../valle3d/mundos.mjs';

if (process.env.CAIDA) {
  const { chromium } = await import('playwright'), { pagina, servidor } = await import('./segunda_base.mjs');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), s = await servidor('anio');
  try {
    // Un martes a las 9:35: en este mundo toca la clase del inventor.
    const { p, abrir } = await pagina(b, s.url, { width: 700, height: 500, hora: '9.6', dia: '2026-03-10', escala: 1, config: { tresd: '3d', cambios: '9999' } }), mal = /** @type {string[]} */ ([]);
    p.setDefaultTimeout(150e3);
    p.on('console', (/** @type {any} */ m) => { if (['error', 'warning'].includes(m.type()) && !/los-diez|ERR_FAILED|KHR_|GL Driver/.test(m.text() + m.location().url)) mal.push(m.text()); });
    p.on('pageerror', (/** @type {Error} */ e) => mal.push(e.message));
    let pidio = 0;
    await p.route(/valle-3d-los-diez\.js/, (/** @type {any} */ r) => { pidio++; return r.abort(); });
    await abrir('/?mundo=remiendo&valle=3d');
    await p.waitForSelector('html[data-tresd] .escena > .valle-3d', { state: 'attached' });
    for (let i = 0; i < 300 && !pidio; i++) await p.waitForTimeout(200);
    assert.ok(pidio, 'nadie pidió el archivo de los diez');
    await p.waitForTimeout(3000);
    assert.deepEqual(mal, [], 'sin su archivo, la app se queja');
    assert.equal(await p.locator('html[data-tresd] .escena > .valle-3d').count(), 1, 'sin su archivo, se fue el valle');
    console.log('ok   si el archivo de los diez no baja, la plaza de siempre sigue ahí y nadie se queja\nOK');
  } finally { await b.close(); s.parar(); }
  process.exit(0);
}

// ── La app, sin navegador ──
/** @type {any} */
const nada = new Proxy(() => nada, { get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada), set: () => true });
/** @type {any} */ (globalThis).document = { createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }), hidden: false, fonts: { status: 'loaded' } };
const /** @type {any} */ ctx = { localStorage: { getItem: () => null }, document: { documentElement: { style: { setProperty() {} }, dataset: {}, toggleAttribute() {} }, querySelectorAll: () => [], addEventListener() {} }, console };
ctx.window = ctx;
vm.runInNewContext(readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
const C = ctx.libroCielo, { momentoEn } = await import('../app/static/fechas-3d.js');
/** Las piezas de un mundo. @param {string} mundo */
const piezas = async (mundo) => {
  process.env.MUNDO = mundo; // mundos.mjs lo lee al empezar
  const { outputFiles } = await build({
    stdin: { contents: "export { vida } from './vida.js'; export { hay } from './aparte.js'; export { llegan } from './osos.js'; export * from './guiones-mundo.js'; export { momentos, MOMENTO } from './momentos.js'; export { DIARIO } from './guiones.js'; export { camino } from './terreno.js'; export { tren } from './tren.js'; export { aire } from './camina.js';", resolveDir: new URL('../valle3d/fuente', import.meta.url).pathname },
    write: false, bundle: true, format: 'esm', target: 'es2022', platform: 'node', logLevel: 'error',
  });
  return import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`);
};
const [R, V, O] = await Promise.all(['remiendo', '', 'reino'].map(piezas)), diez = R.hay('los-diez');
const DIEZ = ['garras', 'inventor', 'disfraz', 'escudo', 'trepa', 'rey', 'hechicero', 'visor', 'martillo', 'armadura'], OCHO = ['panadera', 'abuela', 'cartero', 'maestra', 'globero', 'musico', 'osezna', 'osezno'];
const NO_CUENTAN = ['guia', 'camisita', 'chiquitin', 'tu'], CABEZA = 2, ok = (/** @type {string} */ q) => console.log(`ok   ${q}`);

// ── Las fechas ──
const DIAS = Array.from({ length: 396 }, (_, k) => new Date(Date.UTC(2026, 11, 1 + k)).toISOString().slice(0, 10)), HORAS = Array.from({ length: 48 }, (_, i) => i / 2);
/** Los días callados, como dia-3d.js: galaDelDia. @param {string} f */
const gala = (f) => { const d = Math.round((Date.parse(`${C.pascua(+f.slice(0, 4))}T12:00:00Z`) - Date.parse(`${f}T12:00:00Z`)) / 864e5); return d === 2 || d === 3 ? 'calla' : /-11-0[12]$/.test(f) ? 'difuntos' : ''; };
const epoca = (/** @type {string} */ f) => f.slice(5) >= '12-01' || f.slice(5) <= '01-06';
const datos = (/** @type {string} */ f, /** @type {number} */ h, turno = momentoEn(C, f, h)) => ({ turno, hora: h, hoy: f, escuela: C.escuela(f), navidad: epoca(f), gala: gala(f) });
const deSiempre = (/** @type {string} */ turno) => R.MOMENTO[turno] ?? R.DIARIO[turno] ?? '';

// ── Quién está en la plaza en cada rato ──
const g = R.vida(); g.crecen('2026-12-25'); R.llegan(diez.visten);
const m = R.momentos(g, false, (/** @type {number} */ t) => 36000 + t, () => ({ hoy: '2026-12-09', hora: 10, s: 0 })); m.suma(diez);
const vistos = new Map();
/** Quién se ve en un rato ya empezado, y dónde. @param {string} k @param {boolean} navidad */
function enPlaza(k, navidad) {
  const clave = `${k} ${navidad}`; if (vistos.has(clave)) return vistos.get(clave);
  m.pon('', true, '', navidad); m.pon(k, true, '', navidad);
  for (const t of [40, 40.03, 40.06]) { m.mueve(t); g.anima(t, [0, 0], false, null); m.remata(t); }
  g.grupo.updateMatrixWorld(true);
  const l = g.todos.filter((/** @type {any} */ s) => s.obj.visible && !NO_CUENTAN.includes(s.quien)).map((/** @type {any} */ s) => ({ quien: s.quien.replace('rey-trono', 'rey'), x: s.obj.position.x, y: s.obj.position.y, z: s.obj.position.z, encima: s.huesos[CABEZA].children.filter((/** @type {any} */ o) => !o.isBone && o.visible).length }));
  vistos.set(clave, l); return l;
}
const RATOS = Object.keys(R.MOMENTO_MUNDO), lista = (/** @type {any[]} */ l) => l.map((s) => s.quien).join(', ');

// 1 y 2. En los días corrientes no hay más osos que hoy, y a ninguno de los ocho se le echa de menos más de dos ratos seguidos.
{
  const veces = /** @type {Record<string, number>} */ ({}), van = Object.fromEntries(OCHO.map((o) => [o, 0])), comparados = new Set();
  let peor = 0, antes = '';
  for (const f of DIAS) {
    const hubo = new Set();
    for (const h of HORAS.filter((x) => x >= 4.5 && x < 22)) {
      const d = datos(f, h), r = R.ratoMundo(d), pasa = `${f} ${r || d.turno}`;
      if (r) hubo.add(r);
      if (pasa === antes) continue; // el mismo rato, que sigue
      antes = pasa;
      if (!r) { for (const o of OCHO) van[o] = 0; continue; }
      const ahora = enPlaza(r, d.navidad), clave = `${r} por ${deSiempre(d.turno) || 'la plaza'} ${d.navidad}`;
      if (!comparados.has(clave)) {
        comparados.add(clave);
        const hoyHay = enPlaza(deSiempre(d.turno), d.navidad);
        assert.ok(ahora.length <= hoyHay.length + (['siesta', 'fresca'].includes(r) ? 2 : 0), `${clave}: ${ahora.length} osos (${lista(ahora)}) y hoy hay ${hoyHay.length} (${lista(hoyHay)})`);
        assert.ok(ahora.some((/** @type {any} */ s) => DIEZ.includes(s.quien)), `${r}: no sale ninguno de los diez`);
      }
      for (const o of OCHO) { van[o] = ahora.some((/** @type {any} */ s) => s.quien === o) ? 0 : van[o] + 1; peor = Math.max(peor, van[o]); assert.ok(van[o] <= 2, `${f} ${r}: ${o} lleva ${van[o]} ratos sin salir`); }
    }
    for (const r of hubo) veces[r] = (veces[r] ?? 0) + 1;
  }
  for (const r of RATOS) if (r !== 'trueno') assert.ok(veces[r] > 20, `«${r}» sale ${veces[r] ?? 0} días en trece meses`);
  ok(`en ${comparados.size} cambios de rato no hay más osos que hoy, y nadie falta más de ${peor} seguidos: ${Object.entries(veces).map(([k, n]) => `${k} ${n}`).join(' · ')}`);
}

// 3. En una fiesta o en una fecha de la familia manda lo de siempre.
{
  const CORRIENTES = new Set(['alba', 'amanece', 'manana', 'mananaLibre', 'tortillas', 'salida', 'siesta', 'tarde', 'vuelta', 'pupusas', 'fresca', 'tp-lluvia']), fechas = new Set();
  for (const f of DIAS) for (const h of HORAS) { const d = datos(f, h); if (d.turno && !CORRIENTES.has(d.turno)) { fechas.add(d.turno); assert.equal(R.ratoMundo(d), '', `${f} ${h}: «${d.turno}» pierde contra un rato de los diez`); } }
  for (const turno of ['cumple', 'palmas', 'inaugura', 'voceador', 'capsula', 'meta']) assert.equal(R.ratoMundo(datos('2027-03-10', 10, turno)), '');
  for (const animo of ['sube', 'baja']) assert.equal(R.ratoMundo({ ...datos('2027-03-10', 15.5), animo }), '', 'el ánimo del precio sigue mandando');
  ok(`${fechas.size} momentos con fecha le ganan a los diez, y también el ánimo del precio`);
}

// 4. Jueves y Viernes Santo y difuntos: nada de esto, tampoco en el tren ni en la montaña.
{
  const callados = DIAS.filter(gala);
  assert.equal(callados.length, 4);
  for (const f of callados) for (let h = 0; h < 24; h += 0.25) { const d = datos(f, h); assert.equal(R.ratoMundo(d), '', `${f} ${h}`); assert.equal(diez.oficioDe(d, h), '', `${f} ${h}: alguien trabaja`); }
  const dia = (/** @type {string} */ f, /** @type {number} */ h, otro = {}) => diez.oficioDe({ ...datos(f, h), ...otro }, h);
  assert.deepEqual([dia('2027-03-09', 6.5), dia('2027-03-09', 8), dia('2027-03-13', 8), dia('2027-03-09', 21), dia('2027-03-09', 6.5, { visita: { anden: 'llega' } }), dia('2027-03-09', 21, { tiempo: { lluvia: 1 } })], ['tren', 'taller', '', 'palma', '', '']);
  ok(`en ${callados.length} días de sobriedad no trabaja ni juega ninguno; los demás, el tren, el taller entre semana y la palma, sin lluvia ni visitas`);
}

// En la montaña, «Tú» (7.6 m, de unos 2.6 a cada lado) pasa por el camino sin toparse con ninguno, tampoco mientras llegan: si se acerca, se van. Y nadie está en dos sitios a la vez.
{
  const tr = { userData: /** @type {any} */ ({ averiaEn() {}, chimenea: { add() {}, remove() {} } }) }, ofi = diez.oficios(tr); let libre = Infinity, t = 100, cedidos = 0;
  for (const [q, [x0, y0, z0]] of Object.entries(diez.TRABAJO)) {
    const lejos = R.camino.map((/** @type {any} */ n) => n.p).filter((/** @type {any} */ p) => Math.hypot(p.x - x0, p.y - y0, p.z - z0) >= diez.CEDE);
    for (let k = 0; k <= 1.001; k += 0.02) {
      t += 0.1; ofi.mueve(t, { h: 8, dia: { oficio: q, avance: k }, deUna: false }); ofi.grupo.updateMatrixWorld(true);
      ofi.grupo.traverseVisible((/** @type {any} */ o) => { for (const b of o.isSkinnedMesh ? o.skeleton.bones : []) { const [x, y, z] = b.matrixWorld.elements.slice(12, 15); for (const p of lejos) if (y > p.y - 0.5 && y < p.y + 7.8) libre = Math.min(libre, Math.hypot(p.x - x, p.z - z)); } });
    }
    for (const n of R.camino) { t += 0.1; ofi.mueve(t, { h: 8, dia: { oficio: q }, deUna: true, tu: n.p }); if (!lejos.includes(n.p)) { cedidos++; assert.ok(ofi.grupo.children.every((/** @type {any} */ o) => !o.visible), `${q}: no le deja el paso a «Tú»`); } }
  }
  assert.ok(cedidos > 10 && libre > 3, `«Tú» pasa a ${libre.toFixed(2)} m de quien trabaja en la montaña`);
  const EN = { tren: 'armadura', taller: 'trepa', palma: 'hechicero' };
  for (const f of DIAS) for (const h of [6.5, 7, 7.5, 8, 8.5, 20, 20.5, 21, 21.5]) { const d = datos(f, h), q = /** @type {keyof typeof EN | ''} */ (diez.oficioDe(d, h)); if (q) assert.ok(!enPlaza(R.ratoMundo(d) || deSiempre(d.turno), d.navidad).some((/** @type {any} */ s) => s.quien === EN[q]), `${f} ${h}: ${EN[q]} está en la plaza y en ${q}`); }
  ok(`en la montaña, «Tú» no pasa a menos de ${libre.toFixed(1)} m de nadie: le dejan el paso; y nadie está en dos sitios a la vez`);
}

// La avería del tren, entera y cuadro por cuadro: el tren se para, nadie da un salto, y al terminar no queda nada suelto.
{
  // Mientras no llega el archivo del tren, no hay chimenea que enderezar, y nada se cae.
  { const sin = R.tren(), nadie = diez.oficios(sin); for (let t = 70; t < 140; t++) { nadie.mueve(t, { h: 6.5, dia: datos('2027-03-09', 6.5), deUna: false }); sin.userData.mueve(t); } assert.equal(nadie.grupo.children.length, 0); }
  const tr = R.tren(R.hay('tren-vestido')), ofi = diez.oficios(tr), dibujos = tr.children[0].children.length, antes = new Map(), dia = { oficio: undefined, ...datos('2027-03-09', 6.5) }, vistos2 = new Set();
  let salto = 0, para = 0, tuerce = 0, humoNegro = 1, xMaquina = NaN, junta = Infinity;
  for (let n = 0; n < 30 * 175; n++) {
    const t = 70 + n / 30;
    ofi.mueve(t, { h: 6.5 + t / 36e3, dia: n < 30 * 60 ? dia : { ...dia, turno: 'x' }, deUna: false }); // al rato ya no son las 6:30: la avería sigue hasta el final
    tr.userData.para(t, null, false); tr.userData.mueve(t);
    const [g] = tr.children, [chimenea] = g.children.slice(dibujos), { array: humo } = tr.userData.taller.humo.instanceMatrix;
    if (g.visible) { if (Math.abs(g.position.x - xMaquina) < 1e-4) para++; xMaquina = g.position.x; }
    if (chimenea) tuerce = Math.max(tuerce, -chimenea.rotation.z);
    for (let i = 0; i < humo.length; i += 16) if (humo[i]) humoNegro = Math.min(humoNegro, humo[i + 6]); // qué tan blanca es cada bocanada (humareda.js)
    const osos = ofi.grupo.children.filter((/** @type {any} */ o) => o.visible);
    for (const o of osos) { vistos2.add(o); const p = o.position.toArray(), l = antes.get(o) ?? []; if (l.length === 2) salto = Math.max(salto, Math.hypot(...p.map((/** @type {number} */ v, /** @type {number} */ i) => v - 2 * l[1][i] + l[0][i]))); antes.set(o, [...l, p].slice(-2)); }
    for (const o of antes.keys()) if (!osos.includes(o)) antes.delete(o);
    if (osos.length === 2) junta = Math.min(junta, osos[0].position.distanceTo(osos[1].position));
  }
  assert.ok(vistos2.size === 2 && para / 30 > 5 && tuerce > 0.4 && humoNegro < 0.5, `la avería no salió entera: ${vistos2.size} osos, ${(para / 30).toFixed(1)} s parado, ${tuerce.toFixed(2)} de chimenea, humo ${humoNegro.toFixed(2)}`);
  assert.ok(salto < 0.1 && junta > 1.5, `alguien da un salto de ${salto.toFixed(2)} m o quedan a ${junta.toFixed(1)} m`);
  assert.ok(!ofi.grupo.children.length && tr.children[0].children.length === dibujos, 'al irse el tren queda algo suelto');
  ok(`la avería del tren: parado ${(para / 30).toFixed(1)} s, nadie salta (lo peor, ${(salto * 100).toFixed(0)} cm) y al final no queda nada suelto`);
}

// 5 y 6. Un solo sombrero, y la fuente libre.
{
  const FUENTE = [-45.6, 104.2]; let cerca = Infinity;
  for (const k of [...RATOS, 'siesta', 'fresca']) for (const nav of [false, true]) for (const s of enPlaza(k, nav)) {
    if (!DIEZ.includes(s.quien)) continue;
    assert.equal(s.encima, 0, `${k}: ${s.quien} lleva otra cosa en la cabeza`);
    const l = Math.hypot(s.x - FUENTE[0], s.z - FUENTE[1]);
    if (s.y < 4.5) { cerca = Math.min(cerca, l); assert.ok(l >= 3, `${k}: ${s.quien} está a ${l.toFixed(1)} m del centro de la fuente`); }
  }
  ok(`ninguno lleva dos cosas en la cabeza y el que más se acerca a la fuente queda a ${cerca.toFixed(1)} m`);
}

// 9. (669) Las fechas del pueblo: quién va a cada una, sin rozarse con nadie en dos minutos, con un solo sombrero y lejos de la fuente; y si su archivo llega con la fiesta empezada, entran sin que nadie salte.
{
  /** Quién va a cada fiesta, como lo aprobó el dueño. `en`, el turno y el día: hay fechas que comparten escena y no gente. */
  const VAN = /** @type {[string, string, string, string][]} */ ([
    ['posada', 'posada', '2026-12-09', 'trepa'], ['tamales', 'nb-tamales', '2026-12-24', 'cuernos inventor'], ['cena', 'nb-cena', '2026-12-24', 'rey trepa'], ['estrena', 'n25-estrena', '2026-12-25', 'armadura'], ['limpia', 'f31-limpia', '2026-12-31', 'armadura garras'],
    ['limpia', 'e1-barre', '2027-01-01', 'garras'], ['finde', 'f31-doce', '2026-12-31', 'escudo hechicero martillo'], ['genesis', 'genesis', '2027-01-03', 'visor'], ['guarda', 'e6-guarda', '2027-01-06', 'inventor'], ['abuelos', 'abuelos', '2027-01-17', 'escudo'],
    ['amistad', 'amistad', '2027-02-14', 'cuernos'], ['boda', 'vi-boda', '2027-02-27', 'hechicero'], ['ramos', 'sr-ramos', '2027-03-21', 'trepa'], ['silencio', 'ss-silencio', '2027-03-26', 'escudo'], ['lectura', 'lectura', '2027-04-23', 'hechicero'], ['cruz', 'cruz', '2027-05-03', 'martillo'],
    ['mananitas', 'm10-flores', '2027-05-10', 'garras'], ['pizza', 'pizza', '2027-05-22', 'cuernos'], ['padre', 'p17-hombros', '2027-06-17', 'martillo'], ['arbol', 'arbol', '2027-06-21', 'trepa'], ['maestro', 'maestro', '2027-06-22', 'inventor'], ['adorna', 'ag-adorna', '2027-08-05', 'trepa'],
    ['baile', 'ag-plaza', '2027-08-05', 'rey'], ['moneda', 'moneda', '2027-09-07', 'escudo'], ['ahuachapan', 'ahuachapan', '2027-09-07', 'visor'], ['antorcha', 'p14-antorcha', '2027-09-14', 'armadura'], ['farolitos', 'p14-farolitos', '2027-09-14', 'visor'], ['desfile', 'desfile', '2027-09-15', 'escudo'],
    ['patria', 'p15-plaza', '2027-09-15', 'escudo'], ['cuelga', 'n1-cuelga', '2027-10-01', 'inventor'], ['pinata', 'n1-pinata', '2027-10-01', 'martillo'], ['dulces', 'n1-dulces', '2027-10-01', 'cuernos'], ['cartas', 'cartas', '2027-10-09', 'trepa'], ['difuntos', 'd-flores', '2026-11-01', 'rey'],
    ['velitas', 'd-velitas', '2026-11-02', 'hechicero'], ['musicos', 'musicos', '2026-11-22', 'martillo'], ['cumple', 'cumple', '2027-04-12', 'visor'], ['meta', '', '2027-06-08', 'hechicero martillo'],
  ]), LOS = [...DIEZ, 'cuernos', 'visor-quieto'], NOMBRE = { 'visor-quieto': 'visor', 'rey-trono': 'rey' }, fecha = new Set(VAN.map(([k]) => k)), ADORNO = /** @type {Record<string, string>} */ ({ tamales: 'cuernos', cena: 'rey' }); // (las esferas en los cuernos y el ribete de la corona no son otro sombrero)
  let peor = Infinity, salto = 0, tarde = 0;
  for (const [k, turno, hoy, quienes] of VAN) {
    if (turno) assert.equal(R.MOMENTO[turno], k, `«${turno}» ya no es «${k}»`);
    const hace = (/** @type {boolean} */ despues) => {
      const g1 = R.vida(); g1.crecen(hoy); R.llegan(diez.visten);
      // (la medianoche del 31 va con su cuenta: se mira un minuto antes de las doce)
      const m1 = R.momentos(g1, false, (/** @type {number} */ t) => (k === 'finde' ? -60 : 36000) + t, () => ({ hoy, hora: 10, s: undefined })), antes = new Map(), dice = `${hoy} ${k}`;
      if (!despues) m1.suma(diez);
      m1.pon(k, true, k === 'meta' ? 'etapa' : '', epoca(hoy));
      let van = '';
      for (let n = 0, dt = despues ? 1 / 30 : 0.1; n * dt < (despues ? 45 : 120); n++) {
        const t = n * dt;
        if (despues && n === 150) m1.suma(diez);
        m1.mueve(t); g1.anima(t, [0, 0], false, null); m1.remata(t);
        const ven = g1.todos.filter((/** @type {any} */ s) => s.obj.visible && !NO_CUENTAN.includes(s.quien)), suyos = ven.filter((/** @type {any} */ s) => LOS.includes(s.quien));
        van = [...new Set(suyos.map((/** @type {any} */ s) => NOMBRE[/** @type {keyof typeof NOMBRE} */ (s.quien)] ?? s.quien))].sort().join(' ');
        if (despues) {
          // Nadie salta al llegar ellos: ni los vecinos que ya estaban ni ellos, que entran andando, volando o por su hilo.
          for (const s of ven) { const p = s.obj.position.toArray(), l = antes.get(s) ?? []; if (l.length === 2 && n > 148 && n < 1300 && p[2] > 95) { const d = Math.hypot(...p.map((/** @type {number} */ v, /** @type {number} */ i) => v - 2 * l[1][i] + l[0][i])); if (d > salto) salto = d; assert.ok(d < 0.3, `${dice}: al llegar tarde, ${s.quien} salta ${d.toFixed(2)} m a los ${(t - 5).toFixed(2)} s`); } antes.set(s, [...l, p].slice(-2)); }
          for (const s of antes.keys()) if (!ven.includes(s)) antes.delete(s);
          continue;
        }
        if (!n) for (const s of suyos) { const l = s.huesos[CABEZA].children.filter((/** @type {any} */ o) => !o.isBone && o.visible).length; assert.ok(l <= (ADORNO[k] === s.quien ? 1 : 0), `${dice}: ${s.quien} lleva ${l} cosas en la cabeza`); }
        for (const s of suyos) {
          const { x, y, z } = s.obj.position; if (y < 4.5) assert.ok(Math.hypot(x + 45.6, z - 104.2) >= 3, `${dice}: ${s.quien} se mete en la fuente`);
          for (const o of ven) if (o !== s && Math.abs(o.obj.position.y - y) < 2.4) { const falta = Math.hypot(x - o.obj.position.x, z - o.obj.position.z) - R.aire(s, o); if (falta < peor) peor = falta; assert.ok(falta > -0.2, `${dice}: ${s.quien} y ${o.quien} se rozan a los ${t.toFixed(0)} s (${falta.toFixed(2)} m)`); }
        }
      }
      return van;
    };
    assert.equal(hace(false), quienes, `${hoy} ${k}`);
    assert.equal(hace(true), quienes, `${hoy} ${k}: su archivo llega tarde y no entran`); tarde++;
  }
  // (669) Con el movimiento reducido el valle no pinta un cuadro tras otro: quien llega tarde aparece ya en su sitio, sin quedarse a medio camino.
  for (const [k, quien] of [['siesta', 'trepa'], ['fresca', 'armadura']]) {
    const g2 = R.vida(); g2.crecen('2027-03-09'); R.llegan(diez.visten);
    const m2 = R.momentos(g2, false, (/** @type {number} */ t) => 36000 + t, () => ({ hoy: '2027-03-09', hora: 10, s: undefined })), donde = () => { m2.mueve(5); g2.anima(5, [0, 0], false, null); m2.remata(5); return g2.todos.find((/** @type {any} */ s) => s.quien === quien && s.obj.visible)?.obj.position.toArray(); };
    m2.pon(k, true, '', epoca('2027-03-09')); donde(); m2.suma(diez, true);
    const llega = donde(), va = m2.deCamino; m2.pon(k, true, '', epoca('2027-03-09'));
    const suyo = donde();
    assert.ok(llega && !va && suyo && Math.hypot(...llega.map((/** @type {number} */ v, /** @type {number} */ i) => v - suyo[i])) < 0.05, `${k}: con el movimiento reducido, ${quien} se queda en ${llega?.map((/** @type {number} */ v) => v.toFixed(1))} y su sitio es ${suyo?.map((/** @type {number} */ v) => v.toFixed(1))}`);
  }
  // Ninguno en la misa, las doce, la calabiuza, la playa ni el concurso; y en los dos días de difuntos, sin músico donde van ellos.
  for (const k of new Set(Object.values(R.MOMENTO))) if (!fecha.has(k)) for (const nav of [false, true]) assert.ok(!enPlaza(k, nav).some((/** @type {any} */ s) => LOS.includes(s.quien)) || ['inaugura', 'siesta', 'fresca'].includes(k), `«${k}»: ${lista(enPlaza(k, nav))}`);
  ok(`en ${VAN.length} fechas va quien se aprobó, nadie se roza (lo más justo, ${peor.toFixed(2)} m de aire de sobra) y si llegan tarde a ${tarde} entran sin que nadie salte (lo peor, ${(salto * 100).toFixed(0)} cm)`);
}

// 7 y 8. En los otros mapas no existe nada de esto, y ningún nombre nuevo tapa uno de siempre.
for (const k of RATOS) assert.ok(!(k in V.MOMENTO) && !Object.values({ ...V.MOMENTO, ...V.DIARIO }).includes(k) && !(k in O.MOMENTO_MUNDO), `«${k}» ya era un momento`);
const /** @type {Record<string, number>} */ SUYAS = { valle: 1, reino: 8 };
for (const [n, W] of Object.entries({ valle: V, reino: O })) {
  // (720) El reino tiene los suyos: otros diez, con otros ratos.
  if (n === 'reino') assert.ok(Object.keys(W.hay('los-diez').anchos).every((q) => !DIEZ.includes(q)), 'en el reino hay alguno de los del remendado');
  else { assert.deepEqual(Object.keys(W.MOMENTO_MUNDO), [], n); assert.equal(W.hay('los-diez'), null); }
  for (const f of n === 'reino' ? [] : ['2026-12-09', '2027-03-09', '2027-03-13', '2027-08-05']) for (const h of HORAS) assert.equal(W.ratoMundo(datos(f, h)), '', `${n} ${f} ${h}`);
  // (691) «Tú» lleva aparte, además, lo de su traje: la vara en el valle; en el reino, la vara, el libro (dos tapas y una hoja) y sus cuatro chispas.
  const gente = W.vida(); for (const s of gente.todos) assert.equal(s.huesos.length, s.quien === 'tu' ? 18 + SUYAS[n] : 18, `${n}: ${s.quien}`);
}
ok('en el valle no hay ratos de los diez y en el reino hay otros, y todos los osos siguen con 18 huesos, menos «Tú», que lleva aparte lo de su traje');

// 10. El valle le presta a su archivo todo lo que pide.
{
  const lee = (/** @type {string} */ f) => readFileSync(new URL(`../app/static/${f}`, import.meta.url), 'utf8'), pide = new Set([...lee('valle-3d-los-diez.js').matchAll(/require\("([^"]+)"\)/g)].map((q) => q[1])), valle = lee('valle-3d-remiendo.js');
  assert.ok(pide.size > 5, 'no se lee qué pide el archivo de los diez');
  const presta = valle.match(/\{(?:"?[\w./-]+"?:\(\)=>\(\{[^{}]*\}\),?)*three:\(\)=>\(\{[^{}]*\}\)(?:,"?[\w./-]+"?:\(\)=>\(\{[^{}]*\}\))*\}/)?.[0] ?? '';
  for (const q of pide) assert.ok(presta.includes(`"${q}":()=>({`) || presta.includes(`${q}:()=>({`), `el valle no presta «${q}»`);
  ok(`el valle presta las ${pide.size} piezas que pide el archivo de los diez`);
}
console.log('OK');
