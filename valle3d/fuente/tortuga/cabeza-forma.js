// (841) La forma de una cabeza de tortuga, hecha por anillos: por dónde va la piel, dónde queda un punto de la cara y qué hay adentro. La usan la mamá (tortuga.js) y su cría (cria-forma.js).
import * as T from 'three';
import { mezcla, tope } from './util.js';

/** `ANILLOS`, de la nuca a la nariz: [alto del centro, z, medio ancho, hacia arriba, hacia abajo]. */
export function cabezaDe(ANILLOS) {
  const anillo = (() => { const c = [0, 2, 3, 4].map((k) => new T.CatmullRomCurve3(ANILLOS.map((a) => new T.Vector3(a[1], a[k], 0)), false, 'centripetal')); return (t) => { const [y, w, a, b] = c.map((q) => q.getPoint(t)); return [y.y, y.x, w.y, Math.max(0.003, a.y), Math.max(0.003, b.y)]; }; })();
  /** Dónde toca la cara quien viene de frente por (x, y): su z. */
  function frente(x, y) {
    const dentro = (t) => { const [cy, , w, a, b] = anillo(t), v = (y - cy) / (y > cy ? a : b); return (x / w) ** 2 + v * v <= 1; };
    for (let i = 100; i > 0; i--) if (dentro(i / 100)) { let a = i / 100, b = Math.min(1, a + 0.01); for (let k = 0; k < 12; k++) { const m = (a + b) / 2; if (dentro(m)) a = m; else b = m; } return anillo(a)[1]; }
    return 0;
  }
  /** Un punto de la cara y hacia dónde mira ahí su piel. */
  function enCara(x, y) { const e = 0.12, z = frente(x, y), n = new T.Vector3(-(frente(x + e, y) - frente(x - e, y)) / (2 * e), -(frente(x, y + e) - frente(x, y - e)) / (2 * e), 1).normalize(); return { p: new T.Vector3(x, y, z), n }; }
  /** El anillo de la cabeza que pasa por ese z. */
  const anilloEn = (() => { const T = Array.from({ length: 601 }, (_, i) => anillo(i / 600)); return (z) => { let a = 0, b = 600; while (b - a > 1) { const m = (a + b) >> 1; if (T[m][1] < z) a = m; else b = m; } const k = tope((z - T[a][1]) / (T[b][1] - T[a][1] || 1)); return T[a].map((v, i) => mezcla(v, T[b][i], k)); }; })();
  const dentro = (p) => { if (p.z < ANILLOS[0][1] || p.z > ANILLOS.at(-1)[1]) return 1; const [cy, , w, a, b] = anilloEn(p.z), v = (p.y - cy) / (p.y > cy ? a : b); return (p.x / w) ** 2 + v * v - 1; };
  return { anillo, frente, enCara, anilloEn, dentro };
}
