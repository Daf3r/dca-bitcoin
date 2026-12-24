// (610) Los animales sueltos, medidos con sus propios recorridos y sin navegador: que nadie se quede plantado en un sitio, que dos vueltas
// seguidas no sean la misma, que nadie atraviese lo que hay en el prado, y que los de la plaza se vean casi todos los días del año.
// Usa Three.js de valle3d: `npm ci --prefix valle3d`.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { momentoEn } from '../app/static/fechas-3d.js';
import { cabeAnimal, DIARIO } from '../valle3d/fuente/guiones.js';
import { MOMENTO } from '../valle3d/fuente/momentos.js';
import { estorbos } from '../valle3d/fuente/paseo.js';
import { TROPA } from '../valle3d/fuente/rutas.js';
import { CLAROS } from '../valle3d/fuente/visitas.js';

const DE_LA_PLAZA = ['gallo', 'garrobo', 'zanates', 'tecolote'], DE_TIERRA = ['venado', 'gallina', 'conejo', 'ardilla', 'rana', 'cusuco', 'perro', 'gato'], PASO = 0.1;
/** Lo más que se queda en un sitio (segundos) y qué parte del rato puede estar quieto. Un búho vela en su rama y un garrobo toma el sol. */
const REGLA = { buho: [270, 1], tecolote: [270, 1], garrobo: [30, 0.85] }, SEGUNDOS = 15, PARTE = 0.6;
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
  if (cual !== 'ancho' && DE_LA_PLAZA.includes(k)) continue; // la plaza es la misma en los tres encuadres
  const R = TROPA[k](cual, lugar).flatMap((t) => t.recs ?? [t.rec]), [tope, parte] = REGLA[k] ?? [SEGUNDOS, PARTE], E = estorbos(cual, lugar), e = lugar[2];
  const V = R.map((rec) => Array.from({ length: rec.cuantos }, (_, g) => vuelta(rec, g, !DE_TIERRA.includes(k) ? undefined : (o, t) => {
    // A pie no se atraviesa nada: al tocón y a la piedra se sube uno, y a la flor solo se arrima.
    E.forEach(([x, z, r], i) => { const d = Math.hypot(o.x - x, o.z - z) - r; if (d < -0.15 && !(i === 0 || i === 2)) males.push(`${cual}, ${k}, vuelta ${g}: a los ${t.toFixed(1)} s está dentro de lo que hay en ${x.toFixed(1)}, ${z.toFixed(1)}`); });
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
assert.deepEqual([...new Set(males)].slice(0, 20), []);

// Los de la plaza guardan al menos un metro con el perro, que cuida la entrada (mascotas.js: PERRO).
for (const k of ['gallo', 'garrobo', 'zanates']) for (const { rec } of TROPA[k]('ancho', [0, 0, 1])) for (let t = 0, o = {}; t < rec.ciclo * rec.cuantos; t += PASO) {
  rec.en(t, o);
  if (!o.fuera && o.y < 3) assert.ok(Math.hypot(o.x + 29.6, o.z - 111.4) > 2.1, `${k} se arrima al perro a los ${t.toFixed(1)} s`);
}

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
