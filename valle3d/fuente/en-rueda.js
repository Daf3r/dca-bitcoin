// (553) Cuando uno sube a sentarse en la cumbre, los tres se acomodan en rueda, de cara a la montaña que sigue: en su repisa están tan juntos que, vistos
// desde atrás, uno tapaba a otro. Se corren a brinquitos, sentados, y al irse vuelven a su puesto por el mismo camino.
// Los puntos de caída están medidos: nadie roza a otro, ni el farol, ni el regalo que hay ahí en Navidad.
import { rellanos } from './terreno.js';
import { mezcla, paso } from './util.js';

const { exp, min, max, PI, sin } = Math;
/** Quién y sus brincos: [en qué segundo despega, dónde cae (x, z), hacia dónde queda mirando]. El chiquitín se aparta, el guía pasa entre él y el farol, y él se sienta atrás. */
const BRINCOS = [
  ['camisita', [[0, 19.2, 11.3, -0.35], [0.42, 18.8, 11.2, -0.8]]],
  ['chiquitin', [[0.05, 26.78, 10.73, -0.5], [1.36, 26.12, 10.13, -0.42], [1.78, 25.03, 9.34, -0.74]]],
  ['guia', [[0.4, 23.74, 10.92, 0.22], [0.84, 23.9, 11.64, 0.27], [1.28, 24.35, 12.96, -0.54]]],
];
/** Se midieron con la repisa ahí: si en este mundo está en otro lado, van con ella (651). */
const DX = rellanos.osos.x - 22.79, DZ = rellanos.osos.z - 11.23;
/** Lo que dura un brinco y lo que tardan todos. */
const DURA = 0.4, TOTAL = 2.18, RITMO = 0.72;

/** @param {{ todos: any[] }} osos el pueblo (vida.js) @param {any} compa el grupo de quien sube con «Tú» (companero.js) */
export function enRueda(osos, compa) {
  const yo = osos.todos.find((o) => o.quien === 'tu');
  const tres = BRINCOS.map(([q, van]) => ({ s: osos.todos.find((o) => o.quien === q), van }));
  let va = 0, puesto = false, guardado = false;
  return {
    /** Quien se sienta ahí es «Tú»: a medio vuelo deja de verse en el sendero, y al bajar está donde estaba. `u`: por dónde va la cámara, de 0 (el valle) a 1. */
    guarda(u, lejos) {
      const k = 1 - paso(0.5, 0.58, u);
      if (k === 1 && !guardado) return;
      guardado = k < 1;
      yo.obj.scale.setScalar((yo.alto / 100) * max(k, 0.001));
      yo.obj.visible = compa.visible = k > 0 && !lejos;
    },
    /** Si alguno está fuera de su puesto de siempre: mientras tanto no se tiran bolas de nieve. */
    get hay() { return va > 0; },
    /** `si`: alguien está arriba o va de camino. `u`: en una foto, por dónde van, de 0 a 1. */
    mueve(dt, si, { deUna = false, u = si ? 1 : 0 } = {}) {
      va = deUna ? u * TOTAL : si ? min(TOTAL, va + dt * RITMO) : max(0, va - dt * RITMO);
      if (!va && !puesto) return;
      puesto = va > 0;
      for (const { s, van } of tres) {
        const { p, ry } = s.casa, e = s.alto / 100;
        let x = p.x, z = p.z, r = ry, alza = 0, q = 0;
        for (const [sale, a, b, mira] of van) {
          const f = min(1, max(0, (va - sale) / DURA));
          if (!f) break;
          // Cada brinco: se encoge, avanza en el aire y cae.
          const w = paso(0.16, 0.84, f);
          x = mezcla(x, a + DX, w); z = mezcla(z, b + DZ, w); r = mezcla(r, mira, w);
          if (f < 1) { alza = 0.55 * sin(PI * w); q = 0.05 * (paso(0, 0.14, f) - paso(0.14, 0.3, f) + paso(0.7, 0.86, f) - paso(0.86, 1, f)); }
        }
        s.obj.position.set(x, p.y + alza, z);
        s.obj.rotation.set(0, r, 0);
        s.obj.scale.set(e * (1 + q * 0.6), e * (1 - q), e * (1 + q * 0.6));
      }
    },
  };
}
