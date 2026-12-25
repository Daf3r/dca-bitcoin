// 570 y 571 · La escuela: cuánto crecen los oseznos, las rayitas de la puerta y el mural. Sin navegador: todo sale de la fecha.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { cartelDeEscuela, MOMENTOS } from '../app/static/dia-3d.js';
import { diaDeMedirse, diaDePintar, LLEVA, mural, rayas, seMide, sePinta, talla } from '../app/static/escuela-3d.js';
import { momentoDelDia } from '../app/static/fechas-3d.js';

// ---------------------------------------------------------------- crecen
const anios = Array.from({ length: 30 }, (_, i) => talla(`${2027 + i}-12-24`));
assert.equal(talla('2026-12-24'), 2.55, 'hoy miden lo de siempre');
assert.ok(anios.every((a, i) => a > (anios[i - 1] ?? 2.55)), 'cada año, un poquito más');
assert.ok(anios.every((a, i) => i < 1 || a - anios[i - 1] < anios[i - 1] - (anios[i - 2] ?? 2.55)), 'y cada año, menos que el anterior');
assert.ok(anios.at(-1) * LLEVA.osezno < 3.4, 'nunca alcanzan a la maestra, y su raya cabe en el marco');
assert.ok(anios[0] - 2.55 > 0.08 && anios[4] - 2.55 > 0.35, 'en unos años se nota');
assert.ok(talla('2009-01-03') >= 1.5, 'en una fecha vieja, de pequeños');

// ---------------------------------------------------------------- las rayitas
assert.deepEqual(['2027', '2028', '2033'].map(diaDeMedirse), ['2027-01-15', '2028-01-17', '2033-01-17'], 'si cae en fin de semana, el lunes');
assert.equal(rayas('2027-01-15', 7.9).length + 1, rayas('2027-01-15', 8).length, 'la raya nueva, cuando se miden');
for (const f of ['2026-12-24', '2031-06-01', '2045-06-01']) {
  const l = rayas(f), dicen = l.filter((r) => r.dice).map((r) => r.alto);
  assert.ok(l.every((r, i) => !i || r.alto > l[i - 1].alto) && l.at(-1).dice, `${f}: suben, y la última lleva su fecha`);
  assert.ok(dicen.every((a, i) => !i || a - dicen[i - 1] > 0.095), `${f}: ninguna fecha encima de otra`);
}

// ---------------------------------------------------------------- el mural
const pintado = await readFile(new URL('../valle3d/fuente/mural.js', import.meta.url), 'utf8'), vinieron = (f) => ({ '2030-03-20': { id: 'boda' }, '2030-08-09': { id: 'cine' }, '2030-12-28': { id: 'globos' }, '2030-05-02': { id: 'viajero' } })[f] ?? null;
for (let a = 2026; a < 2046; a++) {
  const m = mural(`${a}-12-31`, 12, vinieron);
  assert.deepEqual([m.dibujos.length, new Set(m.dibujos).size, m.va], [12, 12, 1], `${a}: doce dibujos distintos al acabar el año`);
  for (const d of m.dibujos) assert.ok(pintado.includes(`\n  ${d}: `), `falta el dibujo ${d}`);
  // Lo que ya está pintado no cambia al pasar los meses.
  for (let i = 1; i <= 12; i++) assert.deepEqual(mural(`${a}-${String(i).padStart(2, '0')}-28`, 12, vinieron).dibujos, m.dibujos.slice(0, i));
}
const visitas = ['boda', 'cine', 'globos', 'telescopio', 'paletero', 'fotografo'];
assert.deepEqual(mural('2030-12-31', 12).dibujos.filter((d) => visitas.includes(d)), [], 'una visita que no vino no se pinta');
assert.ok(!mural('2030-12-31', 12, vinieron).dibujos.includes('globos'), 'ni la que llegó después de pintar');
assert.deepEqual([mural('2027-01-10', 12).va, mural('2027-01-29', 9).va, mural('2027-01-29', 12).va, mural('2027-01-30', 0).va], [0, 0, 1, 1]);
assert.ok(mural('2027-01-29', 10.5).va > 0.2 && mural('2027-01-29', 10.5).va < 0.8, 'esa mañana se ve cómo avanza');
assert.deepEqual([mural('2027-01-10', 12).boceto, mural('2027-01-25', 12).boceto], [false, true]);
for (let i = 0; i < 48; i++) {
  const mes = `${2027 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, '0')}`, d = diaDePintar(mes), w = new Date(`${d}T12:00:00Z`).getUTCDay();
  assert.ok(w > 0 && w < 6 && (!mes.endsWith('12') || d.slice(8) <= '22'), `${d}: entre semana, y en diciembre antes de las fiestas`);
}

// ---------------------------------------------------------------- las dos escenas
assert.ok(seMide('2027-01-15', 9) && !seMide('2027-01-15', 12) && !seMide('2027-01-14', 9) && sePinta('2027-01-29', 10) && !sePinta('2027-01-29', 9));
assert.deepEqual([momentoDelDia('manana', '2027-01-15', 9), momentoDelDia('manana', '2027-01-29', 10), momentoDelDia('tp-lluvia', '2027-07-30', 10), momentoDelDia('manana', '2027-01-15', 7.5)], ['mide', 'pinta', 'tp-lluvia', 'cafe']);
const cartel = (f, h) => { globalThis.window = /** @type {any} */ ({ libroCielo: { dia: () => f, hora: () => h, visitaDelDia: () => null } }); return cartelDeEscuela(); };
assert.equal(cartel('2027-01-15', 9), MOMENTOS.mide);
assert.equal(cartel('2027-04-30', 10), MOMENTOS.pinta);
assert.match(cartel('2027-01-05', 10)[1], /recién encalada: el mural empieza a fin de mes\.$/);
assert.match(cartel('2027-02-25', 10)[1], /lleva un dibujo\. Mañana pintan el que sigue\.$/);
assert.match(cartel('2026-12-24', 10)[1], /El mural de 2026 ya está completo\.$/);
console.log('570 y 571 · La escuela: las tallas, las rayitas y veinte murales');
