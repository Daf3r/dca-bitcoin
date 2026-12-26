// (667) El alfiletero: una loma de terciopelo con alfileres altos como árboles. Las puntas van siempre hacia adentro; el que hace de banca tiene la suya clavada en un cojín. «Tú» se deja
// caer de espaldas, la loma se hunde con él y el sombrero se le resbala hacia atrás, así que se le ve toda la cara.
import * as T from 'three';
import { lamina } from '../enseres-ano.js';
import { TOMA } from '../gestos.js';
import { arranca, mezcla, paso, tope } from '../util.js';
import { botonGrande, carreteDeLuz, hebra, ORO } from './hilo-suelto.js';
import { ACERO, anda, gira } from './pasos.js';

const { abs, acos, cos, exp, max, min, PI, sin, sqrt } = Math, VINO = ['#8f1f3a', '#e2566a'];
const LOMA = { x: -0.7, z: -2.4, rx: 5.7, rz: 5.2, h: 2.9 }, ECHADO = [-0.7, 3.75], CAE = -0.9;
const M1 = new T.Matrix4(), M2 = new T.Matrix4(), ESCALA = new T.Vector3();
export const alfiletero = {
  traje: 'echado', va: [0.3, 2.0, ...ECHADO], dura: 12.1, vista: [0, 6.6], faroles: [[-7.6, 5.7], [7.7, 5.6]], arbol: [-7.6, 2.4], estorba: [[-0.7, -2.4, 6.6], [-0.7, 3.6, 2.2], [5.6, 3.9, 3.0], [-6.2, 3.2, 1.6]],
  /** Se da la vuelta, se deja caer de espaldas y la loma se hunde; patalea, y con el rebote se vuelve a parar. */
  gesto(w, _c, de = [0, 8.7]) {
    const a = anda(w, [[0.3, 2.0, de, ECHADO], [9.6, 11.2, ECHADO, de]]);
    const cae = paso(2.75, 3.3, w) ** 1.6, sale = paso(8.3, 9.1, w), k = cae * (1 - sale), reb = w > 3.3 && w < 8.3 ? exp(-(w - 3.3) * 2.1) * sin((w - 3.3) * 8.5) : 0;
    const ry = w < 2 ? gira(0.55, a.ry ?? 0.55, paso(0.3, 0.75, w)) : w < 9.6 ? gira(a.ry, 0, paso(2.0, 2.65, w)) : gira(gira(0, a.ry ?? 0, paso(9.6, 10.0, w)), 0.55, paso(11.1, 12, w));
    const pat = paso(3.6, 4.0, w) * (1 - paso(6.4, 7.0, w)), gozo = paso(3.0, 3.5, w) * (1 - paso(9.0, 9.6, w)); // las dos manos arriba: al pararse, son las que se acomodan el sombrero
    return { x: a.x, z: a.z, ry, rx: CAE * k + 0.11 * reb - 0.05 * paso(8.2, 8.5, w) * (1 - sale), hunde: k, atras: arranca(tope((w - 2.95) / 0.75), 0.15, 0.5) * (1 - paso(8.75, 9.35, w)) + 0.09 * reb, pose: { anda: max(a.anda, 0.9 * pat), zanco: a.anda ? a.zanco : (w - 3.6) * 1.25, saluda: gozo, agacha: max(gozo, k), brazo: 0, baja: 1.7 * k, mece: 0.3 * k * sin(w * 2) } };
  },
  haz(c) {
    const { m, v } = c, L = LOMA, y0 = c.y(L.x, L.z + 4.6) - 0.35, NU = 72, NV = 20, P0 = [], col = [], ix = [], K = new T.Color(), K2 = new T.Color();
    // La loma: ocho gajos, como los alfileteros de costurera. Es una malla aparte porque se hunde.
    const punto = (u, v_) => { const f = mezcla(-0.32, PI / 2, v_), a = u * 2 * PI, g = 1 - 0.075 * (1 - abs(sin(a * 4 + 0.35))) ** 2.2 * paso(1.02, 0.72, v_), hoyo = 0.3 * exp(-(((1 - v_) / 0.13) ** 2)); return [L.x + cos(a) * cos(f) * L.rx * g, y0 + 0.75 + sin(f) * L.h * g - hoyo, L.z + sin(a) * cos(f) * L.rz * g]; };
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const u = i / NU, q = j / NV, s = (1 - abs(sin(u * 8 * PI + 0.35))) ** 2.2; P0.push(...punto(u, q)); K.set(VINO[0]).lerp(K2.set(VINO[1]), tope(0.35 + 0.55 * q - 0.7 * s + 0.12 * sin(u * 97) * sin(q * 41))); col.push(K.r, K.g, K.b); if (i < NU && j < NV) { const k = j * (NU + 1) + i; ix.push(k, k + NU + 1, k + 1, k + 1, k + NU + 1, k + NU + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([...P0], 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals();
    const loma = c.extra(new T.Mesh(g, c.obra)); loma.castShadow = loma.receiveShadow = true;
    // Se hunde donde se acuesta: ningún punto queda más cerca de «Tú» que su propio lomo, y el terciopelo se levanta un poco alrededor.
    const S = new T.Vector3(), N = new T.Vector3(), Q = new T.Vector3(); let antes = -1;
    c.vive(() => {
      const q = c.tu.g, k = q.hunde; if (k < 0.002 && antes < 0.002) return; antes = k;
      const A = g.attributes.position, th = -q.rx, yf = c.y(q.x, q.z); S.set(0, cos(th), -sin(th)); N.set(0, -sin(th), -cos(th));
      for (let i = 0; i < A.count; i++) {
        Q.set(P0[i * 3], P0[i * 3 + 1], P0[i * 3 + 2]); const dx = Q.x - q.x, dy = Q.y - yf, dz = Q.z - q.z, s = dy * S.y + dz * S.z, l = dy * N.y + dz * N.z, ala = paso(2.0, 2.7, s), lado = exp(-((abs(dx) / mezcla(1.18, 1.62, ala)) ** (3 + ala))), alto = paso(-0.5, 0.5, s) * (1 - paso(4.2, 5.2, s)), hondo = (0.95 + 0.42 * paso(0.7, 1.3, s) * (1 - paso(1.9, 2.4, s))) * lado * alto, d = hondo - l;
        const e = lado * alto * (d > 0.35 ? d : d < -0.35 ? 0 : (d + 0.35) ** 2 / 1.4), b = 0.16 * k * alto * exp(-(((abs(dx) - 1.75) / 0.5) ** 2)) * paso(2.2, 0.2, abs(l - 0.3));
        A.setXYZ(i, Q.x, Q.y + N.y * e - N.y * b, Q.z + N.z * e - N.z * b);
      }
      A.needsUpdate = true; g.computeVertexNormals();
    });
    // El botón de arriba y sus hojas de fieltro.
    const yt = y0 + 0.75 + L.h - 0.32; botonGrande(m, L.x, yt + 0.16, L.z, 0.72, ['#c98f34', '#ffe09a'], {});
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI + 0.1; lamina(m, 8, 5, (u, q) => { const r = 0.45 + u * 2.1, w = 0.52 * sin(PI * min(1, 0.16 + u * 0.92)) * (q - 0.5) * 2, f = acos(min(1, r / 5.4)); return [L.x + cos(a) * r - sin(a) * w, y0 + 0.86 + sin(f) * L.h + 0.05 - (abs(q - 0.5) * 0.12) - 0.28 * exp(-((r / 0.8) ** 2)), L.z + sin(a) * r * 0.94 + cos(a) * w]; }, i % 2 ? '#2f9468' : '#1f7a54', 0.05); }
    // Los alfileres: [ángulo, altura en la loma, largo, cabeza, tono, cuánto se inclina]. La punta queda adentro.
    const J = ['#ffce5a', '#ff8a6a', '#4fd6c4', '#a99be0', '#fff4de', '#7ed08a', '#ff9ec4'];
    const alfiler = (p, d, l, r, tono, mete = 1.0) => { const n = sqrt(d[0] ** 2 + d[1] ** 2 + d[2] ** 2), e = d.map((q) => q / n), en = (s) => [p[0] + e[0] * s, p[1] + e[1] * s, p[2] + e[2] * s]; m.tubo([en(-mete), en(l)], (t) => 0.035 + 0.055 * t, ACERO, { n: 7, tramos: 2 }); m.esfera(r * 0.36, '#cfd8de', { x: en(l - r * 0.8)[0], y: en(l - r * 0.8)[1], z: en(l - r * 0.8)[2], n: 8 }); const [x, y, z] = en(l); m.esfera(r, tono, { x, y, z, n: 20, m: 14 }); v.esfera(r * 0.34, '#fffbe8', { x: x - r * 0.42, y: y + r * 0.46, z: z + r * 0.62, n: 8, m: 6 }); return [x, y, z]; };
    for (const [u, q, l, r, t, ab] of [[0.53, 0.34, 4.1, 0.5, 0, 0.5], [0.44, 0.62, 5.2, 0.42, 1, 0.3], [0.6, 0.72, 6.0, 0.46, 2, 0.12], [0.72, 0.6, 5.6, 0.4, 3, 0.1], [0.86, 0.66, 5.9, 0.5, 4, 0.18], [0.95, 0.46, 4.7, 0.44, 5, 0.42], [0.035, 0.3, 3.7, 0.52, 6, 0.55], [0.4, 0.3, 3.0, 0.36, 5, 0.6]]) { const p = punto(u, q), a = u * 2 * PI; const [x, y, z] = alfiler(p, [cos(a) * ab, 1, sin(a) * ab * 0.8 + 0.05], l, r, J[t]); if (t % 2 === 0) { c.hal(x, y, z + 0.4, r * 3.2); } }
    c.lamp(-3.4, y0 + 4.6, 1.6, 6.5); c.lamp(3.4, y0 + 4.4, 1.4, 6.5);
    // La aguja: el ojo arriba y el hilo de luz, que baja a su carrete.
    { const p = punto(0.115, 0.5), x = p[0] + 0.5, z = p[2] + 0.35, y = p[1]; m.tubo([[p[0] - 0.22, y - 1.0, p[2] - 0.16], [x + 0.28, y + 3.6, z + 0.2]], (t) => 0.03 + 0.08 * t, '#ffd97a', { n: 7, tramos: 2 }).pon(new T.TorusGeometry(0.2, 0.075, 6, 18), '#ffd97a', { x: x + 0.34, y: y + 4.05, z: z + 0.23, sy: 2.2, rz: -0.12 });
      const e = [x + 0.34, y + 4.1, z + 0.23], f = [6.9, c.y(6.9, 2.5), 2.5]; hebra(v, [[e[0] - 0.9, e[1] - 1.9, e[2] - 0.25], [e[0] - 0.35, e[1] - 0.35, e[2] - 0.1], e, [e[0] + 0.9, e[1] - 1.2, e[2] + 0.4], [f[0] - 0.2, f[1] + 1.8, f[2] - 0.15], [f[0] + 0.1, f[1] + 0.9, f[2] + 0.42]], 0.045, 50); carreteDeLuz(m, v, f[0], f[1], f[2], 1.0); c.hal(f[0], f[1] + 0.8, f[2] + 0.5, 1.5); }
    // La banca: un alfiler acostado. La cabeza, en la hierba; la punta, clavada en su cojín.
    { const x0 = 3.55, x1 = 7.1, z = 4.45, ya = c.y(x0, z), R = 0.66, yb = c.y(x1, z) + R - 0.06; m.tubo([[x0 - 0.55, ya + 0.55, z], [x1, yb, z]], (t) => 0.06 + 0.1 * min(1, t * 2.4), ACERO, { n: 10, tramos: 6 }); m.esfera(R, '#4fd6c4', { x: x1, y: yb, z, n: 24, m: 16 }).cil(0.24, 0.24, 0.2, '#cfd8de', { x: x1 - R - 0.02, y: yb - 0.01, z, rz: PI / 2, n: 12 }); v.esfera(0.17, '#fffbe8', { x: x1 - 0.2, y: yb + 0.36, z: z + 0.42, n: 9, m: 6 });
      m.torno([[0.86, 0], [1.0, 0.2], [0.98, 0.52], [0.72, 0.86], [0.3, 1.0], [0, 0.98]], VINO, { x: x0 - 0.1, y: ya - 0.08, z, n: 40 }).cil(0.18, 0.18, 0.07, ORO, { x: x0 - 0.1, y: ya + 0.93, z, n: 12 }); }
    c.oso('osezna', -5.6, 4.9, { alto: 1.95, ry: 0.75, guarda: true, t: 1.2, pose: { cielo: 0.5, manos: [null, TOMA.senala] } });
  },
  /** El sombrero va en su propio hueso: sigue a la cabeza y, al caer de espaldas, se resbala hacia atrás y queda contra el terciopelo, con la cara libre. */
  lleva(s, g) {
    const k = g?.atras ?? 0, cab = s.huesos[2]; cab.updateMatrix();
    M1.copy(cab.matrix).multiply(M2.makeTranslation(0, 78 - 49 - 9 * k, -20 - 3 * k)).multiply(M2.makeRotationX(-1.36 * k)).multiply(M2.makeTranslation(0, 12 - 78, 20)); M1.decompose(s.suelto.position, s.suelto.quaternion, ESCALA);
  },
};
