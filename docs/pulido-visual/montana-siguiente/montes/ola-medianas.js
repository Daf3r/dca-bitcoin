// ── Las fiestas medianas de la ola (borrador): lo que sale a la plaza, hecho con lo que hay en un puerto. Cada trozo se cose en su archivo de valle3d/fuente (ola-fiestas.mjs). ──
// @ enseres-ano.js
/** El color de una bandera de señales en (u, v), de 0 a 1: ocho dibujos de barco. */
const deSenal = (i, u, v) => { const [a, b] = [['#d8402f', '#fff6e6'], ['#f2b431', '#1f7f8a'], ['#fff6e6', '#2a56b0'], ['#1f7f8a', '#fff6e6'], ['#f2b431', '#d8402f'], ['#2a56b0', '#fff6e6']][i % 6], q = (i * 3) % 5; return q === 0 ? (u > 0.5 === v > 0.5 ? a : b) : q === 1 ? (abs(u - 0.5) < 0.16 || abs(v - 0.5) < 0.16 ? b : a) : q === 2 ? (abs(u - 0.5) < 0.24 && abs(v - 0.5) < 0.24 ? b : a) : q === 3 ? (abs(v - 0.5) < 0.18 ? b : a) : u + v > 1 ? b : a; };
/** Una sarta de banderas de señales de `a` a `b`, quieta: para lo que se apoya en el suelo. */
function sartaDeSenales(m, a, b, n, cae, s, desde = 0) {
  const en = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - cae * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; m.tubo(Array.from({ length: 9 }, (_, i) => en(i / 8)), 0.022, '#7a5a3c', { n: 4, tramos: 12, tapas: false });
  for (let i = 0; i < n; i++) { const [x, y, z] = en((i + 0.7) / (n + 0.4)), g = new T.PlaneGeometry(s, s, 6, 6).toNonIndexed(), q = g.attributes.position; for (let k = 0; k < q.count; k++) q.setZ(k, 0.05 * sin(q.getX(k) * 7 + i) * (0.5 - q.getY(k) / s)); g.computeVertexNormals(); const C = []; for (let k = 0; k < q.count; k += 3) { const u = (q.getX(k) + q.getX(k + 1) + q.getX(k + 2)) / 3 / s + 0.5, v = 0.5 - (q.getY(k) + q.getY(k + 1) + q.getY(k + 2)) / 3 / s, c = new T.Color(deSenal(i + desde, u, v)); for (let j = 0; j < 3; j++) C.push(c.r, c.g, c.b); } for (const l of [0, PI]) m.pon(g.clone(), new Float32Array(C), { x, y: y - s / 2 - 0.02, z: z + (l ? -0.012 : 0.012), ry: l }); }
}
/** Un boyarín: bola de dos colores con su argolla y su cabo. */
const boyarin = (m, x, y, z, r, c, cabo = 0) => { m.esfera(r, c, { x, y, z, n: 14, m: 9 }).cil(r * 1.03, r * 1.03, r * 0.4, '#fff6e6', { x, y, z, n: 16 }).cil(r * 0.2, r * 0.26, r * 0.5, '#6b4a33', { x, y: y + r * 1.15, z, n: 7 }); if (cabo) m.cil(0.018, 0.018, cabo, '#d9c08a', { x, y: y + r * 1.3 + cabo / 2, z, n: 4 }); };
/** La cruz de mayo es un palo con su verga: rollo de cabo al pie, banderas de señales a los lados y la fruta de siempre. */
export function cruzDeMayo() {
  const m = new Modelo(), C = [ROSA2, ORO, TEAL, '#8a5fd0', ROJO]; m.cil(1.42, 1.46, 0.14, '#9a6a3e', { y: 0.07, n: 24 }).cil(1.36, 1.36, 0.02, '#c99a5e', { y: 0.146, n: 24 });
  for (const [r, y] of [[0.86, 0.23], [0.8, 0.39], [0.72, 0.54]]) m.pon(new T.TorusGeometry(r * 0.62, 0.1, 7, 26), y === 0.39 ? '#d9bd84' : '#e9d3a4', { y, rx: PI / 2 });
  m.cil(0.13, 0.18, 3.75, '#b5703c', { y: 1.95, n: 12 }).cil(0.115, 0.115, 2.5, '#b5703c', { y: 2.75, rz: PI / 2, n: 12 }).esfera(0.17, ORO, { y: 3.9, n: 12 }); for (const s of [-1, 1]) m.esfera(0.13, ORO, { x: s * 1.28, y: 2.75, n: 10 }); for (const [y, r] of [[1.1, 0.19], [1.9, 0.175], [3.3, 0.155]]) m.cil(r, r, 0.09, '#d9a441', { y, n: 14 });
  for (let k = 0; k < 3; k++) for (const s of [-1, 1]) m.tubo([[s * 0.17, 2.6 + k * 0.1, 0.12], [-s * 0.17, 2.72 + k * 0.1, 0.12]], 0.03, '#e9d3a4', { n: 4, tramos: 1 });
  for (const s of [-1, 1]) { sartaDeSenales(m, [s * 1.24, 2.66, 0.05], [s * 1.3, 0.16, 0.2], 4, 0, 0.44, s > 0 ? 0 : 3); sartaDeSenales(m, [0.1 * s, 3.74, 0.03], [s * 1.2, 2.86, 0.03], 2, 0.05, 0.36, s > 0 ? 5 : 1); }
  for (const [x, y, c] of [[0, 2.75, '#ffffff'], [0.62, 2.75, '#ffb7d2'], [-0.62, 2.75, '#ffb7d2']]) { for (let k = 0; k < 6; k++) m.esfera(0.13, c, { x: x + cos(k * 1.047) * 0.14, y: y + sin(k * 1.047) * 0.14, z: 0.2, sz: 0.6, n: 8 }); m.esfera(0.09, ORO, { x, y, z: 0.27, n: 8 }); }
  const fruta = [['#ffb13d', 0.2], ['#f0cf3a', 0.17], ['#e8505a', 0.18], ['#7fb552', 0.2], ['#ff8f3a', 0.21]]; for (let i = 0; i < 17; i++) { const a = i * 0.74, r = 0.78 + (i % 3) * 0.19, [c, R] = fruta[i % 5]; m.pon(new T.SphereGeometry(R, 12, 9), c, { x: cos(a) * r, y: 0.15 + R * 0.92, z: abs(sin(a)) * r * 0.8 + 0.34, sy: i % 5 === 0 ? 1.2 : 0.95, rz: a }); } void C;
  return enCapa(arma(m));
}
/** El arco de la boda: dos remos que se cruzan arriba, un cabo trenzado, boyarines de cristal y flores de escarcha. */
export function arco() {
  const m = new Modelo(), az = semilla(12), C = ['#ffffff', '#ffd9e4', '#f49ab8', '#fff4de'], en = (L) => (L < 2.2 ? [2.35, L] : L > 11 ? [-2.35, 13.2 - L] : [cos((PI * (L - 2.2)) / 8.8) * 2.35, 2.2 + sin((PI * (L - 2.2)) / 8.8) * 2.5]), hebra = (f) => Array.from({ length: 67 }, (_, i) => { const L = (i / 66) * 13.2, [x, y] = en(L), q = L * 3.6 + f, d = 0.075; return [x + cos(q) * d * (x > 0 ? 1 : -1), y + (L > 2.2 && L < 11 ? cos(q) * d : 0), sin(q) * d]; });
  for (const [f, c] of [[0, '#f3e2b8'], [PI, '#d9bd84']]) m.tubo(hebra(f), 0.09, c, { n: 5, tramos: 132 });
  // Los remos: el puño en el suelo, por fuera del arco, y la pala arriba, cruzada y pintada a rayas.
  for (const s of [-1, 1]) { const A = [s * 3.05, 0, -0.2 - s * 0.06], B = [-s * 1.3, 6.35], L = Math.hypot(B[0] - A[0], B[1]), rz = Math.atan2(-(B[0] - A[0]), B[1]), P = 2.0, w = (k) => 0.075 + 0.25 * Math.min(1, k * 2.4) ** 0.8 * (1 - 0.5 * max(0, k - 0.82) / 0.18); m.en({ x: A[0], y: 0, z: A[2], rz }, () => { m.cil(0.08, 0.075, L - P + 0.1, '#c98a4c', { y: (L - P) / 2, n: 9 }).cil(0.1, 0.1, 0.4, '#8a5230', { y: 0.24, n: 9 }).cil(0.105, 0.105, 0.12, '#d9a441', { y: L - P, n: 10 });
    const q = [], ix = [], c = [], N = 16; for (let i = 0; i < N; i++) { const k0 = i / N, k1 = (i + 1) / N, k = (k0 + k1) / 2, col = new T.Color(k > 0.72 && k < 0.84 ? '#fff6e6' : k > 0.56 ? '#d8402f' : k > 0.46 ? '#fff6e6' : '#c98a4c'), o = q.length / 3, F = (j, z) => { const y = L - P + P * j; for (const x of [-w(j), 0, w(j)]) q.push(x, y, x ? 0 : z); }; for (const l of [1, -1]) { F(k0, 0.05 * l); F(k1, 0.05 * l); } for (let j = 0; j < 12; j++) c.push(col.r, col.g, col.b); ix.push(o, o + 1, o + 4, o, o + 4, o + 3, o + 1, o + 2, o + 5, o + 1, o + 5, o + 4, o + 6, o + 10, o + 7, o + 6, o + 9, o + 10, o + 7, o + 11, o + 8, o + 7, o + 10, o + 11); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(q, 3)); g.setIndex(ix); g.computeVertexNormals(); m.pon(g, new Float32Array(c)); }); }
  m.pon(new T.TorusGeometry(0.16, 0.05, 6, 14), '#e9d3a4', { y: 4.45, z: -0.2, ry: PI / 2 }).pon(new T.TorusGeometry(0.16, 0.05, 6, 14), '#e9d3a4', { y: 4.47, z: -0.2, rx: PI / 2 });
  for (const [x, cabo, c] of [[-1.36, 0.34, '#1f7f8a'], [-0.7, 0.2, '#ef8d9f'], [0.7, 0.2, '#f2b431'], [1.36, 0.34, '#1f7f8a']]) { const y = 2.2 + Math.sqrt(1 - (x / 2.35) ** 2) * 2.5; boyarin(m, x, y - cabo - 0.32, 0.06, 0.18, c, cabo); }
  for (let i = 0; i < 74; i++) { const [x, y] = en((i / 73) * 13.2), q = 0.16 + az() * 0.1, X = x + (az() - 0.5) * 0.36, Y = max(0.15, y + (az() - 0.5) * 0.36), Z = 0.16 + az() * 0.14;
    if (i % 3 === 0) { for (let k = 0; k < 5; k++) m.pon(new T.OctahedronGeometry(1, 0), k % 2 ? '#bfeaf0' : '#effcff', { x: X + cos(k * 1.257 + i) * q * 0.9, y: Y + sin(k * 1.257 + i) * q * 0.9, z: Z - 0.08, rz: k * 1.257 + i, sx: q * 1.05, sy: q * 0.32, sz: 0.05 }); } else if (i % 3 === 1 || (i > 20 && i < 54)) { for (let k = 0; k < 5; k++) m.esfera(q * 0.62, C[i % 4], { x: X + cos(k * 1.257) * q * 0.62, y: Y + sin(k * 1.257) * q * 0.62, z: Z, sz: 0.6, n: 7 }); m.esfera(q * 0.4, ORO, { x: X, y: Y, z: Z + q * 0.42, n: 7 }); } }
  return enCapa(arma(m));
}
/** El mantel del cumpleaños: una vela de lona que cae casi hasta el suelo, con su sarta de banderas de señales cosida. */
function mantelDeVela(m, L, W, H) {
  for (const [an, fz, ry, k0] of [[L + 0.12, W / 2 + 0.05, 0, 0], [L + 0.12, W / 2 + 0.05, PI, 3], [W + 0.12, L / 2 + 0.05, PI / 2, 1], [W + 0.12, L / 2 + 0.05, -PI / 2, 2]]) {
    const NF = Math.round(an / 0.59), NX = NF * 8, HC = 1.0, NY = 16, g = new T.PlaneGeometry(an, HC, NX, NY).toNonIndexed(), q = g.attributes.position, C = [];
    for (let k = 0; k < q.count; k += 3) { const u = ((q.getX(k) + q.getX(k + 1) + q.getX(k + 2)) / 3 / an + 0.5) * NF, v = 0.5 - (q.getY(k) + q.getY(k + 1) + q.getY(k + 2)) / 3 / HC, f = u - floor(u), b = (v - 0.4) / 0.42, c = new T.Color(v > 0.93 ? '#c8a566' : b > 0 && b < 1 && f > 0.1 && f < 0.9 ? deSenal(floor(u) + k0, (f - 0.1) / 0.8, b) : v > 0.34 && v < 0.4 ? '#c8a566' : '#fff4dc'); for (let j = 0; j < 3; j++) C.push(c.r, c.g, c.b); }
    for (let i = 0; i < q.count; i++) { const v = 0.5 - q.getY(i) / HC, u = q.getX(i); q.setZ(i, (0.03 + 0.06 * v) * sin(u * 7.4) * v + 0.1 * v); q.setX(i, u * (1 + 0.05 * v)); } g.computeVertexNormals(); m.pon(g, new Float32Array(C), { x: sin(ry) * fz, y: H + 0.05 - HC / 2, z: cos(ry) * fz, ry });
  }
  m.bloque(L * 0.985, 0.086, W * 0.46, '#1f7f8a', { y: H + 0.045, r: 0.02 }).bloque(L * 0.99, 0.088, W * 0.38, '#fff4dc', { y: H + 0.046, r: 0.02 });
}
// @ enseres-dia.js
/** El mercado del puerto: tinas de medio tonel sobre una tarima, con lo que hay aquí. Pescado, repollos de las barcas, conchas y las naranjas que trajo el barco. */
export function canastos() {
  const m = new Modelo(), az = semilla(41); for (const x of [-3.1, 0, 3.1]) m.caja(0.3, 0.07, 2.5, '#8a5a34', { x, y: 0.035 }); for (let i = 0; i < 6; i++) m.caja(7.1, 0.06, 0.37, i % 2 ? '#c99a5e' : '#b98a50', { y: 0.1, z: -1.03 + i * 0.412 });
  const tina = (x, z, s, pon) => m.en({ x, y: 0.12, z, s }, () => { m.torno([[0, 0.02], [0.62, 0.02], [0.74, 0.34], [0.78, 0.66], [0.7, 0.66], [0.66, 0.52], [0, 0.5]], (a, _y, b) => (floor((Math.atan2(b, a) / (2 * PI) + 0.5) * 16) % 2 ? '#b0743f' : '#9c6434'), { n: 32 }); for (const [y, r] of [[0.13, 0.685], [0.5, 0.785]]) m.cil(r, r - 0.02, 0.09, '#e0b04a', { y, n: 32, abierto: true }); pon(); });
  const monton = (n, r0, f) => { for (let i = 0; i < n; i++) { const r = Math.sqrt((i + 0.3) / n) * r0; f(cos(i * 2.4) * r, 0.9 - r * 0.5, sin(i * 2.4) * r, i); } };
  // Los pescados asoman la cabeza, en hielo picado.
  tina(-2.55, 0, 1, () => { monton(14, 0.58, (x, y, z, i) => m.pon(new T.DodecahedronGeometry(0.15, 0), i % 2 ? '#dff6f8' : '#ffffff', { x, y: y - 0.26, z, ry: i })); [[-0.2, 0.76, 0.42, 0.3, 0], [0.3, 0.78, 0.36, -0.35, 1], [0, 0.88, 0.1, 0.12, 2], [-0.36, 0.84, -0.14, -0.4, 1], [0.34, 0.86, -0.18, 0.4, 0]].forEach(([x, y, z, ry, k], i) => { const c = [['#ef6a5a', '#ffe0d2'], ['#4f9fc0', '#eaf6f8'], ['#f0a92e', '#fff0c8']][k], s = i % 2 ? 1 : -1; m.en({ x, y, z, ry, rx: -0.62, sx: s }, () => { m.pon(new T.SphereGeometry(1, 16, 10), (_x, q) => (q < -0.22 ? c[1] : c[0]), { sx: 0.44, sy: 0.19, sz: 0.1 }); for (const l of [-1, 1]) m.pon(new T.SphereGeometry(1, 8, 6), c[0], { x: -0.52, y: 0.1 * l, rz: -0.75 * l, sx: 0.19, sy: 0.075, sz: 0.035 }); m.pon(new T.SphereGeometry(1, 8, 5), c[0], { x: -0.02, y: 0.19, rz: -0.25, sx: 0.17, sy: 0.07, sz: 0.03 }).esfera(0.05, '#ffffff', { x: 0.28, y: 0.04, z: 0.075, n: 9 }).esfera(0.03, '#241d28', { x: 0.295, y: 0.042, z: 0.112, n: 7 }); }); }); });
  tina(-0.85, 0.16, 1.05, () => monton(8, 0.5, (x, y, z, i) => { m.pon(new T.SphereGeometry(0.25, 12, 9), i % 2 ? '#a9d98c' : '#bfe6a4', { x, y: y - 0.1, z, sy: 0.88 }); for (let k = 0; k < 4; k++) m.pon(new T.SphereGeometry(0.24, 8, 6, 0, 2.0, 0.5, 1.4), k % 2 ? '#6fae62' : '#86c077', { x, y: y - 0.13, z, ry: k * 1.57 + i, s: 1.1 }); }));
  tina(0.9, 0.1, 1, () => monton(9, 0.5, (x, y, z, i) => { const c = ['#f49a86', '#f3c27a', '#d98fb4'][i % 3]; m.en({ x, y: y - 0.1, z, ry: 0.5 * sin(i * 3), rx: 0.62 }, () => { for (const l of [1, -1]) m.pon(new T.SphereGeometry(0.27, 26, 6, 0, 2 * PI, 0, PI / 2), (a, _b, d) => (floor((Math.atan2(a, 0.34 - d) + PI) * 5.2) % 2 ? c : '#fff6ec'), { sy: 0.46 * l, rx: l < 0 ? 0 : -0.12 }); }); }));
  tina(2.6, 0, 1, () => monton(16, 0.54, (x, y, z, i) => m.pon(new T.SphereGeometry(0.2, 12, 9), i % 3 ? '#ff9a2e' : '#ffb13d', { x, y: y - 0.12, z, sy: 0.94, rz: az() }).pon(new T.ConeGeometry(0.035, 0.04, 5), '#4c8a4a', { x, y: y + 0.07, z })));
  m.tubo([[1.75, 0.1, 0.92], [1.75, 0.82, 0.92]], 0.035, '#8f99a6', { n: 7, tramos: 1 }).bloque(0.8, 0.05, 0.05, ORO, { x: 1.75, y: 0.82, z: 0.92, r: 0.02 }); for (const s of [-1, 1]) m.torno([[0, 0], [0.17, 0.02], [0.24, 0.1], [0.21, 0.1], [0, 0.04]], ORO, { x: 1.75 + s * 0.36, y: 0.42, z: 0.92, n: 16 }).tubo([[1.75 + s * 0.36, 0.82, 0.92], [1.75 + s * 0.36, 0.5, 0.92]], 0.012, CREMA, { n: 4, tramos: 1 });
  return enCapa(arma(m));
}
// @ fogata.js
/** El fuego no va sobre el hielo: arde en un brasero de barco, de hierro y latón, puesto en una tarima redonda. */
function brasero(m) {
  m.cil(1.98, 2.02, 0.05, '#7a4a2c', { y: 0.03, n: 28 }); for (let i = 0; i < 9; i++) { const x = -1.76 + i * 0.44, w = 2 * Math.sqrt(max(0.05, 3.88 - x * x)); m.caja(0.41, 0.06, w, i % 2 ? '#b98650' : '#a87542', { x, y: 0.075 }); }
  m.torno([[0, 0.12], [0.86, 0.12], [1.12, 0.24], [1.24, 0.46], [1.16, 0.46], [1.02, 0.24], [0, 0.2]], '#454b54', { n: 32 }).pon(new T.TorusGeometry(1.2, 0.055, 7, 36), '#dba544', { y: 0.47, rx: PI / 2 }); for (let i = 0; i < 12; i++) m.esfera(0.045, '#dba544', { x: sin(i * 0.5236) * 1.19, y: 0.33, z: cos(i * 0.5236) * 1.19, n: 6 }); for (const s of [-1, 1]) m.pon(new T.TorusGeometry(0.16, 0.035, 6, 16), '#dba544', { x: s * 1.32, y: 0.4, sz: 1 });
}
/** Los asientos: toneles acostados, con sus aros. Miden lo que los troncos de siempre: nadie se sienta más alto ni más bajo. */
function troncos(donde) {
  const m = new Modelo(); for (const [x, z, ry, L, r] of donde) m.en({ x, z, y: suelo(x, z) + r * 0.82, ry }, () => {
    m.torno([[0, -L * 0.475], [r * 0.8, -L * 0.475], [r * 0.8, -L / 2], [r * 0.88, -L / 2], [r * 0.98, -L * 0.24], [r, 0], [r * 0.98, L * 0.24], [r * 0.88, L / 2], [r * 0.8, L / 2], [r * 0.8, L * 0.475], [0, L * 0.475]], (a, y, b) => (abs(y) > L * 0.47 && Math.hypot(a, b) < r * 0.81 ? (floor(a / 0.16) % 2 ? '#c99a5e' : '#b98650') : floor((Math.atan2(b, a) / (2 * PI) + 0.5) * 14) % 2 ? '#a86c3a' : '#935c30'), { rz: PI / 2, n: 28 });
    for (const k of [-0.42, -0.2, 0.2, 0.42]) { const q = r * (1.012 - 0.62 * max(0, abs(k) - 0.24) ** 1.02 * 0.9); m.cil(q, q, 0.09, '#dba544', { x: k * L, rz: PI / 2, n: 28, abierto: true }); }
    m.pon(new T.OctahedronGeometry(1, 0), '#8fd3dc', { x: L * 0.3, y: -r * 0.78, z: r * 0.85, s: 0.16 }).pon(new T.OctahedronGeometry(1, 0), '#ffffff', { x: -L * 0.34, y: -r * 0.8, z: r * 0.9, s: 0.2, sy: 0.12 });
  });
  return arma(m);
}
// @ cine.js
/** La pantalla es una vela: arriba, su verga con la lona que sobra aferrada; a los lados, los obenques. */
function aparejo(m, X, alto, W) {
  m.cil(0.1, 0.1, X * 2 + 1.1, '#8a5230', { y: alto - 0.02, z: -0.02, rz: PI / 2, n: 10 }); for (const k of [-1, 1]) m.esfera(0.13, '#d9a441', { x: k * (X + 0.55), y: alto - 0.02, z: -0.02, n: 10 });
  m.tubo(Array.from({ length: 13 }, (_, i) => [(i / 12 - 0.5) * W * 1.0, alto + 0.12 + 0.035 * (i % 2), 0.02]), (t) => 0.14 + 0.04 * abs(Math.sin(t * 6 * PI)), ['#e6d8bc', '#fffaf0'], { n: 8, tramos: 48 }); for (let i = 0; i < 7; i++) m.pon(new T.TorusGeometry(0.19, 0.03, 5, 14), '#c8a566', { x: (i / 6 - 0.5) * W * 0.94, y: alto + 0.1, z: 0.01, ry: PI / 2 });
  for (const k of [-1, 1]) for (const [a, b] of [[1.0, 0.7], [1.0, -0.8]]) m.tubo([[k * X, alto - 0.1, 0], [k * (X + a), 0.06, b]], 0.025, '#e9d3a4', { n: 4, tramos: 1 }); for (const k of [-1, 1]) for (const b of [0.7, -0.8]) m.cil(0.07, 0.05, 0.3, '#6b3a20', { x: k * (X + 1.0), y: 0.12, z: b, n: 7 });
}
