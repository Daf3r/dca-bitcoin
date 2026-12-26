// ── Las paradas propias de la ceiba: descanso, oficio y viaje. Este texto entra en lago.js, después de los pasos de remiendo-paradas.js (anda_, gira_, suela_, conTu) y de las manos de volcan-paradas.js (ruta_, toma_, enMano_, granos_, pieza_, estaca_). ──
// Cada parada lleva `gesto(w, c)`: qué hace «Tú» a los `w` segundos de haber llegado. Las otras tres están en ceiba-paradas-b.js, y los dos hitos, en ceiba-hitos.js.
const COR_ = ['#6f5b46', '#b9a588', '#e6d9bf'].map((t) => new T.Color(t)), MUS_ = ['#5f8436', '#9db64e'].map((t) => new T.Color(t)), ANIL_ = '#2f56a8', ACHO_ = '#e8644a', MAIZ_ = '#f4b63e', NATU_ = '#fff4de', KC_ = new T.Color();
/** Una raíz de ceiba: un tubo con pliegues largos, corteza clara y musgo en lo que mira al cielo. `r(t)`: el grueso. */
function raizC_(m, pts, r, { n = 30, tramos = 50, semi = 1, musgo = 1, surco = 0.2 } = {}) {
  const cr = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)), false, 'centripetal'), L = cr.getLength(), fr = cr.computeFrenetFrames(tramos), nn = n + 1, P0 = new Float32Array((tramos + 1) * nn * 3), C0 = new Float32Array(P0.length), ix = [], q = new T.Vector3(), GR = [];
  for (let i = 0; i <= tramos; i++) {
    const t = i / tramos, R = typeof r === 'function' ? r(t) : r; cr.getPointAt(t, q);
    for (let j = 0; j <= n; j++) {
      const a = (j / n) * 2 * PI, ca = cos(a), sa = sin(a), s = t * L, ve = ruido(ca * 1.7 + semi * 3.1, sa * 1.7 + s * 0.16), gi = a + (ruido(s * 0.22 + semi, 2) - 0.5) * 2.6, g = (0.5 + 0.5 * cos(gi * 5)) ** 0.6 * (0.75 + 0.25 * cos(gi * 3 + 1.3 + s * 0.2)), k = 1 + surco * (g - 0.55) * 1.2 + surco * (ve - 0.5) * 1.3, N = fr.normals[i], B = fr.binormals[i], o = (i * nn + j) * 3;
      P0[o] = q.x + (N.x * ca + B.x * sa) * R * k; P0[o + 1] = q.y + (N.y * ca + B.y * sa) * R * k; P0[o + 2] = q.z + (N.z * ca + B.z * sa) * R * k; GR.push([g, ve, s, ca, sa]);
      if (i < tramos && j < n) { const b = i * nn + j; ix.push(b, b + 1, b + nn, b + nn, b + 1, b + nn + 1); }
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P0, 3)); g.setIndex(ix); g.computeVertexNormals(); const N0 = g.attributes.normal;
  // ¿Quedó del revés? Se mira en el primer punto.
  { cr.getPointAt(0, q); let d = 0; for (let j = 0; j < n; j++) d += (P0[j * 3] - q.x) * N0.getX(j) + (P0[j * 3 + 1] - q.y) * N0.getY(j) + (P0[j * 3 + 2] - q.z) * N0.getZ(j); if (d < 0) { for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; g.setIndex(ix); g.computeVertexNormals(); } }
  for (let i = 0; i <= tramos; i++) { const a = i * nn, b = a + n, x = N0.getX(a) + N0.getX(b), y = N0.getY(a) + N0.getY(b), z = N0.getZ(a) + N0.getZ(b), l = hypot(x, y, z) || 1; N0.setXYZ(a, x / l, y / l, z / l); N0.setXYZ(b, x / l, y / l, z / l); }
  GR.forEach(([g1, ve, s, ca, sa], i) => { const fi = ruido(ca * 5.2 + semi * 5, sa * 5.2 + s * 0.5); KC_.copy(COR_[0]).lerp(COR_[1], paso(0.22, 0.62, g1 * 0.72 + (fi - 0.5) * 0.5 + 0.1)).lerp(COR_[2], 0.75 * paso(0.52, 0.86, fi * 0.6 + g1 * 0.4)).multiplyScalar(0.86 + 0.24 * ve); const mu = musgo * paso(0.42, 0.72, N0.getY(i) + (ruido(ca * 2 + s * 0.6, sa * 2 + semi) - 0.5) * 0.7); if (mu > 0) KC_.lerp(CB.copy(MUS_[0]).lerp(MUS_[1], ruido(s * 1.7, ca * 3)), 0.9 * mu); KC_.toArray(C0, i * 3); });
  m.pon(g, C0); return cr;
}
/** Una mota de algodón: copos redondos de tamaños distintos, con la panza en sombra. */
const mota_ = (m, x, y, z, s, k = 0) => { for (const [a, b, c, r] of [[0, 0, 0, 0.52], [0.42, -0.06, 0.12, 0.36], [-0.42, -0.04, 0.14, 0.38], [0.1, 0.28, 0.1, 0.35], [-0.14, 0.08, 0.4, 0.34], [0.24, -0.12, 0.38, 0.28]]) m.pon(COPO_, ['#e3d8cf', '#ffffff'], { x: x + (k % 2 ? -a : a) * s, y: y + b * s, z: z + c * s, sx: r * s, sy: r * s * 0.88, sz: r * s }); };
const COPO_ = new T.SphereGeometry(1, 10, 7);
/** Copos que se sueltan: suben un poco, flotan y bajan despacio. [segundo, [x, y, z], [vx, vy, vz], tamaño]. Una sola malla. */
function copos_(c, lista, vida = 5.2) {
  const q = new Modelo(); mota_(q, 0, 0, 0, 1); const o = c.extra(new T.InstancedMesh(q.geometria(), c.obra, lista.length)), M = new T.Matrix4(), R = new T.Matrix4(), E = new T.Euler(); o.frustumCulled = false; o.castShadow = false;
  c.vive((w) => { lista.forEach(([t0, p, v, s = 0.3], i) => { const a = w - t0; if (a <= 0 || a >= vida) { M.makeScale(0, 0, 0); o.setMatrixAt(i, M); return; } const f = (1 - Math.exp(-2.2 * a)) / 2.2, e = s * paso(0, 0.18, a) * (1 - paso(vida - 1.0, vida, a)), y = max(c.y(p[0] + v[0] * f, p[2] + v[2] * f) + 0.1, p[1] + v[1] * f - 0.34 * a * paso(0.2, 1.4, a)); E.set(0.5 * sin(a * 1.3 + i), a * 0.6 + i, 0.4 * sin(a * 1.1 + i * 2)); M.makeTranslation(p[0] + v[0] * f + 0.22 * sin(a * 1.5 + i * 1.7), y, p[2] + v[2] * f).multiply(R.makeRotationFromEuler(E)).multiply(R.makeScale(e, e, e)); o.setMatrixAt(i, M); }); o.instanceMatrix.needsUpdate = true; });
  return o;
}
/** Un hongo de repisa pegado a una raíz: mira hacia `ry`. */
const hongo_ = (m, x, y, z, ry, s, k = 0) => m.en({ x, y, z, ry, s }, () => { m.pon(new T.SphereGeometry(1, 16, 5, 0, 2 * PI, 0, PI / 2), [['#b85f34', '#f0b069'], ['#c9803f', '#f6cf8d']][k % 2], { sx: 1, sy: 0.34, sz: 0.72 }).pon(new T.CylinderGeometry(1, 0.6, 0.2, 16), '#fbe7c6', { y: -0.1, sx: 0.97, sz: 0.7 }); });
/** Un bejuco con hojas que cuelga de `[x, y, z]`, de largo `L`. */
function bejuco_(m, h, x, y, z, L, az) { m.tubo([[x, y, z], [x + 0.08, y - L * 0.4, z + 0.06], [x - 0.05, y - L * 0.75, z + 0.03], [x + 0.03, y - L, z]], (t) => 0.045 - 0.02 * t, '#5b7f3a', { n: 5, tramos: 10 }); for (let i = 0; i < L * 2.6; i++) h.pon(HOJITA_, i % 2 ? ['#4f8f3f', '#8fce5f'] : ['#3f8a4a', '#a7da70'], { x: x + (i % 2 ? 0.15 : -0.13), y: y - 0.25 - i * 0.37, z: z + 0.07, sx: 0.2, sy: 0.12, sz: 0.06, rz: i % 2 ? 0.5 : -0.5, ry: az() - 0.5 }); }
const HOJITA_ = new T.SphereGeometry(1, 7, 5);
/** Una vaina de ceiba abierta: cinco gajos que miran a `+z`. `alto(a)`, lo que sube cada gajo; `ancho(a)`, lo que se abre. */
function vaina_(m, { alto, ancho, n = 5, gira = 0, s = 1 }) {
  for (let i = 0; i < n; i++) {
    const a = gira + (i / n) * 2 * PI, H = alto(a), W = ancho(a), P = (u, v, e) => { const w = (1.12 * sin(PI * min(1, 0.1 + v * 0.9)) ** 0.75 + 0.02) * (0.55 + W * 0.28), b = (u - 0.5) * 2, rad = W * sin(min(1, v * 1.15) * PI / 2) ** 0.85 * (1 - 0.2 * paso(0.7, 1, v)) - 0.32 * b * b * w + e, x = b * w; return [(sin(a) * rad + cos(a) * x) * s, (H * v ** 1.55 - 0.05) * s, (cos(a) * rad - sin(a) * x) * s]; };
    lamina(m, 8, 12, (u, v) => P(u, v, 0), (_u, v) => (v > 0.9 ? '#e8c58c' : v > 0.45 ? '#dcb67c' : '#c99c60'), 0.02); lamina(m, 8, 12, (u, v) => P(1 - u, v, 0.07), (u, v) => (abs(u - 0.5) < 0.07 ? '#5f3b20' : v > 0.7 ? '#9a6a3c' : '#7d5029'), 0.03);
  }
}
/** Lo que se ve por todo el prado de este mapa: copos en la grama. */
const coposEnElPasto_ = (c, l) => l.forEach(([x, z, s], i) => mota_(c.m, x, c.y(x, z) + s * 0.24, z, s, i));

