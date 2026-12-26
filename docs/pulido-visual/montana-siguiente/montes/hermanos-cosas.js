// ── Las cosas de los tres. Este texto entra en enseres-ano.js. En metros, salvo lo que va en la mano, que va en medidas de oso. ──
const H_AZUL = '#1f4f7a', H_CIELO = '#79c4e8', H_CREMA = '#fff1dc', H_NAR = '#f0812e', H_CAFE = '#8a5230', H_OSC = '#5b3323';
/** Lo oscuro de una boca: `n` velos muy juntos en una sola malla, del fondo hacia afuera. Con pocos, la cabeza de quien entra se apagaba a anillos. */
const velos3 = (forma, z0, z1, n, mat, k) => {
  const P = [], I = [];
  for (let i = 0; i < n; i++) { const g = forma(), q = g.attributes.position, b = P.length / 3, z = z0 + (z1 - z0) * (i / (n - 1)); for (let j = 0; j < q.count; j++) P.push(q.getX(j), q.getY(j), z); for (const x of g.index.array) I.push(b + x); }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setIndex(I);
  const o = new T.Mesh(G, mat); o.scale.setScalar(k); o.renderOrder = 3; return o;
};
/** De la nieve de los tres al camino: tres gradas suben desde el camino, una corona el lomo y dos bajan al alero. */
const GRADAS = [[-1.75, 0.05, -0.2], [-1.1, 1, -0.2], [-0.4, 2, -0.1], [0.4, 3, 0], [1.45, 2.5, 0], [2.5, 2, 0]];
const pasoH = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
/** El molde de una huella: la palma y tres deditos, en el plano XY. */
const huellita = (m, r, c, o = {}) => m.en(o, () => { m.cil(r * 0.52, r * 0.52, 0.05, c, { y: -r * 0.16, rx: PI / 2, n: 16 }); for (const [x, y, k] of [[-0.46, 0.36, 0.2], [0, 0.56, 0.22], [0.46, 0.36, 0.2]]) m.cil(r * k, r * k, 0.05, c, { x: x * r, y: y * r, rx: PI / 2, n: 12 }); });
const DE_LOS_TRES = {
  /** La manta de los tres: tejida a rayas, con sus flecos. `a` × `f`, lo que mide. */
  mantaTres(a = 9.4, f = 4.2) {
    const m = new Modelo(), T1 = ['#c2453a', '#f3dcb4', '#2f7f8c', '#f0a23a', '#f3dcb4', '#c2453a', '#7a4a6a', '#f3dcb4', '#2f7f8c', '#f0a23a', '#c2453a'], n = T1.length;
    T1.forEach((c, i) => m.pon(lamina3(a / n + 0.004, f, (x, z) => 0.05 + 0.035 * sin(z * 2.1 + i * 0.7) * cos(x * 3 + i)), c, { x: ((i + 0.5) / n - 0.5) * a }));
    for (const l of [-1, 1]) for (let i = 0; i < 34; i++) m.tubo([[l * a * 0.5, 0.06, ((i + 0.5) / 34 - 0.5) * f], [l * (a * 0.5 + 0.24), 0.03, ((i + 0.5) / 34 - 0.5) * f + 0.05 * sin(i * 2.3)]], 0.03, '#f3dcb4', { n: 4, tramos: 1 });
    return arma(m);
  },
  /** La tablita de «¿dónde andamos?»: el valle pintado y una ficha con su huella para cada uno. `f`: dónde cuelga cada ficha, [x, y] de -1 a 1. */
  tablita(f = [[-0.5, -0.4], [0, 0], [0.5, 0.3]], monte = '#c98f6c') {
    const m = new Modelo(), W = 4.4, H = 2.9, Y = 3.1;
    for (const l of [-1, 1]) m.cil(0.13, 0.16, 4.7, H_CAFE, { x: l * (W / 2 + 0.05), y: 2.35, z: -0.06, n: 9 });
    m.bloque(W + 0.3, H + 0.3, 0.16, '#a8673c', { y: Y, z: -0.05, r: 0.06 }).caja(W, H, 0.06, '#fff4de', { y: Y, z: 0.05 });
    for (const l of [-1, 1]) m.en({ y: Y + H / 2 + 0.34, z: 0.02, rx: l * 0.5 }, () => m.bloque(W + 1, 0.12, 0.86, '#c4522f', { z: l * 0.36, r: 0.05 }));
    m.sin(() => {
      const placa = (pts, c, z) => { const s = new T.Shape(pts.map(([x, y]) => new T.Vector2(x * W / 2, Y + y * H / 2))); m.pon(new T.ShapeGeometry(s), c, { z }); };
      placa([[-0.98, -0.97], [0.98, -0.97], [0.98, -0.3], [0.5, -0.2], [0, -0.34], [-0.5, -0.24], [-0.98, -0.34]], '#9ccc74', 0.085);
      placa([[-0.98, -0.3], [-0.5, -0.22], [-0.24, -0.28], [-0.3, -0.02], [-0.98, -0.02]], '#5fb7c9', 0.087);
      placa([[-0.3, -0.3], [0.12, 0.62], [0.34, 0.7], [0.5, 0.58], [0.95, -0.24], [0.4, -0.36]], monte, 0.09);
      placa([[0.12, 0.62], [0.34, 0.7], [0.5, 0.58], [0.43, 0.42], [0.3, 0.5], [0.2, 0.4]], '#fff4de', 0.094);
      for (const [x, y, c] of [[-0.78, -0.58, '#d9573a'], [-0.6, -0.66, '#e2a23a'], [-0.42, -0.58, '#d9573a']]) { placa([[x - 0.07, y - 0.1], [x + 0.07, y - 0.1], [x + 0.07, y + 0.04], [x - 0.07, y + 0.04]], '#fffaf0', 0.095); placa([[x - 0.1, y + 0.03], [x + 0.1, y + 0.03], [x, y + 0.18]], c, 0.098); }
      m.tubo([[-0.3, -0.7], [0, -0.62], [0.12, -0.36], [0.44, -0.18], [0.12, 0.06], [0.34, 0.26], [0.32, 0.5]].map(([x, y]) => [x * W / 2, Y + y * H / 2, 0.1]), 0.035, H_NAR, { n: 5, tramos: 40 });
    });
    f.forEach(([x, y], i) => m.en({ x: x * W / 2, y: Y + y * H / 2, z: 0.17 }, () => {
      m.cil(0.4, 0.4, 0.1, [H_AZUL, H_CIELO, H_CREMA][i], { rx: PI / 2, n: 24 }).pon(new T.TorusGeometry(0.4, 0.045, 8, 26), [H_NAR, '#ffffff', H_CAFE][i], { z: 0.03 });
      huellita(m, 0.34, [H_NAR, '#ffffff', H_CAFE][i], { z: 0.06 });
      m.cil(0.05, 0.05, 0.12, '#5b3323', { y: 0.5, rx: PI / 2, n: 8 });
    }));
    return arma(m);
  },
  /** Las tres tazas y la jarra de peltre, de cuando los tres salieron. */
  tazasTres() {
    const m = new Modelo(), taza = (x, z, c, s) => m.en({ x, z, s }, () => m.torno([[0, 0.02], [0.27, 0.02], [0.32, 0.56], [0.27, 0.56], [0.25, 0.1], [0, 0.1]], c, { n: 20 }).torno([[0, 0.42], [0.28, 0.42]], '#5b3323', { n: 18 }).tubo([[0.3, 0.47, 0], [0.5, 0.4, 0], [0.49, 0.2, 0], [0.28, 0.15, 0]], 0.045, c, { n: 7, tramos: 10 }));
    taza(-0.95, 0.2, H_AZUL, 1.15); taza(0.1, 0.42, H_CIELO, 1); taza(0.95, 0.15, '#f0c25a', 0.84);
    m.en({ x: 0, z: -0.65 }, () => m.torno([[0, 0], [0.5, 0], [0.56, 0.12], [0.44, 0.7], [0.3, 1], [0.34, 1.12], [0.26, 1.12], [0, 1.02]], '#2f7f8c', { n: 24 }).tubo([[0.42, 0.42, 0], [0.7, 0.66, 0], [0.82, 1, 0]], (t) => 0.12 - 0.05 * t, '#2f7f8c', { n: 8, tramos: 8 }).tubo([[-0.34, 0.94, 0], [-0.78, 0.8, 0], [-0.74, 0.3, 0], [-0.5, 0.2, 0]], 0.055, '#e9eef0', { n: 7, tramos: 12 }).esfera(0.09, '#e9eef0', { y: 1.2, n: 10 }));
    return arma(m);
  },
  /** El canasto grande del café, con la cereza hasta el borde. `r`: el radio. */
  canastoDeCereza(r = 1.2) {
    const m = new Modelo(), az = semilla(17);
    m.torno([[0, 0.02], [r * 0.72, 0.02], [r * 0.9, r * 0.42], [r, r * 0.8], [r * 0.93, r * 0.8], [r * 0.82, r * 0.4], [0, r * 0.3]], '#c08a48', { n: 26 });
    for (let i = 0; i < 5; i++) m.pon(new T.TorusGeometry(r * mezcla(0.75, 0.99, i / 4), 0.045 * r, 6, 26), i % 2 ? '#a8733a' : '#d3a05c', { y: r * mezcla(0.08, 0.72, i / 4), rx: PI / 2 });
    m.pon(new T.TorusGeometry(r * 0.985, 0.075 * r, 8, 28), '#8a5a2c', { y: r * 0.81, rx: PI / 2 });
    m.esfera(r * 0.92, '#b3261f', { y: r * 0.62, sy: 0.16, n: 20 });
    for (let i = 0; i < 90; i++) { const a = az() * 6.283, q = Math.sqrt(az()) * r * 0.84; m.esfera(0.085 * r, ['#c8322a', '#d9452f', '#a3201c', '#e2762f'][(az() * 4) | 0], { x: cos(a) * q, y: r * (0.77 - 0.09 * (q / r) ** 2), z: sin(a) * q, sy: 0.85, n: 7, m: 5 }); }
    return arma(m);
  },
  /** La salpicadura de quien se tira al agua: la corona, las gotas que suben y caen y el aro que se abre. `k`, de 0 a 1; `r`, el ancho. */
  salpica(k = 0.4, r = 1.7) {
    const m = new Modelo(), az = semilla(23), sube = sin(PI * k), B = '#ffffff', C = '#bdf0f2', N = 26;
    // La corona: una lámina delgada con picos, más baja delante para no tapar la cara.
    m.pon(tira(N * 3, (u, v) => { const a = u * 2 * PI, pico = 0.62 + 0.38 * Math.abs(sin(u * N * 1.5)), h = r * 1.5 * sube * pico * (0.62 - 0.36 * cos(a)) * v, q = r * (0.8 + 0.4 * k + 0.26 * v * v); return [sin(a) * q, h - 0.05, cos(a) * q]; }), '#effdff');
    for (let i = 0; i < 34; i++) { const a = az() * 2 * PI, v = 0.5 + az(), q = r * (0.6 + v * k * 1.4), y = r * (3.4 * v * k - 3.3 * k * k) + 0.1; if (y > 0) m.esfera((0.045 + az() * 0.07) * r * 0.62, i % 3 ? B : C, { x: cos(a) * q, y, z: sin(a) * q, n: 7, m: 5 }); }
    for (const [d, g] of [[0.85, 0.05], [1.35, 0.035]]) m.pon(new T.TorusGeometry(r * (d + k * 0.7), g * (1.4 - k), 5, 44), B, { y: 0.02, rx: PI / 2 });
    return arma(new Modelo(), m);
  },
  /** Medio barril que flota, con sus zunchos. */
  barrica(r = 1.5) {
    const m = new Modelo(), n = 18;
    for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI; m.en({ ry: a }, () => m.en({ z: r * 0.93, y: r * 0.34, rx: 0.12 }, () => m.bloque((2 * PI * r * 0.93) / n - 0.02, r * 0.92, 0.12 * r, i % 2 ? '#b97d43' : '#a86c36', { r: 0.03 }))); }
    for (const y of [0.14, 0.6]) m.pon(new T.TorusGeometry(r * mezcla(0.925, 1.03, y), 0.04 * r, 7, 36), '#5a5f68', { y: y * r, rx: PI / 2 });
    m.cil(r * 0.86, r * 0.86, 0.1, '#8a5a2c', { y: r * 0.34, n: 24 });
    return arma(m);
  },
  /** Una mesa de dos tablas con el almuerzo: pupusas, curtido, fruta y la jarra de fresco. `w`: el largo. */
  mesaDePupusas(w = 4.6) {
    const m = new Modelo(), Y = 1.18;
    for (const x of [-w / 2 + 0.4, w / 2 - 0.4]) for (const z of [-0.5, 0.5]) m.cil(0.08, 0.1, Y, '#7a4a2b', { x, y: Y / 2, z, n: 8 });
    m.bloque(w, 0.12, 1.5, '#b97d43', { y: Y, r: 0.05 }).caja(w * 0.98, 0.03, 0.78, '#fff4de', { y: Y + 0.07 });
    for (let i = 0; i < 9; i++) m.caja(w * 0.98 / 18, 0.032, 0.78, '#d9573a', { x: ((i + 0.25) / 9 - 0.5) * w * 0.98, y: Y + 0.071 });
    const plato = (x, z, k) => m.en({ x, y: Y + 0.09, z }, () => { m.torno([[0, 0], [0.3, 0], [0.4, 0.06], [0.37, 0.07], [0.28, 0.03], [0, 0.03]], '#ffffff', { n: 22 }); for (let i = 0; i < k; i++) m.cil(0.25, 0.26, 0.055, i % 2 ? '#e8b45c' : '#dca24a', { x: 0.03 * (i % 2), y: 0.06 + i * 0.056, z: 0.02 * i, n: 18 }).esfera(0.05, '#a86a2a', { x: 0.1, y: 0.09 + i * 0.056, z: 0.08, sy: 0.2, n: 7 }); });
    plato(-w * 0.32, 0.22, 2); plato(0, 0.26, 3); plato(w * 0.32, 0.22, 1);
    m.en({ x: -w * 0.13, y: Y + 0.09, z: -0.32 }, () => m.torno([[0, 0], [0.2, 0], [0.26, 0.42], [0.21, 0.42], [0.18, 0.06], [0, 0.06]], '#cfe8ea', { n: 18 }).cil(0.2, 0.18, 0.3, '#c2352f', { y: 0.2, n: 18 }));
    m.en({ x: w * 0.16, y: Y + 0.09, z: -0.3 }, () => { m.torno([[0, 0], [0.22, 0], [0.42, 0.18], [0.38, 0.2], [0.2, 0.05], [0, 0.05]], '#a8673c', { n: 20 }); for (const [x, y, z, c, r] of [[-0.14, 0.2, 0, '#f0a23a', 0.15], [0.13, 0.2, 0.07, '#d9452f', 0.14], [0.02, 0.21, -0.14, '#8fbf4a', 0.14], [0.02, 0.35, 0.02, '#f3c94a', 0.13]]) m.esfera(r, c, { x, y, z, n: 12 }); });
    return arma(m);
  },
  /** Una banca de tabla, para quien no alcanza. */
  bancaDeTabla(w = 3.4, y = 0.62, f = 0.6) { const m = new Modelo(), n = Math.round(f / 0.6); for (let i = 0; i < n; i++) m.bloque(w, 0.13, f / n - 0.03, i % 2 ? '#c48a4e' : '#b97d43', { y, z: ((i + 0.5) / n - 0.5) * f, r: 0.05 }); for (const x of [-w / 2 + 0.35, w / 2 - 0.35]) m.bloque(0.14, y, f - 0.1, '#8a5230', { x, y: y / 2, r: 0.04 }); return arma(m); },
  /** La cobija de quien no se quiere levantar: le cae a los lados hasta el suelo y lo tapa de las patitas al pecho. Va a lo largo de X, con la cabeza hacia -x. `l`, el largo; `r`, el bulto. */
  cobijaTres(l = 2.8, r = 1.3) {
    const m = new Modelo(), C = ['#2f7f8c', '#f3dcb4', '#c2453a', '#f3dcb4', '#f0a23a', '#f3dcb4', '#7a4a6a'], n = C.length;
    const perfil = (s) => mezcla(1, 0.84, pasoH(0.1, 0.75, s)) * Math.sqrt(Math.max(0, 1 - Math.max(0, (Math.min(0.985, s) - 0.72) / 0.28) ** 2.4)), en = (s, v) => { const a = (v - 0.5) * 2, k = perfil(s), an = a * 2.05, c = Math.min(1, Math.abs(an) / 1.5), y = Math.max(0.03, cos(an) * r * k + 0.02), z = sin(Math.max(-1.5, Math.min(1.5, an))) * r * k + Math.sign(a) * Math.max(0, Math.abs(an) - 1.5) * 0.7; return [(s - 0.5) * l, y + 0.03 * sin(s * 21 + v * 9) * c, z + 0.06 * c * sin(s * 17)]; };
    C.forEach((c, i) => m.pon(malla2(8, 40, (u, v) => en(Math.min(1, (i + u * 1.02) / n), v)), c));
    // El doblez de arriba, de lana clara.
    m.tubo(Array.from({ length: 23 }, (_, i) => { const [x, y, z] = en(0, i / 22); return [x, y + 0.05, z]; }), 0.13, '#fff6e2', { n: 7, tramos: 44 });
    return arma(m);
  },
  /** La sombra de los pies: sin ella, quien está de pie parece colgado. Redonda y suave, siempre en el suelo, también cuando brinca. Con `x` y `z`, se acuesta sobre la ladera; sin ellos, es plana. */
  sombraDePies(r = 1, x, z) {
    const N = 26, R = [0, 0.3, 0.55, 0.78, 1], P = [], C = [], I = [], y0 = x === undefined ? 0 : altura(x, z);
    R.forEach((k, j) => { for (let i = 0; i < N; i++) { const a = (i / N) * 2 * PI, u = cos(a) * r * k, v = sin(a) * r * k * 0.82; P.push(u, (x === undefined ? 0 : altura(x + u, z + v) - y0) + 0.045, v); C.push(0.07, 0.13, 0.2, [0.46, 0.4, 0.25, 0.09, 0][j]); if (j) { const q = (j - 1) * N + i, w = (j - 1) * N + ((i + 1) % N); I.push(q, w, q + N, w, w + N, q + N); } } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 4)); g.setIndex(I);
    return new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: T.DoubleSide }));
  },
  /** La almohada, un poco hundida. */
  almohada(c = '#fff6e2') { const m = new Modelo(); m.esfera(1, c, { y: 0.24, sx: 1.05, sy: 0.27, sz: 1.35, n: 22 }).pon(new T.TorusGeometry(1, 0.05, 6, 30), '#d9573a', { y: 0.24, rx: PI / 2, sx: 1.05, sy: 1.35 }); return arma(m); },
  /**
   * El rellano de los tres, más ancho: un hombro de roca que baja hasta la ladera, con su nieve encima. El de hoy da para tres sentados (7.5 × 5 m), pero de pie se salían del borde. Es una pieza aparte:
   * el terreno no se toca. Se pone en [22.9, 42.5, 12.6]; la nieve queda a 42.62. El arroyo, que nace en ese rellano, sale por una grieta al pie.
   */
  aleroDeNieve() {
    const m = new Modelo(), az = semilla(90), N = 42, M = 14, A = 5.45, F = 4.5, bulto = Array.from({ length: N }, (_, i) => 1 + 0.045 * sin(i * 1.27) + 0.035 * sin(i * 0.61 + 2) + (az() - 0.5) * 0.05);
    const borde = (i, k, y, dx = 0, dz = 0) => { const q = i % N, a = (q / N) * 2 * PI, c = cos(a), s = sin(a), e = Math.pow(Math.pow(Math.abs(c), 2.5) + Math.pow(Math.abs(s), 2.5), -1 / 2.5) * bulto[q] * k; return [c * e * A + dx, y, s * e * F + dz]; };
    const piel = (R, liso, n = N) => { const P = [], I = []; for (const r of R) for (let i = 0; i < n; i++) P.push(...r(i * (N / n))); R.slice(1).forEach((_, j) => { for (let i = 0; i < n; i++) { const p = j * n + i, q = j * n + ((i + 1) % n); if ((i + j) % 2 || liso) I.push(p, q, p + n, q, q + n, p + n); else I.push(p, q, q + n, p, q + n, p + n); } }); let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); if (!liso) g = g.toNonIndexed(); g.computeVertexNormals(); if (!liso) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i)); return g; };
    // La nieve de encima: plana donde pisan, y el borde cuelga más en unas partes que en otras.
    const cuelga = Array.from({ length: N }, (_, i) => 0.55 + 0.35 * sin(i * 0.9 + 1) + az() * 0.5);
    m.pon(piel([(i) => borde(i, 0.001, 0.13), (i) => borde(i, 0.55, 0.12), (i) => borde(i, 0.89, 0.1), (i) => borde(i, 0.965, 0.01), (i) => borde(i, 1, -0.22)], true), '#f4f8fd');
    m.pon(piel([(i) => borde(i, 1, -0.22), (i) => borde(i, 1.005, -0.25 - cuelga[i % N])], false), '#eaf2fb');
    // La roca: lascas grandes que bajan casi a plomo y se abren al pie. Lo que mira hacia arriba guarda nieve.
    const roto = Array.from({ length: 6 }, () => Array.from({ length: N }, () => az() - 0.5)), capa = (n, k, y) => (i) => { const q = i % N, r = roto[n]; return borde(i, k + 0.15 * r[q], y + 1.5 * r[(q + 5) % N]); };
    const roca = piel([(i) => borde(i, 0.985, -0.3 - cuelga[i % N] * 0.8), capa(0, 0.97, -2.6), capa(1, 1.05, -5.2), capa(2, 1.1, -8), capa(3, 1.2, -11.5)], false, M), n = roca.attributes.normal;
    const TONO = ['#889fb0', '#7890a3', '#96acba', '#8098aa', '#a3b7c4'], caras = Array.from({ length: n.count / 3 }, (_, f) => (n.getY(f * 3) > 0.26 ? '#eef4fa' : TONO[(az() * 5) | 0]));
    m.pon(roca, (x, y, z, v) => caras[(v / 3) | 0]);
    // La grieta por donde sale el arroyo, con su hielo.
    m.en({ x: -1.62, y: -5.6, z: F + 0.02, rx: -0.1 }, () => { const s = new T.Shape(); s.moveTo(-1.15, -1.6); s.lineTo(1.05, -1.6); s.lineTo(0.8, 0.3); s.lineTo(0.15, 1.35); s.lineTo(-0.5, 0.7); s.lineTo(-1, -0.2); m.pon(new T.ShapeGeometry(s), '#16283a', { z: 0.42 }); for (const [x, y, z, r] of [[-1.35, -1, 0.35, 0.62], [1.3, -0.9, 0.35, 0.7], [-0.95, 0.5, 0.3, 0.5], [0.85, 0.85, 0.28, 0.46], [0.1, 1.6, 0.25, 0.5]]) m.pon(new T.IcosahedronGeometry(r, 0), TONO[(az() * 5) | 0], { x, y, z, rx: az() * 3, ry: az() * 3 }); });
    for (let i = 4; i < N / 2 - 3; i += 1) { const h = 0.35 + az() * 0.75, q = i, [x, , z] = borde(q, 0.985, 0); if (az() > 0.45) m.pon(new T.ConeGeometry(0.09 + h * 0.06, h, 6), '#d3e8f6', { x, y: -0.24 - cuelga[q] - h / 2 + 0.06, z, rx: PI }); }
    return arma(m);
  },
  /** Las gradas de nieve: por aquí se pasa del alero al camino, por encima del lomo de roca. Van aparte y no tocan el terreno. `P`: cada grada, [x, y de arriba, z, giro], contado desde donde se ponen. */
  gradasDeNieve() {
    const m = new Modelo(), az = semilla(31), TONO = ['#889fb0', '#7890a3', '#96acba', '#a3b7c4'];
    GRADAS.forEach(([x, y, z], i) => { const w = 1.3 + az() * 0.1, f = 2.5 + az() * 0.3; m.en({ x, y, z, ry: (az() - 0.5) * 0.1 }, () => {
      m.bloque(w, 4.4, f, TONO[i % 4], { y: -2.3, r: 0.07 }).bloque(w + 0.1, 0.2, f + 0.1, '#f4f8fd', { y: -0.1, r: 0.09 });
      for (const l of [-1, 1]) m.esfera(0.3 + az() * 0.16, '#ffffff', { x: (az() - 0.5) * 0.5, y: 0.02, z: l * (f / 2 - 0.12), sy: 0.55, n: 12 });
    }); });
    return arma(m);
  },
  /** La trampilla del valle de siempre: el atajo. Un marco de tablones, dos hojas con su argolla y la nieve barrida alrededor. `abierta`, de 0 a 1: solo se abre cuando la usan. */
  trampilla(abierta = 0, r = 1.95) {
    const m = new Modelo(), az = semilla(12), W = r + 0.22;
    // La nieve pisada y lo que se barrió, en montoncitos.
    m.pon(new T.CylinderGeometry(r * 1.62, r * 1.7, 0.05, 30), '#dfeaf4', { y: 0.01 });
    for (const [a0, a1] of [[0.55, 1.15], [2, 2.75], [3.5, 4.2], [5, 5.9]]) for (let i = 0; i < 5; i++) { const a = mezcla(a0, a1, i / 4), d = r * 1.62 + az() * 0.18; m.esfera(0.34 + az() * 0.2, '#ffffff', { x: cos(a) * d, y: 0.05, z: sin(a) * d, sy: 0.5, n: 12 }); }
    // El hoyo: lo oscuro, la pared de tablas que se alcanza a ver y la escalera.
    if (abierta > 0.02) { m.bloque(r * 2, 0.03, r * 2, '#0e1522', { y: 0.05, r: 0.01 }); for (let i = 0; i < 7; i++) m.bloque((r * 2) / 7 - 0.05, 0.03, 0.62, i % 2 ? '#5b3a26' : '#4d3020', { x: (i - 3) * ((r * 2) / 7), y: 0.065, z: -r + 0.31, r: 0.01 }); for (const x of [-0.42, 0.42]) m.cil(0.07, 0.07, 0.5, '#c98d4b', { x, y: 0.16, z: -r + 0.24, n: 8 }); m.cil(0.055, 0.055, 0.9, '#d9a05e', { y: 0.26, z: -r + 0.24, rz: PI / 2, n: 8 }); }
    for (const l of [-1, 1]) m.bloque(0.44, 0.36, W * 2 + 0.44, '#9c6735', { x: l * W, y: 0.12, r: 0.07 }).bloque(W * 2, 0.34, 0.44, '#ab733e', { y: 0.12, z: l * W, r: 0.07 });
    for (const x of [-1, 1]) for (const z of [-1, 1]) m.cil(0.09, 0.09, 0.06, '#3b2a20', { x: x * W, y: 0.32, z: z * W, n: 10 });
    // Las dos hojas: tres tablas cada una, dos travesaños y su argolla.
    for (const l of [-1, 1]) m.en({ x: l * r, y: 0.27, rz: -l * 2.05 * abierta }, () => {
      for (let i = 0; i < 3; i++) m.bloque(r / 3 - 0.035, 0.13, r * 2 - 0.04, i % 2 ? '#cf944f' : '#bd8042', { x: -l * (i + 0.5) * (r / 3), r: 0.045 });
      for (const z of [-0.6, 0.6]) m.bloque(r - 0.16, 0.09, 0.3, '#7a4a2b', { x: -l * r * 0.5, y: 0.1, z: z * r, r: 0.03 });
      m.bloque(0.3, 0.07, 0.5, '#3b4753', { x: -l * (r - 0.3), y: 0.09, r: 0.03 }).pon(new T.TorusGeometry(0.24, 0.055, 8, 22), '#4a5866', { x: -l * (r - 0.36), y: 0.15, rx: PI / 2 + 0.1 });
    });
    return arma(m);
  },
  /** La bodega de la cabaña: por aquí se sale del atajo, ya de la talla de los vecinos. Un arco de piedra metido en la ladera, sus dos hojas abiertas y un farol. */
  bodegaDeCabana(k = 1) {
    const m = new Modelo(), az = semilla(77), W = 1.6, H = 3.75, P2 = () => ['#9aa6a8', '#84959c', '#aab4b2', '#8c9a9c'][(az() * 4) | 0];
    const arcada = (w, h) => { const s = new T.Shape(); s.moveTo(-w, -0.4); s.lineTo(w, -0.4); s.lineTo(w, h - w); s.absarc(0, h - w, w, 0, PI, false); return new T.ShapeGeometry(s, 16); };
    m.en({ s: k }, () => {
      for (const l of [-1, 1]) for (let i = 0; i < 4; i++) m.bloque(0.74 + az() * 0.12, 0.56, 1.1, P2(), { x: l * (W + 0.36), y: 0.1 + i * 0.57, z: 0, ry: az() * 0.08 - 0.04, r: 0.08 });
      for (let i = 0; i < 9; i++) { const a = ((i + 0.5) / 9) * PI; m.en({ x: cos(a) * (W + 0.36), y: H - W + sin(a) * (W + 0.36), rz: a - PI / 2 }, () => m.bloque(0.72, i === 4 ? 0.9 : 0.72, 1.1, i === 4 ? '#c3cbc6' : P2(), { r: 0.08 })); }
      // El murete de cada lado, que baja con la ladera, y el pasto que lo cubre.
      for (const l of [-1, 1]) for (let i = 0; i < (l < 0 ? 4 : 2); i++) for (let j = 0; j < 5 - i * (l < 0 ? 1 : 2); j++) m.bloque(0.9, 0.56, 0.8, P2(), { x: l * (W + 1.16 + i * 0.82), y: -0.3 + j * 0.56 + az() * 0.04, z: -0.12 + i * 0.16, ry: l * -0.16 * i + az() * 0.08, r: 0.09 });
      for (let i = 0; i < 13; i++) { const a = mezcla(0.02, 0.98, i / 12) * PI; m.pon(new T.IcosahedronGeometry(0.62 + az() * 0.3, 1), ['#4f9a48', '#62ad50', '#3f8a4a'][i % 3], { x: cos(a) * (W + 1.7), y: H - W - 0.5 + sin(a) * (W + 1.15), z: -0.62 - az() * 0.4, sy: 0.55 }); }
      m.pon(arcada(W + 0.1, H + 0.05), '#0e1219', { z: -0.62 });
      // Las losas de la entrada.
      m.bloque(3, 0.22, 1.1, '#b9b7a4', { y: 0, z: 0.7, r: 0.07 }).bloque(2.5, 0.2, 1, '#a9a994', { y: -0.24, z: 1.75, r: 0.07 });
      // Las dos hojas, abiertas hacia afuera.
      for (const l of [-1, 1]) m.en({ x: l * (W + 0.02), y: 0.1, z: 0.6, ry: l * 1.9 }, () => {
        for (let i = 0; i < 3; i++) m.bloque(0.5, H - 0.9 - i * 0.28 + 0.2, 0.14, i % 2 ? '#c9713a' : '#b9622f', { x: -l * (0.27 + i * 0.52), y: (H - 0.9 - (2 - i) * -0.16) / 2, r: 0.04 });
        for (const y of [0.6, 2]) m.bloque(1.5, 0.16, 0.2, '#5b3323', { x: -l * 0.78, y, r: 0.04 });
      });
      // El farol, colgado de la clave.
      m.tubo([[0, H + 0.5, 0.5], [0, H + 0.62, 0.9], [0, H + 0.36, 1.05]], 0.05, '#22323f', { n: 6 }).cil(0.2, 0.26, 0.1, '#22323f', { y: H + 0.2, z: 1.05, n: 8 });
    });
    const G = arma(m), velo = new T.MeshBasicMaterial({ color: '#0e1219', transparent: true, opacity: 0.185, depthWrite: false, fog: false }), luz = new T.Mesh(new T.CylinderGeometry(0.17 * k, 0.15 * k, 0.36 * k, 8), new T.MeshBasicMaterial({ color: '#ffe3a0' }));
    luz.position.set(0, (H - 0.04) * k, 1.05 * k); G.add(luz);
    G.add(velos3(() => arcada(W + 0.04, H), -0.4, 0.32, 10, velo, k));
    return G;
  },
  /** El oso de nieve que cuida la cumbre mientras no están, con su bufanda. */
  osoDeNieve(s = 1) {
    const m = new Modelo(), N = '#f6faff', S2 = '#dbe7f4', C = '#23262b';
    m.en({ s }, () => {
      m.esfera(1.75, S2, { y: 0, sy: 0.12, n: 22 }).esfera(1.12, N, { y: 0.92, sy: 0.92, n: 26 }).esfera(0.88, N, { y: 2.3, sx: 1.08, sy: 0.94, n: 26 });
      for (const l of [-1, 1]) m.esfera(0.27, N, { x: 0.64 * l, y: 3, z: -0.05, n: 14 }).esfera(0.14, '#f3b8b0', { x: 0.65 * l, y: 3.02, z: 0.16, n: 10 }).esfera(0.085, C, { x: 0.3 * l, y: 2.44, z: 0.78, n: 10 }).esfera(0.36, N, { x: 0.92 * l, y: 1.35, z: 0.42, sy: 1.25, n: 14 }).esfera(0.4, N, { x: 0.52 * l, y: 0.3, z: 0.86, n: 14 });
      m.esfera(0.33, N, { y: 2.16, z: 0.72, sx: 1.15, sy: 0.8, n: 16 }).esfera(0.13, C, { y: 2.29, z: 1.01, sx: 1.3, n: 12 });
      for (let i = -2; i <= 2; i++) m.esfera(0.035, C, { x: i * 0.085, y: 2.03 + i * i * 0.018, z: 1.02 - Math.abs(i) * 0.03, n: 7 });
      m.pon(new T.TorusGeometry(0.66, 0.17, 10, 30), '#e8612c', { y: 1.66, rx: PI / 2, sz: 0.8 }).bloque(0.32, 0.86, 0.13, '#e8612c', { x: 0.34, y: 1.28, z: 0.92, rx: -0.12, rz: 0.12, r: 0.05 }).bloque(0.33, 0.12, 0.14, '#fff1d6', { x: 0.385, y: 0.93, z: 0.965, rx: -0.12, rz: 0.12, r: 0.03 });
    });
    return arma(m);
  },
  /** Un pescado de la laguna, que salta. */
  pescadito(k = 1) { const m = new Modelo(); m.en({ s: k }, () => { m.esfera(0.5, '#3fa7b5', { sx: 1.5, sy: 0.78, sz: 0.5, n: 18 }).esfera(0.46, '#f6e7bd', { y: -0.09, sx: 1.42, sy: 0.66, sz: 0.5, n: 16 }); for (const l of [-1, 1]) m.esfera(0.075, '#23262b', { x: 0.5, y: 0.08, z: 0.2 * l, n: 8 }); m.pon(new T.ConeGeometry(0.42, 0.62, 4), '#f0a23a', { x: -0.92, rz: -PI / 2, sz: 0.3 }).pon(new T.ConeGeometry(0.24, 0.42, 4), '#f0a23a', { y: 0.46, rz: 0.5, sz: 0.3 }); }); return arma(m); },
  /** La boca del tubo de lava: el atajo del volcán. Un arco de basalto entre columnas de seis lados, monte encima, lo oscuro adentro y el labio liso, de tanto deslizarse. `k`: 1 para los de arriba; 0.54 para los de la plaza. */
  bocaDeLava(k = 1, izq = 7, hondo = 1.4) {
    const m = new Modelo(), az = semilla(41), W = 3, H = 6.5, tono = () => ['#5d5359', '#6b6067', '#4f464d', '#756a70'][(az() * 4) | 0], col = (x, z, h, r = 0.62) => m.en({ x, z, ry: az() * 0.5 }, () => m.cil(r, r * 1.04, h + hondo, tono(), { y: (h - hondo) / 2, n: 6 }).cil(r * 0.92, r, 0.16, '#8d8087', { y: h + 0.07, n: 6 }));
    const arcada = (w, h) => { const s = new T.Shape(); s.moveTo(-w, -0.4); s.lineTo(w, -0.4); s.lineTo(w, h - w); s.absarc(0, h - w, w, 0, PI, false); return new T.ShapeGeometry(s, 14); }, hueco = (w, h, z, c) => m.pon(arcada(w, h), c, { z });
    m.en({ s: k }, () => {
      for (const l of [-1, 1]) for (const [x, z, h, r] of [[3.35, 0.1, 5.2, 0.72], [4.4, -0.5, 4.1, 0.7], [3.9, 0.95, 2.7, 0.6], [5.2, 0.3, 2.3, 0.62], [4.6, 1.5, 1.3, 0.52], [3.7, -1.3, 6.3, 0.8], [5, -1.7, 4.6, 0.8]].slice(0, l < 0 ? izq : 7)) col(l * (x + 0.3 + az() * 0.2), z, h * (0.86 + az() * 0.24) * (l > 0 ? 0.9 : 1.04), r);
      if (izq < 7) for (const [x, y, z, r] of [[-3.5, 0.5, 1, 1.05], [-4.4, 1, 0.2, 1.2], [-3.9, 2.1, -0.2, 1.1], [-3.2, 0.3, 1.9, 0.7]]) m.pon(new T.IcosahedronGeometry(r, 0), tono(), { x, y, z, rx: az() * 3, ry: az() * 3 }); // donde la ladera se la come, piedra suelta
      // El arco: dovelas toscas de la misma piedra.
      for (let i = 0; i <= 10; i++) { const a = (i / 10) * PI, c = cos(a), s = sin(a); m.en({ x: c * (W + 0.42), y: 3.3 + s * (H - 2.9), z: 0.1, rz: a - PI / 2 }, () => m.pon(new T.CylinderGeometry(0.72, 0.8, 1.5, 6, 1), i === 5 ? '#8d8087' : tono(), { rx: PI / 2, ry: az() })); }
      for (let i = 0; i < 9; i++) { const a = mezcla(0.1, 0.9, i / 8) * PI; m.pon(new T.IcosahedronGeometry(1.5, 0), tono(), { x: cos(a) * 3.8, y: 3.3 + sin(a) * 4.2, z: -1.6, rx: az() * 3, ry: az() * 3, sz: 1.1 }); }
      for (let i = 0; i < 12; i++) { const a = mezcla(0.16, 0.86, i / 11) * PI; m.pon(new T.IcosahedronGeometry(mezcla(0.6, 1.15, az()), 1), ['#3f8a4a', '#55a052', '#2f7a46', '#7db84f'][i % 4], { x: cos(a) * 3.9 + az() - 0.5, y: 3.8 + sin(a) * 4.6, z: -0.9 - az() * 1.2, sy: 0.62 }); }
      // Lo oscuro: al fondo, negro; delante, velos que van oscureciendo a quien entra, para que nadie se corte de golpe contra una pared.
      hueco(W + 0.2, H + 0.1, -1.05, '#120c11');
      m.torno([[0, 0], [2.3, -0.02], [2.8, -0.2], [3, -0.5]], '#7b6f76', { y: 0.16, z: 0.7, sz: 0.62, n: 22 }).torno([[0, 0.03], [1.5, 0.02], [1.7, -0.02]], '#94878e', { y: 0.16, z: 0.75, sz: 0.66, n: 20 });
      for (const [x, z, c] of [[-3.1, 2, '#e86aa6'], [3.3, 2.1, '#f0a23a'], [-4.3, 2.3, '#4f9a48'], [2.6, 2.5, '#4f9a48']].filter((q) => izq === 7 || q[0] < -4)) for (let i = 0; i < 5; i++) m.esfera(0.2, i % 3 ? c : '#fff1dc', { x: x + az() * 0.9 - 0.45, y: 0.26 + az() * 0.3, z: z + az() * 0.5, n: 7 });
    });
    const G = arma(m), velo = new T.MeshBasicMaterial({ color: '#120c11', transparent: true, opacity: 0.155, depthWrite: false, fog: false });
    G.add(velos3(() => arcada(W + 0.1, H), -0.75, 0.6, 16, velo, k));
    return G;
  },
  // ── En la mano, en medidas de oso ──
  /** Un pan dulce, con su cuadrícula de azúcar. */
  panDulce(k = 1) {
    const m = new Modelo();
    m.en({ s: k }, () => { m.esfera(8.6, '#d9964a', { sy: 0.56, n: 22 }).esfera(8.1, '#fbe3b0', { y: 1.1, sy: 0.5, n: 22 }); m.sin(() => { for (const q of [-4, 0, 4]) for (const g of [0.6, -0.6]) m.en({ ry: g }, () => m.tubo([[q, 2.6, -6.4], [q, 5.3 - Math.abs(q) * 0.12, 0], [q, 2.6, 6.4]], 0.45, '#d9964a', { n: 5, tramos: 10 })); }); });
    return arma(m);
  },
  /** El lápiz grande con que se marca la altura. En medidas de oso. */
  lapizTres(c = '#e0493c') { const m = new Modelo(); m.en({ rz: 1.2, rx: 0.2 }, () => m.cil(2.2, 2.2, 26, c, { y: 4, n: 6 }).pon(new T.ConeGeometry(2.2, 6, 6), '#f0d9a8', { y: 20 }).pon(new T.ConeGeometry(0.8, 2.2, 6), '#23262b', { y: 22 }).cil(2.3, 2.3, 3, '#f3b8b0', { y: -10, n: 8 })); return arma(m); },
  /** La escoba al hombro, como la lanza de quien hace la ronda: el palo sube por la mano y las ramas van arriba. */
  escobaDeRonda() {
    const m = new Modelo(), az = semilla(5);
    m.cil(1.5, 1.7, 118, '#b97d43', { y: 26, n: 9 }).torno([[0, 82], [3.2, 82.4], [6, 86], [8.6, 98], [9.2, 104], [6, 105], [0, 104]], '#d9b25a', { sz: 0.62, n: 18 });
    for (const y of [86, 90]) m.pon(new T.TorusGeometry(6.4, 1, 6, 20), '#c2352f', { y, rx: PI / 2, sy: 0.62 });
    for (let i = 0; i < 16; i++) m.tubo([[(i / 15 - 0.5) * 16, 100, 0], [(i / 15 - 0.5) * 19 + az() * 2, 107 + az() * 4, az() * 3 - 1.5]], 0.7, '#e2c06a', { n: 5, tramos: 1 });
    return arma(m);
  },
  /** Una corona de papel, de las que se hacen en la escuela: picos recortados y círculos pintados. Va en la cabeza, en medidas de oso. */
  coronaDePapel() {
    const m = new Modelo(), N = 48, R = 21, alto = (i) => 7 + 8.5 * (1 - Math.abs((((i / N) * 8) % 1) - 0.5) * 2);
    m.pon(tira(N, (u, v) => { const a = u * 2 * PI, h = mezcla(0, alto(u * N), v), r = R + h * 0.12; return [sin(a) * r, h, cos(a) * r * 0.95]; }), '#ffc53a');
    for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * 2 * PI; m.en({ ry: a }, () => m.cil(2.1, 2.1, 0.7, ['#e0493c', '#3f7fd0', '#3fae6a', '#fff4de'][i % 4], { y: 6, z: R * 0.98 + 1.4, rx: PI / 2 - 0.12, n: 14 })); }
    return arma(m);
  },
  /** El libro grande, abierto en las piernas de quien lee: se ven sus dibujos. */
  libroGrande(k = 1) {
    const m = new Modelo();
    m.en({ s: k }, () => {
      for (const l of [-1, 1]) m.en({ rz: 0.16 * l }, () => {
        m.bloque(24, 1.4, 31, '#8f2f3a', { x: 12.4 * l, y: 0, r: 0.6 }).bloque(22.4, 3, 28.6, '#fff8e8', { x: 11.8 * l, y: 2, r: 0.8 });
        m.sin(() => { for (let i = 0; i < 6; i++) if (l > 0 || i > 3) m.caja(16 - (i % 3) * 2.4, 0.2, 1.1, '#9a8a78', { x: 11.6 * l, y: 3.6, z: -9.6 + i * 4 }); if (l < 0) { m.caja(17, 0.2, 12, '#a9dcea', { x: -11.6, y: 3.6, z: -5.6 }); m.en({ x: -11.6, y: 3.75, z: -1.2, rx: -PI / 2 }, () => { const s = new T.Shape([[-7.5, 0], [-1, 8.4], [1.4, 6.4], [7.5, 0]].map((q) => new T.Vector2(...q))); m.pon(new T.ShapeGeometry(s), '#8f9a6a', {}); }); m.cil(1.5, 1.5, 0.3, '#ffc53a', { x: -5.6, y: 3.7, z: -9, n: 14 }); } });
      });
      m.bloque(2.2, 2.2, 31.4, '#6b2029', { y: -0.4, r: 0.8 });
    });
    return arma(m);
  },
};
/** Una tira cerrada que se ve por los dos lados. */
function tira(N, f) { const g = new T.PlaneGeometry(1, 1, N, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...f(p.getX(i) + 0.5, p.getY(i) + 0.5)); const a = g.index.array, b = Array.from(a); for (let i = 0; i < b.length; i += 3) [b[i], b[i + 1]] = [b[i + 1], b[i]]; g.setIndex([...a, ...b]); g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < p.count; i++) n.setXYZ(i, p.getX(i) / 21, 0.1, p.getZ(i) / 21); return g; }
/** Una malla de `a` × `b` pasos, que se ve por los dos lados. */
function malla2(a, b, f) {
  // El revés lleva sus propios vértices, con la luz al revés: si los comparte, el brillo sale negro.
  const g = new T.PlaneGeometry(1, 1, a, b), p = g.attributes.position, G = new T.BufferGeometry();
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...f(p.getX(i) + 0.5, p.getY(i) + 0.5));
  g.computeVertexNormals();
  const n = Array.from(g.attributes.normal.array), q = Array.from(g.index.array), r = q.map((i) => i + p.count);
  for (let i = 0; i < r.length; i += 3) [r[i], r[i + 1]] = [r[i + 1], r[i]];
  G.setAttribute('position', new T.Float32BufferAttribute([...p.array, ...p.array], 3));
  G.setAttribute('normal', new T.Float32BufferAttribute([...n, ...n.map((x) => -x)], 3));
  G.setIndex([...q, ...r]);
  return G;
}
/** Una lámina echada, con su ondulación. */
function lamina3(a, f, alto) { const g = new T.PlaneGeometry(a, f, 3, 14).rotateX(-PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, alto(p.getX(i), p.getZ(i))); g.computeVertexNormals(); return g; }
/** En estas piezas nada va «sin contorno»: es la misma llamada, para usar los dibujos planos igual. */
Modelo.prototype.sin ??= function (f) { f(this); return this; };
