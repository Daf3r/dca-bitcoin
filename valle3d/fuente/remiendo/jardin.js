// (667) El jardín de dos estaciones: una costura parte el prado; de un lado nieva y del otro hay flores, y el árbol de la raya es mitad de cada uno. «Tú» se para en la costura y abre las dos manos: en
// una cae un copo, en la otra un pétalo.
import * as T from 'three';
import { animal } from '../animales.js';
import { P } from '../plantas.js';
import { follaje } from '../pueblo.js';
import { mezcla, Modelo, paso, tope } from '../util.js';
import { entera, hebra } from './hilo-suelto.js';
import { anda, gira, MADO } from './pasos.js';

const { abs, cos, exp, max, min, PI, sin, sqrt } = Math, CB = new T.Color();
const raya = (z) => 0.42 * sin(z * 0.42 + 0.4) * paso(1.0, 5.0, abs(z - 5.6));
/** Atrapa uno de cada uno cada trece segundos. */
const VUELTA = (w) => (w < 1.7 ? w : 1.7 + ((w - 1.7) % 13));
export const jardin = {
  va: [0.2, 1.7, 0.02, 5.5], vista: [0, 5.6], faroles: [[-7.7, 5.7], [7.7, 5.7]], arbol: [-7.4, 2.4], menos: { arbol: 0, pino: 0, junco: 0.5 },
  estorba: [[-5.2, -4, 4.8], [-5.0, 3.2, 4.6], [-5.0, 12, 4.7], [-5.0, 20, 5], [-5.0, 28, 5], [0, -1.6, 3.4], [0, 5.4, 1.5], [5.6, -1.4, 1.8], [5.0, 3.6, 1.2]],
  suelo: (x, z, y) => y + 0.12 * paso(0.1, 0.9, raya(z) - x) * paso(-5.6, -4.4, z) * paso(1.5, 2.6, abs(z - 8.7)),
  tinte: (c, x, z, y, { g, n }) => { const d = raya(z) - x; if (d > 0 && y > 0.02) c.lerp(CB.set(g > 0.52 ? '#ffffff' : n > 0.5 ? '#e4f0fa' : '#f1f8fe'), 0.97 * paso(0, 0.12, d) * paso(9.0, 6.6, -x + (n - 0.5) * 5 + (g - 0.5) * 1.4) * (abs(z - 8.7) < 1.5 ? 0.62 : 1)); else if (d <= 0 && y > 0.1 && abs(z - 8.7) > 1.3) c.lerp(CB.set(n > 0.5 ? '#8fce5f' : '#a7da70'), 0.6 * paso(0, 0.2, -d) * paso(8.9, 7.4, x)); },
  /** Un pie en cada lado: atrapa un copo con una mano y un pétalo con la otra. */
  gesto(w0, _c, de = [0, 8.7]) {
    const w = VUELTA(w0), a = anda(w0, [[0.2, 1.7, de, [0.02, 5.5]]]), ab = paso(1.9, 2.5, w0), co = paso(3.0, 3.4, w) * (1 - paso(4.4, 4.8, w)), pe = paso(4.5, 4.9, w) * (1 - paso(6.2, 6.7, w)), go = paso(6.6, 7.0, w) * (1 - paso(9.2, 9.6, w)), cae = (t0) => 0.09 * exp(-max(0, w - t0) * 3) * sin(max(0, w - t0) * 14);
    return { x: a.x, z: a.z, ry: w0 < 1.7 ? gira(0.55, a.ry ?? 0.55, paso(0.2, 0.6, w0)) : gira(a.ry, 0, paso(1.7, 2.35, w0)), pose: { anda: a.anda, zanco: a.zanco, manos: ab ? [{ capas: [[PALMA, ab * (1 + cae(3.9))]] }, { capas: [[PALMA, ab * (1 + cae(5.4))]] }] : undefined, gira: -0.62 * co + 0.62 * pe, baja: 0.3 * (co + pe), cielo: 0.35 * paso(2.3, 2.8, w) * (1 - paso(3.0, 3.4, w)), mece: 0.6 * go * sin(w * 5) } };
  },
  haz(c) {
    const { m, v, h, az } = c;
    // La costura: el hilo y sus puntadas, por el suelo, del agua hasta delante.
    { const p = Array.from({ length: 27 }, (_, i) => { const z = mezcla(-5.4, 15.5, i / 26); return [raya(z), c.y(raya(z) + 0.02, z) + 0.07 + (abs(z - 8.7) < 1.1 ? 0.16 * paso(1.2, 0.8, abs(z - 8.7)) : 0), z]; }), q = new T.CatmullRomCurve3(p.map((e) => new T.Vector3(...e))); hebra(v, p, 0.065, 110); for (let i = 0; i < 26; i++) { const e = q.getPointAt((i + 0.5) / 26); if (abs(e.z - 8.7) > 1.3) m.cil(0.05, 0.05, 0.62, '#fbf1d8', { x: e.x, y: e.y + 0.03, z: e.z, rz: PI / 2, ry: 0.4, n: 5 }); } }
    // El árbol de la raya: el tronco se parte por la costura; a la izquierda, ramas con nieve; a la derecha, en flor.
    const X = raya(-1.6), Z = -1.6, y0 = c.y(X, Z) - 0.1; m.tubo([[X, y0, Z], [X - 0.06, y0 + 1.4, Z], [X + 0.04, y0 + 2.9, Z]], (t) => 0.58 - 0.24 * t, ['#6a4a36', '#a5795a'], { n: 14, tramos: 12 }); for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.2; m.tubo([[X, y0 + 0.5, Z], [X + cos(a) * 0.6, y0 + 0.16, Z + sin(a) * 0.55], [X + cos(a) * 1.05, y0 - 0.12, Z + sin(a) * 0.95]], (t) => 0.22 - 0.13 * t, '#7a573f', { n: 7, tramos: 6 }); }
    const rama = (p, r) => m.tubo(p.map(([a, b, d]) => [X + a, y0 + b, Z + d]), (t) => r * (1 - 0.68 * t), ['#6a4a36', '#96705a'], { n: 8, tramos: 10 });
    const IZ = [[[0, 2.5, 0], [-0.9, 3.3, 0.2], [-1.9, 3.7, 0.4], [-2.9, 4.3, 0.5]], [[0, 2.8, 0], [-0.6, 3.9, 0], [-1.2, 4.9, 0.1], [-1.5, 6.0, 0]], [[-1.0, 3.35, 0.2], [-1.6, 3.2, 0.8], [-2.4, 3.3, 1.2]], [[-0.8, 4.3, 0], [-1.7, 4.9, -0.2], [-2.4, 5.4, -0.3]], [[0, 3.0, 0], [-0.15, 4.4, 0.1], [-0.3, 5.6, 0.1], [-0.4, 6.7, 0]], [[-1.9, 3.7, 0.4], [-2.3, 4.5, 0.6], [-2.5, 5.0, 0.8]], [[-0.3, 4.8, 0.1], [-0.8, 5.6, 0.5], [-1.0, 6.1, 0.7]]]; IZ.forEach((p, i) => rama(p, i < 2 || i === 4 ? 0.26 : 0.14));
    for (const [a, b, d, r, k] of [[-2.7, 4.3, 0.5, 0.86, 1], [-1.6, 3.9, 0.5, 0.74, 2], [-2.4, 3.5, 1.2, 0.6, 4], [-1.4, 5.1, 0.2, 0.98, 3], [-2.35, 5.4, -0.3, 0.78, 4], [-0.86, 6.1, 0, 0.88, 0], [-1.65, 6.15, -0.1, 0.74, 1], [-0.84, 4.7, 0.8, 0.8, 2], [-1.0, 6.75, 0, 0.6, 3]]) { follaje(m, X + min(a, -r * 0.98), y0 + b, Z + d, r, ['#a9c3dc', '#ffffff'], k); }
    for (let i = 0; i < 12; i++) { const [a, b, d] = [[-2.6, 4.0, 0.5], [-1.6, 3.5, 0.5], [-2.1, 3.2, 1.1], [-2.1, 5.0, -0.2], [-0.9, 4.6, 0.1], [-1.3, 5.2, 0.1]][i % 6]; m.cil(0.05, 0.004, 0.34 + (i % 3) * 0.13, '#eaf7ff', { x: X + a + (i > 5 ? 0.24 : 0), y: y0 + b - 0.16, z: Z + d + 0.05, n: 5 }); m.cil(0.004, 0.05, 0.001, '#eaf7ff', { x: X + a, y: y0 + b, z: Z + d, n: 5 }); }
    rama([[0, 2.6, 0], [0.9, 3.4, 0.2], [2.0, 4.0, 0.3]], 0.26); rama([[0, 2.9, 0], [0.7, 4.1, 0], [1.2, 5.2, 0]], 0.24); for (const [a, b, d, r, k] of [[2.3, 4.1, 0.4, 1.05, 1], [1.2, 4.0, 0.9, 0.95, 2], [1.2, 5.2, 0.1, 1.15, 3], [2.3, 5.0, -0.4, 0.95, 4], [0.86, 6.0, 0, 0.92, 0], [1.7, 6.0, -0.2, 0.8, 1], [0.9, 4.9, 0.9, 0.86, 2], [3.0, 4.6, 0, 0.7, 3]]) follaje(h, X + max(a, r * 0.98), y0 + b, Z + d, r, k % 2 ? ['#d85f94', '#ffd3e4'] : ['#e87fa8', '#fff0f6'], k); for (let i = 0; i < 26; i++) { const a = i * 2.4, b = (i / 26) * 2 - 1, r = sqrt(1 - b * b), q = [1.75 + cos(a) * r * 1.55, 5.0 + b * 1.6, sin(abs(a % PI)) * r * 1.35 + 0.35]; if (q[0] > 0.25) m.esfera(0.12, i % 3 ? '#fff6fa' : '#ffd05e', { x: X + q[0], y: y0 + q[1], z: Z + q[2], n: 7 }); }
    // La costura sube por el tronco y divide la copa.
    { const p = [[0, 0.2, 0.62], [0.02, 1.2, 0.56], [0, 2.4, 0.5], [0.06, 3.4, 0.62], [0.0, 4.5, 0.9], [0.02, 5.6, 0.86], [0.0, 6.6, 0.55], [0, 7.1, 0.1]].map(([a, b, d]) => [X + a, y0 + b, Z + d]); hebra(v, p, 0.06, 50); const q = new T.CatmullRomCurve3(p.map((e) => new T.Vector3(...e))); for (let i = 0; i < 11; i++) { const e = q.getPointAt((i + 0.4) / 11); m.cil(0.045, 0.045, 0.56, '#fbf1d8', { x: e.x, y: e.y, z: e.z + 0.05, rz: PI / 2 - 0.3, n: 5 }); } }
    c.hal(X, y0 + 4.6, Z + 1.2, 2.6); c.lamp(X - 1.7, y0 + 3.6, Z + 3.4, 6.5); c.lamp(X + 1.9, y0 + 3.8, Z + 3.4, 6.5);
    // De un lado: pinos nevados y un oso de nieve. Del otro: flores altas, un manzano chico y mariposas.
    for (const [x, z, s] of [[-6.4, -2.6, 1.25], [-7.9, 0.2, 0.95], [-4.6, -4.2, 0.85]]) { const y = c.y(x, z); P.pino(h, x, y, z, s, () => 0.5, ['#2f6f6a', '#8fc3c0']); for (const [b, r] of [[1.1, 0.98], [1.95, 0.76], [2.8, 0.52], [3.6, 0.3]]) m.cil(r * s, r * 0.24 * s, 0.34 * s, ['#dcebf7', '#ffffff'], { x, y: y + b * s, z, n: 12 }); }
    { const x = -4.7, z = 2.5, y = c.y(x, z) - 0.06, N = ['#cfe0f0', '#ffffff']; m.pon(new T.SphereGeometry(1, 24, 16), N, { x, y: y + 0.78, z, sx: 0.98, sy: 0.88, sz: 0.9 }).pon(new T.SphereGeometry(1, 24, 16), N, { x, y: y + 2.02, z: z + 0.05, sx: 0.7, sy: 0.62, sz: 0.62 }); for (const l of [-1, 1]) m.pon(new T.SphereGeometry(1, 14, 10), N, { x: x + l * 0.48, y: y + 2.55, z, sx: 0.23, sy: 0.23, sz: 0.14 }).esfera(0.06, '#2a2433', { x: x + l * 0.24, y: y + 2.12, z: z + 0.63, n: 8 }).tubo([[x + l * 0.8, y + 1.25, z + 0.15], [x + l * 1.35, y + 1.6, z + 0.25], [x + l * 1.6, y + 1.55, z + 0.3]], 0.05, MADO, { n: 5, tramos: 6 }); m.pon(new T.SphereGeometry(1, 12, 8), '#ffffff', { x, y: y + 1.92, z: z + 0.6, sx: 0.22, sy: 0.16, sz: 0.16 }).esfera(0.07, '#2a2433', { x, y: y + 1.98, z: z + 0.77, n: 8 }).pon(new T.TorusGeometry(0.55, 0.14, 8, 26), '#2a8a60', { x, y: y + 1.5, z: z + 0.02, rx: PI / 2 }).bloque(0.26, 0.72, 0.1, '#2a8a60', { x: x + 0.3, y: y + 1.12, z: z + 0.84, rz: 0.12, r: 0.04 }); for (const k of [0, 1]) m.esfera(0.07, '#e9b95a', { x, y: y + 1.0 - k * 0.34, z: z + 0.89, n: 8 }); }
    for (let i = 0; i < 26; i++) { const x = 2.2 + az() * 6.2, z = mezcla(-3.6, 6.6, az()); if (abs(x - 5.0) < 1.1 && abs(z - 3.6) < 1.1) continue; const y = c.y(x, z), a = 0.62 + az() * 0.5, t = ['#ff7f6a', '#ffd05e', '#c79bea', '#ff9ec4', '#fff4de'][i % 5]; h.tubo([[x, y, z], [x + 0.04, y + a * 0.6, z], [x, y + a, z + 0.05]], 0.03, '#4f9a4a', { n: 4, tramos: 3 }); for (let k = 0; k < 6; k++) { const b = (k / 6) * 2 * PI; m.pon(new T.SphereGeometry(1, 6, 5), t, { x: x + cos(b) * 0.14, y: y + a + 0.03, z: z + 0.05 + sin(b) * 0.12, sx: 0.1, sy: 0.05, sz: 0.1 }); } m.esfera(0.075, t === '#ffd05e' ? '#b9622f' : '#ffce5a', { x, y: y + a + 0.06, z: z + 0.05, n: 7 }); }
    P.arbol(h, 6.9, c.y(6.9, -2.4), -2.4, 1.15, az); P.arbol(h, 8.0, c.y(8.0, 0.4), 0.4, 0.8, az); { const q = animal('conejo', { alto: 1.35, fase: 2 }); q.obj.position.set(5.0, c.y(5.0, 3.6), 3.6); q.obj.rotation.y = -0.5; q.obj.traverse((o) => { o.castShadow = false; }); c.G.add(q.obj); c.vive((t) => q.anima(t)); }
    // Lo que cae: pocos copos y pocos pétalos, cada uno en su lado. Los dos que atrapa «Tú» bajan derecho a sus patitas.
    const cop = new Modelo(), pet = new Modelo(); for (let k = 0; k < 3; k++) { const g = new T.BoxGeometry(0.34, 0.045, 0.045); cop.pon(g, entera(g, [2.95, 2.99, 3.0]), { rz: (k / 3) * PI }); } { const f = new T.Shape(); f.moveTo(0, -0.17).bezierCurveTo(0.16, -0.06, 0.13, 0.12, 0.05, 0.16).quadraticCurveTo(0, 0.11, -0.05, 0.16).bezierCurveTo(-0.13, 0.12, -0.16, -0.06, 0, -0.17); pet.placa(f, 0.02, '#ff9cc4', { bisel: 0.01 }); }
    const NN = 9, copos = new T.InstancedMesh(cop.geometria(), c.brilla, NN), pets = new T.InstancedMesh(pet.geometria(), c.obra, NN), M4 = new T.Matrix4(), E4 = new T.Matrix4(), EU = new T.Euler(), HM = new T.Vector3(), HP = new T.Vector3(); for (const o of [copos, pets]) { o.frustumCulled = false; c.extra(o); }
    c.vive((t) => {
      // El primero de cada lado es el que cae en su palma: existe solo mientras él las tiene abiertas. Los demás bajan siempre.
      const { oso: s, k: aqui } = c.tu, w = VUELTA(c.tu.w), abre = c.tu.w > 1.7 ? aqui : 0;
      if (abre) { s.obj.updateMatrixWorld(true); for (const [i, a] of [[11, HM], [12, HP]]) c.G.worldToLocal(s.huesos[i].getWorldPosition(a)); }
      const uno = (o, i, lado, t0, mano) => {
        let x, y, z, e;
        if (i) {
          const p = 6.5 + (i % 3), k = ((t + i * 2.37) % p) / p;
          x = lado * (1.1 + ((i * 1.7) % 5.2)) + 0.4 * sin(t * 0.9 + i * 2); z = -2.2 + ((i * 2.9) % 7.4); y = mezcla(6.6, c.y(x, z) + 0.06, k); e = paso(0, 0.08, k) * (1 - paso(0.94, 1, k)); if (abs(x) < 1.5 && z > 3.6) x += lado * 1.4;
        } else {
          const k = tope((w - t0 + 2.2) / 2.2);
          x = mezcla(lado * 1.75, mano.x + lado * 0.14, k) + 0.3 * sin(w * 2.2) * (1 - k); y = mezcla(5.4, mano.y + 0.24, k); z = mezcla(5.0, mano.z + 0.16, k); e = abre * paso(0, 0.1, k) * (1 - paso(t0 + 3.9, t0 + 4.2, w)) * (lado < 0 ? 1.9 : 1.35);
        }
        EU.set(lado > 0 ? t * 1.4 + i : 0.2, t * 0.7 + i, lado > 0 ? t + i * 2 : t * 0.6 + i); o.setMatrixAt(i, M4.makeTranslation(x, y, z).multiply(E4.makeRotationFromEuler(EU)).multiply(E4.makeScale(e, e, e)));
      };
      for (let i = 0; i < NN; i++) { uno(copos, i, -1, 3.9, HM); uno(pets, i, 1, 5.4, HP); } copos.instanceMatrix.needsUpdate = pets.instanceMatrix.needsUpdate = true;
    });
  },
};
/** Las dos palmas abiertas a los lados, a la altura del pecho. */
const PALMA = { en: [43, 46, 20], dedos: [0.7, 0.12, 0.7], palma: [0, 1, 0.12], polo: [40, 24, -2] };