// A. La cuna de algodón: una vaina de ceiba abierta, colgada de una raíz en arco. «Tú» se deja caer de espaldas en el algodón, saltan los copos y la cuna lo mece.
const CUNA_ = { x: 0.1, y: 6.55, z: 0.5, cuelga: 6.05, asiento: 0.86 };
const PANZA_ = { en: [9, 37, 31], dedos: [-0.9, 0.12, 0.3], palma: [0, -0.2, -1], polo: [38, 22, 2] }, ABIERTO_ = { en: [50, 52, 12], dedos: [0.9, 0.25, 0.35], palma: [0, -0.9, 0.3], polo: [40, 30, -6] };
/** La ruta, sin giros de golpe: antes de cada tramo ya mira hacia donde va a salir. */
const rutaC_ = (w, tr) => { const a = ruta_(w, tr), s = tr.find(([t0], i) => i && w < t0 && w > t0 - 0.62); return s ? { ...a, ry: ruta_(s[0] + 1e-4, [s]).ry } : a; };
const cuna = {
  vista: [0, 7.6], faroles: [[-7.9, 5.8], [7.9, 5.8]], arbol: [-8.0, 2.6], menos: { arbol: 0.4 }, estorba: [[0, 0.4, 5.4], [-5.6, 1.4, 2.6], [5.8, 0.6, 2.8], [0, 3.6, 3]],
  ida: [[0, 8.7], [-0.3, 6.6], [0.1, 4.0]], vuelta: [[0.1, 3.9], [-0.3, 6.6], [0, 8.7]], fin: Math.atan2(0.4, -2.6),
  /** Cuánto se mece la cuna, en radianes: el golpe al sentarse y después, un vaivén. */
  mece: (w) => { const a = w - 3.35, s = max(0, a); return a <= 0 ? 0.008 * sin(w * 1.1) : (0.085 * sin(s * 1.36) * (0.75 + 0.6 * Math.exp(-s * 0.5))) * paso(0, 0.5, s) * (1 - paso(12.0, 13.6, w)); },
  gesto(w, c) {
    const a = rutaC_(w, [[0.2, 1.7, cuna.ida], [15.0, 16.5, cuna.vuelta]]), K = CUNA_, cae = tope((w - 2.7) / 0.8), sale = tope((w - 13.6) / 0.8), k = cae * cae * (3 - 2 * cae) * (1 - sale * sale * (3 - 2 * sale)), th = cuna.mece(w) * k, y0 = suela_(c, 0.1, 3.95), s0 = c.y(K.x, K.z) + K.asiento, hunde = 0.1 * sin(PI * paso(3.3, 4.0, w)), X = K.x, Y = s0 - hunde, dy = Y - K.y, sue = paso(5.0, 5.7, w) * (1 - paso(12.5, 13.0, w)), ab = paso(2.9, 3.2, w) * (1 - paso(3.9, 4.7, w)), pan = paso(3.9, 4.7, w) * (1 - paso(13.1, 13.6, w)), oh = paso(14.3, 14.5, w) * (1 - paso(14.8, 15.0, w));
    return { x: mezcla(a.x, X - dy * sin(th), k), z: mezcla(a.z, K.z + 0.42, k), y: mezcla(y0, K.y + dy * cos(th), k) + 0.55 * sin(PI * (w < 8 ? cae : sale)), ry: w < 1.7 ? gira_(0.55, a.ry, paso(0, 0.62, w)) : w < 14.7 ? gira_(cuna.fin, 0, paso(1.65, 2.4, w)) : gira_(0, a.ry, paso(14.7, 15.2, w)), rx: -0.4 * k, rz: th, k, pose: { anda: a.anda, zanco: a.zanco, sienta: k, patalea: 0.5 * ab, duerme: sue, ladea: 0.2 * sue, baja: 0.5 * k + 0.35 * sue, manos: ab + pan > 0.02 ? [0, 1].map(() => ({ capas: [[[ABIERTO_, PANZA_, paso(3.9, 4.7, w)], max(ab, pan)]] })) : undefined, saluda: oh, brazo: 0 } };
  },
  haz(c) {
    const { m, v, h, az } = c, K = CUNA_, y0 = c.y(K.x, K.z);
    // La raíz en arco, con otra más delgada que se le enrosca, y los pies que se abren en el suelo.
    const Y = (x, z) => c.y(x, z), A = [[-7.0, Y(-7, 1.9) - 0.5, 1.9], [-6.1, 2.5, 1.1], [-4.4, 5.1, 0.5], [-1.6, 6.75, 0.2], [1.6, 6.95, 0.1], [4.4, 5.5, 0.0], [6.0, 2.8, -0.3], [6.9, Y(6.9, -0.4) - 0.5, -0.4]];
    const cr = raizC_(m, A, (t) => 0.62 + 0.75 * abs(t - 0.5) ** 1.6 * 2.4, { semi: 3, tramos: 54 }); void cr;
    raizC_(m, [[-7.9, Y(-7.9, 0.2) - 0.4, 0.2], [-6.6, 2.2, 0.0], [-5.0, 4.4, 1.0], [-3.0, 6.7, 0.9], [-0.6, 7.6, -0.2], [2.2, 7.3, -0.6], [4.6, 5.9, 0.6], [6.7, 2.7, 0.7], [8.0, Y(8, 1.2) - 0.4, 1.2]], (t) => 0.24 + 0.36 * abs(t - 0.5) * 2, { semi: 8, tramos: 54, n: 20 });
    for (const [a, b, r] of [[[-7.0, 1.9], [-9.4, 4.0], 0.66], [[-6.8, 1.9], [-4.7, 4.5], 0.56], [[6.9, -0.4], [9.2, 1.7], 0.66], [[6.7, -0.2], [5.0, 2.7], 0.5], [[6.9, -0.4], [7.3, 2.6], 0.5]]) raizC_(m, [[a[0] * 0.87, Y(...a) + 2.3, a[1] * 0.6], [mezcla(a[0], b[0], 0.3), Y(...a) + 0.75, mezcla(a[1], b[1], 0.35)], [mezcla(a[0], b[0], 0.7), Y(...b) + 0.2, mezcla(a[1], b[1], 0.72)], [b[0], Y(...b) - 0.42, b[1]]], (t) => r * (1 - 0.7 * t), { semi: r * 9, tramos: 16, n: 18 });
    for (const [x, y, z, s, k] of [[-5.85, 3.0, 1.95, 0.62, 0], [-5.5, 3.7, 1.75, 0.46, 1], [-6.3, 2.1, 2.15, 0.44, 0], [6.1, 2.5, 0.75, 0.56, 1], [5.75, 3.4, 0.7, 0.42, 0]]) hongo_(m, x, y, z, 0, s, k);
    for (const [x, y, z, L] of [[-3.7, 5.3, 0.6, 1.9], [-2.7, 6.0, 0.5, 1.2], [3.5, 5.7, 0.4, 1.4], [4.7, 4.6, 0.4, 1.7], [-4.7, 4.3, 0.9, 1.0]]) bejuco_(m, h, x, y, z, L, az);
    // La cuna: la vaina con su algodón, y los tres bejucos trenzados de los que cuelga. Todo gira alrededor de la raíz.
    const G2 = new T.Group(); c.G.add(G2); G2.position.set(K.x, K.y, K.z); const q = new Modelo(), ba = y0 + 0.34 - K.y, atras = (a) => 0.5 - 0.5 * cos(a);
    q.en({ y: ba }, () => {
      vaina_(q, { gira: PI / 5, alto: (a) => 1.25 + 3.3 * atras(a) ** 1.2, ancho: (a) => 2.75 - 0.75 * atras(a) });
      for (const [x, y, z, s, k] of [[0, 0.62, 0.35, 1.3, 0], [-1.1, 0.95, 0.55, 1.15, 1], [1.12, 0.97, 0.5, 1.15, 0], [-0.95, 0.8, 1.15, 0.8, 0], [0.95, 0.8, 1.17, 0.8, 1], [0, 0.7, 1.35, 0.78, 0], [-1.05, 1.65, -0.2, 1.15, 0], [1.08, 1.7, -0.25, 1.15, 1], [0, 1.35, -0.6, 1.6, 1], [-0.6, 2.25, -0.62, 1.2, 1], [0.64, 2.3, -0.64, 1.2, 0], [0.02, 3.0, -0.7, 1.1, 0]]) mota_(q, x, y, z, s, k);
    });
    for (const [x, y, z] of [[-1.5, 2.5, -0.15], [1.5, 2.5, -0.15], [0, 3.95, -1.2]]) for (const d of [0, 1]) q.tubo(Array.from({ length: 9 }, (_, i) => { const t = i / 8, g = t * 9 + d * PI; return [x * (1 - t) + 0.05 * cos(g), mezcla(ba + y, 0.1, t), z * (1 - t) + 0.05 * sin(g)]; }), 0.05, d ? '#c9a566' : '#e6cf9c', { n: 5, tramos: 22 });
    q.pon(new T.TorusGeometry(0.72, 0.1, 6, 20), '#e6cf9c', { y: 0.3, ry: PI / 2, sx: 1, sy: 1.06 }).pon(new T.TorusGeometry(0.72, 0.09, 6, 20), '#c9a566', { x: 0.17, y: 0.3, ry: PI / 2, sx: 1, sy: 1.06 });
    const o = new T.Mesh(q.geometria(), c.obra); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; G2.add(o); c.vive((w) => { G2.rotation.z = cuna.mece(w); });
    // Las vainas chicas: dos cerradas a medias que de noche alumbran, y una donde duerme la osezna.
    const chica = (x, z, L, s, dentro) => { const yy = c.y(x, z), al = { [-4.2]: 5.0, 3.6: 5.45 }[x] ?? 5.2, y1 = al - L; m.tubo([[x, al, z - 0.1], [x + 0.03, al - L * 0.5, z], [x, y1 + 2.2 * s, z]], 0.045, '#c9a566', { n: 5, tramos: 8 }); void yy; m.en({ x, y: y1, z, s }, () => { vaina_(m, { gira: PI / 5, alto: (a) => 1.3 + 1.7 * atras(a), ancho: (a) => 1.35 - 0.4 * atras(a) }); if (dentro) for (const [a, b, d, e, k] of [[0, 0.5, 0.1, 1.6, 0], [-0.6, 0.85, 0.5, 0.9, 1], [0.6, 0.85, 0.5, 0.9, 0], [0, 1.6, -0.5, 1.2, 1]]) mota_(m, a, b, d, e, k); }); if (dentro) { v.esfera(0.26 * s, '#fff0cf', { x, y: y1 + 1.05 * s, z: z + 0.75 * s, n: 10 }); c.hal(x, y1 + 1.1 * s, z + 1.0, 1.7); } };
    chica(-4.2, 0.9, 2.5, 0.5, true); chica(3.55, 0.6, 1.9, 0.42, true);
    { const x = 5.0, z = 3.7, y = c.y(x, z); m.en({ x, y: y - 0.06, z, ry: -0.35 }, () => { vaina_(m, { gira: PI / 5, s: 0.82, alto: (a) => 0.95 + 1.9 * atras(a), ancho: (a) => 2.05 - 0.45 * atras(a) }); for (const [a, b, d, e, k] of [[0, 0.5, 0.2, 1.2, 0], [-0.8, 0.72, 0.3, 0.9, 1], [0.8, 0.72, 0.3, 0.9, 0], [0, 0.66, 0.9, 0.8, 1], [-0.45, 0.7, 0.75, 0.7, 0], [0.45, 0.7, 0.75, 0.7, 1], [0, 1.25, -0.6, 1.3, 0]]) mota_(m, a, b, d, e, k); }); c.oso('osezna', x, z - 0.05, { alto: 1.9, y: y - 0.02, ry: -0.35, guarda: true, t: 1.6, pose: { duerme: 1, ladea: 0.24, baja: 0.7, manos: [PANZA_, PANZA_] } }); }
    // Los copos: el golpe al sentarse, y alguno que se suelta mientras duerme.
    copos_(c, Array.from({ length: 26 }, (_, i) => { const a = az() * 2 * PI, r = 0.6 + az() * 0.9, f = i < 18; return [f ? 3.28 + az() * 0.16 : 6 + (i - 18) * 0.9, [K.x + cos(a) * r, y0 + 1.5 + az() * 0.7, K.z + 0.5 + sin(a) * r * 0.7], [cos(a) * (1.4 + az() * 2.4), f ? 2.6 + az() * 3.4 : 1.2, sin(a) * 1.4 + 0.7], 0.2 + az() * 0.26]; }));
    conTu(c, (w) => cuna.gesto(w, c));
    coposEnElPasto_(c, [[-3.1, 4.7, 0.42], [-2.5, 5.2, 0.26], [2.6, 4.6, 0.36], [-4.6, 5.0, 0.3], [6.9, 4.6, 0.34], [-6.9, 5.2, 0.28], [1.5, 5.4, 0.24]]);
    for (const [x, z, s] of [[-7.0, 4.4, 0.9], [7.3, 2.6, 1.0], [-3.8, -2.2, 1.1], [3.4, -2.6, 1.0], [-8.2, -0.8, 1.0]]) P.helecho(h, x, c.y(x, z), z, s, az);
    estaca_(c, -3.3, 3.9, 2.1); c.hal(K.x, y0 + 1.6, K.z + 1.9, 2.2); c.lamp(-2.4, 3.0, 5.0, 6.5); c.lamp(3.4, 3.0, 4.6, 6.5); c.lamp(0.2, 4.4, 3.6, 7.5);
  },
};

