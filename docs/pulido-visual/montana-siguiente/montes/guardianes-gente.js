// ── Los tres guardianes del mundo remendado. Este texto entra en osos.js detrás de la gente del pueblo (remendado-gente.js) y usa sus mismas ayudas: osos
// blancos, traje propio y un oficio. Se les nombra por lo que hacen: el de los aros, el del metal y el del sol. Sin emblemas de nadie. ──
/** Una luz que se ve encendida a toda hora y no hace sombra: los aros prendidos (su rojo va corrido treinta: lo entiende el material de los osos). */
class LuzF extends Luz { constructor(c, k = 1) { super(c, k); this.c.r -= 30; } }
const PIEZA = 60;
/** Una pieza suelta de su traje o de su oficio: lleva su propio hueso y su propio sitio (`m.piezas`), y va en la misma malla: no cuesta un dibujo más. */
const sueltaG = (m, f, donde = new T.Matrix4()) => { const n = (m.piezas ??= []).length, h = m.hueso, a = m.m; m.piezas.push(donde.clone()); m.hueso = PIEZA + n; m.m = donde.clone(); f(m); m.hueso = h; m.m = a; return n; };
/** Escamas: hojitas que se montan unas en otras. `en(a, y, mas)` da el punto; caen hacia y menor. `queda(a, y)`, dónde hay. Una sola malla para todas. */
function escamasG(m, en, { y0, y1, filas, n, a0 = 0, a1 = 6.2832, tonos, queda = () => true, alza = 0.9 }) {
  const P = [], C = [], N = [], ix = [], alto = (y1 - y0) / filas, w = (a1 - a0) / n / 2, T3 = tonos.map((c) => new T.Color(c)), q = new T.Vector3(), r = new T.Vector3(), s = new T.Vector3();
  for (let f = 0; f < filas; f++) for (let i = 0; i < n; i++) {
    const a = a0 + (i * 2 + 1 + (f % 2)) * w, y = y1 - f * alto;
    if (!queda(a, y - alto * 0.6)) continue;
    const b = P.length / 3, pts = [[a - w * 0.96, y, 0.15, 0], [a + w * 0.96, y, 0.15, 0], [a - w * 0.94, y - alto * 0.72, alza * 0.66, 1], [a + w * 0.94, y - alto * 0.72, alza * 0.66, 1], [a, y - alto * 1.34, alza, 2]];
    const p = pts.map(([u, v, k]) => en(u, v, k));
    q.fromArray(p[1]).sub(r.fromArray(p[0])); s.fromArray(p[4]).sub(r); q.cross(s).normalize();
    r.fromArray(en(a, y, 1)).sub(s.fromArray(en(a, y, 0)));
    const g = q.dot(r) < 0 ? -1 : 1; q.multiplyScalar(g);
    p.forEach((v, k) => { P.push(...v); N.push(q.x, q.y, q.z); T3[pts[k][3]].toArray(C, C.length); });
    for (const t of [[0, 2, 1], [1, 2, 3], [2, 4, 3]]) ix.push(...(g > 0 ? t : [t[0], t[2], t[1]]).map((k) => b + k));
  }
  // El sentido de cada triángulo, por fuera.
  const A = new T.Vector3(), B = new T.Vector3(), D = new T.Vector3();
  for (let i = 0; i < ix.length; i += 3) { A.fromArray(P, ix[i] * 3); B.fromArray(P, ix[i + 1] * 3).sub(A); D.fromArray(P, ix[i + 2] * 3).sub(A); if (B.cross(D).dot(A.fromArray(N, ix[i] * 3)) < 0) [ix[i + 1], ix[i + 2]] = [ix[i + 2], ix[i + 1]]; }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(ix);
  m.sin(() => m.pon(g, new Float32Array(C)));
}
/** Un mechón sobre la frente: baja pegado a la cabeza de (x0, y0) a (x1, y1). */
const mechonG = (m, K, x0, y0, x1, y1, g, c, alto = 1.4, panza = 0) => m.tubo(Array.from({ length: 7 }, (_, i) => { const t = i / 6; return K.sobre(mezcla(x0, x1, t) + panza * Math.sin(Math.PI * t), mezcla(y0, y1, t), alto * Math.sin(Math.PI * (0.2 + 0.72 * t)) - 0.7); }), tabla([[0, g * 0.55], [0.4, g], [0.78, g * 0.66], [1, 0.2]]), c, { n: 7, tramos: 9 });
/** Cejas de quien hace fuerza: bajas junto a la nariz y altas afuera. */
const cejasG = (m, color, k = 1, y = 0, frunce = 1) => m.sin(() => { for (const l of [-1, 1]) trazo(m, [[4.8 * l, mezcla(82.4, 79.4, frunce) + y], [8.8 * l, mezcla(84.6, 82, frunce) + y], [13.6 * l, mezcla(85.4, 84.4, frunce) + y], [18.4 * l, mezcla(82.8, 84.2, frunce) + y]], (t) => k * (0.7 + 1.35 * Math.sin(Math.PI * (0.18 + 0.62 * t))), caraZ, 0.35, color); });
/** La boca: `alegre`, de 1 (sonrisa de lado) a -1 (apretada). */
const bocaG = (m, alegre = 0) => m.sin(() => trazo(m, [[-5.6, 57.6 + 0.4 * alegre], [-2, 57.6 - 1 * alegre], [2, 57.7 - 0.9 * alegre], [6, 58 + 1.9 * alegre]], 0.78, hocicoZ, 0.15, NARIZ));

