// (834) Las tortugas de la orilla: la golfina que se deja pulir, la joven que lleva a nadar y las recién nacidas. Las tres salen de la misma forma; cambian el tamaño, los colores y cuántos cortes llevan. Miran hacia +z y miden 2 de largo por 1.7 de ancho.
// La estrella de la frente es solo de la grande: estas no la llevan.
import * as T from 'three';
import { paso, ruido, tope } from './util.js';
import { manta } from './piezas-mar.js';

const { PI, sin, cos, abs, hypot, max, min, floor } = Math, ARO = PI * 2, C1 = new T.Color(), C2 = new T.Color();
const lerp = (a, b, t) => `#${C1.set(a).lerp(C2.set(b), tope(t)).getHexString()}`;
export const PIEL = {
  /** La joven, de la familia de la grande: piel azul y caparazón verdeazul. */
  joven: { piel: '#3d74b8', piel2: '#6ea6dc', mancha: '#f2dfa6', centro: '#3fb39c', medio: '#1f7f8c', orilla: '#155a72', junta: '#f3dca8', pico: '#f4d58a', panza: '#f6e6bd', iris: '#6b3f22' },
  /** La golfina: gris verdosa y de caparazón oliva, en forma de corazón. Es la que más llega a las playas de El Salvador. */
  golfina: { piel: '#6f8768', piel2: '#a6b98e', mancha: '#e6e0bd', centro: '#d9b25a', medio: '#9a9a4c', orilla: '#56783f', junta: '#f3e6bd', pico: '#eadfae', panza: '#f4ecca', iris: '#4a2f1e' },
};
/** Las placas de las de siempre: cinco por el lomo y cuatro a cada lado. [x, z, cuál] */
const DE_SIEMPRE = [...[0.74, 0.4, 0.02, -0.36, -0.7].map((z) => [0, z]), ...[1, -1].flatMap((l) => [[0.42, 0.56], [0.5, 0.17], [0.47, -0.23], [0.34, -0.58]].map(([x, z]) => [x * l, z]))];
/** Un corazón, más ancho adelante y con punta atrás. */
const corazon = (a) => { const c = cos(a), s = sin(a); return [s * 0.85 * (1 + 0.1 * c) * (1 - 0.1 * max(0, -c) ** 2), c > 0 ? c * 0.93 : c * 1.02 - 0.03 * max(0, -c) ** 9]; };
/** Cada placa es una pieza: sube de su junta con el canto redondo, lleva sus anillos de crecer y sus rayitas, y queda más clara al centro. */
const ANILLOS = [[1, -0.004, 0], [0.955, 0.019, 0.1], [0.86, 0.026, 0.42], [0.8, 0.024, 0.2], [0.74, 0.03, 0.5], [0.46, 0.036, 0.74], [0.4, 0.034, 0.6], [0.2, 0.039, 0.95], [0.002, 0.041, 1]];
/** Un caparazón con las medidas de su especie. `borde(a)`: su orilla en el ángulo `a` (0, hacia la cabeza), en medio largo; `placas`, dónde nace cada una; `ancho` y `largo`, los del óvalo que la encierra. */
export function lomoDe({ borde = corazon, placas: PLACAS = DE_SIEMPRE, ancho: W = 0.85, largo: Z0 = 0.95 } = {}) {
  /** Un punto del lomo: `r` de 0 (arriba) a 1 (la orilla), en el ángulo `a`. `H`, lo alto. */
  const lomo = (r, a, H = 0.56) => { const [x, z] = borde(a); return [x * r, 0.12 + H * (1 - r ** 2.5) ** 0.72, z * r]; };
  /** El lomo extendido: las placas se reparten en plano y después se doblan sobre la joroba, así las de los lados bajan hasta la orilla y no se amontonan arriba. (x, z) en plano → su punto. */
  const lomoEn = (x, z, H = 0.56) => { const a = Math.atan2(x / (W + 0.01), z / Z0), [bx, bz] = borde(a), r = min(1, hypot(x, z) / hypot(bx, bz)); return lomo(sin((PI / 2) * r), a, H); };
  /** Hacia dónde mira el lomo ahí. */
  const normalDelLomo = (x, z, H = 0.56) => { const e = 0.03, v = (a, b) => new T.Vector3(...lomoEn(a, b, H)), n = v(x, z + e).sub(v(x, z - e)).cross(v(x + e, z).sub(v(x - e, z))).normalize(); return n.y < 0 ? n.negate() : n; };
  /** De qué placa es un punto y qué tan cerca está de la junta (0, en la junta; 1, en el centro). La orilla lleva las suyas, chiquitas. */
  function dePlaca(x, z) {
    const r = hypot(x / W, z / Z0); let a = 9, b = 9, k = -1, k2 = -1; for (const [i, [px, pz]] of PLACAS.entries()) { const d = hypot((x - px) * 1.05, (z - pz) * 1.12); if (d < a) { b = a; k2 = k; a = d; k = i; } else if (d < b) { b = d; k2 = i; } }
    return r > 0.88 ? [-1, min(1, (0.5 - abs(((Math.atan2(x, z) / ARO) * 22 + 22) % 1 - 0.5)) * 5, (r - 0.88) * 22)] : [k, tope((b - a) * 3.4), k2];
  }
  /** Hasta dónde llega una placa desde su centro, hacia `a`: la mitad del camino a la vecina, o el anillo de la orilla. [largo, de quién es la junta] */
  const DENTRO = 0.885;
  const alcance = (k, a) => {
    const [px, pz] = PLACAS[k], dx = sin(a), dz = cos(a), A = (dx / W) ** 2 + (dz / Z0) ** 2, B = (px * dx) / W ** 2 + (pz * dz) / Z0 ** 2, D = (px / W) ** 2 + (pz / Z0) ** 2 - DENTRO ** 2; let l = (-B + Math.sqrt(max(0, B * B - A * D))) / A, de = -1;
    for (const [i, [x, z]] of PLACAS.entries()) { const X = (x - px) * 1.05 ** 2, Z = (z - pz) * 1.12 ** 2, q = X * dx + Z * dz; if (i === k || q <= 0) continue; const t = (X * (x - px) + Z * (z - pz)) / 2 / q; if (t < l) { l = t; de = i; } }
    return [l, de];
  };
  /** El caparazón: la joroba lisa, que es la junta, y encima sus trece placas y las veintidós del borde. `n`, cuántos rayos lleva cada una; `anillos`, sus cantos; `V`, cuántas en el borde; `junta`, la mitad de lo que las separa. Devuelve, por vértice, [x, z, de qué placa es, qué tan adentro de ella, su vecina]. */
  function caparazon(m, C, { filas = 10, cols = 40, H = 0.56, n = 20, anillos = ANILLOS, V = 22, junta = 0.013 } = {}) {
    const P = [];
    const sobre = (x, z, h) => { const p = lomoEn(x, z, H), q = normalDelLomo(x, z, H); return [p[0] + q.x * h, p[1] + q.y * h, p[2] + q.z * h]; };
    m.pon(...manta(filas, cols, (i, j) => { const r = i === 0 ? 0.0001 : i / filas, a = (j / cols) * ARO, [X, y, Z] = lomo(sin((PI / 2) * r), a, H), [bx, bz] = borde(a), x = bx * r, z = bz * r, [k, , k2] = dePlaca(x, z); P.push([x, z, k, 0, k2]); return [X, y - 0.014, Z, C.junta]; }));
    for (const [k, [px, pz]] of PLACAS.entries()) {
      // Las esquinas de la placa van en un rayo propio: si no, saldrían mochas.
      const A = Array.from({ length: n }, (_, i) => (i / n) * ARO); let antes = alcance(k, 0)[1];
      for (let i = 1; i <= 360; i++) { const a = (i / 360) * ARO, de = alcance(k, a)[1]; if (de !== antes) { let u = a - ARO / 360, v = a; for (let q = 0; q < 12; q++) { const w = (u + v) / 2; if (alcance(k, w)[1] === antes) u = w; else v = w; } A.push((u + v) / 2); antes = de; } }
      A.sort((a, b) => a - b); const R = A.filter((a, i) => !i || a - A[i - 1] > 0.02).map((a) => [a, ...alcance(k, a)]);
      m.pon(...manta(anillos.length - 1, R.length, (i, j) => {
        const [a, l, de] = R[j % R.length], [f, h, q] = anillos[anillos.length - 1 - i], L = max(0.01, l - junta) * f, x = px + sin(a) * L, z = pz + cos(a) * L, raya = 0.22 * (ruido(sin(a) * 4 + k * 7, cos(a) * 4 + 3) - 0.5) * (1 - f), t = q + raya; P.push([x, z, k, q, de]);
        return [...sobre(x, z, h + (px === 0 ? 0.022 * paso(0.1, 0, abs(x)) * paso(1, 0.8, f) : 0)), lerp(lerp(C.orilla, C.medio, t * 2), C.centro, (t - 0.5) * 1.7)];
      }, false));
    }
    for (let k = 0; k < V; k++) m.pon(...manta(3, 4, (i, j) => {
      const a = ((k + 0.5 + (j / 4 - 0.5) * 0.93) / V) * ARO, u = i / 3, r = 0.9 + 0.095 * u, [bx, bz] = borde(a), x = bx * r, z = bz * r, alza = i > 0 && i < 3 && j > 0 && j < 4 ? 1 : 0, [X, Y, Z] = lomo(sin((PI / 2) * r), a, H); P.push([x, z, -1, alza, -1]);
      return [X * (1 + 0.02 * alza), Y + (alza ? 0.02 : 0.002), Z * (1 + 0.02 * alza), alza ? lerp(C.medio, C.centro, 0.35) : C.orilla];
    }));
    // El filo grueso y la panza.
    m.pon(...manta(3, cols, (i, j) => { const a = (j / cols) * ARO, [x, z] = borde(a), [r, y] = [[1, 0.12], [1.035, 0.07], [1.0, 0.0], [0.86, -0.05]][i]; return [x * r, y, z * r, i < 3 ? C.junta : C.panza]; })); m.pon(...manta(3, cols, (i, j) => { const a = (j / cols) * ARO, [x, z] = borde(a), r = 0.86 * (1 - i / 3); return [x * r, -0.05 - 0.07 * (i / 3), z * r, C.panza]; }));
    return P;
  }
  return { ancho: W, largo: Z0, PLACAS, borde, lomo, lomoEn, normalDelLomo, dePlaca, alcance, caparazon };
}
export const { PLACAS, lomo, lomoEn, normalDelLomo, dePlaca, alcance, caparazon } = lomoDe();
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
/** Una aleta, con sus escamas y las grandes en el filo de adelante: nace en el hombro (0, 0, 0), sale hacia +x y se curva hacia atrás. `L`, lo largo. `l` = -1, la del otro lado. */
export function aleta(m, C, { L = 1.05, w = 0.3, cortes = 10, n = 10, l = 1, atras = 0.62 } = {}) {
  const eje = (t) => [L * t * (1 - 0.13 * t), -0.04 * t, -atras * L * t ** 1.9], ancho = (t) => w * (0.42 + 0.72 * sin(PI * min(1, 0.12 + t * 0.62)) - 0.62 * t ** 3) * paso(1.06, 0.86, t);
  m.pon(...manta(cortes, n, (i, j) => { const t = i / cortes, b = (j / n) * ARO, [x, y, z] = eje(t), e = ancho(t), g = 0.062 * (1 - 0.72 * t) + 0.012; return [l * (x + 0.28 * e * sin(b) * t), y + cos(b) * g, z + sin(b) * e, cos(b) < -0.3 ? C.panza : sin(b) > 0.8 && t > 0.06 ? (i % 2 ? C.mancha : lerp(C.piel, C.piel2, 0.4)) : i % 2 === 0 && (j + i / 2) % 2 === 0 ? lerp(C.piel2, C.mancha, 0.45 * ruido(x * 5 + l, z * 5)) : lerp(C.piel, '#1c2c30', 0.12)]; }, l > 0));
}
/** Las dos aletas de atrás, cortas, y la colita. */
export function atras(m, C, { n = 8 } = {}) { for (const l of [-1, 1]) m.en({ x: 0.34 * l, y: 0.03, z: -0.78, ry: 0.75 * l }, () => aleta(m, C, { L: 0.46, w: 0.2, cortes: 5, n, l, atras: 0.35 })); m.pon(new T.ConeGeometry(0.06, 0.26, 7), C.piel, { y: 0.04, z: -1.06, rx: -1.75 }); }
/** Una tortuga entera, quieta. */
export function tortuga(m, C, o = {}) { caparazon(m, C, o); m.en({ y: 0.05, z: 0.86 }, () => cabeza(m, C, o)); for (const l of [-1, 1]) m.en({ x: 0.56 * l, y: 0.06, z: 0.56 }, () => aleta(m, C, { l, ...o.aleta })); atras(m, C, o); }
