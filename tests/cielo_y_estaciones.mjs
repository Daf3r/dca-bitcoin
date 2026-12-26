// (530 y siguientes) El cielo y las estaciones: las cuentas del lote, sin navegador. Todo sale de la fecha y la hora.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { interes, planoSiguiente } from '../app/static/director-camara.js';
import { luces, momentoDelDia, sinLuz } from '../app/static/fechas-3d.js';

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

// ── 580 · Los farolitos: esa tarde no llueve, y de noche no hay charcos ──
for (const y of [2026, 2027, 2028, 2029]) assert.ok([15, 18, 20].every((h) => !['saltos', 'charcos'].includes(C.tiempo(`${y}-09-07`, h).suelo)), `${y}: el 7 de septiembre, seco`);
for (const h of [17.75, 18, 18.2, 19, 21.9]) assert.equal(momentoDelDia(C.turno('2027-09-07', h), '2027-09-07', h), 'ahuachapan', `a las ${h}`);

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

// ── 533 · La noche que se va la luz ──
globalThis.window = ctx;
const { galaDelDia, otroDia } = await import('../app/static/dia-3d.js');
// ── 654 · De qué fiesta se viste la montaña: del día entero, y nunca dos a la vez ──
assert.deepEqual(['2026-03-28', '2026-03-29', '2026-04-01', '2026-04-02', '2026-04-03', '2026-04-04', '2026-04-05', '2026-04-06'].map(galaDelDia), ['', 'santa', 'santa', 'calla', 'calla', 'santa', 'pascua', ''], 'de Ramos a Pascua');
assert.deepEqual(['07-31', '08-01', '08-06', '08-07', '09-06', '09-07', '09-15', '09-16', '10-31', '11-01', '11-02', '11-03', '11-30', '12-01', '01-06', '01-07'].map((d) => galaDelDia(`2027-${d}`)),
  ['', 'agosto', 'agosto', '', '', 'patria', 'patria', '', '', 'difuntos', 'difuntos', '', '', 'navidad', 'navidad', '']);
for (const f of dias(2027)) assert.equal(galaDelDia(f) === 'calla', ['jueves', 'viernes'].includes(C.fiestaDelAnio(f)), `${f}: calla lo mismo que la campana`);
for (const h of [3, 9, 15, 21]) assert.equal(otroDia('2027-08-05', h).gala, 'agosto', 'del día entero');

const cortes = [2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035].map((a) => dias(a).filter(C.apagon));
assert.ok(cortes.every((l) => l.length === 1 || l.length === 2) && new Set(cortes.map((l) => l.length)).size === 2 && cortes.every((l) => l.at(-1).slice(5) >= '05-10' && l.at(-1).slice(5) <= '10-20'), `una o dos noches al año: ${cortes.map((l) => l.length)}`);
assert.ok(cortes.flat().some((f) => new Date(`${f}T12:00:00Z`).getUTCDay() === 2), 'alguna cae en martes');
for (const f of cortes.flat()) {
  assert.ok(new Date(`${f}T12:00:00Z`).getUTCDay() !== 5 && C.turno(f, 21) === 'fresca' && C.plata(f, 21) === 0 && C.tiempo(f, 20.5).estado === 'despejado' && !C.llueveLaTarde(f), `${f}: una noche cualquiera, sin luna y sin lluvia`);
  const [antes, oscuro, vuelve, tarde] = [20.4, 20.6, 21.5, 22].map((h) => otroDia(f, h));
  const martes = new Date(`${f}T12:00:00Z`).getUTCDay() === 2; // (584) los martes, a esa hora, la maestra lee un cuento: acaba y entonces se va la luz
  assert.deepEqual([antes.turno, oscuro.turno, vuelve.turno, tarde.turno], [martes ? 'cuentos' : 'fresca', 'apagon', 'heroe', 'duerme'], f);
  assert.deepEqual([antes, oscuro, vuelve].map((d) => Boolean(d.invierno().luces.apagon)), [false, true, false]);
  assert.deepEqual([antes, oscuro, vuelve].map((d) => d.trasCuento), [false, martes, false], `${f}: tras el cuento siguen sus mismas velitas`);
  assert.ok(oscuro.invierno().luces.sale, 'el farolero hace su ronda');
}
assert.deepEqual([[true, 20.4], [true, 20.5], [true, 21.5], [true, 22], [false, 21]].map(([es, h]) => sinLuz(es, h)), ['', 'apagon', 'heroe', '', '']);
assert.equal(momentoDelDia('vi-telescopio', '2027-03-02', 20.7, false, '', false, 'apagon'), 'vi-telescopio', 'una visita manda');
assert.equal(luces('2027-03-02', 20.7).apagon, undefined);

