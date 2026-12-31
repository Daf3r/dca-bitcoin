// (610) Los animales sueltos, medidos con sus propios recorridos y sin navegador: que nadie se quede plantado en un sitio, que dos vueltas
// seguidas no sean la misma, que nadie atraviese lo que hay en el prado, y que los de la plaza se vean casi todos los días del año.
// Usa Three.js de valle3d: `npm ci --prefix valle3d`.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { momentoEn } from '../app/static/fechas-3d.js';

// (851) Con MUNDO, los de ese mapa: su terreno, sus plantas y sus animales.
const PIDE = { escuela: 'enPared', guiones: 'cabeAnimal, DIARIO', laguna: 'VUELTA', momentos: 'MOMENTO', paseo: 'estorbos', patos: 'patos', rutas: 'TROPA', terreno: 'AGUA, altura', visitas: 'CLAROS' }, { MUNDO } = process.env;
/** @type {any} */
const deValle = {};
if (MUNDO) {
  /** @type {any} */ (globalThis).document ??= { createElement: () => ({ getContext: () => null, style: {} }), documentElement: { dataset: { mundo: MUNDO } } };
  const { build } = await import('../valle3d/mundos.mjs'), { outputFiles } = await build({ stdin: { contents: `import './aparte.js'; ${Object.entries(PIDE).map(([k, q]) => `export { ${q} } from './${k}.js';`).join(' ')}`, resolveDir: new URL('../valle3d/fuente', import.meta.url).pathname }, write: false, bundle: true, format: 'esm', target: 'es2022', platform: 'node', logLevel: 'error' });
  Object.assign(deValle, await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`));
} else for (const k of Object.keys(PIDE)) Object.assign(deValle, await import(`../valle3d/fuente/${k}.js`));
const { enPared, cabeAnimal, DIARIO, VUELTA, MOMENTO, estorbos, patos, TROPA, AGUA, altura, CLAROS } = deValle;

const DE_LA_PLAZA = ['gallo', 'garrobo', 'zanates', 'tecolote'], DE_TIERRA = ['venado', 'gallina', 'conejo', 'ardilla', 'rana', 'cusuco', 'perro', 'gato', 'punche'], PASO = 0.1;
/** Lo más que se queda en un sitio (segundos) y qué parte del rato puede estar quieto. Un búho vela en su rama y un garrobo toma el sol. */
const REGLA = { buho: [270, 1], tecolote: [270, 1], garrobo: [30, 0.85] }, SEGUNDOS = 15, PARTE = 0.6;
/** En la montaña tortuga, el prado del teléfono es angosto: queda entre la plaza y la tortuga de arena. Solo ahí se da un segundo y dos por ciento más. */
const angosto = (cual) => MUNDO === 'tortuga' && cual === 'alto';
const nombre = (k, q, cuantos) => (cuantos > 1 ? `${k} ${q + 1}` : k);

/** Una vuelta entera: dónde se paró (más de segundo y medio sin salir de 35 cm), cuánto se le vio y lo que pisó. */
function vuelta(rec, g, mira) {
  const paradas = [], o = {};
  let visto = 0, ini = null, t0 = 0;
  for (let t = 0; t <= rec.ciclo; t += PASO) {
    if (t < rec.ciclo) rec.en(g * rec.ciclo + t, o); else o.fuera = true;
    if (!o.fuera) { visto += PASO; mira?.(o, t); }
    if (!o.fuera && ini && Math.hypot(o.x - ini[0], o.y - ini[1], o.z - ini[2]) <= 0.35) continue;
    if (ini && t - t0 > 1.5) paradas.push({ t: t0, dura: t - t0, x: ini[0], z: ini[2] });
    ini = o.fuera ? null : [o.x, o.y, o.z]; t0 = t;
  }
  return { paradas, visto, quieto: paradas.reduce((a, p) => a + p.dura, 0) / visto };
}

const males = [], peor = { dura: 0, quieto: 0 };
for (const [cual, lugar] of Object.entries(CLAROS)) for (const k of Object.keys(TROPA)) {
  if (cual === 'circo' && DE_LA_PLAZA.includes(k)) continue; // la plaza es la misma en los tres encuadres
  const R = TROPA[k](cual, lugar).flatMap((t) => t.recs ?? [t.rec]), [tope, parte] = REGLA[k] ?? [SEGUNDOS + (angosto(cual) ? 1 : 0), PARTE + (angosto(cual) ? 0.02 : 0)], E = estorbos(cual, lugar), e = lugar[2];
  const V = R.map((rec) => Array.from({ length: rec.cuantos }, (_, g) => vuelta(rec, g, !DE_TIERRA.includes(k) ? undefined : (o, t) => {
    // A pie no se atraviesa nada: al tocón y a la piedra se sube uno, y a la flor solo se arrima.
    E.forEach(([x, z, r], i) => { const d = Math.hypot(o.x - x, o.z - z) - r; if (d < -0.15 && !(i === 0 || i === 2)) males.push(`${cual}, ${k}, vuelta ${g}: a los ${t.toFixed(1)} s está dentro de lo que hay en ${x.toFixed(1)}, ${z.toFixed(1)}`); });
    if (enPared(o.x, o.z, 0.5)) males.push(`${cual}, ${k}, vuelta ${g}: a los ${t.toFixed(1)} s atraviesa la escuela en ${o.x.toFixed(1)}, ${o.z.toFixed(1)}`);
  })));
  V.forEach((W, q) => W.forEach((v, g) => {
    const quien = `${cual}, ${nombre(k, q, R.length)}, vuelta ${g}`, larga = v.paradas.reduce((a, p) => (p.dura > a.dura ? p : a), { dura: 0, t: 0 });
    assert.ok(v.visto > 45, `${quien}: se le ve ${v.visto.toFixed(0)} s`);
    if (larga.dura > tope) males.push(`${quien}: ${larga.dura.toFixed(1)} s en el mismo sitio, desde el segundo ${larga.t.toFixed(0)}`);
    if (v.quieto > parte) males.push(`${quien}: quieto el ${Math.round(100 * v.quieto)} % del rato`);
    if (!REGLA[k]) { peor.dura = Math.max(peor.dura, larga.dura); peor.quieto = Math.max(peor.quieto, v.quieto); }
    // La vuelta que sigue va por otros sitios (quien duerme en su rama tiene una sola).
    if (W.length > 1) {
      const w = W[(g + 1) % W.length], iguales = v.paradas.filter((p, i) => w.paradas[i] && Math.hypot(p.x - w.paradas[i].x, p.z - w.paradas[i].z) < 0.5).length;
      if (iguales > v.paradas.length / 2) males.push(`${quien}: la que sigue repite ${iguales} de sus ${v.paradas.length} paradas en el mismo orden`);
    } else if (!REGLA[k]) males.push(`${quien}: solo tiene una vuelta`);
  }));
  // La venada y su cría van juntas, y ninguna se mete en la otra.
  if (k === 'venado') for (let t = 0; t < R[0].ciclo * R[0].cuantos; t += PASO) { const [a, b] = R.map((r) => r.en(t, {})); if (!a.fuera && !b.fuera && Math.hypot(a.x - b.x, a.z - b.z) < 1.9 * e) males.push(`${cual}, la venada y su cría a ${Math.hypot(a.x - b.x, a.z - b.z).toFixed(1)} m a los ${t.toFixed(0)} s`); }
}
// (613) Si hay que irse a media vuelta, cada quien se va desde donde esté: sin desaparecer, sin saltos y sin pisar nada.
for (const [cual, lugar] of Object.entries(CLAROS)) for (const k of Object.keys(TROPA)) {
  const R = TROPA[k](cual, lugar).flatMap((t) => t.recs ?? [t.rec]), E = estorbos(cual, lugar);
  for (let t = 5; t < R[0].ciclo * R[0].cuantos; t += R[0].ciclo / 9.3) {
    const O = R.map((rec) => rec.en(t, {})), H = R.map((rec, i) => (O[i].fuera ? null : rec.huye({ ...O[i] }, rec.u(t), rec.cual(t)))), antes = [], quien = `${cual}, ${k}: si se va en el segundo ${t.toFixed(0)}`;
    for (let u = 0; u < 40; u += 0.05) {
      const P = H.map((h) => (h ? h.en(u, {}) : { fuera: true }));
      if (!u) P.forEach((p, i) => { if (H[i] && (p.fuera || Math.hypot(p.x - O[i].x, p.y - O[i].y, p.z - O[i].z) > 0.35)) males.push(`${quien}, desaparece o da un salto`); });
      if (P.every((p) => p.fuera)) break;
      if (u > 35) { males.push(`${quien}, tarda demasiado`); break; }
      P.forEach((p, i) => {
        if (p.fuera) return;
        if (antes[i] && Math.hypot(p.x - antes[i].x, p.y - antes[i].y, p.z - antes[i].z) > 0.65) males.push(`${quien}, da un tirón a los ${u.toFixed(1)} s`);
        if (u > 1 && DE_TIERRA.includes(k)) E.forEach(([x, z, r], j) => { if (!(j === 0 || j === 2) && Math.hypot(p.x - x, p.z - z) - r < -0.15) males.push(`${quien}, atraviesa lo que hay en ${x.toFixed(1)}, ${z.toFixed(1)}`); });
        if (DE_TIERRA.includes(k) && enPared(p.x, p.z, 0.5)) males.push(`${quien}, atraviesa la escuela en ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`);
        antes[i] = p;
      });
      if (k === 'venado' && P.every((p) => !p.fuera) && Math.hypot(P[0].x - P[1].x, P[0].z - P[1].z) < 1.6 * lugar[2]) males.push(`${quien}, la venada y su cría se enciman a los ${u.toFixed(1)} s (${Math.hypot(P[0].x - P[1].x, P[0].z - P[1].z).toFixed(1)} m)`);
    }
  }
}
assert.deepEqual([...new Set(males)].slice(0, 20), []);

// Los de la plaza guardan al menos un metro con el perro, que cuida la entrada (mascotas.js: PERRO).
for (const k of ['gallo', 'garrobo', 'zanates']) for (const { rec } of TROPA[k]('ancho', [0, 0, 1])) for (let t = 0, o = {}; t < rec.ciclo * rec.cuantos; t += PASO) {
  rec.en(t, o);
  if (!o.fuera && o.y < 3) assert.ok(Math.hypot(o.x + 29.6, o.z - 111.4) > 2.1, `${k} se arrima al perro a los ${t.toFixed(1)} s`);
  // Y si se va a media vuelta, tampoco le pasa por encima.
  if (!o.fuera && Math.round(t / PASO) % 73 === 0) for (let u = 0, h = rec.huye({ ...o }, rec.u(t), rec.cual(t)), p = {}; u < 20 && !p.fuera; u += PASO) assert.ok(h.en(u, p).fuera || p.y > 2.6 || Math.hypot(p.x + 29.6, p.z - 111.4) > 1.2, `${k} le pasa por encima al perro al irse en el segundo ${t.toFixed(0)}`);
}

// (613) Los patos: por toda la laguna, sin subirse a la orilla, al muelle, a la barca ni unos a otros, y sin tirones. El pez salta lejos de ellos.
const flota = patos(VUELTA), lugares = [], PEZ = [[33.6, 96.9], [35.4, 98.6], [32.4, 98.9], [33.4, 94.4]];
const nadan = (f, t, libre) => { const l = []; const enVuelta = f.mueve(t, libre, AGUA, (_i, _m, x, z, g) => l.push([x, z, g])); return { l, enVuelta }; };
const lejos = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), gira = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
let brinco = null, peorPez = 9;
for (let t = 0, w = null; t < flota.ciclo * 4; t += PASO) {
  const { l } = nadan(flota, t, true), de = Math.floor(t / 46), s = (t - de * 46 - 21) / 1.5;
  for (const [i, p] of l.entries()) {
    const quien = `${i ? `el patito ${i}` : 'la mamá pata'} a los ${t.toFixed(1)} s`, muelle = Math.hypot(Math.max(37.3 - p[0], 0, p[0] - 47.6), Math.max(94.1 - p[1], 0, p[1] - 96.7));
    assert.ok(AGUA - altura(p[0], p[1]) > 0.3, `${quien} se sale del agua en ${p.slice(0, 2).map((v) => v.toFixed(1))}`);
    assert.ok(muelle > 0.42, `${quien} se mete en el muelle`);
    for (let j = 0; j < i; j++) assert.ok(lejos(p, l[j]) > 0.55, `${quien} se encima de otro`);
    if (w) { assert.ok(lejos(p, w[i]) < 0.18, `${quien} da un tirón de ${lejos(p, w[i]).toFixed(2)} m`); assert.ok(gira(p[2], w[i][2]) < 0.2, `${quien} se da la vuelta de golpe`); }
  }
  if (s > 0 && s < 1) { if (brinco?.de !== de) brinco = { de, en: PEZ[flota.lejos(PEZ)] }; for (const p of l) peorPez = Math.min(peorPez, lejos(p, [brinco.en[0] + (s - 0.5) * 2.1, brinco.en[1] + (s - 0.5) * 0.5])); }
  if (t < flota.ciclo) lugares.push(l[0]);
  w = l;
}
assert.ok(peorPez > 0.6, `el pez salta a ${peorPez.toFixed(2)} m de un pato`);
assert.ok(Math.max(...lugares.map((p) => p[0])) - Math.min(...lugares.map((p) => p[0])) > 13, 'los patos no recorren la laguna');
// Si llegan los barquitos de papel a medio paseo, se dan prisa en volver a su vuelta.
const aprisa = patos(VUELTA);
let vuelven = 0;
nadan(aprisa, 40, true);
for (let t = 40; t < 120; t += PASO) if (!nadan(aprisa, t, false).enVuelta) vuelven = t - 40;
assert.ok(vuelven > 5 && vuelven < 40, `los patos tardan ${vuelven.toFixed(0)} s en despejar el agua`);

// Y se ven casi todos los días en que les toca: antes bastaba con que los vecinos estuvieran en lo de siempre para que no bajaran.
const ctx = { window: {}, localStorage: { getItem: () => null }, document: { documentElement: { style: { setProperty() {} }, dataset: {}, toggleAttribute() {} }, querySelectorAll: () => [], addEventListener() {} }, addEventListener() {}, setInterval() {}, setTimeout() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) };
ctx.window = ctx;
vm.runInNewContext(fs.readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
const C = ctx.libroCielo, toca = {}, sale = {}, apunta = (l, a, f) => { l[a] ??= new Set(); l[a].add(f); };
for (let i = 0; i < 365; i++) {
  const f = new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10);
  for (let h = 0; h < 24; h += 0.25) {
    const a = C.animalDelPueblo(f, h);
    if (!a) continue;
    const u = momentoEn(C, f, h);
    apunta(toca, a, f);
    if (cabeAnimal(MOMENTO[u] ?? DIARIO[u] ?? '', a)) apunta(sale, a, f);
  }
}
const dias = Object.fromEntries(Object.keys(toca).map((k) => [k, [sale[k]?.size ?? 0, toca[k].size]]));
for (const [k, minimo] of [['gallo', 0.95], ['garrobo', 0.85], ['zanates', 0.6], ['tecolote', 0.95]]) assert.ok(dias[k][0] >= minimo * dias[k][1], `${k}: se le ve ${dias[k][0]} días de los ${dias[k][1]} que le tocan`);
// En una fiesta, con lluvia o en Semana Santa, la plaza es de los vecinos.
for (const m of ['lluvia', 'charcos', 'barquitos', 'silencio', 'posada', 'funcion', 'domingo', 'baile', 'rockola']) for (const k of DE_LA_PLAZA) assert.equal(cabeAnimal(m, k), false, `${k} no baja con ${m}`);

console.log(`Animales sueltos: la parada más larga, ${peor.dura.toFixed(1)} s; el más quieto, ${Math.round(100 * peor.quieto)} % del rato. Días del año: ${Object.entries(dias).map(([k, [a, b]]) => `${k} ${a} de ${b}`).join(', ')}.`);
