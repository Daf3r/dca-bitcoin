// (853) La cámara que va con el animal del claro: se llega desde el cuaderno de campo, con «Verlo en el valle». Anda detrás de él despacio, como quien no lo
// quiere asustar, y se acerca más a los pequeños. Mientras está lejos, en el bosque o en lo alto, lo espera en el claro.
import { altura } from './terreno.js';

const { abs, exp, hypot, max, min } = Math;
/** Cuánto tira de la cámara (por segundo), lo más deprisa que va (en metros), y hasta dónde lo sigue: a los lados, hacia el fondo y hacia arriba. */
const TIRA = 1.8, PRISA = 5, LEJOS = [22, 9, 5];

/** @param {{ ella: any, lugar: number[], cual: string }} vis quien visita el claro (visitas.js) */
export function alAnimal(vis) {
  const x = [0, 0, 0, 1], v = [0, 0, 0, 0], m = [0, 0, 0, 1];
  let cerca = false;
  return {
    /** Si se le ve ahora, o anda lejos y ya vuelve. */
    get cerca() { return cerca; },
    /** Los `dt` segundos que siguen; con 0, se pone donde toca. */
    mueve(dt) {
      const [cx, cz, e] = vis.lugar, o = vis.ella, sigue = o && abs(o.x - cx) < LEJOS[0] && abs(o.z - cz) < LEJOS[1] && o.y - altura(o.x, o.z) < LEJOS[2];
      const meta = sigue ? [o.x, max(altura(o.x, o.z), min(o.y, altura(o.x, o.z) + 4)), o.z, min(1.5, max(0.62, o.alto / 2.3))] : [cx, altura(cx, cz), cz, e], k = exp(-TIRA * dt);
      cerca = Boolean(sigue) || vis.cual === 'luciernagas';
      // Lo que se persigue va hacia él sin saltos: al volver a verlo, la cámara no sale disparada.
      const falta = hypot(meta[0] - m[0], meta[1] - m[1], meta[2] - m[2], (meta[3] - m[3]) * 6), da = dt ? min(1, (PRISA * dt) / (falta || 1)) : 1;
      for (let i = 0; i < 4; i++) {
        m[i] += (meta[i] - m[i]) * da;
        if (!dt) { x[i] = m[i]; v[i] = 0; continue; }
        // Un resorte sin rebote, resuelto entero: hace el mismo camino a cualquier número de cuadros por segundo.
        const a = x[i] - m[i], b = v[i] + TIRA * a;
        x[i] = m[i] + (a + b * dt) * k;
        v[i] = (b - TIRA * (a + b * dt)) * k;
      }
    },
    get toma() { const [a, y, z, e] = x; return { p: [a - 2.4 * e, y + 3.2 * e, z + 14 * e], o: [a, y + 1.5 * e, z], fov: 27 }; },
  };
}
