// (631) El pueblo que crece: quién llega y cuándo, con libros de mentira. Solo cuentas; cómo se ve está en tests/el_pueblo_crece.mjs.
import assert from 'node:assert/strict';
import { cuentaDelPueblo, edad, llegadas, OBRAS, PASOS, puebloDeHoy, puebloDelDia, SALIDA } from '../app/static/pueblo-crece.js';
import { etapaSiguiente } from '../app/static/lib.js';

const libro = (...l) => { let s = 0; return { items: l.map(([fecha, sats]) => { s += sats; return { fecha, satsAcum: s }; }) }; };
const salida = '2027-01-04', op = { salida }, dia = (n) => new Date(Date.parse('2027-01-04T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);

// Los dieciséis pasos son las etapas que la app ya celebra, de 1.25M a 10M, y no falta ninguna.
let m = 1e6;
for (const p of PASOS) { m = etapaSiguiente(m); assert.equal(p.m, m, p.id); }
assert.equal(m, 1e7);
assert.equal(new Set(PASOS.map((p) => p.id)).size, 16);
assert.equal(PASOS.flatMap((p) => p.quien ?? []).length, 11, 'once ositos: los gemelos cuentan como dos');
assert.match(SALIDA, /^\d{4}-\d\d-\d\d$/);
for (const t of PASOS.flatMap((p) => [p.cuenta, p.sigue, p.obra ?? '', ...(p.va ?? [])])) assert.doesNotMatch(t, /\d|sats|\btu\b|\btus\b|compra/i, `sin cifras, sin tutear y sin recomendar: ${t}`);

// Antes de la salida, el pueblo de siempre: ni una estaca.
const cinco = libro(['2025-03-01', 5e6]);
assert.equal(puebloDelDia(cinco, dia(-1), op), undefined);
assert.equal(puebloDelDia({ items: [] }, dia(5), op), undefined);

// Lo ya cruzado llega de uno en uno, uno por semana, y no todos de golpe.
assert.deepEqual([0, 1, 6, 7, 13, 14, 69, 70, 700].map((n) => puebloDelDia(cinco, dia(n), op).n), [1, 1, 1, 2, 2, 3, 10, 11, 11]);
assert.equal(puebloDelDia(cinco, dia(0), op).nuevo, 'calle');
assert.equal(puebloDelDia(cinco, dia(1), op).nuevo, '');
assert.equal(puebloDelDia(cinco, dia(7), op).nuevo, 'costura');
// Mientras espera su semana, su casa sube con los días y nunca baja.
const suben = [0, 1, 2, 3, 4, 5, 6].map((n) => puebloDelDia(cinco, dia(n), op).parte);
assert.deepEqual(suben, [0, 0, 1, 2, 2, 3, 4]);

// Después, cada quien llega el mismo día en que se cruza su etapa; si una compra cruza varias, el primero ese día y los demás, uno por semana.
const lento = libro(['2027-02-01', 1.2e6], ['2027-02-08', 1e5], ['2027-03-08', 1e6]);
assert.deepEqual(['2027-02-07', '2027-02-08', '2027-03-07', '2027-03-08', '2027-03-14', '2027-03-15', '2027-03-22'].map((f) => puebloDelDia(lento, f, op).n), [0, 1, 1, 2, 2, 3, 4]);
// La obra de lo que sigue va con el avance: del millón a la primera etapa, en cinco partes.
assert.deepEqual([9e5, 1e6, 1.05e6, 1.1e6, 1.2e6, 1.249e6].map((s) => puebloDelDia(libro(['2027-02-01', s]), '2027-02-02', op).parte), [null, 0, 1, 2, 4, 4]);

// Si el saldo baja, lo que llegó se queda, y la obra tampoco baja.
const vende = libro(['2027-02-01', 1.6e6], ['2027-04-01', -1e6]);
assert.equal(puebloDelDia(vende, '2027-05-01', op).n, 2);
assert.equal(puebloDelDia(vende, '2027-05-01', op).parte, puebloDelDia(vende, '2027-03-01', op).parte);
// Una compra anulada no está entre los movimientos: es como si no hubiera pasado.
assert.equal(puebloDelDia({ items: vende.items.slice(0, 0) }, '2027-05-01', op), undefined);
assert.equal(puebloDelDia(libro(['2027-02-01', 6e5]), '2027-05-01', op).n, 0);

// Durante su primera semana, quien llegó es «recién llegado»: baja a la plaza a presentarse. Y el día en que algo cambia va también el pueblo de ayer, para verlo pasar de uno a otro.
assert.deepEqual([6, 7, 13, 14, 700].map((n) => puebloDelDia(cinco, dia(n), op).recien), ['calle', 'costura', 'costura', 'heladeria', '']);
assert.equal(puebloDeHoy(cinco, dia(7), op).antes.n, 1);
assert.equal(puebloDeHoy(cinco, dia(7), op).n, 2);
assert.equal(puebloDeHoy(cinco, dia(700), op).antes, undefined, 'si nada cambió, no hay nada que ver subir');
assert.equal(puebloDeHoy(cinco, dia(-1), op), undefined);

// Un día viejo enseña el pueblo de ese día, se mire desde cuando se mire.
for (const f of [dia(3), dia(20), dia(50)]) assert.deepEqual(puebloDelDia({ items: [...cinco.items, { fecha: '2027-12-01', satsAcum: 9e6 }] }, f, op), puebloDelDia(cinco, f, op));
// La película pasa los años en un minuto: cada quien llega con su etapa, y al final está quien está hoy, ni uno más.
const anios = libro(['2024-01-01', 1.3e6], ['2024-08-01', 1e6], ['2025-05-01', 2.8e6]);
const cine = (f, hoy) => puebloDelDia(anios, f, { ...op, hoy })?.n;
assert.equal(cine('2024-08-01', dia(-1)), undefined);
assert.deepEqual([cine('2024-02-01', dia(700)), cine('2024-08-01', dia(700)), cine('2025-05-01', dia(700))], [1, 5, 11]);
for (const n of [0, 8, 20, 700]) assert.equal(cine(dia(n), dia(n)), puebloDelDia(anios, dia(n), op).n, `al acabar la película, el pueblo de hoy (${n})`);

// Todas las fechas en orden, con una semana o más entre una y otra.
let s = 7;
const azar = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
for (let k = 0; k < 200; k++) {
  let f = '2024-01-05';
  const l = llegadas(Array.from({ length: 16 }, () => { f = new Date(Date.parse(`${f}T12:00:00Z`) + Math.floor(azar() ** 3 * 120) * 864e5).toISOString().slice(0, 10); return f; }), salida);
  for (let i = 0; i < 16; i++) { assert.ok(l[i] >= salida); if (i) assert.ok((Date.parse(l[i]) - Date.parse(l[i - 1])) / 864e5 >= 7); }
}

// El árbol: se planta en el primer aniversario de la primera compra.
const arbol = (f) => puebloDelDia(libro(['2026-02-28', 1e5]), f, op).arbol;
assert.equal(arbol('2027-02-27'), 0);
assert.equal(arbol('2027-02-28'), 1);
assert.ok(arbol('2030-02-28') === 4 && arbol('2030-02-27') > 3.9 && arbol('2030-02-27') < 4);
assert.equal(edad('2024-02-29', '2025-02-28'), 1);
assert.equal(edad('2024-02-29', '2028-02-28') < 4, true);
assert.equal(edad('2024-02-29', '2028-02-29'), 4);

// Las obras: una cada seis paradas corrientes desde el paseo. Las etapas no cuentan, ni las de antes.
const pasadas = Array.from({ length: 50 }, (_, i) => ({ fecha: dia(i * 14), turno: i < 3 ? null : i - 3, permanente: i % 10 === 9 }));
const obras = (n) => { const p = puebloDelDia({ ...cinco, pasadas }, dia(n * 14), op); return [p.obras, p.lleva]; };
assert.deepEqual([0, 2, 3, 8, 9, 10, 49].map(obras), [[0, 0], [0, 0], [0, 1], [1, 0], [1, 0], [1, 1], [6, 0]]);
assert.equal(OBRAS.length, 6);

// Lo que se dice: quién llegó y quién sigue, sin una cifra.
const dice = (f) => cuentaDelPueblo(puebloDelDia(cinco, f, op));
assert.deepEqual(dice(dia(9)), { ultimo: 'Llegó la costurera a la casa morada.', sigue: 'Después viene la heladería: ya tiene cimientos.' });
assert.equal(dice(dia(16)).sigue, 'Después llega la heladera.');
assert.equal(cuentaDelPueblo(puebloDelDia(libro(['2025-01-01', 2e7]), dia(900), op)).sigue, '');
for (let n = 0; n < 130; n++) for (const t of Object.values(cuentaDelPueblo(puebloDelDia(libro(['2025-01-01', 2e7]), dia(n), op)))) assert.doesNotMatch(t, /\d|undefined/);
console.log('El pueblo que crece: en orden.');
