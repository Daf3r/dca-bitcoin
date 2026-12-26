// ── La orilla del volcán: los ocho lugares del paseo (se cose en lago.js; los cambios de texto están en volcan-orilla.mjs) ──
const LAVAS = ['#4d454e', '#5a515b', '#443c46', '#665b66'], ROSAV = [['#e0719f', '#ffc2dc'], ['#d9628f', '#ffaccd'], ['#e885ad', '#ffd3e6']], CALV = '#f3e6cc', CALO = '#d9c5a0', CAFE_R = '#d8372c', CAFE_V = [['#1f5a35', '#4f9a4a'], ['#27663a', '#62a84e']];
/** Agua de la laguna: se enciende de noche con su color (un color con 2 de más es luz propia, `camino.js: brillo`). */
const TURQ = [2.13, 2.8, 2.76], TURQ2 = [2.07, 2.6, 2.62], luzDe = (g, c) => { const q = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < q.length; i += 3) q.set(c, i); return q; };
const charco = (v, x, y, z, rx, rz = rx, n = 20) => { const g = new T.CircleGeometry(1, n).rotateX(-PI / 2); v.pon(g, luzDe(g, TURQ), { x, y, z, sx: rx, sz: rz }); const d = new T.CircleGeometry(1, 12).rotateX(-PI / 2); v.pon(d, luzDe(d, TURQ2), { x: x - rx * 0.12, y: y + 0.012, z: z + rz * 0.06, sx: rx * 0.55, sz: rz * 0.5 }); };
/** Una columna de basalto, de `y0` a `y1`: seis lados y la tapa más clara, a veces con musgo. */
const columnaV = (m, x, y0, y1, z, r = 0.34, i = 0, verde = false) => m.cil(r * 1.02, r, y1 - y0, LAVAS[((i % 4) + 4) % 4], { x, y: (y0 + y1) / 2, z, n: 6, ry: 0.26 }).cil(r * 0.95, r * 0.95, 0.05, verde ? '#7d9a4e' : '#857986', { x, y: y1 + 0.015, z, n: 6, ry: 0.26 });
/** Un panal de columnas: `alto(x, z)` dice hasta dónde llega cada una; con menos que `y0`, no sale. */
function panal(m, [x0, x1], [z0, z1], y0, alto, r = 0.34, az = semilla(7), musgo = 0.3) {
  const dx = r * 1.76, dz = r * 1.54; let k = 0;
  for (let j = 0; z0 + j * dz <= z1; j++) for (let i = 0; x0 + i * dx <= x1; i++) { const x = x0 + (i + (j % 2) * 0.5) * dx, z = z0 + j * dz, y = alto(x, z, az()); k++; if (y > y0 + 0.1) columnaV(m, x, y0, y, z, r, k * 3 + j, az() < musgo); }
}
/** Un maquilishuat, con la copa en nubes rosadas. */
function maquiliV(m, h, x, y, z, s, k = 0) {
  const az = semilla(70 + k), C = '#a48f82';
  m.tubo([[x, y - 0.4, z], [x + 0.12 * s, y + 0.9 * s, z], [x + 0.2 * s, y + 1.7 * s, z]], (t) => (0.2 - 0.07 * t) * s, C, { n: 8, tramos: 5 });
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + k; m.tubo([[x + 0.15 * s, y + 1.35 * s, z], [x + cos(a) * 0.5 * s, y + 2.0 * s, z + sin(a) * 0.4 * s], [x + cos(a) * 0.95 * s, y + 2.5 * s, z + sin(a) * 0.75 * s]], (t) => (0.12 - 0.06 * t) * s, C, { n: 6, tramos: 4 }); }
  for (let i = 0; i < 11; i++) { const q = ((i + 0.5) / 11) ** 0.5, a = i * 2.4 + k, r = q * 1.35 * s, c = (1 - q * q * 0.85) ** 0.5; follaje(h, x + 0.15 * s + cos(a) * r, y + (2.35 + c * 1.0 + (az() - 0.5) * 0.25) * s, z + sin(a) * r * 0.85, (0.52 + c * 0.2 + az() * 0.12) * s, ROSAV[floor(az() * 3)], i, true); }
  for (let i = 0; i < 9; i++) { const a = az() * 6.28, r = (0.5 + az() * 1.5) * s; h.cil(0.07, 0.07, 0.015, '#ff9cc6', { x: x + cos(a) * r, y: y + 0.03, z: z + sin(a) * r * 0.8, n: 5 }); }
}
/** El arbolito de Navidad de la orilla: una mata de café podada en punta, con sus granos rojos. Cabe justo dentro de la espiral de luces de siempre. */
function cafetoDeLuces(h, x, y, z, s) {
  const az = semilla(88), V = [['#1f5a35', '#4f9a4a'], ['#27663a', '#62a84e']]; h.cil(0.09 * s, 0.13 * s, 0.7 * s, '#7a5a44', { x, y: y + 0.3 * s, z, n: 7 });
  for (let j = 0; j < 7; j++) { const t = j / 6, r = mezcla(0.62, 0.02, t) * s, n = [7, 6, 5, 5, 4, 3, 1][j]; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + j * 0.7; follaje(h, x + cos(a) * r, y + (0.85 + t * 3.0) * s, z + sin(a) * r, mezcla(0.5, 0.27, t) * s, V[(i + j) % 2], i + j, true); } }
  for (let i = 0; i < 46; i++) { const t = az() ** 1.3, a = az() * 6.283, r = mezcla(1.08, 0.24, t) * s; h.esfera(0.075 * s, '#d8372c', { x: x + cos(a) * r, y: y + (0.62 + t * 3.2) * s, z: z + sin(a) * r, n: 6, m: 4 }); }
}
/** Una mata de café con sus granos. */
function cafetoV(h, x, y, z, s, k = 0) { const az = semilla(k * 7 + 3); follaje(h, x, y + 0.34 * s, z, 0.42 * s, CAFE_V[k % 2], k, true); follaje(h, x + 0.06 * s, y + 0.7 * s, z, 0.29 * s, CAFE_V[(k + 1) % 2], k + 2, true); for (let i = 0; i < 8; i++) { const a = az() * 6.28, t = az(); h.esfera(0.06 * s, CAFE_R, { x: x + cos(a) * (0.43 - t * 0.16) * s, y: y + (0.24 + t * 0.5) * s, z: z + abs(sin(a)) * (0.43 - t * 0.16) * s, n: 6, m: 4 }); } }
/** Una poza de cal, levantada: el borde desigual, el agua que alumbra y el chorro que rebosa hacia `da` (radianes; nulo, no rebosa) hasta `hasta`. */
function pozaV(c, x, y, z, r, k = 0, da = PI / 2, hasta = -0.3, fondo = 1.4) {
  const { m, v } = c, n = 26, pos = [], ix = [], F = [[1.12, -fondo], [1.16, -0.3], [1.2, -0.06], [1.1, 0.05], [0.98, 0.02], [0.93, -0.12]];
  for (const [q, h] of F) for (let i = 0; i <= n; i++) { const a = (i / n) * 2 * PI, u = r * q * (1 + 0.07 * sin(a * 3 + k) + 0.05 * sin(a * 5 + k * 2)), labio = da !== null && cos(a - da) > 0.93 && h > -0.1 ? -0.07 : 0; pos.push(x + cos(a) * u, y + h + labio, z + sin(a) * u); }
  for (let j = 0; j < F.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); m.pon(g, (_x, py) => (py > y - 0.12 ? CALV : py > y - 0.5 ? '#e3cfa8' : '#b9a486'));
  charco(v, x, y - 0.05, z, r * 0.99);
  if (da !== null) { const [a, b] = [cos(da), sin(da)], q = r * 1.1; const g2 = caida(c, [[x + a * q * 0.85, y - 0.03, z + b * q * 0.85], [x + a * q * 1.05, y - 0.05, z + b * q * 1.05], [x + a * q * 1.16, y - 0.45, z + b * q * 1.16], [x + a * q * 1.2, hasta, z + b * q * 1.2]], r * 0.62, 10); void g2; espuma(m, x + a * q * 1.24, hasta + 0.02, z + b * q * 1.24, r * 0.42, 0.26, 9, k + 3); }
}
const sacos = (m, y, l) => l.forEach(([x, dy, z, ry, acostado, i], k) => sacoDeCafe(m, x, y(x, z) + dy, z, { ry, acostado: !!acostado, i: i ?? k }));

