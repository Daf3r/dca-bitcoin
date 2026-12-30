// (834) La maqueta de la tortuga como pieza de mesa: el corte enseña capas de playa (arena clara, arena húmeda, conchuela y roca de coral) y el marco es de
// madera lavada, con una soga alrededor y conchas en las esquinas. Toma el lugar de ../maqueta-suya.js.
import * as T from 'three';
import { contorno } from './maqueta-corte.js';
import { mate } from './materiales.js';
import { caracol, erizo, MAR, valva } from './piezas-mar.js';
import { Modelo, paso, ruido } from './util.js';

const { hypot, atan2, PI } = Math;
/** La loma del túnel: arena arriba y piedra de coral donde cae a plomo. */
const ARENA = new T.Color('#f0dcae'), PIEDRA = ['#cfa48c', '#e6c4a6'].map((c) => new T.Color(c));
/** La soga y las conchas del marco. */
function adorno(piezas, y) {
  const m = new Modelo();
  for (const [B, k] of piezas) {
    const l = contorno(1.6 * k, 7, B), n = l.length, L = l.reduce((s, p, i) => s + hypot(p[0] - l[(i + 1) % n][0], p[1] - l[(i + 1) % n][1]), 0), N = Math.round(L / (1.15 * k));
    let i = 0, de = 0, d = hypot(l[1][0] - l[0][0], l[1][1] - l[0][1]);
    // Cabos cortos, uno tras otro y un poco ladeados: así se ve torcida sin pagar una hélice.
    for (let j = 0; j < N; j++) {
      const s = (j / N) * L;
      while (s > de + d && i < n - 1) { de += d; i++; const q = l[(i + 1) % n]; d = hypot(q[0] - l[i][0], q[1] - l[i][1]); }
      const a = l[i], b = l[(i + 1) % n], u = d ? (s - de) / d : 0;
      m.esfera(0.62 * k, j % 2 ? MAR.soga : MAR.soga2, { x: a[0] + (b[0] - a[0]) * u, y: y + 0.42 * k, z: a[1] + (b[1] - a[1]) * u, ry: -atan2(b[1] - a[1], b[0] - a[0]) + 0.5, sx: 1.5, sy: 0.8, sz: 0.8, n: 6, m: 4, sinSombra: true });
    }
    if (k < 1) continue;
    // En las esquinas de enfrente, dos conchas grandes; en las de atrás, un caracol y un erizo.
    const X = [B.x0 + 1.2, B.x1 - 1.2], Z = [B.z0 + 1.2, B.z1 - 1.2];
    for (const [x, z, ry, c] of [[X[0], Z[1], -PI / 4, [MAR.coral, MAR.cal, MAR.cal, MAR.rosa]], [X[1], Z[1], PI / 4, [MAR.poza, MAR.cal, MAR.cal, '#bfe6dc']]]) m.en({ x, y: y + 0.6, z, ry, rx: -0.95 }, () => valva(m, { alto: 9, rayos: 11, C: c }));
    m.en({ x: X[1], y, z: Z[0], ry: 2.2, rz: 0.2 }, () => caracol(m, { R: 3, H: 6, C: [MAR.cal, MAR.rosa2, MAR.coral] }));
    m.en({ x: X[0], y, z: Z[0] }, () => erizo(m, 3.4));
  }
  const o = new T.Mesh(m.geometria(), mate({}, { seco: true }));
  o.castShadow = o.receiveShadow = true;
  o.userData.mesa = true;
  return [o];
}
export const SUYA = {
  marco: ['#8a7359', '#c3a988', '#cdb79a'],
  capas: { negra: '.80, .62, .38', barro: '.70, .36, .26', clara: '.86, .68, .47', roca: '.135, .29, .36', piedra: '.98, .92, .80', guijarro: '.95, .62, .52', peña: '.60, .42, .34', filo: '.93, .80, .56', seco: '.93, .80, .56', fondo: '.74, .60, .38' },
  adorno,
  loma(g) {
    const p = g.attributes.position, nor = g.attributes.normal, c = new Float32Array(p.count * 3), C = new T.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), cae = paso(0.86, 0.5, nor.getY(i) + (ruido(x * 0.5, z * 0.5) - 0.5) * 0.2), capa = ruido(y * 0.9 + ruido(x * 0.2, z * 0.2) * 2, 4);
      C.copy(ARENA).lerp(PIEDRA[0], cae).lerp(PIEDRA[1], cae * paso(0.42, 0.66, capa)).multiplyScalar(0.94 + 0.12 * ruido(x * 0.4 + 7, z * 0.4)).toArray(c, i * 3);
    }
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    return mate();
  },
};
