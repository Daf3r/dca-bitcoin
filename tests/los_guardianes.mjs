// (669) Los tres guardianes del mundo remendado: a qué hora están, cómo se turnan, y que lleguen, carguen, descansen y saluden parejos, sin tirones ni brazos estirados. Y que no estorben: lejos
// del camino y de los tres que trabajan fuera de la plaza. Sin navegador; necesita npm ci --prefix valle3d. Con CAIDA=1 (y navegador): si su archivo no baja, la montaña sigue ahí.
import assert from 'node:assert/strict';

const ok = (/** @type {string} */ q) => console.log(`ok   ${q}`);
if (process.env.CAIDA) {
  const { chromium } = await import('playwright'), { pagina, servidor } = await import('./segunda_base.mjs'), { appSinTarjeta, sinTarjeta } = await import('./sin_tarjeta.mjs');
  const b = await chromium.launch(), s = await servidor('anio');
  try {
    const { p } = await pagina(b, s.url, { width: 700, height: 500, hora: 12, config: { tresd: '3d', cambios: '9999' } }), mal = /** @type {string[]} */ ([]);
    let pidio = 0;
    await p.addInitScript(sinTarjeta); await p.addInitScript(appSinTarjeta);
    p.on('console', (/** @type {any} */ m) => { if (['error', 'warning'].includes(m.type()) && !/los-guardianes|ERR_FAILED/.test(m.text() + m.location().url)) mal.push(m.text()); });
    p.on('pageerror', (/** @type {Error} */ e) => mal.push(e.message));
    await p.route(/valle-3d-los-guardianes\.js/, (/** @type {any} */ r) => { pidio++; return r.abort(); });
    await p.goto(`${s.url}/?mundo=remiendo`);
    for (let i = 0; i < 150 && !pidio; i++) await p.waitForTimeout(200);
    assert.ok(pidio, 'nadie pidió el archivo de los guardianes');
    await p.waitForTimeout(1500);
    assert.deepEqual(mal, [], 'sin su archivo, la app se queja');
    assert.equal(await p.locator('html[data-tresd] .escena > .valle-3d').count(), 1, 'sin su archivo, se fue el valle');
    ok('si el archivo de los guardianes no baja, la montaña sigue ahí y nadie se queja');
  } finally { await b.close(); s.parar(); }
  process.exit(0);
}