// ── El de los diez aros ──
const MENSULA = [0.47, 0.88], HIERRO_P = metal('#3c4650', '#6d7a84', '#98a5ad', '#dfe8ec'), HIERRO_PC = metal('#59646d', '#8f9ba3', '#b9c4ca', '#f2f7f9');
const RJ_A = '#c5222d', RJ_AC = '#e8474a', RJ_AO = '#8a1420', NEGRO_A = '#1b1c22', NEGRO_AC = '#363944', PELO_A = '#20222b', PELO_AC = '#4a5165';
const ARO_M = metal('#4e565f', '#8d98a3', '#c3ccd3', '#ffffff'), ARO_L = new LuzF('#ffa91f', 1.15), ARO_LC = new LuzF('#fff1bd', 1.25);
/** El flequillo negro: corto por los lados, y al frente mechones que caen hasta las cejas. */
function peloA(m) {
  m.hueso = CABEZA;
  const K = careta({ g: 2.3, hocico: null, bulto: (d) => { const a = Math.atan2(d.x, d.z), e = Math.asin(tope(d.y, -1, 1)); return 2.4 * paso(0.3, 1.1, e) + 0.5 * Math.sin(a * 11 + e * 4) * paso(0.2, 0.8, e) + 0.4 * Math.sin(a * 12) * paso(1.9, 2.5, Math.abs(a)) * (1 - paso(0.2, 0.8, e)); } });
  const nace = (x, y, z) => { const a = Math.atan2(x, z), b = Math.abs(a), l = b < 0.66 ? 88.6 : b < 0.9 ? mezcla(88.6, 70.5, paso(0.66, 0.9, b) ** 1.2) : mezcla(70.5, 57, paso(1.15, 2.1, b)) + 1.6 * Math.abs(Math.sin(a * 5.4)) * paso(1.2, 1.8, b); return l - y; };
  const veta = (x, y, z) => { const a = Math.atan2(x, z); return Math.sin(a * 21 + y * 0.09) > 0.35 && y < 92 ? '#363c4d' : PELO_A; };
  K.malla(m, veta, { az: [-Math.PI, Math.PI], el: [-0.6, 1.5], nu: 72, nv: 12, queda: nace });
  // Arriba, de la raya hacia los lados y hacia atrás, revuelto; al frente, el flequillo.
  for (const [f, t0, t1, alto, g, tu] of [[-0.66, 0.9, 2.5, 1.6, 5, 0.1], [-0.36, 0.84, 2.6, 3.2, 5.6, 0.05], [-0.04, 0.82, 2.5, 3.8, 5.8, -0.04], [0.28, 0.84, 2.6, 3.4, 5.6, -0.1], [0.58, 0.9, 2.5, 1.9, 5, -0.12]]) m.tubo(hebra(K, f, t0, t1, alto, tu), tabla([[0, 1.4], [0.2, g * 0.8], [0.5, g], [0.85, g * 0.7], [1, 0.3]]), PELO_A, { n: 7, tramos: 10 });
  for (const [x0, y0, x1, y1, g, pa] of [[-7, 97, -20.4, 78.4, 4.8, -3.4], [-5, 97.6, -13.4, 79.8, 4.9, -2.2], [-3.4, 98, -5.8, 81.4, 4.7, -0.8], [-1.6, 98, 3, 80, 4.9, 1.4], [0.4, 97.8, 11.6, 80.6, 4.9, 2.6], [2.4, 97, 20.4, 78.8, 4.7, 3.6]]) mechonG(m, K, x0, y0, x1, y1, g, PELO_A, 2.6, pa);
  m.sin(() => { for (const [x0, y0, x1, y1, pa] of [[-6.4, 96.6, -16.4, 81, -2.8], [-2.8, 97.4, -1.6, 82.6, 0.4], [1.4, 97, 15.6, 81.4, 3]]) m.tubo(Array.from({ length: 6 }, (_, i) => { const t = i / 5; return K.sobre(mezcla(x0, x1, t) + pa * Math.sin(Math.PI * t), mezcla(y0, y1, t), 5.6 * Math.sin(Math.PI * (0.2 + 0.72 * t)) - 0.2); }), (t) => 0.75 * Math.sin(Math.PI * (0.08 + 0.84 * t)), PELO_AC, { n: 4, tramos: 9 }); });
  for (const [a, e1, g] of [[3.05, -0.6, 4.4], [2.66, -0.53, 4.2], [-2.68, -0.57, 4.3], [2.28, -0.42, 3.8], [-2.3, -0.4, 3.8], [1.9, -0.26, 3.5], [-1.92, -0.25, 3.5], [2.86, -0.2, 4.6], [-2.84, -0.24, 4.5], [2.44, -0.1, 4.3], [-2.46, -0.12, 4.4], [2.06, 0.04, 4], [-2.08, 0.03, 4]]) m.tubo(Array.from({ length: 5 }, (_, i) => { const t = i / 4; return K.en(a - 0.1 * t * Math.sign(a), mezcla(e1 + 0.72, e1, t), 1.5 * Math.sin(Math.PI * (0.1 + 0.8 * t)) - 0.6); }), tabla([[0, 0.4], [0.35, g * 0.8], [0.6, g], [1, 0.2]]), PELO_A, { n: 6, tramos: 7 });
}
/** Un aro, visto por su eje (y): banda con sus dos cantos. `k`, cuánto más grande que su sitio en el brazo. */
const aroG = (m, r, h, color, canto = null) => { m.torno([[r - 0.9, -h], [r + 0.5, -h * 0.94], [r + 1.25, -h * 0.4], [r + 1.25, h * 0.4], [r + 0.5, h * 0.94], [r - 0.9, h]], color, { n: 16 }); if (canto) m.torno([[r + 1.26, -h * 0.3], [r + 1.7, 0], [r + 1.26, h * 0.3]], canto, { n: 16 }); };

