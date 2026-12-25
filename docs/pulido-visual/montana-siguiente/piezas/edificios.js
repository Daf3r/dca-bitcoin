// ── El edificio de la plaza de cada valle, en el sitio de la iglesia: la misma planta, la misma torre a la izquierda y el reloj y la campana
// donde siempre, para que sirvan los mismos guiones. Este texto entra en pueblo.js. ──
const { PI: _PI, cos: _cos, sin: _sin } = Math;
/** La campana de siempre: se mece aparte. */
const campanaDe = (camp) => camp.torno([[0, 1.05], [0.16, 1.05], [0.24, 0.95], [0.3, 0.55], [0.42, 0.25], [0.6, 0.05], [0.6, 0], [0, 0]], '#e9ae3c', { y: -1.1, n: 18 }).esfera(0.13, '#8a5a1c', { y: -1.13, n: 8 });
/** Un trozo de tejado de cuatro aguas: `a` el medio lado de abajo, `b` el de arriba. */
const plana = (g) => { g.computeVertexNormals(); return g; };
const faldonDe = (m, a, b, h, y, color) => m.pon(plana(new T.CylinderGeometry(b * 1.414, a * 1.414, h, 4, 1).toNonIndexed()), color, { y: y + h / 2, ry: _PI / 4 });
const triangulo = (w, h) => new T.Shape([[-w / 2, 0], [w / 2, 0], [0, h]].map((p) => new T.Vector2(...p)));
const EDIFICIO = {
  /** Los pinares: el salón de troncos, con su techo en A y la torre rematada en pino. */
  pinar(m, v, X, Z, camp) {
    const y = PISO, L = ['#b9793f', '#a5662f', '#c78c4e', '#b06f38'], PIEDRA = '#b8ac98', VERDE = ['#2f7f78', '#256c69', '#3b9087'];
    m.en({ x: X, y, z: Z }, () => v.en({ x: X, y, z: Z }, () => {
      const w = 6.2, d = 8.4, h = 3.3, A = 4.9;
      m.bloque(w + 0.5, 0.7, d + 0.5, PIEDRA, { y: 0.3, z: -d / 2 + 0.1, r: 0.1 }).caja(w - 0.3, h, d - 0.3, '#8a5529', { y: h / 2, z: -d / 2 });
      for (let i = 0; i < 6; i++) { const q = 0.78 + i * 0.46; for (const z of [0, -d + 0.1]) m.cil(0.25, 0.25, w + 0.9, L[i % 4], { y: q, z, rz: _PI / 2, n: 12 }); for (const s of [-1, 1]) m.cil(0.25, 0.25, d + 0.7, L[(i + 1) % 4], { x: (s * w) / 2, y: q + 0.2, z: -d / 2, rx: _PI / 2, n: 12 }); }
      // El hastial, de tablones, con su gran ventana.
      m.placa(triangulo(w + 0.3, A), 0.24, '#c78c4e', { y: h - 0.05, z: -0.05 }).placa(triangulo(w + 0.3, A), 0.24, '#a5662f', { y: h - 0.05, z: -d - 0.1 });
      m.placa(triangulo(3.7, 2.95), 0.12, CREMA, { y: h + 0.32, z: 0.2 });
      v.placa(triangulo(3.1, 2.45), 0.05, '#3f7480', { y: h + 0.52, z: 0.31 });
      m.bloque(0.14, 2.3, 0.1, CREMA, { y: h + 1.6, z: 0.38, r: 0.03 }).bloque(1.9, 0.14, 0.1, CREMA, { y: h + 1.35, z: 0.38, r: 0.03 });
      m.en({ y: h - 0.05, z: -d / 2 + 0.1, ry: _PI / 2 }, () => tejado(m, d + 0.5, w, A, { a: 0.62, semi: 71 }));
      // Las dos tablas que cruzan arriba, y los puntales del portal.
      for (const s of [-1, 1]) m.bloque(0.28, 1.9, 0.24, L[0], { x: s * 0.4, y: h + A + 0.12, z: 0.86, rz: -s * 0.62, r: 0.05 });
      for (const s of [-1, 1]) m.cil(0.24, 0.27, 3.1, L[2], { x: s * 1.72, y: 1.6, z: 1.05, n: 14 }).cil(0.34, 0.36, 0.4, PIEDRA, { x: s * 1.72, y: 0.2, z: 1.05, n: 14 });
      m.cil(0.24, 0.24, 4.5, L[1], { y: 3.2, z: 1.05, rz: _PI / 2, n: 14 });
      for (const s of [-1, 1]) m.bloque(2.35, 0.16, 1.9, s > 0 ? VERDE[0] : VERDE[1], { x: s * 1.06, y: 3.72, z: 0.75, rz: -s * 0.36, r: 0.05 });
      m.placa(arco(2.2, 2.9), 0.2, CREMA, { z: 0.16, y: 0.3 }).placa(arco(1.8, 2.65), 0.1, '#7a3f22', { z: 0.36, y: 0.3 }).caja(0.05, 2.4, 0.04, '#3a1c0e', { y: 1.5, z: 0.48 });
      for (const k of [-1, 1]) m.esfera(0.08, '#ffd05e', { x: 0.18 * k, y: 1.6, z: 0.52, n: 8 });
      for (const k of [-1, 1]) ventana(m, v, k * 2.4, 1.85, 0.3, 0.95, 1.15, CREMA);
      m.bloque(3.9, 0.2, 1.5, '#d6c6a2', { y: 0.05, z: 1.2, r: 0.05 });
      const az = semilla(3);
      for (const k of [-1, 1]) maceta(m, k * 2.6, 0.0, 1.0, 0.92, az);
    }));
    m.en({ x: X - 5.1, y, z: Z - 1.2 }, () => v.en({ x: X - 5.1, y, z: Z - 1.2 }, () => {
      const tw = 3.1;
      m.bloque(tw + 0.25, 2.6, tw + 0.25, PIEDRA, { y: 1.3, r: 0.14 });
      for (let i = 0; i < 9; i++) m.bloque(0.7, 0.42, 0.12, i % 2 ? '#cfc4ae' : '#a59983', { x: -1.05 + (i % 3) * 1.05, y: 0.5 + Math.floor(i / 3) * 0.75, z: tw / 2 + 0.13, r: 0.05 });
      m.caja(tw - 0.35, 4.6, tw - 0.35, '#8a5529', { y: 4.8 });
      for (let i = 0; i < 9; i++) { const q = 2.85 + i * 0.47; for (const s of [-1, 1]) m.cil(0.24, 0.24, tw + 0.35, L[i % 4], { y: q, z: s * (tw / 2 - 0.18), rz: _PI / 2, n: 10 }).cil(0.24, 0.24, tw + 0.35, L[(i + 2) % 4], { x: s * (tw / 2 - 0.18), y: q + 0.22, rx: _PI / 2, n: 10 }); }
      m.cil(1.18, 1.18, 0.3, CREMA, { y: 5.62, z: tw / 2 - 0.05, rx: _PI / 2, n: 32 });
      ventana(m, v, 0, 3.55, tw / 2 + 0.1, 0.8, 0.9, CREMA);
      for (const a of [-1, 1]) for (const b of [-1, 1]) m.cil(0.17, 0.19, 2.7, L[2], { x: a * 1.2, y: 8.45, z: b * 1.2, n: 12 });
      m.bloque(tw + 0.35, 0.26, tw + 0.35, L[1], { y: 7.15, r: 0.05 });
      for (let i = 0; i < 4; i++) m.en({ y: 7.3, ry: (i * _PI) / 2 }, () => { m.bloque(2.4, 0.13, 0.13, L[0], { y: 0.72, z: 1.2, r: 0.03 }); for (const x of [-0.6, 0, 0.6]) m.bloque(0.1, 0.7, 0.1, L[0], { x, y: 0.35, z: 1.2, r: 0.02 }); });
      m.caja(2.4, 0.16, 0.16, MADO, { y: 8.85 });
      campanaDe(camp);
      // El remate: tres faldones, uno sobre otro, como un pino.
      [[2.35, 1.15, 2.0, 9.6], [1.85, 0.8, 1.9, 11.1], [1.35, 0.08, 2.3, 12.5]].forEach(([a, b, c, q], i) => { faldonDe(m, a, b, c, q, VERDE[i]); faldonDe(m, a + 0.06, a - 0.02, 0.18, q - 0.1, '#e9d9b4'); });
      m.esfera(0.26, '#ffce5a', { y: 14.95, n: 14 });
    }));
  },
  /** La piedra negra: el beneficio de café, con su portal de tres arcos y el silo de ladrillo. */
  piedra(m, v, X, Z, camp) {
    const y = PISO, CAL = '#fbe6bd', ZOC = '#8f3f2c', LAD = '#a9543a', LADO = '#8c4230';
    m.en({ x: X, y, z: Z }, () => v.en({ x: X, y, z: Z }, () => {
      const w = 6.9, d = 8.2, h = 4.3;
      m.caja(w - 0.2, h, d - 1.7, CAL, { y: h / 2, z: -d / 2 - 1.0 }).caja(w - 0.05, 0.85, d - 1.6, ZOC, { y: 0.42, z: -d / 2 - 1.0 });
      // El portal: un muro con sus tres arcos.
      const s = new T.Shape(), W = w / 2, r = 0.88;
      s.moveTo(-W, 0).lineTo(-W, h).lineTo(W, h).lineTo(W, 0);
      for (const c of [2.2, 0, -2.2]) s.lineTo(c + r, 0).lineTo(c + r, 2.1).absarc(c, 2.1, r, 0, _PI, false).lineTo(c - r, 0);
      s.lineTo(-W, 0);
      m.placa(s, 0.45, CAL, { z: -0.1, curva: 14 });
      for (const c of [-2.2, 0, 2.2]) m.tubo(Array.from({ length: 13 }, (_, k) => { const a = _PI - (k / 12) * _PI; return [c + _cos(a) * r, 2.1 + _sin(a) * r, 0.38]; }), 0.12, ZOC, { n: 6, tramos: 24 });
      for (const c of [-3.27, -1.1, 1.1, 3.27]) m.bloque(c * c > 9 ? 0.36 : 0.5, 0.9, 0.6, ZOC, { x: c, y: 0.45, z: 0.13, r: 0.05 }).bloque(c * c > 9 ? 0.36 : 0.52, 0.18, 0.62, '#fff3d8', { x: c, y: 2.08, z: 0.13, r: 0.04 });
      m.caja(w - 0.6, 0.12, 1.9, '#c98f63', { y: 0.04, z: -0.95 });
      for (const c of [-2.2, 2.2]) ventana(m, v, c, 1.7, -1.86, 0.95, 1.3, '#fff3d8');
      m.placa(arco(1.5, 2.6), 0.12, '#5b2a22', { z: -1.92 });
      m.en({ y: h - 0.02, z: -d / 2 + 0.05 }, () => tejado(m, w, d, 2.5, { semi: 63, a: 0.55 }));
      // El letrero, un grano de café; los costales y la canasta de uvas maduras.
      m.cil(1.0, 1.0, 0.2, '#5b2a22', { y: 5.15, z: 0.52, rx: _PI / 2, n: 34 }).cil(0.86, 0.86, 0.22, '#f6dca6', { y: 5.15, z: 0.53, rx: _PI / 2, n: 34 });
      for (const a of [-0.55, 0.55]) m.en({ x: a * 0.52, y: 5.15, z: 0.68, rz: -0.35 }, () => { m.esfera(0.3, '#7b3f22', { sx: 0.86, sy: 1.35, sz: 0.5, n: 18 }).bloque(0.05, 0.66, 0.06, '#3a1c10', { z: 0.14, rz: 0.12, r: 0.02 }); });
      m.bloque(0.16, 0.9, 0.16, MADO, { y: 4.35, z: 0.45, r: 0.03 });
      [[-3.05, 0.8, 0], [-2.35, 0.95, 0.3], [2.75, 0.85, -0.2]].forEach(([x, z, g], i) => m.en({ x, y: 0.02, z, ry: g }, () => { m.torno([[0, 0], [0.42, 0.03], [0.5, 0.35], [0.45, 0.85], [0.26, 1.05], [0.34, 1.2], [0, 1.16]], i % 2 ? '#d9b983' : '#cfab70', { n: 18 }).cil(0.3, 0.3, 0.1, '#8a5a34', { y: 1.04, n: 14 }); }));
      m.torno([[0, 0], [0.4, 0], [0.55, 0.5], [0.5, 0.52], [0, 0.42]], '#b9793f', { x: 3.45, z: 1.05, n: 20 });
      const az = semilla(9);
      for (let i = 0; i < 22; i++) { const a = az() * 6.283, q = Math.sqrt(az()) * 0.42; m.esfera(0.1, i % 4 ? '#d23a30' : '#f0853c', { x: 3.45 + _cos(a) * q, y: 0.5 + az() * 0.1, z: 1.05 + _sin(a) * q, n: 8 }); }
    }));
    m.en({ x: X - 5.1, y, z: Z - 1.2 }, () => v.en({ x: X - 5.1, y, z: Z - 1.2 }, () => {
      const R = 1.56;
      m.cil(R, R + 0.05, 9.3, LAD, { y: 4.65, n: 36 }).cil(R + 0.22, R + 0.22, 0.9, ZOC, { y: 0.45, n: 36 });
      const az = semilla(31);
      for (let i = 0; i < 58; i++) { const a = -1.4 + az() * 2.8, q = 1.2 + Math.floor(az() * 17) * 0.46; if (Math.abs(q - 5.62) < 1.25 && Math.abs(a) < 0.95) continue; m.bloque(0.48, 0.2, 0.08, i % 3 ? LADO : '#c26a4c', { x: _sin(a) * R, y: q, z: _cos(a) * R, ry: a, r: 0.03 }); }
      for (const q of [2.6, 7.05]) m.cil(R + 0.09, R + 0.09, 0.26, '#f6dca6', { y: q, n: 36 });
      m.cil(1.2, 1.2, 0.36, '#f6dca6', { y: 5.62, z: R - 0.18, rx: _PI / 2, n: 32 });
      ventanaArco(m, v, 0, 1.75, R + 0.03, 0.7, 1.05, '#f6dca6', 0);
      for (const a of [0, 1, 2, 3]) m.en({ y: 8.45, ry: (a * _PI) / 2 }, () => m.placa(arco(1.1, 1.55), 0.1, '#2a1512', { y: -0.75, z: R - 0.02 }));
      m.cil(R + 0.16, R + 0.16, 0.24, '#f6dca6', { y: 9.35, n: 36 });
      campanaDe(camp);
      m.torno([[R + 0.5, 0], [R + 0.4, 0.16], [0.95, 1.55], [0.34, 2.35], [0.3, 2.5], [0, 2.5]], '#7b4638', { y: 9.45, n: 30 });
      for (let i = 0; i < 12; i++) m.en({ y: 9.45, ry: (i / 12) * 6.283 }, () => m.tubo([[R + 0.42, 0.16, 0], [0.97, 1.57, 0], [0.36, 2.37, 0]], 0.055, '#5f342d', { n: 5, tramos: 10 }));
      m.cil(0.34, 0.3, 0.55, '#d8c7a2', { y: 12.15, n: 16 }).torno([[0.6, 0], [0.12, 0.42], [0, 0.44]], '#5f342d', { y: 12.4, n: 20 });
      // El caño de cobre que baja el café del silo al beneficio.
      m.tubo([[1.1, 7.6, 0.5], [2.0, 7.7, 0.45], [2.75, 7.1, 0.2], [2.95, 6.1, 0.0], [2.95, 4.6, 0.0]], 0.24, '#d98a4a', { n: 12, tramos: 24 }).bloque(0.95, 0.75, 0.95, ZOC, { x: 2.95, y: 5.15, z: 0, r: 0.08 }).cil(0.34, 0.34, 0.2, '#f6dca6', { x: 2.95, y: 5.6, z: 0, n: 16 }).cil(0.36, 0.36, 0.2, '#f6dca6', { x: 1.42, y: 7.65, z: 0.5, rz: _PI / 2, n: 16 });
    }));
  },
  /** La costa: la ramada grande, redonda y de palma, con su torre de vigía. */
  costa(m, v, X, Z, camp) {
    const y = PISO, P = ['#d9b36c', '#c99f56', '#e6c583'], M = '#a9713f', TQ = '#1f9fb0';
    m.en({ x: X + 0.35, y, z: Z - 3.35 }, () => v.en({ x: X + 0.35, y, z: Z - 3.35 }, () => {
      const R = 3.15, n = 10;
      m.cil(R + 0.55, R + 0.6, 0.34, '#efe0bd', { y: 0.17, n: 40 }).cil(R + 0.42, R + 0.42, 0.06, '#d9a86a', { y: 0.36, n: 40 });
      for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + _PI / 2 + _PI / n, x = _cos(a) * R, z = _sin(a) * R; m.tubo([[x, 0.2, z], [x * 1.01, 1.8, z * 1.01], [x * 0.99, 3.5, z * 0.99]], (t) => 0.2 - 0.05 * t, M, { n: 9, tramos: 8 }); }
      m.pon(new T.TorusGeometry(R, 0.14, 8, 40).rotateX(_PI / 2), M, { y: 3.42 });
      // El techo de palma, por capas; cada una con sus flecos.
      [[4.25, 3.0, 2.95, 1.75], [3.45, 2.05, 4.35, 1.75], [2.5, 1.1, 5.75, 1.75], [1.5, 0.12, 7.15, 1.7]].forEach(([a, b, q, h], k) => {
        m.torno([[b, h], [a * 0.8, h * 0.36], [a, 0], [a - 0.12, -0.06], [a * 0.74, h * 0.3]], [P[1], P[2]], { y: q, n: 40 });
        for (let i = 0, c = Math.round(a * 26); i < c; i++) { const g = (i / c) * 6.283 + k, t = P[(i * 7 + k) % 3]; m.cil(0.15, 0.05, 0.5 + (i % 4) * 0.09, t, { n: 5, sz: 0.5, x: _sin(g) * (a - 0.03), y: q - 0.1 - (i % 4) * 0.045, z: _cos(g) * (a - 0.03), ry: g }); }
      });
      m.torno([[0.34, 0], [0.42, 0.24], [0.2, 0.62], [0, 0.7]], P[0], { y: 8.72, n: 16 });
      // Adentro: la hamaca, la mesa redonda y su lámpara de caracoles.
      const H = [], tela = ['#ff7f5c', '#ffd05e', '#1f9fb0', '#fff3dc'];
      for (let i = 0; i <= 10; i++) { const u = i / 10; H.push([mezcla(-2.6, 0.2, u), 1.9 - 1.0 * _sin(_PI * u), mezcla(1.55, 2.2, u)]); }
      for (let k = 0; k < 4; k++) m.tubo(H.map(([a, b, c], i) => [a, b - 0.03 * k, c + (k - 1.5) * 0.24 * _sin((_PI * i) / 10)]), 0.12, tela[k], { n: 7, tramos: 22 });
      m.cil(0.85, 0.85, 0.12, '#e0b070', { x: 1.3, y: 1.15, z: 0.9, n: 26 }).cil(0.14, 0.24, 0.9, M, { x: 1.3, y: 0.7, z: 0.9, n: 12 });
      m.esfera(0.28, '#7fb552', { x: 1.15, y: 1.42, z: 0.95, n: 14 }).esfera(0.24, '#ffb53d', { x: 1.55, y: 1.38, z: 1.1, n: 14 });
      v.esfera(0.32, '#ffe7b0', { y: 2.95, z: 0.6, n: 14 });
      // Tres tablas de surf junto a la entrada.
      [['#ff7f5c', '#fff3dc', -1.45, 0.12], ['#ffd05e', TQ, -0.72, -0.05], [TQ, '#fff3dc', 2.55, -0.14]].forEach(([c, b, x, g]) => m.en({ x, y: 1.7, z: 3.62, rx: -0.13, rz: g }, () => { m.esfera(1, c, { sx: 0.36, sy: 1.42, sz: 0.09, n: 24 }).bloque(0.09, 2.3, 0.1, b, { z: 0.05, r: 0.03 }); }));
    }));
    m.en({ x: X - 5.1, y, z: Z - 1.2 }, () => v.en({ x: X - 5.1, y, z: Z - 1.2 }, () => {
      for (const a of [-1, 1]) for (const b of [-1, 1]) m.tubo([[a * 1.45, 0, b * 1.45], [a * 1.15, 4.3, b * 1.15], [a * 1.1, 9.8, b * 1.1]], 0.17, M, { n: 9, tramos: 8 });
      for (const q of [[0.5, 2.1], [2.2, 3.9]]) for (let i = 0; i < 4; i++) m.en({ ry: (i * _PI) / 2 }, () => { const f = 1.45 - q[0] * 0.07; for (const s of [-1, 1]) m.tubo([[-s * f, q[0], f], [s * f, q[1], f * 0.97]], 0.09, '#c98a4a', { n: 6, tramos: 3 }); });
      // La caseta del reloj, de tablas de color.
      m.bloque(3.0, 3.1, 3.0, TQ, { y: 5.62, r: 0.08 });
      for (let i = 0; i < 4; i++) m.en({ ry: (i * _PI) / 2 }, () => { for (let k = 0; k < 7; k++) m.bloque(0.38, 2.96, 0.08, ['#25b0bd', '#1f9fb0', '#3cc0c8'][k % 3], { x: -1.25 + k * 0.417, y: 5.62, z: 1.5, r: 0.02 }); });
      m.cil(1.2, 1.2, 0.2, '#fff6e2', { y: 5.62, z: 1.5, rx: _PI / 2, n: 32 });
      m.bloque(3.7, 0.2, 3.7, '#e0b070', { y: 7.22, r: 0.05 });
      for (let i = 0; i < 4; i++) m.en({ y: 7.3, ry: (i * _PI) / 2 }, () => { m.bloque(3.4, 0.13, 0.13, '#fff6e2', { y: 0.95, z: 1.7, r: 0.03 }); for (let k = 0; k < 7; k++) m.bloque(0.1, 0.95, 0.1, '#fff6e2', { x: -1.62 + k * 0.54, y: 0.47, z: 1.7, r: 0.02 }); });
      m.caja(2.3, 0.16, 0.16, MADO, { y: 8.85 });
      campanaDe(camp);
      [[2.35, 1.1, 9.55, 1.3], [1.55, 0.1, 10.6, 1.5]].forEach(([a, b, q, h], k) => {
        m.torno([[b, h], [a * 0.75, h * 0.36], [a, 0], [a * 0.7, h * 0.28]], [P[1], P[2]], { y: q, n: 30 });
        for (let i = 0, c = Math.round(a * 26); i < c; i++) { const g = (i / c) * 6.283; m.cil(0.14, 0.05, 0.42 + (i % 4) * 0.08, P[(i * 7 + k) % 3], { n: 5, sz: 0.5, x: _sin(g) * (a - 0.03), y: q - 0.08 - (i % 4) * 0.04, z: _cos(g) * (a - 0.03), ry: g }); }
      });
      // La bandera de la playa, y la escalera.
      m.cil(0.05, 0.05, 2, '#fff6e2', { y: 12.9, n: 8 }).placa(new T.Shape([[0, 0], [1.5, 0.42], [0, 0.85]].map((p) => new T.Vector2(...p))), 0.05, '#ff7f5c', { x: 0.03, y: 12.95 });
      for (const s of [-1, 1]) m.tubo([[s * 0.38, 0, 2.15], [s * 0.38, 4.2, 1.5]], 0.07, '#e0b070', { n: 6, tramos: 2 });
      for (let i = 1; i < 9; i++) m.bloque(0.76, 0.09, 0.12, '#e0b070', { y: i * 0.46, z: 2.15 - i * 0.071, r: 0.02 });
    }));
  },
  /** La nevada: el refugio de montaña, de madera oscura, con tres techos empinados cargados de nieve. */
  nieve(m, v, X, Z, camp) {
    const y = PISO, M = ['#7a4a33', '#6b3f2b', '#8a573d'], N = '#f6fbff', NO = '#d5e4ef', ROJ = '#c43d35', B = '#fff1d6';
    const hielo = (de, a, n, semi = 3) => { const az = semilla(semi); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, l = 0.25 + az() * 0.55; m.cil(0.075, 0.004, l, '#cfeaf7', { x: mezcla(de[0], a[0], u), y: mezcla(de[1], a[1], u) - l / 2, z: mezcla(de[2], a[2], u), n: 7 }); } };
    /** Dos aguas muy empinadas, con su colchón de nieve y las tablas del filo pintadas. */
    const techo = (w, d, h, q, z0) => m.en({ y: q, z: z0 }, () => {
      for (const s of [-1, 1]) { const L = Math.hypot(w / 2 + 0.7, h + (0.7 * h) / (w / 2)), g = Math.atan2(h, w / 2); m.en({ x: (s * (w / 2 + 0.7)) / 2, y: h / 2 - ((0.7 * h) / (w / 2)) / 2, z: -d / 2, rz: -s * g }, () => m.bloque(L, 0.2, d + 0.7, M[1], { r: 0.05 }).bloque(L * 0.97, 0.42, d + 0.55, [NO, N], { y: 0.28, x: -s * 0.06, r: 0.2 }).bloque(L, 0.3, 0.12, ROJ, { z: d / 2 + 0.38, r: 0.04 })); }
      m.cil(0.24, 0.24, d + 0.5, N, { y: h + 0.28, z: -d / 2, rx: _PI / 2, n: 14 });
    });
    m.en({ x: X, y, z: Z }, () => v.en({ x: X, y, z: Z }, () => {
      const w = 6.0, d = 8.2, h = 3.0, A = 5.4;
      m.bloque(w + 0.3, 1.1, d + 0.3, '#aeb9c4', { y: 0.5, z: -d / 2, r: 0.1 }).caja(w, h, d, M[0], { y: h / 2, z: -d / 2 });
      for (let i = 0; i < 13; i++) m.bloque(w / 13 - 0.04, 2.1, 0.1, M[i % 3], { x: -w / 2 + ((i + 0.5) * w) / 13, y: 2.05, z: 0.03, r: 0.02 });
      m.placa(triangulo(w, A), 0.2, M[2], { y: h, z: -0.1 });
      techo(w, d, A, h - 0.05, 0.25);
      hielo([-3.5, 2.05, 0.75], [-0.35, 7.7, 0.75], 13, 5); hielo([3.5, 2.05, 0.75], [0.35, 7.7, 0.75], 13, 8);
      // El techito del portal, con sus postes.
      for (const s of [-1, 1]) m.bloque(0.26, 2.7, 0.26, M[2], { x: s * 1.5, y: 1.4, z: 1.2, r: 0.05 });
      techo(3.0, 1.7, 1.9, 2.75, 1.75);
      m.placa(triangulo(2.9, 1.8), 0.1, M[0], { y: 2.75, z: 1.5 });
      m.cil(0.42, 0.42, 0.1, ROJ, { y: 3.45, z: 1.64, rx: _PI / 2, n: 24 });
      for (let i = 0; i < 3; i++) m.bloque(0.7, 0.07, 0.06, N, { y: 3.45, z: 1.72, rz: (i * _PI) / 3, r: 0.02 });
      m.placa(arco(2.0, 2.5), 0.16, B, { z: 0.08, y: 0.1 }).placa(arco(1.62, 2.28), 0.1, ROJ, { z: 0.24, y: 0.1 }).caja(0.05, 2.0, 0.04, '#6e1f1b', { y: 1.15, z: 0.36 });
      for (const k of [-1, 1]) m.esfera(0.08, '#ffd05e', { x: 0.17 * k, y: 1.25, z: 0.4, n: 8 });
      for (const k of [-1, 1]) { ventana(m, v, k * 2.28, 1.8, 0.14, 0.9, 1.05, B); m.bloque(1.25, 0.16, 0.36, N, { x: k * 2.28, y: 1.3, z: 0.3, r: 0.07 }); }
      for (const [x, q] of [[-0.75, 5.0], [0.75, 5.0], [0, 6.45]]) ventana(m, v, x, q, 0.16, 0.75, 0.85, B);
      m.bloque(3.4, 0.14, 0.62, M[1], { y: 4.32, z: 0.4, r: 0.04 });
      for (let i = 0; i < 9; i++) m.bloque(0.09, 0.5, 0.09, B, { x: -1.5 + i * 0.375, y: 4.62, z: 0.64, r: 0.02 });
      m.bloque(3.4, 0.1, 0.12, B, { y: 4.9, z: 0.64, r: 0.03 });
      // Los montones de nieve al pie, y la leña.
      for (const [x, z, r] of [[-3.1, 0.7, 0.75], [3.2, 0.6, 0.85], [2.4, 1.1, 0.5]]) m.esfera(r, [NO, N], { x, y: 0.02, z, sy: 0.55, n: 18 });
    }));
    m.en({ x: X - 5.1, y, z: Z - 1.2 }, () => v.en({ x: X - 5.1, y, z: Z - 1.2 }, () => {
      const tw = 2.9;
      m.bloque(tw + 0.35, 2.0, tw + 0.35, '#aeb9c4', { y: 0.95, r: 0.12 }).caja(tw, 5.2, tw, M[0], { y: 4.5 });
      for (let i = 0; i < 4; i++) m.en({ ry: (i * _PI) / 2 }, () => { for (let k = 0; k < 8; k++) m.bloque(tw / 8 - 0.03, 5.0, 0.1, M[k % 3], { x: -tw / 2 + ((k + 0.5) * tw) / 8, y: 4.5, z: tw / 2, r: 0.02 }); });
      m.cil(1.2, 1.2, 0.22, B, { y: 5.62, z: tw / 2 + 0.02, rx: _PI / 2, n: 32 });
      ventana(m, v, 0, 3.15, tw / 2 + 0.1, 0.75, 1.15, B);
      m.bloque(1.1, 0.15, 0.32, N, { y: 2.6, z: tw / 2 + 0.2, r: 0.06 });
      faldonDe(m, 2.25, 1.35, 0.75, 6.9, [NO, N]); faldonDe(m, 2.28, 2.24, 0.14, 6.8, ROJ);
      for (const a of [-1, 1]) for (const b of [-1, 1]) m.bloque(0.3, 2.1, 0.3, M[2], { x: a * 1.0, y: 8.6, z: b * 1.0, r: 0.05 });
      m.caja(2.0, 0.16, 0.16, MADO, { y: 8.85 });
      campanaDe(camp);
      faldonDe(m, 2.0, 1.0, 1.0, 9.6, [NO, N]); faldonDe(m, 2.03, 1.99, 0.14, 9.5, ROJ);
      faldonDe(m, 1.12, 0.06, 4.9, 10.5, ['#2b5c94', '#eef7ff']);
      m.esfera(0.2, '#ffce5a', { y: 15.5, n: 14 });
      hielo([-2.2, 6.9, 2.25], [2.2, 6.9, 2.25], 9, 4);
      for (const [x, z, r] of [[-1.5, 1.6, 0.6], [1.3, 1.75, 0.5]]) m.esfera(r, [NO, N], { x, y: 0.02, z, sy: 0.55, n: 16 });
    }));
  },
};
