// (666) La parada de los dos relojes: el de aquí y el del mundo que viene, y un bastidor de bordar del tamaño de una puerta por donde se ve la nieve. «Tú» mete la mano y la saca con un puñado.
import * as T from 'three';
import { TOMA } from '../gestos.js';
import { P } from '../plantas.js';
import { mezcla, Modelo, paso, semilla, tope } from '../util.js';
import { deLuz, entera, ORO, VERDE } from './hilo-suelto.js';
import { anda, FIERRO, gira, HIERRO, MADC, MADO } from './pasos.js';

const { abs, cos, max, min, PI, sin, sqrt } = Math;
const BASTIDOR = { x: 3.0, z: 0.9, ry: -0.62, R: 1.95 };
export const relojes = {
  va: [0.2, 2.2, 1.84, 1.02], vista: [0, 6.2], faroles: [[-7.7, 5.7], [7.7, 5.7]], arbol: [7.4, 2.6], ramal: [0.9, 3.4, -0.4], estorba: [[-3.2, 1.2, 3.0], [3.0, 0.9, 3.0], [0.9, 3, 1.8]],
  /** Mete la mano por el aro y la saca con nieve. */
  gesto(w, _c, de = [0, 8.7]) {
    const a = anda(w, [[0.2, 2.2, de, [1.84, 1.02]]]), mete = paso(2.7, 3.5, w) * (1 - paso(4.7, 5.5, w)), mira = paso(5.3, 6.1, w), da = sin(PI * mira), r = paso(2.2, 2.7, w);
    return { x: a.x - 0.42 * mira, z: a.z + 0.46 * mira, ry: w < 2.1 ? gira(0.55, a.ry ?? 0.55, paso(0.2, 0.65, w)) : gira(a.ry, mezcla(1.96, 0.62, mira), paso(2.1, 2.7, w)), mano: paso(4.4, 4.5, w), pose: { anda: max(a.anda, 0.55 * da), zanco: a.zanco + 0.35 * mira, manos: r ? [{ capas: [[METE, mete], [TOMA.bandeja, mira]] }, null] : undefined, gira: -0.95 * mete * r + 0.2 * mira, baja: 0.75 * mira } };
  },
  haz(c) {
    const { m, v, h, az } = c, B = BASTIDOR, yb = c.y(B.x, B.z), cy = yb + 0.42 + B.R;
    // El poste, con su techito y los dos relojes.
    c.en({ x: -3.0, y: c.y(-3.0, 1.0) - 0.1, z: 1.0, ry: 0.12 }, () => {
      m.torno([[0, 0], [0.62, 0], [0.62, 0.2], [0.3, 0.36], [0.22, 0.6], [0.15, 0.9], [0.13, 5.4], [0, 5.4]], HIERRO, { n: 14 }).cil(0.22, 0.22, 0.12, ORO, { y: 2.3, n: 14 }).bloque(3.5, 0.2, 0.22, HIERRO[0], { y: 5.0, r: 0.05 }).esfera(0.17, ORO, { y: 6.32, n: 12 });
      for (const s of [-1, 1]) { m.bloque(2.35, 0.13, 1.1, s > 0 ? '#5b4aa8' : '#2f9468', { x: s * 1.02, y: 5.72, rz: -s * 0.42, r: 0.04 }).bloque(2.4, 0.09, 1.16, ORO, { x: s * 1.04, y: 5.63, rz: -s * 0.42, r: 0.03 }).tubo([[s * 0.15, 3.0, 0], [s * 0.75, 3.15, 0], [s * 1.0, 3.5, 0]], 0.06, HIERRO[0], { n: 6, tramos: 8 }); }
      for (const s of [-1, 1]) m.en({ x: s * 1.06, y: 4.05, z: 0.06 }, () => {
        const alla = s > 0; m.cil(0.94, 0.94, 0.36, HIERRO, { rx: PI / 2, n: 34 }).pon(new T.TorusGeometry(0.9, 0.11, 8, 36), alla ? '#8f7be0' : ORO, { z: 0.18 });
        v.en({ x: s * 1.06, y: 4.05, z: 0.06 }, () => { const g = new T.CircleGeometry(0.82, 36), n = g.attributes.position.count, q = new Float32Array(n * 3), K = new T.Color(); for (let i = 0; i < n; i++) { K.set(alla ? (i ? '#22306e' : '#3f5fb0') : i ? '#f3e2b4' : '#fff8e4'); q.set(deLuz(K), i * 3); } v.pon(g, q, { z: 0.2 }); });
        for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; m.bloque(i % 3 ? 0.04 : 0.07, i % 3 ? 0.1 : 0.17, 0.03, alla ? '#dff2ff' : '#33463f', { x: sin(a) * 0.68, y: cos(a) * 0.68, z: 0.22, rz: -a, r: 0.01 }); }
        m.esfera(0.07, alla ? '#cfe6ff' : ORO, { z: 0.26, n: 9 });
        // Arriba, un sol de botón y una estrella de nieve.
        if (alla) for (let k = 0; k < 3; k++) m.bloque(0.5, 0.08, 0.06, '#e8f6ff', { y: 1.16, z: 0.1, rz: (k / 3) * PI, r: 0.02 }); else m.cil(0.2, 0.2, 0.08, '#ffce5a', { y: 1.16, z: 0.1, rx: PI / 2, n: 16 });
      });
      c.hal(-1.06, 4.05, 0.6, 1.9); c.hal(1.06, 4.05, 0.6, 1.9); c.lamp(0, 4.0, 2.0, 7);
    });
    // Las agujas siguen al reloj de verdad: aquí, la hora de aquí; allá, otra.
    { const ag = c.extra(new T.InstancedMesh(new Modelo().bloque(1, 1, 0.03, '#ffffff', { y: 0.42, r: 0.015 }).geometria(), c.obra, 4)), M0 = new T.Matrix4().makeRotationY(0.12).setPosition(-3.0, c.y(-3.0, 1.0) - 0.1, 1.0), M = new T.Matrix4(), M2 = new T.Matrix4(); let era = -1;
      for (let i = 0; i < 4; i++) ag.setColorAt(i, new T.Color(i < 2 ? '#1f2f2a' : '#ffffff'));
      c.vive(() => { const h = Math.floor(c.hora() * 60) / 60; if (h === era) return; era = h; for (let i = 0; i < 4; i++) { const q = h + (i > 1 ? 6.23 : 0), a = -2 * PI * (i % 2 ? q % 1 : (q / 12) % 1); ag.setMatrixAt(i, M.copy(M0).multiply(M2.makeTranslation(i > 1 ? 1.06 : -1.06, 4.05, 0.31)).multiply(M2.makeRotationZ(a)).multiply(M2.makeScale(i % 2 ? 0.055 : 0.085, i % 2 ? 0.6 : 0.4, 1))); } ag.instanceMatrix.needsUpdate = true; }); }
    // La banca y las maletas de quien espera.
    c.en({ x: -4.9, y: c.y(-4.9, 2.6), z: 2.7, ry: 0.35 }, () => { for (let i = 0; i < 3; i++) m.bloque(2.3, 0.1, 0.24, MADC, { y: 0.72, z: -0.28 + i * 0.28, r: 0.03 }); for (let i = 0; i < 2; i++) m.bloque(2.3, 0.22, 0.09, MADC, { y: 1.15 + i * 0.32, z: -0.5, rx: -0.12, r: 0.03 }); for (const x of [-0.95, 0.95]) m.bloque(0.12, 0.72, 0.7, FIERRO, { x, y: 0.36, r: 0.03 }).bloque(0.1, 0.9, 0.1, FIERRO, { x, y: 1.1, z: -0.44, rx: -0.12, r: 0.02 }); });
    const maleta = (x, z, w, a, f, tono, ry) => m.en({ x, y: c.y(x, z), z, ry }, () => { m.bloque(w, a, f, tono, { y: a / 2 + 0.03, r: 0.1 }).tubo([[-0.16, a, 0], [-0.13, a + 0.16, 0], [0.13, a + 0.16, 0], [0.16, a, 0]], 0.035, MADO, { n: 6, tramos: 8 }); for (const s of [-1, 1]) m.bloque(0.1, a + 0.02, f + 0.03, MADO, { x: s * w * 0.28, y: a / 2 + 0.03, r: 0.02 }); });
    maleta(-6.7, 3.4, 1.0, 0.76, 0.42, '#c9743f', 0.25); maleta(-6.35, 4.2, 0.74, 0.56, 0.36, '#2f9468', -0.3);
    // El bastidor: dos aros de madera, su tornillo de latón y, por dentro, un aro de luz. La tela es otro mundo.
    m.bloque(2.7, 0.5, 1.3, ['#5b6f82', '#93a3b2'], { x: B.x, y: yb + 0.12, z: B.z, ry: B.ry, r: 0.12 });
    c.en({ x: B.x, y: cy, z: B.z, ry: B.ry }, () => {
      const R = B.R; m.pon(new T.TorusGeometry(R + 0.12, 0.17, 10, 52), ['#a9683a', '#dba468'], { sz: 1.7 }).pon(new T.TorusGeometry(R - 0.1, 0.09, 8, 50), '#e8c08a', { sz: 2.2 }); m.bloque(0.24, 0.42, 0.5, ORO, { x: -0.16, y: R + 0.38, r: 0.05 }).bloque(0.24, 0.42, 0.5, ORO, { x: 0.16, y: R + 0.38, r: 0.05 }).cil(0.07, 0.07, 1.1, '#c98f34', { x: 0.1, y: R + 0.42, rz: PI / 2, n: 10 }).cil(0.2, 0.2, 0.12, ORO, { x: 0.68, y: R + 0.42, rz: PI / 2, n: 12 });
      { const g = new T.TorusGeometry(R - 0.24, 0.06, 6, 60); v.pon(g, entera(g, VERDE), { z: 0.12 }); }
      nieve(v, R - 0.2);
    });
    { const n = [sin(B.ry), cos(B.ry)]; c.hal(B.x + n[0] * 0.5, cy, B.z + n[1] * 0.5, 2.6); c.lamp(B.x + n[0] * 1.6, cy - 0.2, B.z + n[1] * 1.6, 5.5); }
    // La nieve que se escapa: un poco al pie del aro.
    for (const [a, b, r] of [[-0.6, 1.0, 0.62], [0.25, 1.15, 0.7], [0.95, 0.95, 0.5], [-0.05, 1.6, 0.4]]) { const x = B.x + cos(B.ry) * a + sin(B.ry) * b, z = B.z - sin(B.ry) * a + cos(B.ry) * b; m.pon(new T.SphereGeometry(1, 16, 8), ['#cfe3f2', '#ffffff'], { x, y: c.y(x, z) - 0.02, z, sx: r, sy: 0.16, sz: r * 0.7, ry: a }); }
    c.oso('cartero', -4.75, 4.9, { alto: 2.6, ry: 0.35, t: 1.5 });
    // El puñado de nieve: está en su palma desde que la mano cruza el aro.
    const bola = new T.Group(), bm = new Modelo(); bm.esfera(7.2, '#ffffff', { y: 6.0, n: 18, m: 12 }).esfera(4.2, '#e6f2fb', { x: 6.0, y: 3.0, z: 1.8, n: 10 }).esfera(3.8, '#f6fbff', { x: -5.6, y: 2.8, z: 2.8, n: 10 }); const bo = new T.Mesh(bm.geometria(), c.obra); bo.castShadow = true; bola.add(bo); c.leDa(0, bola, TOMA.bandeja);
    c.vive(() => { bola.visible = c.tu.g.mano * c.tu.k > 0.5; });
    P.junco(h, 6.6, -0.4, -6.4, 1.0, az); P.junco(h, -6.4, -0.4, -6.3, 1.1, az);
  },
};
/** El brazo que cruza el aro: estirado, a la altura del pecho. */
const METE = { en: [10, 45, 46], dedos: [-0.05, 0.05, 1], palma: [-0.3, -0.95, 0], polo: [36, 30, 14] };
/** El mundo de la nieve, bordado en un círculo de radio `R`: cielo, dos montes, tres pinos y el suelo. */
function nieve(v, R) {
  const claro = (g, f, o) => { const p = g.attributes.position, n = p.count, q = new Float32Array(n * 3), K = new T.Color(); for (let i = 0; i < n; i++) { f(K, p.getX(i), p.getY(i)); q.set(deLuz(K), i * 3); } v.pon(g, q, o); }, K2 = new T.Color();
  { const N = 48, F = 10, pos = [], P_ = (i, j) => { const a = (i / N) * 2 * PI; pos.push(cos(a) * R * (j / F), sin(a) * R * (j / F), 0); }; for (let i = 0; i < N; i++) for (let j = 0; j < F; j++) { P_(i, j); P_(i, j + 1); P_(i + 1, j + 1); if (j) { P_(i, j); P_(i + 1, j + 1); P_(i + 1, j); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); claro(g, (K, _x, y) => K.set('#cfeaf7').lerp(K2.set('#4f8fc8'), tope(y / R * 0.75 + 0.3))); }
  // Lo de adelante, cortado por el mismo círculo.
  const corta = (alto, x0, x1) => { const f = new T.Shape(), n = 40, X = (t) => mezcla(x0, x1, t); let i0 = true; for (let i = 0; i <= n; i++) { const x = X(i / n), lim = sqrt(max(0, R * R * 0.998 - x * x)), y = max(-lim, min(lim, alto(x))); f[i0 ? 'moveTo' : 'lineTo'](x, y); i0 = false; } for (let i = n; i >= 0; i--) { const x = X(i / n); f.lineTo(x, -sqrt(max(0, R * R * 0.998 - x * x)) - 0.001); } return new T.ShapeGeometry(f); };
  const pico = (cx, h, a) => (x) => h - abs(x - cx) * a + 0.05 * sin(x * 13), q = R * 0.97;
  claro(corta((x) => max(pico(-0.55, 0.95, 1.15)(x), pico(0.75, 0.62, 1.05)(x), -0.3), -q, q), (K, x, y) => K.set('#6f9fc8').lerp(K2.set('#ffffff'), paso(-0.1, 0.55, y + 0.12 * sin(x * 9))), { z: 0.02 });
  claro(corta((x) => -0.42 + 0.14 * sin(x * 2.1 + 0.6), -q, q), (K, _x, y) => K.set('#ffffff').lerp(K2.set('#b9d9ee'), tope(-(y + 0.3) / 1.3)), { z: 0.05 });
  for (const [x, y, s] of [[-1.05, -0.62, 0.62], [-0.55, -0.72, 0.8], [1.05, -0.6, 0.72]]) for (let k = 0; k < 3; k++) { const f = new T.Shape([[-0.34 + k * 0.08, 0], [0.34 - k * 0.08, 0], [0, 0.5]].map(([a, b]) => new T.Vector2(a * s, b * s))); claro(new T.ShapeGeometry(f), (K, _x, yy) => K.set(yy > 0.2 * s ? '#ffffff' : '#2f6f6a'), { x, y: y + k * 0.3 * s, z: 0.07 + k * 0.012 }); }
  const a = semilla(12); for (let i = 0; i < 30; i++) { const t = a() * 2 * PI, k = sqrt(a()) * 0.9 * R; v.esfera(0.022 + a() * 0.03, '#ffffff', { x: cos(t) * k, y: sin(t) * k, z: 0.12, n: 5, m: 4 }); }
}
