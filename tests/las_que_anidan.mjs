// (845) Las cuatro tortugas que anidan: vienen en su temporada y de noche a la playa de adelante, sin encimarse; caminan sin que la aleta apoyada resbale; nada brinca; su camino queda libre y la cría nunca pasa por ahí.
// Sin navegador; necesita npm ci --prefix valle3d.
import assert from 'node:assert/strict';
import { semanaDelCirco } from '../app/static/en-el-pueblo.js';
import { carga } from './medidas_3d.mjs';

const { temporada, visitas, visita, donde, PASO, quienViene, tallaDe, ASIENTA, cuerpoDe, posturaSuave, haceLaCria, esElDia, TORTUGAS } = await carga('tortuga', "export { temporada, visitas, visita, donde, PASO, quienViene } from './anidan-dia.js'; export { tallaDe } from './anidan-especies.js'; export { ASIENTA, cuerpoDe, posturaSuave } from './anidan.js'; export { haceLaCria } from './cria-dia.js'; export { esElDia } from './cria-rutas.js'; export { TORTUGAS } from './nombres.js';");
const { PI, abs, cos, hypot, max, min, sin } = Math, ESPECIES = ['golfina', 'prieta', 'carey', 'baule'];
const vuelta = (/** @type {number} */ a, /** @type {number} */ b) => abs((((b - a + PI) % (2 * PI)) + 2 * PI) % (2 * PI) - PI);

// ── La temporada de cada una, en un año entero ──
/** @type {Record<string, Set<number>>} */
const meses = Object.fromEntries(ESPECIES.map((k) => [k, new Set()])); let noches = 0;
for (let i = 0; i < 365; i++) {
  const hoy = new Date(Date.UTC(2026, 11, 1 + i)).toISOString().slice(0, 10), mes = +hoy.slice(5, 7), l = visitas(hoy), q = temporada(hoy);
  for (const v of l) meses[v.k].add(mes);
  if (semanaDelCirco(hoy)) assert.ok(l.every((/** @type {any} */ v) => v.playa === 'atras'), `${hoy} · con el circo en el prado, nadie anida ahí`);
  if (q.rara && !semanaDelCirco(hoy)) noches++;
  for (const playa of ['frente', 'atras']) {
    const suyas = l.filter((/** @type {any} */ v) => v.playa === playa); let acaba = 0;
    for (const v of suyas) { const dura = visita(playa, v.k, tallaDe(v.k)).T[6] + 90; assert.ok(v.de - 45 >= acaba, `${hoy} · ${playa}: ${v.k} llega antes de que se borre la huella de la otra`); acaba = v.de + dura; if (playa === 'frente') { const h = v.de / 3600; assert.ok(h < 5 || h > 18.8, `${hoy} · ${v.k} sube a la playa de adelante de día`); } }
    assert.ok(acaba < 86400 + (playa === 'atras' ? 60 : 0), `${hoy} · ${playa}: la última no alcanza a irse`);
  }
}
const en = (/** @type {string} */ k) => [...meses[k]].sort((a, b) => a - b).join(' ');
console.log(ESPECIES.map((k) => `${TORTUGAS[k]}: ${en(k)}`).join(' · '), `· la baule, ${noches} noches al año`);
assert.equal(en('golfina'), '1 2 3 4 5 6 7 8 9 10 11 12'); assert.equal(en('carey'), '4 5 6 7 8 9 10'); assert.equal(en('prieta'), '1 2 3 11 12'); assert.equal(en('baule'), '1 2 11 12');
assert.ok(noches > 12 && noches < 34, 'la baule viene muy de vez en cuando');

// De mediodía en adelante la app da los segundos en negativo: a esa hora también tienen que salir.
for (const s of [69400, 69400 - 86400]) assert.equal(quienViene('2027-06-10', 'frente', s, tallaDe)?.k, 'golfina', `a los ${s} s no sale nadie`);

