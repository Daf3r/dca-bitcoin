// ── La orilla del mundo remendado. Este texto entra en lago.js: los mismos ocho lugares, con su nombre, su orden y su sitio; cada uno es un retazo de otro mundo, cosido con el hilo de luz. ──
// Un color con 2 de más tiene luz propia: `brillo` (camino.js) le deja su color de día y de noche.
const VERDE_ = [2.1, 2.92, 2.45], ORO_ = '#e9b95a', HIERRO_ = ['#33463f', '#5b7168'], ESMERALDA_ = ['#1d6b4a', '#2f9468'], MORADO_ = '#6d5abb', NIEVE_ = '#f2f8ff';
const deUn = (g, q) => { const n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.set(q, i * 3); return c; };
/** El hilo de luz, por donde se le diga; y sus puntadas, que lo cruzan cada tanto. */
export function hiloDe(v, pts, r = 0.05, tramos = pts.length * 5) { const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), tramos, r, 6); v.pon(g, deUn(g, VERDE_)); }
function puntadas_(m, pts, cada = 0.7, largo = 0.5, r = 0.06, tono = '#f4e6c4') {
  const c = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), n = Math.max(2, Math.round(c.getLength() / cada));
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, p = c.getPointAt(t), d = c.getTangentAt(t), a = Math.atan2(d.y, d.x) + PI / 2 + 0.35; m.cil(r, r, largo, tono, { x: p.x, y: p.y, z: p.z + r, rz: a - PI / 2, n: 5 }); }
}
/** Un carrete de hilo de luz, de pie. */
export function carrete_(m, v, x, y, z, s = 1, ry = 0) {
  m.en({ x, y, z, s, ry }, () => { for (const [k, w] of [[0.1, 0.62], [1.36, 0.56]]) m.cil(w, w, 0.2, ['#8a5a34', '#c98a5a'], { y: k, n: 20 }).cil(w * 0.72, w * 0.72, 0.03, ORO_, { y: k + 0.11, n: 18 }); m.cil(0.2, 0.2, 1.3, '#a86a44', { y: 0.7, n: 10 }); });
  v.en({ x, y, z, s, ry }, () => { const g = new T.CylinderGeometry(0.44, 0.44, 1.06, 20, 1, true); v.pon(g, deUn(g, VERDE_), { y: 0.73 }); });
  for (let i = 0; i < 7; i++) m.pon(new T.TorusGeometry(0.445 * s, 0.018 * s, 4, 22).rotateX(PI / 2), '#1c7a50', { x, y: y + (0.28 + i * 0.15) * s, z });
}
/** Un botón de costurera: su borde, los cuatro hoyos y la cruz de hilo. Queda acostado; `rx` lo para. */
const botonDe = (m, x, y, z, r, tonos, o = {}) => m.en({ x, y, z, ...o }, () => {
  m.torno([[0, 0.03], [r * 0.7, 0.03], [r * 0.78, 0.1], [r * 0.93, 0.12], [r, 0.05], [r * 0.96, -0.07], [0, -0.09]], tonos, { n: 26 });
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) m.cil(r * 0.1, r * 0.1, 0.03, '#1f2f2a', { x: a * r * 0.25, y: 0.03, z: b * r * 0.25, n: 10 });
  for (const s of [-1, 1]) m.tubo([[-r * 0.25, 0.04, -s * r * 0.25], [0, 0.08, 0], [r * 0.25, 0.04, s * r * 0.25]], r * 0.03, '#f7ecd0', { n: 5, tramos: 6 });
});
/** Una rasgadura: un hueco al cielo del mundo que viene, con sus estrellas, su orilla de hilo y sus puntadas. Mira hacia adelante. */
function rasgadura(m, v, x, y, z, rx, ry, semi = 3) {
  const a = semilla(semi), n = 26, borde = Array.from({ length: n }, (_, i) => { const t = (i / n) * 2 * PI, k = 1 + (i % 2 ? 0.07 : -0.07) + (a() - 0.5) * 0.1; return [x + cos(t) * rx * k, y + sin(t) * ry * k]; }), pos = [], col = [], K = new T.Color();
  const punto = (p, k) => { pos.push(mezcla(x, p[0], k), mezcla(y, p[1], k), z); K.set(k < 0.4 ? '#3f6fb8' : k < 0.8 ? '#2b2f78' : '#17193f'); col.push(K.r + 2, K.g + 2, K.b + 2); };
  for (let i = 0; i < n; i++) { const A = borde[i], B = borde[(i + 1) % n]; for (const [k0, k1] of [[0, 0.5], [0.5, 1]]) { if (k0) { punto(A, k0); punto(A, k1); punto(B, k1); punto(A, k0); punto(B, k1); punto(B, k0); } else { punto(A, 0); punto(A, k1); punto(B, k1); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); v.pon(g, new Float32Array(col));
  for (let i = 0; i < 26; i++) { const t = a() * 2 * PI, k = Math.sqrt(a()) * 0.86; v.esfera(0.025 + a() * 0.04, '#ffffff', { x: x + cos(t) * rx * k, y: y + sin(t) * ry * k, z: z + 0.04, n: 5, m: 4 }); }
  const cerca = [...borde, borde[0], borde[1]].map(([p, q]) => [p, q, z + 0.05]); hiloDe(v, cerca, 0.075, 90); puntadas_(m, cerca, 1.05, 0.62, 0.065);
}

// 1. El mirador: un broche de oro caído de la capa. (La terraza de siempre, en hierro y oro; el catalejo y los osos, en su sitio.)

// 3. El aro del embarcadero: la vela viene saliendo de otro mundo.
function aroDelLago(c, x, y, z, R, ry) {
  c.en({ x, y, z, ry }, () => {
    const { m, v } = c; m.pon(new T.TorusGeometry(R, 0.3, 9, 46), HIERRO_[1]).pon(new T.TorusGeometry(R - 0.27, 0.07, 6, 44), ORO_);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; m.bloque(0.5, 0.74, 0.74, i % 3 ? '#41524d' : ORO_, { x: cos(a) * R, y: sin(a) * R, rz: a, r: 0.08 }); }
    const n = 54, F = 9, pos = [], col = [], K = new T.Color(), P = (i, j) => { const k = j / F, t = (i / n) * 2 * PI, w = 0.5 + 0.5 * sin(t * 3 + k * 8.5), w2 = 0.5 + 0.5 * sin(t * 5 - k * 6 + 1); pos.push(cos(t) * (R - 0.25) * k, sin(t) * (R - 0.25) * k, 0); K.set('#0f5f63').lerp(CB.set('#4fd6b4'), 0.75 * w * (1 - 0.35 * k)).lerp(CB.set('#6d5abb'), 0.6 * w2 * k).lerp(CB.set('#eafff6'), (1 - k) ** 3 * 0.95); col.push(K.r + 2, K.g + 2, K.b + 2); };
    for (let i = 0; i < n; i++) for (let j = 0; j < F; j++) { P(i, j); P(i, j + 1); P(i + 1, j + 1); if (j) { P(i, j); P(i + 1, j + 1); P(i + 1, j); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); v.pon(g, new Float32Array(col)); c.hal(0, 0, 0.6, R * 1.5);
  });
}

// 5. El vado: el agua cae de otro mundo, y cada piedra del paso es de uno distinto.
const PASOS_ = [['#c98a52', '#eab877', '#f2cd92'], ['#4a7d3f', '#7fb558', '#9ad06a'], ['#7fb6d6', '#cfeaf7', '#f6fbff'], ['#33463f', '#6b7f78', '#e9b95a'], ['#1d6b4a', '#2f9468', '#46b583']];
const RIO_ = (z) => -0.2 + sin(z * 0.28 + 1) * 0.75 + max(0, z - 10) * 0.16;
const vado = {
  faroles: [[-6.4, 5.4], [6.5, 5.6]], arbol: [-7.2, 3.4],
  estorba: [[0, -3.5, 5.6], [0, 1, 3.4], [0, 4.5, 3.1], [0, 8.6, 3.2], [0.6, 12, 3], [1.4, 16, 3.2], [2.4, 21, 3.6], [-3.3, 6.2, 0.9]],
  suelo: (x, z, y, H) => { const d = abs(x - RIO_(z)), roc = mezcla(y, 1.4 + H * 0.3, ovalo(x, z, -0.2, -5.4, 6.6, 3.6, 0.55, 1)); return mezcla(-0.95, mezcla(roc, y, paso(-1.2, 0, z)), paso(1.7, 3.0, d + 9 * paso(-3.5, -4.1, z))); },
  tinteAgua: (x, z) => ['#1d6f80', 0.4 * paso(1.15, 0.45, hypot(x / 3.2, (z + 3) / 2.2))],
  sinCama: (x) => abs(x) < 3.0, sinBrasa: (x) => abs(x) < 2.9,
  piso: (x, s) => (abs(x) < 3 ? 0.14 : s),
  haz(c) {
    const { m, h, v, az } = c, V = ['#4a3f7a', '#8f83c4'];
    // Las rocas moradas de abajo son las de este valle; el agua viene de arriba, de la rasgadura.
    for (const [x, y, z, s, i] of [[-3.9, 0.7, -4.0, 1.6, 0], [-2.9, 1.3, -5.2, 1.6, 1], [3.7, 0.8, -4.2, 1.65, 2], [2.9, 1.4, -5.3, 1.6, 3], [-2.35, 0.2, -2.7, 1.0, 4], [2.4, 0.2, -2.8, 1.05, 5], [0, 0.7, -5.9, 1.9, 2], [-4.9, 0.2, -2.4, 0.9, 3], [4.9, 0.2, -2.7, 0.95, 1]]) m.pon(roca(i), V, { x, y, z, s, sy: s * 1.1, ry: i * 1.7 });
    rasgadura(m, v, 0, 5.5, -4.35, 2.9, 1.75, 7);
    caida(c, [[0, 5.2, -4.5], [0, 5.0, -4.1], [0, 4.2, -3.82], [0, 1.6, -3.4], [0.02, -0.32, -2.9]], (t) => 1.5 + min(1, t * 2.2) * 0.95 + t * 0.3, 30); espuma(m, 0, -0.3, -2.4, 1.6, 0.55, 30);
    // Dos bastas gruesas la amarran a las rocas, para que no se abra más.
    for (const s of [-1, 1]) { const p = [[s * 2.7, 5.0, -4.3], [s * 3.5, 3.6, -4.1], [s * 3.9, 2.0, -3.6]]; hiloDe(v, p, 0.07); puntadas_(m, p, 0.9, 0.5); m.pon(new T.TorusGeometry(0.26, 0.07, 6, 16), ORO_, { x: s * 3.9, y: 1.95, z: -3.4 }); }
    for (const [x, y, z] of [[-4.6, 1.0, -2.0], [4.7, 1.05, -2.2], [-2.6, 0.9, -1.9], [2.7, 0.9, -2.0], [-3.6, 2.3, -4.2], [3.7, 2.4, -4.4]]) P.helecho(h, x, y, z, 0.75 + az() * 0.3, az);
    for (const [x, z, s] of [[-3.2, 1.5, 0.7], [3.1, 3.1, 0.62], [-2.9, 4.6, 0.5], [3.4, -0.6, 0.8], [3.3, 11.6, 0.55], [-1.9, 12.4, 0.6], [4.6, 15.8, 0.7], [-0.9, 17.5, 0.55]]) m.pon(roca((s * 10) | 0), V, { x, y: c.y(x, z) + 0.1, z, s, ry: s * 9 });
    const K = [];
    for (let i = 0; i < 5; i++) {
      const x = -2.28 + i * 1.14, z = c.senda(x) + (i % 2 ? 0.24 : -0.2), r = 0.56 + (i % 2) * 0.05, [a, b, d] = PASOS_[i]; K.push([x, z]);
      m.torno([[0, -0.9], [r * 0.9, -0.9], [r * 1.06, -0.12], [r, 0.06], [r * 0.86, 0.13], [0, 0.15]], [a, b], { x, z, ry: i, sz: 0.92, n: i === 3 ? 6 : 11 }); m.torno([[r * 0.9, 0.1], [r * 0.8, 0.155], [0, 0.165]], d, { x, z, ry: i * 2, sz: 0.92, n: i === 3 ? 6 : 11 });
      if (i === 1) for (let k = 0; k < 5; k++) m.esfera(0.07, ['#f7d273', '#f4a9c2'][k % 2], { x: x + cos(k * 1.3) * r * 0.78, y: 0.2, z: z + sin(k * 1.3) * r * 0.7, n: 6 }); if (i === 3) for (let k = 0; k < 6; k++) m.esfera(0.05, '#c9d6cf', { x: x + cos(k * 1.047) * r * 0.72, y: 0.17, z: z + sin(k * 1.047) * r * 0.66, n: 6 });
    }
    // El hilo va de orilla a orilla y las tiene juntas.
    const hi = [[-3.5, c.y(-3.5, c.senda(-3.5) - 0.8) + 0.1, K[0][1] - 0.75], ...K.map(([x, z]) => [x, 0.08, z - 0.66]), [3.5, c.y(3.5, c.senda(3.5) - 0.8) + 0.1, K[4][1] - 0.75]]; hiloDe(v, hi, 0.055, 40);
    for (const [x, y, z] of [hi[0], hi.at(-1)]) carrete_(m, v, x, y - 0.12, z, 0.62);
    c.hal(-1.6, 0.4, 8.6, 1.3); c.hal(1.6, 0.4, 8.6, 1.3); c.hal(0, 5.4, -3.9, 3.0); c.lamp(0, 1.4, 9.4, 4.6); c.lamp(0, 3.4, -2.6, 6);
    c.animal('rana', 3.0, 5.9, { alto: 0.95, ry: -0.5, y: c.y(3.0, 5.9) }); c.animal('rana', -4.2, 3.0, { alto: 0.8, ry: 0.6 });
    c.oso('osezna', 1.7, 1.2, { y: -0.62, alto: 1.95, ry: -0.35, guarda: true, pose: { saluda: 1, brazo: 0 }, t: 1.6 }); c.oso('globero', 4.4, 5.2, { alto: 2.45, ry: -0.6, guarda: true, t: 2.4 });
  },
};

// 7. El arco de las campanas: un arco de arenisca, por capas, del desierto de la montaña. Las cuatro campanas, en su sitio.
const CAPAS_ = ['#c9743f', '#e39a58', '#f0bd80', '#d68747', '#b9622f', '#eaad6b', '#f4cb95', '#cf7c42'];
const arco = {
  ramal: [0, 5.2, 0], estorba: [[0, -2, 9.0], [-7, 3, 3], [7, 3, 3], [0, 4, 5], [-10.6, 2, 2.2], [10.6, 2, 2.2]], faroles: [[-15.4, 5.8], [15.4, 5.8]], arbol: [-13.2, 3.2],
  suelo: (x, z, y, H) => mezcla(y, H + 0.8, ovalo(x, z, 0, -1.4, 12.6, 7.8, 0.8, 1)),
  tinte: (c, x, z, _y, { g }) => { const d = max(abs(x) / 9.8, abs(z - 0.6) / 6); c.lerp(CB.set(g > 0.55 ? '#efc48c' : g > 0.4 ? '#e6b377' : '#dba567'), 0.92 * paso(1.06, 0.8, d + (g - 0.5) * 0.3)); },
  haz(c) {
    const { m, h, v, az, H } = c, y = H + 0.78, Z = -2.2;
    // Cada capa es una losa con su propio contorno: por fuera baja como una mesa; por dentro, el arco.
    const N = 15, A = 0.86, fuera = (t, s) => 8.3 - 1.5 * t - 3.6 * max(0, t - 0.62) ** 2 * 6 + 0.42 * sin(t * 17 + s * 2.1), dentro = (yy, s) => { const k = yy / 8.7; return k >= 1 ? 0 : 5.0 * Math.sqrt(max(0, 1 - k ** 2.6)) + 0.16 * sin(yy * 2.1 + s); };
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1), yy = y - 0.15 + i * A, q = dentro(yy + A / 2 - y, 1), tono = CAPAS_[(i * 3 + (i >> 2)) % 8], F = 3.9 - 1.1 * t + 0.3 * sin(i * 2.3), dz = 0.14 * sin(i * 1.7);
      const losa = (a, b) => {
        const w = b - a, xc = (a + b) / 2; if (w < 0.7) return; const n = 44, R_ = [[0, 0.9], [0.14, 0.99], [0.5, 1.03], [0.84, 0.98], [1, 0.88]], pos = [], ix = [];
        const o = (u, k) => { const c1 = cos(u), s1 = sin(u), e = 2 / 5.5, X = Math.sign(c1) * abs(c1) ** e, W = Math.sign(s1) * abs(s1) ** e, r = 1 + 0.035 * sin(u * 3 + i * 2.1) + 0.03 * sin(u * 7 + i); return [xc + (X * w * 0.5 - Math.sign(X) * (1 - k) * 0.42) * (w > 6 ? 1 : r), W * F * 0.5 * r - Math.sign(W) * (1 - k) * 0.42 + dz]; };
        for (const [h_, k] of R_) for (let l = 0; l < n; l++) { const [x, z] = o((l / n) * 2 * PI, k); pos.push(x, yy + h_ * A * 1.0, Z + z); }
        for (let j = 0; j < 4; j++) for (let l = 0; l < n; l++) { const p = j * n + l, s_ = j * n + (l + 1) % n; ix.push(p, p + n, s_, s_, p + n, s_ + n); }
        const de = pos.length / 3; pos.push(xc, yy + A * 0.98, Z + dz, xc, yy, Z + dz); for (let l = 0; l < n; l++) { const s_ = (l + 1) % n; ix.push(de, 4 * n + s_, 4 * n + l, de + 1, l, s_); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); m.pon(g, tono);
      };
      if (q > 0.3) { losa(-fuera(t, 0), -q); losa(q, fuera(t, 1)); } else losa(-fuera(t, 0), fuera(t, 1));
    }
    const alto = y + N * A - 0.1;
    // La viga de donde cuelgan tres; la mayor va arriba, en su horca.
    m.cil(0.17, 0.17, 9.4, ['#6e4026', '#a9683a'], { y: y + 6.9, z: Z, rz: PI / 2, n: 10 });
    const campana = (x, yy, s, g = 0) => m.en({ x, y: yy, z: Z, s, rz: g }, () => { m.bloque(1.5, 0.26, 0.4, MADO, { y: 0.12, r: 0.06 }).torno([[0, -0.12], [0.2, -0.12], [0.32, -0.26], [0.38, -0.62], [0.46, -0.98], [0.66, -1.22], [0.68, -1.34], [0.58, -1.34], [0.4, -1.05], [0, -0.9]], ['#ff9d1f', '#ffcf5c'], { n: 30 }).torno([[0.4, -0.72], [0.44, -0.77], [0.42, -0.82]], '#8a5a14', { n: 30 }).cil(0.05, 0.05, 0.7, FIERRO, { y: -1.1, n: 7 }).esfera(0.15, FIERRO, { y: -1.46, n: 10 }); });
    campana(-2.5, y + 6.72, 1.12, 0.16); campana(0, y + 6.72, 1.12, -0.08); campana(2.5, y + 6.72, 1.12, 0.1);
    for (const s of [-1, 1]) m.bloque(0.3, 2.9, 0.34, ['#6e4026', '#a9683a'], { x: s * 1.25, y: alto + 1.3, z: Z, rz: s * 0.1, r: 0.06 }); m.bloque(3.4, 0.32, 0.42, '#a9683a', { y: alto + 2.72, z: Z, r: 0.07 }); campana(0, alto + 2.5, 1.36, -0.12);
    for (const [x, yy] of [[-2.5, y + 6], [0, y + 6], [2.5, y + 6], [0, alto + 1.6]]) c.hal(x, yy, Z + 1.2, 1.7);
    // El remiendo: una grieta de arriba abajo, cerrada con hilo de luz.
    { const p = [[-6.9, y + 2.2, 2.05], [-6.2, y + 4.4, 1.95], [-6.6, y + 6.6, 1.85], [-5.4, y + 8.6, 1.75], [-4.2, y + 10.2, 1.65]].map(([a, b, d]) => [a, b, Z + d]); hiloDe(v, p, 0.09, 40); puntadas_(m, p, 0.95, 0.95, 0.085); }
    // Las dos cuerdas, cactos, piedras y la bandera de hilo a cada lado.
    m.tubo([[-2.5, y + 5.2, Z + 0.1], [-2.7, y + 3.4, Z + 1.5], [-2.9, y + 1.5, Z + 3.0]], 0.045, CUERDA, { n: 5, tramos: 16 }); m.tubo([[2.5, y + 5.2, Z + 0.1], [2.8, y + 3.6, Z + 1.35], [3.4, y + 2.2, Z + 2.5]], 0.045, CUERDA, { n: 5, tramos: 16 }).esfera(0.1, MORADO_, { x: 3.4, y: y + 2.15, z: Z + 2.5, sy: 1.6, n: 8 });
    const cacto = (x, z, s) => { const Y = c.y(x, z), T_ = ['#3f7d4a', '#74b06a']; m.en({ x, y: Y, z, s }, () => { m.cil(0.3, 0.3, 2.3, T_, { y: 1.1, n: 9 }).esfera(0.3, T_[1], { y: 2.25, n: 9 }); for (const [a, b, l] of [[-1, 1.0, 0.9], [1, 1.35, 0.7]]) m.tubo([[0, b, 0], [a * 0.62, b + 0.04, 0], [a * 0.72, b + 0.3, 0], [a * 0.72, b + l, 0]], 0.2, T_[1], { n: 8, tramos: 12 }).esfera(0.2, T_[1], { x: a * 0.72, y: b + l, n: 8 }); m.esfera(0.13, '#ff8fb4', { y: 2.55, n: 7 }); }); };
    cacto(-10.4, 0.6, 1.25); cacto(10.7, -0.2, 1.4); cacto(-12.6, -1.8, 0.95); cacto(9.6, 3.4, 0.7);
    for (const [x, z, s] of [[-8.9, 1.8, 0.8], [8.9, 1.6, 0.9], [-9.8, 3.6, 0.5], [12.4, 1.2, 0.7], [11.6, 3.6, 0.45]]) m.pon(roca((s * 10) | 0), ['#b9622f', '#eaad6b'], { x, y: c.y(x, z) + s * 0.3, z, s, ry: x });
    for (const s of [-1, 1]) { const a = [s * 7.2, y + 8.3, Z + 0.8], b = [s * 13.6, c.y(s * 13.6, 1) + 3.7, 1]; m.cil(0.1, 0.08, 3.8, '#a9683a', { x: b[0], y: b[1] - 1.85, z: 1, n: 9 }).esfera(0.15, ORO_, { x: b[0], y: b[1], z: 1, n: 10 }); banderines(m, a, b, 0.8, 11, ['#2a8a60', '#f4e6c4', MORADO_, ORO_]); }
    for (const s of [-1, 1]) { m.cil(0.09, 0.07, 2.6, HIERRO_[0], { x: s * 8.7, y: y - 0.5 + 1.2, z: 2.0, n: 8 }).cil(0.3, 0.03, 0.62, ESMERALDA_[0], { x: s * 8.7, y: y - 0.5 + 3.2, z: 2.0, n: 6 }); v.cil(0.15, 0.22, 0.42, '#fff3d0', { x: s * 8.7, y: y - 0.5 + 2.7, z: 2.0, n: 6 }); c.hal(s * 8.7, y + 2.2, 2.0, 1.7); c.lamp(s * 7.6, y + 2.8, 2.6, 7); } c.lamp(0, y + 3.0, Z + 3.0, 7.5); c.lamp(-1.6, y + 7.4, Z + 4.0, 8.5); c.lamp(1.4, alto + 1.0, Z + 3.2, 7);
    for (const s of [-1, 1]) m.bloque(2.8, 0.5, 0.9, ['#b9622f', '#e39a58'], { x: s * 7.4, y: c.y(s * 7.4, 4.2) + 0.25, z: 4.2, r: 0.14 });
    c.oso('cartero', -1.9, Z + 2.75, { y: y + 0.1, alto: 2.5, ry: -0.35, t: 1.2, guarda: true, pose: { manos: [TOMA.pregon, null] } }); c.oso('osezno', 1.15, 2.7, { alto: 1.95, ry: -0.5, guarda: true, t: 1.6, pose: { manos: [TOMA.sube, TOMA.sube] } }); c.oso('osezna', 3.15, 3.5, { alto: 1.95, ry: -0.7, t: 1.2, pose: { saluda: 1, brazo: 0 } }); c.oso('musico', -5.0, 4.9, { alto: 2.55, ry: 0.4, t: 1.7 }); c.oso('tallador', 5.4, 5.0, { alto: 2.4, ry: -0.4, t: 1.3 });
    for (const [x, z] of [[13.4, -4.4], [-13.6, -4.6]]) P.maguey(h, x, c.y(x, z), z, 1.7, az, 0); for (const [x, z] of [[-11.4, 2.8], [12.8, 3.4], [-7.9, 5.4]]) P.maguey(h, x, c.y(x, z), z, 0.95, az, 0);
    luces(c, Array.from({ length: 9 }, (_, i) => { const a = PI * (0.1 + 0.8 * (i / 8)); return [-cos(a) * 5.3, y + sin(a) * 9.0, Z + 1.9]; }), 0.16, 0.34); luces(c, [[-1.7, alto + 2.6, Z + 0.4], [1.7, alto + 2.6, Z + 0.4]], 0.16, 0.32);
  },
};

