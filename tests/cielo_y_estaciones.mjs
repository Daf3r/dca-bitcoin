// (530 y siguientes) El cielo y las estaciones: las cuentas del lote, sin navegador. Todo sale de la fecha y la hora.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { interes, planoSiguiente } from '../app/static/director-camara.js';
import { momentoDelDia } from '../app/static/fechas-3d.js';

const ctx = { window: {}, localStorage: { getItem: () => null }, document: { documentElement: { style: { setProperty() {} }, dataset: {}, toggleAttribute() {} }, querySelectorAll: () => [], addEventListener() {} }, console };
ctx.window = ctx;
vm.runInNewContext(fs.readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
const C = ctx.libroCielo, dias = (anio) => Array.from({ length: 365 }, (_, i) => new Date(Date.UTC(anio, 0, 1 + i)).toISOString().slice(0, 10));

// ── 530 · Verde en invierno, dorado en verano ──
const seca = dias(2027).map((f) => [f, C.sequia(f)]);
assert.ok(seca.every(([, v]) => v >= 0 && v <= 1));
assert.ok(seca.every(([, v], i) => !i || Math.abs(v - seca[i - 1][1]) < 0.04), 'de un día a otro no se nota');
assert.ok(Math.abs(C.sequia('2026-12-31') - C.sequia('2027-01-01')) < 0.02, 'el año nuevo no da un salto');
assert.deepEqual(['2027-03-15', '2027-04-30', '2027-06-20', '2027-10-31'].map(C.sequia), [1, 1, 0, 0]);
const entre = (a, b) => seca.filter(([f]) => f >= `2027-${a}` && f <= `2027-${b}`).map(([, v]) => v);
assert.ok(entre('11-01', '12-31').every((v, i, l) => !i || v > l[i - 1]), 'de noviembre a Navidad se va secando');
assert.ok(entre('05-01', '06-10').every((v, i, l) => !i || v < l[i - 1]), 'en mayo reverdece poco a poco');
assert.ok(C.sequia('2027-07-28') > 0.05 && C.sequia('2027-07-28') < 0.2, 'en la canícula, apenas');

// ── 531 · Luna llena ──
const plenas = dias(2027).filter(C.plenilunio);
assert.ok(plenas.length >= 12 && plenas.length <= 13, `una por luna: ${plenas}`);
assert.ok(plenas.every((f, i) => !i || [29, 30, 31].includes((Date.parse(f) - Date.parse(plenas[i - 1])) / 864e5)), 'una vez al mes');
for (const f of plenas) {
  assert.ok(C.plata(f, 21) > 0.95 && C.plata(f, 21) === C.plata(new Date(Date.parse(f) + 864e5).toISOString().slice(0, 10), 2), `${f}: la plata dura toda la noche`);
  assert.equal(C.plata(new Date(Date.parse(f) + 7 * 864e5).toISOString().slice(0, 10), 21), 0, 'a la semana ya no hay');
}
// El músico toca de diez a once y media, y solo si la plaza se iba a dormir.
assert.deepEqual([['duerme', 21.9], ['duerme', 22], ['duerme', 23.4], ['duerme', 23.5], ['nb-cena', 22]].map(([t, h]) => momentoDelDia(t, '2027-03-22', h, false, '', true)), ['duerme', 'luna', 'luna', 'duerme', 'nb-cena']);
assert.equal(momentoDelDia('duerme', '2027-03-22', 22.5), 'duerme');

// ── 532 · Las Gemínidas ──
assert.deepEqual([['12-12', 23], ['12-13', 18.9], ['12-13', 19], ['12-14', 4.9], ['12-14', 5], ['12-14', 23], ['12-15', 2], ['12-15', 19]].map(([d, h]) => C.geminidas(`2026-${d}`, h)), [false, false, true, true, false, true, true, false]);
for (const h of [20, 23, 3]) assert.ok(interes({ h, estrellas: true }).cumbre >= 1.8 && planoSiguiente({ h, estrellas: true, tren: null, falta: 99 }, { antes: ['portada'], lleva: 200, toca: 100 }).lugar === 'cumbre', 'la cámara va con los que cuentan estrellas');

console.log('El cielo y las estaciones: las cuentas, bien.');