// ── Cómo camina ──
/** Dónde toca la arena la aleta de adelante: lo mismo que hace el sombreador (piel-de-tortuga.js), en el punto donde se apoya. */
const T = 0.8, gira = (/** @type {number[]} */ [x, y], /** @type {number} */ a) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)];
function apoyo(/** @type {any} */ h, /** @type {number[]} */ P, /** @type {any} */ C, /** @type {number} */ l) {
  const { hombro, L, atras } = C.E.ALETAS.frente, a = P.slice(l * 4, l * 4 + 4); let x = L * T * (1 - 0.1 * T), y = 0, z = -atras * T * T;
  [x, z] = gira([x, z], a[2] + a[3] * T); [x, y] = gira([x, y], a[0] + a[1] * T);
  const X = (x + hombro[0]) * (l ? -1 : 1) * C.talla, Z = (z + hombro[2]) * C.talla, r = h.ry + P[19];
  return [h.x + X * cos(r) + Z * sin(r), h.z - X * sin(r) + Z * cos(r), (y + hombro[1]) * C.talla];
}
const PASITO = 1 / 60;
for (const playa of ['frente', 'atras']) for (const k of ESPECIES) {
  const C = cuerpoDe(k), v = visita(playa, k, C.talla), F = PASO[k]; let corre = 0, hundida = [9, -9], voltea = 0, gesto = 0, cual = '', resbala = 0, donde1 = ''; /** @type {any} */ let antes = null;
  for (let t = 0; t < v.T[6] - 0.02; t += PASITO) {
    const [h, P] = posturaSuave(v, t, C, k, t); assert.ok([h.x, h.z, h.ry, ...P].every(Number.isFinite), `${k} a los ${t} s: un número que no es`);
    // Una aleta apoyada: la que empuja, a la mitad de su jalón, que es cuando el cuerpo va más rápido.
    const camina = h.va === 'sube' || h.va === 'baja', firme = camina && h.q > 1.5 && h.u > 0.02 && h.u < F.jala * 0.98, lados = F.juntas ? [0, 1] : [h.i % 2], ap = firme ? lados.map((l) => apoyo(h, P, C, l)) : null;
    if (ap) for (const p of ap) { const d = p[2] - (C.baja + ASIENTA) * C.talla; hundida = [min(hundida[0], d), max(hundida[1], d)]; }
    if (antes) {
      const w = hypot(h.x - antes.h.x, h.z - antes.h.z) / PASITO, g = vuelta(antes.h.ry, h.ry) / PASITO; corre = max(corre, w); voltea = max(voltea, g);
      P.forEach((/** @type {number} */ p, /** @type {number} */ i) => { if (i === 20 || i === 22) return; const d = abs(p - antes.P[i]) / PASITO; if (d > gesto) { gesto = d; cual = `el número ${i} en «${h.va}» a los ${h.q.toFixed(1)} s`; } });
      if (ap && antes.ap && antes.h.i === h.i && antes.h.va === h.va) ap.forEach((/** @type {number[]} */ p, /** @type {number} */ i) => { const d = hypot(p[0] - antes.ap[i][0], p[1] - antes.ap[i][1]) / PASITO; if (d > resbala) { resbala = d; donde1 = `«${h.va}» a los ${h.q.toFixed(1)} s`; } });
    }
    antes = { h, P, ap };
  }
  console.log(`${playa} · ${k}: ${corre.toFixed(2)} m/s, gira ${voltea.toFixed(2)} rad/s, resbala ${(resbala * 100).toFixed(0)} cm/s (${donde1}), lo más rápido ${gesto.toFixed(1)}/s: ${cual}`);
  console.log(`   la aleta apoyada queda de ${hundida.map((d) => (d * 100).toFixed(0)).join(' a ')} cm sobre la arena`);
  assert.ok(hundida[0] > -0.12 && hundida[1] < 0.03, `a ${k} la aleta apoyada le queda en el aire o enterrada`);
  assert.ok(corre < 1.6 && voltea < 0.7, `${k} corre o gira de golpe`); assert.ok(resbala < corre * 0.42, `a ${k} le resbala la aleta apoyada`); assert.ok(gesto < 6, `${k} da un tirón: ${cual}`);
}

// ── La cría no pasa por donde sube ──
for (const hoy of ['2026-12-30', '2027-06-10', '2027-09-02']) { esElDia(hoy); let cerca = Infinity; for (const q of visitas(hoy)) { if (q.playa !== 'frente') continue; const v = visita('frente', q.k, tallaDe(q.k)); for (let t = 0; t < v.T[6]; t += 1) { const a = donde(v, t), b = haceLaCria(q.de + t); cerca = min(cerca, hypot(a.x - b.x, a.z - b.z)); } } console.log(`${hoy}: la cría les pasa a ${cerca.toFixed(0)} m`); assert.ok(cerca > 14, 'la cría les pasa encima'); }
console.log('Las que anidan: ✓');
