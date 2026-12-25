// ── Lo que toca cada vecino con su gesto, en las medidas del oso (100 de alto) para que la mano llegue. Este texto entra en calles.js. ──
const hojita = (m, a, b, c, l, g, gi, t) => m.en({ x: a, y: b, z: c, ry: g }, () => m.esfera(1, t, { x: l, sx: l, sy: 0.7, sz: l * 0.5, rz: gi, n: 9 }));
const PUESTO = {
  /** El búho del bosque, en su poste. */
  buho(m) {
    const P = '#8a6242', C = '#f0dcb8';
    m.en({ x: -56, z: -2 }, () => {
      m.cil(6, 7, 60, ['#6d4a2e', '#8f6440'], { y: 27, n: 10 }).cil(6.4, 6.2, 2, '#e0b57a', { y: 57.6, n: 10 });
      m.en({ y: 58, ry: 0.5 }, () => {
        m.esfera(1, P, { y: 11.6, sx: 9.6, sy: 12.6, sz: 8.8, n: 20 }).esfera(1, C, { y: 9.4, z: 3, sx: 7, sy: 9.4, sz: 6.8, n: 18 });
        for (const s of [-1, 1]) m.esfera(1, '#6d4a2e', { x: 8.8 * s, y: 11, sx: 2.8, sy: 9.6, sz: 6, rz: 0.16 * s, n: 14 }).esfera(1, C, { x: 4 * s, y: 18, z: 5.8, sx: 4.2, sy: 4.4, sz: 2.6, n: 14 }).esfera(2.5, '#ffb52e', { x: 4 * s, y: 18, z: 7.2, n: 12 }).esfera(1.5, '#1c1a22', { x: 4 * s, y: 18, z: 8.8, n: 10 }).pon(new T.ConeGeometry(2.4, 6, 8), '#6d4a2e', { x: 5.8 * s, y: 24.6, rz: -0.35 * s }).esfera(1, '#e8a12c', { x: 3 * s, y: 0.4, z: 5, sx: 2.2, sy: 1, sz: 2.8, n: 8 });
        m.pon(new T.ConeGeometry(1.5, 4, 8), '#e8a12c', { y: 15.6, z: 9, rx: 2.5 });
      });
    });
  },
  /** El tronco de la talladora, con los que ya acabó. */
  tocon(m, v, h, hal, az) {
    m.en({ x: -53, z: 6 }, () => {
      m.torno([[21, -3], [18.6, 2], [17.4, 12], [17.8, 26], [17, 27.4]], ['#6d4a2e', '#94683f'], { n: 20 }).cil(17.2, 17.2, 1.4, '#e6bd80', { y: 27.2, n: 24 }).cil(11, 11, 0.4, '#d3a565', { y: 28, n: 22 }).cil(9.6, 9.6, 0.5, '#e6bd80', { y: 28.05, n: 22 });
      for (const [x, z, k, c, g] of [[-7, 2, 1, '#c98a45', 0.4], [7, -1, 0.82, '#e0ab68', 0.1]]) m.en({ x, y: 28, z, s: k, ry: g }, () => {
        m.esfera(1, c, { y: 7.6, sx: 6.6, sy: 8.4, sz: 6, n: 16 }).esfera(6.4, c, { y: 19, n: 16 }).esfera(1, '#f0cf96', { y: 17.8, z: 5.2, sx: 2.8, sy: 2.2, sz: 2.2, n: 10 }).esfera(0.9, '#5a3418', { y: 18.7, z: 7.3, n: 8 });
        for (const s of [-1, 1]) m.esfera(2.3, c, { x: 4.7 * s, y: 24.2, n: 10 }).esfera(0.75, '#5a3418', { x: 2.5 * s, y: 21, z: 5.8, n: 8 }).esfera(1, c, { x: 3.4 * s, y: 1.6, z: 4, sx: 2.6, sy: 2, sz: 3.4, n: 10 });
      });
    });
    // Las virutas.
    for (let i = 0; i < 26; i++) { const a = az() * 6.283, r = 8 + az() * 24; m.pon(new T.TorusGeometry(1.5, 0.45, 5, 9, 4.4), i % 2 ? '#f0cf96' : '#e0ab68', { x: -10 + cos(a) * r, y: 0.7, z: 34 + sin(a) * r * 0.5, rx: PI / 2 + az() * 0.6, rz: az() * 6 }); }
  },
  /** El cafeto, cargado. La rama de delante baja hasta la mano. */
  cafeto(m, v, h, hal, az) {
    const V = ['#2f7a45', '#3f9152', '#266a3c', '#4fa35c'], R = ['#c92f26', '#e0452f', '#b3261f', '#e8a12c'];
    m.en({ x: 74, z: 10 }, () => {
      m.tubo([[0, -4, 0], [1.5, 30, 0], [-1, 62, 1], [0.5, 96, 0]], (t) => 3.6 - 2.4 * t, '#8a6a50', { n: 9, tramos: 14 });
      const rama = (y, g, l, cae) => {
        const pts = [0, 0.35, 0.7, 1].map((u) => [cos(g) * l * u, y + 9 * u - cae * u * u, sin(g) * l * u]), c = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)));
        m.tubo(pts, (t) => 1.5 - 0.9 * t, '#7a8a50', { n: 6, tramos: 12 });
        for (let i = 1; i <= 6; i++) {
          const p = c.getPointAt(i / 6), s = 8.8 - Math.abs(i - 3) * 0.6;
          for (const k of [-1, 1]) hojita(m, p.x, p.y + 0.6, p.z, s, -g + k * 1.05, -0.28, V[(i + (k > 0) + ((y * 3) | 0)) % 4]);
          if (i < 6) for (let q = 0; q < 4; q++) m.esfera(1.75, R[(i * 3 + q + (y | 0)) % 4], { x: p.x + (az() - 0.5) * 3.6, y: p.y - 1.6 - az() * 1.6, z: p.z + (az() - 0.5) * 3.6, n: 8 });
        }
        hojita(m, c.getPointAt(1).x, c.getPointAt(1).y, c.getPointAt(1).z, 8, -g, -0.3, V[1]);
      };
      // La copa, redonda y tupida; las hojas grandes y el café maduro van por fuera.
      const bultos = [[0, 34, 0, 23], [-13, 44, 6, 19], [13, 42, 5, 20], [0, 46, 13, 19], [-8, 64, 2, 19], [9, 66, 0, 18], [0, 82, 2, 16], [0, 54, -10, 20]];
      bultos.forEach(([a, b, c, r], i) => follaje(m, a, b, c, r, ['#1f5c33', '#3a8a4c'], i + 3));
      for (let i = 0; i < 190; i++) {
        const [a, b, c, r] = bultos[i % 8], g = az() * 6.283, e = Math.acos(1 - 1.7 * az()) - 0.2, q = r * 0.97, x = a + q * sin(e) * cos(g), y = b + q * cos(e), z = c + q * sin(e) * sin(g);
        m.en({ x, y, z, ry: -g, rz: -0.35 - e * 0.5 }, () => m.esfera(1, V[i % 4], { x: 3.4, sx: 5.4, sy: 0.7, sz: 2.7, n: 9 }).esfera(1, '#5fb06a', { x: 3.4, y: 0.5, sx: 4.4, sy: 0.4, sz: 0.4, n: 6 }));
        if (i % 3 !== 1 && z > c - 6) for (let k = 0; k < 5; k++) m.esfera(1.9, R[(i + k) % 4], { x: x + (az() - 0.5) * 4, y: y - 0.6 - az() * 2, z: z + (az() - 0.3) * 3.4, n: 9 });
      }
      for (let i = 0; i < 4; i++) hojita(m, 0.5, 96, 0, 9, i * 1.57, 0.5, V[i]);
      rama(48, PI - 0.42, 33, 3); // la que corta
    });
  },
  /** El tostador de tambor, con su fogón debajo. La manivela queda en la mano. */
  tambor(m, v, h, hal) {
    const N = '#2f3340', CO = '#c0733c', x = 84, y = 47, z = 22;
    m.cil(19, 19, 44, ['#a85f2e', '#d98a4a'], { x, y, z, rz: PI / 2, n: 34 });
    for (const s of [-22, -7, 8, 22]) m.cil(19.8, 19.8, 2, N, { x: x + s, y, z, rz: PI / 2, n: 34 });
    // Los aros de los lados y las patas.
    for (const s of [-1, 1]) for (const q of [-1, 1]) m.tubo([[x + 27 * s, y, z], [x + 27 * s, 24, z + 12 * q], [x + 27 * s, 0, z + 18 * q]], 1.7, N, { n: 8, tramos: 10 });
    m.cil(2.2, 2.2, 66, '#8f98a4', { x, y, z, rz: PI / 2, n: 12 });
    for (const s of [-1, 1]) m.cil(4.2, 4.2, 3.4, ORO, { x: x + 27 * s, y, z, rz: PI / 2, n: 18 });
    // El fogón.
    m.bloque(46, 15, 28, '#8f4a34', { x, y: 7.5, z, r: 1.4 }).bloque(48, 2.4, 30, '#6d3426', { x, y: 15.6, z, r: 0.8 });
    m.bloque(24, 9, 1.4, '#1f1a1d', { x, y: 7.4, z: z + 13.8, r: 0.6 });
    for (let i = 0; i < 7; i++) v.pon(new T.ConeGeometry(2.4, 6.6 + (i % 3) * 1.8, 7), i % 2 ? '#ff9a3d' : '#ffd05a', { x: x - 9 + i * 3, y: 7 + (i % 3) * 0.7, z: z + 14.8, sz: 0.4 });
    hal.push([x, 9, z + 20, 14]);
    // La manivela: el brazo y el mango que se agarra.
    m.bloque(2.4, 14, 3.2, N, { x: 52, y: 51.5, z, r: 0.8 }).cil(1.9, 1.9, 17, '#c98a45', { x: 43.8, y: 56, z, rz: PI / 2, n: 14 }).esfera(2.4, '#a8622e', { x: 35, y: 56, z, n: 12 });
    // La boca del tambor y la bandeja con el grano.
    m.torno([[7, 0], [11, 5], [10.4, 5.6], [6, 1]], CO, { x: x + 2, y: y + 18, z, n: 24 });
    m.en({ x: 78, z: 56 }, () => {
      m.torno([[0, 6], [19, 6], [21, 10], [20.2, 10.4], [18, 7.6], [0, 7.6]], N, { n: 32 });
      for (const [a, b] of [[12, 0], [-6, 10], [-6, -10]]) m.cil(1.3, 1.3, 7, N, { x: a, y: 3, z: b, n: 8 });
      const az = semilla(9);
      m.torno([[0, 10.6], [8, 10], [14, 8.8], [18, 7.6]], '#4a2a1a', { n: 26 });
      for (let i = 0; i < 90; i++) { const a = az() * 6.283, r = Math.sqrt(az()) * 17; m.esfera(1.35, ['#5b3420', '#7a4a2c', '#3f2416'][i % 3], { x: cos(a) * r, y: 10.9 - (r / 17) ** 2 * 2.6, z: sin(a) * r, sx: 1.25, sz: 0.85, ry: a * 3, n: 7 }); }
    });
  },
  /** La salina: tres pilas con agua y los montones de sal. */
  salina(m, v, h, hal, az) {
    const sal = (x, z, k) => { m.torno([[15.4, -0.6], [13, 2], [8, 7.6], [2.4, 14], [0, 15]], ['#dbe9f2', '#ffffff'], { x, z, s: k, n: 22 }); for (let i = 0; i < 9; i++) { const a = az() * 6.283, r = (6 + az() * 8) * k; m.bloque(1.6, 1.6, 1.6, '#ffffff', { x: x + cos(a) * r, y: k * (15 - r / k) * 0.9 + 0.5, z: z + sin(a) * r, rx: az() * 3, ry: az() * 3, r: 0.3 }); } };
    for (const [x, z, w, d] of [[-94, 36, 74, 66], [-94, -34, 74, 60], [-14, -34, 74, 60]]) {
      m.bloque(w, 3, d, '#8fd3dc', { x, y: -0.6, z, r: 0.6 }).bloque(w - 5, 0.3, d - 5, '#b9e8ea', { x, y: 1.05, z, r: 0.1 });
      for (const s of [-1, 1]) m.bloque(w + 5, 5, 4.4, '#d9bd8c', { x, y: 0.6, z: z + (s * d) / 2, r: 1.4 }).bloque(4.4, 5, d + 5, '#d9bd8c', { x: x + (s * w) / 2, y: 0.6, z, r: 1.4 });
    }
    sal(-88, 44, 1.2); sal(-108, 20, 0.85); sal(-104, -36, 1.1); sal(-80, -30, 0.8); sal(-22, -38, 1);
  },
  /** La tabla, clavada en la arena, y un caracol. */
  tabla(m) {
    const f = new T.Shape(), L = 118, W = 15.5;
    f.moveTo(0, -6).bezierCurveTo(W * 0.9, -4, W, 24, W, L * 0.46).bezierCurveTo(W, L * 0.76, W * 0.5, L * 0.95, 0, L).bezierCurveTo(-W * 0.5, L * 0.95, -W, L * 0.76, -W, L * 0.46).bezierCurveTo(-W, 24, -W * 0.9, -4, 0, -6);
    const placa = (e, c, z, k) => m.pon(new T.ExtrudeGeometry(f, { depth: e, bevelEnabled: true, bevelThickness: 0.9, bevelSize: 0.9, bevelSegments: 3, curveSegments: 30 }), c, { x: 44, z, sx: k, sy: k === 1 ? 1 : 0.94, y: k === 1 ? 0 : 3 });
    placa(2.2, (x, y) => (y < 26 ? '#ff7f5c' : y < 34 ? '#fff6e6' : y < 42 ? '#ffcf4d' : '#fff6e6'), 11, 1);
    m.bloque(1.3, 100, 0.8, '#c98a45', { x: 44, y: 55, z: 14.4, r: 0.3 });
    for (let i = 0; i < 3; i++) m.pon(new T.TorusGeometry(7 - i * 2, 0.8, 6, 22, PI), ['#1fa6b8', '#5cc3dc', '#1fa6b8'][i], { x: 44, y: 74, z: 14.2 });
    m.torno([[15, -2], [11, 1.4], [5, 3], [0, 3.4]], '#e9d3a0', { x: 44, z: 12, n: 22 });
    m.en({ x: -36, y: 1.2, z: 30, ry: 0.6 }, () => { for (let i = 0; i < 6; i++) m.esfera(4.4 - i * 0.62, i % 2 ? '#ffd9c0' : '#f7a98a', { x: i * 2.3, y: 2.6 - i * 0.2, n: 12 }); });
  },
  /** La vara del camino de la nieve, con su banderín, y el trineo de rescate. */
  balizas(m, v, h, hal) {
    m.cil(1.4, 1.4, 92, '#e8604f', { x: -52, y: 44, z: -6, n: 9 });
    for (let i = 0; i < 4; i++) m.cil(1.6, 1.6, 9, '#fff6e6', { x: -52, y: 14 + i * 20, z: -6, n: 9 });
    m.bloque(20, 12, 1, '#ffd24a', { x: -42, y: 82, z: -6, ry: 0.15, r: 0.4 });
    m.torno([[14, -2], [10, 3], [4, 5.4], [0, 6]], ['#cfe0ea', '#ffffff'], { x: -52, z: -6, n: 18 });
  },
  /** El bloque de hielo del que va saliendo un oso. */
  hielo(m, v, h, hal, az) {
    const H = ['#8fc6e4', '#d8f0fb'], C = '#b8def2';
    m.en({ x: -54, z: 26 }, () => {
      m.bloque(48, 7, 42, '#a8622e', { y: 3.5, r: 1.2 }).bloque(50, 2.2, 44, '#c98a45', { y: 7.6, r: 0.8 });
      m.pon(aristas(new T.BoxGeometry(42, 24, 34, 3, 2, 3)), H, { y: 20 });
      // De la cintura para arriba ya es un oso.
      m.pon(aristas(new T.IcosahedronGeometry(1, 2)), H, { y: 40, sx: 17, sy: 17, sz: 14 }).pon(aristas(new T.IcosahedronGeometry(1, 2)), ['#a5d6ee', '#f1fbff'], { y: 65, sx: 16.4, sy: 15, sz: 14.4 });
      m.pon(aristas(new T.IcosahedronGeometry(1, 1)), '#eefaff', { y: 61.4, z: 12.6, sx: 6.6, sy: 5, sz: 5 }).esfera(1.9, '#6fb2d8', { y: 63.6, z: 17.2, n: 10 });
      for (const s of [-1, 1]) m.pon(aristas(new T.IcosahedronGeometry(1, 1)), '#d8f0fb', { x: 12 * s, y: 77.4, sx: 5.4, sy: 5.4, sz: 3.6 }).esfera(1.6, '#6fb2d8', { x: 6 * s, y: 67, z: 13.2, n: 10 }).pon(aristas(new T.IcosahedronGeometry(1, 1)), C, { x: 15 * s, y: 42, z: 6, sx: 5, sy: 11, sz: 5.4, rz: 0.35 * s });
    });
    for (let i = 0; i < 22; i++) { const a = az() * 6.283, r = 22 + az() * 14; m.pon(aristas(new T.TetrahedronGeometry(1.2 + az() * 1.6)), i % 2 ? '#d8f0fb' : '#a5d6ee', { x: -48 + cos(a) * r * 1.2, y: 0.8, z: 34 + sin(a) * r * 0.7, rx: az() * 3, ry: az() * 3 }); }
  },
};
export const puesto = (cual) => suelta(PUESTO, cual);
