// (841, 843, 844) El día entero de la cría de la montaña tortuga, cada cuarto de segundo y en tres fechas: no brinca ni gira de golpe, y no le pasa encima a la isla del faro, a las aletas de su mamá ni al velero. La manada
// de delfines pasa siempre por el otro lado del mar. Se la ve en los dos lugares de la portada, y el mismo gesto no vuelve al mismo sitio antes de dos horas. Sin navegador; necesita npm ci --prefix valle3d.
import assert from 'node:assert/strict';
import { carga } from './medidas_3d.mjs';

const { haceLaCria, esElDia, planDeHoy, DE_DIA, DE_NOCHE, vidaDelAgua, pasada, enManada, MANADA, elDelfin } = await carga('tortuga', "export { haceLaCria } from './cria-dia.js'; export { esElDia, planDeHoy, DE_DIA, DE_NOCHE } from './cria-rutas.js'; export { vidaDelAgua } from './laguna.js'; export { pasada, enManada, MANADA } from './brincos.js'; export { elDelfin } from './cria-gestos.js';");
const { PI, abs, hypot, max, min } = Math, PASO = 0.25, GESTOS = ['va', 'saluda', 'hunde', 'duerme', 'mira', 'asoma', 'pica', 'burbuja', 'panza', 'rie', 've'];
const vuelta = (/** @type {number} */ a, /** @type {number} */ b) => abs((((b - a + PI) % (2 * PI)) + 2 * PI) % (2 * PI) - PI);
/** Lo que hay en el mar, con el sitio que ocupa: x y z de una esquina a la otra. */
const HAY = { 'la isla del faro': [-137, -109, -98, -79], 'la aleta izquierda de su mamá': [-34, -76, -6, -40], 'la aleta derecha de su mamá': [22, -72, 58, -40] };
/** Medio largo de la cría, con las aletas. */
const MEDIO = 7;
const lejos = (/** @type {number[]} */ [x0, z0, x1, z1], /** @type {number} */ x, /** @type {number} */ z) => hypot(max(x0 - x, 0, x - x1), max(z0 - z, 0, z - z1));