// 8. La gran escalinata: la pirámide de siempre, hecha colcha. Cada escalón tiene dos retazos, uno a cada lado de las gradas, y nunca el mismo mundo dos veces juntas.
const MUNDOS_ = {
  arena: { de: ['#c9743f', '#eab06c'], canto: '#f4cf9c' }, hierro: { de: ['#2f423c', '#5a7067'], canto: '#7d948a' }, selva: { de: ['#2f6a3c', '#5fa552'], canto: '#8cc868' },
  nieve: { de: ['#8fbfdc', '#d9eefa'], canto: '#ffffff' }, isla: { de: ['#4a3f7a', '#8272bd'], canto: '#8cc265' }, capa: { de: ['#155239', '#2f9468'], canto: '#e9b95a' },
};
const COLCHA_ = [['arena', 'nieve'], ['hierro', 'selva'], ['nieve', 'isla'], ['selva', 'arena'], ['isla', 'hierro'], ['capa', 'capa']];
const escalinata = {
  ramal: [0, 5.0, 0], estorba: [[0, -3, 11.5], [-9, 3, 3.6], [9, 3, 3.6], [0, 4, 5], [-13.4, 1.2, 1.9], [13.6, 1.4, 2.2]], faroles: [[-15.5, 5.8], [15.5, 5.8]], arbol: [-14.4, 3.4], menos: { arbol: 0.8 },
  suelo: (x, z, y, H) => mezcla(y, H + 0.7, ovalo(x, z, 0, -2, 13.5, 8.6, 0.8, 1)),
  // La plaza, de losas grises con sus juntas de costura.
  tinte: (c, x, z, _y, { g }) => { const d = max(abs(x) / 10.8, abs(z - 0.8) / 5.4); if (z > 2.6) { const r = ((x + 40) * 0.5 + (floor(z * 0.8) % 2) * 0.5) % 1, q = (z * 0.8) % 1; c.lerp(CB.set(r < 0.05 || q < 0.07 ? '#f0e4c4' : ['#9aa79f', '#8b9a90', '#a8b3ac', '#94a298'][(floor((x + 40) * 0.5 + (floor(z * 0.8) % 2) * 0.5) * 3 + floor(z * 0.8)) & 3]), 0.92 * paso(1.02, 0.94, d + (g - 0.5) * 0.08)); } else c.lerp(CB.set('#8f9a86'), 0.5 * paso(1.2, 0.9, d)); },
  haz(c) {
    const { m, h, v, az, H } = c, y = H + 0.66, Z = -3.2, N = 6, A = 1.18, W0 = 19.5, D0 = 11.6, IN = 1.36, q = 0.32;
    const medio = (s, w, d, yy, a, t) => { const P = (i, j, k) => [s * (i ? w / 2 - (j ? q : 0) : 0), j ? a : 0, (k ? 1 : -1) * (d / 2 - (j ? q : 0))], pos = [], cara = (A_, B, C, D) => { for (const p of s > 0 ? [A_, B, C, A_, C, D] : [A_, C, B, A_, D, C]) pos.push(...p); }; cara(P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)); cara(P(1, 0, 1), P(1, 0, 0), P(1, 1, 0), P(1, 1, 1)); cara(P(1, 0, 0), P(0, 0, 0), P(0, 1, 0), P(1, 1, 0)); cara(P(0, 1, 1), P(1, 1, 1), P(1, 1, 0), P(0, 1, 0)); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); m.pon(g, t, { y: yy, z: Z }); };
    for (let i = 0; i < N; i++) for (const s of [-1, 1]) {
      const w = W0 - i * IN * 2, d = D0 - i * IN * 1.45, yy = y + i * A, cual = COLCHA_[i][s > 0 ? 1 : 0], M = MUNDOS_[cual], zf = (t) => Z + d / 2 - q * (t / (A - 0.2)); medio(s, w, d, yy, A - 0.2, M.de);
      m.bloque(w / 2 - 0.16, 0.26, d - 0.34, M.canto, { x: s * (w / 4 - 0.08), y: yy + A - 0.13, z: Z, r: 0.07 });
      const xs = (n, f) => { for (let k = 0; k < n; k++) f(s * mezcla(2.95, w / 2 - 0.7, n > 1 ? k / (n - 1) : 0.5), k); }, n = max(2, Math.round((w / 2 - 3) / 1.15));
      if (cual === 'arena') for (const [t, l] of [[0.22, '#b9622f'], [0.55, '#f4cf9c'], [0.78, '#d68747']]) m.caja(w / 2 - 0.5, 0.1, 0.08, l, { x: s * (w / 4 - 0.05), y: yy + t, z: zf(t) + 0.02, rx: -0.3 });
      if (cual === 'hierro') { xs(n, (x) => { m.esfera(0.07, '#c9d6cf', { x, y: yy + 0.84, z: zf(0.84) + 0.02, n: 7 }).bloque(0.5, 0.52, 0.08, ORO_, { x, y: yy + 0.42, z: zf(0.42), rx: -0.3, r: 0.05 }); v.bloque(0.34, 0.36, 0.08, '#ffc65c', { x, y: yy + 0.42, z: zf(0.42) + 0.05, rx: -0.3, r: 0.04 }); }); }
      if (cual === 'selva') xs(n * 2, (x, k) => follaje(h, x, yy + (k % 2 ? 0.3 : 0.72), zf(0.4) + 0.08, 0.3 + az() * 0.12, k % 3 ? ['#2f7a45', '#8fcf6a'] : ['#3a8a4a', '#f4a9c2'], k, true));
      if (cual === 'nieve') xs(n * 2 + 1, (x, k) => m.cil(0.09, 0.012, 0.34 + (k % 3) * 0.16, '#f4fbff', { x, y: yy + A - 0.42 - (k % 3) * 0.08, z: Z + d / 2 - 0.2, n: 6, rx: PI }));
      if (cual === 'isla') xs(n, (x, k) => { for (const [a, t] of [[-0.14, 0.34], [0.1, 0.56], [0.26, 0.28]]) { const g = new T.ConeGeometry(0.11, t * 1.5, 5); v.pon(g, deUn(g, k % 2 ? [2.4, 2.36, 2.86] : [2.2, 2.62, 2.88]), { x: x + a, y: yy + A - 0.02 + (i < 5 ? t * 0.6 : 0), z: Z + d / 2 - 0.42, rz: -a }); } });
      if (cual === 'capa') xs(3, (x) => m.tubo([[x, yy + 0.06, zf(0.06) + 0.04], [x, yy + 0.9, zf(0.9) + 0.04]], 0.12, '#3fae7c', { n: 6, tramos: 2 }));
      // El hilo cose cada retazo con el de abajo.
      if (i) { const p = [[s * 2.7, yy + 0.05, Z + d / 2 + 0.06], [s * (w / 2 - 0.05), yy + 0.05, Z + d / 2 + 0.06]]; hiloDe(v, p, 0.055, 2); puntadas_(m, p, 0.85, 0.5, 0.055); }
    }
    // Las gradas, con sus alfardas de hierro y oro y un farol de aguja en cada arranque.
    const top = y + N * A, zp = Z + D0 / 2 + 1.7, zt = Z + (D0 - (N - 1) * IN * 1.45) / 2 - 0.1, ne = 26; for (let i = 0; i < ne; i++) { const t = i / ne, yy = mezcla(y, top, (i + 1) / ne); m.bloque(3.7, (top - y) / ne + 0.3, 0.5, i % 2 ? '#efe4cc' : '#dccfae', { y: yy - (top - y) / ne / 2 - 0.15, z: mezcla(zp, zt, t) - 0.1, r: 0.04 }); }
    const l0 = hypot(zp - zt, top - y), an = Math.atan2(top - y, zp - zt), farol = (x, Y, z, s) => { m.torno([[0, 0], [0.5, 0], [0.5, 0.16], [0.24, 0.3], [0.2, 0.95], [0.42, 1.12], [0.42, 1.2], [0, 1.2]], HIERRO_, { x, y: Y, z, s, n: 8 }).cil(0.52, 0.02, 1.1, ESMERALDA_, { x, y: Y + 2.5 * s, z, s, n: 8 }).esfera(0.09, ORO_, { x, y: Y + 3.08 * s, z, s, n: 8 }); v.cil(0.26, 0.34, 0.76, '#ffe2ae', { x, y: Y + 1.58 * s, z, s, n: 8 }); c.hal(x, Y + 1.6 * s, z, 2.1 * s); c.lamp(x, Y + 1.9 * s, z + 0.8, 7 * s); };
    for (const s of [-1, 1]) { m.bloque(0.66, 0.95, l0 + 0.5, '#5b7168', { x: s * 2.2, y: (y + top) / 2 + 0.02, z: (zp + zt) / 2, rx: an, r: 0.08 }).bloque(0.16, 0.12, l0 + 0.4, ORO_, { x: s * 1.98, y: (y + top) / 2 + 0.42, z: (zp + zt) / 2 + 0.24, rx: an, r: 0.04 }); m.bloque(1.25, 1.25, 1.3, HIERRO_, { x: s * 2.35, y: y + 0.5, z: zp + 0.35, r: 0.1 }).bloque(1.45, 0.2, 1.5, ORO_, { x: s * 2.35, y: y + 1.2, z: zp + 0.35, r: 0.06 }); farol(s * 2.35, y + 1.28, zp + 0.35, 0.86); farol(s * 7.6, c.y(s * 7.6, 4.2) - 0.04, 4.2, 1.15); }
    // El templete: tres puertas con luz, cortina de tela verde y una aguja entre dos más chicas.
    const Zt = Z - 0.5; m.bloque(6.0, 0.3, 3.0, '#efe4cc', { y: top + 0.1, z: Zt, r: 0.06 }); for (const x of [-2.55, -0.95, 0.95, 2.55]) m.cil(0.3, 0.26, 1.95, HIERRO_, { x, y: top + 1.15, z: Zt + 1.0, n: 8 }).cil(0.36, 0.36, 0.14, ORO_, { x, y: top + 0.36, z: Zt + 1.0, n: 8 }).cil(0.36, 0.36, 0.14, ORO_, { x, y: top + 1.96, z: Zt + 1.0, n: 8 });
    m.bloque(5.8, 1.9, 1.5, '#41524d', { y: top + 1.15, z: Zt - 0.55, r: 0.06 }); for (const x of [-1.75, 0, 1.75]) { m.caja(1.0, 1.75, 0.1, '#1c2b29', { x, y: top + 1.05, z: Zt + 0.25 }); v.bloque(0.62, 1.1, 0.06, '#ffb84a', { x, y: top + 0.85, z: Zt + 0.32, r: 0.1 }); c.hal(x, top + 1.0, Zt + 1.3, 1.5); for (const s of [-1, 1]) m.bloque(0.26, 1.5, 0.12, ESMERALDA_, { x: x + s * 0.42, y: top + 1.12, z: Zt + 0.36, rz: s * 0.09, r: 0.05 }); }
    m.bloque(6.3, 0.34, 3.1, ORO_, { y: top + 2.22, z: Zt, r: 0.06 }); for (const [x, r, a] of [[0, 1.35, 3.6], [-2.1, 0.85, 2.2], [2.1, 0.85, 2.2]]) m.cil(r, 0.03, a, ESMERALDA_, { x, y: top + 2.4 + a / 2, z: Zt, n: 8 }).cil(r + 0.08, r + 0.08, 0.14, ORO_, { x, y: top + 2.46, z: Zt, n: 8 }).esfera(0.13, ORO_, { x, y: top + 2.45 + a, z: Zt, n: 8 });
    c.lamp(0, top + 1.3, Zt + 2.6, 6.5);
    for (const s of [-1, 1]) { m.cil(0.09, 0.07, 4.4, '#5b7168', { x: s * 3.75, y: top - 2 * A + 2.1, z: Z + 0.9, n: 9 }).esfera(0.15, ORO_, { x: s * 3.75, y: top - 2 * A + 4.35, z: Z + 0.9, n: 10 }); lamina(m, 12, 6, (u, w) => [s * 3.75 + 0.06 + u * 1.9 - 0.3 * (1 - abs(w - 0.5) * 2) * paso(0.6, 1, u), top - 2 * A + 4.15 - w * 1.15 - u * 0.1, Z + 0.9 + sin(u * 6 + s) * 0.16 * u], '#ff8420', 0.03); }
    // La gente: unos suben, otra señala, y el guía explica.
    const esc = (t) => [mezcla(y, top, t) + 0.02, mezcla(zp, zt, t) + 0.1]; { const [a, b] = esc(0.34); c.oso('osezno', -0.8, b, { y: a, alto: 1.95, ry: PI - 0.35, t: 1.1, guarda: true }); const [a2, b2] = esc(0.62); c.oso('dama', 0.75, b2, { y: a2, alto: 2.3, ry: 0.15, t: 2, pose: { saluda: 1, brazo: 0 } }); }
    c.oso('astronomo', -5.0, 4.1, { alto: 2.6, ry: 0.5, t: 1.3, pose: { manos: [null, TOMA.senala] } }); c.oso('osezna', -3.6, 4.7, { alto: 1.95, ry: PI + 0.5, t: 1.8 }); c.oso('sombrerero', 4.75, 4.0, { alto: 2.6, ry: -0.5, guarda: true, t: 1.2 }); c.oso('forastera', 6.35, 5.3, { alto: 2.5, ry: -1.1, t: 2.4 }); c.animal('venado', -11.4, 2.2, { alto: 2.1, ry: 0.5 }); c.animal('cria', -10.3, 3.1, { alto: 1.3, ry: 0.7 });
    P.guineo(h, -12.6, c.y(-12.6, -1.6), -1.6, 1.5, az); P.guineo(h, 13.0, c.y(13, -2), -2, 1.5, az); P.arbol(h, 12.2, c.y(12.2, -4.8), -4.8, 1.7, az); P.arbol(h, -11.9, c.y(-11.9, -5.2), -5.2, 1.6, az); for (const [x, z] of [[-10.6, 3.9], [10.8, 3.2], [-9.4, 5.6], [10.0, 5.4], [-12.6, 4.4]]) P.maguey(h, x, c.y(x, z), z, 0.95, az, 0);
    for (const s of [-1, 1]) luces(c, [[s * 2.7, y + 1.6, zp + 0.4], [s * 2.4, mezcla(y, top, 0.5) + 1.2, (zp + zt) / 2 + 0.3], [s * 2.3, top + 0.7, zt + 0.3]], 0.35, 0.36); luces(c, [[-3.0, top + 2.2, Zt + 1.62], [0, top + 2.2, Zt + 1.62], [3.0, top + 2.2, Zt + 1.62]], 0.16, 0.3); for (const [i, w] of [[2, 14.4], [4, 9]]) luces(c, Array.from({ length: 7 }, (_, k) => [-w / 2 + k * w / 6, y + i * A + 0.02, Z + (D0 - i * IN * 1.45) / 2 + 0.16]).filter(([x]) => abs(x) > 2.6), 0.1, 0.4);
  },
};