// ── El señor del metal ──
const CARM = '#a3172b', CARM_C = metal('#5a0916', '#981226', '#bd2438', '#e8707a'), MORA = '#7a38b4', MORA_O = '#451c73', MORA_M = metal('#35125c', '#6a2fa2', '#8a4cc6', '#c79af0'), VINO = '#6d1626', VINO_O = '#420d18', CANA_M = '#c9ccd6';
/** El casco: ceñido, con la cara a la vista. El borde morado baja en punta al entrecejo, sube sobre los ojos y baja por la mejilla. */
function cascoM(m) {
  m.hueso = CABEZA;
  const K = careta({ g: 3.2, hocico: null, bulto: (d, y) => { const a = Math.abs(Math.atan2(d.x, d.z)); return 1.5 * Math.exp(-((a / 0.13) ** 2)) * paso(84, 94, y) + 1 * paso(0.5, 1.2, Math.asin(tope(d.y, -1, 1))); } });
  const w = tabla([[44, 12.6], [50, 14.2], [57, 16.6], [62, 19.4], [67, 21.6], [72, 22.4], [80, 21.4], [92, 16]]), techo = (x) => { const b = Math.abs(x); return b < 12 ? mezcla(79.6, 87, paso(0, 12, b) ** 0.85) : mezcla(87, 82.6, paso(12, 22, b)); };
  const cara = (x, y) => Math.max((Math.abs(x) - w(y)) * 0.96, y - techo(x));
  K.malla(m, CARM_C, { az: [-Math.PI, Math.PI], el: [-1.0, 1.5], nu: 60, nv: 22, queda: (x, y, z) => (z < 3 ? 53 - 6 * paso(-20, 3, z) - y : Math.max(-cara(x, y), 46.6 - y)) });
  const f = K.filo(cara, 0, 66, 66, 34).filter(([, y]) => y > 46.4); f.sort((a, b) => Math.atan2(a[0], a[1] - 62) - Math.atan2(b[0], b[1] - 62));
  m.pon(sabana(f.length - 1, 1, (a, b) => { const [x, y] = f[Math.round(a * (f.length - 1))]; return K.sobre(x, y, b ? -3.1 : 0); }), MORA_O);
  m.tubo(f.map(([x, y]) => K.sobre(x, y, 0)), 1.75, MORA_M, { n: 7, tramos: 72 });
  // La cresta: del entrecejo sube y se abre a los lados en dos puntas cortas, pegadas al casco.
  for (const l of [-1, 1]) m.tubo([[0.4, 80.6, 0.4], [4.6, 87.4, 1.1], [11.4, 93, 1.9], [18.4, 95.6, 2.6], [24.4, 95.8, 4.6]].map(([x, y, k]) => K.sobre(x * l, Math.min(y, 96.6), k)), tabla([[0, 1.5], [0.3, 2.5], [0.7, 2.2], [1, 0.4]]), MORA_M, { n: 7, tramos: 14 });
  // El canto de abajo y la nuca.
  m.tubo(Array.from({ length: 25 }, (_, i) => { const a = mezcla(0.98, 6.2832 - 0.98, i / 24), q = [Math.sin(a), Math.cos(a)]; let s0 = -1.1, s1 = 0.3; for (let k = 0; k < 14; k++) { const s = (s0 + s1) / 2, p = K.en(Math.atan2(q[0], q[1]), s); if ((p[2] < 3 ? 53 - 6 * paso(-20, 3, p[2]) : 46.6) - p[1] > 0) s0 = s; else s1 = s; } return K.en(Math.atan2(q[0], q[1]), s1, 0); }), 1.35, MORA_M, { n: 6, tramos: 44 });
  m.sin(() => { for (const l of [-1, 1]) m.tubo(Array.from({ length: 10 }, (_, i) => { const e = mezcla(1.02, 2.8, i / 9), a = 0.42 * l; return K.en(e > 1.57 ? Math.PI - a : a, e > 1.57 ? Math.PI - e : e, 0.02); }), 0.45, '#5e0a18', { n: 4, tramos: 12 }); });
}
/** Lo que le da vueltas: metal de este mundo. Cada pieza se hace alrededor de cero y su sitio lo da `piezasDe`. */
const RIEL = metal('#3f4a55', '#77848f', '#aab6be', '#f4fafc'), RIEL_O = metal('#3d2c24', '#7b5a44', '#a97f5e', '#e5c9a6'), LATON = metal('#7a4c12', '#c4892a', '#ecbf57', '#fff2bd');
const engraneG = (m, r, n, h, color) => {
  m.torno([[r * 0.28, -h], [r * 0.8, -h], [r * 0.86, -h * 0.6], [r * 0.86, h * 0.6], [r * 0.8, h], [r * 0.28, h], [r * 0.28, -h]], color, { n: 16 });
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832; m.bloque(r * 0.3, h * 1.7, r * 0.34, color, { x: Math.sin(a) * r * 0.97, z: Math.cos(a) * r * 0.97, ry: a, r: 0.3 }); }
};
const PIEZAS_M = [
  (m) => { for (const s of [-1, 1]) m.tubo([[-19, 0.4, 4.6 * s], [-6, -0.6, 4.6 * s], [7, -0.4, 4.6 * s], [18, 2.2, 4.8 * s]], 1.25, RIEL, { n: 5, tramos: 8 }); for (const x of [-15, -7.4, 0.4, 8.2, 15]) m.bloque(2.8, 1.5, 14.4, RIEL_O, { x, y: -1.9 + 0.006 * x * x * (x > 0 ? 1 : 0.4), r: 0.3 }); },
  (m) => engraneG(m, 11.5, 10, 2, LATON),
  (m) => engraneG(m, 7.6, 8, 1.7, RIEL),
  (m) => { m.tubo([[-7, -5, 0], [-7, 5, 0], [7, 5, 0], [7, -5, 0]], 1.35, LATON, { n: 6, tramos: 26, cerrado: true }); m.cil(0.8, 0.8, 11.6, LATON, { x: 1.4, rz: Math.PI / 2, n: 6 }); m.bloque(5.4, 8, 1.1, '#6b4224', { x: -10.4, r: 0.4 }); },
  (m) => { for (const s of [-1, 1]) m.tubo([[-11, 0, 3.4 * s], [0, 0.4, 3.4 * s], [10, -0.8, 3.4 * s]], 1.1, RIEL, { n: 5, tramos: 5 }); for (const x of [-7, 0, 7]) m.bloque(2.4, 1.4, 11, RIEL_O, { x, y: -1.6, r: 0.3 }); },
  (m) => { m.torno([[2.2, -1.8], [5.2, -1.8], [5.2, 1.8], [2.2, 1.8], [2.2, -1.8]], RIEL, { n: 6 }); },
  (m) => m.cil(1.5, 1.5, 12, RIEL, { n: 7 }).torno([[0, 5.4], [3.9, 5.4], [3.9, 8], [0, 8]], RIEL, { n: 6 }),
];

