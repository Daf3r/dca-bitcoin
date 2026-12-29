// (659) Hacerse a un lado: cuando el gato pasea y la cámara va a dejar a alguien con media cara en la orilla de la pantalla, ese vecino da un par de pasos y al rato vuelve a su sitio.
// Lo pide a-gatas.js y lo dan aquí las patas: el cuerpo se gira un poco hacia donde va, la cara sigue donde estaba.
import { TOMA } from './gestos.js';
import { paso, tope } from './util.js';

const { abs, atan2, hypot, max, min, sqrt } = Math;
/** Metros por segundo, lo que tarda en tomar ese paso y lo que avanza en una zancada. */
export const VA = 1.35;
const ACELERA = 3.4, ZANCADA = 1.7;
/** Lo que se lleva en la patita y va con uno: un paraguas, un vaso, una vela. Con otra cosa entre manos (el fuego, un hilo, la pata de otro), no se mueve. */
const CONSIGO = ['parasol', 'vara', 'vela', 'vaso', 'chispa', 'caja'], lleva = (p) => !p || (p.capas ? p.capas.every(([q]) => lleva(q)) : CONSIGO.some((n) => TOMA[n] === p));
/** ¿Puede moverse? No quien camina, toca, duerme, tiene las patitas ocupadas en algo de ahí o está en una escena con otro. */
const suelto = (h) => !(h.anda > 0.02 || h.toca || h.afina > 0.02 || (h.manos && !h.manos.every(lleva)) || h.propio || h.duerme || h.aire || h.brinca);
/** Lo que falta por girar para mirar hacia (`x`, `z`), por el lado más corto. */
const giraHacia = (x, z, ry) => { const g = (atan2(x, z) - ry) % 6.2832; return g > 3.1416 ? g - 6.2832 : g < -3.1416 ? g + 6.2832 : g; };
/** Le pide a `s` que se corra a (`x`, `z`) de su sitio, y que ahí espere hasta el segundo `t`. */
export function pideCeder(s, x, z, hasta) { Object.assign(s.cede ??= { x: 0, z: 0, v: 0, zanco: 0, gira: 0, t: -99, px: NaN, pz: NaN, pr: NaN }, { ax: x, az: z, hasta }); }
/** (813) Que `s` llegue caminando: espera a (`x`, `z`) de su sitio y en el segundo `sale` echa a andar hasta él. Se le pide cuando nadie lo está viendo. */
export function llegaDesde(s, x, z, sale) { s.cede = { x, z, v: 0, zanco: 0, gira: 0, t: -99, px: NaN, pz: NaN, pr: NaN, ax: x, az: z, hasta: sale, entra: true }; }
/** Lo que está corrido ahora mismo: [x, z]. */
export const corrido = (s) => (s.cede ? [s.cede.x, s.cede.z] : [0, 0]);
/** Antes de que haga lo suyo: vuelve a su sitio, si nadie lo puso ya en otro. */
export function descorre(s) { const c = s.cede, p = s.obj.position; if (!c) return; if (p.x === c.px && p.z === c.pz) { p.x -= c.x; p.z -= c.z; } if (s.obj.rotation.y === c.pr) s.obj.rotation.y -= c.gira; }
/** Después: lo corre lo que lleve andado y le mueve las patas. `h`: lo que está haciendo. */
export function corre(s, t, h) {
  s.suelto1 = suelto(h);
  s.anda1 = !(h.anda > 0.05 || h.toca || h.propio || h.aire || h.brinca || h.duerme > 0.5); // puede llegar andando con lo que lleve en las patitas
  const c = s.cede;
  if (!c) return;
  const dt = min(0.05, max(0, t - c.t)), va = t < c.hasta && (c.entra || s.suelto1), dx = (va ? c.ax : 0) - c.x, dz = (va ? c.az : 0) - c.z, d = hypot(dx, dz), p = s.obj.position;
  c.t = t;
  if (c.entra && va) { c.gira = giraHacia(-c.x, -c.z, s.obj.rotation.y); } // espera de cara a donde va
  if (d < 0.002 && c.v < 0.02) { if (!va && abs(c.gira) < 0.002) { s.cede = null; return; } c.v = 0; } else {
    c.v += tope(min(VA, sqrt(2 * ACELERA * 0.8 * d)) - c.v, -ACELERA * 2 * dt, ACELERA * dt);
    const l = min(d, c.v * dt); c.x += (dx / (d || 1)) * l; c.z += (dz / (d || 1)) * l; c.zanco += l / ZANCADA;
    // De lado se camina con pasitos: el cuerpo se gira hasta 35 grados y la cara se queda.
    const k = paso(0.03, 0.5, c.v) * (h.anda > 0.02 ? 0 : 1);
    let g = giraHacia(dx, dz, s.obj.rotation.y);
    if (c.entra) g *= paso(0.1, 1.3, d); // quien llega camina de frente, y al final se vuelve hacia su sitio
    else if (abs(g) > 1.571) g -= Math.sign(g) * 3.1416; // hacia atrás, igual, pero sin darse la vuelta
    if (!c.entra) g = tope(g, -0.6, 0.6) * k * (d < 0.12 ? d / 0.12 : 1);
    if (k || c.entra) { c.gira += (g - c.gira) * min(1, dt * (c.entra ? 4 : 7)); h.anda = max(h.anda ?? 0, (c.entra ? 0.95 : 0.62) * k); h.zanco = c.zanco; }
  }
  if (c.gira) { if (c.v < 0.03) c.gira *= 1 - min(1, dt * 7); s.obj.rotation.y += c.gira; if (!c.entra) h.gira = (h.gira ?? 0) - c.gira; }
  p.x += c.x; p.z += c.z; c.px = p.x; c.pz = p.z; c.pr = s.obj.rotation.y;
}
