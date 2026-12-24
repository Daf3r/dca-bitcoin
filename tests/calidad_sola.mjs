// (506) La calidad del valle en 3D se ajusta sola: baja si el aparato se ahoga, vuelve a subir cuando puede y no insiste si no sirve de nada.
import assert from 'node:assert/strict';
import { ajuste, NIVELES } from '../valle3d/fuente/ajuste.js';

/** Un aparato de mentira: a cuántos cuadros va en cada nivel. Devuelve por dónde pasó en esos segundos. */
function vive(a, va, segundos) {
  const pasos = [a.nivel];
  for (let t = 0; t < segundos;) {
    const fps = typeof va === 'function' ? va(a.nivel, t) : va[a.nivel], rato = 60 / fps;
    t += rato;
    const n = a.mide(fps, rato);
    if (n !== null) pasos.push(n);
  }
  return pasos;
}
const total = (l) => l.length - 1;

// Un equipo sobrado no cambia nada, a 60 o a 240.
for (const hz of [60, 144, 240]) assert.deepEqual(vive(ajuste(), [hz, hz, hz, hz], 600), [0], `a ${hz} Hz se queda con todo`);
// Un teléfono a treinta va como debe.
assert.deepEqual(vive(ajuste({ ligero: true }), [30, 30, 30, 30], 600), [0], 'el teléfono a treinta cuadros se queda con todo');

// Uno modesto baja hasta donde va bien. Prueba a subir, no puede, y cada vez espera más: no se pasa el día cambiando.
{
  const a = ajuste(), p = vive(a, [24, 34, 58, 60], 60);
  assert.deepEqual(p.slice(0, 3), [0, 1, 2], `baja al segundo nivel (${p})`);
  const hora = vive(a, [24, 34, 58, 60], 3600);
  assert.ok(total(hora) <= 18, `en una hora cambia ${total(hora)} veces`);
  assert.ok(hora.every((n) => n >= 1 && n <= 2), `sin pasar de un nivel al otro lado (${hora})`);
}
// Un tirón suelto no cuenta.
assert.deepEqual(vive(ajuste(), (_, t) => (t > 20 && t < 22 ? 30 : 60), 120), [0], 'un mal momento no baja la calidad');
// Estuvo ocupado un rato (otra cosa abierta) y ya no: vuelve a tener todo.
{
  const a = ajuste(), p = vive(a, (_, t) => (t < 15 ? 20 : 60), 400);
  assert.ok(Math.max(...p) >= 1 && a.nivel === 0, `vuelve arriba cuando puede (${p})`);
}
// Con el ahorro de batería el navegador lo deja todo a treinta: bajar no arregla nada, así que se queda como estaba.
{
  const a = ajuste(), p = vive(a, [30, 30, 30, 30], 600);
  assert.equal(a.nivel, 0, `si bajar no sirve, vuelve a donde estaba (${p})`);
  assert.ok(a.enVano && total(p) === 4, `y no insiste (${p})`);
  vive(a, [60, 60, 60, 60], 60);
  assert.equal(a.enVano, false, 'al acabarse el ahorro, vuelve a mirar');
}
// Empieza donde le fue bien la última vez, y un valor raro guardado en el aparato no rompe nada.
assert.equal(ajuste({ nivel: 2 }).nivel, 2);
for (const [raro, sale] of [[99, 3], [-4, 0], [Number.NaN, 0], [undefined, 0]]) assert.equal(ajuste({ nivel: raro }).nivel, sale, `con ${raro}`);
// Cada nivel pesa menos que el anterior.
for (const [k, l] of Object.entries(NIVELES)) {
  assert.equal(l.length, 4, k);
  for (let i = 1; i < l.length; i++) assert.ok(l[i][0] < l[i - 1][0] && l[i][1] > l[i - 1][1] && l[i][2] > l[i - 1][2], `${k}: el nivel ${i} pesa menos`);
}
console.log('506 · La calidad se ajusta sola: baja, vuelve a subir y no insiste en vano.');