// ── 534 · Verano en la laguna ──
const enAgua = (f, h) => otroDia(f, h).turno;
assert.deepEqual([['2027-03-27', 6.5], ['2027-03-27', 7], ['2027-03-27', 15.9], ['2027-03-27', 16.5], ['2027-03-28', 9], ['2027-03-28', 12]].map(([f, h]) => enAgua(f, h)), ['amanece', 'sg-lago', 'sg-solo', 'sg-vuelven', 'misa', 'sg-solo']);
const bano = dias(2027).filter((f) => enAgua(f, 14.5) === 'canicula');
assert.ok(bano.length >= 20 && bano.every(C.canicula) && !bano.some(C.llueveLaTarde), `las tardes de la canícula: ${bano.length}`);
assert.deepEqual([13.9, 14, 16.9, 17].map((h) => enAgua('2027-07-20', h) === 'canicula'), [false, true, true, false]);
assert.equal(enAgua('2027-07-18', 15.5), 'tp-mejenga', 'el domingo hay partido');
for (const momento of ['gloria', 'canicula']) assert.equal(planoSiguiente({ h: 15, momento, tren: null, falta: 99 }, { antes: ['portada'], lleva: 200, toca: 100 }).lugar, 'laguna', `${momento}: la cámara va al agua`);

// ── 554 · Un día en la playa ──
const enPlaya = dias(2027).filter((f) => enAgua(f, 12) === 'playa');
assert.deepEqual(enPlaya, ['2027-03-22', '2027-03-23', '2027-03-24', '2027-08-01', '2027-08-02', '2027-08-03', '2027-08-04'], 'de lunes a miércoles Santo y del 1 al 4 de agosto');
assert.deepEqual([[22, 7.9], [22, 8], [22, 16.9], [22, 17], [25, 12], [26, 12], [27, 12]].map(([d, h]) => enAgua(`2027-03-${d}`, h) === 'playa'), [false, true, true, false, false, false, false], 'de ocho a cinco; jueves y viernes hay silencio, y el sábado van a la laguna');
assert.ok(enAgua('2027-08-01', 9) === 'misa' && enAgua('2027-08-01', 10) === 'playa' && enAgua('2027-08-05', 12) === 'ag-almuerzo' && enAgua('2027-08-04', 15) !== 'canicula', 'el domingo, después de misa; el 5, la fiesta es en la plaza');
assert.ok(enAgua('2028-04-10', 10) === 'playa' && otroDia('2027-03-22', 12).playaHasta === 17 && !otroDia('2027-03-10', 12).playaHasta, 'la fecha sale de la Pascua, y se sabe a qué hora se vuelven');
for (const f of enPlaya) for (let h = 8; h < 22; h += 0.25) assert.ok(enAgua(f, h) !== 'playa' || !/^(ss|sg|ag)-/.test(C.turno(f, h)), `${f} ${h}`);
assert.equal(planoSiguiente({ h: 11, momento: 'playa', tren: null, falta: 99 }, { antes: ['portada'], lleva: 200, toca: 100 }).lugar, 'playa');

// ── 535 · Los menús cambian con la estación ──
assert.deepEqual(['2027-01-06', '2027-01-07', '2027-04-30', '2027-05-01', '2027-07-14', '2027-07-20', '2027-08-01', '2027-08-06', '2027-08-07', '2027-08-16', '2027-10-31', '2027-11-01', '2027-11-30', '2027-12-01'].map(C.adorno),
  ['luces', '', '', 'gotas', 'gotas', '', 'picado', 'picado', '', 'gotas', 'gotas', 'hojas', 'hojas', 'luces']);

console.log('El cielo y las estaciones: las cuentas, bien.');