// 4. La isla de las garzas: un volcancito que asoma del lago, con agua en la boca, y el maquilishuat que le creció en la falda.
const garzas = {
  vista: [0, 6.4], faroles: [[-7.2, 5.6], [7.4, 5.4]], ramal: [4.9, 4.6, -1], arbol: [-7.4, 2.6],
  estorba: [[0, -2, 6.6], [4.8, 3.8, 2.0], [-3, 3, 3.4]],
  suelo: (x, z, y) => { const a = mezcla(y, -1.25, ovalo(x, z, -0.4, -3.2, 8.2, 8.0, 0.8, 1)); return max(a, mezcla(-1.25, 0.62, ovalo(x, z, 0.9, -3.4, 3.7, 2.5, 0.35, 1.02))); },
  tinte: (c, x, z, y) => { if (z < 0 && y > -0.6) c.lerp(CB.set(y > 0.35 ? '#5f8f4a' : '#574d57'), 0.8 * ovalo(x, z, 0.9, -3.4, 4.2, 3, 0.8, 1)); },
  haz(c) {
    const { m, h, v, az } = c, y0 = c.y(1.4, -3.6), X = -0.5, Z = -3.3, H = 2.35, n = 30;
    // El cono: lava abajo, musgo por los lados, y el borde partido por delante, por donde rebosa.
    const F = [[3.05, -1.2], [2.6, -0.3], [1.95, 0.75], [1.42, 1.75], [1.16, H], [1.0, H + 0.04], [0.86, H - 0.3], [0.6, H - 0.5]], pos = [], col = [], ix = [], K = new T.Color();
    F.forEach(([r, y], j) => { for (let i = 0; i <= n; i++) { const a = (i / n) * 2 * PI, u = ruido(cos(a) * 2.1 + j * 0.3 + 5, sin(a) * 2.1 + 9), q = r * (0.88 + 0.26 * u), abre = y > 1.2 ? 0.42 * max(0, 1 - abs(a - 1.72) / 0.42) : 0; pos.push(X + cos(a) * q, y - abre, Z + sin(a) * q); K.set(j > 5 ? '#3f8f8c' : u > 0.52 ? (j % 2 ? '#6f9a48' : '#5a8a42') : LAVAS[(i + j) % 4]); if (j === 4 || j === 5) K.lerp(CB.set('#8b7a86'), 0.5); K.toArray(col, col.length); } });
    for (let j = 0; j < F.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); m.pon(g, new Float32Array(col));
    charco(v, X, H - 0.4, Z, 0.95, 0.95);
    caida(c, [[X - 0.12, H - 0.4, Z + 0.7], [X - 0.16, H - 0.42, Z + 1.12], [X - 0.2, 1.35, Z + 1.72], [X - 0.26, 0.4, Z + 2.3], [X - 0.3, -0.32, Z + 2.75]], (t) => 0.42 + t * 0.62, 16); espuma(m, X - 0.3, -0.28, Z + 2.95, 0.7, 0.34, 16);
    // Al pie, unas columnas de basalto donde se paran.
    for (const [x, z, y, r] of [[-3.5, -2.2, 0.05, 0.42], [-3.0, -1.6, 0.45, 0.4], [-2.4, -1.05, 0.1, 0.42], [-3.7, -3.0, 0.4, 0.4], [2.6, -1.5, 0.35, 0.42], [3.3, -1.9, 0.75, 0.42], [2.0, -0.9, 0.0, 0.4], [3.9, -2.6, 0.5, 0.42]]) columnaV(m, x, -1.3, y, z, r, (x * 10) | 0, az() < 0.3);
    for (let i = 0; i < 9; i++) { const a = 0.2 + az() * 2.8; if (abs(a - 1.72) < 0.42) continue; const t = 0.2 + az() * 0.6, r = mezcla(2.5, 1.35, t); P.helecho(h, X + cos(a) * r, mezcla(-0.1, 1.9, t), Z + sin(a) * r, 0.55 + az() * 0.25, az); }
    // El maquilishuat, inclinado sobre la boca.
    const T1 = [[1.7, y0 - 0.2, -3.7], [1.5, y0 + 1.5, -3.6], [0.6, y0 + 3.0, -3.4], [-1.0, y0 + 4.1, -3.1]], C = ['#8f7a6d', '#bda797'];
    m.tubo(T1, (t) => 0.46 - 0.24 * t, C, { n: 11, tramos: 16 }); for (let i = 0; i < 6; i++) { const a = i * 1.0 + 0.3, r = 1.0 + az() * 0.6; m.tubo([[1.65, y0 + 0.6, -3.68], [1.65 + cos(a) * r * 0.55, y0 + 0.2, -3.68 + sin(a) * r * 0.5], [1.65 + cos(a) * r, y0 - 0.5, -3.68 + sin(a) * r * 0.8]], (t) => 0.18 - 0.1 * t, C[0], { n: 6, tramos: 6 }); }
    for (const [a, b, d] of [[-2.9, 4.9, -2.7], [-1.4, 5.7, -3.6], [0.4, 5.3, -2.9], [2.0, 4.9, -3.7], [0.8, 4.1, -4.4]]) m.tubo([[a > 0 ? 0.7 : -0.4, y0 + (a > 0 ? 2.9 : 3.7), -3.3], [(a + 0.3) * 0.6, y0 + b * 0.82, (d - 3.3) / 2], [a, y0 + b, d]], (t) => 0.18 - 0.12 * t, C[0], { n: 6, tramos: 6 });
    let k = 0; for (const [a, b, d, r] of [[-3.1, 5.1, -2.7, 0.95], [-2.1, 5.6, -3.2, 1.15], [-0.9, 6.1, -3.6, 1.2], [0.5, 5.8, -3.0, 1.1], [1.7, 5.2, -3.7, 1.0], [2.5, 4.7, -3.9, 0.75], [0.7, 4.8, -4.5, 0.9], [-3.9, 4.6, -2.5, 0.62], [-0.4, 5.2, -2.4, 0.8]]) follaje(h, a, y0 + b, d, r, ROSAV[k++ % 3], ((a + 9) * 3) | 0);
    for (let i = 0; i < 26; i++) { const t = i / 26, a = i * 2.4, q = (0.35 + 0.65 * t) ; follaje(h, -0.6 + cos(a) * 3.5 * q, y0 + 5.55 + (1 - q * q) * 1.35 + sin(a * 1.7) * 0.3 - max(0, cos(a)) * 0.5 * q, -3.3 + abs(sin(a)) * 1.25 * q, 0.3 + az() * 0.22, ROSAV[i % 3], i, true); }
    for (let i = 0; i < 26; i++) { const x = -5 + az() * 9.5, z = -1.4 + az() * 4.2; if (c.y(x, z) < -0.5) h.cil(0.09, 0.09, 0.015, ['#ff9cc6', '#ffc2dc'][i % 2], { x, y: -0.27, z, n: 5 }); }
    garza(m, -3.6, -0.62, 0.9, 1.62, -0.25, 'quieta'); garza(m, -5.5, -0.6, -1.2, 1.4, 0.3, 'pesca'); garza(m, 3.3, 0.76, -1.9, 1.45, PI + 0.3, 'quieta'); garza(m, -0.4 + 1.7, -0.6, 1.5, 1.45, PI + 0.25, 'pesca');
    garza(m, -1.2, y0 + 6.95, -3.4, 1.35, 0.3, 'posada'); garza(m, 1.8, y0 + 5.95, -3.6, 1.25, PI - 0.2, 'posada');
    const vu = new Modelo(); garza(vu, 0, 0, 0, 1.5, 0, 'vuela'); const va = c.extra(new T.Mesh(vu.geometria(), c.obra)), alto = y0 + 5.2;
    c.vive((t) => { const a = t * 0.23 + 0.5; va.position.set(0.6 + cos(a) * 8, alto + sin(a * 2 + 1) * 0.5, -12.2 + sin(a) * 2.6); va.rotation.set(0.24, -Math.atan2(cos(a) * 2.6, -sin(a) * 8), 0, 'YXZ'); });
    m.pon(new T.TorusGeometry(0.42, 0.16, 7, 18), '#b98a52', { x: -1.25, y: y0 + 6.95, z: -3.4, rx: PI / 2 }); for (const [a, b] of [[0, 0.1], [-0.2, -0.08], [0.18, -0.06]]) m.esfera(0.13, '#cfe6ee', { x: -1.25 + a, y: y0 + 7.0, z: -3.35 + b, sy: 1.25, n: 9 });
    for (const [x, z, s] of [[-6.6, 2.6, 1.15], [-5.8, 3.2, 0.9], [5.9, -0.6, 1.1], [6.4, 0.5, 0.95], [-7.1, -1.8, 1.1]]) P.junco(h, x, max(-0.5, c.y(x, z)), z, s, az);
    m.en({ x: 4.6, y: c.y(4.6, 2.9), z: 2.7, ry: -0.12 }, () => { for (let i = 0; i < 15; i++) m.cil(0.07, 0.07, 1.25 + az() * 0.22, i % 2 ? '#d9b46a' : '#c79f55', { x: -1.5 + i * 0.215, y: 0.55, n: 7 }); for (const b of [0.4, 0.95]) m.bloque(3.3, 0.08, 0.08, '#8a5a34', { y: b, z: 0.09, r: 0.02 }); });
    c.oso('osezno', 3.9, 4.1, { alto: 1.9, ry: PI - 0.55, t: 1, guarda: true }); c.oso('abuela', 5.5, 4.3, { alto: 2.35, ry: PI + 0.5, t: 2, pose: { manos: [TOMA.senala, null] } });
  },
};

