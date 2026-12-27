// El halcón de las torres: una sola malla con sus huesos. En las medidas de un oso: posado levanta 36, un tercio de lo que mide un adulto.
import * as T from 'three';
import { armado, sabana } from './criatura.js';
import { CREMA, ORO, OROO } from './costura.js';
import { mezcla, paso, tabla, tope } from './util.js';

const { PI, sin, cos, abs, max, floor } = Math, serie = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n, i));
const PLUMA = '#5a709c', PLUMAO = '#3d4f78', PLUMAC = '#7f94bd', PECHO = '#fbf1da', PINTA = '#b98a5c';
/** El ala plegada va del hombro a la cola; `w`, lo que mide de ancho en cada punto. */
const HOMBRO = [7.4, 20, 1.6], PUNTA = [5.6, 1.4, -13.6];
const halcon = (m) => {
  // El cuerpo, recostado hacia delante; el pecho claro, con sus pintas.
  m.hueso = 1;
  m.pon(new T.SphereGeometry(1, 24, 18), (x, y, z) => (z > 0.12 + 0.25 * abs(x) ? PECHO : PLUMA), { y: 14, z: 0, sx: 8.6, sy: 11.6, sz: 8.8, rx: 0.2 });
  m.sin(() => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4 - (j % 2); i++) { const a = (i - (3 - (j % 2)) / 2) * 0.36, y = 8.4 + j * 3.5, r = Math.sqrt(max(0, 1 - ((y - 14) / 11.6) ** 2)); m.esfera(1, PINTA, { x: sin(a) * 8.7 * r, y, z: cos(a) * 8.9 * r + (y - 14) * 0.2, sx: 1.05, sy: 0.7, sz: 0.4, ry: a, n: 6 }); } });
  // Los calzones y las garras, que abrazan el puño.
  for (const l of [-1, 1]) { m.esfera(1, PECHO, { x: 3.7 * l, y: 5.4, z: 1.4, sx: 3.6, sy: 4.4, sz: 3.8, n: 12 }); m.cil(1.15, 1.15, 3.4, ORO, { x: 3.7 * l, y: 1.4, z: 2, n: 7 }); for (const d of [-0.55, 0, 0.55]) m.tubo([[3.7 * l, 0.5, 2], [3.7 * l + sin(d) * 3, 0.5, 2 + cos(d) * 3.2], [3.7 * l + sin(d) * 3.9, -1.2, 2 + cos(d) * 4.4]], (t) => 1.05 - 0.45 * t, ORO, { n: 6, tramos: 5 }); m.tubo([[3.7 * l, 0.5, 2], [3.7 * l, 0.2, -0.6], [3.7 * l, -1.4, -1.6]], (t) => 1 - 0.4 * t, ORO, { n: 6, tramos: 4 }); }
  // La cola: cinco plumas en abanico, con su banda clara.
  m.hueso = 5;
  for (let i = -2; i <= 2; i++) m.en({ x: i * 1.3, y: 7, z: -6.6, rz: i * 0.13, rx: 0.66 - abs(i) * 0.03 }, () => { m.pon(new T.SphereGeometry(1, 10, 12), (x, y) => (y < -0.72 ? CREMA : y < -0.5 ? PLUMAO : PLUMA), { y: -9.4, z: abs(i) * -0.25, sx: 2.1, sy: 10.4, sz: 0.7 }); });
  // La cabeza: el capuchón oscuro, la mejilla clara, su bigotera y el pico.
  m.hueso = 2;
  m.pon(new T.SphereGeometry(1, 26, 20), (x, y, z) => (z > 0.2 && y < 0.06 && !(abs(x) > 0.42 && abs(x) < 0.66 && y > -0.62) ? PECHO : PLUMAO), { y: 28, z: 2.6, sx: 8.9, sy: 8.4, sz: 8.7 });
  const cara = (x, y) => 2.6 + 8.7 * Math.sqrt(max(0, 1 - (x / 8.9) ** 2 - ((y - 28) / 8.4) ** 2));
  m.tubo([[0, 27.4, 10.2], [0, 27.2, 13.4], [0, 25.4, 15.2], [0, 23.4, 14.7]], tabla([[0, 2.7], [0.4, 2.2], [0.75, 1.3], [1, 0.4]]), ORO, { n: 9, tramos: 10 });
  m.sin(() => {
    for (const l of [-1, 1]) {
      const x = 4.5 * l, y = 29.8, z = cara(x, y);
      m.en({ x, y, z: z - 0.2, ry: 0.5 * l }, () => m.pon(new T.SphereGeometry(1, 14, 10), ORO, { sx: 2.5, sy: 2.7, sz: 0.8 }).pon(new T.SphereGeometry(1, 14, 10), '#24110f', { z: 0.35, sx: 2, sy: 2.3, sz: 0.9 }).esfera(0.7, '#ffffff', { x: -0.6, y: 0.9, z: 1.15, n: 7 }).esfera(0.35, '#ffe9dd', { x: 0.7, y: -0.9, z: 1.1, n: 5 }));
      m.tubo([[1.6 * l, 32.2, cara(1.6, 32.2) + 0.1], [4.6 * l, 33, cara(4.6, 33) + 0.2], [7 * l, 31.6, cara(7, 31.6) + 0.1]], (t) => 0.5 + 0.5 * sin(PI * t), PLUMAC, { n: 5, tramos: 6 });
      m.esfera(0.45, OROO, { x: 0.9 * l, y: 28.6, z: 12.4, n: 5 });
    }
  });
  // El copete: tres plumitas hacia atrás.
  for (const [x, a, L] of [[-1.6, 0.25, 5.4], [0, 0, 7], [1.6, -0.25, 5.4]]) m.torno([[0, -1], [1.5, 0.6], [1.1, L * 0.6], [0, L]], PLUMAO, { x, y: 35, z: -0.4, rx: -0.95, rz: a, n: 8 });
  // Las alas, plegadas: una gota larga con sus plumas marcadas.
  for (const l of [-1, 1]) {
    m.hueso = l < 0 ? 3 : 4;
    const ancho = tabla([[0, 3.2], [0.2, 5.9], [0.5, 5.4], [0.8, 3.2], [1, 0.5]]), en = (u, v, k) => { const c = [0, 1, 2].map((i) => mezcla(HOMBRO[i], PUNTA[i], u)), w = (v - 0.5) * 2 * ancho(u), comba = 1.5 * (1 - (2 * v - 1) ** 2) * sin(PI * tope(u * 0.9 + 0.08)); return [(c[0] + 0.5 + k * (0.5 + comba)) * l, c[1] - 0.6 * w * 0.75, c[2] + 0.8 * w * 0.9]; };
    const color = (x, y) => (y < 6.5 ? PLUMAO : y < 13 ? PLUMA : PLUMAC);
    m.pon(sabana(14, 6, (u, v) => en(u, l > 0 ? 1 - v : v, 1)), color).pon(sabana(14, 6, (u, v) => en(u, l > 0 ? v : 1 - v, -0.7)), PLUMA);
    m.sin(() => { for (const v of [0.26, 0.5, 0.74]) m.tubo(serie(6, (t) => en(0.3 + 0.62 * t, v, 1.05)), 0.32, PLUMAO, { n: 4, tramos: 8, tapas: false }); });
  }
};
const HUESOS = [[-1, 0, 0, 0], [0, 0, 6, 0], [1, 0, 22, 1.6], [1, -HOMBRO[0], HOMBRO[1], HOMBRO[2]], [1, HOMBRO[0], HOMBRO[1], HOMBRO[2]], [1, 0, 8, -6]];
/** El ala, de plegada a abierta: hacia dónde va su largo y hacia dónde mira su cara de fuera. */
const ABIERTA = [-1, 1].map((l) => {
  const base = (d, n) => { const Y = new T.Vector3(...d).normalize(), Z = new T.Vector3(...n); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(Y, Z), Y, Z)); };
  return base([l, 0.06, -0.22], [0, 1, 0.12]).multiply(base([0, PUNTA[1] - HOMBRO[1], PUNTA[2] - HOMBRO[2]], [l, 0, 0]).invert());
});
const UNO = new T.Quaternion(), Q = new T.Quaternion(), EJE = new T.Vector3(0, 0, 1);
/** `posado`, en el puño; `vuela`, aleteando; `abre`, de 0 a 1, las alas abiertas y quietas (planea); `mira`, hacia dónde; `come`, agacha la cabeza. */
export function hazHalcon({ alto = 3.4, fase = 0 } = {}) {
  const { obj, b, base } = armado('halcon', halcon, HUESOS, alto);
  const anima = (t, { vuela = 0, abre = 0, mira = null, come = 0, anda = 0, zanco = 0 } = {}) => {
    const f = t + fase * 5, v = f * 9.4, aleteo = vuela * sin(v), k = max(vuela, abre), res = sin(f * 1.7);
    // Mira a un lado, se queda y vuelve de un giro corto, como los pájaros.
    const n = floor(f / 1.9), r = (i) => sin(i * 12.99 + 4.1) * 0.75, w = paso(0, 0.16, f / 1.9 - n), gira = mira ?? mezcla(r(n - 1), r(n), w) * (1 - k);
    b[1].position.set(0, base[1].y - aleteo * 1.6 + 0.5 * anda * abs(sin(zanco * 2 * PI)), 0);
    b[1].rotation.set(0.95 * k + 0.03 * res * (1 - k), 0, 0.03 * sin(f * 0.8));
    b[1].scale.set(1 + 0.01 * res, 1 + 0.014 * res, 1);
    b[2].rotation.set(-0.8 * k + 0.75 * come + 0.05 * sin(f * 0.9), gira, 0.12 * sin(f * 0.61) * (1 - k));
    for (const [i, l] of [[3, -1], [4, 1]]) { b[i].quaternion.copy(UNO).slerp(ABIERTA[l < 0 ? 0 : 1], k); if (k) b[i].quaternion.premultiply(Q.setFromAxisAngle(EJE, l * (0.12 * abre + 0.72 * aleteo) * k)); const s = 1 + 0.42 * k; b[i].scale.set(1, s, s); }
    b[5].rotation.set(0.3 * k - 0.16 * aleteo + 0.05 * sin(f * 1.3), 0, 0.05 * sin(f * 0.7));
    b[5].scale.x = 1 + 0.5 * k;
  };
  anima(0);
  return { obj, anima, huesos: b, quien: 'halcon' };
}