/** @type {any} */
const nada = new Proxy(() => nada, { get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada), set: () => true });
/** @type {any} */ (globalThis).document = { createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }), documentElement: { dataset: { efectos: 'todos' } }, hidden: false, fonts: { status: 'loaded' } };
const { build } = await import('../valle3d/mundos.mjs'), { max, min, PI } = Math;
/** Las piezas de un mundo. @param {string} mundo @param {string} que */
const piezas = async (mundo, que) => {
  process.env.MUNDO = mundo;
  const { outputFiles } = await build({ stdin: { contents: que, resolveDir: new URL('../valle3d/fuente', import.meta.url).pathname }, write: false, bundle: true, format: 'esm', platform: 'browser', logLevel: 'error' });
  return import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString('base64')}`);
};
const R = await piezas('remiendo', "export * as T from 'three'; export { guardianes, visten } from './remiendo/los-guardianes.js'; export { deGuardia, PUESTOS } from './remiendo/guardianes.js'; export { GUARDIAS } from './remiendo/tres-plano.js'; export { TRABAJO } from './remiendo/oficios-diez.js'; export { llegan } from './osos.js'; export { enCamino } from './terreno.js'; export { VIGILAN } from './guiones-mundo.js';");
for (const m of ['', 'reino']) assert.equal((await piezas(m, "export { VIGILAN } from './guiones-mundo.js';")).VIGILAN, '', 'los guardianes son solo de un mapa');
assert.equal(R.VIGILAN, 'los-guardianes');
assert.deepEqual(R.GUARDIAS, R.PUESTOS.map((/** @type {any} */ { p: [x, y, z] }) => [x, z, y]), 'tres-plano.js: los tres hermanos los esquivan donde ya no están');
ok('solo existen en el mundo remendado');

R.llegan(R.visten);
const g = R.guardianes(), DIA = { hoy: '2027-06-10', gala: '' };
let t = 1000, seg = 0;
/** Pone el reloj en `s`, con los guardianes ya donde les toca. @param {number} s @param {any} [dia] */
const pon = (s, dia = DIA) => { t += 500; seg = s; g.mueve(t, { h: seg / 3600, dia, deUna: true }); t += 0.02; g.mueve(t, { h: seg / 3600, dia }); };
const anda = (/** @type {any} */ dia = DIA, dt = 1 / 30, extra = {}) => { t += dt; seg += dt; g.mueve(t, { h: (seg / 3600) % 24, dia, ...extra }); };
const estan = () => g.ellos.filter((/** @type {any} */ o) => o.k === 1 && o.obj.visible).map((/** @type {any} */ o) => o.quien).join();

// ── A qué hora están ──
for (const h of [4.6, 8, 12, 17.5, 21.9]) { pon(h * 3600); assert.equal(estan(), 'aros,metal,sol', `a las ${h} están los tres`); }
const noches = ['2027-06-10', '2027-06-11', '2027-06-12'].map((hoy, i) => {
  pon(22.2 * 3600, { ...DIA, hoy }); const de = estan(), manana = `2027-06-${11 + i}`;
  pon(0.5 * 3600, { ...DIA, hoy: manana }); assert.equal(estan(), de, 'a medianoche no cambia la guardia');
  pon(4.4 * 3600, { ...DIA, hoy: manana }); assert.equal(estan(), de, 'la guardia dura hasta las 4:30');
  return de;
});
assert.deepEqual([...noches].sort(), ['aros', 'metal', 'sol'], 'cada noche le toca a otro');
pon(23 * 3600, { ...DIA, meta: 'principal' }); assert.equal(estan(), 'aros,metal,sol', 'la noche de una meta están los tres');
ok('de día los tres; de 22:00 a 4:30 uno solo, y cada noche otro');

// ── En una hora descansan los tres, de a uno ──
const minutos = { aros: 0, metal: 0, sol: 0 };
for (let m = 0; m < 60; m += 0.5) {
  pon(10 * 3600 + m * 60); for (let i = 0; i < 3; i++) anda();
  const d = g.ellos.filter((/** @type {any} */ o) => o.desc > 0.5); assert.ok(d.length < 2, `a las 10 y ${m} descansan dos a la vez`);
  for (const o of d) minutos[/** @type {'aros'} */ (o.quien)] += 0.5;
}
for (const [q, n] of Object.entries(minutos)) assert.ok(n >= 7 && n <= 9, `${q} descansa ${n} minutos de cada hora`);
ok('en cada hora descansa cada uno unos ocho minutos, y nunca dos a la vez');

// ── Cómo se mueven: a talla de vecino, los topes de `movimiento.mjs --fino` ──
const TALLA = 8 / 3.55, V = new R.T.Vector3(), Q = new R.T.Quaternion(), S = new R.T.Vector3();
const huesos = g.ellos.map((/** @type {any} */ o) => { const l = /** @type {any[]} */ ([]); o.obj.traverse((/** @type {any} */ h) => { if (h.isBone && h.matrixAutoUpdate) l.push({ h }); }); return l; });
const peor = { salto: 0, muneca: 0, brazo: 0, cuadros: 0 };
/** Corre `s` segundos y se queda con lo peor. @param {number} s @param {any} [dia] @param {(n: number) => void} [cada] */
function mira(s, dia = DIA, cada) {
  for (const l of huesos) for (const b of l) b.p = b.v = b.q = null;
  for (let n = 0; n < s * 30; n++) {
    cada?.(n); anda(dia);
    g.ellos.forEach((/** @type {any} */ o, /** @type {number} */ k) => {
      if (!o.obj.visible) { for (const b of huesos[k]) b.p = b.v = b.q = null; return; }
      o.obj.updateMatrixWorld(true); peor.cuadros++;
      huesos[k].forEach((/** @type {any} */ b, /** @type {number} */ i) => {
        b.h.matrixWorld.decompose(V, Q, S); const w = b.p && V.clone().sub(b.p);
        if (b.v) peor.salto = max(peor.salto, w.clone().sub(b.v).length() / TALLA);
        if (b.q && (i === 11 || i === 12)) peor.muneca = max(peor.muneca, (Q.angleTo(b.q) * 180) / PI);
        if (i === 9 || i === 10) { const l = b.h.position.length(); b.l = min(b.l ?? l, l); peor.brazo = max(peor.brazo, l / b.l); }
        b.v = w; b.p = V.clone(); b.q = Q.clone();
      });
    });
  }
}
const bien = (/** @type {string} */ q) => {
  assert.ok(peor.cuadros > 100, `${q}: se ven`);
  assert.ok(peor.salto < 0.1, `${q}: un tirón de ${peor.salto.toFixed(3)} m`); assert.ok(peor.muneca < 34, `${q}: una muñeca gira ${peor.muneca.toFixed(0)}° en un cuadro`); assert.ok(peor.brazo < 1.31, `${q}: un brazo se estira ${peor.brazo.toFixed(2)} veces`);
  ok(`${q}: parejo (salto ${peor.salto.toFixed(3)} m, muñeca ${peor.muneca.toFixed(0)}°, brazo ${peor.brazo.toFixed(2)})`);
  Object.assign(peor, { salto: 0, muneca: 0, brazo: 0, cuadros: 0 });
};
pon(12 * 3600 + 20); mira(50); bien('dos vueltas de los aros');
for (const m of [10, 18, 30, 38, 50, 58]) { pon(12 * 3600 + m * 60 - 6); mira(12); }
bien('cuando empiezan y acaban de descansar');
pon(22 * 3600 - 4); mira(14); pon(4.5 * 3600 - 4); mira(16); bien('al irse por la noche y al volver');
for (const m of [2, 12, 32, 52]) { pon(12 * 3600 + m * 60); mira(12, DIA, (n) => { if (n === 60) g.compra(t); }); }
bien('al pasar una compra, también con uno descansando');
// Empieza y acaba a cualquier hora: también con uno descansando, y a medio gesto.
for (const [m, dura] of [[2, 34], [12, 5], [32, 41], [52, 11.5]]) { pon(12 * 3600 + m * 60); mira(3); mira(dura, { ...DIA, meta: 'principal' }); mira(17); }
bien('la fiesta de una meta');

// ── Jueves y Viernes Santo, quietos ──
pon(12 * 3600, { hoy: '2027-03-25', gala: 'calla' });
for (let i = 0; i < 300; i++) anda({ hoy: '2027-03-25', gala: 'calla' });
const mano = () => g.ellos.map((/** @type {any} */ o) => { o.obj.updateMatrixWorld(true); return o.huesos[11].getWorldPosition(new R.T.Vector3()); }), antes = mano();
let lejos = 0;
for (let i = 0; i < 900; i++) { anda({ hoy: '2027-03-25', gala: 'calla' }); mano().forEach((/** @type {any} */ p, /** @type {number} */ k) => { lejos = max(lejos, p.distanceTo(antes[k])); }); }
assert.ok(lejos < 0.6 && !g.luz.visible, `en Semana Santa las manos se mueven ${lejos.toFixed(2)} m`);
// Y una compra de ese día no los enciende ni los pone a empujar.
const santo = { hoy: '2027-03-26', gala: 'calla' }, reposan = mano(); let empujan = 0;
g.compra(t); for (let i = 0; i < 180; i++) { anda(santo); mano().forEach((/** @type {any} */ p, /** @type {number} */ k) => { empujan = max(empujan, p.distanceTo(reposan[k])); }); assert.ok(!g.luz.visible, 'una compra en Viernes Santo enciende las luces'); }
assert.ok(empujan < 0.6, `una compra en Viernes Santo les mueve las manos ${empujan.toFixed(2)} m`);
ok('el Jueves y el Viernes Santo, las manos juntas y sin luces, aunque entre una compra');

// ── A nadie le estorban ──
let cerca = 999;
for (const { p, tel } of R.PUESTOS) for (const [x, y, z] of [p, tel]) {
  const q = new R.T.Vector3(x, y + 4, z);
  for (let a = 0; a <= 1; a += 0.002) { const c = R.enCamino(a).p.clone(); c.y += 3.8; cerca = min(cerca, q.distanceTo(c)); }
  for (const w of Object.values(R.TRABAJO)) { const [a, b, c] = /** @type {number[]} */ (w); assert.ok(q.distanceTo(new R.T.Vector3(a, b + 2, c)) > 9, 'un guardián, encima de quien trabaja en la montaña'); }
}
assert.ok(cerca > 7.5, `un guardián queda a ${cerca.toFixed(1)} m de «Tú»`);
ok(`«Tú» les pasa a ${cerca.toFixed(1)} m, y quienes trabajan en la montaña quedan más lejos`);
