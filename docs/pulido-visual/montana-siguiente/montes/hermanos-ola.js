// ── Las cosas de los tres en la ola. Va después de hermanos-cosas.js y de los ayudantes de hermanos-ceiba.js (hojaRoja, vidrioRojo y pasoConLuz). En metros. ──
const huellas3 = (m, x0 = 0) => { for (const [x, s, c] of [[-0.72, 1.1, '#24427e'], [0.08, 0.9, '#4f97dc'], [0.74, 0.72, '#d9553b']]) { m.pon(new T.CylinderGeometry(0.2 * s, 0.2 * s, 0.05, 14), c, { x: x + x0, y: -0.1, z: 0.12, rx: PI / 2, sz: 0.85 }); for (const g of [-0.62, 0, 0.62]) m.pon(new T.CylinderGeometry(0.085 * s, 0.085 * s, 0.05, 9), c, { x: x + x0 + sin(g) * 0.31 * s, y: -0.1 + cos(g) * 0.31 * s, z: 0.12, rx: PI / 2 }); } };
/** Una huella en su medallón crema, acostada sobre una superficie curva: `f(a, b)` da el punto y se mide ahí hacia dónde mira. */
const medallon = (m, f, a, b, s, c, da = 0.02) => { const P = new T.Vector3(...f(a, b)), A = new T.Vector3(...f(a + da, b)).sub(P).normalize(), B = new T.Vector3(...f(a, b + 0.03)).sub(P), N = new T.Vector3().crossVectors(A, B).normalize(); if (N.x * P.x < 0) { N.negate(); A.negate(); } const Y = new T.Vector3().crossVectors(N, A).normalize(), e = new T.Euler().setFromRotationMatrix(new T.Matrix4().makeBasis(A, Y, N), 'YXZ'); m.en({ x: P.x, y: P.y, z: P.z, rx: e.x, ry: e.y, rz: e.z, s }, () => { m.pon(new T.CylinderGeometry(0.5, 0.5, 0.1, 22), '#fff3dc', { rx: PI / 2 }).pon(new T.CylinderGeometry(0.2, 0.2, 0.05, 14), c, { y: -0.1, z: 0.06, rx: PI / 2, sz: 0.85 }); for (const g of [-0.62, 0, 0.62]) m.pon(new T.CylinderGeometry(0.085, 0.085, 0.05, 9), c, { x: sin(g) * 0.31, y: -0.1 + cos(g) * 0.31, z: 0.06, rx: PI / 2 }); }); };
const DE_LA_OLA = {
  /** El botecito de bajar: una barca de tres bancos con dos duelas de tonel por patines. Mira a z. El asiento de cada banco: [z, y] en BANCOS del guion. */
  botecito() {
    const m = new Modelo(), L = 7.2, B = 1.42, N = 34, K = 18, w = (u) => B * Math.max(0.02, 1 - Math.abs(2 * u - 0.92) ** 2.6 * (u > 0.46 ? 0.96 : 0.42)) ** 0.7, alto = (u) => 1.12 + 0.75 * Math.max(0, (u - 0.6) / 0.4) ** 1.8 + 0.22 * Math.max(0, (0.3 - u) / 0.3) ** 1.6, bajo = (u) => 0.3 + 0.62 * Math.max(0, (u - 0.72) / 0.28) ** 1.9;
    const p = (u, v, k = 1) => { const e = Math.abs(v), W = w(u) * k; return [Math.sign(v) * W * e ** 0.62, bajo(u) + (1 - k) * 0.8 + (alto(u) - bajo(u) - (1 - k) * 0.8) * e ** 2.6, (u - 0.5) * L + 0.35 * e * pasoH(0.8, 1, u)]; };
    for (const k of [1, 0.93]) { const P = [], I = [], Q = [], c = new T.Color(); for (let i = 0; i <= N; i++) for (let j = 0; j <= K; j++) { const u = i / N, v = (j / K) * 2 - 1, q = p(u, v, k); P.push(...q); const d = alto(u) - q[1]; c.set(k < 1 ? '#d9ad74' : d < 0.17 ? '#fff3dc' : d < 0.27 ? '#1f7f8a' : '#d2452f').multiplyScalar(j % 2 ? 0.96 : 1.03).toArray(Q, Q.length); if (i < N && j < K) { const a = i * (K + 1) + j, b = a + K + 1; k === 1 ? I.push(a, a + 1, b, a + 1, b + 1, b) : I.push(a, b, a + 1, a + 1, b, b + 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); m.pon(g, new Float32Array(Q)); }
    m.tubo([...Array.from({ length: 17 }, (_, i) => p(i / 16, 1, 0.97)), ...Array.from({ length: 17 }, (_, i) => p(1 - i / 16, -1, 0.97)), p(0, 1, 0.97)], 0.085, '#8a5230', { n: 7, tramos: 90 });
    { const q = [], ix = []; for (let j = 0; j <= K; j++) q.push(...p(0, (j / K) * 2 - 1)); q.push(0, alto(0), -L / 2); for (let j = 0; j < K; j++) ix.push(K + 1, j + 1, j); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(q, 3)); g.setIndex(ix); g.computeVertexNormals(); m.pon(g, '#d2452f'); m.pon(g.clone().scale(-1, 1, 1).translate(0, 0, 0.1), '#d9ad74'); } // la popa
    for (const [z, W] of [[-2.15, 1.2], [-0.2, 1.36], [1.55, 1.16]]) m.bloque(W * 2, 0.12, 0.62, '#e0b57c', { y: 0.86, z, r: 0.03 });
    // Las duelas: dos patines que se levantan adelante, con sus tacos.
    for (const l of [-1, 1]) { m.tubo([[l * 0.66, 0.1, -3.2], [l * 0.66, 0.08, 0], [l * 0.64, 0.1, 1.9], [l * 0.5, 0.26, 2.75], [l * 0.26, 0.62, 3.45], [l * 0.06, 0.98, 3.82]], 0.1, '#b9853f', { n: 7, tramos: 26 }); for (const z of [-2.4, -0.2, 1.6]) m.bloque(0.2, 0.34, 0.3, '#8a5230', { x: l * 0.66, y: 0.27, z, r: 0.03 }); }
    for (const l of [-1, 1]) for (const [u, s, c] of [[0.69, 0.62, '#24427e'], [0.77, 0.52, '#4f97dc'], [0.84, 0.43, '#d9553b']]) medallon(m, p, u, l * 0.8, s, c);
    // La argolla y el cabo, en la proa; atrás, su banderín.
    m.pon(new T.TorusGeometry(0.15, 0.04, 6, 14), '#dba544', { y: 1.72, z: 3.98 }).tubo([[0, 1.62, 4.02], [0.35, 1.5, 3.7], [0.5, 1.2, 3.1], [0.3, 1.02, 2.5]], 0.04, '#ead7a8', { n: 5, tramos: 12 });
    m.cil(0.045, 0.05, 1.9, '#8a5230', { x: 0.95, y: 1.95, z: -3.35, n: 7 }).esfera(0.09, '#dba544', { x: 0.95, y: 2.94, z: -3.35, n: 9 }); m.pon(malla2(8, 3, (u, v) => [0.95 + 0.1 * sin(u * 6) * u, 2.82 - v * 0.62 * (1 - 0.55 * u) - 0.17 * u, -3.4 - 1.05 * u]), '#f2b431').pon(malla2(8, 3, (u, v) => [0.95 + 0.1 * sin(u * 6) * u + 0.01, 2.82 - (1 - v) * 0.62 * (1 - 0.55 * u) - 0.17 * u, -3.4 - 1.05 * u]), '#f2b431');
    return arma(m);
  },
  /** Los dos surcos que deja. `P`: por dónde pasó, [x, y, z]. */
  surcos(P) { const m = new Modelo(); if (P.length > 1) for (const l of [-1, 1]) m.tubo(P.map(([x, y, z], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dz = b[2] - a[2], d = Math.hypot(dx, dz) || 1; return [x + (l * 0.66 * dz) / d, y - 0.03, z - (l * 0.66 * dx) / d]; }), 0.12, '#b9dbe8', { n: 5, tramos: P.length * 3 }); return arma(m); },
  /** La nieve que levanta: bolas blandas, cada una donde va. `l`: [x, y, z, tamaño]. */
  polvoDeNieve(l = []) { const m = new Modelo(); l.forEach(([x, y, z, s], i) => m.pon(new T.IcosahedronGeometry(s, 1), i % 4 ? '#ffffff' : '#d9edf5', { x, y, z, sy: 0.85, ry: i })); return arma(m); },
  /** La lengua de nieve del pie: desvía la cinta de la pasarela y la acuesta sobre el hielo. `P`: su eje, [x, y, z]. Lomo de tres metros y faldas que caen al hielo. */
  lengua(P) {
    const m = new Modelo(), c = new T.CatmullRomCurve3(P.map((q) => new T.Vector3(...q)), false, 'catmullrom', 0.5), N = 72, K = 30, q = new T.Vector3(), d = new T.Vector3(), V = [], I = [], C = [], col = new T.Color();
    for (let i = 0; i <= N; i++) { const u = i / N; c.getPoint(u, q); c.getTangent(u, d); const L = Math.hypot(d.x, d.z) || 1, nx = d.z / L, nz = -d.x / L, alto = Math.max(0.5, Math.min(q.y - 13.6, 0.55 + 7 * pasoH(0.12, 0.5, u))), fin = 1 - pasoH(0.86, 1, u); for (let j = 0; j <= K; j++) { const v = (j / K) * 2 - 1, e = Math.abs(v), W = 1.35 + 0.35 * sin(u * 9 + (v > 0 ? 2 : 0)) * u, falda = 0.3 + alto * (v > 0 ? 0.62 : 0.4), k = pasoH(0.42, 1, e), w = Math.sign(v) * (Math.min(e / 0.42, 1) * W + Math.max(0, (e - 0.42) / 0.58) * falda) * (0.35 + 0.65 * fin ** 0.5) * (0.45 + 0.55 * pasoH(0, 0.2, u)); V.push(q.x + nx * w, q.y - alto * k - 0.09 * (1 - Math.min(1, e / 0.42)) - (1 - fin) * 0.45, q.z + nz * w); { const h = q.y - alto * k, orla = 0.24, veta = Math.abs(((h * 0.62 + 0.25 * sin(u * 11)) % 1) - 0.5); col.set(k < orla || alto < 1.2 ? '#fbfdff' : veta < 0.07 ? '#cfeef0' : ['#58b9c6', '#46aabb', '#6ac4ce'][Math.floor(h * 0.62 + 0.25 * sin(u * 11) + 0.5) % 3]).toArray(C, C.length); } if (i < N && j < K) { const a = i * (K + 1) + j, b = a + K + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setIndex(I); g.computeVertexNormals(); if (g.attributes.normal.getY(9) < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.setIndex(I); g.computeVertexNormals(); } m.pon(g, new Float32Array(C)); return arma(m);
  },
  /** La escotilla del atajo: un túnel de nieve con su puerta roja y redonda. Hay dos, una bajo la proa del barco y otra al lado de la popa: entran por una y salen por la otra. `abierta`: la hoja corrida y el paso con luz. */
  escotilla(k = 1, abierta = 0) {
    const m = new Modelo(), W = 3, H = 6, P = [[-0.12, -0.8], [0, 0.32], [0.42, 0.74], [1.05, 0.52], [1.7, -0.5], [2.15, -1.9], [2.3, -3.6], [2.1, -5.4]], perfil = (s) => { const u = s * (P.length - 1), i = Math.min(P.length - 2, u | 0), q = u - i; return [mezcla(P[i][0], P[i + 1][0], q), mezcla(P[i][1], P[i + 1][1], q)]; };
    const piel = (u, v) => { const a = u * 2 * PI, [e, z] = perfil(v), o = e * (1 + 0.12 * sin(a * 3 + 1) + 0.05 * sin(a * 7)) * (1 - 0.25 * pasoH(0.6, 1, v)); return [sin(a) * (W + o), H / 2 + cos(a) * (H / 2 + o), z]; };
    m.en({ s: k }, () => {
      m.pon(malla2(64, 14, piel), (_x, y) => (y > 2.2 ? '#fbfdff' : '#dff0f7'));
      const aro = (r, z, g, c, n = 56) => m.tubo(Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * 2 * PI; return [sin(a) * (W + r), H / 2 + cos(a) * (H / 2 + r), z]; }), g, c, { n: 8, tramos: n, tapas: false });
      aro(-0.2, 0.52, 0.34, '#e6b04a'); for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; m.esfera(0.13, '#b9853f', { x: sin(a) * (W - 0.18), y: H / 2 + cos(a) * (H / 2 - 0.18), z: 0.84, n: 7 }); }
      m.pon(malla2(48, 2, (u, v) => { const a = -u * 2 * PI; return [sin(a) * (W - 0.36), H / 2 + cos(a) * (H / 2 - 0.36), 0.5 - v * 1.9]; }), (_x, _y, z) => (z > -0.4 ? '#d39a5c' : '#a8693a'));
      m.en({ y: H + 0.72, z: 0.92, rx: -0.12, rz: 0.03 }, () => { m.bloque(2.5, 1.06, 0.16, '#8a5a34', { r: 0.07 }).bloque(2.3, 0.86, 0.17, '#f1d6a2', { z: 0.02, r: 0.05 }); huellas3(m); });
      for (let i = 0; i < 5; i++) m.cil(0.02, 0.1, 0.5 + (i % 3) * 0.3, '#d6f0f6', { x: -2.1 + i * 0.28, y: H * 0.93 - 0.25 - i * -0.09 - (i % 3) * 0.15, z: 0.78, n: 6 });
      m.torno([[0, 0], [2.1, -0.02], [2.7, -0.3], [2.9, -0.8]], '#eaf5fa', { y: 0.2, z: 0.75, sz: 0.62, n: 22 });
    });
    const G = arma(m), r = W - 0.42, hoja = new Modelo(), E = abierta ? [new T.Matrix4().makeTranslation(r * k, 0, 0).premultiply(new T.Matrix4().makeRotationY(PI - 1.02)), new T.Vector3((W - 0.3) * k, (H / 2) * k, 0.85 * k)] : [new T.Matrix4(), new T.Vector3(0, (H / 2) * k, 0.3 * k)]; hojaRoja(hoja, r * k);
    const h = arma(hoja), luz = new T.Mesh(vidrioRojo(r * k), new T.MeshBasicMaterial({ color: '#ffdf9c', fog: false })); h.add(luz); h.matrixAutoUpdate = false; h.matrix.copy(E[0]).setPosition(new T.Vector3().setFromMatrixPosition(E[0]).add(E[1])); G.add(h);
    if (abierta) G.add(...pasoConLuz(W - 0.3, H / 2 - 0.3, H / 2, -1.4, 0.5, k));
    return G;
  },
  /** La tablita de «¿dónde andamos?», con la ola pintada en vez del cerro. */
  tablitaDeOla(f) {
    const G = DE_LOS_TRES.tablita(f, '#a9dfe2'), m = new Modelo(), X = (x) => (x * 4.4) / 2, Y = (y) => 3.1 + (y * 2.9) / 2, placa = (l, c, z) => m.pon(new T.ShapeGeometry(new T.Shape(l.map(([x, y]) => new T.Vector2(X(x), Y(y))))), c, { z });
    m.sin(() => {
      placa([[-0.42, -0.3], [-0.12, -0.18], [0.1, 0.12], [0.24, 0.5], [0.42, 0.72], [0.66, 0.74], [0.84, 0.56], [0.86, 0.3], [0.76, 0.42], [0.62, 0.46], [0.5, 0.34], [0.46, 0.08], [0.52, -0.16], [0.8, -0.3]], '#2f97ad', 0.096);
      for (const [a, b, c, d, r] of [[0.2, 0.44, 0.42, 0.76, 0.05], [0.42, 0.76, 0.66, 0.78, 0.05], [0.66, 0.78, 0.86, 0.58, 0.05], [0.86, 0.58, 0.88, 0.3, 0.045]]) m.tubo([[X(a), Y(b), 0.1], [X(c), Y(d), 0.1]], r * 1.4, '#ffffff', { n: 6, tramos: 1 });
      placa([[0.4, 0.8], [0.44, 0.88], [0.6, 0.88], [0.66, 0.8]], '#d2452f', 0.099); placa([[0.51, 0.9], [0.51, 1.02], [0.61, 0.9]], '#fff3dc', 0.099);
    });
    G.add(arma(m)); return G;
  },
};