/** Una tela de `an` × `al`, de `nx` × `ny` cuadros. `en(u, v)`: dónde va cada punto; `tono(u, v)`: su color. Devuelve la malla y cómo ponerla al día. */
function telaC_(c, nx, ny, en, tono) {
  const g = new T.PlaneGeometry(1, 1, nx, ny), p = g.attributes.position, C1 = new Float32Array(p.count * 3), UV = Array.from({ length: p.count }, (_, i) => [p.getX(i) + 0.5, 0.5 - p.getY(i)]), K = new T.Color(); g.setAttribute('color', new T.BufferAttribute(C1, 3)); g.setAttribute('hueso', new T.BufferAttribute(new Float32Array(p.count), 1));
  const d = g.clone(), ix = d.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; const mallas = [g, d].map((q) => { const o = c.extra(new T.Mesh(q, c.obra)); o.castShadow = q === g; o.receiveShadow = true; o.frustumCulled = false; return o; });
  const pinta = (f) => { UV.forEach(([u, v], i) => { K.set(f(u, v)).toArray(C1, i * 3); d.attributes.color.array.set(C1.subarray(i * 3, i * 3 + 3), i * 3); }); g.attributes.color.needsUpdate = d.attributes.color.needsUpdate = true; }, mueve = (f) => { UV.forEach(([u, v], i) => { const [x, y, z] = f(u, v); p.setXYZ(i, x, y, z); d.attributes.position.setXYZ(i, x, y, z - 0.015); }); p.needsUpdate = d.attributes.position.needsUpdate = true; g.computeVertexNormals(); d.computeVertexNormals(); };
  pinta(tono); mueve(en); return { mallas, pinta, mueve };
}
/** El dibujo que dejan las amarras: un sol de ceiba en medio y una cenefa. 1 donde el añil no entra. */
const amarra_ = (u, v, k = 0) => { const x = (u - 0.5) * 1.42, y = v - 0.5, a = Math.atan2(y, x), d = hypot(x, y), pe = 0.235 + 0.05 * cos(a * (k ? 6 : 8)), sol = paso(0.03, 0.012, abs(d - pe)) + paso(0.075, 0.055, d) + paso(0.028, 0.012, abs(d - 0.135)), ce = min(v, 1 - v), fr = paso(0.03, 0.015, abs(ce - 0.07)) * (0.5 + 0.5 * paso(-0.3, 0.3, cos(u * 48))); return min(1, sol + fr); };

