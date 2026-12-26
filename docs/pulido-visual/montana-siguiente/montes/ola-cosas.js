// ── Las cosas de la gente del puerto. Este texto entra en utileria.js: todo en medidas de oso (100 = su altura), apoyado en y = 0. ──
const PH = { tabla: '#a9743f', tabla2: '#7c5230', brea: '#2f3138', crema: '#fbeed3', roja: '#c4472f', roja2: '#8f2f22', mostaza: '#dba23a', verde: '#2c7f7a', verde2: '#1f5f5c', laton: '#e6b04a', hierro: '#4b5560', hielo: '#7fd8d6', hielo2: '#d6fbf6', hielo3: '#4fb4b8', lona: '#f3e6c6', cobre: '#c07445', cobre2: '#8a4a2a', plata: '#a9c3cf' };
/** Lo que alumbra de una cosa: su vidrio o su brasa, y el halo. */
const luzDe = (g, haz, lista, c = '#ffb04a', k = 0.45, noche = '#ffc765') => { const v = new Modelo(); haz(v); g.add(new T.Mesh(v.geometria(), brillo({ vertexColors: true, noche })), halos(lista, c, k)); return g; };
/** Un pescado acostado, de `l` de largo. */
const pescado = (m, l, c, o) => m.en(o, () => { m.tubo([[-l * 0.5, 0, 0], [-l * 0.2, 0, 0], [l * 0.2, 0, 0], [l * 0.42, 0, 0]], (t) => l * (0.05 + 0.13 * sin(PI * Math.min(1, t * 1.06)) ** 0.8), c, { n: 12, tramos: 12 }); for (const s of [-1, 1]) m.tubo([[-l * 0.46, 0, 0], [-l * 0.64, l * 0.02, l * 0.15 * s]], (t) => l * (0.05 - 0.02 * t), c, { n: 6, tramos: 3 }); m.sin(() => m.esfera(l * 0.028, PH.brea, { x: l * 0.3, y: l * 0.07, z: l * 0.07, n: 7 })); });
const DE_LA_OLA = {
  /** La olla del caldo: cobre sobre un brasero de tres patas, con la brasa encendida, su cucharón y tres tazones en el borde de una mesita. */
  ollaOla() {
    const m = new Modelo();
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5, X = cos(a), Z = sin(a); m.tubo([[X * 30, 0, Z * 30], [X * 25, 12, Z * 25], [X * 23, 25, Z * 23]], 2.2, PH.hierro, { n: 8, tramos: 6 }).esfera(3, PH.hierro, { x: X * 30, y: 1.6, z: Z * 30, n: 8 }); }
    m.torno([[0, 8], [20, 8], [25, 14], [26, 21], [23.4, 21], [22, 15], [0, 14]], PH.hierro, { n: 30 });
    m.torno([[0, 22], [17, 22], [27, 28], [30, 39], [28.6, 50], [25.4, 55], [28, 57.4], [25.6, 59], [23, 56], [24, 49], [0, 49]], (_x, y) => (y < 30 ? PH.cobre2 : PH.cobre), { n: 36 }).torno([[0, 51.4], [24, 51.4]], '#f3c46a', { n: 26 });
    m.sin(() => { for (const [x, z, c] of [[-8, 4, '#e8604a'], [6, -7, PH.crema], [9, 8, '#4f9a5c'], [-3, -12, '#e8604a'], [-14, -6, '#4f9a5c'], [1, 14, PH.crema]]) m.esfera(2.6, c, { x, y: 51.6, z, sy: 0.5, n: 9 }); });
    for (const l of [-1, 1]) m.tubo([[27 * l, 46, 0], [35 * l, 47, 0], [35 * l, 52, 0], [27 * l, 52.4, 0]], 1.6, PH.laton, { n: 8, tramos: 14 });
    // La mesita, con los tazones.
    m.en({ x: 58, z: 4 }, () => { m.cil(17, 17, 3.4, PH.tabla, { y: 34, n: 22 }).cil(3.4, 4.4, 33, PH.tabla2, { y: 16.6, n: 10 }).cil(11, 13, 3, PH.tabla2, { y: 1.5, n: 16 }); for (const [x, z, c] of [[-6, -6, PH.verde], [7, -3, PH.mostaza], [-1, 8, PH.roja]]) m.torno([[0, 36], [3.4, 36], [6.4, 40.4], [6.8, 43], [5.8, 43], [5, 40.6], [0, 40]], c, { x, z, n: 16 }); });
    const g = malla(m);
    return luzDe(g, (v) => { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 4 + (i % 3) * 7; v.esfera(4.4, i % 2 ? '#ff8a3a' : '#ffb24a', { x: cos(a) * r, y: 16, z: sin(a) * r, sy: 0.6, n: 8 }); } }, [[0, 20, 6, 46]], '#ff8a3a', 0.5);
  },
  /** El bote que se calafatea: boca abajo sobre dos caballetes, a la altura de la cintura, con sus costuras negras, un cabo de estopa que sale de la costura y el balde de brea. */
  boteOla() {
    const m = new Modelo(), N = 26, K = 14, L = 150, M_ = 27, A = 31, p = (u, v) => { const w = Math.max(0.03, 1 - Math.abs(2 * u - 1) ** 2.6), a = PI * v; return [(u - 0.5) * L, 30 + A * sin(a) * (0.8 + 0.2 * w) - 5 * (1 - w) + 3, -M_ * w * cos(a) * (1 - 0.16 * sin(a))]; };
    const P = [], I = [], C = [], c = new T.Color(), tono = (v) => (Math.abs(v - 0.5) < 0.06 ? PH.crema : v < 0.13 || v > 0.87 ? PH.mostaza : PH.verde);
    for (let i = 0; i <= N; i++) for (let j = 0; j <= K; j++) { P.push(...p(i / N, j / K)); c.set(tono(j / K)); C.push(c.r, c.g, c.b); }
    for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const a = i * (K + 1) + j, b = a + K + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); m.pon(q, (_x, _y, _z, i) => (i === undefined ? PH.verde : PH.verde));
    m.tubo(Array.from({ length: 19 }, (_, i) => { const [x, y] = p(0.02 + (i / 18) * 0.96, 0.5); return [x, y + 1, 0]; }), 2.3, PH.crema, { n: 8, tramos: 40 });
    for (const l of [0, 1]) m.tubo(Array.from({ length: 19 }, (_, i) => p(0.01 + (i / 18) * 0.98, l ? 0.985 : 0.015)), 2.2, PH.mostaza, { n: 8, tramos: 40 });
    m.sin(() => { for (const v of [0.18, 0.32, 0.68, 0.82]) m.tubo(Array.from({ length: 15 }, (_, i) => { const [x, y, z] = p(0.05 + (i / 14) * 0.9, v); return [x, y + 0.3, z * 1.012]; }), 0.75, PH.brea, { n: 5, tramos: 34 }); });
    // La estopa que se mete: sale de la costura de enfrente y cae.
    const [ex, ey, ez] = p(0.5, 0.82); m.tubo([[ex, ey, ez + 0.6], [ex + 7, ey - 5, ez + 3], [ex + 10, ey - 16, ez + 4.6], [ex + 15, ey - 25, ez + 6]], (t) => 1.5 + 0.7 * t, '#d9b981', { n: 7, tramos: 14 });
    for (const x of [-42, 42]) { m.caja(6, 5, 58, PH.tabla, { x, y: 27.6 }); for (const z of [-22, 22]) for (const l of [-1, 1]) m.tubo([[x + 1.5 * l, 26, z], [x + 10 * l, 0, z * 1.18]], 2.2, PH.tabla2, { n: 6, tramos: 1 }); }
    m.en({ x: 66, z: 36 }, () => { m.torno([[0, 0], [8, 0], [9.6, 15], [8.4, 15], [7.4, 4], [0, 4]], PH.hierro, { n: 18 }).torno([[0, 12], [8.4, 12]], PH.brea, { n: 16 }).tubo([[4, 10, 0], [10, 27, 3]], 1.2, PH.tabla, { n: 6, tramos: 1 }).tubo([[-9, 14.6, 0], [-6, 22, 0], [6, 22, 0], [9, 14.6, 0]], 0.7, PH.hierro, { n: 6, tramos: 12 }); });
    return malla(m);
  },
  /** El hielo de la mañana: cinco bloques cortados, apilados con paja, y la sierra de dos manos apoyada. */
  hieloOla() {
    const m = new Modelo(), bloque_ = (x, y, z, ry) => { m.bloque(30, 21, 23, PH.hielo, { x, y: y + 10.5, z, ry, r: 2.2 }); m.en({ x, y: y + 10.5, z, ry }, () => m.sin(() => m.bloque(21, 2.4, 0.8, PH.hielo2, { y: 6.6, z: 11.6, r: 0.3 }).bloque(2.4, 9, 0.8, PH.hielo2, { x: -10.4, z: 11.6, r: 0.3 }).bloque(24, 0.8, 16, PH.hielo2, { y: 10.4, r: 0.3 }).esfera(1.3, PH.hielo2, { x: 5, y: -2, z: 11.6, n: 7 }).esfera(0.9, PH.hielo2, { x: 9, y: 1, z: 11.6, n: 7 }))); };
    m.bloque(100, 4, 34, PH.tabla, { y: 4.6, r: 1 }); for (const x of [-36, 0, 36]) m.bloque(8, 3.4, 38, PH.tabla2, { x, y: 1.7, r: 0.8 });
    bloque_(-33, 6.6, 0, 0.05); bloque_(0, 6.6, 1, -0.06); bloque_(33, 6.6, -1, 0.09); bloque_(-16, 27.6, 0, -0.1); bloque_(17, 27.6, 0, 0.12);
    for (let i = 0; i < 16; i++) m.tubo([[-44 + i * 5.8, 27.8, 12 - (i % 3) * 9], [-40 + i * 5.8, 28.8 + (i % 2), 15 - (i % 4) * 7]], 0.7, '#e2c06a', { n: 4, tramos: 1 });
    // La sierra, apoyada en el costado: hoja con dientes y mango de cruz.
    m.en({ x: 58, y: 0, z: 6, rz: 0.24 }, () => { m.bloque(9, 58, 1.4, PH.plata, { y: 33, r: 0.4 }); for (let i = 0; i < 11; i++) m.cil(0, 2.2, 4, PH.plata, { x: -5.6, y: 8 + i * 5, rz: PI / 2, n: 4 }); m.cil(2.2, 2.2, 24, PH.tabla, { y: 65, rz: PI / 2, n: 10 }).cil(1.8, 1.8, 6, PH.hierro, { y: 61, n: 8 }); });
    return malla(m);
  },
  /** El trineo del reparto: patines rojos, la caja del pan, el barrilito y el farol de atrás. El arnés queda delante, en el suelo. */
  trineoOla() {
    const m = new Modelo();
    for (const l of [-1, 1]) { m.tubo([[-62, 4, 17 * l], [30, 4, 17 * l], [54, 9, 17 * l], [62, 24, 15 * l], [52, 33, 12 * l]], 2.8, PH.roja, { n: 9, tramos: 30 }); for (const x of [-46, -10, 24]) m.tubo([[x, 5, 17 * l], [x, 22, 14 * l]], 2.2, PH.tabla2, { n: 7, tramos: 1 }); }
    for (let i = 0; i < 5; i++) m.bloque(18, 3, 36, i % 2 ? PH.tabla : '#b98450', { x: -47 + i * 19, y: 23.4, r: 0.8 }); m.tubo([[52, 33, -12], [55, 34, 0], [52, 33, 12]], 2.6, PH.roja, { n: 8, tramos: 10 });
    m.bloque(30, 21, 28, PH.mostaza, { x: -34, y: 35.6, r: 1.6 }).bloque(31.4, 3, 29.4, PH.tabla2, { x: -34, y: 34, r: 0.8 }).bloque(24, 17, 25, PH.verde, { x: -1, y: 33.6, ry: 0.12, r: 1.6 }).bloque(25.4, 3, 26, PH.crema, { x: -1, y: 34, ry: 0.12, r: 0.8 });
    m.en({ x: 26, y: 34, rz: PI / 2 }, () => { m.torno([[0, -13], [8.4, -13], [10.6, 0], [8.4, 13], [0, 13]], PH.tabla, { n: 20 }); for (const y of [-8, 8]) m.cil(10.2, 10.2, 2.4, PH.laton, { y, n: 20 }); });
    for (const l of [-1, 1]) m.tubo([[-58, 24, 13 * l], [-66, 48, 12 * l], [-64, 62, 9 * l]], 2.2, PH.tabla2, { n: 8, tramos: 10 }); m.cil(2.3, 2.3, 24, PH.crema, { x: -64, y: 62, rx: PI / 2, n: 10 });
    m.tubo([[55, 32, 0], [72, 14, 2], [88, 1.6, 4], [104, 1.6, -4], [112, 1.6, 3]], 1.1, PH.crema, { n: 6, tramos: 26 }); for (const [x, y] of [[-36, 47.4], [-32, 47.4]]) m.sin(() => m.bloque(3, 1, 27, PH.crema, { x, y, r: 0.3 }));
    m.en({ x: -60, y: 66, z: 18 }, () => { m.cil(0.9, 0.9, 10, PH.hierro, { y: -2, z: -5, rx: PI / 2, n: 6 }).cil(1.4, 5.6, 4.4, PH.laton, { y: -5, n: 12 }).cil(5.8, 5.8, 2, PH.laton, { y: -18.6, n: 12 }); });
    return luzDe(malla(m), (v) => v.cil(4.4, 4.8, 10.6, '#ffe3a0', { x: -60, y: 54.4, z: 18, n: 12 }), [[-60, 54, 18, 26]], '#ffb04a', 0.4);
  },
  /** Una boya en su cama de tablas, lista para salir: listada, con su jaula y la lámpara encima. `luz`: 1 encendida, 0 sin prender. */
  boyaOla(luz = 1) {
    const m = new Modelo();
    for (const l of [-1, 1]) m.bloque(8, 8, 52, PH.tabla2, { x: 17 * l, y: 4, r: 1.4 }); m.bloque(56, 5, 9, PH.tabla, { y: 9.6, z: 15, r: 1 }).bloque(56, 5, 9, PH.tabla, { y: 9.6, z: -15, r: 1 });
    m.torno([[0, 8], [12, 9], [24, 17], [27, 28]], PH.roja, { n: 36 }).torno([[27, 28], [26.4, 33], [22.4, 40.4]], PH.crema, { n: 36 }).torno([[22.4, 40.4], [16, 45], [9.4, 47], [8.8, 56]], PH.roja, { n: 32 }).torno([[8.8, 56], [7.9, 66]], PH.crema, { n: 26 }).torno([[7.9, 66], [7, 76], [0, 76]], PH.roja, { n: 26 });
    m.torno([[27.6, 26], [30, 28], [27.6, 30]], PH.brea, { n: 34 }).cil(9, 9, 2.6, PH.laton, { y: 77, n: 18 });
    for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.4; m.tubo([[cos(a) * 7.8, 78, sin(a) * 7.8], [cos(a) * 8.4, 88, sin(a) * 8.4], [cos(a) * 3, 97.4, sin(a) * 3]], 0.9, PH.laton, { n: 6, tramos: 8 }); } m.torno([[0, 101], [2.4, 98], [5, 95.6], [0, 95.6]], PH.laton, { n: 12 });
    if (!luz) { m.esfera(6.2, '#8fa9b0', { y: 86, sy: 1.15, n: 14 }); return malla(m); }
    return luzDe(malla(m), (v) => v.esfera(6.2, '#ffe3a0', { y: 86, sy: 1.15, n: 14 }), [[0, 86, 4, 30]], '#ffb04a', 0.34);
  },
  /** El mostrador del pescado: una mesa con hielo picado, tres pescados y la balanza de latón. */
  pescadosOla() {
    const m = new Modelo();
    m.bloque(84, 5, 38, PH.tabla, { y: 38, r: 1.2 }).bloque(86, 9, 3, PH.verde, { y: 40, z: 19.6, r: 1 }); for (const x of [-36, 36]) for (const z of [-14, 14]) m.bloque(5, 36, 5, PH.tabla2, { x, y: 18, z, r: 0.8 }); m.bloque(74, 3, 4, PH.tabla2, { y: 12, r: 0.8 });
    m.bloque(54, 6, 30, PH.hielo2, { x: -12, y: 42, r: 2.4 }); for (let i = 0; i < 26; i++) m.bloque(5 + (i % 3), 4, 5, i % 2 ? PH.hielo2 : PH.hielo, { x: -36 + (i * 7.3) % 49, y: 45, z: -12 + (i * 5.1) % 25, ry: i, rz: i * 0.4, r: 0.8 });
    pescado(m, 32, '#e8604a', { x: -20, y: 50, z: 7, ry: 0.12 }); pescado(m, 30, PH.plata, { x: -8, y: 50, z: -1, ry: -0.1 }); pescado(m, 32, '#f0b544', { x: -20, y: 50, z: -9, ry: 0.06 });
    m.en({ x: 29, y: 40.6 }, () => m.cil(6, 7, 3, PH.laton, { y: 1.5, n: 16 }).cil(1.5, 1.5, 24, PH.laton, { y: 14, n: 8 }).cil(1.1, 1.1, 26, PH.laton, { y: 25, rz: PI / 2 + 0.12, n: 8 }).esfera(2.2, PH.laton, { y: 27, n: 10 }).torno([[0, 0], [6, 0.8], [7.4, 2.4], [6.6, 2.4], [0, 1.4]], PH.laton, { x: -12, y: 9, n: 16 }).torno([[0, 0], [6, 0.8], [7.4, 2.4], [6.6, 2.4], [0, 1.4]], PH.laton, { x: 12, y: 6, n: 16 }).tubo([[-12, 26.4, 0], [-12, 10, 0]], 0.4, PH.hierro, { n: 4, tramos: 1 }).tubo([[12, 23.6, 0], [12, 7, 0]], 0.4, PH.hierro, { n: 4, tramos: 1 }));
    return malla(m);
  },
  /** Lo de quien cose velas: un baúl abierto con dos rollos de lona, los carretes y la banqueta. */
  velasOla() {
    const m = new Modelo();
    m.bloque(52, 20, 30, PH.roja, { y: 11, r: 1.8 }); for (const x of [-20, 20]) m.bloque(4, 20.6, 30.8, PH.laton, { x, y: 11, r: 0.8 }); m.en({ y: 21, z: -15, rx: -0.42 }, () => m.bloque(52, 3.4, 24, PH.roja, { y: 11, rx: PI / 2, r: 1.2 }));
    for (const [x, z, c, r] of [[-10, -3, PH.lona, 7.6], [9, 3, PH.lona, 7], [1, 8, PH.mostaza, 5]]) { m.cil(r, r, 38, c, { x, y: 25, z, rz: PI / 2 - 0.1, n: 18 }); for (const k of [-10, 10]) m.cil(r + 0.6, r + 0.6, 2, PH.tabla2, { x: x + k, y: 25 + k * 0.1, z, rz: PI / 2 - 0.1, n: 18 }); }
    for (const [x, z, c] of [[34, 8, PH.roja], [42, 0, PH.verde], [35, -7, PH.mostaza]]) m.cil(4.6, 4.6, 1.6, PH.tabla, { x, y: 0.8, z, n: 12 }).cil(3.4, 3.4, 8, c, { x, y: 5.4, z, n: 12 }).cil(4.6, 4.6, 1.6, PH.tabla, { x, y: 10, z, n: 12 });
    return malla(m);
  },
  /** La vela de correr de los niños: patines, una tabla y su velita listada, clavada. */
  velitaOla(c = PH.verde) {
    const m = new Modelo();
    m.bloque(46, 3.4, 18, PH.tabla, { y: 9, r: 1.4 }).bloque(6, 3, 34, PH.tabla2, { x: 14, y: 7, r: 1 }); for (const [x, z] of [[14, 16], [14, -16], [-20, 0]]) m.bloque(18, 1.2, 1.6, PH.plata, { x, y: 0.8, z, r: 0.4 }).bloque(4, 6, 1.6, PH.plata, { x, y: 4, z, r: 0.4 });
    m.cil(1.3, 1.6, 74, PH.tabla2, { x: 6, y: 46, n: 8 }).esfera(2.6, PH.laton, { x: 6, y: 84, n: 10 }).cil(1.1, 1.1, 38, PH.tabla2, { x: -12, y: 19, rz: PI / 2 + 0.06, n: 7 });
    for (let i = 0; i < 6; i++) { const y0 = 21 + i * 9.6, y1 = y0 + 9.6, w = (y) => 34 * (1 - (y - 21) / 60), P = [], N = 6; for (let k = 0; k <= N; k++) for (const y of [y0, y1]) { const u = k / N; P.push(4.6 - u * w(y), y, 6 * sin(PI * u) * (1 - (y - 21) / 66)); } const I = []; for (let k = 0; k < N; k++) { const a = k * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3, a, a + 2, a + 1, a + 2, a + 3, a + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); m.pon(g, i % 2 ? PH.lona : c); }
    return malla(m);
  },
};
