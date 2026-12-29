// La maqueta: el mundo de la tortuga como pieza de mesa. El corte enseña capas de playa; el marco es de madera lavada con una soga alrededor y conchas en las esquinas.
import * as T from 'three';
import { caracol, erizo, MAR, valva } from './mar.js';
import { mate } from './materiales.js';
import { cocotero } from './sitios-playa.js';
import { Modelo, semilla } from './util.js';

const { hypot, atan2, PI } = Math;
/** El cocotero que se siembra donde el corte llevaba pinos. Mide unos 5 m a escala 1. */
export function cocoteroDeMesa() { const m = new Modelo(); m.detalle = 0.7; cocotero(m, 0, 0.1, 0, 5, 0.9, 0.6, semilla(12)); return m.geometria(); }
/** La soga y las conchas del marco. `contorno(mas, n, B)` da la orilla; `y`, lo alto del marco. */
export function marcoDeMar(contorno, piezas, y) {
  const m = new Modelo(), az = semilla(5); m.detalle = 1;
  for (const [B, k] of piezas) {
    const l = contorno(1.6 * k, 7, B), n = l.length, L = l.reduce((s, p, i) => s + hypot(p[0] - l[(i + 1) % n][0], p[1] - l[(i + 1) % n][1]), 0), N = Math.round(L / (1.15 * k)); let i = 0, de = 0, d = hypot(l[1][0] - l[0][0], l[1][1] - l[0][1]);
    // La soga: cabos cortos, uno tras otro, un poco ladeados: así se ve torcida sin pagar una hélice.
    for (let j = 0; j < N; j++) { const s = (j / N) * L; while (s > de + d && i < n - 1) { de += d; i++; const q = l[(i + 1) % n]; d = hypot(q[0] - l[i][0], q[1] - l[i][1]); } const a = l[i], b = l[(i + 1) % n], u = d ? (s - de) / d : 0; m.esfera(0.62 * k, j % 2 ? MAR.soga : MAR.soga2, { x: a[0] + (b[0] - a[0]) * u, y: y + 0.42 * k, z: a[1] + (b[1] - a[1]) * u, ry: -atan2(b[1] - a[1], b[0] - a[0]) + 0.5, sx: 1.5, sy: 0.8, sz: 0.8, n: 7, m: 5 }); }
    if (k < 1) continue;
    // En las esquinas de enfrente, conchas grandes; en las de atrás, un caracol y un erizo.
    const X = [B.x0 + 1.2, B.x1 - 1.2], Z = [B.z0 + 1.2, B.z1 - 1.2];
    for (const [x, z, ry, c] of [[X[0], Z[1], -PI / 4, [MAR.coral, MAR.cal, MAR.cal, MAR.rosa]], [X[1], Z[1], PI / 4, [MAR.poza, MAR.cal, MAR.cal, '#bfe6dc']]]) m.en({ x, y: y + 0.6, z, ry, rx: -0.95 }, () => valva(m, { alto: 9, rayos: 11, C: c }));
    m.en({ x: X[1], y, z: Z[0], ry: 2.2, rz: 0.2 }, () => caracol(m, { R: 3, H: 6, C: [MAR.cal, MAR.rosa2, MAR.coral] })); m.en({ x: X[0], y, z: Z[0] }, () => erizo(m, 3.4));
  }
  void az; const o = new T.Mesh(m.geometria(), mate({}, { seco: true })); o.castShadow = o.receiveShadow = true; o.userData.mesa = true; return o;
}
