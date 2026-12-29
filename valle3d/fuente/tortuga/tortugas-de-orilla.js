// (834) Las tortugas de la orilla: la golfina que se deja pulir, la joven que lleva a nadar y las recién nacidas. Las tres salen de la misma forma; cambian el tamaño, los colores y cuántos cortes llevan. Miran hacia +z y miden 2 de largo por 1.7 de ancho.
// La estrella de la frente es solo de la grande: estas no la llevan.
import * as T from 'three';
import { Modelo, paso, ruido, tope } from '../util.js';
import { aletaDeTortuguita, manta, tortuguita } from './piezas-mar.js';

const { PI, sin, cos, abs, hypot, max, min, floor } = Math, ARO = PI * 2, C1 = new T.Color(), C2 = new T.Color();
const lerp = (a, b, t) => `#${C1.set(a).lerp(C2.set(b), tope(t)).getHexString()}`;
export const PIEL = {
  /** La joven, de la familia de la grande: piel azul y caparazón verdeazul. */
  joven: { piel: '#3d74b8', piel2: '#6ea6dc', mancha: '#f2dfa6', centro: '#3fb39c', medio: '#1f7f8c', orilla: '#155a72', junta: '#f3dca8', pico: '#f4d58a', panza: '#f6e6bd', iris: '#6b3f22' },
  /** La golfina: gris verdosa y de caparazón oliva, en forma de corazón. Es la que más llega a las playas de El Salvador. */
  golfina: { piel: '#7d9078', piel2: '#a9b795', mancha: '#e6e0bd', centro: '#f0c04e', medio: '#b3a544', orilla: '#5f8a4a', junta: '#fff0c4', pico: '#eadfae', panza: '#f4ecca', iris: '#4a2f1e' },
};
/** Las placas: cinco por el lomo y cuatro a cada lado. [x, z, cuál] */
export const PLACAS = [...[0.74, 0.4, 0.02, -0.36, -0.7].map((z) => [0, z]), ...[1, -1].flatMap((l) => [[0.42, 0.56], [0.5, 0.17], [0.47, -0.23], [0.34, -0.58]].map(([x, z]) => [x * l, z]))];
/** El borde del caparazón en el ángulo `a` (0, hacia la cabeza): un corazón, más ancho adelante y con punta atrás. */
const borde = (a) => { const c = cos(a), s = sin(a); return [s * 0.85 * (1 + 0.1 * c) * (1 - 0.1 * max(0, -c) ** 2), c > 0 ? c * 0.93 : c * 1.02 - 0.03 * max(0, -c) ** 9]; };
/** Un punto del lomo: `r` de 0 (arriba) a 1 (la orilla), en el ángulo `a`. `H`, lo alto. */
export const lomo = (r, a, H = 0.56) => { const [x, z] = borde(a); return [x * r, 0.12 + H * (1 - r ** 2.5) ** 0.72, z * r]; };
/** El lomo extendido: las placas se reparten en plano y después se doblan sobre la joroba, así las de los lados bajan hasta la orilla y no se amontonan arriba. (x, z) en plano → su punto. */
export const lomoEn = (x, z, H = 0.56) => { const a = Math.atan2(x / 0.86, z / 0.95), [bx, bz] = borde(a), r = min(1, hypot(x, z) / hypot(bx, bz)); return lomo(sin((PI / 2) * r), a, H); };
/** Hacia dónde mira el lomo ahí. */
export const normalDelLomo = (x, z, H = 0.56) => { const e = 0.03, v = (a, b) => new T.Vector3(...lomoEn(a, b, H)), n = v(x, z + e).sub(v(x, z - e)).cross(v(x + e, z).sub(v(x - e, z))).normalize(); return n.y < 0 ? n.negate() : n; };
/** De qué placa es un punto y qué tan cerca está de la junta (0, en la junta; 1, en el centro). La orilla lleva las suyas, chiquitas. */
export function dePlaca(x, z) {
  const r = hypot(x / 0.85, z / 0.95); let a = 9, b = 9, k = -1, k2 = -1; for (const [i, [px, pz]] of PLACAS.entries()) { const d = hypot((x - px) * 1.05, (z - pz) * 1.12); if (d < a) { b = a; k2 = k; a = d; k = i; } else if (d < b) { b = d; k2 = i; } }
  return r > 0.88 ? [-1, min(1, (0.5 - abs(((Math.atan2(x, z) / ARO) * 22 + 22) % 1 - 0.5)) * 5, (r - 0.88) * 22)] : [k, tope((b - a) * 3.4), k2];
}
/** El caparazón. `tono(x, z, placa, centro)`: si viene, manda en el color. Devuelve la geometría y, por vértice, su placa. */
export function caparazon(m, C, { filas = 16, cols = 40, H = 0.56, tono } = {}) {
  const P = [], pinta = tono ?? ((_x, _z, k, q) => (q < 0.14 ? C.junta : k < 0 ? lerp(C.orilla, C.medio, 0.5) : lerp(lerp(C.orilla, C.medio, q * 2), C.centro, (q - 0.4) * 1.5)));
  m.pon(...manta(filas, cols, (i, j) => { const r = i === 0 ? 0.0001 : i / filas, a = (j / cols) * ARO, [X, y, Z] = lomo(sin((PI / 2) * r), a, H), [bx, bz] = borde(a), x = bx * r, z = bz * r, [k, q, k2] = dePlaca(x, z), sube = k < 0 ? 0 : 0.022 * paso(0, 0.4, q) - 0.012; P.push([x, z, k, q, k2]); return [X, y + sube, Z, pinta(x, z, k, q)]; }));
  // El filo grueso y la panza.
  m.pon(...manta(3, cols, (i, j) => { const a = (j / cols) * ARO, [x, z] = borde(a), [r, y] = [[1, 0.12], [1.035, 0.07], [1.0, 0.0], [0.86, -0.05]][i]; return [x * r, y, z * r, i < 3 ? C.junta : C.panza]; })); m.pon(...manta(3, cols, (i, j) => { const a = (j / cols) * ARO, [x, z] = borde(a), r = 0.86 * (1 - i / 3); return [x * r, -0.05 - 0.07 * (i / 3), z * r, C.panza]; }));
  return P;
}
/** Las escamas de la piel: manchitas claras de orilla suave. */
const escama = (C, u, v) => { const n = ruido(u * 15, v * 15); return n > 0.7 ? lerp(C.piel2, C.mancha, 0.7) : lerp(C.piel, C.piel2, paso(0.3, 0.68, n)); };
/** La cabeza, desde el cuello, hacia +z. `cierra`: con los ojos cerrados de gusto. */
export function cabeza(m, C, { n = 16, cierra = false, sonrie = true } = {}) {
  m.tubo([[0, -0.02, -0.22], [0, 0.04, 0.0], [0, 0.1, 0.16]], (t) => 0.19 + 0.02 * t, (x, y) => (y < -0.06 ? C.panza : escama(C, x * 1.4, y + 2)), { n: max(6, n - 4), tramos: 4, tapas: false });
  m.pon(new T.SphereGeometry(1, n + 4, n), (x, y, z) => (y < -0.42 && z > -0.2 ? C.pico : z > 0.78 && abs(x) < 0.62 && y < 0.3 ? C.pico : escama(C, x * 0.5 + 4, y * 0.5 + z * 0.3)), { y: 0.14, z: 0.32, sx: 0.265, sy: 0.235, sz: 0.31 });
  m.pon(new T.SphereGeometry(1, n, floor(n * 0.7)), C.pico, { y: 0.075, z: 0.53, sx: 0.175, sy: 0.125, sz: 0.15 });
  for (const l of [-1, 1]) {
    m.esfera(0.013, '#5a3a2a', { x: 0.035 * l, y: 0.12, z: 0.665, n: 5 });
    if (cierra) m.tubo([[0.168 * l, 0.2, 0.5], [0.218 * l, 0.166, 0.45], [0.25 * l, 0.196, 0.37]], 0.014, '#2a2a34', { n: 5, tramos: 7 });
    else { m.esfera(0.082, '#fffaf0', { x: 0.188 * l, y: 0.2, z: 0.44, n: n - 4 }).esfera(0.067, C.iris, { x: 0.2 * l, y: 0.198, z: 0.462, n: n - 4 }).esfera(0.045, '#17131a', { x: 0.212 * l, y: 0.198, z: 0.482, n: n - 6 }).esfera(0.021, '#ffffff', { x: 0.222 * l, y: 0.23, z: 0.512, n: 6 }); }
    if (sonrie) m.esfera(0.045, '#f09a86', { x: 0.205 * l, y: 0.085, z: 0.5, sz: 0.4, sy: 0.7, ry: 0.6 * l, n: 8 });
  }
  if (sonrie) m.tubo([[-0.16, 0.075, 0.545], [-0.09, 0.035, 0.648], [0, 0.025, 0.678], [0.09, 0.035, 0.648], [0.16, 0.075, 0.545]], 0.009, '#7a4a34', { n: 4, tramos: 12 });
}
/** Una aleta: nace en el hombro (0, 0, 0), sale hacia +x y se curva hacia atrás. `L`, lo largo. `l` = -1, la del otro lado. */
export function aleta(m, C, { L = 1.05, w = 0.3, cortes = 10, n = 10, l = 1, atras = 0.62 } = {}) {
  const eje = (t) => [L * t * (1 - 0.13 * t), -0.04 * t, -atras * L * t ** 1.9], ancho = (t) => w * (0.42 + 0.72 * sin(PI * min(1, 0.12 + t * 0.62)) - 0.62 * t ** 3) * paso(1.06, 0.86, t);
  m.pon(...manta(cortes, n, (i, j) => { const t = i / cortes, b = (j / n) * ARO, [x, y, z] = eje(t), e = ancho(t), g = 0.062 * (1 - 0.72 * t) + 0.012; return [l * (x + 0.28 * e * sin(b) * t), y + cos(b) * g, z + sin(b) * e, abs(sin(b)) > 0.93 && t > 0.1 ? C.mancha : cos(b) < -0.3 ? C.panza : escama(C, x * 1.5 + l * 3, z * 1.6 + 5)]; }, l > 0));
}
/** Las dos aletas de atrás, cortas, y la colita. */
export function atras(m, C, { n = 8 } = {}) { for (const l of [-1, 1]) m.en({ x: 0.34 * l, y: 0.03, z: -0.78, ry: 0.75 * l }, () => aleta(m, C, { L: 0.46, w: 0.2, cortes: 5, n, l, atras: 0.35 })); m.pon(new T.ConeGeometry(0.06, 0.26, 7), C.piel, { y: 0.04, z: -1.06, rx: -1.75 }); }
/** Una tortuga entera, quieta. */
export function tortuga(m, C, o = {}) { caparazon(m, C, o); m.en({ y: 0.05, z: 0.86 }, () => cabeza(m, C, o)); for (const l of [-1, 1]) m.en({ x: 0.56 * l, y: 0.06, z: 0.56 }, () => aleta(m, C, { l, ...o.aleta })); atras(m, C, o); }
/** Las que cruzan la playa: la tortuguita de siempre (mar.js), con el cuerpo en una malla y las aletas en otra, para que remen. Mide 2 de largo, como las demás de aquí. */
export const HOMBRO = [0.57, 0.29, 0.41];
export const cria = () => { const m = new Modelo(); m.en({ s: 2.05 }, () => tortuguita(m, { fina: false, aletas: false })); return m.geometria(); };
export const aletaDeCria = (l) => { const m = new Modelo(); m.en({ s: 2.05 }, () => aletaDeTortuguita(m, l, 0.6)); return m.geometria(); };
