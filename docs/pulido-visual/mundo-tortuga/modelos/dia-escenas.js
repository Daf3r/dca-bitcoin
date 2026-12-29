// Lo que sacan los cinco hermanos en sus cuatro ratos de este mundo: las tortuguitas que van al agua, el tronco desde donde las miran, la poza de marea baja y el que duerme en la red.
// En metros, con el piso en y = 0. Solo entra con las fotos de los hermanos (HERMANOS=1); en la app ellos ya viven y se mueven con su propio guion.
import * as T from 'three';
import { arma, enCapa } from './enseres.js';
import { MANO_DIA } from './dia-cosas.js';
import { cuernos, erizo, manta, MAR, tortuguita, tronco, tubos } from './mar.js';
import { oso } from './osos.js';
import { anemona } from './pueblo-agua.js';
import { cangrejo } from './pueblo-playa.js';
import { conchita } from './pueblo-plaza.js';
import { altura } from './terreno.js';
import { Modelo } from './util.js';
const { PI, sin, cos, abs, max } = Math, ARO = PI * 2;
const pieza = (f) => { const m = new Modelo(); f(m); return enCapa(arma(m)); };
/** Dormido en la red: la misma postura de la siesta (dia-guiones.js), con la cama en `y` 3.3. Se da el origen de la hamaca. */
const dormido = (quien, alto, t = 2.4) => {
  const s = oso(quien, { alto, fase: 3.1 }), G = new T.Group(), A = new T.Vector3(cos(0.2), sin(0.2), 0), B = new T.Vector3(-sin(0.2) * 0.86, cos(0.2) * 0.86, 1.05).normalize(), Q = new T.Vector3().crossVectors(A, B);
  s.anima(t, { duerme: 1, baja: 0.5 }); s.obj.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(Q, A, B)); s.obj.position.set(-1.35, 3.3 - 1.42, 0.04); G.add(s.obj); G.userData.oso = Object.assign(s, { quien, alto }); return G;
};
export const ESCENA = {
  /** Lo que va en la mano, de dia-cosas.js. */
  mano: (cual, ...con) => MANO_DIA[cual](...con),
  dormido,
  /** El rastro y las tortuguitas: `l`, [x, z, giro, tamaño] en el valle; `nido`, de dónde salieron. Cada una deja sus dos hileras de aletas en la arena. */
  alMar: (l, nido) => pieza((m) => {
    for (const [x, z, ry, s] of l) {
      m.en({ x, y: max(altura(x, z), -0.5) + 0.03, z, ry, s }, () => tortuguita(m));
      const d = Math.hypot(x - nido[0], z - nido[1]), n = Math.round(d / 0.24); for (let i = 1; i < n - 1; i++) { const k = i / n, a = nido[0] + (x - nido[0]) * k + 0.12 * sin(k * 9 + x), b = nido[1] + (z - nido[1]) * k, u = Math.atan2(x - nido[0], z - nido[1]); for (const e of [-1, 1]) { const p = a + e * cos(u) * 0.13, q = b - e * sin(u) * 0.13; m.cil(0.05, 0.05, 0.012, '#cfa877', { x: p, y: altura(p, q) + 0.008, z: q, n: 6, sz: 0.55, ry: u + e * 0.5 }); } }
    }
    // El nido: un montoncito removido, con la boca oscura hacia el mar y los cascarones que dejaron.
    m.en({ x: nido[0], y: altura(...nido), z: nido[1] }, () => { m.esfera(1, ['#c9a06c', '#f0d8a8'], { y: -0.02, sx: 1.15, sy: 0.34, sz: 0.8, n: 18 }).esfera(0.36, '#8d6a44', { y: 0.16, z: 0.42, sx: 1.2, sy: 0.4, sz: 0.7, rx: 0.5, n: 12 }); for (const [x, z, r] of [[-0.75, 0.62, 0.13], [0.62, 0.74, 0.14], [0.95, 0.3, 0.11], [-0.3, 0.86, 0.11]]) m.pon(...manta(3, 9, (a, b) => { const e = (b / 9) * ARO, u = [0.1, 0.8, 1, 0.94][a], q = [0, 0.35, 0.9, 1.15 + 0.3 * (b % 2)][a]; return [x + sin(e) * r * u, 0.03 + q * r, z + cos(e) * r * u, a ? '#fffdf6' : '#efe3cf']; }, true)); });
  }),
  /** El tronco que trajo la marea: de aquí no se pasa. `L`, el largo. */
  troncoDeMar: (L = 6.4) => pieza((m) => {
    tronco(m, [[-L / 2, 0.3, 0.12], [-L / 4, 0.36, -0.06], [L / 5, 0.33, 0.06], [L / 2, 0.42, -0.14]], 0.4, { n: 10, nudos: 3, sem: 5, c: ['#8f7a63', '#c2ab8c'] });
    tronco(m, [[L * 0.3, 0.42, 0], [L * 0.36, 0.95, 0.16], [L * 0.43, 1.2, 0.12]], 0.13, { n: 7, nudos: 0, sem: 8, c: ['#8f7a63', '#c2ab8c'] });
    for (const [x, c] of [[-1.9, MAR.coral], [0.35, MAR.cal]]) m.pon(...conchita(c), { x, y: 0.2, z: 0.46, rx: 0.5, s: 0.42 });
  }),
  /** La poza que deja la marea al bajar: arena mojada alrededor, el labio de piedra de coral, agua clara y lo que se quedó adentro. 8 × 5.4 m; el agua, 5.2 × 2.9. */
  pozaBaja: () => { const m = new Modelo(), v = new Modelo(), A = 2.62, B = 1.46, borde = (a, k = 1) => [sin(a) * A * k * (1 + 0.07 * sin(a * 3 + 1)), cos(a) * B * k * (1 + 0.06 * sin(a * 4))];
    m.pon(...manta(3, 40, (i, j) => { const a = (j / 40) * ARO, k = [0.9, 1.16, 1.34, 1.52][i], [x, z] = borde(a, k); return [x, [0.06, 0.06, 0.02, -0.6][i], z, ['#b58d60', '#c09868', '#cda677', '#e2c391'][i]]; }));
    m.pon(...manta(3, 40, (i, j) => { const a = (j / 40) * ARO, [x, z] = borde(a, [0.02, 0.45, 0.82, 1.02][i]); return [x, [0.075, 0.08, 0.09, 0.12][i], z, ['#1f9c98', '#2fb6ab', '#7fdccb', '#d8f4e6'][i]]; }));
    for (let i = 0; i < 26; i++) { const a = (i / 26) * ARO + 0.1 * sin(i * 5), [x, z] = borde(a, 1.1), r = 0.24 + 0.13 * abs(sin(i * 2.7)); m.pon(new T.IcosahedronGeometry(r, 1), ['#e2b9a0', '#cfa992', '#ecd6bc', '#c79a86'][i % 4], { x, y: r * 0.36, z, sy: 0.72, ry: i, sx: 1.2 }); }
    for (const [x, z, r, C] of [[-1.35, 0.35, 0.34, ['#ff9fb0', '#ffd9cc']], [-0.55, -0.35, 0.26, ['#a77be0', '#e3d0fb']], [1.5, -0.3, 0.32, ['#ffb84d', '#fff0c4']]]) m.en({ x, y: 0.08, z }, () => anemona(m, r, C));
    m.en({ x: 0.55, y: 0.1, z: -0.62, s: 0.5 }, () => cuernos(m, 1, [MAR.coral, MAR.rosa], 4, 1)); m.en({ x: 2.05, y: 0.06, z: 0.42, s: 0.42 }, () => tubos(m, 1, ['#e8b23a', '#ffe08a'], 4, 2)); m.en({ x: -2.1, y: 0.02, z: -0.35, s: 0.3 }, () => erizo(m, 1));
    // Tres pececitos que esperan a que suba.
    for (const [x, z, ry, c] of [[0.1, 0.45, 0.4, '#ffd23f'], [0.7, 0.2, 2.6, '#ff7a4d'], [-0.35, 0.82, -0.3, '#ffd23f']]) m.en({ x, y: 0.12, z, ry, s: 0.3 }, () => { m.esfera(1, c, { sx: 0.6, sy: 0.3, sz: 0.34, n: 10 }).pon(new T.ConeGeometry(0.3, 0.42, 4), '#ffffff', { x: -0.72, rz: -PI / 2, sz: 0.4 }).esfera(0.07, '#22333c', { x: 0.36, y: 0.16, z: 0.24, n: 6 }); });
    m.en({ x: 1.05, y: 0.42, z: 1.66, ry: 0.25, s: 0.5 }, () => cangrejo(m)); // en la piedra de adelante, haciéndoles pinza
    m.pon(new T.IcosahedronGeometry(0.5, 1), '#d9ae97', { x: 1.05, y: 0.12, z: 1.66, sy: 0.62, sx: 1.4 }); void v;
    return enCapa(arma(m)); },
  /** Una piedra plana para sentarse. */
  piedraPlana: (r = 0.9, h = 0.62) => pieza((m) => m.pon(new T.IcosahedronGeometry(1, 2), '#d6af99', { y: h * 0.42, sx: r, sy: h * 0.62, sz: r * 0.8 }).pon(new T.IcosahedronGeometry(0.4, 1), '#ecd6bc', { x: r * 0.95, y: 0.1, z: 0.2, sy: 0.6 })),
  /** El petate grande de la merienda, con los cocos y el plato de coco partido. `cocos`: [x, z]. */
  merienda: (w = 7, d = 3.2) => pieza((m) => {
    const N = 14; for (let i = 0; i < N; i++) m.bloque(w / N + 0.004, 0.06, d, [MAR.palma3, '#e9cf8f'][i % 2], { x: ((i + 0.5) / N - 0.5) * w, y: 0.03, r: 0.01 }); for (const s of [-1, 1]) m.bloque(w + 0.06, 0.07, 0.16, MAR.coral, { y: 0.033, z: s * (d / 2 - 0.2), r: 0.02 }).bloque(w + 0.06, 0.07, 0.1, MAR.poza, { y: 0.033, z: s * (d / 2 - 0.42), r: 0.02 });
    m.en({ x: -w / 2 + 0.95, y: 0.07, z: d / 2 - 0.62 }, () => { m.torno([[0, 0], [0.62, 0], [0.8, 0.12], [0.76, 0.14], [0.58, 0.05], [0, 0.05]], ['#7a4a2b', '#a2683d'], { n: 18 }); for (const [x, z, a] of [[-0.3, 0.06, 0.5], [0.3, -0.12, -0.4], [0.06, 0.3, 0.1]]) m.en({ x, y: 0.2, z, rx: 0.35, rz: -a }, () => m.esfera(0.27, ['#5f3b20', '#8a5a34'], { y: -0.02, sy: 0.72, n: 12 }).cil(0.255, 0.255, 0.05, '#fffaf0', { y: 0.05, n: 16 }).cil(0.19, 0.19, 0.05, '#e4eee6', { y: 0.056, n: 14 }).cil(0.27, 0.27, 0.03, '#7a4a2b', { y: 0.035, n: 16 })); });
  }),
  /** Medio coco vacío y su pajilla, tirado en el petate. */
  cocoVacio: () => pieza((m) => m.esfera(0.34, ['#4f8f3e', '#8fc452'], { y: 0.3, n: 12 }).cil(0.2, 0.22, 0.06, '#fff8ea', { y: 0.61, n: 12 }).tubo([[0.04, 0.6, 0], [0.12, 0.95, 0]], 0.035, MAR.coral, { n: 6, tramos: 1 })),
};
