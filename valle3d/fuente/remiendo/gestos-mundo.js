// (667) Lo que hace «Tú» parado en un campamento de este mundo: jala el hilo del carrete en el taller y mira el otro mundo desde la palma. Toma el lugar de ../gestos-mundo.js.
import { campoDe, enFoto, HILO } from './llegadas.js';
import { COMPRA } from './tu-motor.js';
import { mezcla, paso } from './util.js';

const { floor, max, min, PI, sin } = Math;
export { oficiosMundo, sueltosMundo } from '../gestos-mundo.js';
/** La mano que toma el hilo junto al carrete, la que ya lo jaló y la que se abre al ver el otro mundo. */
const TOMA0 = { en: [3, 41, 33], dedos: [-0.55, 0.1, 0.8], palma: [-0.5, 0.1, -0.85], polo: [36, 24, 8] }, TOMA1 = { en: [27, 53, 15], dedos: [-0.4, 0.2, 0.75], palma: [-0.6, 0.1, -0.7], polo: [46, 34, -10] }, ASOMBRO = { en: [37, 33, 12], dedos: [0.55, 0.1, 0.75], palma: [0.1, 1, 0.2], polo: [46, 20, -8] };
/** Cada cuánto vuelve a hacerlo, y hacia dónde mira de frente (vida.js: `ponTu`). */
const VUELTA = 34, FRENTE = 0.26;
/** En qué campamento está y desde cuándo; cuánto manda el gesto; si lo está soltando (al echar a andar, en medio segundo), y a qué hora se miró. */
let en = -1, aPie = false, desde = 0, manda = 0, suelta = true, antes = 0;
/** Lo que hace en ese rato: su postura, cuánto se voltea y el hilo. `u`, los segundos que lleva; `f`, cuánto manda. */
const GESTOS = [
  (u, f) => {
    const k = f * paso(0.7, 1.5, u) * (1 - paso(13.4, 14.4, u)), q = (u - 1.5) / 2.3, n = max(0, floor(q)), v = q > 0 ? q - n : 0, jala = v < 0.62 ? paso(0, 0.62, v) : 1 - paso(0.62, 1, v), afloja = v >= 0.62 ? sin(PI * paso(0.62, 1, v)) : 0;
    HILO.dado = (n + (v < 0.62 ? jala : 1)) * paso(0.7, 1.5, u) * (1 - paso(13.4, 14.4, u));
    HILO.k = k * (1 - 0.35 * afloja);
    return { k, voltea: 0.6 * k, pose: { manos: k > 0 ? [{ capas: [[TOMA1, k * jala], [TOMA0, k]] }, null] : undefined, gira: 0.12 * k * (1 - 2 * jala), baja: 0.22 * k * (1 - jala) } };
  },
  (u, f) => {
    const k = f * paso(0.7, 1.5, u) * (1 - paso(13.4, 14.4, u)), m = f * paso(1.6, 2.6, u) * (1 - paso(12.2, 13.2, u));
    return { k, voltea: 0.5 * k, pose: { cielo: 1.05 * k, gira: 0.16 * k + 0.1 * k * sin(u * 0.7), ladea: 0.12 * k, manos: m > 0 ? [{ capas: [[ASOMBRO, m]] }, null] : undefined } };
  },
];
/**
 * «Tú» a los `s` metros del camino, en el segundo `t`. `q`, su oso; `anda`, si va caminando; `reposa`, lo que haría aquí. Devuelve lo que cambia de su postura; en `va`, lo que queda
 * del gesto mientras ya camina.
 */
export function enCampamento(s, t, q, anda = 0, reposa = {}) {
  const i = campoDe(s), dt = max(0, min(0.1, t - antes));
  antes = t;
  if (anda > 0.01) suelta = aPie = true;
  if (suelta) manda = max(0, manda - dt / 0.5);
  if (anda <= 0.01 && (i !== en || (suelta && !manda))) { en = i; desde = t + (aPie ? COMPRA : 0); manda = 1; suelta = aPie = false; } // si no llegó a pie, no hay nada que soltar
  HILO.k = 0;
  const g = GESTOS[en]?.(enFoto ?? max(0, t - desde) % VUELTA, paso(0, 1, manda));
  if (HILO.malla) { HILO.quien = q; HILO.malla.visible = HILO.k > 0.02 || !HILO.malla.userData.vista; }
  if (!g || !q) return null;
  if (anda > 0.01) { if (g.k > 0) q.obj.rotation.y += g.voltea; return g.k > 0 ? { va: g.pose } : null; }
  q.obj.rotation.y = FRENTE + g.voltea;
  return { ...g.pose, saluda: mezcla(reposa.saluda ?? 0, 0, min(1, g.k * 1.4)) };
}