// ── El del sol ──
const ORO_S = metal('#a8640a', '#e2940f', '#ffba22', '#ffe684'), ORO_SB = metal('#b87410', '#e59d18', '#fbb728', '#ffd75e'), ORO_SO = '#a8660f', AZ_S = '#1f4fae', AZ_SO = '#12306f', AZ_SC = metal('#12306f', '#1f4fae', '#336bd0', '#86b2f6'), RUB = '#ecb541', RUB_C = '#fbd069', RUB_O = '#a8701f';
/** La melena: larga y suelta, con la raya en medio; cae en ondas por la espalda, por fuera de la capa, y dos mechones enmarcan la cara. */
function melenaS(m) {
  m.hueso = CABEZA;
  const K = careta({ g: 2.6, hocico: null, bulto: (d) => { const e = Math.asin(tope(d.y, -1, 1)), a = Math.atan2(d.x, d.z); return 2.4 * paso(0.3, 1, e) - 1.3 * Math.exp(-((d.x / 0.05) ** 2)) * paso(0.5, 0.9, e) + 0.5 * Math.sin(a * 13 + 2 * e) * paso(0.7, 1.3, Math.abs(a)); } });
  const nace = (x, y, z) => { const a = Math.atan2(x, z), b = Math.abs(a), l = b < 0.72 ? mezcla(93.4, 83.6, paso(0.02, 0.72, b) ** 1.4) : b < 0.98 ? mezcla(83.6, 57, paso(0.72, 0.98, b) ** 1.1) : mezcla(57, 50, paso(1.2, 2, b)); return l - y; };
  K.malla(m, RUB, { az: [-Math.PI, Math.PI], el: [-0.72, 1.5], nu: 52, nv: 16, queda: nace });
  // De la raya a los lados: dos ondas anchas que bajan por la sien y se juntan con el mechón de delante.
  for (const l of [-1, 1]) {
    mechonG(m, K, 1.4 * l, 96.6, 24.8 * l, 76, 5.4, RUB_C, 2.2, 5.6 * l); mechonG(m, K, 2.4 * l, 97.6, 27.6 * l, 84, 5.2, RUB, 2, 4.4 * l);
    m.sin(() => m.tubo(Array.from({ length: 7 }, (_, i) => { const t = i / 6; return K.sobre((mezcla(2, 25.6, t) + 5 * Math.sin(Math.PI * t)) * l, mezcla(96.6, 80, t), 4.2 * Math.sin(Math.PI * (0.2 + 0.72 * t)) - 0.2); }), (t) => 0.6 * Math.sin(Math.PI * (0.08 + 0.84 * t)), RUB_O, { n: 3, tramos: 9 }));
  }
  // La caída de atrás: `u` da la vuelta (de sien a sien), `v` baja. Ondea hacia los lados y termina en ondas, no en picos.
  const S = 6.2832, A0 = 1.0, N = 8, fin = (u) => 27 + 9 * Math.abs(u * 2 - 1) ** 2, en = (u, v, k = 0) => {
    const y = mezcla(84, fin(u), v), h = tope((y - 71) / 26.5, -1, 1), q = Math.max(Math.sqrt(1 - h * h), 0.96), on = Math.sin(v * 8.2 + 0.4) * v, a = mezcla(A0, S - A0, u) + 0.085 * on, t = Math.cos(u * N * S), r = 2.9 - 4.4 * (1 - paso(0, 0.2, v)) + 3.4 * v + 2 * on + 1.25 * t * tope(v * 3) + k, junta = mezcla(1, 0.8, paso(0.45, 1, v));
    return [Math.sin(a) * (30 * q + r) * junta, y - 2.4 * t * paso(0.75, 1, v), Math.cos(a) * (27.4 * q + r) - 1.4 * v];
  };
  m.pon(sabana(64, 12, (u, v) => en(u, v, -2.2 * paso(0.86, 1, v))), RUB); m.sin(() => m.pon(sabana(32, 5, (u, v) => en(1 - u, mezcla(0.25, 1, v), -2.6)), RUB_O));
  // Las ondas de encima: cintas gordas que siguen la caída, claras y oscuras, y se afinan sin despegarse.
  for (let i = 0; i < N - 1; i++) { const u = (i + 1) / N, g = i % 2 ? 4 : 3.5; m.tubo(Array.from({ length: 8 }, (_, k) => en(u, mezcla(0.02, 1.03, k / 7), 0.1 - 1.6 * paso(0.8, 1, k / 7))), tabla([[0, 0.8], [0.25, g * 0.8], [0.62, g], [0.88, g * 0.66], [1, 0.5]]), i % 2 ? RUB_C : RUB, { n: 6, tramos: 11 }); }
  m.sin(() => { for (let i = 0; i < N; i++) m.tubo(Array.from({ length: 7 }, (_, k) => en((i + 0.5) / N, mezcla(0.1, 0.96, k / 6), 0.25)), (t) => 0.6 * Math.sin(Math.PI * (0.1 + 0.8 * t)), RUB_O, { n: 3, tramos: 10, tapas: false }); });
  // Los dos mechones de delante, por fuera de la mejilla, hasta el pecho.
  for (const l of [-1, 1]) m.tubo([[24.6 * l, 86, 13], [29.6 * l, 74, 13.4], [30.4 * l, 61, 13.6], [26.8 * l, 50, 17], [25.4 * l, 42, 18.4], [22.6 * l, 37, 20.6]], tabla([[0, 2.4], [0.3, 5], [0.65, 4.4], [0.88, 2.6], [1, 0.3]]), RUB_C, { n: 7, tramos: 14 });
}

