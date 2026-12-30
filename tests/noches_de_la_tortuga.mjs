// (846) Las noches especiales de la montaña tortuga: salen de la luna y solo de noche; las tortuguitas de la luna llena llegan todas al mar, ninguna encima de otra, y a esas horas no hay ninguna grande en la playa; en la arribada, ninguna golfina toca a otra.
// Sin navegador; necesita npm ci --prefix valle3d.
import assert from 'node:assert/strict';
import { semanaDelCirco } from '../app/static/en-el-pueblo.js';
import { carga } from './medidas_3d.mjs';

const { ARRIBAN, hayArribada, visitasDe, veces, enSuCarril, donde, haceLaCria, esElDia, sinLuna, lunaDe, nacenHoy, nocheDe, SALEN, hermana, dondeVa, TABLA, DURA, visitas, visita, tallaDe } = await carga('tortuga', "export { ARRIBAN, hayArribada, sinLuna, lunaDe, nacenHoy, nocheDe, SALEN } from './noches.js'; export { visitasDe, veces, enSuCarril } from './arribada.js'; export { haceLaCria } from './cria-dia.js'; export { esElDia } from './cria-rutas.js'; export { hermana, dondeVa, TABLA, DURA } from './bajan-crias.js'; export { visitas, visita, donde } from './anidan-dia.js'; export { tallaDe } from './anidan-especies.js';");
const { abs, hypot, max, min } = Math, dias = Array.from({ length: 365 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10));

// ── Qué noches ── Las lunas de 2027 en El Salvador, de las tablas. La cuenta de la app usa el mes lunar medio, que se aparta hasta medio día: por eso, dos noches de margen.
const LLENA = ['01-22', '02-20', '03-22', '04-20', '05-20', '06-18', '07-18', '08-16', '09-15', '10-14', '11-13', '12-12'], NUEVA = ['01-07', '02-05', '03-07', '04-05', '05-05', '06-04', '07-03', '08-02', '08-31', '09-30', '10-29', '11-28', '12-27'];
const cerca = (/** @type {string} */ d, /** @type {string[]} */ l) => l.some((x) => abs(Date.parse(`2027-${x}`) - Date.parse(d)) <= 2 * 864e5);
const brilla = dias.filter((d) => sinLuna(lunaDe(d)) > 0.5), nacen = dias.filter(nacenHoy);
for (const d of brilla) assert.ok(cerca(d, NUEVA), `${d}: el mar brilla y no es luna nueva`);
for (const d of nacen) assert.ok(cerca(d, LLENA) && !semanaDelCirco(d), `${d}: nacen y no es luna llena, o está la carpa`);
for (const x of NUEVA) assert.ok(brilla.some((/** @type {string} */ d) => cerca(d, [x])), `la luna nueva del ${x} no enciende el mar`);
for (const x of LLENA) assert.ok(nacen.some((/** @type {string} */ d) => cerca(d, [x])), `con la luna llena del ${x} no nace ninguna`);
assert.equal(nocheDe('2027-06-19', 4 * 3600), '2027-06-18'); assert.equal(nocheDe('2027-06-18', 20 * 3600), '2027-06-18');

// ── Con la playa libre ──
for (const d of [...nacen, ...nacen.map((/** @type {string} */ x) => new Date(Date.parse(x) + 864e5).toISOString().slice(0, 10))]) for (const v of visitas(d).filter((/** @type {any} */ q) => q.playa === 'frente')) {
  const a = v.de - 45, b = v.de + visita('frente', v.k, tallaDe(v.k)).T[6] + 90; for (const s of SALEN) assert.ok(s + DURA < a || s - 60 > b, `${d}: a las ${(s / 3600).toFixed(2)} todavía anda ${v.k} en la playa`);
}

