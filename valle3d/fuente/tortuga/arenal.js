// (834) El arenal de en medio, entre el sendero y la escuela: tres rincones con su porqué y arena limpia alrededor. En la loma, dos matas de avena de mar que peina el viento; al pie de la escuela,
// el nido que alguien encontró y señaló; detrás de la cerca, el tronco que dejó la última marea alta. Todo donde no pasa nadie (flora-suya.js: `estorba`).
import * as T from 'three';
import { conchaTirada, piedraDeCoral } from './costa.js';
import { flotador, MAR, manta, soga, tronco } from './piezas-mar.js';
import { tortuguita } from './tortuguita.js';
import { altura } from './terreno.js';
import { hecho, semilla } from './util.js';

const { sin, cos, abs, PI, max } = Math, ARO = PI * 2;
/** Una pieza suelta (piedra, concha) con sus colores, teñidos de `c`. */
const pinta = (m, g, c, donde) => { const k = new T.Color(c), v = g.attributes.color, a = new Float32Array(v.count * 3); for (let i = 0; i < v.count; i++) { a[i * 3] = v.getX(i) * k.r; a[i * 3 + 1] = v.getY(i) * k.g; a[i * 3 + 2] = v.getZ(i) * k.b; } m.pon(g, a, donde); };
// La espiga son cientos de escamitas de cinco centímetros: con ocho caras cada una se ven igual.
const ESCAMA = new T.OctahedronGeometry(1.12);
/** Avena de mar: tallos altos que se doblan todos para el mismo lado, con su espiga colgando, y hojas de cinta al pie. `n` tallos en un ruedo de `r`. */
export const avenaDeMar = hecho('hoja', function avenaDeMar(m, X, Z, { n = 11, r = 1.5, alto = 2.1, sem = 1, viento = 0.6 } = {}) {
  const az = semilla(834 + sem);
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, q = r * ((i + 0.5) / n) ** 0.6, x = X + cos(a) * q * 1.25, z = Z + sin(a) * q * 0.7, y = altura(x, z), h = alto * (0.72 + az() * 0.4), g = viento + (az() - 0.5) * 0.5, c = cos(g), s = sin(g), d = h * (0.34 + az() * 0.16);
    const P = [[0, -0.05, 0], [0.12 * d, h * 0.45, 0], [0.45 * d, h * 0.84, 0], [d, h * 0.98, 0], [d * 1.32, h * 0.86, 0]].map(([u, v]) => [x + u * c, y + v, z - u * s]);
    m.tubo(P, (t) => 0.034 - 0.018 * t, (_x, t) => (t > 0.5 ? '#d9c078' : '#a9b36a'), { n: 4, tramos: 7, tapas: false, de: 'algodon' });
    // La espiga: escamitas planas, de dos en dos, más grandes en medio.
    const k = new T.CatmullRomCurve3(P.map((p) => new T.Vector3(...p)));
    for (let j = 0; j < 14; j++) { const u = j / 13, t = 0.5 + u * 0.5, p = k.getPoint(t), w = 0.052 + 0.07 * sin(PI * (0.1 + 0.8 * u)), l = j % 2 ? 1 : -1; m.pon(ESCAMA, ['#efd696', '#e2bf78', '#d2ab63'][j % 3], { x: p.x + c * w * 0.5 - s * w * 0.75 * l, y: p.y - w * 0.95, z: p.z - s * w * 0.5 - c * w * 0.75 * l, sx: w * 0.5, sy: w * 1.5, sz: w * 0.34, ry: g, rz: 0.45 }); }
    for (let j = 0; j < 3; j++) { const b = g + (az() - 0.5) * 2.2, L = 0.7 + az() * 0.55, cb = cos(b), sb = sin(b), w = 0.05; const f = (lado) => manta(5, 1, (u, v) => { const t = u / 5, an = w * (1 - t ** 2.2) * (v - 0.5) * 2, D = L * (0.2 * t + 0.72 * t * t), H = L * (1.25 * t - 0.72 * t * t); return [x + D * cb + an * sb, y + H - 0.03, z - D * sb + an * cb, t > 0.6 ? '#d3c882' : j % 2 ? '#8fa65c' : '#a9b86a']; }, lado); m.pon(...f(true)).pon(...f(false)); }
  }
});
/** El nido señalado: la cama de arena, seis estacas con soga y banderitas, su sombra de palma y una tabla con una tortuga, para que nadie pise. */
function nidoSenalado(m, X, Z) {
  const s = 1.25;
  m.es('seca', () => m.pon(...manta(5, 24, (i, j) => { const a = (j / 24) * ARO, r = [0.01, 0.32, 0.64, 0.98, 1.24, 1.5][i], x = X + sin(a) * r, z = Z + cos(a) * r; return [x, altura(x, z) + [0.42, 0.38, 0.24, 0.1, 0.03, -0.06][i], z, i < 2 ? '#fbe9bf' : i < 4 ? '#e6c891' : '#ecd29a']; })));
  const P = Array.from({ length: 6 }, (_, i) => { const a = i * 1.0472 + 0.3, x = X + cos(a) * 1.75, z = Z + sin(a) * 1.45; return [x, altura(x, z), z]; });
  P.forEach(([x, h, z], i) => {
    m.es('palo', () => m.cil(0.05, 0.065, s + 0.3, i % 2 ? MAR.tronco3 : MAR.tronco2, { x, y: h + s / 2 - 0.12, z, rz: 0.05 * sin(i * 3), n: 7 })); m.esfera(0.085, MAR.coral, { x, y: h + s + 0.05, z, n: 8 });
    const [a, b, c] = P[(i + 1) % 6], en = [x, h + s * 0.78, z], al = [a, b + s * 0.78, c];
    for (const [k, F] of soga(m, en, al, 0.12, 2, 0.026, MAR.soga).entries()) m.es('tela', () => { for (const l of [1, -1]) m.pon(...manta(1, 1, (u, v) => [F[0] + (u ? 0 : (v - 0.5) * 0.24) * ((a - x) / 1.75), F[1] - 0.02 - u * 0.3, F[2] + (u ? 0 : (v - 0.5) * 0.24) * ((c - z) / 1.75), [MAR.coral, '#fff6e2', MAR.poza][(i + k) % 3]], l > 0)); });
  });
  // La tabla, de cara a quien sube: una tortuga en relieve y nada escrito.
  m.en({ x: X - 1.55, y: altura(X - 1.55, Z + 1.75), z: Z + 1.75, ry: -0.22 }, () => {
    m.es('palo', () => { for (const x of [-0.42, 0.42]) m.cil(0.055, 0.07, 1.7, MAR.tronco2, { x, y: 0.72, n: 7 }); });
    m.es('salitre', () => m.bloque(1.32, 0.86, 0.09, MAR.poza, { y: 1.3, z: 0.07, r: 0.05 }).bloque(1.46, 1.0, 0.06, MAR.cal, { y: 1.3, z: 0.045, r: 0.05 }));
    m.en({ y: 1.27, z: 0.12, rz: PI }, () => m.en({ rx: PI / 2, s: 0.52, sy: 0.28 }, () => tortuguita(m, { fina: false })));
  });
}
/** El tronco que dejó la marea: con sus raíces al aire, descortezado, medio hundido, y lo que trajo enredado. */
function troncoDeMar(m, X, Z, gira) {
  const c = cos(gira), s = sin(gira), en = (u, h, w = 0) => { const x = X + u * c + w * s, z = Z - u * s + w * c; return [x, altura(x, z) + h, z]; }, T1 = [MAR.tronco2, MAR.tronco3], az = semilla(35);
  m.es('palo', () => {
    tronco(m, [en(-3.3, 0.62), en(-1.6, 0.42), en(0.4, 0.34, 0.12), en(2.4, 0.3), en(4.2, 0.02, -0.2)], 0.56, { sem: 5, c: T1, n: 12, nudos: 3 });
    tronco(m, [en(0.6, 0.55), en(1.3, 1.15, 0.35), en(2.2, 1.55, 0.7), en(2.7, 1.5, 1.05)], 0.2, { sem: 6, c: T1, n: 8, nudos: 1 });
    // La raíz, abierta como una mano.
    for (let i = 0; i < 8; i++) { const a = (i / 8) * ARO + 0.2, k = 0.8 + az() * 0.6, up = sin(a), w = cos(a); tronco(m, [en(-3.1, 0.62 + up * 0.2, w * 0.2), en(-3.6, max(0.05, 0.66 + up * 0.62 * k), w * 0.6 * k), en(-3.95 - 0.3 * az(), max(-0.02, 0.6 + up * 1.15 * k), w * 1.1 * k)], 0.19, { sem: 20 + i, c: T1, n: 6, nudos: 0 }); }
  });
  const [fx, fy, fz] = en(-1.1, 0.3, 1.15); flotador(m, m, fx, fy, fz, 0.36, '#7fded2'); const [gx, gy, gz] = en(-0.3, 0.2, 1.4); flotador(m, m, gx, gy, gz, 0.26, MAR.miel ?? '#ffc27a');
  soga(m, [fx, fy + 0.35, fz], en(0.35, 0.86, 0.3), 0.18, 0, 0.032, MAR.soga);
  for (const [u, w, k] of [[1.5, 1.2, 0.34], [2.3, -1, 0.44], [-2.3, 1.3, 0.24]]) { const [x, y, z] = en(u, 0, w); pinta(m, piedraDeCoral(3 + u), '#fff', { x, y: y + k * 0.24, z, s: k }); }
}
/** @param {any} m */
export function arenal(m) {
  avenaDeMar(m, -2.4, 62.6, { n: 13, r: 1.9, alto: 2.3, sem: 1 }); avenaDeMar(m, 1.3, 64.6, { n: 8, r: 1.3, alto: 1.8, sem: 2 }); avenaDeMar(m, 5.2, 83.2, { n: 9, r: 1.5, alto: 1.9, sem: 3 }); avenaDeMar(m, 11.2, 86.8, { n: 6, r: 1.1, alto: 1.6, sem: 4 });
  nidoSenalado(m, 8, 69.5); troncoDeMar(m, 7.4, 85.2, 0.14);
  for (const [x, z, k, g] of [[-0.6, 66.2, 1.5, 0.4], [3.4, 86.6, 1.6, 2], [9.6, 72.4, 1.3, 1.1], [-4.6, 65, 1.2, 3]]) pinta(m, conchaTirada(), abs(k - 1.5) < 0.15 ? '#ffd9c2' : '#fff3e0', { x, y: altura(x, z) + 0.03, z, s: k, ry: g });
}
