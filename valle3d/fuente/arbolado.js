// (873) El bosque de la ladera en grupos: unos pocos pinos grandes, sus hijos chicos alrededor y claros a propósito. Son los mismos pinos y ninguno de más: el
// sorteo de vegetacion.js ya terminó, y aquí solo se decide quién crece, quién se queda chico y quién se muda junto a otro.
import { altura } from './terreno.js';
import { fbm, mezcla, paso, semilla } from './util.js';

/** La ladera: ni el pueblo ni donde caminan los hermanos. */
const enLadera = (x, z, y) => z < 83 && z > -8 && x > -46 && x < 92 && y < 28;
/** (817) Cuatro pinos chicos que caían dentro de la copa de un árbol redondo, uno a trece centímetros del tronco: [dónde caía, adónde va], en metros. Se mudan y no se quitan: si falta uno, giran todos los demás. */
const MUDA = [[56.636, -1.994, 57.48, -0.92], [-16.28, 44.858, -15.2, 45.29], [78.022, 39.451, 77.74, 40.3], [66.326, 24.566, 66.72, 25.4]];
/** `pinos`: [x, y, z, tamaño, color, alto]. `libre` y `tapa`: las mismas reglas de vegetacion.js. */
export function agrupa(pinos, { libre, tapa }) {
  const az = semilla(8733), grupo = (x, z) => fbm(x * 0.082 + 11, z * 0.094 + 4, 2), quedan = [], sobran = [], padres = [];
  for (const p of pinos) {
    const [x, y, z, s] = p;
    if (!enLadera(x, z, y)) continue;
    const k = paso(0.40, 0.62, grupo(x, z));
    if (k < 0.07) { sobran.push(p); continue; }
    const grande = k > 0.45 && y < 22 && az() < 0.17 && padres.every(([a, , b]) => Math.hypot(a - x, b - z) > 4.5);
    let t = s * (grande ? 1.52 : mezcla(0.62, 1.06, k));
    while (t > s && (tapa(x, y, z, t * 0.9, t * 4.4) || !libre(x, z, t * 0.8))) t *= 0.94;
    p[3] = Math.max(t, Math.min(s, t));
    quedan.push(p);
    if (grande) padres.push(p);
  }
  if (!padres.length) return;
  for (const p of sobran) {
    const s = 0.34 + az() ** 2 * 0.34;
    let puesto = false;
    for (let i = 0; i < 14 && !puesto; i++) {
      const [a, , b, r] = padres[Math.floor(az() * padres.length)], an = az() * 6.283, d = r * (1.0 + az() * 1.9), x = a + Math.cos(an) * d, z = b + Math.sin(an) * d, y = altura(x, z);
      if (!enLadera(x, z, y) || y < 0.5 || !libre(x, z, s * 0.8) || tapa(x, y, z, s * 0.9, s * 4.4) || quedan.some(([u, , w, q]) => Math.hypot(u - x, w - z) < (q + s) * 0.62)) continue;
      p[0] = x; p[1] = y - 0.08; p[2] = z; p[3] = s;
      quedan.push(p);
      puesto = true;
    }
    if (!puesto) p[3] *= 0.5;
  }
  for (const [a, b, x, z] of MUDA) { const p = pinos.find((q) => Math.hypot(q[0] - a, q[2] - b) < 0.02); if (p) p.splice(0, 3, x, altura(x, z) - 0.1, z); }
}
