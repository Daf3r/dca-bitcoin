// 572 · La pizarra del domingo: cuándo sale, qué dice y qué no. Sin navegador: el calendario de verdad (cielo.js) y tres años de domingos.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { cartelDePlaza, conPizarra, MOMENTOS } from '../app/static/dia-3d.js';
import { momentoDelDia } from '../app/static/fechas-3d.js';
import { renglonesDelLibro, renglonesDelPueblo, semanaDelPueblo } from '../app/static/semana-3d.js';

const nada = () => {}, doc = { documentElement: { dataset: {}, style: { setProperty: nada }, setAttribute: nada, removeAttribute: nada, toggleAttribute: nada, hasAttribute: () => false, getAttribute: () => null }, addEventListener: nada, querySelector: () => null, getElementById: () => null, querySelectorAll: () => [] };
const ctx = { document: doc, localStorage: { getItem: () => null, setItem: nada }, setInterval: nada, setTimeout: nada, addEventListener: nada, matchMedia: () => ({ matches: false, addEventListener: nada }), Intl, Date, Math, console, CustomEvent: class {}, dispatchEvent: nada, navigator: {}, location: { search: '' }, URLSearchParams };
ctx.window = ctx;
vm.runInContext(await readFile(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), vm.createContext(ctx));
const C = ctx.libroCielo, dias = (a, n) => Array.from({ length: n }, (_, i) => new Date(Date.UTC(a, 0, 1 + i)).toISOString().slice(0, 10)), domingos = dias(2027, 1096).filter((f) => new Date(`${f}T12:00:00Z`).getUTCDay() === 0);

// ---------------------------------------------------------------- cuándo
assert.deepEqual([['vuelta', '2027-03-07', 16.5], ['vuelta', '2027-03-07', 16.4], ['vuelta', '2027-03-06', 17], ['ag-elotes', '2027-03-07', 17]].map(([t, f, h]) => momentoDelDia(t, f, h)), ['pizarra', 'vuelta', 'vuelta', 'ag-elotes'], 'el domingo, después de las cuatro y media, si no hay fiesta');
const salen = domingos.filter((f) => momentoDelDia(C.turno(f, 17), f, 17) === 'pizarra');
assert.ok(salen.length > domingos.length * 0.65, `la mayoría de los domingos (${salen.length} de ${domingos.length})`);

// ---------------------------------------------------------------- lo del pueblo
const vistas = new Set();
for (const f of domingos) {
  const l = renglonesDelPueblo(f, C);
  assert.equal(l.length, 3);
  for (const x of l) assert.ok(x.length > 8 && x.length <= 48, `${f}: «${x}» cabe en la pizarra`);
  assert.ok(!/libro|sats|compra/i.test(l.join(' ')), `${f}: ni una palabra del libro`);
  assert.notEqual(l[1], l[2]);
  for (const x of l.slice(1)) vistas.add(x.replace(/^(Hoy|El \S+) /, ''));
}
assert.ok(vistas.size > 14, `se cuentan cosas distintas (${vistas.size})`);
assert.ok(semanaDelPueblo('2027-01-17', C).includes('El viernes medimos a los oseznos'), 'lo que pasó en la escuela, con su día');
for (const [f, x] of [['2027-01-17', 'El lunes fuimos al circo'], ['2027-02-21', 'trabajamos en la biblioteca'], ['2027-02-28', 'Hoy estrenamos la biblioteca']]) assert.ok(semanaDelPueblo(f, C).some((y) => y.endsWith(x)), `${f}: ${x} (lote 13)`);
assert.ok(domingos.filter((f) => semanaDelPueblo(f, C).some((y) => y.endsWith('cosechamos el huerto'))).length > 12, 'y la cosecha del mes');
assert.equal(renglonesDelPueblo('2026-10-04', C)[0], 'Semana del 28 de septiembre al 4 de octubre');
assert.equal(renglonesDelPueblo('2027-03-07', C)[0], 'Semana del 1 al 7 de marzo');

// ---------------------------------------------------------------- lo del libro
const f = '2027-03-07', c = (fecha, sats, tipo = 'compra') => ({ fecha, sats, tipo });
assert.deepEqual(renglonesDelLibro(f, C, [c('2027-02-22', 9000), c('2027-03-01', 50_000), c('2027-03-07', 102_400), c('2027-03-04', 70_000, 'venta')]).slice(0, 2), ['El libro: 2 compras, 152,400 sats', 'Semana 2 del camino'], 'las ventas no se nombran');
assert.deepEqual(renglonesDelLibro(f, C, [c('2027-02-22', 9000)]).slice(0, 2), ['El libro ya tiene 1 compra', 'Semana 2 del camino'], 'una semana sin compras no se señala');
assert.deepEqual(renglonesDelLibro(f, C, []), renglonesDelPueblo(f, C), 'un libro vacío: la semana del pueblo');
assert.ok(renglonesDelLibro(f, C, [c('2020-01-06', 1), c(f, 1_234_567_890)]).every((x) => x.length <= 48), 'cabe también una semana enorme');
for (const x of [...vistas, ...renglonesDelLibro(f, C, [c(f, 1000)]), ...MOMENTOS.pizarra]) assert.ok(!/\b(compra ahora|conviene|deber|falta|toca comprar|tu|tus)\b/i.test(x), `«${x}» cuenta, no recomienda ni tutea`);

// ---------------------------------------------------------------- quién la llena
globalThis.window = ctx;
const dia = { turno: 'pizarra', hoy: f }, items = [c(f, 1000)];
await new Promise((ya) => { assert.equal(conPizarra(dia, ya, items), dia, 'la primera vez se pide el módulo y se avisa al llegar'); });
assert.match(conPizarra(dia, nada, items).pizarra[0], /^El libro/);
assert.ok(!/libro/i.test(conPizarra(dia, nada).pizarra.join()), 'sin el libro (visitas, Modo ambiental, ventanita), la del pueblo');
assert.equal(conPizarra({ ...dia, turno: 'pupusas' }, nada, items).pizarra, undefined);
assert.equal(conPizarra({ ...dia, meta: 'millon' }, nada, items).pizarra, undefined, 'la fiesta de una meta manda');
assert.equal(cartelDePlaza({ momento: 'pizarra', renglones: ['Uno', 'Dos', 'Tres'] })[1], 'Uno. Dos. Tres.');
assert.equal(cartelDePlaza({ momento: 'clases' }), MOMENTOS.clases);
const quien = await Promise.all(['ambiente-3d', 'paisaje-3d'].map((n) => readFile(new URL(`../app/static/${n}.js`, import.meta.url), 'utf8')));
assert.ok(!/conPizarra\([^\n]*R\.items/.test(quien[0]) && /otro \|\| fuera\?\.ventana \? undefined : R\.items/.test(quien[1]), 'las compras solo entran desde la portada');
console.log(`572 · La pizarra del domingo: ${salen.length} de ${domingos.length} domingos, ${vistas.size} cosas del pueblo`);
