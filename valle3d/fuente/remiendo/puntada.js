// (667) La gran puntada, el otro hito: el hilo de luz sale de un ojal de oro en esta orilla, cruza el lago por el aire, se mete al agua y vuelve a salir más allá, por botones que flotan. «Tú» jala la
// punta dos veces y la luz corre hasta el otro lado. Las tres hebras son de tres tonos, para que se note la torsión.
import * as T from 'three';
import { lamina } from '../enseres-ano.js';
import { espuma, luces, ovalo } from '../obra-orilla.js';
import { P } from '../plantas.js';
import { mezcla, Modelo, paso, tope } from '../util.js';
import { botonGrande, carreteDeLuz, entera, ORO, VERDE } from './hilo-suelto.js';
import { anda, gira, HIERRO } from './pasos.js';

const { abs, atan2, cos, floor, hypot, max, min, PI, sin } = Math, CB = new T.Color();
const OJAL = { x: -6.4, z: -1.6 }, SALTOS = [[[-6.4, 0.9, -1.6], [-5.2, 9.6, -6], [2.2, 17.2, -17], [9.2, 11.4, -28.5], [11.0, -0.5, -33]], [[14.2, -0.5, -39.5], [15.6, 6.6, -44], [20.0, 10.4, -52], [24.4, 6.6, -60], [25.6, -0.5, -64]]];
export const puntada = {
  va: [0.2, 2.0, 0.35, 4.1], ramal: [-3.6, 2.6, 1.4], estorba: [[-6.4, -1.6, 6.0], [-2.6, 3.4, 3.4], [5.6, 1.4, 4.0], [0, -4, 4]], faroles: [[-15.6, 5.8], [15.6, 5.8]], arbol: [-14.4, 3.2], menos: { arbol: 0.8, pino: 0.7 },
  suelo: (x, z, y) => mezcla(y, 0.92, ovalo(x, z, -5.4, -1.2, 8.8, 6.6, 0.8, 1)),
  tinte: (c, x, z, _y, { g }) => { const d = hypot((x + 6.4) / 1.02, z + 1.6), a = atan2(z + 1.6, x + 6.4), k = (a * 12) / PI + 30; if (d < 5.8) c.lerp(CB.set(d > 5.2 ? '#e9b95a' : floor(k / 2) % 2 ? '#2f8a66' : '#2a7f5d'), 0.94 * paso(5.8, 5.7, d + (g - 0.5) * 0.06)); },
  /** Toma el cabo suelto, jala dos veces, y la puntada se tensa: la luz corre por el hilo hasta el otro lado. */
  gesto(w, _c, de = [0, 8.7]) {
    const a = anda(w, [[0.2, 2.0, de, [0.35, 4.1]]]), to = paso(2.5, 3.0, w), sol = paso(8.6, 9.2, w), j = (t0) => paso(t0, t0 + 0.5, w) * (1 - paso(t0 + 0.9, t0 + 1.5, w)), tira = j(3.3) * 0.8 + j(5.2), ry = -2.0, atras = 0.42 * tira;
    return { x: a.x - sin(ry) * atras, z: a.z - cos(ry) * atras, ry: w < 1.9 ? gira(0.55, a.ry ?? 0.55, paso(0.2, 0.65, w)) : gira(gira(a.ry, ry + 0.55, paso(1.9, 2.5, w)), 0.5, sol), rx: -0.2 * tira, tira, tensa: paso(3.3, 3.9, w) * 0.5 + paso(5.2, 5.9, w) * 0.5, luz: w - 5.6, coge: to * (1 - sol), pose: { anda: max(a.anda, 1.1 * tira * (1 - tira)), zanco: a.zanco + tira * 0.4, manos: to && sol < 1 ? [{ capas: [[JALA, to * (1 - sol)]] }, { capas: [[JALA_B, to * (1 - sol)]] }] : undefined, gira: -0.5 * paso(6.2, 6.8, w) * (1 - sol), cielo: 0.5 * paso(6.2, 6.8, w) * (1 - paso(8.4, 8.8, w)), saluda: paso(9.4, 9.8, w) * (1 - paso(12, 12.5, w)), brazo: 0 } };
  },
  haz(c) {
    const { m, v, h, az } = c, O = OJAL, y0 = c.y(O.x, O.z + 3), AGUA = -0.3;
    // El ojal: un anillo de oro con su reborde, en medio de una plaza redonda de tela verde. Adentro, lo hondo.
    m.torno([[1.32, 0.02], [1.5, 0.3], [1.85, 0.46], [2.5, 0.42], [2.95, 0.2], [3.05, -0.1]], ['#c98f34', '#ffe09a'], { x: O.x, y: y0, z: O.z, n: 52 }).cil(1.4, 1.4, 0.05, '#16302a', { x: O.x, y: y0 + 0.04, z: O.z, n: 40 }); for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI; m.en({ x: O.x + cos(a) * 3.55, y: y0 + 0.03, z: O.z + sin(a) * 3.5, ry: -a }, () => m.tubo([[-0.55, 0, 0], [0, 0.13, 0], [0.55, 0, 0]], 0.085, '#fbf1d8', { n: 6, tramos: 6 })); }
    // El hilo: tres hebras torcidas. Cada salto es una malla con su avance en `uv`, para que la luz le corra.
    const mat = c.brilla, tres = SALTOS.map((puntos, n) => { const cr = new T.CatmullRomCurve3(puntos.map((p) => new T.Vector3(...p)), false, 'centripetal'), NN = 260, fr = cr.computeFrenetFrames(NN, false), L = cr.getLength(), partes = []; for (let q = 0; q < 3; q++) { const pts = []; for (let i = 0; i <= NN; i++) { const t = i / NN, a = t * L * 1.15 + q * 2.094, p = cr.getPointAt(t), R = 0.3 * (n ? 0.92 : 1); pts.push(p.clone().addScaledVector(fr.normals[i], cos(a) * R).addScaledVector(fr.binormals[i], sin(a) * R)); } partes.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts), NN, 0.285, 8)); } return { cr, partes }; });
    // Cada hebra, de un tono: menta, esmeralda y oro. Lo que mira hacia el centro va más oscuro: así se ve la torsión, aunque el hilo tenga luz propia.
    const TONO3 = [[0.42, 0.98, 0.72], [0.03, 0.56, 0.36], [1.0, 0.78, 0.3]], QP = new T.Vector3(), QC = new T.Vector3();
    tres.forEach(({ cr, partes }) => partes.forEach((g, q) => { const P1 = g.attributes.position, N = P1.count, aro = 9, C3 = new Float32Array(N * 3); for (let i = 0; i < N; i++) { if (i % aro === 0) cr.getPointAt(min(1, floor(i / aro) / (N / aro - 1)), QC); const e = QP.fromBufferAttribute(P1, i).distanceTo(QC), k = mezcla(0.3, 1, paso(0.2, 0.52, e)); C3.set(TONO3[q].map((x) => 2 + x * k), i * 3); } v.pon(g, C3); }));
    // La luz que corre: una perla larga que va por el hilo cuando se jala, y chispas quietas.
    const per = new Modelo(); { const g = new T.SphereGeometry(1, 18, 12); per.pon(g, entera(g, [2.99, 3.0, 2.95]), { sx: 0.62, sy: 0.62, sz: 1.5 }); } const perla = c.extra(new T.Mesh(per.geometria(), mat)), QX = new T.Vector3(), QT = new T.Vector3(); perla.frustumCulled = false;
    c.vive(() => { const q = c.tu.k * c.tu.g.luz / 3.2; perla.visible = q > 0 && q < 1; if (!perla.visible) return; const n = q < 0.64 ? 0 : 1, k = n ? (q - 0.64) / 0.36 : q / 0.64, cr = tres[n].cr; cr.getPointAt(tope(k), QX); cr.getTangentAt(tope(k), QT); perla.position.copy(QX); perla.lookAt(QT.add(QX).applyMatrix4(c.G.matrixWorld)); });
    for (const { cr } of tres) for (let i = 1; i < 12; i++) { const p = cr.getPointAt(i / 12), a = i * 2.4; if (p.y > 1) v.esfera(0.09 + (i % 3) * 0.03, '#eafff4', { x: p.x + cos(a) * 0.95, y: p.y + sin(a) * 0.9, z: p.z + 0.3, n: 7, m: 5 }); if (p.y > 1 && i % 2) c.hal(p.x, p.y, p.z + 0.6, 3.2); }
    // Donde entra al agua y donde sale: botones que flotan, con espuma.
    for (const [[x, , z], t, r] of [[SALTOS[0][4], ['#54439c', '#a99be0'], 2.0], [SALTOS[1][0], ['#c98f34', '#ffe09a'], 1.9], [SALTOS[1][4], ['#1f6b4a', '#7cc98a'], 1.8]]) { m.torno([[0.75, 0.18], [r * 0.84, 0.24], [r, 0.12], [r, -0.12], [0.75, -0.1]], t, { x, y: AGUA + 0.12, z, n: 34 }); espuma(m, x, AGUA, z, r * 1.12, r * 1.1, 26); }
    // El cabo suelto: del ojal al suelo y a las manos de «Tú». Se rehace mientras jala.
    const cg = new T.BufferGeometry(), NC = 40, NR = 7, cp = new Float32Array((NC + 1) * NR * 3), cc = new Float32Array((NC + 1) * NR * 3), ci = []; for (let i = 0; i <= NC; i++) for (let j = 0; j < NR; j++) { cc.set(VERDE, (i * NR + j) * 3); if (i < NC) { const a = i * NR + j, b = i * NR + ((j + 1) % NR); ci.push(a, a + NR, b, b, a + NR, b + NR); } } cg.setAttribute('position', new T.BufferAttribute(cp, 3)); cg.setAttribute('color', new T.BufferAttribute(cc, 3)); cg.setIndex(ci); const cabo = c.extra(new T.Mesh(cg, mat)); cabo.frustumCulled = false;
    const HA = new T.Vector3(), HB = new T.Vector3(), F = new T.Vector3(), N1 = new T.Vector3(), N2 = new T.Vector3(), EY = new T.Vector3(0, 1, 0);
    let antes = 1; const MA = new T.Matrix4(), M0 = new T.Matrix4();
    c.vive(() => {
      const { g: q, oso: s } = c.tu, k = q.coge * c.tu.k; if (!k && !antes) return; antes = k;
      if (k) { s.obj.updateMatrix(); MA.copy(s.obj.matrix).premultiply(M0.makeTranslation(-c.tu.x0, 0, 0)); HA.set(...AGARRE).applyMatrix4(MA); HB.set(AGARRE[0] + 1.5, AGARRE[1] - 10, AGARRE[2] - 13).applyMatrix4(MA); }
      const gy = c.y(0.1, 3.0) + 0.1, X = (a, b) => mezcla(a, b, k), sal = [O.x + 1.35, y0 + 0.5, O.z + 0.75], tn = q.tensa;
      const pts = [[O.x + 0.3, y0 + 0.15, O.z + 0.15], sal, [O.x + 3.0, y0 + mezcla(0.12, 0.62, k * tn), O.z + 1.9], [X(-1.7, mezcla(sal[0], HA.x, 0.62)), X(gy, mezcla(gy + 0.15, mezcla(sal[1], HA.y, 0.62), tn * 0.85)), X(2.1, mezcla(sal[2], HA.z, 0.62))], [X(-0.6, HA.x), X(gy, HA.y), X(2.9, HA.z)], [X(-0.2, HB.x), X(gy, HB.y), X(3.2, HB.z)], [X(0.5, HB.x + 0.25), X(gy, gy + 0.55), X(3.1, HB.z + 0.1)], [1.3, gy - 0.02, 3.3]].map((p) => new T.Vector3(...p)), cr = new T.CatmullRomCurve3(pts, false, 'centripetal');
      for (let i = 0; i <= NC; i++) { cr.getPointAt(i / NC, F); cr.getTangentAt(i / NC, N1); N2.crossVectors(N1, EY).normalize(); N1.crossVectors(N2, N1).normalize(); for (let j = 0; j < NR; j++) { const a = (j / NR) * 2 * PI, r = 0.105; cg.attributes.position.setXYZ(i * NR + j, F.x + (N1.x * cos(a) + N2.x * sin(a)) * r, F.y + (N1.y * cos(a) + N2.y * sin(a)) * r, F.z + (N1.z * cos(a) + N2.z * sin(a)) * r); } } cg.attributes.position.needsUpdate = true; cg.computeVertexNormals();
    });
    c.hal(O.x, y0 + 0.9, O.z + 0.6, 3.4); c.lamp(O.x, y0 + 2.2, O.z + 2.6, 8.5); c.lamp(1.6, y0 + 2.6, 4.6, 6.5); c.lamp(7.2, 3.2, 3.6, 7);
    // Al otro lado: el carrete grande de donde salió el hilo, dos bancas de botón y el banderín.
    carreteDeLuz(m, v, 7.2, c.y(7.2, 1.0) - 0.05, 1.0, 2.5, 0.3); c.hal(7.2, c.y(7.2, 1) + 1.9, 2.4, 3.2); carreteDeLuz(m, v, 9.9, c.y(9.9, 2.6) - 0.05, 2.6, 1.3); for (const [x, z, r, t] of [[4.4, 4.7, 0.85, ['#54439c', '#a99be0']], [11.9, 4.4, 0.8, ['#c98f34', '#ffe09a']]]) { const y = c.y(x, z); m.cil(r * 0.42, r * 0.5, 0.52, HIERRO, { x, y: y + 0.24, z, n: 14 }); botonGrande(m, x, y + 0.6, z, r, t, { ry: x }); }
    { const x = -12.0, z = 0.4, y = c.y(x, z); m.cil(0.1, 0.075, 4.6, HIERRO[1], { x, y: y + 2.3, z, n: 9 }).esfera(0.16, ORO, { x, y: y + 4.7, z, n: 10 }); lamina(m, 12, 6, (u, w) => [x + 0.06 + u * 1.9 - 0.3 * (1 - abs(w - 0.5) * 2) * paso(0.6, 1, u), y + 4.5 - w * 1.1 - u * 0.1, z + sin(u * 6 + x) * 0.16 * u], '#ff8420', 0.03); }
    luces(c, [[-12.0, c.y(-12.0, 0.4) + 4.3, 0.5]], 0.5, 0.36);
    P.arbol(h, -14.6, c.y(-14.6, -3.6), -3.6, 1.6, az); P.arbol(h, 14.6, c.y(14.6, -2.6), -2.6, 1.4, az);
    c.oso('musico', -9.6, 3.6, { alto: 2.55, ry: 0.5, t: 1.7 }); c.oso('osezna', 4.4, 4.7, { y: c.y(4.4, 4.7) + 0.7, alto: 1.95, ry: -0.6, guarda: true, t: 1.1, pose: { saluda: 1, brazo: 0 } }); c.oso('abuela', 10.6, 5.2, { alto: 2.35, ry: -0.7, t: 1.6 });
  },
};
/** Las dos manos en la cuerda, una delante de la otra, a la altura del pecho; y por dónde pasa la cuerda, en las medidas del oso. */
const JALA = { en: [1.5, 45, 34], dedos: [-0.75, 0.15, 0.6], palma: [-0.55, 0.1, -0.8], polo: [38, 26, 6] }, JALA_B = { en: [7, 39, 25], dedos: [-0.8, 0.1, 0.55], palma: [-0.5, 0.1, -0.85], polo: [40, 22, 0] }, AGARRE = [-3.4, 46, 34];