// ── Las sesenta ──
const l = TABLA.map((/** @type {any} */ q, /** @type {number} */ i) => hermana(q, i)); let juntas = 9, ultima = 0, aLaVez = 0; const mojadas = new Set(), antes = new Map();
for (let t = 0; t < DURA; t += 0.25) {
  const p = l.map((/** @type {any} */ q) => dondeVa(q, t)); aLaVez = max(aLaVez, p.filter(Boolean).length);
  p.forEach((/** @type {any} */ h, /** @type {number} */ i) => {
    if (!h) return; ultima = t; if (h.d > l[i].c.moja) mojadas.add(i); const a = antes.get(i); if (a) assert.ok(hypot(h.p[0] - a[0], h.p[1] - a[1]) < 0.42, `la ${i} brinca a los ${t} s`); antes.set(i, h.p);
    for (let j = 0; j < i; j++) if (p[j]) juntas = min(juntas, hypot(h.p[0] - p[j].p[0], h.p[1] - p[j].p[1]));
  });
}
assert.equal(l.length, 60); assert.equal(mojadas.size, 60, 'alguna no llegó al mar'); assert.ok(juntas > 0.95, `dos pasan a ${juntas.toFixed(2)} m`); assert.ok(ultima < DURA - 2, 'la última no alcanza a irse');
console.log(`el mar brilla ${brilla.length} noches al año; nacen en ${nacen.length}: sesenta cada vez, hasta ${aLaVez} a la vista, a ${juntas.toFixed(2)} m cuando más cerca`);

// ── La arribada ──
const arriba = dias.filter(hayArribada), L = visitasDe(tallaDe('golfina')); assert.equal(arriba.length, 6, arriba.join());
for (const d of arriba) {
  assert.ok(!nacen.includes(d) && !brilla.includes(d)); const m = new Date(Date.parse(d) + 864e5).toISOString().slice(0, 10);
  for (const [dia, i] of /** @type {[string, number][]} */ ([[d, 0], [m, 1]])) for (const v of visitas(dia).filter((/** @type {any} */ q) => q.playa === 'frente')) assert.ok(v.de - 45 > ARRIBAN[i][1] || v.de + visita('frente', v.k, tallaDe(v.k)).T[6] + 90 < ARRIBAN[i][0], `${dia}: ${v.k} anda en la playa durante la arribada`);
}
// Su cuerpo en cinco redondeles: la cabeza, el caparazón por delante y por detrás, y cada aleta. [a un lado, adelante, radio]
const CUERPO = [[0, 5.2, 2.1], [0, 1.6, 3.8], [0, -2.2, 3.6], [5.6, 0.6, 1.9], [-5.6, 0.6, 1.9]], { sin, cos } = Math;
const redondeles = (/** @type {any} */ h, /** @type {number} */ k) => CUERPO.map(([a, b, r]) => [h.x + (cos(h.ry) * a + sin(h.ry) * b) * k, h.z + (cos(h.ry) * b - sin(h.ry) * a) * k, r * k]);
let vienen = 0, aire = 9; const hayAhi = []; esElDia(arriba[0]);
for (const [i, [de, a]] of ARRIBAN.entries()) {
  const dura = a - de, van = new Map(); for (const c of L) { assert.ok(veces(c, dura) > 0); if (!i) vienen += veces(c, dura); }
  for (let t = 0; t < dura; t += 1) {
    if (t > 1300 && t < dura - 1300) { van.clear(); continue; } // Cada diez minutos se repite.
    const p = L.map((/** @type {any} */ c) => { const q = enSuCarril(c, t, dura); return q < 0 ? null : donde(c.v, q); }), cria = haceLaCria(de + t); let n = 0;
    p.forEach((/** @type {any} */ h, /** @type {number} */ j) => {
      if (!h) { van.delete(j); return; } n++; const b = van.get(j); if (b) assert.ok(hypot(h.x - b.x, h.z - b.z) < 1.3, `la ${j} brinca a los ${t} s`); van.set(j, h); assert.ok(hypot(h.x - cria.x, h.z - cria.z) > 12, 'la cría anda por ahí');
      const mio = redondeles(h, L[j].talla); for (let k = 0; k < j; k++) if (p[k] && hypot(h.x - p[k].x, h.z - p[k].z) < 7) for (const q of redondeles(p[k], L[k].talla)) for (const w of mio) aire = min(aire, hypot(q[0] - w[0], q[1] - w[1]) - q[2] - w[2]);
    });
    if (!i && t > 700) hayAhi.push(n);
  }
  assert.equal(van.size, 0, 'al terminar, todavía quedaba alguna');
}
assert.ok(aire > 0.45, `dos pasan muy juntas: ${aire.toFixed(2)} m`); assert.ok(min(...hayAhi.slice(0, 600)) >= 7);
console.log(`la arribada, ${arriba.length} noches al año: suben ${vienen} en la primera tanda, de ${min(...hayAhi.slice(0, 600))} a ${max(...hayAhi)} a la vez, a ${aire.toFixed(2)} m cuando más cerca`);
console.log('Las noches de la tortuga: ✓');
