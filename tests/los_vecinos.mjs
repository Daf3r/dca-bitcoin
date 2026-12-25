// (634) Los once vecinos nuevos: nadie se topa con nadie, nadie salta de un sitio a otro y el día del desfile van los once en fila. Son cuentas: dónde está cada quien, segundo a segundo.
// Usa Three.js de valle3d: `npm ci --prefix valle3d`.
import assert from 'node:assert/strict';
import { PASOS } from '../app/static/pueblo-crece.js';
import { PLAZA } from '../valle3d/fuente/pueblo.js';
import { agenda, donde, EN_PLAZA, lugar, VIDA } from '../valle3d/fuente/vecindad.js';

const estan = PASOS.flatMap((p) => p.quien ?? []), HORA = 3600, lejos = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
assert.deepEqual([...estan].sort(), Object.keys(VIDA).sort(), 'cada vecino tiene su día');

/** Recorre una agenda de `de` a `a` y devuelve lo más cerca que están dos y el tirón más grande de un paso al siguiente. Quien está detrás de su casa ya entró. */
function recorre(A, de, a, dt = 0.5) {
  let cerca = [99, ''], tiron = [0, ''], antes = null;
  for (let s = de; s < a; s += dt) {
    const P = estan.map((q) => donde(lugar(A[q], s), s)), dentro = estan.map((q, i) => lejos(P[i], [VIDA[q].casa.x, VIDA[q].casa.z]) < 1.2);
    for (let i = 0; i < P.length; i++) {
      if (antes) { const v = lejos(P[i], antes[i]) / dt; if (v > tiron[0]) tiron = [v, `${estan[i]} a los ${(s % HORA).toFixed(1)} s`]; }
      if (!dentro[i]) for (let j = 0; j < i; j++) { const d = dentro[j] ? 99 : lejos(P[i], P[j]); if (d < cerca[0]) cerca = [d, `${estan[i]} y ${estan[j]} a los ${(s % HORA).toFixed(1)} s`]; }
    }
    antes = P;
  }
  return { cerca, tiron };
}

// Un día corriente, con uno distinto asomándose a la plaza cada hora.
for (const h of [6, 9, 10, 13, 16, 20]) {
  const r = recorre(agenda(h, estan, { dia: '2027-02-03', asoma: h >= 8 && h < 20 ? estan[h % 11] : '' }), h * HORA, (h + 1) * HORA);
  assert.ok(r.cerca[0] >= 1.6, `a las ${h} se topan ${r.cerca[1]}: ${r.cerca[0].toFixed(2)} m`);
  assert.ok(r.tiron[0] < 3, `a las ${h} alguien salta: ${r.tiron[1]}, ${r.tiron[0].toFixed(1)} m/s`);
}

// El desfile: los once a la vez, juntos de principio a fin y sin rozarse, tampoco al llegar a su puesto ni al irse.
for (const h of [10, 16, 18]) {
  const A = agenda(h, estan, { dia: 'llega', fiesta: true }), filas = estan.map((q) => A[q].filter((g) => g.fila));
  assert.deepEqual(filas.map((l) => l.length), Array(11).fill(1), `a las ${h} van los once en fila`);
  const [{ t0, t1 }] = filas[0];
  assert.ok(filas.every(([g]) => g.t0 === t0 && g.t1 === t1) && t1 - t0 > 120 && t1 - t0 < 330, 'arrancan y se paran a la vez');
  for (const q of estan) assert.ok(lejos(donde(lugar(A[q], t0 - 0.01), t0 - 0.01), donde(lugar(A[q], t1 + 0.01), t1 + 0.01)) < 0.2, `${q} acaba en su puesto`);
  const r = recorre(A, t0 - 40, t1 + 40, 0.2);
  assert.ok(r.cerca[0] >= 1.6, `en el desfile de las ${h} se topan ${r.cerca[1]}: ${r.cerca[0].toFixed(2)} m`);
  assert.ok(r.tiron[0] < 3, `en el desfile alguien salta: ${r.tiron[1]}`);
}
// Con lluvia no hay desfile, ni si falta alguno por llegar.
assert.ok(estan.every((q) => !agenda(16, estan, { dia: 'llega', fiesta: true, llueve: true })[q].some((g) => g.fila)));

// Quien se asoma a la plaza pisa la piedra: dentro del borde y a más de un metro de él.
let dentro = false, borde = 99;
PLAZA.forEach((a, i) => {
  const b = PLAZA.at(i - 1), { x, z } = EN_PLAZA, u = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / lejos(a, b) ** 2));
  if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) dentro = !dentro;
  borde = Math.min(borde, lejos([x, z], [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]));
});
assert.ok(dentro && borde > 1, `la visita a la plaza, sobre la piedra (${borde.toFixed(1)} m del borde)`);
console.log('Los vecinos: ningún tope, ningún salto y los once en el desfile.');