let corre = 0, gira = 0, gesto = 0, cual = '';
const cerca = Object.fromEntries(Object.keys(HAY).map((k) => [k, Infinity])), lados = { derecha: 0, izquierda: 0 }, mar = { x: [Infinity, -Infinity], z: [Infinity, -Infinity] }, FECHAS = ['2026-12-30', '2027-05-14', ''], sitios = new Set();
for (const fecha of FECHAS) {
  esElDia(fecha);
  let antes = haceLaCria(0);
  for (let s = PASO; s <= 86400; s += PASO) {
    const q = haceLaCria(s);
    assert.ok([q.x, q.z, q.ry, ...GESTOS.map((k) => q[k])].every(Number.isFinite), `${s} · un número que no es`);
    const v = hypot(q.x - antes.x, q.z - antes.z) / PASO, g = vuelta(antes.ry, q.ry) / PASO; assert.ok(v < 3.4 && g < 0.6, `${fecha} ${(s / 3600).toFixed(3)} · ${q.hace} a los ${q.w} s: ${v.toFixed(1)} m/s y ${g.toFixed(2)} rad/s`);
    corre = max(corre, v); gira = max(gira, g);
    for (const k of GESTOS) { const d = abs(q[k] - antes[k]) / PASO; if (d > gesto) { gesto = d; cual = `${k} de «${q.hace}» a los ${q.w} s`; } }
    for (const [k, r] of Object.entries(HAY)) cerca[k] = min(cerca[k], lejos(r, q.x, q.z));
    if (q.mira > 0.9 && q.hunde < 0.05 && s > 6 * 3600 && s < 17 * 3600) { lados[q.x > 0 ? 'derecha' : 'izquierda'] += PASO / FECHAS.length; sitios.add(`${Math.round(q.x / 6)} ${Math.round(q.z / 6)}`); }
    if (q.x < 0 && q.z < -100) { mar.x = [min(mar.x[0], q.x), max(mar.x[1], q.x)]; mar.z = [min(mar.z[0], q.z), max(mar.z[1], q.z)]; }
    antes = q;
  }
  // Cada vuelta dura cinco minutos: dos horas son veinticuatro.
  const visto = new Map(), hizo = new Map(); let antesHizo = '', seguidos = 0;
  for (const [n, { l, i, hace }] of planDeHoy()) { if (![...DE_DIA, ...DE_NOCHE].includes(hace)) continue; const k = `${l}${i}${hace}`; if (visto.has(k)) assert.ok(n - visto.get(k) >= 24, `${fecha} · «${hace}» vuelve al mismo sitio a los ${(n - visto.get(k)) * 5} minutos`); visto.set(k, n); hizo.set(hace, (hizo.get(hace) ?? 0) + 1); if (hace === antesHizo) seguidos++; antesHizo = hace; }
  console.log(`${fecha || 'sin fecha'}: ${[...hizo].map(([k, v]) => `${k} ${v}`).join(', ')}`); assert.ok(hizo.size === new Set([...DE_DIA, ...DE_NOCHE]).size, 'hace de todo'); assert.ok(seguidos < 3, 'casi nunca repite el gesto anterior');
}
console.log(`va a ${corre.toFixed(1)} m/s cuando más, gira ${gira.toFixed(2)} rad/s y ningún gesto pasa de ${gesto.toFixed(2)} por segundo (${cual})`);
assert.ok(gesto < 0.8, 'ningún gesto entra de golpe');
for (const [k, d] of Object.entries(cerca)) { console.log(`de ${k} pasa a ${d.toFixed(0)} m`); assert.ok(d > MEDIO, `choca con ${k}`); }
console.log(`se para frente al pueblo ${(lados.derecha / 60).toFixed(0)} minutos a la derecha y ${(lados.izquierda / 60).toFixed(0)} a la izquierda, en ${sitios.size} sitios`);
assert.ok(lados.derecha > 1500 && lados.izquierda > 1500, 'se la ve en los dos lugares');
// Los delfines: la manada nunca anda cerca de ella, menos aún mientras su amigo la visita; nadie aparece ni se va con el cuerpo fuera del agua, y ninguno va a tirones.
{
  let vienen = 0, junto = Infinity, recio = 0; const antes = new Map();
  for (const fecha of FECHAS) {
    esElDia(fecha); const pasadas = new Set();
    for (let s = 5 * 3600; s < 18.5 * 3600; s += 0.1) {
      const q = haceLaCria(s), A = pasada(s, haceLaCria), van = A ? Array.from({ length: MANADA.son }, (_, j) => enManada(A, j, A.w)) : [];
      if (A) pasadas.add(A.n);
      const amigo = q.visita === 'delfin' ? elDelfin(q.w, q.R, q, q.m, 0) : null; assert.ok(!(amigo && van.some(Boolean)), `${fecha} ${s} · la manada pasa mientras su amigo la visita`);
      for (const [k, e] of [['amigo', amigo], ...van.map((v, j) => [`m${j}`, v?.e])]) {
        if (e && k !== 'amigo') junto = min(junto, hypot(e[0] - q.x, e[2] - q.z));
        const a = antes.get(k); if (e && a) { const v = hypot(e[0] - a[0], e[1] - a[1], e[2] - a[2]) / 0.1; recio = max(recio, v); assert.ok(v < 18, `${fecha} ${s} · ${k} pega un brinco: ${v.toFixed(0)} m/s`); } else if (e || a) assert.ok((e ?? a)[1] < -3, `${fecha} ${s} · ${k} aparece o se va a ${(e ?? a)[1].toFixed(1)} m del agua`);
        antes.set(k, e);
      }
    }
    vienen += pasadas.size / FECHAS.length;
  }
  console.log(`la manada pasa unas ${vienen.toFixed(0)} veces al día, a ${junto.toFixed(0)} m de ella cuando más cerca; va a ${recio.toFixed(0)} m/s cuando más`); assert.ok(junto > 60 && vienen > 60, 'la manada pasa lejos de ella, y pasa');
}
// El velero no usa la hora del día: basta con que su camino no toque el rincón de la izquierda.
const G = vidaDelAgua(); let roza = Infinity;
for (let t = 0; t < 480; t += 1) { G.userData.mueve(t); const { x, z } = G.userData.velero.position; roza = min(roza, lejos([mar.x[0], mar.z[0], mar.x[1], mar.z[1]], x, z)); }
console.log(`el velero le pasa a ${roza.toFixed(0)} m`); assert.ok(roza > MEDIO + 3, 'el velero le pasa encima');
console.log('✓ la cría nada el día entero sin brincar ni rozar nada');