// 5. El vado: la cascada cae entre columnas de basalto, como la de Los Tercios, y el paso son cinco columnas cortadas a ras.
const vado = {
  faroles: [[-6.4, 5.4], [6.5, 5.6]], arbol: [-7.2, 3.4],
  estorba: [[0, -3.5, 5.6], [0, 1, 3.4], [0, 4.5, 3.1], [0, 8.6, 3.2], [0.6, 12, 3], [1.4, 16, 3.2], [2.4, 21, 3.6], [-3.3, 6.2, 0.9]],
  suelo: (x, z, y, H) => { const d = abs(x - RIO(z)), roc = mezcla(y, 0.9 + H * 0.3, ovalo(x, z, -0.2, -5.4, 6.6, 3.6, 0.55, 1)); return mezcla(-0.95, mezcla(roc, y, paso(-1.2, 0, z)), paso(1.7, 3.0, d + 9 * paso(-3.5, -4.1, z))); },
  sinCama: (x) => abs(x) < 3.0, sinBrasa: (x) => abs(x) < 2.9,
  piso: (x, s) => (abs(x) < 3 ? 0.14 : s),
  haz(c) {
    const { m, h, v, az } = c;
    panal(m, [-6.1, 6.2], [-7.4, -1.7], -1, (x, z, u) => {
      const a = abs(x), sube = 3.75 - a * 0.36 - max(0, a - 3.4) * 0.5 - max(0, z + 4.2) * 1.05 - max(0, a - 2 + (z + 5) * 0.2) * 0.12;
      if (a < 1.05) return z > -2.95 ? -9 : z > -3.72 ? 1.4 : min(3.02, 3.0); // el cauce: el borde de arriba y el escalón
      const e = floor((sube + u * 1.1) * 2.2) / 2.2; return max(e, c.y(x, z) > 0 && a > 4.6 ? c.y(x, z) + 0.1 + u * 0.5 : -9);
    }, 0.36, az, 0.34);
    caida(c, [[0, 3.14, -5.3], [0, 3.14, -4.2], [0, 2.7, -3.6], [0, 1.52, -3.42]], (t) => 1.62 + t * 0.3, 16); caida(c, [[0, 1.54, -3.66], [0, 1.52, -2.95], [0.02, 1.1, -2.72], [0.02, -0.32, -2.6]], (t) => 2.0 + t * 0.5, 18); espuma(m, 0, -0.3, -2.2, 1.6, 0.55, 30);
    for (const [x, y, z] of [[-1.9, 2.5, -3.5], [2.0, 2.6, -3.5], [-3.3, 1.9, -3.4], [3.3, 1.8, -3.4], [-4.5, 0.9, -2.4], [4.6, 0.95, -2.4], [-1.5, 0.7, -2.3], [1.6, 0.8, -2.3]]) P.helecho(h, x, y, z, 0.6 + az() * 0.3, az);
    maquiliV(m, h, -4.3, 1.5, -6.1, 1.35, 1); maquiliV(m, h, 4.7, 1.3, -6.0, 1.15, 2);
    // Pedazos de columna, a los lados del agua.
    for (const [x, z, s] of [[-3.2, 1.5, 0.42], [-3.75, 1.0, 0.34], [3.1, 3.1, 0.4], [-2.9, 4.6, 0.34], [3.4, -0.6, 0.46], [3.95, -0.1, 0.36], [3.3, 11.6, 0.36], [-1.9, 12.4, 0.4], [4.6, 15.8, 0.42], [-0.9, 17.5, 0.36]]) columnaV(m, x, c.y(x, z) - 0.4, c.y(x, z) + s * 1.1, z, s, (s * 40) | 0, az() < 0.4);
    for (let i = 0; i < 5; i++) { const x = -2.28 + i * 1.14, z = c.senda(x) + (i % 2 ? 0.24 : -0.2), r = 0.58 + (i % 2) * 0.05; m.cil(r, r * 0.96, 1.0, LAVAS[i % 4], { x, y: -0.4, z, n: 6, ry: 0.26 }).cil(r * 0.93, r, 0.07, '#8d818e', { x, y: 0.12, z, n: 6, ry: 0.26 }); v.cil(0.2, 0.2, 0.03, '#ffb84a', { x, y: 0.165, z, n: 6, ry: 0.26 }); m.pon(new T.TorusGeometry(0.22, 0.035, 5, 6), '#5a515b', { x, y: 0.165, z, rx: PI / 2, rz: 0.26 }); }
    c.hal(-1.6, 0.4, 8.6, 1.3); c.hal(1.6, 0.4, 8.6, 1.3); c.lamp(0, 1.4, 9.4, 4.6); c.lamp(0, 1.6, -1.4, 4.4);
    c.animal('rana', 3.0, 5.9, { alto: 0.95, ry: -0.5, y: c.y(3.0, 5.9) }); c.animal('rana', -3.2, 1.5, { alto: 0.8, ry: 0.6, y: c.y(-3.2, 1.5) + 0.49 });
    c.oso('osezna', 1.7, 1.2, { y: -0.62, alto: 1.95, ry: -0.35, guarda: true, pose: { saluda: 1, brazo: 0 }, t: 1.6 }); c.oso('globero', 4.4, 5.2, { alto: 2.45, ry: -0.6, guarda: true, t: 2.4 });
  },
};

