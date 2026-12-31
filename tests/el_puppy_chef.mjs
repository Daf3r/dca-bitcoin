// (730 a 736) Puppy, el cachorrito de peluche de la familia, en los tres mapas: cómo se mueve cuando cocina y cuando les sube la cena a los tres hermanos, a qué días y horas, y que llegue sin aparecer de golpe. Cuenta cuadros,
// no segundos. Arma el valle sin navegador; necesita npm ci --prefix valle3d.
//   APP=1 node tests/el_puppy_chef.mjs     con la app: cuándo se pide su archivo, su nombre al tocarlo y qué se ve si no baja
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const MAPAS = ['', 'reino', 'remiendo'], ok = (/** @type {string} */ q) => console.log(`ok   ${q}`), NOMBRE = (/** @type {string} */ m) => m || 'valle';
if (process.env.APP) { await conLaApp(); process.exit(0); }

// ── Cómo se mueve ── con la misma herramienta con que se revisa: ni saltos, ni nadie encima de nadie, ni una patita dentro del hocico, ni un tazón dentro de alguien.
/** @param {string} mapa @returns {Promise<string>} */
const mide = (mapa) => new Promise((listo) => execFile(process.execPath, [fileURLToPath(new URL('../valle3d/movimiento.mjs', import.meta.url)), '--fino', 'cena', 'cocina', 'almuerzo', 'tablado'], { maxBuffer: 1e8, env: { ...process.env, MUNDO: mapa } }, (_e, out, err) => listo(out + err)));
for (const [i, s] of (await Promise.all(MAPAS.map(mide))).entries()) {
  assert.ok(/^✓ cena$/m.test(s) && /^✓ cocina$/m.test(s) && /^✓ almuerzo$/m.test(s) && /^✓ tablado$/m.test(s), `${NOMBRE(MAPAS[i])}: la cena, la cocina, el almuerzo o el más chico en su tablado no se mueven bien\n${s}`);
  ok(`${NOMBRE(MAPAS[i])}: la cena, la cocina, el almuerzo de los cinco y el más chico en su tablado se mueven parejo, de principio a fin`);
}

