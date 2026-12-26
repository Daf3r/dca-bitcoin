// (681) El vuelo de la compra, en la tele: la cámara va hasta «Tú», donde sea que vaya, lo deja a un lado de la pantalla y al otro queda el cielo para la cifra. Desde dónde
// se mira en cada metro de camino está medido de antemano (`vuelo-plano.js`, que escribe vuelos.mjs); aquí se escoge y se encuadra.
import * as T from 'three';
import { PLANO } from './vuelo-plano.js';

const { abs, atan, atan2, cos, hypot, max, min, PI, sin, tan } = Math;
/** La toma que aprobó el dueño, con «Tú» en 500k: a la altura de sus ojos y casi de frente. Las demás se le parecen lo más que deja la montaña. */
export const DE_PIE = { giro: 0.08, lejos: 19.55, alto: 1.4 };
/** La abertura, y dónde queda el centro de «Tú» en la pantalla, de −1 a 1. */
const FOV = 37, A_UN_LADO = 0.354, ARRIBA = 0.21, MEDIO = 4.2, GORRO = 8.7, TECHO = 0.9;

/** De una toma a una cámara, con «Tú» parado en `p`. `lado`: 1, él a la derecha y la cifra a la izquierda; −1, al revés. En una pantalla de pie, la cifra va arriba. */
export function encuadre(p, { giro, lejos, alto, lado = 1, gorro = GORRO }, as) {
  const parado = as < 1.2, d = parado ? lejos * 1.35 : lejos, t = tan((FOV * PI) / 360), o = new T.Vector3(p.x + sin(giro) * d, p.y + alto, p.z + cos(giro) * d);
  const g = PI + giro + (parado ? 0 : lado * atan(A_UN_LADO * t * min(as, 1.9))), c = parado ? atan2(MEDIO - alto, d) + atan(0.3 * t) : max(atan2(MEDIO - alto, d) - atan(ARRIBA * t), atan2(gorro - alto, d) - atan(TECHO * t)); // de cerca, que el gorro no se salga por arriba
  return { p: o, o: new T.Vector3(sin(g) * cos(c), sin(c), cos(g) * cos(c)).multiplyScalar(d).add(o), fov: FOV };
}
/** ¿Se cruza algo entre la cámara y él? `cosas`: lo que cambia de un libro a otro y no está en el plano, [x, y, z, medio ancho, alto]. */
function tapa(p, q, cosas) {
  const dx = q.p.x - p.x, dz = q.p.z - p.z, l = hypot(dx, dz);
  return cosas.some(([x, y, z, medio, alto]) => {
    const k = ((x - p.x) * dx + (z - p.z) * dz) / (l * l), lejos = abs((x - p.x) * dz - (z - p.z) * dx) / l, a = p.y + 5 + (q.p.y - p.y - 5) * k;
    return k > 0.08 && k < 1.12 && lejos < medio + 2.1 * (1 - k) + 0.5 && y + alto > a - 3.4 * (1 - k) - 0.6;
  });
}
/** Desde dónde mirar a «Tú» en el metro `s` del camino: la cámara, de qué lado queda él y si detrás de la cifra hay cielo. */
export function haciaTu(p, s, as, cosas = [], gorro = GORRO) {
  const [, ...tomas] = PLANO.reduce((a, b) => (abs(b[0] - s) < abs(a[0] - s) ? b : a)), l = tomas.map(([giro, lejos, alto, lado, cielo]) => ({ giro, lado, cielo: Boolean(cielo), ...encuadre(p, { giro, lejos, alto, lado, gorro: min(10.4, max(GORRO, gorro + 0.32)) }, as) }));
  return l.find((q) => !tapa(p, q, cosas)) ?? l[0];
}
