// (650) Las cintas del terreno: el camino y los ríos como una fila de puntos con su dirección, su ancho y lo que se ladean. De dos maneras: dibujadas en el lienzo
// de la app y proyectadas sobre la ladera (`cinta`), o trazadas en planta, en metros (`cintaPlanta`). Cada mundo usa la suya en `monte.js`.
import * as T from 'three';
import { parejo, rayo } from './encuadre.js';
import { tope } from './util.js';

/** Dónde toca la ladera el rayo (px, py). */
export function toca(px, py, h, desde = 96, hasta = 236) {
  const y = (d) => rayo(px, py, d);
  let a = desde;
  for (let d = desde; d < hasta; d += 0.6) {
    const p = y(d);
    if (p.y < h(p.x, p.z)) {
      let b = d;
      for (let i = 0; i < 12; i++) {
        const m = (a + b) / 2, q = y(m);
        if (q.y < h(q.x, q.z)) b = m;
        else a = m;
      }
      return b;
    }
    a = d;
  }
  return hasta;
}

/** Una cinta sobre la ladera: puntos, dirección, y cuánto se inclina a lo ancho. */
export function cinta(px, cada, alisa, h, extra = 0, radio = 1) {
  const p2 = parejo(px, 3), d = p2.map(([x, y]) => toca(x, y, h));
  const n = alisa, D = d.map((_, i) => {
    let s = 0, w = 0;
    for (let k = -n; k <= n; k++) {
      const j = tope(i + k, 0, d.length - 1), q = 1 - Math.abs(k) / (n + 1);
      s += d[j] * q;
      w += q;
    }
    return s / w;
  });
  const pts = p2.map(([x, y], i) => rayo(x, y, D[i]));
  // A pasos iguales en el mundo, no en el lienzo.
  const curva = new T.CatmullRomCurve3(pts.filter((_, i) => i % 2 === 0 || i === pts.length - 1), false, 'centripetal');
  const L = curva.getLength(), N = Math.round(L / cada), q = curva.getSpacedPoints(N);
  // Las curvas cerradas se abren hasta un radio que el ancho del camino pueda dar sin doblarse sobre sí mismo.
  for (let v = 0; v < 160; v++) for (let i = 2; i < N - 1; i++) {
    const a = q[i - 1], b = q[i], c = q[i + 1], ux = b.x - a.x, uz = b.z - a.z, wx = c.x - b.x, wz = c.z - b.z, lu = Math.hypot(ux, uz) || 1, lw = Math.hypot(wx, wz) || 1;
    const giro = Math.acos(tope((ux * wx + uz * wz) / (lu * lw), -1, 1));
    if (giro > (lu + lw) / 2 / radio) b.lerp(new T.Vector3().addVectors(a, c).multiplyScalar(0.5), 0.35);
  }
  const r = q.map((v, i) => {
    const t = new T.Vector3().subVectors(q[Math.min(N, i + 1)], q[Math.max(0, i - 1)]);
    t.y = 0;
    t.normalize();
    const w = new T.Vector3(-t.z, 0, t.x); // hacia un lado, en horizontal
    const k = (h(v.x + w.x * 1.8, v.z + w.z * 1.8) - h(v.x - w.x * 1.8, v.z - w.z * 1.8)) / 3.6;
    return { p: v, t, w, k: tope(k, -0.85, 0.85) };
  });
  for (let v = 0; v < 12; v++) for (let i = 1; i < r.length - 1; i++) r[i].k = (r[i - 1].k + r[i].k * 2 + r[i + 1].k) / 4;
  for (const c of r) c.k += Math.sign(c.w.z || 1) * -extra; // un poco más de cara a la cámara
  r.largo = L;
  return r;
}
/**
 * Una cinta trazada en planta: `k`, sus puntos [x, z, y, clase]. Sin `y`, posada en el suelo que da `h`. La clase vale de ese punto al que sigue: 'puente', 'tunel', o 'rama' si va
 * sobre algo que no es el suelo. `ancho` y `ladea`, según la altura; `alisa`, cuántas veces se empareja lo que sube y baja; `alza`, cuánto se levanta del suelo.
 */
export function cintaPlanta(k, cada, h, { ancho = () => 1, alisa = 0, ladea = () => 0, alza = () => 0 } = {}) {
  const P = k.map(([x, z, y]) => new T.Vector3(x, y ?? h(x, z) + alza(x, z), z)), curva = new T.CatmullRomCurve3(P, false, 'centripetal');
  const L = curva.getLength(), N = Math.round(L / cada), q = curva.getSpacedPoints(N);
  for (let v = 0; v < alisa; v++) for (let i = 1; i < N; i++) q[i].y = (q[i - 1].y + q[i].y * 2 + q[i + 1].y) / 4;
  const cual = (v) => { let m = 1e9, j = 0; P.forEach((p, i) => { const d = p.distanceTo(v); if (d < m) [m, j] = [d, i]; }); return j; };
  const clase = q.map((v) => { const j = cual(v), a = P[Math.max(0, j - 1)], b = P[Math.min(P.length - 1, j + 1)]; return j === P.length - 1 || (j > 0 && v.distanceTo(a) / (P[j].distanceTo(a) || 1) < v.distanceTo(b) / (P[j].distanceTo(b) || 1)) ? k[Math.max(0, j - 1)][3] : k[j][3]; });
  const r = q.map((v, i) => {
    const t = new T.Vector3().subVectors(q[Math.min(N, i + 2)], q[Math.max(0, i - 2)]);
    t.y = 0;
    t.normalize();
    // En lo alto, la calzada se ladea un poco hacia quien mira desde abajo: si no, solo se le vería el canto.
    return { p: v, t, w: new T.Vector3(-t.z, 0, t.x), k: -t.x * ladea(v.y), a: ancho(v.y), que: clase[i] };
  });
  r.largo = L;
  return r;
}
