// ── El pueblo de teja, vestido para el volcán (A, B y C). Este texto entra en pueblo.js: las mismas casas en sus mismos sitios. ──
// Piedra de lava en zócalos, gradas y bordillo; un portal corrido delante de la panadería, la amarilla y la librería; las pilas, con agua que baja del volcán por su acequia;
// y, pegado al borde de la plaza, el beneficio: el patio donde se seca el café, con sus sacos, su balanza y su zaranda. Todo eso es bajo y va delante de todos: no tapa a nadie.
const LAVA = ['#7f7177', '#6d6067', '#8f8085', '#625760', '#9a8b8e'], LAVA_CLARA = '#a89a9c', TURQUESA = '#25b9b4', TABLA = '#8a5a34', YUTE = ['#d9b47c', '#cda469', '#e2c391'];
/** Una piedra a la que solo se le hacen las caras que se ven: `frente` y la de arriba, o la de arriba y las dos de los lados. */
const CARAS = (l) => { const g = new T.BoxGeometry(1, 1, 1).toNonIndexed(), P = [], N = []; for (const c of l) for (let i = c * 6; i < c * 6 + 6; i++) { P.push(...['getX', 'getY', 'getZ'].map((k) => g.attributes.position[k](i))); N.push(...['getX', 'getY', 'getZ'].map((k) => g.attributes.normal[k](i))); } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return q; };
const DE_FRENTE = CARAS([2, 4]), DE_LADO = CARAS([0, 1, 2]), DE_TAPA = CARAS([2]);
/** Una hilera de piedras de lava, cada una de su largo, a lo largo de x y centrada en 0. */
function hilera(m, w, y, z, h, gr, az, o = {}) {
  for (let x = -w / 2, i = 0; x < w / 2 - 0.05; i++) { const a = Math.min(0.42 + az() * 0.42, w / 2 - x); m.pon(DE_FRENTE, LAVA[Math.floor(az() * 5)], { x: x + a / 2, y, z: z + az() * 0.05, rz: (az() - 0.5) * 0.03, sx: a - 0.035, sy: h - 0.03, sz: gr, ...o }); x += a; }
}
/** El zócalo de una casa: dos hiladas de piedra por delante y a los lados, y encima una cinta del color de siempre de esa casa. Las de atrás llevan una sola hilada. */
function zocaloDeLava(m, w, d, color, semi) {
  const az = semilla(semi * 13 + 5), cerca = semi < 5;
  m.caja(w + 0.07, 0.62, d + 0.07, '#51474f', { y: 0.31 }).caja(w + 0.12, 0.09, d + 0.12, color, { y: 0.665 });
  for (const f of cerca ? [0, 1] : [0]) hilera(m, w + 0.12, cerca ? 0.16 + f * 0.31 : 0.33, d / 2 + 0.05, cerca ? 0.31 : 0.56, 0.1, az);
  for (const s of cerca ? [-1, 1] : [-1]) m.en({ x: s * (w / 2 + 0.05), ry: s * Math.PI / 2 }, () => { for (const f of cerca ? [0, 1] : [0]) hilera(m, d, cerca ? 0.16 + f * 0.31 : 0.33, 0, cerca ? 0.31 : 0.56, 0.08, az); });
}
/** Un tramo del portal: la teja sigue el alero hacia la plaza, sobre columnas de cal con pie de lava. `z0`, la pared; `sale`, hasta dónde llega; `xs`, sus columnas. */
function tramoDePortal(m, v, hal, { x = 0, z = 0, ry = 0, w, z0, y0, sale, baja, xs, focos = [], semi }) {
  const az = semilla(semi), y1 = y0 - baja, zf = z0 + sale;
  m.en({ x, y: PISO, z, ry }, () => v.en({ x, y: PISO, z, ry }, () => {
    const { g, col } = faldon(w + 0.5, sale + 0.34, baja * (sale + 0.34) / sale, TEJA, az), an = Math.atan2(baja, sale), L = Math.hypot(baja, sale);
    m.en({ y: y1 - baja * 0.34 / sale + 0.07, z: z0 }, () => m.pon(g, new Float32Array(col)));
    m.caja(w + 0.42, 0.09, L + 0.3, '#8c4a33', { y: (y0 + y1) / 2 - 0.03, z: z0 + sale / 2 + 0.12, rx: an });
    for (const s of [-1, 1]) m.caja(0.15, 0.2, L + 0.5, '#a83c2a', { x: s * (w / 2 + 0.26), y: (y0 + y1) / 2 + 0.04, z: z0 + sale / 2 + 0.16, rx: an });
    m.caja(w, 0.2, 0.2, TABLA, { y: y1 - 0.12, z: zf }); // la viga de adelante
    for (let i = 0, n = Math.round(w / 0.95); i <= n; i++) m.caja(0.1, 0.12, 0.34, MADO, { x: -w / 2 + 0.1 + (i * (w - 0.2)) / n, y: y1 - 0.16, z: zf + 0.24, rx: an });
    for (const cx of xs) {
      m.cil(0.15, 0.125, y1 - 0.5, '#fff6e6', { x: cx, y: 0.3 + (y1 - 0.5) / 2, z: zf, n: 10 }).caja(0.42, 0.13, 0.36, TABLA, { x: cx, y: y1 - 0.26, z: zf });
      m.caja(0.46, 0.34, 0.46, LAVA[Math.floor(az() * 3)], { x: cx, y: 0.17, z: zf, ry: (az() - 0.5) * 0.1 }).cil(0.2, 0.17, 0.12, LAVA_CLARA, { x: cx, y: 0.4, z: zf, n: 10 });
    }
    // El piso del portal: ladrillo de barro con su canto de lava, al ras de la plaza para no tropezar.
    m.caja(w + 0.2, 0.05, sale + 0.2, '#b9683f', { y: 0.012, z: z0 + sale / 2 }); hilera(m, w + 0.5, 0.02, zf + 0.26, 0.12, 0.26, az);
    for (const fx of focos) { m.caja(0.02, 0.3, 0.02, '#22323f', { x: fx, y: y1 - 0.34, z: zf - 0.05 }).cil(0.13, 0.04, 0.1, '#22323f', { x: fx, y: y1 - 0.5, z: zf - 0.05, n: 6 }); v.cil(0.08, 0.1, 0.22, '#fff3d0', { x: fx, y: y1 - 0.65, z: zf - 0.05, n: 6 }); const p = new T.Vector3(fx, y1 - 0.65, zf - 0.05).applyMatrix4(m.m); hal.push([p.x, p.y, p.z, 1.7]); }
  }));
  const p = (px) => new T.Vector3(px, PISO + y1 - 0.24, zf + 0.42).applyMatrix4(new T.Matrix4().makeRotationY(ry).setPosition(x, 0, z)).toArray();
  return [p(-w / 2 - 0.2), p(w / 2 + 0.2)];
}
function portal(m, v, hal) {
  // La panadería y la amarilla, con el mismo alero; el farol de en medio queda delante, como estaba.
  const A = tramoDePortal(m, v, hal, { x: -32.92, z: 0, w: 6.3, z0: 94.05, y0: 2.5, sale: 1.18, baja: 0.34, xs: [-3.0, -1.24, 1.26, 3.02], focos: [-2.1, 2.1], semi: 401 });
  const B = tramoDePortal(m, v, hal, { x: -25.78, z: 0, w: 5.7, z0: 93.7, y0: 2.38, sale: 1.5, baja: 0.4, xs: [-2.62, -1.16, 1.14, 2.6], focos: [-1.9, 1.9], semi: 402 });
  const C = tramoDePortal(m, v, hal, { x: -19.2, z: 90.8, ry: -0.18, w: 5.2, z0: 2.25, y0: 2.38, sale: 1.45, baja: 0.4, xs: [-2.45, -0.78, 2.45], focos: [0.85], semi: 403 });
  // Las bombillas de Navidad cuelgan ahora del portal, que es el alero nuevo.
  [A, B, C].forEach((l, i) => { ALEROS[i] = l; });
}
/** La acequia: del pie del cafetal baja el agua de la laguna por un canal de lava, a saltitos, y se pierde detrás de la librería, camino de las pilas. Devuelve su agua. */
const ACEQUIA = [[-20.9, 49.4], [-20.7, 52.6], [-20.3, 56], [-19.2, 60.6], [-18.4, 65], [-18.1, 69.6], [-17.4, 74.6], [-16.4, 79.8], [-15.9, 84.6], [-15.8, 88.6]];
function acequia(m) {
  const az = semilla(71), q = new T.CatmullRomCurve3(ACEQUIA.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'), n = 40, P = q.getSpacedPoints(n), pos = [], uv = [];
  let y = 99; const Y = P.map((p) => (y = Math.min(y - 0.012, altura(p.x, p.z) + 0.1)));
  const cara = (a, b, c, d, u0, u1, k0, k1) => { for (const [p, u, w] of [[a, u0, k0], [b, u0, k1], [c, u1, k0], [c, u1, k0], [b, u0, k1], [d, u1, k1]]) { pos.push(...p); uv.push(2.5 + w, u); } };
  let l = 0;
  for (let i = 0; i < n; i++) {
    const a = P[i], b = P[i + 1], dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz), nx = -dz / L, nz = dx / L, ry = Math.atan2(dx, dz), W = 0.3, cae = Y[i] - Y[i + 1], y1 = Y[i];
    // Cada tramo va a nivel y, al final, el agua cae al de abajo.
    const e = (p, s, h) => [p.x + nx * W * s, h, p.z + nz * W * s];
    cara(e(a, 1, y1), e(a, -1, y1), e(b, 1, y1), e(b, -1, y1), l, l + L * 0.35, 0, 0.6); if (cae > 0.03) cara(e(b, 1, y1), e(b, -1, y1), e(b, 1, Y[i + 1]), e(b, -1, Y[i + 1]), l + L * 0.35, l + L * 0.35 + cae * 0.5, 0, 0.6);
    l += L * 0.35;
    for (const s of [-1, 1]) m.pon(DE_LADO, LAVA[Math.floor(az() * 5)], { sx: 0.3 + az() * 0.1, sy: 0.5 + az() * 0.12, sz: L * 0.96, x: (a.x + b.x) / 2 + nx * s * 0.46, y: y1 - 0.12, z: (a.z + b.z) / 2 + nz * s * 0.46, ry: ry + (az() - 0.5) * 0.08 });
  }
  // De dónde sale: una boca de piedra en el talud. Donde acaba: una reja, detrás de la librería.
  { const a = P[0]; m.en({ x: a.x, y: Y[0], z: a.z - 0.3 }, () => { for (const [x, yy, w, h, r] of [[-0.72, 0.3, 0.6, 1.2, 0.1], [0.74, 0.26, 0.6, 1.1, -0.12], [0, 0.92, 1.9, 0.5, 0.04]]) m.bloque(w, h, 0.9, LAVA[(w * 10 | 0) % 4], { x, y: yy, rz: r, r: 0.12 }); m.caja(0.9, 0.8, 0.1, '#241f26', { y: 0.3, z: -0.1 }); }); }
  { const a = P[n]; m.en({ x: a.x, y: Y[n], z: a.z + 0.4 }, () => { m.caja(1.3, 0.36, 1, LAVA[0], { y: -0.1 }).caja(0.9, 0.04, 0.66, '#2a252c', { y: 0.09 }); for (let i = 0; i < 5; i++) m.caja(0.05, 0.05, 0.72, '#8f8288', { x: -0.32 + i * 0.16, y: 0.12 }); }); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); return [g];
}
/** Las pilas: el tanque de en medio, siempre lleno, y un lavadero de piedra rayada a cada lado; el agua llega por un caño que sale de una piedra. Bajas y delante de la plaza. Devuelve su agua. */
const PILAS = [-33.2, 116.7];
function pilas(m) {
  const az = semilla(29), [X, Z] = PILAS, y = 0.34, pos = [], uv = [], en1 = (x, h, z) => [X + x, y + h, Z + z];
  const llana = (x0, x1, z0, z1, h) => { for (const [x, z] of [[x0, z0], [x0, z1], [x1, z0], [x1, z0], [x0, z1], [x1, z1]]) { pos.push(...en1(x, h, z)); uv.push(0.35 + Math.hypot(x, z) * 0.28, 0); } };
  m.en({ x: X, y, z: Z }, () => {
    m.caja(4.2, 0.1, 2.5, '#b98a62', { y: 0.03 }); hilera(m, 4.3, 0.04, 1.27, 0.16, 0.16, az);
    // El tanque: piedra por fuera, cal en el canto.
    for (const [x, z, w, d] of [[0, 0.62, 1.7, 0.2], [0, -0.74, 1.7, 0.2], [-0.8, -0.06, 0.2, 1.2], [0.8, -0.06, 0.2, 1.2]]) m.caja(w, 0.74, d, LAVA[1], { x, y: 0.42, z }).caja(w + 0.06, 0.09, d + 0.06, '#f3e6cc', { x, y: 0.82, z });
    for (const f of [0, 1]) hilera(m, 1.72, 0.22 + f * 0.33, 0.74, 0.33, 0.07, az);
    m.caja(1.5, 0.1, 1.3, '#1d8f8f', { y: 0.55 });
    // Los lavaderos, recostados hacia quien lava, con sus rayas.
    for (const s of [-1, 1]) {
      m.caja(0.98, 0.5, 1.2, LAVA[3], { x: s * 1.42, y: 0.3, z: -0.04 }); hilera(m, 0.98, 0.28, 0.6, 0.5, 0.07, az, {}); m.en({ x: s * 1.42, y: 0.6, z: -0.02, rx: 0.16 }, () => { m.caja(1, 0.12, 1.3, LAVA_CLARA); for (let i = 0; i < 6; i++) m.caja(0.74, 0.035, 0.05, '#6b5f66', { y: 0.07, z: -0.4 + i * 0.16 }); m.caja(1, 0.14, 0.1, '#f3e6cc', { y: 0.05, z: -0.62 }); });
    }
    // El guacal, y una sábana doblada que alguien dejó.
    m.torno([[0, 0.02], [0.1, 0.02], [0.2, 0.14], [0.17, 0.14], [0.08, 0.05], [0, 0.05]], '#c98a4a', { x: -1.3, y: 0.7, z: 0.2, n: 10 }).caja(0.5, 0.1, 0.34, '#fff6e6', { x: 1.44, y: 0.76, z: -0.16, ry: 0.2, rx: 0.16 }).caja(0.46, 0.07, 0.3, '#e8573c', { x: 1.46, y: 0.84, z: -0.17, ry: 0.32, rx: 0.16 });
    // La piedra del caño.
    m.pon(new T.DodecahedronGeometry(0.44, 1), LAVA[2], { x: 0, y: 0.92, z: -0.98, sy: 1.25, sz: 0.7 }).cil(0.06, 0.06, 0.44, '#c98d4b', { y: 1.2, z: -0.56, rx: 1.35, n: 7 });
    mata(m, 0.38, 1.1, -1.06, 0.42, az, ['#f58db0', '#ffffff'], 5);
  });
  llana(-0.72, 0.72, -0.66, 0.54, 0.76);
  { const t = [[-0.36, 1.18], [-0.24, 1.12], [-0.17, 0.96], [-0.14, 0.77]]; for (let i = 0; i < 3; i++) for (const [a, b] of [[0.045, 0], [0, 0.045]]) { const [z0, h0] = t[i], [z1, h1] = t[i + 1]; for (const [k, z, h, w] of [[-1, z0, h0, 0], [1, z0, h0, 1], [-1, z1, h1, 0], [-1, z1, h1, 0], [1, z0, h0, 1], [1, z1, h1, 1]]) { pos.push(...en1(k * a, h, z + k * b)); uv.push(2.5 + w * 0.3, h * -0.5); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); return [g];
}
/** Un saco de café: parado, con la boca amarrada, o acostado en la estiba. */
export function sacoDeCafe(m, x, y, z, { ry = 0, acostado = false, s = 1, i = 0 } = {}) {
  m.en({ x, y, z, ry, s }, () => m.en(acostado ? { y: 0.29, rz: Math.PI / 2, sx: 0.86 } : {}, () => {
    m.torno(acostado ? [[0, -0.56], [0.2, -0.54], [0.34, -0.4], [0.37, 0], [0.34, 0.4], [0.2, 0.54], [0, 0.56]] : [[0, 0], [0.32, 0.01], [0.4, 0.16], [0.39, 0.5], [0.3, 0.76], [0.12, 0.86], [0.2, 1], [0, 0.98]], (_x, py) => (Math.abs(py - (acostado ? 0 : 0.4)) < 0.1 ? '#2f7a6a' : YUTE[i % 3]), { n: 9 });
    if (!acostado) m.cil(0.14, 0.14, 0.06, '#7a4f30', { y: 0.86, n: 8 });
  }));
}
/** El patio de secado: ladrillo claro sobre un muro de lava, con sus rayas de cal. El café va aparte (`cafe`), porque de día se extiende y de noche o con lluvia se recoge. */
const PATIO = { x: -42.3, y: 0.68, z: 119.5, w: 9.4, d: 3.5 };
function beneficio(m) {
  const az = semilla(37), { x, y, z, w, d } = PATIO;
  m.en({ x, y, z }, () => {
    m.caja(w, 0.5, d, '#d8a97c', { y: -0.25 }); for (const f of [0, 1]) hilera(m, w + 0.1, -0.44 + f * 0.26, d / 2 + 0.03, 0.27, 0.16, az);
    for (const s of [-1, 1]) m.en({ x: s * (w / 2 + 0.02), ry: s * Math.PI / 2 }, () => hilera(m, d, -0.2, 0, 0.42, 0.16, az));
    for (const s of [-1, 1]) m.caja(w + 0.24, 0.1, 0.16, '#fff1da', { y: 0.03, z: s * (d / 2 + 0.02) }).caja(0.16, 0.1, d, '#fff1da', { x: s * (w / 2 + 0.02), y: 0.03 });
    for (let i = 1; i < 4; i++) m.caja(0.09, 0.03, d - 0.1, '#fff1da', { x: -w / 2 + (i * w) / 4, y: 0.012 });
  });
  // Tres losas de lava, de la plaza al patio.
  for (const [a, b, r] of [[-41.2, 116.1, 0.1], [-41.5, 116.95, -0.14], [-41.1, 117.55, 0.06]]) m.caja(1.1, 0.12, 0.62, LAVA_CLARA, { x: a, y: 0.36, z: b, ry: r });
  // Lo del beneficio, a la derecha del patio: su losa de lava, la estiba de sacos, la balanza, la zaranda y un canasto de café cortado.
  m.en({ x: x + w / 2 + 1.36, y: 0.34, z }, () => {
    m.caja(2.3, 0.3, 3, LAVA[1], { y: -0.02 }); hilera(m, 2.36, 0.02, 1.5, 0.3, 0.14, az); m.caja(2.2, 0.03, 2.9, '#a08d86', { y: 0.14 });
    m.caja(1.9, 0.09, 1.3, TABLA, { x: 0.1, y: 0.22, z: -0.62 }); // la tarima
    for (const [a, h, b, r] of [[-0.44, 0.26, -0.9, 0.04], [0.68, 0.26, -0.92, -0.05], [-0.42, 0.26, -0.36, -0.06], [0.7, 0.26, -0.34, 0.03], [0.12, 0.8, -0.64, 0.08]]) sacoDeCafe(m, a, h, b, { ry: r, acostado: true, i: Math.floor(az() * 3) });
    // La báscula, con un saco encima: así se pesa lo que trae cada quien.
    m.en({ x: 0.62, y: 0.16, z: 0.66, ry: -0.2 }, () => { m.caja(0.92, 0.14, 0.78, '#2f6f66', { y: 0.09 }).caja(0.84, 0.04, 0.7, '#8f8288', { y: 0.18 }).caja(0.1, 1.24, 0.1, '#2f6f66', { x: 0.36, y: 0.66, z: -0.42 }).caja(0.86, 0.07, 0.05, '#e0b04a', { x: 0.1, y: 1.24, z: -0.4 }).cil(0.09, 0.09, 0.13, '#3a3036', { x: -0.18, y: 1.17, z: -0.38, n: 8 }).cil(0.12, 0.12, 0.05, '#fff1da', { x: 0.36, y: 1.33, z: -0.36, rx: Math.PI / 2, n: 12 }); sacoDeCafe(m, -0.04, 0.2, 0.02, { i: 1, ry: 0.3, s: 0.9 }); });
    // La zaranda, recostada en la tarima.
    m.en({ x: -0.28, y: 0.58, z: 1.16, rx: -0.34 }, () => { m.torno([[0.4, -0.05], [0.45, -0.05], [0.45, 0.07], [0.4, 0.07]], '#b9743c', { rx: Math.PI / 2, n: 16 }).cil(0.4, 0.4, 0.015, '#e9d6ab', { rx: Math.PI / 2, n: 14 }); for (let i = -2; i < 3; i++) m.caja(0.012, 0.74 - Math.abs(i) * 0.06, 0.012, '#a88a5c', { x: i * 0.15, z: 0.012 }).caja(0.74 - Math.abs(i) * 0.06, 0.012, 0.012, '#a88a5c', { y: i * 0.15, z: 0.012 }); });
    // Uno abierto, con el grano a la vista.
    m.torno([[0, 0], [0.34, 0.01], [0.42, 0.2], [0.42, 0.52], [0.47, 0.62], [0.4, 0.62], [0.36, 0.52]], YUTE[2], { x: -0.78, y: 0.15, z: 0.42, n: 10 }).esfera(0.37, '#e6cf98', { x: -0.78, y: 0.64, z: 0.42, sy: 0.32, n: 9 });
  });
}
/** Las cuatro camas de café, de la cereza al pergamino, con los surcos del rastrillo. De noche y con lluvia cada una se junta en un montón y se tapa con su lona (`mo`, de 0 a 1). */
function cafe() {
  const P = [], N = [], C = [], M = [], NM = [], ix = [], az = semilla(53), TON = [['#b5342a', '#d4523c'], ['#b9703a', '#d7934e'], ['#d3a052', '#ecc37a'], ['#e3cc93', '#f7e8bf']], c = new T.Color(), { x: X, y: Y, z: Z, w, d } = PATIO, V = new T.Vector3();
  // Las del patio del pueblo y las del beneficio del cerro (montes/volcan-piezas.js: patioDeSecado): el mismo café, los mismos surcos y las mismas lonas.
  const camas = ({ X, Y, Z, w, d, inclina = null, A = w / 8 - 0.16, B = d / 2 - 0.22, alto = 1, nu = 20 }) => { const p0 = P.length; for (let q = 0; q < 4; q++) {
    const nv = q ? 6 : 10, fase = (i, v) => ((i / nu) * 5 - (q ? 0 : v * 0.8)) * Math.PI * 2 + Math.sin(v * 3 + q) * 0.7; // en el primero, los surcos van como jala el rastrillo
    const cx = X - w / 2 + ((q + 0.5) * w) / 4, o = P.length / 3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = (i / nu) * 2 - 1, v = (j / nv) * 2 - 1, e = Math.max(Math.abs(u), Math.abs(v)), on = 0.5 + 0.5 * Math.cos(fase(i, v)), k = paso(1, 0.86, e);
      P.push(cx + u * A, Y + 0.015 + k * (0.05 + on * 0.07) * alto, Z + v * B); const s = on * k; N.push(-Math.sin(fase(i, v)) * -0.55 * k, 1, 0.12);
      c.set(TON[q][0]).lerp(new T.Color(TON[q][1]), Math.min(1, s * 0.8 + az() * 0.35)); C.push(c.r, c.g, c.b);
      // El montón: un cono blando.
      const a = Math.atan2(v, u), plie = 1 + 0.09 * Math.sin(a * 5 + q * 1.7) + 0.04 * Math.sin(a * 11 + q), r = e * 1.0 * plie, rr = 1 - e, f = 0.4 * Math.cos(a * 5 + q * 1.7), ca = Math.cos(a), sa = Math.sin(a); M.push(cx + ca * r, Y + 0.02 + 0.74 * alto * Math.sin(Math.min(1, rr * 1.12) * Math.PI / 2) ** 1.15, Z - 0.05 + sa * r); NM.push(ca * 0.7 + sa * f, 0.62 + rr * 0.3, sa * 0.7 - ca * f);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * (nu + 1) + i; ix.push(a, a + nu + 1, a + 1, a + 1, a + nu + 1, a + nu + 2); }
  }
    if (inclina) for (const [l, punto] of [[P, 1], [M, 1], [N, 0], [NM, 0]]) for (let i = p0; i < l.length; i += 3) { V.fromArray(l, i); if (punto) V.applyMatrix4(inclina); else V.transformDirection(inclina); V.toArray(l, i); }
  };
  camas({ X, Y, Z, w, d });
  { const q = rellanos.patio; if (q) camas({ X: 0, Y: 0.2, Z: 0, w: 11, d: 4.6, A: 1.22, B: 1.98, alto: 1.5, inclina: new T.Matrix4().compose(new T.Vector3(q.x, q.y + 0.34, q.z), new T.Quaternion().setFromEuler(new T.Euler(0.13, 0.14, 0, 'YXZ')), new T.Vector3(1, 1, 1)) }); }
  // Las lonas de los sacos: de día, una doblada sobre la estiba; de noche y con lluvia, tapan la estiba y el saco abierto.
  for (const [cx, cz, rx, rz, alto, copa, nx, nz, dobla] of [[0.1, -0.62, 1.14, 0.98, 1, 0.56, 14, 8, 1], [-0.78, 0.42, 0.56, 0.56, 0.8, 0.12, 8, 8, 0]]) {
    const o = P.length / 3, X0 = X + w / 2 + 1.36, h = (u, v) => { const e = Math.max(Math.abs(u), Math.abs(v)); return 0.34 + (alto + copa * Math.exp(-2.6 * (u * u + v * v))) * paso(1.04, 0.74, e) + 0.18 * paso(0.7, 1, e) + 0.03 * Math.sin(u * 9 + v * 7); };
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const u = (i / nx) * 2 - 1, v = (j / nz) * 2 - 1, e = Math.max(Math.abs(u), Math.abs(v)), q = 0.05;
      if (dobla) P.push(X0 + 0.12 + u * 0.34, 0.34 + 1.37 - (e > 0.95 ? 0.1 : 0) + 0.015 * Math.sin(u * 8), Z - 0.62 + v * 0.24); else P.push(X0 + cx, 0.6, Z + cz);
      N.push(e > 0.95 ? u : 0, 1, e > 0.95 ? v : 0); M.push(X0 + cx + u * rx, h(u, v), Z + cz + v * rz); NM.push((h(u - q, v) - h(u + q, v)) / (2 * q * rx), 1, (h(u, v - q) - h(u, v + q)) / (2 * q * rz)); C.push(0.035, 0.3, 0.29);
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = o + j * (nx + 1) + i; ix.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); }
  }
  const g = new T.BufferGeometry(); for (const [k, l] of [['position', P], ['normal', N], ['color', C], ['monton', M], ['nMonton', NM]]) g.setAttribute(k, new T.Float32BufferAttribute(l, 3)); g.setIndex(ix);
  const o = new T.Mesh(g, mate({}, { cabezaV: 'attribute vec3 monton, nMonton; uniform float uLluvia; varying float vMo;', vertice: 'vMo = smoothstep(.45, .85, max(uNoche, uLluvia*1.8)); transformed = mix(position, monton, vMo); vNormal = normalize(normalMatrix*normalize(mix(normal, nMonton, vMo)));',
    cabeza: 'varying float vMo;', color: 'diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.035,.30,.29), vec3(.86,.78,.60), smoothstep(.70, .74, fract(vMundo.x*.9 + vMundo.z*.35))*smoothstep(1., .96, fract(vMundo.x*.9 + vMundo.z*.35))), smoothstep(.5, .9, vMo)*step(.80, vMundo.y));' }));
  o.receiveShadow = true; o.frustumCulled = false; return o;
}
