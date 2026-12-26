// ── Las cosas de los tres en la ceiba. Va después de hermanos-cosas.js y usa lo suyo. En metros. ──
/** Una mota: copos redondos de tamaños distintos, con la panza en sombra. */
const mota3 = (m, x, y, z, s, k = 0) => { for (const [a, b, c, r] of [[0, 0, 0, 0.5], [0.42, -0.06, 0.12, 0.36], [-0.4, -0.04, 0.16, 0.38], [0.1, 0.26, 0.16, 0.34], [-0.14, 0.1, 0.42, 0.33], [0.24, -0.14, 0.4, 0.27]]) m.pon(new T.IcosahedronGeometry(1, 1), ['#efe4d6', '#ffffff'], { x: x + (k % 2 ? -a : a) * s, y: y + b * s, z: z + c * s, sx: r * s, sy: r * s * 0.86, sz: r * s }); };
/** Un canasto tejido, de boca ancha. `r`: el radio de la boca; `h`: su alto. */
const canasta3 = (m, r, h) => { m.torno([[0, 0.02], [r * 0.7, 0.02], [r * 0.86, h * 0.5], [r, h], [r * 0.93, h], [r * 0.8, h * 0.5], [0, h * 0.3]], '#c08a48', { n: 28 }); for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6; m.pon(new T.TorusGeometry(r * mezcla(0.72, 1, u), 0.05 * r, 6, 28), i % 2 ? '#a8733a' : '#dcb26c', { y: h * u, rx: PI / 2 }); } m.pon(new T.TorusGeometry(r * 0.985, 0.08 * r, 8, 30), '#8a5a2c', { y: h, rx: PI / 2 }); };
/** Un paso con luz adentro: aros de duela, cada uno más hondo y más claro, hasta la lámpara del fondo; y sus velos, del mismo color, en los que se va perdiendo quien entra. `cy`: el alto del centro. */
const pasoConLuz = (rx, ry, cy, z0, z1, k = 1, n = 14) => {
  const T3 = [[0, 0.26, '#ffe3a6'], [0.26, 0.3, '#8a4f26'], [0.3, 0.5, '#eba356'], [0.5, 0.54, '#6e3c1c'], [0.54, 0.74, '#bd7236'], [0.74, 0.79, '#4f2a14'], [0.79, 1, '#84491f']], K = new T.Color(), P = [], Q = [], I = [];
  const capa = (z) => T3.forEach(([a, c, color]) => { const g = new T.RingGeometry(a, c, 40, 1), q = g.attributes.position, b = P.length / 3; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), d = Math.hypot(x, y); K.set(color).multiplyScalar(1 - 0.16 * pasoH(-0.2, 1, y)).toArray(Q, Q.length); P.push(x * rx, cy + (y + 0.13 * (1 - d)) * ry, z); } for (const x of g.index.array) I.push(b + x); });
  const malla = (zs, o) => { P.length = Q.length = I.length = 0; zs.forEach(capa); const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('color', new T.Float32BufferAttribute(Q, 3)); G.setIndex([...I]); const m = new T.Mesh(G, new T.MeshBasicMaterial({ vertexColors: true, fog: false, ...o })); m.scale.setScalar(k); return m; };
  const velo = malla(Array.from({ length: n }, (_, i) => z0 + 0.06 + ((z1 - z0 - 0.06) * i) / (n - 1)), { transparent: true, opacity: 0.17, depthWrite: false }); velo.renderOrder = 3; return [malla([z0], {}), velo];
};
/** Una hoja redonda de tablas rojas, como la del pie del hueco: su filo crema, su vidrio con luz y su pomo. El eje, en el centro. */
const hojaRoja = (m, r) => { m.cil(r, r, 0.3, '#d9553b', { rx: PI / 2, n: 30 }).pon(new T.TorusGeometry(r * 0.98, 0.05 * r, 7, 30), '#f3dcae'); for (let i = -2; i <= 2; i++) { const x = i * r * 0.36, h = Math.sqrt(1 - (x / r) ** 2) * r * 1.86; for (const q of [-0.17, 0.17]) m.caja(0.03 * r, h, 0.04, '#b8402c', { x, z: q }); } for (const q of [-1, 1]) m.pon(new T.TorusGeometry(r * 0.31, 0.035 * r, 6, 22), '#f3dcae', { y: r * 0.36, z: q * 0.18 }).esfera(r * 0.09, '#ffce5a', { x: r * 0.58, z: q * 0.26, n: 9 }); };
const vidrioRojo = (r) => new T.CylinderGeometry(r * 0.3, r * 0.3, 0.42, 20).rotateX(PI / 2).translate(0, r * 0.36, 0);
const DE_LA_CEIBA = {
  /** Un hongo para sentarse, en el lomo de una raíz. El piso de quien se sienta, arriba, en `y: 0`; el pie baja `h` y se mete en la corteza. */
  hongoDeSentarse(r = 1.05, h = 0.7, k = 0) {
    const m = new Modelo(), C = [['#d9753a', '#f0a458'], ['#c9583a', '#e8905a']][k % 2];
    m.torno([[0, -h - 0.5], [r * 0.62, -h - 0.5], [r * 0.5, -h * 0.75], [r * 0.46, -0.34]], '#efdcb8', { n: 18 }).torno([[r * 0.46, -0.36], [r * 0.7, -0.27], [r * 0.97, -0.24]], (x, _y, z) => (Math.floor((Math.atan2(z, x) + 4) * 9) % 2 ? '#f6e4c0' : '#d8b98a'), { n: 40 }).torno([[r * 0.97, -0.24], [r * 1.05, -0.15], [r * 1.0, -0.05], [r * 0.8, -0.005], [0, 0.01]], (x, _y, z) => { const d = Math.hypot(x, z) / r; return d > 0.94 ? '#fff0d2' : d > 0.66 ? C[1] : C[0]; }, { n: 30 });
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
  /** La puerta alta del atajo: un nudo del árbol, hueco, en la rama de los tres. Por ahí se dejan ir por dentro del tronco. De lejos se lee como casa: su puerta roja y redonda, como la del pie; un farol, y la tablita con sus tres huellas. `abierta`: la hoja corrida y el paso con luz. */
  nudoHueco(k = 1, abierta = 0) {
    const m = new Modelo(), az = semilla(23), W = 3.1, H = 6.3;
    // El labio con que el árbol cerró su herida: un bulto de corteza que sale de la rama, con vetas que van de la boca hacia atrás. `s`: 0 en la boca, 1 donde se mete en la madera.
    const P = [[-0.1, -0.7], [0, 0.35], [0.34, 0.72], [0.85, 0.66], [1.5, 0.1], [2.05, -1], [2.5, -2.6], [2.9, -4.6]], perfil = (s) => { const u = s * (P.length - 1), i = Math.min(P.length - 2, u | 0), k = u - i; return [mezcla(P[i][0], P[i + 1][0], k), mezcla(P[i][1], P[i + 1][1], k)]; };
    const veta = (a) => 0.5 + 0.5 * sin(a * 11 + 1.2 * sin(a * 3)), piel = (u, v) => { const a = u * 2 * PI, [e, z] = perfil(v), o = 1 + 0.06 * sin(a * 2 + 0.8) + 0.035 * sin(a * 5), q = e * (1 + 0.1 * sin(a * 3 + 2)) + 0.17 * veta(a) * pasoH(0.1, 0.5, v); return [sin(a) * (W * o + q), H / 2 + cos(a) * (H / 2 * o + q), z - 0.12 * (1 - veta(a))]; };
    m.en({ s: k }, () => {
      const g = malla2(110, 16, piel); for (const [c, f] of [['#a48f72', () => true]]) { void f; m.pon(g, c); }
      for (let i = 0; i < 22; i++) { const a = (i + az() * 0.5) / 22, v0 = 0.36 + az() * 0.1; m.tubo(Array.from({ length: 7 }, (_, j) => piel(a + 0.006 * sin(j + i), mezcla(v0, 0.98, j / 6))), (t) => 0.17 * sin(PI * Math.min(1, t * 1.1 + 0.08)) + 0.03, ['#8a755b', '#bba582', '#7d6a52'][i % 3], { n: 6, tramos: 12, tapas: false }); }
      m.tubo(Array.from({ length: 41 }, (_, i) => piel(i / 40, 0.2)), (t) => 0.3 + 0.06 * sin(t * 40), '#c9b48f', { n: 8, tramos: 80, tapas: false });
      for (let i = 0; i < 13; i++) { const a = mezcla(-0.19, 0.2, i / 12), [x, y, z] = piel((a + 1) % 1, 0.52 + az() * 0.2); m.pon(new T.IcosahedronGeometry(mezcla(0.42, 0.8, az()), 1), ['#5f8f3f', '#77a64a', '#8fbf55'][i % 3], { x, y, z, sy: 0.42, rx: az(), rz: -a * 5 }); }
      // El marco: un aro rojo, como la puerta del pie del hueco, su filo crema y, hacia adentro, las duelas que forran el paso.
      const aro = (r, z, g, c, n = 56) => m.tubo(Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * 2 * PI; return [sin(a) * (W + r), H / 2 + cos(a) * (H / 2 + r), z]; }), g, c, { n: 8, tramos: n, tapas: false });
      aro(-0.2, 0.5, 0.33, '#f3dcae');
      m.pon(malla2(48, 2, (u, v) => { const a = -u * 2 * PI; return [sin(a) * (W - 0.36), H / 2 + cos(a) * (H / 2 - 0.36), 0.5 - v * 1.9]; }), (_x, _y, z) => (z > -0.4 ? '#d39a5c' : '#a8693a'));
      // La tablita con las tres huellas, sobre la puerta: la grande del guía, la celeste y la roja del chiquitín.
      m.en({ y: H + 0.62, z: 0.98, rx: -0.12, rz: 0.03 }, () => { m.bloque(2.5, 1.06, 0.16, '#8a5a34', { r: 0.07 }).bloque(2.3, 0.86, 0.17, '#f1d6a2', { z: 0.02, r: 0.05 }); for (const [x, s, c] of [[-0.72, 1.1, '#24427e'], [0.08, 0.9, '#4f97dc'], [0.74, 0.72, '#d9553b']]) { m.pon(new T.CylinderGeometry(0.2 * s, 0.2 * s, 0.05, 14), c, { x, y: -0.1, z: 0.12, rx: PI / 2, sz: 0.85 }); for (const g of [-0.62, 0, 0.62]) m.pon(new T.CylinderGeometry(0.085 * s, 0.085 * s, 0.05, 9), c, { x: x + sin(g) * 0.31 * s, y: -0.1 + cos(g) * 0.31 * s, z: 0.12, rx: PI / 2 }); } });
      // El farol, colgado de un gancho a la izquierda.
      m.tubo([[-W - 0.45, 4.75, 0.6], [-W - 0.5, 5.05, 1.15], [-W - 0.5, 4.85, 1.5]], 0.06, '#5b3d26', { n: 5, tramos: 7 }).cil(0.03, 0.03, 0.3, '#5b3d26', { x: -W - 0.5, y: 4.7, z: 1.5, n: 5 }).pon(new T.ConeGeometry(0.4, 0.34, 10), '#8a4a2a', { x: -W - 0.5, y: 4.42, z: 1.5 }).cil(0.3, 0.26, 0.08, '#8a4a2a', { x: -W - 0.5, y: 3.68, z: 1.5, n: 10 });
      m.torno([[0, 0], [2.1, -0.02], [2.6, -0.2], [2.8, -0.6]], '#a98e6c', { y: 0.2, z: 0.75, sz: 0.62, n: 22 }).torno([[0, 0.03], [1.5, 0.02], [1.8, -0.03]], '#c9b08c', { y: 0.2, z: 0.8, sz: 0.6, n: 20 }); // la madera, gastada de tanto deslizarse
    });
    // Adentro, la luz de su lámpara: ámbar en medio, madera oscura hacia abajo, por donde se deslizan. Quien entra se va perdiendo en ella.
    const G = arma(m), foco = new T.Mesh(new T.CylinderGeometry(0.25, 0.22, 0.6, 10).translate(-W - 0.5, 3.98, 1.5).scale(k, k, k), new T.MeshBasicMaterial({ color: '#ffd98a', fog: false }));
    G.add(foco);
    const r = W - 0.42, hoja = new Modelo(), E = abierta ? [new T.Matrix4().makeTranslation(r * k, 0, 0).premultiply(new T.Matrix4().makeRotationY(PI - 1.02)), new T.Vector3((W - 0.3) * k, (H / 2) * k, 0.85 * k)] : [new T.Matrix4(), new T.Vector3(0, (H / 2) * k, 0.3 * k)]; hojaRoja(hoja, r * k);
    const h = arma(hoja), luz = new T.Mesh(vidrioRojo(r * k), new T.MeshBasicMaterial({ color: '#ffdf9c', fog: false })); h.add(luz); h.matrixAutoUpdate = false; h.matrix.copy(E[0]).setPosition(new T.Vector3().setFromMatrixPosition(E[0]).add(E[1])); G.add(h);
    if (abierta) G.add(...pasoConLuz(W - 0.3, H / 2 - 0.3, H / 2, -1.4, 0.5, k));
    return G;
  },
  /** La puerta roja del pie del hueco, abierta: el paso con luz y la hoja corrida a un lado. Va encima de la de siempre. */
  puertaRojaAbierta(r = 1.9) {
    const m = new Modelo();
    m.en({ x: -r * 0.98, z: 0.72, ry: -1.95 }, () => m.en({ x: r }, () => hojaRoja(m, r)));
    const G = arma(m), luz = new T.Mesh(vidrioRojo(r).translate(r, 0, 0).rotateY(-1.95).translate(-r * 0.98, 0, 0.72), new T.MeshBasicMaterial({ color: '#ffdf9c', fog: false })); G.add(luz, ...pasoConLuz(r * 0.99, r * 0.99, 0, 0.83, 1.6));
    return G;
  },
};