// B. La pila que despierta el azul. El añil no es azul en el agua: la tela entra blanca, sale verde y se vuelve azul en el aire, delante de quien la sostiene. Donde iba amarrada queda blanca.
const PILA_ = { x: -1.0, z: 2.35, rx: 1.95, rz: 0.98, alto: 0.78, agua: 0.66 }, TINTE_ = { x: -1.0, z: 0.55 }, VARAL_ = { x0: 3.3, x1: 8.3, z: 1.62, y: 1.86, mio: 4.4 };
const VARA0_ = toma_([28, 45, 34], [1, 0, 0], [0, 0.05, 1], [42, 24, 4]), VARA1_ = toma_([28, 31, 39], [1, 0, 0], [0, -0.2, 1], [42, 22, 6]), VARA2_ = toma_([28, 54, 32], [1, 0, 0], [0, 0.25, 1], [44, 32, 4]);
const pila = {
  vista: [0, 7.6], faroles: [[-7.9, 5.8], [7.9, 5.8]], arbol: [-8.0, 1.6], menos: { arbol: 0.4 }, estorba: [[-1, 1.9, 4.4], [5.4, 1.4, 3], [-5.6, 1.6, 2.6], [0, -1.8, 4.4], [1.6, 4.2, 2]],
  suelo: (x, z, y) => mezcla(y, 0.42, ovalo(x, z, 0.4, 0.6, 8.0, 4.4, 0.86, 1)),
  tinte: (c, x, z, _y, { g, n }) => { const k = ovalo(x, z, 0.2, 1.4, 6.6, 3.3, 0.8, 1); if (k > 0) c.lerp(CB.set(g > 0.6 ? '#d9b886' : n > 0.55 ? '#c9a470' : '#bd9661'), 0.85 * k); const d = hypot((x - PILA_.x) / 2.5, (z - PILA_.z - 0.2) / 1.5) + (n - 0.5) * 0.5; if (d < 1.1) c.lerp(CB.set('#5a6f9c'), 0.5 * paso(1.1, 0.8, d)); },
  ida: [[0, 8.7], [2.7, 6.9], [3.1, 4.4], [2.45, 2.7], [1.8, 1.25], [0.4, 0.6], [TINTE_.x, TINTE_.z]], lleva: [[TINTE_.x, TINTE_.z], [0.6, 0.55], [2.2, 0.75], [VARAL_.mio, 0.42]], vuelta: [[VARAL_.mio, 0.42], [2.9, 0.55], [2.3, 1.5], [2.5, 2.9], [3.1, 4.6], [2.4, 7.2], [0, 8.7]],
  fin: 0,
  gesto(w) {
    const a = rutaC_(w, [[0.2, 3.1, pila.ida], [10.7, 12.6, pila.lleva], [15.2, 17.6, pila.vuelta]]), coge = paso(3.4, 3.9, w), suelta = paso(13.3, 13.8, w), mano = coge * (1 - suelta), mete = max(paso(4.3, 5.0, w) * (1 - paso(5.35, 5.75, w)), paso(5.8, 6.2, w) * (1 - paso(6.45, 7.15, w))), alza = paso(10.0, 10.7, w), oh = paso(14.0, 14.3, w) * (1 - paso(14.9, 15.2, w)), ve = paso(7.2, 7.8, w) * (1 - paso(10.0, 10.6, w));
    return { x: a.x, z: a.z, ry: w < 3.1 ? gira_(0.55, a.ry, paso(0, 0.62, w)) : w < 10.6 ? gira_(pila.finA, 0, paso(3.0, 3.6, w)) : w < 12.6 ? gira_(0, a.ry, paso(10.6, 11.15, w) * (1 - paso(12.1, 12.6, w)) * 0.8) : w < 15.1 ? 0 : gira_(0, a.ry, paso(15.1, 15.5, w)), rx: 0.17 * mete, mano, mete, azul: tope((w - 7.0) / 3.2), moja: paso(4.6, 5.05, w), colgada: suelta, alza, pose: { anda: a.anda, zanco: a.zanco, baja: 0.85 * mete + 0.62 * ve + 0.3 * paso(12.2, 12.8, w) * (1 - suelta), ladea: 0.12 * ve * sin(w * 1.6), mece: 0, manos: mano > 0.01 ? [0, 1].map(() => ({ capas: [[[VARA0_, VARA1_, mete], mano * (1 - alza)], [VARA2_, mano * alza]] })) : undefined, saluda: oh, brazo: 0, brinca: oh > 0.95 ? tope((w - 14.3) / 0.55) : 0 } };
  },
  finA: Math.atan2(TINTE_.x - 0.4, TINTE_.z - 0.6),
  haz(c) {
    const { m, v, h, az } = c, Q = PILA_, y0 = c.y(Q.x, Q.z), VP = c.y(VARAL_.mio, VARAL_.z);
    // La pila: una canoa labrada en un tronco de ceiba, con dos aros de bejuco y sus calzas.
    m.torno([[0, 0.02], [0.74, 0.0], [0.93, 0.16], [1.04, 0.62], [1.08, Q.alto - 0.03], [1.04, Q.alto], [0.94, Q.alto], [0.9, Q.alto - 0.06], [0.88, 0.45], [0, 0.4]], ['#7d5835', '#d2a368'], { x: Q.x, y: y0, z: Q.z, sx: Q.rx, sz: Q.rz, n: 36 });
    for (const [b, r] of [[0.24, 0.98], [0.56, 1.045]]) m.pon(new T.TorusGeometry(1, 0.035, 5, 44).rotateX(PI / 2), CUERDA, { x: Q.x, y: y0 + b, z: Q.z, sx: Q.rx * r, sz: Q.rz * r, sy: 1.4 }); for (const x of [-1.2, 1.2]) m.bloque(0.5, 0.24, 1.9, MADO, { x: Q.x + x, y: y0 + 0.02, z: Q.z, r: 0.06 });
    // El tinte: verde por debajo y, encima, la nata azul que se junta en la orilla. Se mueve cuando entra la tela.
    const NR = 7, NA = 34, gt = new T.BufferGeometry(), pt = new Float32Array((NR + 1) * (NA + 1) * 3), qt = new Float32Array(pt.length), it = [], K = new T.Color(); for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) { const a = (j / NA) * 2 * PI, r = i / NR, n = ruido(cos(a) * r * 2.6 + 4, sin(a) * r * 2.6), b = paso(0.62, 0.92, r + (n - 0.5) * 0.5); K.set('#a3b23f').lerp(CB.set('#7f9a3a'), n).lerp(CB.set(n > 0.5 ? '#3d5fb0' : '#2a4a94'), b * 0.92); K.toArray(qt, (i * (NA + 1) + j) * 3); if (i < NR && j < NA) { const k = i * (NA + 1) + j; it.push(k, k + 1, k + NA + 1, k + NA + 1, k + 1, k + NA + 2); } } gt.setAttribute('position', new T.BufferAttribute(pt, 3)); gt.setAttribute('color', new T.BufferAttribute(qt, 3)); gt.setIndex(it); const ot = c.extra(new T.Mesh(gt, c.obra)); ot.frustumCulled = false; ot.receiveShadow = true;
    const olas = (w) => { const q = pila.gesto(w), f = max(paso(4.5, 5.0, w) * (1 - paso(7.0, 9.0, w)), 0.12); for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) { const a = (j / NA) * 2 * PI, r = i / NR, k = (i * (NA + 1) + j) * 3; pt[k] = Q.x + cos(a) * r * Q.rx * 0.9; pt[k + 2] = Q.z + sin(a) * r * Q.rz * 0.9; pt[k + 1] = y0 + Q.agua + f * 0.05 * sin(r * 11 - w * 8) * (1 - r * 0.6); } void q; gt.attributes.position.needsUpdate = true; gt.computeVertexNormals(); }; c.vive(olas);
    for (let i = 0; i < 26; i++) { const a = i * 2.4 + az(), r = 0.7 + az() * 0.18; m.esfera(0.05 + az() * 0.06, i % 3 ? ['#2f56a8', '#7d9be0'] : ['#5b4aa0', '#b6a6e8'], { x: Q.x + cos(a) * r * Q.rx, y: y0 + Q.agua + 0.03, z: Q.z + sin(a) * r * Q.rz, sy: 0.6, n: 7, m: 5 }); }
    // El varal: dos horcones, una vara, y las telas de antes. La de en medio está vacía hasta que «Tú» cuelga la suya.
    const V0 = VARAL_; for (const x of [V0.x0, V0.x1]) { const y = c.y(x, V0.z); m.tubo([[x, y - 0.3, V0.z], [x + 0.03, y + 1.0, V0.z], [x, y + V0.y - 0.1, V0.z]], 0.11, '#8a6742', { n: 8, tramos: 6 }); for (const l of [-1, 1]) m.tubo([[x, y + V0.y - 0.28, V0.z], [x + l * 0.05, y + V0.y - 0.02, V0.z + l * 0.12], [x + l * 0.07, y + V0.y + 0.24, V0.z + l * 0.2]], 0.065, '#8a6742', { n: 6, tramos: 5 }); } m.cil(0.065, 0.065, V0.x1 - V0.x0 + 0.7, '#c98f56', { x: (V0.x0 + V0.x1) / 2, y: VP + V0.y, z: V0.z, rz: PI / 2, n: 8 });
    const AZ = ['#26498f', '#3a68bf'], tono = (k) => (u, v2) => { const p = amarra_(u, v2, k); return p > 0.5 ? '#f3ecdc' : ruido(u * 5 + k, v2 * 6) > 0.55 ? AZ[1] : AZ[0]; }, colg = (X, Y, Z, an, al, k, t = 0) => (u, v2) => [X + (u - 0.5) * an * (1 - 0.05 * v2), Y - 0.05 - v2 * al, Z + 0.05 * sin(u * 9 + k + t * 1.1) * v2 + 0.09 * sin(t * 0.9 + k) * v2 * v2];
    for (const [X, k] of [[6.02, 1], [7.42, 0]]) { const T1 = telaC_(c, 26, 22, colg(X, VP + V0.y - 0.06, V0.z + 0.03, 1.28, 1.12, k), tono(k)); c.vive((t) => T1.mueve(colg(X, VP + V0.y - 0.06, V0.z + 0.03, 1.28, 1.12, k, t))); m.cil(0.04, 0.04, 1.44, MADC, { x: X, y: VP + V0.y - 0.11, z: V0.z + 0.03, rz: PI / 2, n: 7 }); for (const l of [-1, 1]) m.pon(new T.TorusGeometry(0.11, 0.022, 5, 12), CUERDA, { x: X + l * 0.42, y: VP + V0.y - 0.04, z: V0.z + 0.02, ry: PI / 2 }); }
    // La tela de «Tú»: en su vara, de las dos manos; y al final, colgada.
    const s = conTu(c, pila.gesto), ME = [enMano_(c, s, 0), enMano_(c, s, 1)], a0 = new T.Object3D(), a1 = new T.Object3D(), palo = pieza_(c, (q) => { q.cil(0.04, 0.04, 1.98, MADC, { rz: PI / 2, n: 8 }); for (const l of [-1, 1]) q.esfera(0.06, '#f2dcae', { x: l * 0.99, n: 8 }).pon(new T.TorusGeometry(0.12, 0.022, 5, 12), CUERDA, { x: l * 0.42, y: 0.1, ry: PI / 2 }); }), AN = 1.5, AL = 1.12, FI = [V0.mio, VP + V0.y - 0.11, V0.z + 0.03], INI = [TINTE_.x, y0 + Q.alto + 0.06, Q.z - 0.62], tl = telaC_(c, 40, 32, (u, v2) => [u, v2, 0], () => NATU_); let antes = -1;
    c.vive((w) => {
      const q = pila.gesto(w); s.obj.updateMatrixWorld(true); ME[0](a0); ME[1](a1); const k = q.mano, de = q.colgada > 0 ? FI : INI, P1 = [(a0.position.x + a1.position.x) / 2, (a0.position.y + a1.position.y) / 2, (a0.position.z + a1.position.z) / 2], X = mezcla(de[0], P1[0], k), Y = mezcla(de[1], P1[1], k), Z = mezcla(de[2], P1[2], k), ry = -Math.atan2(a1.position.z - a0.position.z, a1.position.x - a0.position.x) * k, cr = cos(ry), sr = -sin(ry);
      palo.position.set(X, Y, Z); palo.rotation.y = ry;
      const an = pila.gesto(max(0, w - 0.16)), lag = (q.x - an.x) * 1.1, sac = 0.06 * sin(w * 7.5) * paso(7.4, 7.8, w) * (1 - paso(9.4, 9.9, w)), do_ = 1 - paso(3.5, 4.1, w); // doblada en la orilla de la pila antes de cogerla
      tl.mueve((u, v2) => { const e = (u - 0.5) * AN * (1 - 0.04 * v2), vv = v2 * AL * (1 - 0.68 * do_), f = 0.045 * sin(u * 8 + 1 + w * 1.7) * v2 + sac * v2 * v2 - lag * sr * v2 * v2; return [X + e * cr - f * sr * 0 - lag * v2 * v2 * cr, Y - 0.03 - vv, Z + e * sr + f + do_ * v2 * 0.18]; });
      // El color: blanca; al entrar se moja hasta donde llega el tinte; sale verde; y el azul baja desde la vara, que es lo primero que toma el aire.
      const key = Math.round(w * 30); if (key !== antes) { antes = key; const mo = q.moja, az1 = q.azul; tl.pinta((u, v2) => { const n = ruido(u * 5 + 2, v2 * 6), p = amarra_(u, v2); if (p > 0.5) return mo > 0.5 ? '#f6efdf' : NATU_; const tm = mo > 0.99 || (mo > 0 && v2 > 1 - mo * 1.1) ? 1 : 0; if (!tm) return NATU_; const b = paso(0, 0.34, az1 * 1.5 - v2 * 0.75 - (n - 0.5) * 0.4); KC_.set(n > 0.5 ? '#b3c647' : '#9cb13c'); if (b < 0.5) KC_.lerp(CB.set('#2f8f8c'), b * 2); else KC_.set('#2f8f8c').lerp(CB.set(n > 0.55 ? AZ[1] : AZ[0]), b * 2 - 1); return KC_; }); }
    });
    // Las gotas verdes que caen al sacarla.
    granos_(c, grano_('#9cb13c', 0.06), Array.from({ length: 34 }, (_, i) => { const t0 = i < 10 ? 5.7 + az() * 0.3 : 6.9 + az() * 1.6; return [t0, [Q.x + (az() - 0.5) * 1.1, y0 + 0.95, Q.z - 0.1 + (az() - 0.5) * 0.3], [(az() - 0.5) * 0.7, 0.4 * az(), (az() - 0.5) * 0.7], y0 + Q.agua, 0.8 + az() * 0.7]; }), 0.7);
    // Lo del oficio: manojos de jiquilite, los panes de añil en su tabla, la tinaja y el canasto de telas blancas.
    m.en({ x: -7.0, y: c.y(-7.0, 1.0), z: 1.0, ry: 0.3 }, () => { for (const l of [-1.1, 1.1]) m.bloque(0.16, 0.8, 0.9, MADO, { x: l, y: 0.36, r: 0.03 }); m.bloque(2.7, 0.12, 1.1, MADC, { y: 0.8, r: 0.03 }); for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++) m.bloque(0.44, 0.24, 0.4, ['#22407f', '#3b66ba'], { x: -0.72 + i * 0.5 + j * 0.25, y: 0.99 + j * 0.25, z: 0.1, r: 0.05 }); });
    for (const [x, z, r] of [[-7.5, 3.4, 0.4], [-6.4, 4.0, -0.3]]) { const y = c.y(x, z); m.pon(new T.TorusGeometry(0.2, 0.05, 6, 14), CUERDA, { x, y: y + 0.42, z, rx: PI / 2 }); for (let i = 0; i < 15; i++) { const a = i * 2.4 + r, d = 0.16 + (i % 4) * 0.1; h.pon(HOJITA_, i % 2 ? ['#3f7f45', '#9fcf6a'] : ['#2f7a4a', '#7cc98a'], { x: x + cos(a) * d * 1.3, y: y + 0.6 + (i % 5) * 0.17, z: z + sin(a) * d * 1.3, sx: 0.09, sy: 0.24, sz: 0.05, rz: -cos(a) * 0.6, rx: sin(a) * 0.6 }); m.tubo([[x + cos(a) * 0.1, y, z + sin(a) * 0.1], [x + cos(a) * d, y + 0.75, z + sin(a) * d]], 0.022, '#6f8f3a', { n: 4, tramos: 2, tapas: false }); } }
    { const x = -3.2, z = 4.2, y = c.y(x, z); m.torno([[0, 0], [0.42, 0], [0.56, 0.3], [0.6, 0.52], [0.54, 0.56], [0.48, 0.4], [0, 0.36]], ['#9a6632', '#dcb26c'], { x, y, z, n: 16 }); for (let i = 0; i < 4; i++) m.cil(0.13, 0.13, 0.7, i % 2 ? '#fffaf0' : NATU_, { x: x - 0.24 + i * 0.16, y: y + 0.54 + (i % 2) * 0.1, z: z + 0.04, rz: PI / 2, ry: 0.2 * i, n: 12 }); }
    { // La ramada de palma que da sombra a la pila, con su farol.
      const X = -1.75, Z = 1.75, W = 8.2, D = 4.6, H = 4.75, yg = c.y(0.4, 1); m.en({ x: X, y: yg + H, z: Z }, () => tejado_(m, W, D, 1.7, { semi: 6 }));
      for (const x of [-1, 1]) for (const z of [-1, 1]) { const px = X + x * (W / 2 - 0.45), pz = Z + z * (D / 2 - 0.4); m.tubo([[px, c.y(px, pz) - 0.3, pz], [px + 0.05 * x, yg + H * 0.5, pz + 0.04], [px, yg + H + 0.05, pz]], 0.13, '#8a6742', { n: 8, tramos: 8 }); m.tubo([[px, yg + H - 1.0, pz], [px - x * 0.4, yg + H - 0.4, pz], [px - x * 0.95, yg + H, pz]], 0.07, '#8a6742', { n: 6, tramos: 6 }); }
      for (const z of [-1, 1]) m.cil(0.1, 0.1, W - 0.3, '#a9804f', { x: X, y: yg + H - 0.02, z: Z + z * (D / 2 - 0.4), rz: PI / 2, n: 8 });
      const lx = X + W / 2 - 1.5, lz = Z + D / 2 - 0.4, ly = yg + H - 0.85; m.cil(0.014, 0.014, 0.7, '#5a3a28', { x: lx, y: ly + 0.5, z: lz, n: 4 }); v.esfera(0.27, '#ffe2ae', { x: lx, y: ly, z: lz, sy: 1.15, n: 12 }); for (const s1 of [1, -1]) m.cil(0.12, 0.12, 0.05, '#8a4a24', { x: lx, y: ly + s1 * 0.3, z: lz, n: 10 }); c.hal(lx, ly, lz + 0.3, 1.5);
      ['#26498f', NATU_, '#4a78cc', '#1f3b78', NATU_].forEach((q, i) => { const x = X - 2.5 + i * 0.36; for (const d of [-0.07, 0.07]) m.tubo([[x + d, yg + H - 0.12, lz], [x + d * 1.2, yg + H - 0.7, lz + 0.02], [x + d * 1.8, yg + H - 1.15, lz + 0.03], [x + d * 1.2, yg + H - 1.5, lz]], 0.07, q, { n: 6, tramos: 5 }); });
    }
    // Una raíz que hace de fondo, con los hongos, y el techito de palma de los que tiñen.
    const Y = (x, z) => c.y(x, z); raizC_(m, [[-9.2, Y(-9.2, -1.4) - 0.5, -1.4], [-7.6, 1.5, -1.9], [-5.6, 2.9, -2.3], [-3.0, 2.6, -2.7], [-0.6, 1.2, -3.0], [1.4, Y(1.4, -3.2) + 0.3, -3.2], [3.2, Y(3.2, -3.2) - 0.5, -3.2]], (t) => 0.86 - 0.4 * t, { semi: 5, tramos: 50 }); for (const [x, y, z, s1, k] of [[-6.6, 2.3, -1.35, 0.6, 0], [-5.9, 1.7, -1.4, 0.42, 1], [-2.2, 2.2, -2.1, 0.5, 1]]) hongo_(m, x, y, z, 0, s1, k); bejuco_(m, h, -4.4, 2.4, -1.8, 1.3, az);
    // Una abuela que ya se sabe el truco.
    c.oso('abuela', -4.05, 1.9, { alto: 2.55, ry: 0.9, t: 1.7, pose: (t) => ({ baja: 0.2, ladea: 0.08 * sin(t * 0.8) }) });
    coposEnElPasto_(c, [[-7.2, 5.1, 0.3], [4.4, 4.9, 0.34], [5.0, 5.4, 0.24], [7.2, 3.6, 0.3]]);
    for (const [x, z, s1] of [[-7.7, 0.4, 1.0], [7.9, 0.2, 1.0], [3.6, -2.2, 1.0]]) P.helecho(h, x, c.y(x, z), z, s1, az);
    c.lamp(-1.2, 3.0, 5.4, 7.5); c.lamp(4.4, 3.0, 4.8, 7); c.lamp(-5.2, 2.8, 4.8, 6);
  },
};