/** 6. Las ninfas crecen en agua tibia: tres pozas de cal, una más arriba que otra, que rebosan en el estanque. */
function pozasDeNinfas(c) {
  const { m, v, h, az } = c;
  // El respaldo de tierra, para que las pozas nazcan de una loma y no del aire.
  for (const [x, y, z, s, sy, i] of [[-4.9, -0.2, -6.2, 2.5, 1.5, 0], [-2.0, -0.4, -7.0, 2.1, 1.3, 1], [2.6, -0.3, -7.2, 2.3, 1.3, 2], [4.9, -0.5, -6.6, 1.7, 1.0, 3], [-7.1, -0.5, -5.0, 1.7, 1.0, 4]]) m.pon(roca(i), ['#4a424b', '#7fa552'], { x, y, z, s, sy: s * sy * 0.62, ry: i * 1.9 });
  pozaV(c, -4.6, 1.45, -4.9, 1.35, 1, 1.25, 0.86); pozaV(c, -3.5, 0.72, -2.95, 1.2, 2, 1.35, -0.28); pozaV(c, 2.1, 1.0, -5.2, 1.45, 3, 1.45, -0.28);
  loto(m, v, -4.75, 1.45, -5.0, 0.85, ['#fff0f6', '#ff4f9c']); loto(m, v, -3.7, 0.72, -3.0, 0.7, ['#ffffff', '#ffb0d2']); loto(m, v, 2.4, 1.0, -5.4, 0.95, ['#fff0c0', '#ffa01e']); hojaL(m, -4.2, -4.45, 0.45, 1, 1.43); hojaL(m, 1.6, -4.9, 0.5, 3, 0.98);
  for (const [x, y, z] of [[-6.2, 0.7, -4.9], [-2.6, 0.5, -5.6], [4.2, 0.35, -5.6], [0.4, 0.2, -5.9]]) P.helecho(h, x, y, z, 0.8 + az() * 0.2, az);
  c.lamp(-4.0, 1.9, -2.6, 4.6);
}
/** 7. La lava vieja que llegó hasta el arco y se paró: cordones negros por los dos lados, ya con flores encima. */
function lavaDelArco(c, y) {
  const { m, h, az } = c;
  for (const s of [-1, 1]) for (let i = 0; i < 13; i++) { const t = i / 12, x = s * (8.3 + t * 5.6), z = -3.4 + sin(i * 1.7) * 1.1 + t * 1.6, r = (1.35 - t * 0.6) * (0.8 + az() * 0.4), b = c.y(x, z); m.pon(roca(i), i % 3 ? ['#3b343d', '#6a5f6b'] : ['#443c46', '#7a6f7b'], { x, y: b + r * 0.12, z, s: r, sy: r * (0.72 - t * 0.2), ry: i * 1.3 }); if (i % 3 !== 1) { const f = i % 2; follaje(h, x + 0.2, b + r * 0.72, z + r * 0.45, 0.3 + az() * 0.2, f ? ROSAV[i % 3] : ['#4f8a3f', '#a4cc62'], i, true); } }
  maquiliV(m, h, -11.0, y - 0.6, -2.6, 1.9, 4); maquiliV(m, h, 11.2, y - 0.6, -2.8, 1.75, 5);
}
/** 8. La gran escalinata: por cada lado baja el agua de la cumbre, en su canal de cal, hasta una pila. */
function aguaDeEscalinata(c, y, top, zp, zt) {
  const { m } = c, n = 6, H = (top - y) / n;
  for (const s of [-1, 1]) { const x = s * 3.12; for (let i = 0; i < n; i++) { const a = mezcla(zp - 0.5, zt, i / n), b = mezcla(zp - 0.5, zt, (i + 1) / n), y1 = y + H * (i + 1) - 0.2; m.bloque(1.05, H + 0.35, a - b + 0.16, i % 2 ? CALV : CALO, { x, y: y1 - H / 2 - 0.14, z: (a + b) / 2, r: 0.06 }); }
    const pts = []; for (let i = n; i > 0; i--) { const z0 = mezcla(zp - 0.5, zt, i / n), z1 = mezcla(zp - 0.5, zt, (i - 1) / n), y1 = y + H * i - 0.12; pts.push([x, y1, z0 + 0.1], [x, y1 - 0.02, z1 + 0.06], [x, y1 - H * 0.6, z1 + 0.17]); } pts.push([x, y + 0.05, zp - 0.1]); caida(c, pts, 0.66, 54);
    pozaV(c, s * 3.35, y + 0.18, zp + 0.55, 0.78, s + 2, null, 0, 0.6); }
}
