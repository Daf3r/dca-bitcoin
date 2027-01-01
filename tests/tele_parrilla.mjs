// 801 y 805 · Lo que la tele enseña en vivo: qué recuerdos salen del libro y en qué orden pasa el día. Son cuentas puras: ni navegador, ni servidor.
import assert from 'node:assert/strict';
import { ABRE, CADA_RECUERDO, CIERRA, DESCANSA, FIJOS, PROGRAMAS, parrillaDelDia, turnoDeHora } from '../app/static/tele-parrilla.js';
import { aniosDe, recuerdosDelLibro, tonosDe } from '../app/static/tele-recuerdos.js';

const otroDiaISO = (f, n) => new Date(Date.parse(`${f}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

const compra = (fecha, sats) => ({ fecha, sats, tipo: 'compra' }), venta = (fecha, sats) => ({ fecha, sats, tipo: 'venta' });
const semanal = (desde, hasta, sats) => { const l = []; for (let d = desde; d <= hasta; d = otroDiaISO(d, 7)) l.push(compra(d, sats)); return l; };

// ── Los recuerdos: solo lo que pasó ──
assert.deepEqual(recuerdosDelLibro([], '2026-12-12'), [], 'sin compras no hay nada que recordar');
assert.deepEqual(recuerdosDelLibro([compra('2026-12-01', 5000)], '2026-12-12'), [], 'lo de hace once días todavía no es un recuerdo');
{
  const l = recuerdosDelLibro(semanal('2025-12-17', '2026-12-12', 23_000), '2026-12-12');
  assert.equal(l[0].clase, 'primera');
  assert.equal(l[0].fecha, '2025-12-17');
  const cien = l.find((r) => r.m === 100_000);
  assert.equal(cien?.fecha, '2026-01-14', 'la quinta compra cruzó los 100k');
  assert.equal(cien?.titulo, 'Primer campamento');
  assert.equal(cien?.tuyo, 'Tu primer campamento');
  assert.ok(l.every((r) => r.fecha <= '2026-11-12'), 'todos llevan al menos un mes');
  assert.ok(l.every((r, i) => !i || (r.fecha > l[i - 1].fecha && r.alt > l[i - 1].alt)), 'del más viejo al más nuevo, y cada uno más arriba');
  assert.ok(l.every((r) => !/\btu\b|\btus\b|\bte\b/i.test(r.titulo)), 'la tele nunca tutea');
  assert.ok(l.every((r) => !/\$|USD/.test(`${r.titulo} ${r.tuyo} ${r.cuando}`)), 'ni dice cuánto se pagó');
}
{
  // Bajó con una venta y volvió a pasar: el campamento es del día en que se llegó, no de otro.
  const l = recuerdosDelLibro([compra('2026-01-05', 60_000), compra('2026-02-05', 60_000), venta('2026-03-05', 90_000), compra('2026-04-05', 300_000)], '2026-12-12');
  assert.ok(l.every((r) => ['2026-01-05', '2026-02-05', '2026-04-05'].includes(r.fecha)), 'una venta nunca es un recuerdo');
}
assert.equal(aniosDe('2025-12-17', '2026-12-17'), 1);
assert.equal(aniosDe('2025-12-17', '2026-12-16'), 0);
assert.equal(aniosDe('2024-02-29', '2026-02-28'), 2, 'el 29 de febrero se recuerda el 28');

assert.deepEqual(tonosDe([], '2026-12-12'), [0], 'sin compras, la manta empieza con la franja de esta semana');

// ── La parrilla: un año entero, con cuatro libros distintos ──
const LIBROS = { vacio: [], nuevo: semanal('2026-10-05', '2026-12-31', 9000), anio: semanal('2025-12-17', '2027-12-31', 23_000), largo: semanal('2021-01-04', '2027-12-31', 60_000) };
for (const [libro, items] of Object.entries(LIBROS)) for (let dia = '2026-12-12', n = 0; n < 380; n += 1, dia = otroDiaISO(dia, 1)) {
  const recuerdos = recuerdosDelLibro(items.filter((c) => c.fecha <= dia), dia), lluvia = n % 5 === 0 ? (h) => h > 13 && h < 16 : undefined, fiesta = n % 9 === 0 ? (h) => (h > 18 && h < 21 ? 'posada' : '') : undefined;
  // (819) El globo sale de seis y media a nueve y media, unas mañanas sí y otras no; el horno se abre todos los días menos el lunes.
  const globo = n % 2 ? (/** @type {number} */ h) => h > 6.5 && h < 9.44 : undefined, horno = (/** @type {number} */ h) => new Date(`${dia}T12:00:00Z`).getUTCDay() !== 1 && h > 5.2 && h < 7, d = { dia, recuerdos, lluvia, fiesta, globo, horno, faroles: items.length };
  for (const montados of [false, true]) {
    const l = parrillaDelDia(d, { montados }), van = new Map(), donde = `${libro}, ${dia}${montados ? ', lo montado' : ''}`;
    assert.equal(l.length, 108, donde);
    assert.equal(l[0].min, ABRE + 5);
    assert.equal(l.at(-1).min, CIERRA - 5);
    const recuerda = l.flatMap((t, i) => (t.programa?.familia === 'recuerdo' ? [i] : []));
    assert.ok(recuerda.every((i, k) => !k || i - recuerda[k - 1] >= CADA_RECUERDO), `${donde}: dos recuerdos en menos de una hora`);
    l.forEach(({ min, programa: p }, i) => {
      if (!p) return;
      const antes = van.get(p.id);
      assert.ok(antes === undefined || i - antes >= (p.cada ?? DESCANSA), `${donde}: «${p.titulo}» vuelve a salir a los ${(i - antes) * 10} minutos`);
      van.set(p.id, i);
      assert.ok(!montados || p.hecho, `${donde}: «${p.titulo}» aún no está montado`);
      assert.ok(FIJOS[min]?.id === p.id || p.recuerdo || p.cuando?.(min / 60, d), `${donde}: «${p.titulo}» a deshora`);
      if (p.recuerdo) assert.ok(recuerdos.includes(p.recuerdo));
      if (i && l[i - 1].programa) assert.notEqual(l[i - 1].programa.familia, p.familia, `${donde}: dos seguidos de lo mismo, «${l[i - 1].programa.titulo}» y «${p.titulo}»`);
    });
    if (!montados) assert.ok(l.filter((t) => !t.programa).length <= 30, `${donde}: ${l.filter((t) => !t.programa).length} turnos sin nada`);
    // Lo mismo otra vez: dos teles, la misma parrilla.
    assert.deepEqual(parrillaDelDia(d, { montados }).map((t) => t.programa?.id), l.map((t) => t.programa?.id));
    if (!montados && recuerdos.some((r) => aniosDe(r.fecha, dia))) assert.ok(l.some((t) => t.programa?.anios), `${donde}: hoy se cumple un año y no se dice`);
    if (!montados && fiesta) assert.ok(l.some((t) => t.programa?.id === 'fiesta' && t.min >= 18 * 60), `${donde}: hay fiesta y no se entra`);
  }
}
// De un día a otro no se repite el orden.
{ const r = recuerdosDelLibro(LIBROS.anio.filter((c) => c.fecha <= '2026-12-12'), '2026-12-12'), orden = (dia) => parrillaDelDia({ dia, recuerdos: r, faroles: 52 }).map((t) => t.programa?.id).join(); assert.notEqual(orden('2026-12-12'), orden('2026-12-13')); }
// A la hora del reloj, el turno que toca; de noche, ninguno. Cada minuto se mira como lo da `cielo.hora()`.
{
  const l = parrillaDelDia({ dia: '2026-12-12', recuerdos: [], faroles: 3 }), a = (/** @type {number} */ h, /** @type {number} */ m) => turnoDeHora(l, h + m / 60)?.min ?? null;
  for (const [h, m] of [[4, 55], [4, 59], [5, 0], [5, 4], [23, 5], [23, 55], [0, 5], [3, 15]]) assert.equal(a(h, m), null, `${h}:${m}: de noche, o antes del primero, no hay turnos`);
  for (let min = ABRE + 5; min < CIERRA; min++) assert.equal(a(Math.floor(min / 60), min % 60), Math.floor((min - 5) / 10) * 10 + 5, `minuto ${min}`);
}
assert.equal(new Set(PROGRAMAS.map((p) => p.id)).size, PROGRAMAS.length);
console.log('la parrilla: un año, cuatro libros, nada se repite antes de dos horas');