// C. El vuelo de la semilla: la de la ceiba viaja en su copo. «Tú» sube por el lomo de una raíz, se agarra de una que espera amarrada, y el copo lo baja despacio hasta el otro lado.
const LOMO_ = [[-8.7, -0.2, 4.2], [-8.0, 0.75, 2.4], [-7.0, 1.95, 0.6], [-5.5, 3.05, -0.5], [-3.7, 3.75, -0.6], [-2.2, 4.1, -0.1], [-1.1, 4.95, 0.3]], gLomo_ = (t) => (t < 0.72 ? 0.98 - 0.36 * t : 0.72 * (1 - ((t - 0.72) / 0.28) ** 1.4 * 0.78)), LLEGA_ = [4.5, 3.3];
const CUELGA_ = toma_([33, 90, 5], [0, 1, 0], [-0.25, 0, 1], [50, 62, -6]);
let lomoC_ = null; const enLomo_ = (e) => { lomoC_ ??= new T.CatmullRomCurve3(LOMO_.map((p) => new T.Vector3(...p)), false, 'centripetal'); const p = lomoC_.getPointAt(e), t = lomoC_.getTangentAt(e), h = hypot(t.x, t.z), n = gLomo_(e); return { x: p.x - (t.x / h) * t.y * n * 0.9, y: p.y + h * n * 0.98, z: p.z - (t.z / h) * t.y * n * 0.9, ry: Math.atan2(t.x, t.z), sube: Math.atan2(t.y, h) }; };
const semillaV_ = {
  vista: [0, 7.6], faroles: [[-6.2, 6.2], [8.5, 6.0]], arbol: [8.2, 1.4], menos: { arbol: 0.4 }, estorba: [[-7.6, 2.4, 2.4], [-4, -0.4, 3.4], [2, 1.5, 4.6], [4.5, 3.3, 2.6]],
  ida: [[0, 8.7], [-4.0, 7.7], [-7.2, 6.9], [-8.95, 5.5], [-8.55, 3.8]], vuelta: [[LLEGA_[0], LLEGA_[1]], [3.4, 6.4], [1.6, 8.2], [0, 8.7]],
  T: { sube: 2.3, arriba: 5.9, coge: 6.0, salta: 7.0, toca: 10.9, suelta: 11.3 },
  gesto(w, c) {
    const H = semillaV_.T, a = rutaC_(w, [[0.2, 2.3, semillaV_.ida, 0.12, 0.05], [15.3, 16.8, semillaV_.vuelta]]), z0 = 11.2 / 1.815;
    if (w < H.sube) return { x: a.x, z: a.z, y: mezcla(suela_(c, a.x, a.z), enLomo_(0.075).y, paso(1.9, 2.3, w)), ry: gira_(gira_(0.55, a.ry, paso(0, 0.62, w)), enLomo_(0.075).ry, paso(1.7, 2.3, w)), pose: { anda: max(a.anda, paso(1.9, 2.3, w)), zanco: a.zanco } };
    if (w < H.salta + 0.001) { const u = tope((w - H.sube) / (H.arriba - H.sube)), k = arranca(u, 0.05, 0.16), p = enLomo_(0.075 + 0.605 * k), m1 = paso(H.coge, H.coge + 0.6, w), ag = sin(PI * paso(6.55, 7.0, w) * 0.5) * (1 - paso(6.92, 7.0, w)); return { x: p.x, y: p.y, z: p.z, ry: gira_(p.ry, 0.62, paso(5.6, 6.3, w)), mano: m1, coge: 1, pose: { anda: u < 1 ? min(1, (1 - u) * 8) : 0, zanco: z0 + k * 4.6, manos: m1 > 0 ? [0, 1].map(() => ({ capas: [[CUELGA_, m1]] })) : undefined, cielo: 0.5 * paso(5.9, 6.3, w) * (1 - paso(6.6, 7, w)), baja: 0.4 * ag } }; }
    if (w < H.toca) { const u = tope((w - H.salta) / (H.toca - H.salta)), p = enLomo_(0.68), g = suela_(c, ...LLEGA_), kx = arranca(u, 0.18, 0.26), y = mezcla(p.y, g, u * u * (3 - 2 * u)) + 1.35 * sin(PI * min(1, u * 1.25)) ** 2 * (1 - u * 0.6), vu = paso(0, 0.12, u) * (1 - paso(0.86, 1, u)); return { x: mezcla(p.x, LLEGA_[0], kx), y, z: mezcla(p.z, LLEGA_[1], kx) + 1.9 * sin(PI * tope(u * 1.35)) * paso(0, 0.1, u), ry: 0.62 - 0.3 * u, rz: 0.13 * sin((w - H.salta) * 1.75) * vu, vu, mano: 1, pose: { manos: [CUELGA_, CUELGA_], sienta: 0.56 * vu, patalea: 1.9 * vu * (1 - 0.6 * paso(0.35, 0.6, u)), cielo: 0.12 * vu } }; }
    const m1 = 1 - paso(H.suelta, H.suelta + 0.5, w), oh = paso(12.6, 12.9, w) * (1 - paso(14.6, 15.0, w));
    return { x: w < 15.3 ? LLEGA_[0] : a.x, z: w < 15.3 ? LLEGA_[1] : a.z, ry: w < 15.2 ? 0.32 : gira_(0.32, a.ry, paso(15.2, 15.6, w)), mano: m1, pose: { anda: a.anda, zanco: a.zanco, manos: m1 > 0 ? [0, 1].map(() => ({ capas: [[CUELGA_, m1]] })) : undefined, baja: 0.7 * sin(PI * paso(H.toca, H.toca + 0.5, w)), cielo: 0.95 * paso(12.0, 12.6, w) * (1 - paso(14.4, 15.0, w)), saluda: oh, brazo: 1 } };
  },
  haz(c) {
    const { m, v, h, az } = c, Y = (x, z) => c.y(x, z), S0 = semillaV_, H = S0.T;
    // La raíz por la que se sube: su lomo, los peldaños amarrados, y la pata que la sostiene por detrás.
    raizC_(m, LOMO_.map(([x, y, z], i) => [x, i ? y : Y(x, z) - 0.45, z]), gLomo_, { semi: 4, tramos: 64, surco: 0.16 }); raizC_(m, [[-4.3, 3.5, -0.8], [-3.4, 2.2, -1.9], [-2.6, 0.9, -2.7], [-2.1, Y(-2.1, -3.2) - 0.4, -3.2]], (t) => 0.62 - 0.1 * t, { semi: 7, tramos: 24, n: 22 }); raizC_(m, [[-6.6, 2.1, 0.1], [-6.9, 1.2, -1.2], [-7.6, Y(-7.6, -2.4) - 0.4, -2.4]], (t) => 0.6 - 0.1 * t, { semi: 9, tramos: 20, n: 20 }); raizC_(m, [[-8.4, 0.9, 3.4], [-8.9, 0.35, 5.0], [-9.4, Y(-9.4, 6.4) - 0.2, 6.4]], (t) => 0.5 * (1 - 0.7 * t), { semi: 2, tramos: 14, n: 18 });
    for (let i = 0; i < 17; i++) { const p = enLomo_(0.1 + (i / 16) * 0.6); m.en({ x: p.x, y: p.y - 0.03, z: p.z, ry: p.ry }, () => { m.en({ rx: -p.sube * 0.55 }, () => { m.bloque(1.34, 0.11, 0.32, ['#c98f56', '#dba566', '#b97c45'][i % 3], { r: 0.03 }); for (const l of [-1, 1]) m.cil(0.06, 0.06, 0.17, CUERDA, { x: l * 0.5, n: 7 }); }); }); }
    const bar = (l) => { const P1 = []; for (let i = 0; i <= 6; i++) { const p = enLomo_(0.12 + (i / 6) * 0.42), sx = cos(p.ry) * l * 0.78, sz = -sin(p.ry) * l * 0.78; m.cil(0.055, 0.045, 1.15, '#8a6742', { x: p.x + sx, y: p.y + 0.42, z: p.z + sz, n: 6 }); P1.push([p.x + sx, p.y + 0.92 - (i % 2 ? 0.0 : 0.0), p.z + sz]); } m.tubo(P1.flatMap((p, i) => (i ? [[(p[0] + P1[i - 1][0]) / 2, (p[1] + P1[i - 1][1]) / 2 - 0.12, (p[2] + P1[i - 1][2]) / 2], p] : [p])), 0.032, CUERDA, { n: 5, tramos: 36 }); }; bar(1);
    for (const [x, y, z, s1, k] of [[-6.5, 1.6, 1.15, 0.5, 0], [-5.2, 2.7, 0.3, 0.56, 1], [-4.3, 3.0, 0.15, 0.4, 0], [-7.5, 0.8, 2.4, 0.42, 1]]) hongo_(m, x, y, z, 0.3, s1, k); for (const [x, y, z, L] of [[-3.0, 3.4, 0.1, 1.6], [-1.9, 3.8, 0.3, 1.1], [-5.9, 2.0, 0.6, 1.0]]) bejuco_(m, h, x, y, z, L, az);
    // El copo: su sombrilla de algodón, las hebras que bajan al nudo, y la semilla.
    const copo = (q, s1, k) => q.en({ s: s1 }, () => { mota_(q, 0, 1.55, 0, 1.6, k); for (let i = 0; i < 7; i++) { const a = (i / 7) * 2 * PI + k; mota_(q, cos(a) * 0.92, 1.36, sin(a) * 0.92, 1.12, i); } for (let i = 0; i < 11; i++) { const a = (i / 11) * 2 * PI + k * 0.4; mota_(q, cos(a) * 1.62, 1.02 + 0.05 * (i % 2), sin(a) * 1.62, 0.86, i); q.tubo([[0, 0, 0], [cos(a) * 0.62, 0.52, sin(a) * 0.62], [cos(a) * 1.5, 0.95, sin(a) * 1.5]], 0.018, '#f1e6cf', { n: 4, tramos: 5, tapas: false }); } q.pon(COPO_, ['#3b2a22', '#7a5638'], { y: -0.02, sx: 0.17, sy: 0.23, sz: 0.17 }); });
    const G3 = pieza_(c, (q) => copo(q, 1, 0)), cuer = new Modelo(); cuer.cil(0.026, 0.026, 1, CUERDA, { y: 0.5, n: 5 }).cil(0.06, 0.06, 0.16, ACHO_, { y: 0.93, n: 8 }).esfera(0.07, MAIZ_, { y: 1.0, n: 8 }); const ge = cuer.geometria(), HI = [0, 1].map(() => { const o = c.extra(new T.Mesh(ge, c.obra)); o.frustumCulled = false; return o; }), am = pieza_(c, (q) => { const p = enLomo_(0.68), l = 1.0; for (const s1 of [-1, 1]) q.tubo([[p.x + s1 * 0.5, p.y - 0.05, p.z], [p.x + s1 * 0.78, p.y + 1.4, p.z + 0.1], [p.x + s1 * l * 0.92, p.y + 2.95, p.z + 0.12]], 0.02, '#7fae52', { n: 4, tramos: 8 }); });
    const s = conTu(c, (w) => S0.gesto(w, c)), ME = [enMano_(c, s, 0), enMano_(c, s, 1)], aux = new T.Object3D(), U1 = new T.Vector3(), Y1 = new T.Vector3(0, 1, 0), p0 = enLomo_(0.68), QY = new T.Quaternion();
    // Dónde va el nudo: encima de su cabeza; amarrado, encima de la raíz; y al soltarlo, se va con el viento.
    const nudo = (w) => { const q = S0.gesto(tope(w, H.arriba, H.suelta), c), y = (q.y ?? suela_(c, q.x, q.z)), f = max(0, w - H.suelta), L = 4.15, rz = q.rz ?? 0, k = q.vu ?? 0; return [q.x - sin(rz * 1.5) * L + 0.05 * sin(w * 0.9) + 0.3 * f + 0.16 * f * f, y + cos(rz * 1.5) * L + 0.07 * sin(w * 1.3) + 0.35 * f + 0.3 * f * f, q.z + 0.1 + 0.1 * k, 0.09 * sin(w * 0.8) + rz * 1.3 + 0.05 * min(f, 3)]; };
    c.vive((w) => {
      const [x, y, z, rz] = nudo(w), q = S0.gesto(w, c); G3.position.set(x, y, z); G3.rotation.set(0.05 * sin(w * 1.1), 0.12 * w, rz, 'ZXY'); const ch = 1 - paso(15.5, 17.0, w); G3.scale.setScalar(max(0.0001, ch * (1 + 0.02 * sin(w * 2.1)))); am.visible = w < H.salta; am.scale.y = 1;
      s.obj.updateMatrixWorld(true); HI.forEach((o, i) => { ME[i](aux, 0.02); const l = i ? 1 : -1, sue = w > H.suelta ? paso(H.suelta, H.suelta + 0.4, w) : 1 - q.mano || 0, lib = [x + l * 0.34 * -1 * (1 - 0) + (w < H.salta ? 0 : 0.1 * sin(w * 3 + i)), y - 1.5, z + 0.05], amar = [p0.x + l * -0.92, p0.y + 2.95, p0.z + 0.12], de = w < H.salta ? amar : lib, k1 = w < H.salta ? q.mano ?? 0 : 1 - sue, hx = mezcla(de[0], aux.position.x, k1), hy = mezcla(de[1], aux.position.y, k1), hz = mezcla(de[2], aux.position.z, k1); U1.set(hx - x, hy - y, hz - z); const L1 = U1.length(); o.position.set(x, y, z); o.quaternion.copy(QY.setFromUnitVectors(Y1, U1.divideScalar(L1))); o.scale.set(ch, L1 * ch, ch); });
    });
    // Los que todavía no se van: en la punta de la raíz y en el prado, cada uno en su tallo.
    const planta = (x, y, z, L, s1, k, inc = 0) => { m.tubo([[x, y - 0.1, z], [x + inc * 0.4, y + L * 0.55, z], [x + inc, y + L, z]], (t) => 0.075 - 0.035 * t, '#7fae52', { n: 6, tramos: 8 }); m.en({ x: x + inc, y: y + L, z }, () => copo(m, s1, k)); c.hal(x + inc, y + L + s1, z + 0.6, 1.5 * s1 + 0.7); };
    planta(-1.05, 4.95, 0.35, 0.8, 0.56, 2, 0.5); planta(6.6, Y(6.6, 0.4), 0.4, 3.0, 0.72, 1, 0.25); planta(8.5, Y(8.5, 1.8), 1.8, 2.1, 0.5, 3, 0.1); planta(0.6, Y(0.6, -1.2), -1.2, 2.1, 0.55, 4, -0.2);
    for (const [x, z, s1] of [[6.6, 0.4, 0.7], [8.5, 1.8, 0.5], [0.6, -1.2, 0.6]]) for (let i = 0; i < 6; i++) { const a = i * 1.05 + x; h.pon(HOJITA_, i % 2 ? ['#3f7f45', '#9fcf6a'] : ['#2f7a4a', '#7cc98a'], { x: x + cos(a) * 0.5 * s1, y: Y(x, z) + 0.2, z: z + sin(a) * 0.5 * s1, sx: 0.5 * s1, sy: 0.07, sz: 0.2 * s1, ry: -a, rz: 0.35 }); }
    // El suelo donde aterrizan: un colchón de copos viejos alrededor.
    for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI + 0.2, r = 1.55 + az() * 0.7, x = LLEGA_[0] + cos(a) * r * 1.2, z = LLEGA_[1] + sin(a) * r * 0.8; if (z > 4.0 && abs(x - 3.9) < 1.0) continue; mota_(m, x, Y(x, z) + 0.14, z, 0.4 + az() * 0.4, i); }
    copos_(c, Array.from({ length: 20 }, (_, i) => { const a = az() * 2 * PI; return i < 14 ? [H.toca - 0.02 + az() * 0.1, [LLEGA_[0] + cos(a) * 0.8, Y(...LLEGA_) + 0.25, LLEGA_[1] + sin(a) * 0.6], [cos(a) * (2 + az() * 2.4), 2.2 + az() * 2.6, sin(a) * 1.8 + 0.4], 0.2 + az() * 0.24] : [H.salta + 0.05 + az() * 0.4, [p0.x, p0.y + 5.2, p0.z], [1.4 + az() * 2, 0.8, (az() - 0.5) * 2], 0.2 + az() * 0.16]; }));
    c.oso('osezno', 6.85, 4.7, { alto: 1.95, ry: -1.0, t: 1.2, guarda: true, pose: { cielo: 0.6, saluda: 1, brazo: 0 } });
    for (const [x, z, s1] of [[-4.6, 2.4, 0.9], [-6.0, 3.4, 0.7], [2.6, -2.2, 1.0], [-3.0, 1.2, 0.8]]) P.helecho(h, x, Y(x, z), z, s1, az); coposEnElPasto_(c, [[-2.2, 4.4, 0.34], [0.6, 5.0, 0.26], [-4.6, 5.2, 0.3]]);
    estaca_(c, 1.4, 3.4, 2.1); c.lamp(-5.4, 3.0, 5.0, 6.5); c.lamp(4.5, 3.0, 5.2, 7); c.lamp(-3.0, 6.6, 2.6, 6);
  },
};
