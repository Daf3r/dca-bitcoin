// ── El hito de la montaña y el transporte de cada valle. Este texto entra en calles.js; medidas del valle (un oso, 3.5). ──
/** Un cuerpo facetado: cada cara, con su luz. */
const aristas = (g) => { const q = g.index ? g.toNonIndexed() : g; q.computeVertexNormals(); return q; };
const HITO = {
  /** El pino abuelo: tan alto como cinco pinos, con su mirador entre las ramas. */
  pino(m, v, h, hal, az) {
    const V = ['#1d5a48', '#256b50', '#2f7f58', '#3f9160', '#58a468'], T1 = '#7a4a2e';
    m.torno([[2.1, -2], [1.7, 0], [1.2, 1.6], [0.95, 6], [0.7, 15], [0.3, 26]], [T1, '#96603c'], { n: 18 });
    for (let i = 0; i < 6; i++) m.en({ ry: i * 1.05 }, () => m.tubo([[0.9, 1.4, 0], [1.9, 0.3, 0], [3, -0.8, 0]], (t) => 0.5 - 0.3 * t, T1, { n: 7, tramos: 6 }));
    // Los pisos de ramas: puntas que caen.
    [[5.9, 12.2], [5.4, 14.6], [4.7, 17], [4.0, 19.3], [3.2, 21.5], [2.4, 23.6], [1.5, 25.6]].forEach(([r, y], k) => {
      m.pon(aristas(new T.ConeGeometry(r * 0.8, 4.4, 11, 1)), [V[0], V[Math.min(4, 1 + (k >> 1))]], { y: y + 1.5, ry: k * 0.6 });
      const n = 11 + (k < 3 ? 3 : 0);
      for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + k * 0.4, q = r * (0.92 + az() * 0.16); m.en({ y, ry: -a }, () => m.pon(aristas(new T.ConeGeometry(0.95, r * 0.62, 5, 1)), V[(i + k) % 3 + 1], { x: q * 0.74, y: 0.15, rz: -PI / 2 - 0.42, sz: 0.62 })); }
    });
    // El mirador: su plataforma, la caseta y la escala.
    m.cil(3.3, 3.3, 0.3, MADC, { y: 6.1, z: 0.9, n: 22 });
    for (let i = 0; i < 14; i++) { const a = (i / 14) * PI * 2; m.bloque(0.16, 1.1, 0.16, MADC, { x: cos(a) * 3.1, y: 6.7, z: 0.9 + sin(a) * 3.1, r: 0.04 }); }
    m.pon(new T.TorusGeometry(3.1, 0.1, 7, 34).rotateX(PI / 2), '#f0cf96', { y: 7.25, z: 0.9 });
    m.bloque(3, 2.5, 2.2, '#b9793f', { y: 7.5, z: 1.8, r: 0.1 });
    v.bloque(1.1, 1.1, 0.12, '#ffd98a', { x: -0.7, y: 7.8, z: 2.93, r: 0.05 }).bloque(0.7, 0.9, 0.12, '#ffd98a', { x: 0.85, y: 7.85, z: 2.93, r: 0.05 });
    for (const s of [-1, 1]) m.bloque(2.3, 0.22, 3.1, '#d5502f', { x: s * 0.95, y: 9.35, z: 1.9, rz: -s * 0.62, r: 0.06 });
    for (const s of [-1, 1]) m.tubo([[s * 0.45, 0, 3.6], [s * 0.45, 6.1, 3.5]], 0.1, '#f0cf96', { n: 6, tramos: 2 });
    for (let i = 1; i < 10; i++) m.bloque(0.95, 0.13, 0.16, '#f0cf96', { y: i * 0.62, z: 3.6, r: 0.03 });
    hal.push([0, 7.8, 3.6, 4.5]);
  },
  /** El arco de lava: dos pies de piedra negra y un farol colgado en medio. */
  arco(m, v, h, hal, az) {
    const P = ['#3a3844', '#4a4552', '#2d2b36', '#5a4a4c', '#6b4038'], W = 7, H = 11;
    for (let c = 0; c < 2; c++) for (let i = 0; i <= 17; i++) {
      const u = i / 17, a = PI * u, x = -cos(a) * W, y = Math.pow(sin(a), 0.72) * H, g = 2.5 - 1.15 * sin(a) + (az() - 0.5) * 0.6;
      m.pon(aristas(new T.DodecahedronGeometry(g * (c ? 0.82 : 1), 0)), P[(i * 3 + c) % (c ? 5 : 4)], { x: x + (az() - 0.5) * 0.7, y: y + c * 0.4 - 0.4, z: c ? 1.1 + az() * 0.4 : -0.5, rx: az() * 3, ry: az() * 3, sy: 1.12 });
    }
    // Musgo encima, y las orquídeas.
    // Los pies, bien anchos.
    for (const s of [-1, 1]) for (const [a, b, g] of [[0, 0.4, 2.6], [1.9, 1.2, 1.9], [-1.7, 1, 2], [0.6, 2, 1.7]]) m.pon(aristas(new T.DodecahedronGeometry(g, 0)), P[Math.round(g * 9 + s) % 4], { x: s * W + a, y: -0.4, z: b - 0.8, rx: g, ry: g * 2 + s });
    for (let i = 0; i < 16; i++) { const a = PI * (0.2 + 0.6 * az()), x = -cos(a) * W, y = Math.pow(sin(a), 0.72) * H + 1.35; m.esfera(0.75, i % 2 ? '#4f9a3a' : '#6cb047', { x, y, z: 0.9 + az() * 0.8, sy: 0.5, n: 10 }); if (i % 3 === 0) m.esfera(0.22, '#f58db0', { x, y: y + 0.36, z: 1.9, n: 8 }); }
    m.cil(0.06, 0.06, 2.6, HIERRO, { y: H - 2.2, z: 0.5, n: 6 }).torno([[0.9, 0], [0.2, 0.6], [0, 0.65]], HIERRO, { y: H - 3.6, z: 0.5, n: 8 });
    v.cil(0.55, 0.7, 1.25, '#ffd98a', { y: H - 4.2, z: 0.5, n: 8 });
    m.cil(0.8, 0.8, 0.18, HIERRO, { y: H - 4.9, z: 0.5, n: 8 });
    hal.push([0, H - 4.2, 1.2, 6]);
  },
  /** El molino de viento: torre blanca, sombrero azul y cuatro aspas de lona. */
  molino(m, v, h, hal) {
    m.torno([[3.4, -2], [3.1, 0], [2.05, 10.4], [2.05, 10.6]], ['#ffe9c8', '#fffaf0'], { n: 30 }).torno([[3.2, 0], [3.35, 0.1], [3.2, 0.9], [3.02, 0.95]], '#1f8fa6', { n: 30 });
    m.torno([[2.35, 0], [2.4, 0.2], [1.75, 1.7], [0.7, 2.7], [0, 2.9]], '#1f8fa6', { y: 10.4, n: 28 });
    m.placa(new T.Shape([[-0.9, 0], [0.9, 0], [0.9, 2.2], [0, 3], [-0.9, 2.2]].map((p) => new T.Vector2(...p))), 0.3, '#1f8fa6', { z: 2.82 });
    v.bloque(0.8, 1.1, 0.14, '#ffd98a', { y: 5.4, z: 2.68, r: 0.05 }).bloque(0.7, 0.9, 0.14, '#ffd98a', { y: 8.3, z: 2.36, r: 0.05 });
    m.bloque(1.1, 0.16, 0.4, '#fffaf0', { y: 4.75, z: 2.8, r: 0.04 });
    m.cil(0.32, 0.32, 1.7, MADO, { y: 11.3, z: 2.7, rx: PI / 2, n: 14 }).esfera(0.62, '#ffb03a', { y: 11.3, z: 3.6, n: 16 });
    for (let i = 0; i < 4; i++) m.en({ y: 11.3, z: 3.35, rz: 0.36 + (i * PI) / 2 }, () => {
      m.bloque(0.24, 7.4, 0.2, MADO, { y: 3.7, r: 0.04 });
      m.bloque(1.9, 5.7, 0.1, i % 2 ? '#fff3dc' : '#ff8c6a', { x: 1.0, y: 4.4, z: -0.02, r: 0.03 });
      for (let k = 0; k < 6; k++) m.bloque(2.05, 0.1, 0.16, MADO, { x: 1.0, y: 1.75 + k * 1.06, r: 0.03 });
      m.bloque(0.12, 5.7, 0.16, MADO, { x: 1.96, y: 4.4, r: 0.03 });
    });
    hal.push([0, 5.4, 3.6, 3.4]);
  },
  /** Los cristales: agujas de hielo azul que de noche se encienden por dentro. */
  cristales(m, v, h, hal) {
    const C = [['#2f78c4', '#bfeaff'], ['#3f93d6', '#e3f8ff'], ['#2a62ad', '#9ed9f7']];
    [[0, 0, 13, 1.75, 0, 0], [-2.7, 0.5, 9.4, 1.35, -0.28, 0], [2.6, 0.3, 10.2, 1.4, 0.24, 0], [-4.6, 1.2, 5.9, 1.05, -0.5, 0.1], [4.7, 1, 6.6, 1.1, 0.46, 0.1], [1.1, 2, 6.2, 1.1, 0.1, 0.24], [-1.5, 2.1, 5.2, 0.95, -0.14, 0.28], [3.3, 2.2, 3.6, 0.75, 0.34, 0.3], [-3.4, 2.4, 3.1, 0.7, -0.36, 0.3]].forEach(([x, z, a, r, rz, rx], i) => m.en({ x, y: -1.2, z, rz: -rz, rx, ry: i * 0.5 }, () => {
      m.pon(aristas(new T.CylinderGeometry(r, r * 0.82, a, 6, 1)), C[i % 3], { y: a / 2 }).pon(aristas(new T.CylinderGeometry(0, r, r * 1.9, 6, 1)), ['#c9efff', '#ffffff'], { y: a + r * 0.95 });
    }));
    for (const [x, z, r] of [[-5.6, 1.8, 1.5], [5.6, 1.7, 1.6], [0.2, 3.4, 1.4], [-2.8, 3.4, 1], [3, 3.3, 1.1]]) m.esfera(r, ['#d5e4ef', '#ffffff'], { x, y: -0.4, z, sy: 0.6, n: 16 });
    hal.push([0, 6.5, 3, 11], [-3, 3.5, 3.4, 6], [3.4, 3.8, 3.4, 6]);
  },
};
/** El chasis de todos: cuatro ruedas, sus faros y la defensa. Cada transporte le pone su cuerpo encima. */
const rueda = (m, x, z, r, tapa = CREMA) => m.cil(r, r, 0.46, '#23262e', { x, y: r, z, rx: PI / 2, n: 26 }).cil(r * 0.56, r * 0.56, 0.5, tapa, { x, y: r, z, rx: PI / 2, n: 20 }).cil(r * 0.2, r * 0.2, 0.54, ORO, { x, y: r, z, rx: PI / 2, n: 12 });
const chasis = (m, v, L, tapa, r = 0.72) => {
  m.bloque(L, 0.34, 2.1, '#2f3540', { y: 0.86, r: 0.08 });
  for (const x of [-L / 2 + 1.25, L / 2 - 1.3]) for (const s of [-1, 1]) rueda(m, x, s * 1.12, r, tapa);
  m.bloque(0.24, 0.3, 2.6, '#e9edf0', { x: L / 2 + 0.1, y: 0.82, r: 0.1 }).bloque(0.24, 0.3, 2.6, '#e9edf0', { x: -L / 2 - 0.1, y: 0.82, r: 0.1 });
};
const faros = (m, v, x, y, d = 0.78) => { for (const s of [-1, 1]) { m.cil(0.32, 0.32, 0.2, '#e9edf0', { x, y, z: s * d, rz: PI / 2, n: 22 }); v.cil(0.25, 0.25, 0.24, '#fff0b8', { x: x + 0.02, y, z: s * d, rz: PI / 2, n: 20 }); } };
/** Una cabina de camión con sus vidrios, su techo redondo y la trompa. */
const cabinaDe = (m, v, c, o, techo) => {
  m.bloque(1.9, 1.15, 2.3, c, { x: 0.75, y: 1.6, r: 0.24 }).bloque(1.55, 1.25, 1.9, c, { x: 2.35, y: 1.42, r: 0.4 });
  m.bloque(1.7, 1.15, 2.1, techo, { x: 0.68, y: 2.7, r: 0.3 }).bloque(1.95, 0.24, 2.36, c, { x: 0.68, y: 3.26, r: 0.12 });
  for (const s of [-1, 1]) { v.bloque(1.1, 0.7, 0.06, '#7fb9c4', { x: 0.68, y: 2.72, z: s * 1.06, r: 0.03 }); m.bloque(1.5, 0.62, 0.62, o, { x: 2.35, y: 1.24, z: s * 1.02, r: 0.26 }).bloque(0.4, 0.08, 0.08, '#e9edf0', { x: 0.25, y: 1.85, z: s * 1.19, r: 0.03 }); }
  v.bloque(0.06, 0.72, 1.62, '#7fb9c4', { x: 1.55, y: 2.74, r: 0.03 });
  for (let i = 0; i < 5; i++) m.bloque(0.08, 0.72, 0.13, '#e9edf0', { x: 3.12, y: 1.5, z: -0.44 + i * 0.22, r: 0.03 });
};
export const TRANSPORTE = {
  /** Una vagoneta de madera, con sus troncos, sobre un tramo de vía. */
  vagoneta(m, v, h, hal) {
    for (const s of [-1, 1]) m.bloque(9.4, 0.2, 0.18, '#8b98a3', { y: 0.32, z: s * 0.95, r: 0.03 });
    for (let i = 0; i < 9; i++) m.bloque(0.42, 0.22, 2.9, i % 2 ? '#7a4d30' : '#8a5a3a', { x: -4.3 + i * 1.075, y: 0.12, r: 0.05 });
    for (const x of [-1.9, 1.9]) for (const s of [-1, 1]) m.cil(0.56, 0.56, 0.24, '#2f3540', { x, y: 0.95, z: s * 0.95, rx: PI / 2, n: 24 }).cil(0.34, 0.34, 0.28, '#d5502f', { x, y: 0.95, z: s * 0.95, rx: PI / 2, n: 18 });
    m.bloque(6.2, 0.36, 2.5, '#6b3d22', { y: 1.42, r: 0.06 });
    for (let k = 0; k < 3; k++) for (const s of [-1, 1]) m.bloque(4.4, 0.36, 0.16, ['#c98a4a', '#b9793f', '#d39a5b'][k], { x: -0.8, y: 1.8 + k * 0.42, z: s * 1.18, r: 0.04 });
    for (const x of [-3, 1.4]) { for (let k = 0; k < 3; k++) m.bloque(0.16, 0.36, 2.3, ['#c98a4a', '#b9793f', '#d39a5b'][k], { x, y: 1.8 + k * 0.42, r: 0.04 }); for (const s of [-1, 1]) m.bloque(0.24, 1.7, 0.24, '#6b3d22', { x, y: 2.1, z: s * 1.2, r: 0.04 }); }
    [[-0.62, 2.0], [0, 2.0], [0.62, 2.0], [-0.32, 2.56], [0.32, 2.56], [0, 3.1]].forEach(([z, y], i) => { m.cil(0.33, 0.33, 4.1, i % 2 ? '#8a5a3a' : '#7a4d30', { x: -0.8, y: y + 0.45, z, rz: PI / 2, n: 14 }); for (const x of [-2.87, 1.27]) m.cil(0.27, 0.27, 0.05, '#efcf96', { x, y: y + 0.45, z, rz: PI / 2, n: 14 }).cil(0.13, 0.13, 0.07, '#d9ae6c', { x, y: y + 0.45, z, rz: PI / 2, n: 12 }); });
    // El puesto del vagonero: la palanca, el banquito y su farol.
    m.bloque(0.5, 0.7, 1.7, '#2f7f78', { x: 2.35, y: 1.95, r: 0.12 }).cil(0.07, 0.07, 1.5, HIERRO, { x: 2.95, y: 2.3, z: 0.5, rz: -0.3, n: 8 }).esfera(0.16, '#d5502f', { x: 3.17, y: 3.02, z: 0.5, n: 12 });
    m.cil(0.07, 0.07, 1.4, HIERRO, { x: 3.0, y: 2.1, z: -0.95, n: 8 }).cil(0.3, 0.24, 0.12, HIERRO, { x: 3.0, y: 3.36, z: -0.95, n: 10 });
    v.cil(0.2, 0.2, 0.44, '#ffd98a', { x: 3.0, y: 3.04, z: -0.95, n: 12 });
    hal.push([3, 3, -0.6, 2.4]);
  },
  /** El camioncito del café, con sus costales y las canastas llenas. */
  camioncito(m, v, h, hal, az) {
    const C = '#2f8f9d', O = '#1d6a78';
    chasis(m, v, 7, CREMA);
    m.en({ x: 0.2 }, () => v.en({ x: 0.2 }, () => { cabinaDe(m, v, C, O, CREMA); faros(m, v, 3.16, 1.42); }));
    m.bloque(3.5, 0.24, 2.4, MADO, { x: -1.7, y: 1.2, r: 0.05 });
    for (let k = 0; k < 3; k++) { for (const s of [-1, 1]) m.bloque(3.5, 0.26, 0.12, k % 2 ? '#e0b070' : MADC, { x: -1.7, y: 1.55 + k * 0.42, z: s * 1.16, r: 0.03 }); m.bloque(0.12, 0.26, 2.3, k % 2 ? '#e0b070' : MADC, { x: -3.42, y: 1.55 + k * 0.42, r: 0.03 }); }
    for (const x of [-3.4, -1.7, 0]) for (const s of [-1, 1]) m.bloque(0.16, 1.5, 0.18, MADO, { x, y: 1.95, z: s * 1.16, r: 0.03 });
    [[-2.7, 0.5, 0], [-1.6, 0.5, 0], [-0.55, 0.5, 0], [-2.7, -0.5, 0], [-1.6, -0.5, 0], [-0.55, -0.5, 0], [-2.2, 0, 0.8], [-1.0, 0.1, 0.8]].forEach(([x, z, y], i) => m.bloque(1.0, 0.86, 0.9, i % 2 ? '#dfc08c' : '#cfab70', { x, y: 1.75 + y, z, ry: (az() - 0.5) * 0.3, r: 0.34 }));
    m.torno([[0, 0], [0.42, 0], [0.6, 0.55], [0.54, 0.57], [0, 0.46]], '#a8683a', { x: -3.0, y: 2.18, z: 0, n: 20 });
    for (let i = 0; i < 20; i++) { const a = az() * 6.283, q = Math.sqrt(az()) * 0.44; m.esfera(0.12, i % 4 ? '#d23a30' : '#f0853c', { x: -3 + cos(a) * q, y: 2.72 + az() * 0.12, z: sin(a) * q, n: 8 }); }
    hal.push([3.6, 1.4, 0, 2.4]);
  },
  /** El busito de la playa, de dos colores y con las tablas en el techo. */
  busito(m, v, h, hal) {
    const C = '#19aebf', B = '#fff6e2';
    chasis(m, v, 6.6, B);
    m.bloque(6.7, 1.35, 2.5, C, { y: 1.62, r: 0.45 }).bloque(6.3, 1.35, 2.36, B, { y: 2.75, r: 0.5 }).bloque(6.74, 0.13, 2.56, B, { y: 2.12, r: 0.05 });
    for (const s of [-1, 1]) for (const [x, w] of [[-2.25, 1.0], [-1.05, 1.0], [0.15, 1.0], [1.45, 1.15]]) v.bloque(w, 0.74, 0.08, '#6fb3c0', { x, y: 2.72, z: s * 1.17, r: 0.04 });
    for (const s of [-1, 1]) v.bloque(0.08, 0.8, 0.92, '#6fb3c0', { x: 3.13, y: 2.74, z: s * 0.52, r: 0.04 });
    m.bloque(0.12, 1.25, 1.5, B, { x: 3.32, y: 1.45, r: 0.05 }).cil(0.34, 0.34, 0.1, ORO, { x: 3.42, y: 1.7, rz: PI / 2, n: 24 });
    for (const s of [-1, 1]) m.bloque(1.1, 1.0, 0.06, '#17a5b6', { x: 0.15, y: 1.52, z: s * 1.245, r: 0.03 }).bloque(0.26, 0.07, 0.07, B, { x: 0.46, y: 1.78, z: s * 1.29, r: 0.03 });
    faros(m, v, 3.4, 1.5, 0.86);
    // La baca, con dos tablas y la sombrilla.
    for (const x of [-2, 0, 2]) m.bloque(0.12, 0.12, 2.5, '#e9edf0', { x, y: 3.55, r: 0.03 });
    [['#ff7f5c', '#fff3dc', -0.55, 0.05], ['#ffd05e', '#19aebf', 0.5, -0.04]].forEach(([c, b, z, g]) => m.en({ x: -0.1, y: 3.72, z, ry: g }, () => m.esfera(1, c, { sx: 2.95, sy: 0.12, sz: 0.46, n: 28 }).bloque(4.6, 0.1, 0.1, b, { y: 0.08, r: 0.03 })));
    m.cil(0.13, 0.13, 3.6, '#ff93c4', { x: -0.4, y: 3.72, z: 1.12, rz: PI / 2, n: 12 });
    hal.push([3.8, 1.5, 0, 2.6]);
  },
  /** La quitanieves: el mismo camión, amarillo, con su pala y las cadenas. */
  quitanieves(m, v, h, hal) {
    const C = '#f2b632', O = '#d8932a';
    chasis(m, v, 7, '#c43d35', 0.82);
    for (const x of [-2.25, 2.2]) for (const s of [-1, 1]) for (let i = 0; i < 10; i++) m.bloque(0.12, 0.1, 0.56, '#aeb9c4', { x: x + cos(i * 0.628) * 0.84, y: 0.82 + sin(i * 0.628) * 0.84, z: s * 1.12, rz: i * 0.628, r: 0.02 });
    m.en({ x: 0.2, y: 0.14 }, () => v.en({ x: 0.2, y: 0.14 }, () => { cabinaDe(m, v, C, O, CREMA); faros(m, v, 3.16, 1.62); v.cil(0.24, 0.28, 0.4, '#ff9d3a', { x: 0.68, y: 3.6, n: 16 }); }));
    // La caja de la sal, y la pala curva delante.
    m.pon(aristas(new T.CylinderGeometry(1.75, 1.1, 1.5, 4, 1)), '#c43d35', { x: -1.75, y: 2.15, ry: PI / 4, sz: 0.86 }).bloque(2.7, 0.2, 2.3, '#8f2a25', { x: -1.75, y: 2.92, r: 0.05 }).esfera(1, ['#d5e4ef', '#ffffff'], { x: -1.75, y: 2.92, sx: 1.15, sy: 0.5, sz: 0.95, n: 20 });
    for (const s of [-1, 1]) m.bloque(1.3, 0.2, 0.2, HIERRO, { x: 4.0, y: 0.95, z: s * 0.7, rz: -0.1, r: 0.04 });
    m.en({ x: 4.55, y: 1.1, ry: -0.16 }, () => {
      for (let k = 0; k < 9; k++) { const a = -1.0 + k * 0.25; m.bloque(0.16, 0.36, 4.3, k % 4 === 0 ? '#e8604f' : '#c43d35', { x: 0.95 * (1 - cos(a)) * 1.5, y: sin(a) * 1.12, rz: -a, r: 0.05 }); }
      m.bloque(0.2, 0.26, 4.4, CREMA, { x: 0.78, y: -0.98, rz: 0.9, r: 0.05 }).bloque(0.2, 0.2, 4.4, CREMA, { x: 0.72, y: 0.98, r: 0.05 });
      for (const z of [-1.5, 0, 1.5]) m.bloque(0.14, 1.7, 0.16, '#8f2a25', { x: -0.14, z, r: 0.03 });
    });
    for (const [z, r] of [[-1.4, 0.8], [0.2, 0.95], [1.6, 0.7]]) m.esfera(r, ['#d5e4ef', '#ffffff'], { x: 6.0, y: 0.05, z, sy: 0.7, n: 16 });
    hal.push([4, 1.7, 0, 2.6], [0.9, 3.8, 0, 1.6]);
  },
};
const suelta = (LISTA, cual) => { const m = new Modelo(), v = new Modelo(), hal = [], G = new T.Group(); LISTA[cual](m, v, m, hal, semilla(cual.length * 13)); G.add(arma(m, v), halos(hal, cual === 'cristales' ? '#6fc4ff' : '#ffb04a', cual === 'cristales' ? 0.55 : 0.7)); return G; };
export const hito = (cual) => suelta(HITO, cual);
export const transporte = (cual) => suelta(TRANSPORTE, cual);
/** Los dos puestos en su sitio: el hito, donde cae ese punto del dibujo de la montaña, sobre su terraza; el transporte, en el prado de delante. */
export function propiosEn(cual, px, py, s, carro, [x, z, ry] = [-8.6, 110.6, -0.3]) {
  const p = sobre(px, py), G = new T.Group(), a = hito(cual), b = transporte(carro), base = new Modelo();
  a.position.set(p.x, p.y, p.z); a.scale.setScalar(s); a.rotation.y = -Math.atan2(p.x + 30, 180 - p.z) * 0.6;
  b.position.set(x, altura(x, z) + 0.02, z); b.rotation.y = ry;
  G.add(a, b);
  return G;
}