// ── El valle, sin navegador ──
/** @type {any} */
const nada = new Proxy(() => nada, { get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada), set: () => true });
/** @type {any} */ (globalThis).document = { createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }), hidden: false, fonts: { status: 'loaded' } };
const /** @type {any} */ ctx = { localStorage: { getItem: () => null }, document: { documentElement: { style: { setProperty() {} }, dataset: {}, toggleAttribute() {} }, querySelectorAll: () => [], addEventListener() {} }, console };
ctx.window = ctx;
vm.runInNewContext(readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
const C = ctx.libroCielo, { build } = await import('../valle3d/mundos.mjs'), { momentoEn } = await import('../app/static/fechas-3d.js'), { conEllos, ratosDe } = await import('../app/static/hermanos-3d.js');
/** Las piezas de un mapa. @param {string} mundo @returns {Promise<any>} */
const piezas = async (mundo) => {
  process.env.MUNDO = mundo; // mundos.mjs lo lee al empezar
  const { outputFiles } = await build({
    stdin: { contents: "export { vida } from './vida.js'; export { llegan } from './osos.js'; export { tres } from './tres.js'; export { momentos } from './momentos.js'; export { NIDO } from './tres-lugares.js'; export * as peluche from './peluche.js'; export { luces } from './luces.js'; export { U } from './materiales.js'; export { hay } from './aparte.js'; export { esperan, ratoMundo } from './guiones-mundo.js';", resolveDir: fileURLToPath(new URL('../valle3d/fuente', import.meta.url)) },
    write: false, bundle: true, format: 'esm', target: 'es2022', platform: 'node', logLevel: 'error',
  });
  return import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`);
};
const DE = await Promise.all(MAPAS.map(piezas));

// ── A qué horas ── cada cuarto de hora de trece meses.
const DIAS = Array.from({ length: 396 }, (_, k) => new Date(Date.UTC(2026, 11, 1 + k)).toISOString().slice(0, 10)), MOJA = /^(llovizna|lluvia|aguacero)$/, SANTOS = ['2027-03-25', '2027-03-26'];
for (const mapa of MAPAS) {
  const [de, a] = mapa === 'remiendo' ? [17, 17.75] : [17.75, 18.75];
  let cenas = 0, cocinas = 0;
  for (const f of DIAS) {
    const ratos = ratosDe(C, f, {}, mapa), cena = ratos.find((/** @type {any} */ [r]) => r === 'cenan');
    if (cena) {
      cenas++;
      assert.ok(Math.abs(cena[1] - 18.78) < 1e-9 && Math.abs(cena[2] - (19 + 1 / 3)) < 1e-9, `${f}: la cena, de ${cena[1]} a ${cena[2]}`);
      for (let h = 18.75; h < 19.4; h += 0.1) assert.ok(!MOJA.test(C.tiempo(f, h).estado), `${f}: les sube la cena con lluvia`);
      const sigue = ratos.filter((/** @type {any} */ [r, x]) => x >= cena[2] - 1e-9 && r !== 'descansan')[0];
      assert.ok(!sigue || sigue[1] >= 19.5, `${f}: la cena se junta con «${sigue?.[0]}»`);
    }
    for (let h = 0; h < 24; h += 0.25) {
      if (conEllos(momentoEn(C, f, h), ratos, h, mapa) !== 'cocina') continue;
      cocinas++;
      assert.ok(h >= de && h < a, `${NOMBRE(mapa)}, ${f}: cocina a las ${h}`);
      assert.ok(cena, `${f}: cocina una cena que ese día no se sube`);
      assert.ok(!MOJA.test(C.tiempo(f, h).estado), `${f}: cocina con lluvia`);
      assert.ok(!SANTOS.includes(f) && !C.cohetes(f, h), `${f}: cocina en un día que es de otra cosa`);
    }
  }
  assert.ok(cenas > 300 && cocinas > (mapa === 'remiendo' ? 250 : 900), `${NOMBRE(mapa)}: ${cenas} cenas y ${cocinas} cuartos de hora de cocina`);
  ok(`${NOMBRE(mapa)}: en trece meses, ${cenas} cenas y ${cocinas / 4} horas de cocina; ninguna con lluvia ni encima de una fiesta`);
}

// ── Llega bien ── aunque su archivo baje a media cena, y aunque se abra la app con la cena ya empezada.
const A = 18.78 * 3600, B = (19 + 1 / 3) * 3600, F = '2026-11-18', PASO = 1 / 20, CABEZA = 2;
for (const [i, { tres, peluche, llegan, vida, momentos, NIDO }] of DE.entries()) {
  const mapa = NOMBRE(MAPAS[i]);
  llegan(peluche.visten);
  const arma = (/** @type {any} */ op) => { const her = tres({ viejos: () => [], vecino: () => null }), cena = peluche.cena(op); her.suma(cena); her.pon({ f: F, ratos: ratosDe(C, F, {}, MAPAS[i]), circo: false, portal: false }); return { her, cena }; };
  /** Da cuerda de `de` a `hasta` y dice dónde está en cada cuadro. @param {any} v @param {number} de @param {number} hasta @param {(s: number, sitio: any, antes: any) => void} mira */
  const corre = ({ her, cena }, de, hasta, mira) => { let antes = null; for (let n = 0; n * PASO < hasta - de; n++) { const s = de + n * PASO; her.mueve(100 + s, { s, tu: 60, deUna: !n, mira: [0, 0], quieto: false }); const x = cena.sitio; mira(s, x, antes); antes = x; } };

  // Tarde: su archivo llega cinco minutos después. Sale del hoyo de la trampilla, desde abajo, y a la hora ya se fue.
  const tarde = arma({ tarde: true });
  let sale = null, salto = 0, puestos = 0;
  corre(tarde, A + 300, A + 380, (_s, x, antes) => {
    if (x && !antes) sale = x.p;
    if (x && antes) salto = Math.max(salto, Math.hypot(...x.p.map((/** @type {number} */ n, /** @type {number} */ k) => n - antes.p[k])));
    puestos = tarde.cena.revisa().filter((/** @type {any} */ o) => o.que.startsWith('el tazón')).length;
  });
  assert.ok(sale && sale[1] < NIDO - 4, `${mapa}: si llega tarde, aparece a ${sale?.[1]} m (el suelo está a ${NIDO})`);
  assert.ok(salto < 0.75, `${mapa}: si llega tarde, da un salto de ${salto.toFixed(2)} m en un cuadro`);
  assert.equal(puestos, 5, `${mapa}: cada quien tiene su tazón`);
  let queda = 0;
  corre(tarde, B - 60, B + 40, (s, x) => { if (x && s > B + 1) queda++; });
  assert.equal(queda, 0, `${mapa}: a la hora todavía está arriba`);

  // Con la cena ya empezada, está sentado con ellos desde el primer cuadro, y no se mueve de su sitio.
  const media = arma({}), va = /** @type {number[][]} */ ([]);
  corre(media, A + 700, A + 710, (_s, x) => { va.push(x?.p); });
  assert.ok(va.every(Boolean) && va.every((p) => Math.hypot(...p.map((n, k) => n - va[0][k])) < 0.02), `${mapa}: al abrir a media cena no está en su sitio`);

  // Un solo gorro, y solo de cocinero: ni en diciembre lleva otro encima.
  // (la ropa va cosida a sus huesos: lo de la cabeza es lo que se mueve entero con ella; lo que alguien le colgara iría dentro del hueso)
  const enLaCabeza = (/** @type {any} */ s) => s.huesos[CABEZA].children.filter((/** @type {any} */ o) => !o.isBone && o.visible).length
    + s.obj.children.filter((/** @type {any} */ o) => o.isGroup && o.visible && o.children[0]?.isSkinnedMesh && o.children[0].geometry.attributes.skinIndex.array.every((/** @type {number} */ x, /** @type {number} */ i) => i % 4 > 0 || x === CABEZA)).length;
  const sirve = arma({}); corre(sirve, A + 14, A + 15, () => {});
  assert.equal(enLaCabeza(sirve.cena.todos[0]), 1, `${mapa}: al servir la cena lleva otra cosa que su gorro`);
  assert.ok(enLaCabeza(media.cena.todos[0]) === 0 && media.cena.revisa().some((/** @type {any} */ o) => o.que === 'el gorro'), `${mapa}: para comer se lo quita y lo deja a su lado (764)`);

  // En la plaza anda sin uniforme; al cocinar, con su gorro. Y es un peluche: los oseznos crecen con los años y él no.
  const g = vida(), talla = (/** @type {string} */ q) => g.todos.find((/** @type {any} */ s) => s.quien === q)?.alto;
  g.crecen('2026-12-25');
  const m = momentos(g, false, (/** @type {number} */ t) => 36000 + t, () => ({ hoy: F, hora: 10, s: 0 })); m.suma(peluche);
  const puesto = (/** @type {string} */ k, navidad = false) => { m.pon(k ? '' : 'cocina', true, '', navidad); m.pon(k, true, '', navidad); for (const t of [40, 40.03, 40.06]) { m.mueve(t); g.anima(t, [0, 0], false, null); m.remata(t); } return g.todos.find((/** @type {any} */ s) => s.quien === 'peluche'); };
  // (810) Al armarse su cocina, con la página ya abierta, el cucharón no se ve hasta que hay quien lo lleve: suelto mide 39 metros, y tapaba la montaña.
  const grande = () => { let l = 0; m.grupo.updateMatrixWorld(true); m.grupo.traverseVisible((/** @type {any} */ o) => { if (!o.isMesh || o.isSkinnedMesh || !o.geometry.attributes.position?.count) return; o.geometry.computeBoundingSphere(); l = Math.max(l, o.geometry.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis()); }); return l; };
  m.pon('', true); for (const t of [30, 30.05]) { m.mueve(t); g.anima(t, [0, 0], false, null); m.remata(t); }
  const deAntes = grande(); let mayor = 0;
  m.pon('cocina', false); mayor = grande();
  for (let t = 30.1; t < 75; t += 0.05) { m.mueve(t); g.anima(t, [0, 0], false, null); mayor = Math.max(mayor, grande()); m.remata(t); mayor = Math.max(mayor, grande()); }
  assert.ok(mayor < Math.max(12, deAntes + 1), `${mapa}: al llegar la cocina se ve algo de ${(mayor * 2).toFixed(0)} m de largo`);
  const suelto = puesto(''); const pelon = suelto.obj.visible && enLaCabeza(suelto) === 0, antes = [talla('peluche'), talla('osezno')];
  for (const navidad of [false, true]) { const s = puesto('cocina', navidad); assert.ok(s.obj.visible && enLaCabeza(s) === 1, `${mapa}: cocina con ${enLaCabeza(s)} cosas en la cabeza${navidad ? ' en diciembre' : ''}`); }
  g.crecen('2032-12-25'); puesto('');
  assert.ok(pelon, `${mapa}: en la plaza no anda, o lleva algo en la cabeza`);
  assert.ok(talla('osezno') > antes[1] && talla('peluche') === antes[0], `${mapa}: el cachorrito creció (${antes[0]} a ${talla('peluche')})`);
  ok(`${mapa}: llega sin aparecer de golpe, un solo gorro y no crece`);
}

// ── Los faroles del remendado ── allá los prenden entre dos osos cuando acaba la cocina: el farolero no puede haberlos prendido antes.
{
  const { llegan, vida, momentos, luces, U, hay, esperan, ratoMundo } = DE[2], diez = hay('los-diez'), g = vida(), DESDE = 17.45 * 3600, HASTA = 17.8 * 3600, dt = 0.2;
  llegan(diez.visten);
  const m = momentos(g, false, (/** @type {number} */ t) => t, () => ({ hoy: F, hora: 17.5, s: 0 })), L = luces(g, () => m.estorbos ?? []);
  for (const x of [diez, DE[2].peluche]) m.suma(x);
  U.uFaroles.value = 1;
  let antes = null, hoy = '', prendidos = 0, apagan = 0;
  for (let s = DESDE; s < HASTA; s += dt) {
    const h = s / 3600, turno = h < 17.75 ? 'cocina' : 'pupusas', dia = { turno, hora: h, hoy: F, navidad: false }, k = turno === 'cocina' ? turno : ratoMundo(dia);
    if (k !== hoy) { m.pon(k, !hoy); hoy = k; }
    m.mueve(s);
    L.mueve(dt, s, { sale: h >= 17.5, faroles: h >= 17.5 ? 1 : 0 }, { deUna: !antes, puede: !m.deCamino, prendidos: m.prende ?? esperan(dia) });
    const v = [...U.uFarol.value];
    if (turno === 'cocina' && h > 17.5) prendidos = Math.max(prendidos, ...v);
    if (antes && h > 17.5) apagan += v.filter((x, i) => x < antes[i] - 0.01).length;
    antes = v;
  }
  assert.equal(hoy, 'faroles');
  assert.equal(prendidos, 0, 'remiendo: con la cocina puesta ya hay faroles prendidos');
  assert.equal(apagan, 0, 'remiendo: un farol se apaga y se vuelve a prender');
  assert.ok(antes?.every((x) => x > 0.99), `remiendo: quedan faroles sin prender: ${antes}`);
  assert.equal(esperan({ turno: 'cocina', hora: 17.6, hoy: '2027-12-27', navidad: true }), null);
  ok('remiendo: los faroles se prenden una sola vez, cuando acaba la cocina');
}

// ── Va aparte ── nada suyo en el archivo que abre la portada.
for (const mapa of MAPAS) {
  const lee = (/** @type {string} */ n) => readFileSync(new URL(`../app/static/${n}${mapa && `-${mapa}`}.js`, import.meta.url), 'utf8'), suyo = lee('valle-3d-peluche');
  assert.ok(!lee('valle-3d').includes('chef-mandil') && suyo.includes('chef-mandil'), `${NOMBRE(mapa)}: su uniforme va en el archivo de la portada`);
  assert.ok(suyo.length < 76_000, `${NOMBRE(mapa)}: su archivo pesa ${suyo.length} bytes`);
}
ok('su modelo, sus uniformes, sus cocinas y el hermano más chico van aparte, en menos de 76 KB por mapa');
console.log('OK Puppy');

/** Con la app de verdad y una tarjeta gráfica de mentira: el valle corre sin pintar. */
async function conLaApp() {
  const { chromium } = await import('playwright'), { pagina, servidor } = await import('./segunda_base.mjs'), { appSinTarjeta, sinTarjeta } = await import('./sin_tarjeta.mjs');
  const b = await chromium.launch(), s = await servidor('hoy');
  /** @param {string} mapa @param {number} hora @param {{ cae?: boolean, calma?: boolean }} [op] `cae`: su archivo no baja; `calma`: con el movimiento reducido y la red lenta */
  const abre = async (mapa, hora, { cae = false, calma = false } = {}) => {
    const { p, cerrar } = await pagina(b, s.url, { width: 960, height: 600, hora: String(hora), dia: '2026-12-08', hoy: '2026-12-08', config: { tresd: '3d', cambios: '9999' } }), mal = /** @type {string[]} */ ([]);
    let pide = 0, suelta = () => {};
    // La red lenta no va por reloj: su archivo espera a que la prueba haya visto el valle sin él, tarde lo que tarde la máquina.
    const visto = new Promise((v) => { suelta = () => v(true); });
    if (calma) { await p.emulateMedia({ reducedMotion: 'reduce' }); await p.exposeFunction('yaSeVioSinPuppy', suelta); }
    p.on('console', (/** @type {any} */ m) => { if (m.type() === 'error' && !/peluche|ERR_FAILED/.test(m.text() + m.location().url)) mal.push(m.text()); });
    p.on('pageerror', (/** @type {Error} */ e) => mal.push(e.message));
    await p.route(/valle-3d-peluche/, async (/** @type {any} */ r) => { pide++; if (calma) await visto; return cae ? r.abort() : r.continue(); });
    await p.addInitScript(sinTarjeta);
    await p.addInitScript(appSinTarjeta);
    await p.goto(`${s.url}/${mapa ? `?mundo=${mapa}` : ''}`);
    await p.waitForSelector('html[data-tresd]', { state: 'attached' });
    return { p, mal, cierra: cerrar, pidio: () => pide };
  };
  /** Un valle aparte a esa hora: dónde queda él y qué contesta al tocarlo. `solo1`: cuando su archivo llega se pinta un cuadro y nada más. @param {any} p @param {number} h @param {string} vista @param {boolean} [solo1] */
  const toca = (p, h, vista, solo1 = false) => p.evaluate(async (/** @type {any} */ [h, vista, solo1]) => {
    const w = /** @type {any} */ (window), pide = (/** @type {string} */ n) => performance.getEntriesByType('resource').map((e) => e.name).find((x) => x.includes(`/${n}`)) ?? '';
    const { otroDia } = await import(pide('dia-3d.js')), V = await import(w.libroEfectos.moduloDelValle(pide('paisaje-3d.js'))), l = document.createElement('canvas'), f = '2026-11-18';
    let seg = h * 3600, t = 0;
    const v = await V.montar(l, { gl: w.sinTarjeta(l), caja: () => [1280, 720], hora: 'dia', vista, t: 0, fijo: true, altitud: 0.6, doce: () => seg, dia: otroDia(f, h) });
    const anda = (/** @type {number} */ n) => { for (let i = 0; i < n; i++, seg += 0.05, t += 0.05) v.cuadro({ t, dt: 0.05, ver: false, altitud: 0.6 }); };
    anda(40);
    const espera = (/** @type {number} */ ms) => new Promise((r) => setTimeout(r, ms)), falta = !v.cabezaDe('Puppy');
    w.yaSeVioSinPuppy?.();
    if (solo1) { for (let i = 0; i < 100 && !pide('valle-3d-peluche'); i++) await espera(100); await espera(600); anda(1); } else { for (let i = 0; i < 100 && !v.cabezaDe('Puppy'); i++) { await espera(100); anda(2); } anda(200); }
    const en = v.cabezaDe('Puppy'), r = { falta, en: en && [...en].slice(0, 2), dice: en && v.toca(en[0], en[1] + 12), momento: v.momento, cenan: v.hermanos?.cena, chico: v.cabezaDe('El más chico')?.slice(0, 2), juntos: ['El de la camisita', 'El guía', 'El chiquitín', 'Puppy'].map((n) => v.cabezaDe(n)).filter(Boolean).map((q) => [...q].slice(0, 2)) };
    v.destruye();
    return r;
  }, [h, vista, solo1]);
  try {
    for (const mapa of MAPAS) {
      const { p, mal, cierra, pidio } = await abre(mapa, 21);
      await p.waitForTimeout(1500);
      assert.equal(pidio(), 1, `${NOMBRE(mapa)}: de noche, con el más chico durmiendo en su tablado (762), su archivo se pide una sola vez`);
      const cocina = await toca(p, mapa === 'remiendo' ? 17.4 : 18.2, 'plaza'), cena = await toca(p, 18.95, 'cumbre');
      assert.ok(cocina.momento === 'cocina' && cocina.dice === 'Puppy', `${NOMBRE(mapa)}: al tocarlo en la cocina, ${JSON.stringify(cocina)}`);
      assert.ok(cena.cenan && cena.dice === 'Puppy', `${NOMBRE(mapa)}: al tocarlo en la cena, ${JSON.stringify(cena)}`);
      // (735) La vista de la cumbre se acerca mientras cenan: los cinco dentro del cuadro, y de un lado al otro ocupan al menos una sexta parte (en el remendado, de lejos, era menos).
      const xs = [...cena.juntos, ...(cena.chico ? [cena.chico] : [])].map((/** @type {number[]} */ q) => q[0] / 1280), ancho = Math.max(...xs) - Math.min(...xs);
      assert.ok(xs.length === 5 && Math.min(...xs) > 0.05 && Math.max(...xs) < 0.95 && ancho > 1 / 6, `${NOMBRE(mapa)}: en la cena se ven ${xs.length}, a lo ancho en ${xs.map((x) => x.toFixed(2))}`);
      // (761) En el almuerzo están los cinco, uno a cada lado de los tres.
      const mesa = await toca(p, 12.6, 'plaza'), xm = mesa.juntos.map((/** @type {number[]} */ q) => q[0]);
      assert.ok(xm.length === 4 && mesa.chico && mesa.dice === 'Puppy' && xm[3] < Math.min(...xm.slice(0, 3)) && mesa.chico[0] > Math.max(...xm), `${NOMBRE(mapa)}: en el almuerzo, ${JSON.stringify(mesa)}`);
      assert.deepEqual(mal, [], `${NOMBRE(mapa)}: la app se queja`);
      ok(`${NOMBRE(mapa)}: a las 12:36 comen los cinco, Puppy en una cabecera y el más chico en la otra`);
      ok(`${NOMBRE(mapa)}: su archivo se pide una vez, y al tocarlo dice «Puppy» en la cocina y en la cena, donde los cinco ocupan el ${Math.round(ancho * 100)} % del ancho`);
      await cierra();
    }
    const { p, mal, cierra, pidio } = await abre('', 18.95, { cae: true });
    for (let i = 0; i < 100 && !pidio(); i++) await p.waitForTimeout(100);
    const cena = await toca(p, 18.95, 'cumbre'), plaza = await toca(p, 18.2, 'plaza'), mesa = await toca(p, 12.6, 'plaza');
    assert.ok(!mesa.en && !mesa.chico && mesa.juntos.length === 3, `sin su archivo, en el almuerzo: ${JSON.stringify(mesa)}`);
    assert.ok(pidio() && !cena.en && !cena.cenan && plaza.momento === 'pupusas', `sin su archivo: ${JSON.stringify([pidio(), cena, plaza])}`);
    assert.deepEqual(mal, [], 'sin su archivo, la app se queja');
    ok('si su archivo no baja, los tres almuerzan y cenan como siempre, en la plaza hay pupusas y nadie se queja');
    await cierra();
    const lento = await abre('', 21, { calma: true }), tarde = await toca(lento.p, 18.95, 'cumbre', true);
    assert.ok(tarde.falta && tarde.dice === 'Puppy', `con el movimiento reducido y la red lenta: ${JSON.stringify(tarde)}`);
    ok('con el movimiento reducido, si su archivo llega tarde ya está cenando con ellos en el primer cuadro');
    await lento.cierra();
    console.log('OK Puppy en la app');
  } finally { await b.close(); s.parar(); }
}
