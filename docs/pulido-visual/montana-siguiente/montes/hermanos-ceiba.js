// ── Las cosas de los tres en la ceiba. Va después de hermanos-cosas.js y usa lo suyo. En metros. ──
/** Una mota: copos redondos de tamaños distintos, con la panza en sombra. */
const mota3 = (m, x, y, z, s, k = 0) => { for (const [a, b, c, r] of [[0, 0, 0, 0.5], [0.42, -0.06, 0.12, 0.36], [-0.4, -0.04, 0.16, 0.38], [0.1, 0.26, 0.16, 0.34], [-0.14, 0.1, 0.42, 0.33], [0.24, -0.14, 0.4, 0.27]]) m.pon(new T.IcosahedronGeometry(1, 1), ['#efe4d6', '#ffffff'], { x: x + (k % 2 ? -a : a) * s, y: y + b * s, z: z + c * s, sx: r * s, sy: r * s * 0.86, sz: r * s }); };
/** Un canasto tejido, de boca ancha. `r`: el radio de la boca; `h`: su alto. */
const canasta3 = (m, r, h) => { m.torno([[0, 0.02], [r * 0.7, 0.02], [r * 0.86, h * 0.5], [r, h], [r * 0.93, h], [r * 0.8, h * 0.5], [0, h * 0.3]], '#c08a48', { n: 28 }); for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6; m.pon(new T.TorusGeometry(r * mezcla(0.72, 1, u), 0.05 * r, 6, 28), i % 2 ? '#a8733a' : '#dcb26c', { y: h * u, rx: PI / 2 }); } m.pon(new T.TorusGeometry(r * 0.985, 0.08 * r, 8, 30), '#8a5a2c', { y: h, rx: PI / 2 }); };
const DE_LA_CEIBA = {
  /** El canasto donde se esconde el chiquitín: colmado de algodón, con un hueco en medio cuando alguien está adentro. */
  canastoDeEscondite(r = 1.35, h = 1.5, abre = 0) {
    const m = new Modelo(); canasta3(m, r, h);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI + 0.2, q = r * (0.6 + 0.16 * abre); mota3(m, sin(a) * q, h + 0.04 + (i % 3) * 0.05, cos(a) * q, r * 0.62, i); }
    if (abre < 0.5) mota3(m, 0, h + 0.34 * (1 - abre), 0, r * 0.95 * (1 - abre * 0.8), 1);
    return arma(m);
  },
  /** Las motas que van por el aire. `l`: [x, y, z, tamaño, giro] de cada una. */
  motasAlAire(l = []) { const m = new Modelo(); l.forEach(([x, y, z, s, k]) => mota3(m, x, y, z, s, k)); return arma(m); },
  /** El canasto de brazo del guía, colmado. En la mano. */
  canastoEnBrazos(r = 11) { const m = new Modelo(); canasta3(m, r, r * 1.15); for (let i = 0; i < 6; i++) mota3(m, sin(i * 1.05) * r * 0.5, r * 1.2 + (i % 2), cos(i * 1.05) * r * 0.5, r * 0.62, i); mota3(m, 0, r * 1.5, 0, r * 0.8, 1); return arma(m); },
  /** El lienzo de las huellas: dos horquetas, su vara y una manta de algodón crudo. `l`: las huellas que ya tiene, [x, y, radio, color]. */
  lienzoDeHuellas(l = [], w = 3.6, h = 4.1) {
    const m = new Modelo(), Y = h + 0.75;
    for (const s of [-1, 1]) { m.tubo([[s * (w / 2 + 0.34), -0.4, 0.05], [s * (w / 2 + 0.3), Y * 0.5, 0], [s * (w / 2 + 0.32), Y, 0]], (t) => 0.17 - 0.05 * t, H_CAFE, { n: 8, tramos: 6 }); for (const q of [-1, 1]) m.tubo([[s * (w / 2 + 0.32), Y - 0.2, 0], [s * (w / 2 + 0.32), Y + 0.34, q * 0.26]], 0.075, H_CAFE, { n: 6, tramos: 2 }); }
    m.cil(0.09, 0.09, w + 1.5, '#a5764a', { y: Y + 0.1, rz: PI / 2, n: 8 });
    const onda = (x, y) => 0.09 * sin(x * 2.4 + 0.6) * (1 - (y - 0.75) / h) + 0.03 * sin(x * 5 + y);
    m.pon(malla2(24, 20, (u, v) => { const x = (u - 0.5) * w, y = 0.72 + v * h; return [x, y, onda(x, y)]; }), '#fff6e4');
    for (const [y, c] of [[0.98, '#2f5fae'], [1.16, '#d9553b'], [Y - 0.34, '#2f5fae']]) m.pon(malla2(24, 1, (u, v) => { const x = (u - 0.5) * w; return [x, y + (v - 0.5) * 0.1, onda(x, y) + 0.015]; }), c);
    for (let i = 0; i < 15; i++) m.tubo([[(i / 14 - 0.5) * w * 0.97, 0.74, onda((i / 14 - 0.5) * w, 0.75)], [(i / 14 - 0.5) * w * 0.97 + 0.03 * sin(i * 2), 0.44, 0.04]], 0.03, '#f0e2c4', { n: 4, tramos: 1 });
    for (let i = 0; i < 8; i++) m.pon(new T.TorusGeometry(0.15, 0.035, 5, 12), '#dcb26c', { x: (i / 7 - 0.5) * w * 0.94, y: Y + 0.06, ry: PI / 2 });
    l.forEach(([x, y, r, c, g = 0]) => huellita(m, r, c, { x, y, z: onda(x, y) + 0.09, rz: g }));
    return arma(m);
  },
  /** La tablita de «¿dónde andamos?», con el árbol pintado en vez del cerro. */
  tablitaDeCeiba(f) {
    const G = DE_LOS_TRES.tablita(f, '#9ccc74'), m = new Modelo(), X = (x) => (x * 4.4) / 2, Y = (y) => 3.1 + (y * 2.9) / 2, placa = (l, c, z) => m.pon(new T.ShapeGeometry(new T.Shape(l.map(([x, y]) => new T.Vector2(X(x), Y(y))))), c, { z });
    m.sin(() => {
      placa([[0.02, -0.3], [0.2, -0.16], [0.24, 0.3], [0.06, 0.44], [0.62, 0.44], [0.46, 0.3], [0.48, -0.14], [0.68, -0.3]], '#b89a74', 0.096);
      placa([[0.3, -0.22], [0.3, 0.06], [0.35, 0.16], [0.4, 0.06], [0.4, -0.22]], '#7a4a2a', 0.098);
      placa(Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * 2 * PI, r = 1 + 0.07 * sin(a * 7); return [0.35 + cos(a) * 0.6 * r, 0.56 + sin(a) * 0.27 * r]; }), '#4f9a48', 0.099);
    });
    G.add(arma(m)); return G;
  },
  /** La puerta alta del atajo: un nudo del árbol, hueco, en la rama de los tres. Por ahí se dejan ir por dentro del tronco. */
  nudoHueco(k = 1) {
    const m = new Modelo(), az = semilla(23), W = 3.1, H = 7;
    // El labio con que el árbol cerró su herida: un bulto de corteza que sale de la rama, con vetas que van de la boca hacia atrás. `s`: 0 en la boca, 1 donde se mete en la madera.
    const P = [[-0.1, -0.7], [0, 0.35], [0.34, 0.72], [0.85, 0.66], [1.5, 0.1], [2.05, -1], [2.5, -2.6], [2.9, -4.6]], perfil = (s) => { const u = s * (P.length - 1), i = Math.min(P.length - 2, u | 0), k = u - i; return [mezcla(P[i][0], P[i + 1][0], k), mezcla(P[i][1], P[i + 1][1], k)]; };
    const veta = (a) => 0.5 + 0.5 * sin(a * 11 + 1.2 * sin(a * 3)), piel = (u, v) => { const a = u * 2 * PI, [e, z] = perfil(v), o = 1 + 0.06 * sin(a * 2 + 0.8) + 0.035 * sin(a * 5), q = e * (1 + 0.1 * sin(a * 3 + 2)) + 0.17 * veta(a) * pasoH(0.1, 0.5, v); return [sin(a) * (W * o + q), H / 2 + cos(a) * (H / 2 * o + q), z - 0.12 * (1 - veta(a))]; };
    m.en({ s: k }, () => {
      const g = malla2(110, 16, piel); for (const [c, f] of [['#a48f72', () => true]]) { void f; m.pon(g, c); }
      for (let i = 0; i < 22; i++) { const a = (i + az() * 0.5) / 22, v0 = 0.36 + az() * 0.1; m.tubo(Array.from({ length: 7 }, (_, j) => piel(a + 0.006 * sin(j + i), mezcla(v0, 0.98, j / 6))), (t) => 0.17 * sin(PI * Math.min(1, t * 1.1 + 0.08)) + 0.03, ['#8a755b', '#bba582', '#7d6a52'][i % 3], { n: 6, tramos: 12, tapas: false }); }
      m.tubo(Array.from({ length: 41 }, (_, i) => piel(i / 40, 0.2)), (t) => 0.3 + 0.06 * sin(t * 40), '#c9b48f', { n: 8, tramos: 80, tapas: false });
      for (let i = 0; i < 13; i++) { const a = mezcla(-0.19, 0.2, i / 12), [x, y, z] = piel((a + 1) % 1, 0.52 + az() * 0.2); m.pon(new T.IcosahedronGeometry(mezcla(0.42, 0.8, az()), 1), ['#5f8f3f', '#77a64a', '#8fbf55'][i % 3], { x, y, z, sy: 0.42, rx: az(), rz: -a * 5 }); }
      m.pon(new T.CircleGeometry(1, 40), '#1a0f0a', { y: H / 2, z: -1.05, sx: W + 0.4, sy: H / 2 + 0.4 });
      m.torno([[0, 0], [2.1, -0.02], [2.6, -0.2], [2.8, -0.6]], '#a98e6c', { y: 0.2, z: 0.75, sz: 0.62, n: 22 }).torno([[0, 0.03], [1.5, 0.02], [1.8, -0.03]], '#c9b08c', { y: 0.2, z: 0.8, sz: 0.6, n: 20 }); // la madera, gastada de tanto deslizarse
    });
    const G = arma(m), velo = new T.MeshBasicMaterial({ color: '#1a0f0a', transparent: true, opacity: 0.155, depthWrite: false, fog: false });
    G.add(velos3(() => { const g = new T.CircleGeometry(1, 40), q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setXYZ(i, q.getX(i) * (W + 0.15), H / 2 + q.getY(i) * (H / 2 + 0.15), 0); return g; }, -0.75, 0.5, 16, velo, k));
    return G;
  },
  /** La puerta roja del pie del hueco, abierta: el paso oscuro y la hoja corrida a un lado. Va encima de la de siempre. */
  puertaRojaAbierta(r = 1.9) {
    const m = new Modelo();
    m.pon(new T.CircleGeometry(r * 1.0, 32), '#1a0f0a', { z: 0.62 });
    m.en({ x: -r * 0.98, z: 0.62, ry: -1.95 }, () => { m.cil(r, r, 0.3, '#d9553b', { x: r, rx: PI / 2, n: 26 }).pon(new T.TorusGeometry(r * 0.98, 0.09, 7, 28), '#f3dcae', { x: r }); for (let i = -2; i <= 2; i++) { const x = i * r * 0.36, h = Math.sqrt(1 - (x / r) ** 2) * r * 1.86; for (const q of [-0.17, 0.17]) m.caja(0.06, h, 0.04, '#b8402c', { x: r + x, z: q }); } });
    const G = arma(m), velo = new T.MeshBasicMaterial({ color: '#1a0f0a', transparent: true, opacity: 0.155, depthWrite: false, fog: false });
    G.add(velos3(() => new T.CircleGeometry(r * 0.98, 32), 0.7, 1.5, 14, velo, 1));
    return G;
  },
};