Object.assign(VESTIR, {
  /** El de los diez aros: planta los pies, abre la palma y sus aros salen en dos filas. */
  aros(m) {
    m.conserva = m.demas = true;
    const AR = (p, l) => {
      // El hombro, de escamas, con su vivo negro.
      p(0.13, [[0, -8.6], [4.4, -7.8], [7.6, -5], [8.5, -1], [8.3, 4.6], [6.6, 5.4]].reverse(), RJ_A, 'brazo', (q, r) => { escamasG(q, (a, y, k) => { const R = r + tabla([[-6, 0.2], [-3, 1.7], [0, 2.5], [6, 2.4]])(-y) + k; return [Math.sin(a) * R, -y, Math.cos(a) * R]; }, { y0: -5, y1: 5.4, filas: 4, n: 11, tonos: [RJ_AO, RJ_A, RJ_AC] }); q.torno([[7.4, -1], [8.9, -0.6], [8.9, 0.6], [7.4, 1]].map(([a, b]) => [r + a - 6, b]), NEGRO_A, { y: 5.4, n: 14 }); });
      p(0.33, [[6.6, -5.6], [7.9, -5], [7.9, 4.2], [7.2, 4.8], [6.2, 5]], RJ_A, 'brazo', (q, r) => { escamasG(q, (a, y, k) => [Math.sin(a) * (r + 1.95 + k), -y, Math.cos(a) * (r + 1.95 + k)], { y0: -4.2, y1: 5, filas: 3, n: 10, tonos: [RJ_AO, RJ_A, RJ_AC] }); q.torno([[7.2, -0.9], [8.7, -0.5], [8.7, 0.5], [7.2, 0.9]].map(([a, b]) => [r + a - 6, b]), NEGRO_A, { y: 4.6, n: 14 }); });
      // Los cinco aros: primero los de metal y, en el mismo sitio, los que alumbran (gestos: piezasDe).
      for (const lit of [0, 1]) for (let i = 0; i < 5; i++) p(0.55 + i * 0.088, [[0, 0], [0, 0.01]], NEGRO_A, 'codo', (q, r) => sueltaG(q, () => { if (lit) q.sin(() => aroG(q, r + 0.7, 1.05, ARO_L, ARO_LC)); else aroG(q, r + 0.7, 1.05, ARO_M); }, q.m));
      void l;
    };
    const B = { manga: NEGRO_A, largo: 0.97, placas: AR, puno: NEGRO_A };
    base(m, { traje: true, orejas: 'arriba', cejas: false, cola: false, sinMechones: true, bigote: true, pantalon: '#25262e', bota: '#141519', suela: '#c9c2b2', canaMas: 5, calcetin: '#0d0e11', brazos: [B, { ...B }] }, () => {
      prenda(m, RJ_A, 13);
      // Las escamas: dan la vuelta al cuerpo; al frente las parte la tapeta negra.
      escamasG(m, (a, y, k) => enRopa(a, y, k), { y0: 14, y1: 45.4, filas: 9, n: 30, tonos: [RJ_AO, RJ_A, RJ_AC], queda: (a) => { const b = Math.abs(((a + Math.PI) % 6.2832) - Math.PI); return b > 0.13 && b < 3.02; } });
      // El faldón corto de la chaqueta, abierto al frente, con su ribete.
      const F = (u, v, k = 0) => { const a = mezcla(0.1 + 0.2 * v, 6.2832 - 0.1 - 0.2 * v, u), R = mezcla(24.2, 26.4, v) + 0.4 * v * Math.sin(a * 8) + k; return [Math.sin(a) * R, mezcla(17.4, 9.6, v), Math.cos(a) * R * 0.9]; };
      m.pon(sabana(34, 3, (u, v) => F(u, v)), RJ_A); m.sin(() => m.pon(sabana(20, 2, (u, v) => F(1 - u, v, -0.8)), RJ_AO));
      m.tubo(Array.from({ length: 33 }, (_, i) => F(i / 32, 1)), 0.95, NEGRO_A, { n: 5, tramos: 34 });
      for (const u of [0, 1]) m.tubo([0, 0.33, 0.66, 1].map((v) => F(u, v)), 0.9, NEGRO_A, { n: 5, tramos: 5 });
      // La tapeta, el cuello alto y los vivos de los costados.
      cinta(m, [[0, 47.4], [0, 40], [0, 30], [0, 17.6]], 2.5, NEGRO_A, 1.25);
      m.torno([[15, 43.8], [20.6, 44.4], [20.2, 47.6], [17.8, 50.8], [13, 52.4]], NEGRO_A, { sz: 0.95, n: 28 }); m.torno([[20.4, 44.4], [21.6, 45], [21.2, 46.2], [20, 46.4]], RJ_AC, { sz: 0.95, n: 28 });
      for (const l of [-1, 1]) cinta(m, [[0.06 * l, 42.6], [0.42 * l, 43.6], [0.9 * l, 45.8]], 1.25, NEGRO_A, 1.3);
      faja(m, 17.4, 22.4, 2.2, NEGRO_A, 1.3); m.sin(() => faja(m, 19.4, 20.4, 2.5, NEGRO_AC, 2.1));
      // El cinto se anuda a un lado, con sus dos cabos cortos.
      enPecho(m, 0.5, 19.8, 3, () => { m.esfera(2.7, NEGRO_A, { sz: 0.72, n: 9 }); for (const [x, r] of [[-1.6, 0.16], [1.8, -0.2]]) m.bloque(3, 9.6, 1.1, NEGRO_A, { x, y: -5.6, z: 0.5, rz: r, r: 0.4 }); });
    });
    // Donde pisa: una plancha del rey, gruesa y remachada, encajada en la bocamanga. Es parte de él, así no cuesta otro dibujo.
    if (!m.sinPeana) { m.hueso = 0; m.en({ x: 0, y: -4.2, z: 0 }, () => { m.torno([[0, -4.4], [30, -4.4], [35.6, -2.2], [36.4, 2], [34.4, 4.1], [0, 4.1]], HIERRO_P, { n: 8, sz: 0.94 }); m.torno([[27.4, 4.2], [28.4, 4.7], [31.2, 4.7], [32.2, 4.2]], HIERRO_PC, { n: 8, sz: 0.94 }); m.sin(() => { for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.2832; m.esfera(1.7, HIERRO_PC, { x: Math.sin(a) * 23.6, y: 4.1, z: Math.cos(a) * 22.4, sy: 0.6, n: 7 }); } });
      // La ménsula que la carga: del filo de la plancha baja hacia la manga (`MENSULA`, hacia dónde le queda).
      for (const s of [-1, 1]) m.tubo([[16, -4, 9 * s], [2, -8, 9 * s], [-16, -20, 8 * s], [-30, -40, 7 * s]].map(([x, y, z]) => [x * MENSULA[0] - z * MENSULA[1], y, x * MENSULA[1] + z * MENSULA[0]]), (u) => 3.6 - 0.8 * u, HIERRO_P, { n: 6, tramos: 9 }); }); m.hueso = CUERPO; }
    peloA(m);
    cejasG(m, PELO_A, 1.05, 0, 0.62); bocaG(m, 0);
  },
  /** El señor del metal: casco carmesí, capa morada; flota y el metal le da vueltas. */
  metal(m) {
    m.conserva = true;
    const B = { manga: VINO, largo: 0.95, guante: MORA, placas: (p) => {
      p(0.14, [[7.2, 5], [9, 4.4], [9.6, 2], [9.2, -1.4], [7.4, -4.6], [4, -6.6], [0, -7.2]].reverse(), CARM_C);
      p(0.93, [[6.2, 4], [7.5, 3.2], [7.6, 0.6], [8.6, -2.6], [10.4, -7], [10.5, -7.8], [9.2, -7.6], [7, -2]].reverse(), MORA_M, 'mano', (q, r) => q.torno([[9.6, -0.8], [11, 0], [9.6, 0.8]].map(([a, b]) => [r + a - 6, b]), CARM_C, { y: -7.4, n: 13 }));
    } };
    base(m, { traje: true, orejas: 'casco', cejas: false, cola: false, sinMechones: true, tapada: true, bigote: true, pantalon: VINO, bota: MORA, suela: '#2a0f4a', canaMas: 7, calcetin: '#8d4bc4', brazos: [B, { ...B }] }, () => {
      prenda(m, VINO, 10.6);
      // El peto carmesí en cuña, con su vivo; el calzón y el cinto liso.
      m.pon(sabana(22, 6, (u, v) => { const a = mezcla(-1.18, 1.18, u); return enRopa(a, mezcla(47.6, 26.6 + 11 * Math.abs(u * 2 - 1) ** 1.3, v), 1.05); }), CARM_C);
      m.tubo(Array.from({ length: 23 }, (_, i) => { const u = i / 22; return enRopa(mezcla(-1.18, 1.18, u), 26.6 + 11 * Math.abs(u * 2 - 1) ** 1.3, 1); }), 0.85, MORA_M, { n: 5, tramos: 26 });
      m.sin(() => rayaR(m, [[0, 46.4], [0, 38], [0, 28]], 0.42, '#5e0a18', 1.15));
      m.torno([10.6, 12.6, 15, 18, 19.6].map((y) => [anchoTorso(y) + (y < 12 ? 2.6 : 3.7), y]), MORA, { sz: FONDO + 0.02, n: 30 });
      faja(m, 18.8, 23.2, 2.5, MORA_O, 1.7); enPecho(m, 0, 21, 3.2, () => { m.bloque(9.4, 5.4, 1.8, RIEL, { r: 0.9 }); m.sin(() => m.bloque(6, 2.4, 2.1, MORA_O, { r: 0.5 })); });
      // La capa: ancha y larga (flota: puede pasar de los pies), con su cuello bajo y dos broches de hierro.
      capaR(m, MORA, MORA_O, { filo: '#8d4bc4', W0: 26, W1: 54, y0: 52, y1: -7, z0: -14, z1: -34, abre: 0.62, cae: 4, onda: 2.4, pliegues: 6, borde: 0.4, nu: 36, nv: 9 });
      m.torno([[17, 40.6], [24, 41.4], [26, 44.4], [25.4, 47.8], [21.4, 50.6], [13, 51.8]], MORA, { sz: 0.95, n: 28 }).torno([[23.6, 40.8], [25, 41.2], [25, 42.6], [23.6, 43]], '#8d4bc4', { sz: 0.95, n: 28 });
      for (const l of [-1, 1]) m.en({ x: Math.sin(0.6 * l) * 26.4, y: 43, z: Math.cos(0.6) * 25, ry: 0.6 * l }, () => redondel(m, 3.5, RIEL, 1.5, 12));
    });
    cascoM(m);
    ojales(m, MORA_M, [22.4, 90.4, -2.2, 0.46], 9.6);
    cejasG(m, '#6f7183', 1.05, -1.4); bocaG(m, -1);
    for (const f of PIEZAS_M) sueltaG(m, f);
  },
  /** El del sol: traje dorado, capa azul y melena; lleva la luz en las dos manos. */
  sol(m) {
    m.conserva = true;
    const B = { manga: ORO_SB, largo: 0.96, guante: '#f3b52e', placas: (p) => {
      p(0.16, [[7, 4.6], [8.6, 4], [9.2, 2], [8.9, -1.4], [7.2, -4.6], [4, -6.4], [0, -7]].reverse(), ORO_S);
      p(0.92, [[6.2, 4.4], [7.3, 3.8], [7.4, 0], [8.2, -3.6], [9.6, -7.4], [8.4, -7.6], [6.6, -2]].reverse(), AZ_SC, 'mano', (q, r) => q.torno([[8.8, -0.7], [10, 0], [8.8, 0.7]].map(([a, b]) => [r + a - 6, b]), ORO_S, { y: -7, n: 13 }));
    } };
    base(m, { traje: true, orejas: 'melena', cejas: false, cola: false, sinMechones: true, tapada: true, bigote: true, pantalon: '#eaa722', bota: '#e0981c', suela: '#8d560d', canaMas: 8, calcetin: '#1f4fae', brazos: [B, { ...B }] }, () => {
      prenda(m, ORO_SB, 10.6);
      // El peto: dos láminas que se abren al cuello, con su costura.
      for (const l of [-1, 1]) m.pon(sabana(10, 5, (u, v) => { const a = l * mezcla(0.05, 1.12, l > 0 ? u : 1 - u), q = Math.abs(a) / 1.12; return enRopa(a, mezcla(46.8 - 2 * q, 30.6 + 6 * q, v), 0.95); }), ORO_S);
      m.sin(() => { for (const l of [-1, 1]) rayaR(m, [[0.05 * l, 30.6], [0.5 * l, 33.4], [0.92 * l, 35.6], [1.12 * l, 37]], 0.5, ORO_SO, 1); });
      m.torno([10.6, 12.6, 15, 17.4].map((y) => [anchoTorso(y) + (y < 12 ? 2.6 : 3.5), y]), AZ_S, { sz: FONDO + 0.02, n: 30 });
      // El cinto ancho, azul, con vivos de oro y la hebilla lisa.
      faja(m, 16.6, 25.4, 2.3, AZ_SC, 1.4); for (const y of [16.2, 24.4]) faja(m, y, y + 1.6, 3, ORO_S, 2);
      enPecho(m, 0, 21, 3.2, () => { redondel(m, 6.4, ORO_S, 1.9, 20); m.sin(() => redondel(m, 4, AZ_SC, 2.3, 16)); });
      capaR(m, AZ_S, AZ_SO, { filo: '#f3b52e', W0: 25, W1: 52, y0: 52, y1: -5, z0: -14, z1: -33, abre: 0.64, cae: 4, onda: 2.3, pliegues: 6, borde: 0.42, nu: 36, nv: 9 });
      m.torno([[16, 41.6], [23.4, 42.4], [25.2, 45], [24.4, 48], [20.6, 50.4], [13, 51.6]], AZ_S, { sz: 0.95, n: 28 });
      for (const l of [-1, 1]) m.en({ x: Math.sin(0.62 * l) * 25.6, y: 43.8, z: Math.cos(0.62) * 24.4, ry: 0.62 * l }, () => redondel(m, 4, ORO_S, 1.7, 14));
    });
    melenaS(m);
    cejasG(m, '#a8701c', 0.9, 0.4, 0.3); bocaG(m, 1);
  },
});
