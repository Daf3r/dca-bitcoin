// ── La plaza del puerto helado (boceto 56, C). Este texto entra en pueblo.js: la fuente, los faroles, los bancos, los baldes, el quiosco, la red de la iglesia y el puesto, hechos con lo que había en los barcos. Cada pieza ocupa el sitio y la altura de la de siempre, así que gatos, faroles y gente encuentran lo suyo donde estaba. ──
const LAT = '#dba23a', LAT2 = '#a8741f', PALO = '#7c5334', PALO2 = '#5f3d26', CABO = '#e3c48c', CABO2 = '#c39d62', ROJO_P = '#b5402f', MAR_P = '#2f8580', CREMA_P = '#f6ead0';
/** Un cabo enrollado: vueltas de soga, una sobre otra. */
const vueltas = (m, r, y, n, g, o = {}) => { for (let i = 0; i < n; i++) m.torno([[r - g, y + g * (1.9 * i)], [r + g * 0.8, y + g * (1.9 * i + 0.35)], [r + g * 0.8, y + g * (1.9 * i + 1.45)], [r - g, y + g * (1.9 * i + 1.8)]], i % 2 ? CABO2 : CABO, { ...o, n: 14 }); };
/** Un pez de latón, de pie sobre la cola y con la boca hacia arriba y afuera. */
function pezDeLaton(m) {
  m.tubo([[0, 0, -0.1], [0, 0.34, 0.16], [0, 0.72, 0.13], [0, 1.02, 0.02], [0, 1.24, 0.18], [0, 1.3, 0.42]], (t) => [0.07, 0.15, 0.23, 0.25, 0.2, 0.1][Math.min(5, Math.floor(t * 5.99))] * 0.4 + 0.6 * (0.07 + 0.19 * Math.sin(Math.PI * Math.min(1, 0.06 + t * 0.92)) ** 0.8), LAT, { n: 10, tramos: 18 });
  m.torno([[0.07, -0.05], [0.13, 0.02], [0.085, 0.05]], LAT2, { y: 1.31, z: 0.45, rx: 1.3, n: 10 });
  for (const s of [-1, 1]) { m.esfera(0.05, '#fff4d6', { x: s * 0.15, y: 1.2, z: 0.24, n: 7 }).esfera(0.026, '#2a2320', { x: s * 0.185, y: 1.21, z: 0.27, n: 6 }); m.pon(new T.ConeGeometry(0.15, 0.36, 4), LAT2, { x: s * 0.27, y: 0.86, z: 0.02, rz: -s * 2.1, sz: 0.3 }); m.pon(new T.ConeGeometry(0.16, 0.36, 4), LAT2, { x: s * 0.13, y: 0.1, z: -0.12, rz: s * 0.9, sz: 0.3 }); }
  m.pon(new T.ConeGeometry(0.2, 0.44, 4), LAT2, { y: 0.92, z: -0.24, rx: -0.9, sx: 0.3 });
}
/** La fuente: un tonel con sus aros y, en medio, un cabrestante; tres peces de latón echan el agua. */
function fuente(m, X, Z) {
  const y = PISO, partes = [];
  m.torno([[0, 0], [2.5, 0], [2.6, 0.06], [2.68, 0.5], [2.6, 0.92], [2.62, 1.0], [2.3, 1.0], [2.24, 0.9], [2.24, 0.5], [0, 0.5]], '#9a6238', { x: X, y, z: Z, n: 40 });
  for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283; m.caja(0.035, 0.94, 0.05, PALO2, { x: X + Math.cos(a) * 2.645, y: y + 0.48, z: Z + Math.sin(a) * 2.645, ry: -a + Math.PI / 2 }); }
  for (const h of [0.2, 0.74]) m.torno([[2.58, h - 0.075], [2.725, h - 0.06], [2.725, h + 0.06], [2.58, h + 0.075]], LAT, { x: X, y, z: Z, n: 40 });
  m.torno([[2.22, 0.98], [2.24, 1.06], [2.66, 1.06], [2.68, 0.98]], '#c98f58', { x: X, y, z: Z, n: 40 });
  // El cabrestante, con sus costillas y su cabo.
  m.torno([[0.86, 0.4], [0.8, 0.98], [0.5, 1.14], [0.44, 1.5], [0.6, 1.62], [0.66, 1.76], [0.3, 1.84], [0, 1.84]], ROJO_P, { x: X, y, z: Z, n: 20 });
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.5; m.en({ x: X, y, z: Z, ry: a }, () => m.tubo([[0, 0.96, 0.84], [0, 1.16, 0.58], [0, 1.6, 0.6]], 0.06, CREMA_P, { n: 5, tramos: 6 })); }
  m.en({ x: X, y: y + 1.17, z: Z }, () => vueltas(m, 0.5, 0, 3, 0.055));
  m.torno([[0.66, 1.68], [0.72, 1.74], [0.66, 1.8]], LAT, { x: X, y, z: Z, n: 20 });
  for (let i = 0; i < 3; i++) m.en({ x: X, y: y + 1.82, z: Z, ry: i * 2.0944 + 0.35 }, () => m.en({ z: 0.27 }, () => pezDeLaton(m)));
  m.esfera(0.26, '#8fdce0', { x: X, y: y + 2.2, z: Z, n: 14 });
  // La boya de juguete que siempre anda flotando.
  m.en({ x: X + 1.45, y: y + 0.88, z: Z + 0.95, rz: -0.22 }, () => m.torno([[0, -0.16], [0.2, -0.1], [0.24, 0.06], [0.12, 0.2], [0.05, 0.46], [0, 0.48]], ROJO_P, { n: 12 }).torno([[0.235, 0], [0.25, 0.05], [0.2, 0.12]], CREMA_P, { n: 12 }).esfera(0.07, LAT, { y: 0.52, n: 8 }));
  const disco = (r, h) => { const c = new T.CircleGeometry(r, 30).rotateX(-Math.PI / 2).translate(X, y + h, Z), u = c.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, Math.hypot(u.getX(i) - 0.5, u.getY(i) - 0.5) * 2, 0); partes.push(c.toNonIndexed()); };
  disco(2.26, 0.84);
  const chorro = (a, R0, h0, R1, h1, alto, r) => { const pts = []; for (let k = 0; k <= 10; k++) { const t = k / 10, R = mezcla(R0, R1, t); pts.push(new T.Vector3(X + Math.sin(a) * R, y + mezcla(h0, h1, t) + 4 * alto * t * (1 - t), Z + Math.cos(a) * R)); }
    const c = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 12, r, 6), u = c.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, 2.5 + u.getY(k), u.getX(k)); partes.push(c.toNonIndexed()); };
  for (let i = 0; i < 3; i++) { const a = i * 2.0944 + 0.35; chorro(a, 0.74, 3.14, 1.78, 0.84, 0.42, 0.085); for (const d of [-0.07, 0.07]) chorro(a + d, 0.74, 3.14, 1.62 + d, 0.84, 0.36, 0.035); }
  return partes;
}
/** El farol: un palo de barco con su cabo enrollado y, arriba, la linterna de latón. La luz queda donde siempre. */
export function farol(m, v, x, z, hal) {
  const y = PISO;
  m.torno([[0.36, 0], [0.36, 0.14], [0.24, 0.26], [0.16, 0.3], [0.13, 1.6], [0.1, 3.56], [0.2, 3.64], [0.2, 3.76], [0, 3.76]], PALO, { x, y, z, n: 10 });
  m.en({ x, y: y + 0.95, z }, () => vueltas(m, 0.17, 0, 5, 0.045)); for (const h of [0.72, 2.3, 3.3]) m.cil(0.17 - h * 0.012, 0.17 - h * 0.012, 0.09, LAT, { x, y: y + h, z, n: 10 });
  m.cil(0.05, 0.05, 0.9, PALO2, { x, y: y + 3.12, z, rz: Math.PI / 2, n: 6 }); for (const s of [-1, 1]) m.esfera(0.075, LAT, { x: x + s * 0.47, y: y + 3.12, z, n: 7 });
  m.cil(0.24, 0.34, 0.1, LAT, { x, y: y + 3.79, z, n: 12 }).torno([[0.42, 4.5], [0.44, 4.56], [0.3, 4.72], [0.14, 4.82], [0.12, 4.92], [0, 4.94]], LAT, { x, y, z, n: 12 }).pon(new T.TorusGeometry(0.1, 0.025, 5, 12), LAT, { x, y: y + 5.02, z });
  for (let i = 0; i < 6; i++) m.tubo([[x + Math.cos(i * 1.047) * 0.29, y + 3.84, z + Math.sin(i * 1.047) * 0.29], [x + Math.cos(i * 1.047) * 0.35, y + 4.16, z + Math.sin(i * 1.047) * 0.35], [x + Math.cos(i * 1.047) * 0.31, y + 4.5, z + Math.sin(i * 1.047) * 0.31]], 0.024, LAT2, { n: 4, tramos: 3, tapas: false });
  v.torno([[0.24, 3.84], [0.29, 4], [0.3, 4.2], [0.27, 4.5], [0, 4.5]], '#fff3d0', { x, y, z, n: 12 });
  hal.push([x, y + 4.16, z, 3.4]);
}
/** Un balde de duelas con brezo en flor. */
export function maceta(m, x, y, z, s, az) {
  m.torno([[0, 0], [0.34, 0], [0.47, 0.66], [0.4, 0.68], [0.38, 0.6], [0, 0.6]], '#a56c3e', { x, y, z, s, n: 14 });
  for (const [h, r] of [[0.14, 0.375], [0.5, 0.445]]) m.cil(r + 0.02, r + 0.008, 0.075, LAT, { x, y: y + h * s, z, s, n: 14 });
  for (let i = 0; i < 7; i++) m.pon(hoja(), i % 2 ? '#5f7a4c' : '#8f9a4e', { x, y: y + 0.52 * s, z, ry: (i / 7) * 6.283, rx: 0.5 + az() * 0.35, s: s * (0.55 + az() * 0.25) });
  for (let i = 0; i < 8; i++) { const a = az() * 6.283, r = 0.1 + az() * 0.24; m.pon(new T.ConeGeometry(0.095, 0.6, 5), [['#8a4f9e', '#d79be6'], ['#a55fb8', '#f0c4f4'], ['#c98adf', '#fbe6ff']][i % 3], { x: x + Math.cos(a) * r * s, y: y + (0.94 + az() * 0.22) * s, z: z + Math.sin(a) * r * s, rx: Math.sin(a) * 0.5, rz: -Math.cos(a) * 0.5, s }); }
}
/** El banco: dos tablas sobre norays, y de respaldo, dos cabos gruesos entre dos palos. */
function banco(m) {
  for (const k of [0, 1]) m.bloque(2.3, 0.1, 0.27, k ? '#d8a566' : '#c58f52', { y: 0.62, z: -0.16 + k * 0.3, r: 0.03 });
  for (const s of [-1, 1]) { m.torno([[0.2, 0], [0.2, 0.06], [0.14, 0.12], [0.13, 0.46], [0.2, 0.52], [0.2, 0.57], [0, 0.57]], '#3e4a57', { x: s * 0.86, z: -0.02, n: 10 }); m.cil(0.075, 0.085, 1.02, PALO, { x: s * 0.98, y: 1.02, z: -0.42, rx: -0.12, n: 8 }).esfera(0.11, LAT, { x: s * 0.98, y: 1.56, z: -0.485, n: 8 }); }
  for (const [h, g] of [[0.98, 0.075], [1.32, 0.085]]) m.tubo([[-0.98, h, -0.4 - (h - 0.98) * 0.12], [-0.5, h - 0.045, -0.43], [0, h - 0.07, -0.445], [0.5, h - 0.045, -0.43], [0.98, h, -0.4 - (h - 0.98) * 0.12]], g, (x) => (Math.floor(x * 9 + 40) % 2 ? CABO : CABO2), { n: 7, tramos: 24 });
}
/** El trineo de patada, estacionado: dos patines largos, el asiento adelante y el manubrio atrás. */
function trineoDePatada(m, x, z, ry) {
  m.en({ x, y: PISO, z, ry }, () => {
    for (const s of [-1, 1]) { m.tubo([[-1.35, 0.03, s * 0.3], [0.7, 0.03, s * 0.3], [1.02, 0.1, s * 0.3], [1.16, 0.34, s * 0.3], [1.02, 0.5, s * 0.3]], 0.032, '#5b6672', { n: 5, tramos: 18 });
      m.tubo([[-0.12, 0.04, s * 0.3], [-0.2, 0.62, s * 0.29], [-0.36, 1.26, s * 0.27]], 0.045, ROJO_P, { n: 6, tramos: 6 }).tubo([[0.62, 0.04, s * 0.3], [0.58, 0.5, s * 0.29]], 0.04, ROJO_P, { n: 6, tramos: 2 }); }
    m.bloque(0.92, 0.07, 0.68, '#d8a566', { x: 0.2, y: 0.52, r: 0.03 }).cil(0.04, 0.04, 0.78, PALO2, { x: -0.36, y: 1.26, rx: Math.PI / 2, n: 6 }); for (const h of [0.78, 1.0]) m.bloque(0.05, 0.12, 0.56, MAR_P, { x: -0.22 - (h - 0.62) * 0.24, y: h, rz: 0.24, r: 0.02 });
    // Lo que lleva: un canasto de soga con panes envueltos.
    m.torno([[0, 0], [0.22, 0], [0.3, 0.3], [0.26, 0.31], [0.2, 0.06]], CABO, { x: 0.24, y: 0.56, n: 12 }); for (const [a, b, c] of [[0.14, 0.86, '#c97b35'], [0.32, 0.85, '#e0a058'], [0.24, 0.9, '#c97b35']]) m.esfera(0.13, c, { x: a, y: b, z: (a - 0.24) * 0.9, sy: 0.7, n: 8 });
  });
}
/** La red puesta a secar en la esquina de la torre, con sus boyas de vidrio. */
function redDePared(m, x, y, z) {
  const N = 6, en = (u, v) => [x + (u - 0.5) * (1.25 - 0.5 * v), y + 4.2 - v * 3.7 - 0.28 * Math.sin(Math.PI * u) * (1 - v), z + 0.1 + 0.26 * Math.sin(Math.PI * v) + 0.05 * Math.sin(u * 9 + v * 7)];
  for (let i = 0; i <= N; i++) { for (const s of [1, -1]) { const p = []; for (let k = 0; k <= 8; k++) { const u = i / N + (s * k) / 8; if (u >= -0.001 && u <= 1.001) p.push(en(u, k / 8)); } if (p.length > 1) m.tubo(p, 0.022, CABO2, { n: 4, tramos: p.length * 2, tapas: false }); } }
  for (const u of [0, 1]) m.tubo([0, 0.25, 0.5, 0.75, 1].map((k) => en(u, k)), 0.04, CABO, { n: 5, tramos: 10 });
  m.tubo([0, 0.25, 0.5, 0.75, 1].map((k) => en(k, 0)), 0.05, CABO, { n: 5, tramos: 10 }); for (const u of [0, 0.5, 1]) { const p = en(u, 0); m.cil(0.05, 0.05, 0.3, PALO2, { x: p[0], y: p[1] + 0.06, z: z + 0.06, rx: Math.PI / 2, n: 6 }); }
  for (const [u, k, r, c] of [[0.16, 0.2, 0.24, '#3fb0b4'], [0.68, 0.14, 0.2, '#e2725b'], [0.42, 0.38, 0.27, '#8fdce0'], [0.86, 0.46, 0.21, '#dba23a'], [0.24, 0.62, 0.22, '#e2725b'], [0.62, 0.7, 0.25, '#3fb0b4'], [0.4, 0.9, 0.22, '#dba23a']]) { const p = en(u, k); m.esfera(r, [c, '#f4fbfa'], { x: p[0], y: p[1], z: p[2] + 0.14, n: 12 }).torno([[r * 0.98, -0.02], [r * 1.05, 0], [r * 0.98, 0.02]], CABO2, { x: p[0], y: p[1], z: p[2] + 0.14, n: 12 }); }
}
/** El puesto del pescado: hielo, tres filas de pescado y dos cajas de lo que trajo el último barco. */
function puesto(m) {
  m.bloque(2.6, 0.85, 1.1, MAR_P, { y: 0.45, r: 0.05 }).bloque(2.8, 0.12, 1.3, '#d8a566', { y: 0.92, r: 0.04 }); for (const x of [-0.86, 0, 0.86]) m.bloque(0.74, 0.5, 0.05, '#276e6a', { x, y: 0.46, z: 0.56, r: 0.02 });
  for (const x of [-1.25, 1.25]) for (const z of [-0.5, 0.5]) m.cil(0.05, 0.05, 2.5, PALO, { x, y: 1.25, z, n: 6 });
  toldo(m, 0, 2.95, -0.75, 3.0, 1.65, ['#2f8580', '#fff4de']);
  m.bloque(1.62, 0.12, 0.98, '#d8f1f1', { x: -0.5, y: 1.0, z: 0.04, r: 0.04 }); for (let i = 0; i < 9; i++) m.pon(new T.IcosahedronGeometry(0.09, 0), '#f4fcfc', { x: -1.2 + (i % 5) * 0.36, y: 1.08, z: i < 5 ? 0.42 : -0.34, ry: i, rx: i * 2 });
  for (let i = 0; i < 6; i++) { const c = [['#7d97a8', '#e8f2f5'], ['#e2725b', '#ffd9cc'], ['#4f8fa8', '#dff1f4']][i % 3], x = -1.1 + (i % 3) * 0.55, z = i < 3 ? 0.22 : -0.14; m.en({ x, y: 1.12, z, ry: 0.35, rz: 0.04 }, () => { m.esfera(0.21, c, { sx: 1.05, sy: 0.42, sz: 0.5, n: 9 }).pon(new T.ConeGeometry(0.11, 0.17, 4), c[0], { x: -0.26, rz: -Math.PI / 2, sy: 1, sz: 0.4 }).esfera(0.022, '#22304a', { x: 0.14, y: 0.05, z: 0.07, n: 5 }); }); }
  for (const [x, c] of [[0.6, '#f0a03a'], [1.06, '#c4384a']]) { m.bloque(0.42, 0.16, 0.9, '#a56c3e', { x, y: 1.05, z: 0.04, r: 0.03 }); for (let i = 0; i < 10; i++) m.esfera(0.105, c, { x: x + ((i % 2) - 0.5) * 0.19, y: 1.15 + (i > 7 ? 0.1 : 0), z: -0.27 + (Math.floor(i / 2) % 4) * 0.2, n: 7, m: 6 }); }
}
/** El abrigo del huerto de la abuela: una pared de ventanas de barco que lo guarda del viento. De noche queda su farol. */
function abrigoDeVidrios(m, v) {
  const X = -2.2, Z = 97.2, W = 6.5, zf = -2.95, y0 = altura(X, Z + zf) - 0.1, M = '#a56c3e', MC = '#f3e4c4', cu = 5, w = W / cu;
  m.en({ x: X, y: y0, z: Z, ry: 0.04 }, () => v.en({ x: X, y: y0, z: Z, ry: 0.04 }, () => {
    m.caja(W + 0.2, 0.9, 0.26, '#2f8580', { y: 0.25, z: zf }).caja(W + 0.3, 0.1, 0.36, MC, { y: 0.72, z: zf }).caja(W + 0.3, 0.14, 0.3, M, { y: 2.86, z: zf });
    for (let i = 0; i <= cu; i++) m.cil(0.09, 0.1, 3.1, M, { x: -W / 2 + i * w, y: 1.4, z: zf, n: 8 }).esfera(0.12, '#dba23a', { x: -W / 2 + i * w, y: 3.02, z: zf, n: 8 });
    for (let i = 0; i < cu; i++) { const x = -W / 2 + (i + 0.5) * w; if (i % 2) { v.caja(w - 0.2, 1.9, 0.05, '#ffe3ae', { x, y: 1.8, z: zf }); m.caja(0.05, 1.9, 0.08, MC, { x, y: 1.8, z: zf }).caja(w - 0.2, 0.05, 0.08, MC, { x, y: 1.8, z: zf }); } else { m.caja(w - 0.18, 2.0, 0.09, i % 4 ? '#dba23a' : '#b5402f', { x, y: 1.8, z: zf }).pon(new T.TorusGeometry(0.42, 0.085, 6, 20), '#e0a83e', { x, y: 1.86, z: zf + 0.05 }).pon(new T.TorusGeometry(0.42, 0.085, 6, 20), '#e0a83e', { x, y: 1.86, z: zf - 0.05 }); v.cil(0.38, 0.38, 0.13, '#ffe3ae', { x, y: 1.86, z: zf, rx: Math.PI / 2, n: 18 }); } }
  }));
}
