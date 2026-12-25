// (634) Los once vecinos nuevos: nadie se topa con nadie, nadie salta de un sitio a otro y el día del desfile van los once en fila. Son cuentas: dónde está cada quien, segundo a segundo.
// Usa Three.js de valle3d: `npm ci --prefix valle3d`.
import assert from 'node:assert/strict';
import { PASOS } from '../app/static/pueblo-crece.js';
import { CASAS } from '../valle3d/fuente/barrio-plano.js';
import { PLAZA } from '../valle3d/fuente/pueblo.js';
import { agenda, aire, donde, EN_PLAZA, lugar, VIDA } from '../valle3d/fuente/vecindad.js';

const estan = PASOS.flatMap((p) => p.quien ?? []), HORA = 3600, lejos = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
assert.deepEqual([...estan].sort(), Object.keys(VIDA).sort(), 'cada vecino tiene su día');

/** Lo que hay entre dos, de centro a centro. Un oso mide unos dos metros de mano a mano: 2.3 si alguno está parado y 2 si se cruzan, y más si lleva algo que sobresale. */
for (const a of estan) for (const b of estan) if (a !== b && !(/mama|gemel/.test(a) && /mama|gemel/.test(b))) assert.ok(aire(a, b) >= 2.3 && aire(a, b, true) >= 2 - 1e-9, `${a} y ${b}`);

/** Cuánto hay de un punto a la pared más cercana. */
const pared = ([x, z]) => CASAS.reduce((m, c) => { const a = x - c.x, b = z - c.z, u = a * Math.cos(c.ry) - b * Math.sin(c.ry), v = a * Math.sin(c.ry) + b * Math.cos(c.ry), d = Math.hypot(Math.max(0, Math.abs(u) - c.w / 2), Math.max(0, Math.abs(v) - c.d / 2)); return d < m[0] ? [d, c.k] : m; }, [99, '']);
/** Recorre una agenda de `de` a `a`: lo que más se aprietan dos, contra el aire que les toca (0: justo), y el tirón más grande de un paso al siguiente. Quien está detrás de su casa ya entró. */
function recorre(A, de, a, dt = 0.5) {
  let falta = [-99, ''], tiron = [0, ''], muro = [99, ''], antes = null;
  for (let s = de; s < a; s += dt) {
    const P = estan.map((q) => donde(lugar(A[q], s), s)), dentro = estan.map((q, i) => lejos(P[i], [VIDA[q].casa.x, VIDA[q].casa.z]) < 1.2), v = P.map((p, i) => (antes ? lejos(p, antes[i]) / dt : 0));
    for (let i = 0; i < P.length; i++) {
      if (v[i] > tiron[0]) tiron = [v[i], `${estan[i]} a los ${(s % HORA).toFixed(1)} s`];
      if (!dentro[i] && s % 1 === 0) { const [d, k] = pared(P[i]); if (d < muro[0]) muro = [d, `${estan[i]} pasa a ${d.toFixed(2)} m de ${k}, a los ${s % HORA} s en ${P[i].slice(0, 2).map((x) => x.toFixed(1))}`]; }
      if (!dentro[i]) for (let j = 0; j < i; j++) if (!dentro[j]) { const d = lejos(P[i], P[j]), f = aire(estan[i], estan[j], v[i] > 0.15 && v[j] > 0.15) - d; if (f > falta[0]) falta = [f, `${estan[i]} y ${estan[j]}, a ${d.toFixed(2)} m, a los ${(s % HORA).toFixed(1)} s en ${P[i].slice(0, 2).map((x) => x.toFixed(1))}`]; }
    }
    antes = P;
  }
  return { falta, tiron, muro };
}
const cabe = (r, cuando) => {
  assert.ok(r.falta[0] < 0.06, `${cuando} se topan ${r.falta[1]}`);
  assert.ok(r.muro[0] > 0.95, `${cuando} ${r.muro[1]}`);
  assert.ok(r.tiron[0] < 3, `${cuando} alguien salta: ${r.tiron[1]}, ${r.tiron[0].toFixed(1)} m/s`);
};

// Todas las horas del día, en tres días distintos, con uno asomándose a la plaza.
['2027-02-03', '2027-06-18', 'llega'].forEach((dia, n) => { for (let h = 5; h < 22; h++) cabe(recorre(agenda(h, estan, { dia, asoma: h >= 8 && h < 20 ? estan[(h + n * 4) % 11] : '' }), h * HORA, (h + 1) * HORA), `el día ${dia}, a las ${h},`); });

// El desfile: los once a la vez, juntos de principio a fin y sin rozarse, tampoco al llegar a su puesto ni al irse.
for (const h of [10, 16, 18]) {
  const A = agenda(h, estan, { dia: 'llega', fiesta: true }), filas = estan.map((q) => A[q].filter((g) => g.fila));
  assert.deepEqual(filas.map((l) => l.length), Array(11).fill(1), `a las ${h} van los once en fila`);
  const [{ t0, t1 }] = filas[0];
  assert.ok(filas.every(([g]) => g.t0 === t0 && g.t1 === t1) && t1 - t0 > 120 && t1 - t0 < 330, 'arrancan y se paran a la vez');
  for (const q of estan) assert.ok(lejos(donde(lugar(A[q], t0 - 0.01), t0 - 0.01), donde(lugar(A[q], t1 + 0.01), t1 + 0.01)) < 0.2, `${q} acaba en su puesto`);
  cabe(recorre(A, h * HORA, (h + 1) * HORA, 0.25), `el día del desfile, a las ${h},`);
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
