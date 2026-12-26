// (681) El vuelo de la compra, en la tele: la cámara va hasta «Tú», donde sea que vaya, lo deja a un lado de la pantalla y al otro queda el cielo para la cifra. Desde dónde
// se mira en cada metro de camino está medido de antemano (`vuelo-plano.js`, que escribe vuelos.mjs); aquí se escoge y se encuadra.
import * as T from 'three';
import { tope } from './util.js';
import { PLANO } from './vuelo-plano.js';

const { abs, atan, atan2, cos, hypot, max, min, PI, sin, tan } = Math;
/** La toma que aprobó el dueño, con «Tú» en 500k: a la altura de sus ojos y casi de frente. Las demás se le parecen lo más que deja la montaña. */
export const DE_PIE = { giro: 0.08, lejos: 19.55, alto: 1.4 };
/** La abertura, y dónde queda el centro de «Tú» en la pantalla, de −1 a 1. */
const FOV = 37, A_UN_LADO = 0.354, ARRIBA = 0.21, MEDIO = 4.2, GORRO = 8.7, TECHO = 0.9, ABERTURAS = [37, 35, 39, 33, 41];

/** De una toma a una cámara, con «Tú» parado en `p`. `lado`: 1, él a la derecha y la cifra a la izquierda; −1, al revés. En una pantalla de pie, la cifra va arriba. */
export function encuadre(p, { giro, lejos, alto, lado = 1, gorro = GORRO, fov = FOV }, as) {
  const parado = as < 1.2, d = parado ? lejos * 1.35 : lejos, t = tan((fov * PI) / 360), o = new T.Vector3(p.x + sin(giro) * d, p.y + alto, p.z + cos(giro) * d);
  const g = PI + giro + (parado ? 0 : lado * atan(A_UN_LADO * t * min(as, 1.9))), c = parado ? atan2(MEDIO - alto, d) + atan(0.3 * t) : max(atan2(MEDIO - alto, d) - atan(ARRIBA * t), atan2(gorro - alto, d) - atan(TECHO * t)); // de cerca, que el gorro no se salga por arriba
  return { p: o, o: new T.Vector3(sin(g) * cos(c), sin(c), cos(g) * cos(c)).multiplyScalar(d).add(o), fov };
}
/** ¿Se cruza algo entre la cámara y él? `cosas`: lo que cambia de un libro a otro y no está en el plano, [x, y, z, medio ancho, alto]. */
function tapa(p, q, cosas) {
  const dx = q.p.x - p.x, dz = q.p.z - p.z, l = hypot(dx, dz);
  return cosas.some(([x, y, z, medio, alto]) => {
    const k = ((x - p.x) * dx + (z - p.z) * dz) / (l * l), lejos = abs((x - p.x) * dz - (z - p.z) * dx) / l, a = p.y + 5 + (q.p.y - p.y - 5) * k;
    return k > 0.08 && k < 1.12 && lejos < medio + 2.1 * (1 - k) + 0.5 && y + alto > a - 3.4 * (1 - k) - 0.6;
  });
}
/** Lo que ocupa «Tú» de frente, con la patita en alto, en metros desde sus pies: [de, a, abajo, arriba]. */
const SILUETA = [[-2.7, 2.7, -0.7, 4], [-3, 3, 3.6, 8.4], [-4.4, -2, 3, 6.4], [1.6, 3.1, -0.4, 6.2]];
/** ¿Cuáles de los letreros de atrás quedan medio escondidos detrás de él? Que no le tape a ninguno ni la cifra ni el día. */
export function pisados(p, { p: o }, cosas) {
  const d = new T.Vector3(p.x, p.y + 3.8, p.z).sub(o), l = d.length(), x = new T.Vector3(-d.z, 0, d.x).normalize(), y = new T.Vector3().crossVectors(x, d).normalize(), v = new T.Vector3();
  return cosas.flatMap(([a, b, c], i) => {
    v.set(a, b + 2.55, c).sub(o);
    const lejos = v.dot(d) / l, k = l / lejos, px = v.dot(x) * k, py = v.dot(y) * k + 3.8, an = 1.5 * k, al = 0.7 * k;
    return lejos > l - 1.5 && SILUETA.some(([x0, x1, y0, y1]) => px + an > x0 && px - an < x1 && py + al > y0 && py - al < y1) ? [i] : [];
  });
}
/** Cuánto se pierde de las caras que andan por ahí, sumado: de 0 a 1 cada una, y lo peor es la mitad cortada por el borde, porque la que casi no asoma no se echa de menos. Cuenta también la que queda bajo la cifra o detrás de «Tú». `caras`: el centro de cada una y su radio, [x, y, z, r]. Vale para quien sea: los de la cumbre se mueven. */
export function malVistos(p, { p: o, o: mira, fov, lado }, as, caras) {
  const f = mira.clone().sub(o).normalize(), x = new T.Vector3(-f.z, 0, f.x).normalize(), y = new T.Vector3().crossVectors(x, f), t = tan((fov * PI) / 360), v = new T.Vector3(p.x, p.y, p.z).sub(o), tu = v.dot(f), tx = v.dot(x), ty = v.dot(y);
  return caras.reduce((suma, [a, b, c, r]) => {
    v.set(a, b, c).sub(o);
    const lejos = v.dot(f), py = v.dot(y) / lejos / t, px = v.dot(x) / lejos / t / as, ry = r / lejos / t, rx = ry / as, k = tu / lejos;
    if (lejos < 1.5 || ry < 0.02 || abs(px) > 1 + rx * 1.5 || abs(py) > 1 + ry * 1.5) return suma; // las orejas y los hombros salen de la cara
    const enLaCifra = as > 1.2 && -px * lado > 0.02 - rx && py > 0.1 - ry, x0 = v.dot(x) * k - tx, y0 = v.dot(y) * k - ty;
    const fuera = max(tope((abs(px) + rx * 1.1 - 1) / (rx * 2.6)), tope((abs(py) + ry - 1) / (ry * 2.5))), m = r * k * 0.8;
    const detras = lejos > tu - 1 ? SILUETA.reduce((n, [q, w, e, g]) => n + (max(0, min(x0 + m, w) - max(x0 - m, q)) * max(0, min(y0 + m, g) - max(y0 - m, e))) / (4 * m * m), 0) : 0;
    return suma + min(1, 4 * fuera * (1 - fuera) + detras + (enLaCifra ? 1 : 0));
  }, 0);
}
/** Desde dónde mirar a «Tú» en el metro `s` del camino: la cámara, de qué lado queda él, si detrás de la cifra hay cielo y, si no hay toma sin eso, los letreros que quedarían a medias. */
export function haciaTu(p, s, as, cosas = [], gorro = GORRO, caras = []) {
  const [, ...tomas] = PLANO.reduce((a, b) => (abs(b[0] - s) < abs(a[0] - s) ? b : a)), g = min(10.4, max(GORRO, gorro + 0.32));
  // La primera del plano que valga y, si parte a alguien por la mitad, un poco más abierta o más cerrada: la cámara no se mueve de donde está medido.
  let toma = null, peor = Infinity;
  for (const [i, [giro, lejos, alto, lado, cielo]] of tomas.entries()) for (const fov of caras.length ? ABERTURAS : [FOV]) {
    const q = { giro, lado, cielo: Boolean(cielo), ...encuadre(p, { giro, lejos, alto, lado, gorro: g, fov }, as) };
    const nota = (tapa(p, q, [...cosas, ...caras.map(([x, y, z, r]) => [x, y - r * 2.2, z, r, r * 3.2])]) ? 100 : 0) + malVistos(p, q, as, caras) * 10 + (pisados(p, q, cosas).length ? 5 : 0) + i * 2 + abs(fov - FOV) * 0.1;
    if (nota < peor) [toma, peor] = [q, nota];
  }
  // Hasta dónde queda libre el lado de la cifra, en partes del ancho: de una orilla a la patita en alto o, si él está a la izquierda, al bastón.
  const f = toma.o.clone().sub(toma.p).normalize(), x = new T.Vector3(-f.z, 0, f.x).normalize(), v = new T.Vector3(p.x, p.y + 4.6, p.z).sub(toma.p), libre = 0.5 + (toma.lado * (v.dot(x) - (toma.lado > 0 ? 4.8 : -3.9))) / v.dot(f) / tan((toma.fov * PI) / 360) / as / 2;
  return { ...toma, libre, guarda: pisados(p, toma, cosas) };
}
