
// ── El pueblo de los telares y el añil (boceto 56, solo en la ceiba). Se cose en pueblo.js: techos de palma, paredes redondas con horcones de rama,
// la iglesia con su cúpula de flor de ceiba, el kiosco que es un hongo, la plaza de rodajas de tronco, el patio del añil, el telar grande y las telas tendidas. ──
const PALMA = ['#d8ae64', '#c69a50', '#e4c07c', '#b88c48', '#edd094'], PALMA_VIEJA = '#8b6534', RAMA = ['#7a5c40', '#a68460'], ANIL = '#31549f', HILO = ['#31549f', '#e8644a', '#f4b63e', '#2a9d9a', '#fff4de', '#c9447a'];
const LIQUEN = [new T.Color('#7f9446'), new T.Color('#a0ac5c')];
/** Un faldón de palma: manojos en filas, con las puntas desparejas. Las mismas cuentas que la teja (columnas, filas y orden), porque la obra lo va poniendo fila por fila. */
export function faldon(w, largo, alto, tonos, az) {
  const cols = Math.round(w / 0.46), L = Math.hypot(largo, alto), filas = Math.max(3, Math.round(L / 0.6)), pos = [], col = [], ix = [], c = new T.Color(), n = 5, ny = largo / L, nz = alto / L, gordo = Math.min(1, L / 2.4);
  for (let f = 0; f < filas; f++) for (let k = 0; k < cols; k++) {
    c.set(tonos[Math.floor(az() * tonos.length)]).multiplyScalar(0.92 + az() * 0.14);
    const q = ruido(k * 0.33 + w * 7.3, f * 0.6 + w * 3.1) * 0.8 + (f / filas) * 0.3; if (q > 0.7) c.lerp(LIQUEN[(k + f) % 2], Math.min(0.62, (q - 0.7) * 3)); // el liquen, en manchas
    const o = pos.length / 3, u0 = f / filas, u1 = (f + 1.16) / filas, suelta = Array.from({ length: n }, (_, i) => (0.10 + az() * 0.3) / filas * (i % 2 ? 1 : 0.3)), saca = f === filas - 1 ? 0.10 : 0;
    for (const [u, lev, luz] of [[u0, 0.02, 0.78], [u1, 0.17, 1.08], [u1, 0.0, 0.4]]) for (let i = 0; i < n; i++) {
      const t = i / (n - 1), x = -w / 2 + ((k + t) * w) / cols, uu = u === u0 ? u : Math.min(1 + saca / L, u + suelta[i]), lomo = 0.17 * gordo * Math.sin(Math.PI * Math.min(1, uu)), b = (i % 2 ? 0.045 : 0) + lev * gordo + lomo;
      pos.push(x, alto * (1 - uu) + ny * b, largo * uu + nz * b); const l = c.clone().multiplyScalar(luz * (i % 2 ? 1.04 : 0.93)); l.toArray(col, col.length);
    }
    for (let r = 0; r < 2; r++) for (let i = 0; i < n - 1; i++) { const a = o + r * n + i; ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return { g, col };
}
/** El techo de palma a dos aguas: faldones gordos, el canto rollizo, el caballete amarrado con hilo teñido y las varas cruzadas en las puntas. */
export function tejado(m, w, d, alto, { a = 0.42, tonos = TEJA, orilla = PALMA_VIEJA, semi = 1 } = {}) {
  const az = semilla(semi * 97 + 5), largo = d / 2 + a, H = alto * (largo / (d / 2)), baja = -(H - alto), W = w + a * 1.5, an = Math.atan2(H, largo), L = Math.hypot(largo, H), k = Math.min(1, L / 2.6), r = 0.27 * k, col = [tonos[3] ?? tonos[0], tonos[2] ?? tonos[0]];
  for (const s of [1, -1]) m.en({ y: baja, ry: s > 0 ? 0 : Math.PI }, () => {
    const { g, col: c } = faldon(W, largo, H, tonos, az); m.en({ y: 0.07 }, () => m.pon(g, new Float32Array(c))); m.partes.at(-1).sinSombra = true; // la sombra la hace el grueso de debajo
   
    m.caja(W - 0.04, 0.2 * k, L - 0.04, orilla, { y: H / 2 - 0.05, z: largo / 2, rx: an }); // el grueso de la palma, por debajo
    for (const x of [-1, 1]) m.tubo([0, 0.33, 0.66, 1].map((t) => [(x * W) / 2, H * (1 - t) + 0.02 + 0.17 * k * Math.sin(Math.PI * t), largo * t]), (t) => 0.17 * k * (1 - t * 0.2), col, { n: 5, tramos: 4 });
  });
  const Y = baja + H + 0.13 * k, n = Math.max(2, Math.round(W / 1.25));
  m.tubo([[-W / 2 - 0.1, Y + 0.1 * k, 0], [-W / 4, Y, 0], [W / 4, Y, 0], [W / 2 + 0.1, Y + 0.1 * k, 0]], r, col, { n: 8, tramos: 6 });
  for (let i = 0; i < n; i++) m.cil(r * 1.1, r * 1.1, 0.15 * k, HILO[(semi + i * 2) % 3 === 0 ? 1 : (semi % 2) * 4], { x: -W / 2 + ((i + 0.5) * W) / n, y: Y + 0.01, rz: Math.PI / 2, n: 9, abierto: true });
  if (k > 0.75) for (const x of [-1, 1]) for (const s of [-1, 1]) m.cil(0.05, 0.065, 1.25, RAMA[0], { x: (x * W) / 2 - x * 0.1, y: Y + 0.32, z: s * 0.17, rx: s * 0.62, n: 5 });
}
/** Las paredes, con las esquinas redondas. `filas`: [alto, cuánto sale], de abajo arriba; la última se tapa si cierra. */
function muro(m, w, d, filas, color, r = 0.42) {
  const P = [], n = 4; for (const [cx, cz, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= n; i++) { const a = (a0 + i / n) * Math.PI / 2; P.push([cx * (w / 2 - r), cz * (d / 2 - r), Math.cos(a), Math.sin(a)]); }
  const pos = [], nor = [], ix = [], q = P.length; filas.forEach(([y, s], f) => { P.forEach(([x, z, c, e]) => { pos.push(x + c * (r + s), y, z + e * (r + s)); nor.push(c, 0.05, e); }); if (f) for (let i = 0; i < q; i++) { const a = (f - 1) * q + i, b = (f - 1) * q + ((i + 1) % q); ix.push(a, a + q, b, b, a + q, b + q); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(ix); m.pon(g, color);
}
const aro = new Map();
/** Una ventana redonda: aro de crema, su cruz y el vidrio. */
function redonda(m, v, x, y, z, w, h, marco, { ry = 0, vidrio = '#3f7480' } = {}) {
  const r = (w + h) / 3.7; let g = aro.get(r); if (!g) aro.set(r, (g = new T.TorusGeometry(r, 0.09, 5, 15)));
  m.en({ x, y, z, ry }, () => { m.pon(g, marco, { z: 0.02, sz: 1.3 }).caja(0.055, r * 2, 0.08, marco, { z: 0.05 }).caja(r * 2, 0.055, 0.08, marco, { z: 0.05 }); const antes = v.m; v.m = m.m.clone(); v.cil(r, r, 0.05, vidrio, { rx: Math.PI / 2, n: 18, z: 0.005 }); v.m = antes; });
}
/** Una madeja de hilo teñido, colgada de su clavija. */
function madeja(m, x, y, z, color, s = 1) {
  m.en({ x, y, z, s }, () => { m.cil(0.035, 0.035, 0.22, RAMA[0], { y: 0.36, z: 0.02, rx: Math.PI / 2, n: 5 }); for (const k of [-1, 1]) m.tubo([[0, 0.38, 0.06], [k * 0.13, 0.2, 0.07], [k * 0.12, -0.2, 0.07], [0, -0.42, 0.07]], (t) => 0.05 + 0.04 * Math.sin(Math.PI * t), color, { n: 5, tramos: 5, tapas: false }); m.cil(0.1, 0.12, 0.11, '#fff4de', { y: 0.2, z: 0.07, n: 7 }); });
}
/** Un horcón de rama: el pie se abre como raíz y arriba hace horqueta. */
function horcon(m, x, z, h, s = 1, gira = 0) {
  m.en({ x, z, ry: gira }, () => { m.tubo([[0.04, -0.3, 0.02], [0, 0.25, 0], [0.05 * s, h * 0.5, 0.03], [0, h, 0]], (t) => 0.13 + 0.15 * Math.max(0, 1 - t * 3.4) ** 2, RAMA, { n: 6, tramos: 7, tapas: false }); for (const [a, b] of [[0.42, 0.42], [-0.26, 0.36]]) m.tubo([[0, h * 0.74, 0], [a * 0.6, h * 0.88, b * 0.5], [a, h + 0.04, b]], (t) => 0.085 - 0.03 * t, RAMA, { n: 5, tramos: 3, tapas: false }); });
}
/** Lo que cada casa lleva por fuera: los dos horcones, las madejas al lado de la ventana y, en unas, el canasto de algodón. */
function vestida(m, { w, d, h, puertaEn, vidrios, semi, az, flores }) {
  for (const s of [-1, 1]) horcon(m, s * (w / 2 - 0.02), d / 2 + 0.06, h - 0.16, s, s > 0 ? 0 : Math.PI / 2.2);
  if (flores) for (const s of vidrios) { const vx = puertaEn * 0.2 + s * (w / 2 - 1.05); madeja(m, vx - s * 0.78, 1.62, d / 2 + 0.02, HILO[(semi * 2 + (s > 0 ? 1 : 0)) % 6]); }
  if (semi % 3 === 1) canastoDeAlgodon(m, puertaEn + 1.05, 0.02, d / 2 + 0.5, 0.9, az);
}
/** El canasto, con los copos asomados. */
export function canastoDeAlgodon(m, x, y, z, s = 1, az = semilla(4)) {
  m.en({ x, y, z, s }, () => { m.torno([[0, 0], [0.3, 0], [0.4, 0.22], [0.42, 0.42], [0.47, 0.46], [0.42, 0.5], [0.34, 0.42]], (_x, h) => (h > 0.14 && h < 0.3 ? '#a8743c' : '#cf9d58'), { n: 11 }); for (let i = 0; i < 7; i++) { const a = i * 2.4, r = i ? 0.2 : 0; m.pon(new T.IcosahedronGeometry(0.19, 1), '#fffdf6', { x: Math.cos(a) * r, y: 0.5 + (i ? 0 : 0.14) + az() * 0.05, z: Math.sin(a) * r }); } });
}
/** La cúpula del campanario: la flor de la ceiba, cerrada, sobre su cáliz. */
function cupulaDeFlor(m, R, y) {
  m.torno([[R, 0], [R + 0.12, 0.06], [R + 0.1, 0.3], [R * 0.92, 0.5]], ['#5f8a3e', '#8fb653'], { y, n: 20 });
  // Cada pétalo: ancho abajo, en punta arriba, y la punta se abre un poco.
  const petalo = (r0, alto, abre, giro, col, cuantos, ancho) => { const nu = 6, nv = 7, p = [], ix = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = (i / nu) * 2 - 1, v = j / nv, w = ancho * Math.sin(Math.PI * (0.2 + 0.8 * v)) ** 0.8, r = r0 * (0.84 + 0.36 * Math.sin(Math.PI * v * 0.86) - 0.5 * v ** 3) + abre * v ** 4 + r0 * 0.07 * (1 - u * u), a = u * w; p.push(Math.sin(a) * r, alto * v * (1 - 0.05 * u * u), Math.cos(a) * r); if (i < nu && j < nv) { const q = j * (nu + 1) + i; ix.push(q, q + 1, q + nu + 1, q + 1, q + nu + 2, q + nu + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); for (let i = 0; i < cuantos; i++) m.pon(g, col, { y: y + 0.2, ry: giro + (i / cuantos) * 6.283 }); };
  petalo(R * 0.72, 2.35, 0.1, 0.52, ['#ffe3d2', '#f492b6'], 6, 0.62); petalo(R * 0.94, 1.75, 0.62, 0, ['#fff1dc', '#f5a3c1'], 6, 0.5);
}
/** Las raíces que suben por el pie de la torre: la iglesia también nació del árbol. */
function raicesDeTorre(m, tw) {
  for (const [a, b, h, l] of [[1, 1, 3.4, 1.0], [-1, 1, 4.6, 1.3], [-1, -1, 4, 1.2], [1, -1, 3, 0.6]]) m.tubo([[a * (tw / 2 + 0.02), h, b * (tw / 2 + 0.02)], [a * (tw / 2 + 0.08), h * 0.55, b * (tw / 2 + 0.06)], [a * (tw / 2 + 0.3), h * 0.2, b * (tw / 2 + 0.22)], [a * (tw / 2 + l), -0.15, b * (tw / 2 + l * 0.7)]], (t) => 0.06 + 0.2 * Math.sin(Math.PI * Math.min(1, t * 0.62)), RAMA, { n: 6, tramos: 9, tapas: false });
}
/** El techo del kiosco: un hongo grande, con sus laminillas y sus motas. */
function techoDeHongo(m, R) {
  const E = R + 0.86; m.torno([[0.2, 3.92], [E - 0.22, 3.7], [E, 3.82], [E + 0.04, 4.02], [E - 0.16, 4.5], [E * 0.76, 5.16], [E * 0.48, 5.68], [E * 0.2, 5.95], [0, 6.0]], ['#c04b2c', '#f39a55'], { n: 30 });
  for (let i = 0; i < 28; i++) m.en({ ry: (i / 28) * 6.283 }, () => m.pon(new T.BoxGeometry(0.03, 0.13, E - 0.5), '#ffeccb', { y: 3.75, z: (E + 0.1) / 2 }));
  const cota = (r) => { const p = [[0, 6.0], [E * 0.2, 5.95], [E * 0.48, 5.68], [E * 0.76, 5.16], [E - 0.16, 4.5], [E + 0.04, 4.02]]; let i = 1; while (i < 5 && p[i][0] < r) i++; const [a, b] = p[i - 1], [c, e] = p[i]; return [mezcla(b, e, (r - a) / (c - a)), Math.atan2(b - e, c - a)]; };
  for (const [a, f, s] of [[0.3, 0.52, 0.42], [1.35, 0.8, 0.36], [2.1, 0.46, 0.3], [2.75, 0.84, 0.44], [3.6, 0.6, 0.4], [4.3, 0.88, 0.32], [4.85, 0.5, 0.34], [5.5, 0.8, 0.42], [0.85, 0.94, 0.26], [2.2, 0.95, 0.27], [5.0, 0.95, 0.24], [0, 0.04, 0.4]]) { const r = f * E, [h, g] = cota(r); m.en({ ry: a }, () => m.esfera(s, '#fff3dc', { y: h, z: r, rx: g, sy: 0.26, n: 11 })); }
}
/** La lámina de la plaza: rodajas de tronco sobre musgo, cada una con sus anillos. */
function rodajas(k, az) {
  k.fillStyle = '#8d9550'; k.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { k.fillStyle = ['#9aa55a', '#7f8a48', '#a9b368', '#78823f'][i % 4]; k.fillRect(az() * 512, az() * 512, 3 + az() * 5, 2 + az() * 4); }
  const una = (x, y, r, i) => { const [a, b] = [['#dcb580', '#cda26c'], ['#e4c190', '#d5b07c'], ['#d2a873', '#c2965f'], ['#dfba8a', '#cfa673']][i % 4]; for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { const X = x + dx, Y = y + dy; if (X < -r || X > 512 + r || Y < -r || Y > 512 + r) continue; const borde = (q, c) => { k.beginPath(); for (let j = 0; j <= 20; j++) { const g = (j / 20) * 6.283, e = q * (1 + 0.035 * Math.sin(g * 3 + i) + 0.02 * Math.sin(g * 7 + i * 2)); k.lineTo(X + Math.cos(g) * e, Y + Math.sin(g) * e); } k.fillStyle = c; k.fill(); }; borde(r + 3, '#5a4a2c'); borde(r, '#95714a'); borde(r - 5, a); for (let q = r * 0.8, n = 0; q > 4; q -= r * 0.13, n++) borde(q, n % 2 ? a : b); } };
  let i = 0; for (let f = 0; f < 4; f++) for (let c = 0; c < 4; c++) { const x = ((c + (f % 2) * 0.5) * 512) / 4 + (az() - 0.5) * 12, y = (f + 0.5) * (512 / 4) + (az() - 0.5) * 12; una(x, y, 55 + az() * 9, i++); una(x + 64, y + 60 + az() * 6, 13 + az() * 6, i + 2); }
}
// ── Las telas: una sola malla con su lámina teñida. `mece`, cuánto las mueve el viento. ──
const TELAS = [];
/** Una tela colgada de `a` a `b` (sus dos puntas de arriba), de `alto` metros. `n`, cuál de los ocho dibujos. */
export function tela(m, a, b, alto, n, mece = 1) { const p = (q) => new T.Vector3(...q).applyMatrix4(m.m); TELAS.push([p(a), p(b), alto, n, mece]); }
function telasTendidas() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const k = c.getContext('2d'), A = '#2b4c9b', A2 = '#4f7fd0', B = '#f6f1e2', az = semilla(77);
  const celda = (i, fondo, f) => { k.save(); k.beginPath(); k.rect((i % 4) * 256, Math.floor(i / 4) * 256, 256, 256); k.clip(); k.translate((i % 4) * 256, Math.floor(i / 4) * 256); k.fillStyle = fondo; k.fillRect(0, 0, 256, 256); f(); k.restore(); };
  const anillo = (x, y, r, col, g) => { k.strokeStyle = col; k.lineWidth = g; k.beginPath(); for (let i = 0; i <= 26; i++) { const a = (i / 26) * 6.283, q = r * (1 + 0.09 * Math.sin(a * 8 + r) + 0.05 * Math.sin(a * 13)); k.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } k.closePath(); k.stroke(); };
  // Amarrado y teñido: soles blancos en el azul.
  celda(0, A, () => { for (const r of [104, 78, 52, 28]) anillo(128, 128, r, r % 4 ? B : '#a9c4f0', 9); k.fillStyle = B; k.beginPath(); k.arc(128, 128, 10, 0, 7); k.fill(); });
  celda(1, A2, () => { for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const x = 22 + i * 43 + (j % 2) * 21, y = 22 + j * 43; anillo(x, y, 12, B, 5); } });
  celda(2, B, () => { for (let i = 0; i < 7; i++) { k.fillStyle = i % 2 ? A : A2; k.fillRect(0, 12 + i * 36, 256, i % 2 ? 18 : 8); } });
  celda(3, A, () => { k.lineWidth = 11; for (let j = 0; j < 6; j++) { k.strokeStyle = j % 2 ? '#a9c4f0' : B; k.beginPath(); for (let i = 0; i <= 8; i++) k.lineTo(i * 32, 20 + j * 44 + (i % 2) * 24); k.stroke(); } });
  // De telar: franjas de colores con rombos.
  celda(4, '#e8644a', () => { const F = ['#f4b63e', '#fff4de', '#2a9d9a', '#c9447a', '#fff4de', '#f4b63e']; F.forEach((q, i) => { k.fillStyle = q; k.fillRect(0, 14 + i * 40, 256, 15); }); k.fillStyle = A; for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const x = 21 + i * 43, y = 42 + j * 80; k.beginPath(); k.moveTo(x, y - 15); k.lineTo(x + 15, y); k.lineTo(x, y + 15); k.lineTo(x - 15, y); k.fill(); } });
  celda(5, '#fff4de', () => { for (let i = 0; i < 9; i++) { k.fillStyle = ['#e8644a', A, '#f4b63e', '#2a9d9a'][i % 4]; k.fillRect(8 + i * 28, 0, 12, 256); } k.fillStyle = '#c9447a'; k.fillRect(0, 214, 256, 26); });
  celda(6, '#f4b63e', () => { k.strokeStyle = '#fff4de'; k.lineWidth = 8; for (let i = -4; i < 9; i++) { k.beginPath(); k.moveTo(i * 40, 0); k.lineTo(i * 40 + 120, 256); k.stroke(); } });
  celda(7, '#f6f1e2', () => { for (const [x, y] of [[70, 74], [186, 74], [128, 136], [70, 198], [186, 198]]) for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; k.fillStyle = A; k.beginPath(); k.ellipse(x + Math.cos(a) * 18, y + Math.sin(a) * 18, 17, 10, a, 0, 7); k.fill(); } });
  k.globalAlpha = 0.1; for (let i = 0; i < 512; i++) { k.fillStyle = i % 2 ? '#000' : '#fff'; k.fillRect(0, i * 2, 1024, 1); } k.globalAlpha = 1; void az;
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const P = [], N = [], uv = [], M = [], ix = [], U1 = new T.Vector3(), Nn = new T.Vector3();
  TELAS.forEach(([a, b, alto, n, mece], j) => { const o = P.length / 3, nx = 5, ny = 4; U1.copy(b).sub(a); const w = U1.length(); Nn.set(-U1.z, 0, U1.x).normalize(); if (Nn.z < 0) Nn.negate(); const rep = Math.min(1, w / alto);
    for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) { const u = x / nx, v = y / ny, pl = Math.sin(u * 9 + j) * 0.07 * (0.3 + v), cae = 0.10 * Math.sin(Math.PI * u) * w * 0.4; P.push(mezcla(a.x, b.x, u) + Nn.x * pl, mezcla(a.y, b.y, u) - cae - v * alto, mezcla(a.z, b.z, u) + Nn.z * pl); N.push(Nn.x + U1.x / w * Math.cos(u * 9 + j) * -0.4, 0.12, Nn.z + U1.z / w * Math.cos(u * 9 + j) * -0.4); uv.push(((n % 4) + 0.02 + 0.96 * (0.5 + (u - 0.5) * rep)) / 4, 1 - (Math.floor(n / 4) + 0.02 + 0.96 * (rep < 1 ? v : v * Math.min(1, alto / w))) / 2); M.push(mece * v * v, j * 1.7); }
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const q = o + y * (nx + 1) + x; ix.push(q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2); } }); TELAS.length = 0;
  const g = new T.BufferGeometry(); for (const [q, l, z] of [['position', P, 3], ['normal', N, 3], ['uv', uv, 2], ['mece', M, 2]]) g.setAttribute(q, new T.Float32BufferAttribute(l, z)); g.setIndex(ix);
  const o = new T.Mesh(g, mate({ vertexColors: false, map: t, side: T.DoubleSide }, { cabezaV: 'attribute vec2 mece;', vertice: 'float vt = sin(uTiempo*.9 + mece.y + position.x*.55)*.6 + sin(uTiempo*1.7 + mece.y*2.3)*.4; transformed += normal*mece.x*(.10 + .20*vt);', color: 'diffuseColor.rgb *= .94;' })); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; return o;
}
/** Un mecate con telas: `n` telas de `alto`, dejando aire en las puntas. */
function mecate(m, a, b, cae, telas, { alto = 1.5, ancho = 1.3, mece = 1 } = {}) {
  const en = (t) => [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - cae * 4 * t * (1 - t), mezcla(a[2], b[2], t)], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); m.tubo(Array.from({ length: 13 }, (_, i) => en(i / 12)), 0.035, '#6b4b32', { n: 4, tramos: 18, tapas: false });
  telas.forEach((n, i) => { if (n < 0) return; const t = (i + 0.5) / telas.length, h = ancho / 2 / L; tela(m, en(t - h), en(t + h), alto * (0.92 + ((i * 7) % 4) * 0.06), n, mece); });
}
// ── El patio del añil: tres tinas, la leña de teñir y el tendal bajo de madejas. ──
export const PATIO = { x: -42.2, z: 119.3, w: 9.8, d: 4.0, y: 0.62 };
function patioDelAnil(m) {
  const { x, z, w, d, y } = PATIO, az = semilla(59);
  m.en({ x, y, z }, () => {
    muro(m, w, d, [[-0.6, 0], [-0.02, 0], [0, -0.7]], '#c7a06c', 0.75); m.caja(w - 1, 0.04, d - 0.5, '#c7a06c', { y: -0.02 }).caja(w - 0.5, 0.04, d - 1, '#c7a06c', { y: -0.021 });
    { const r = 0.75, P = []; for (const [cx, cz, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= 4; i++) { const a = (a0 + i / 4) * Math.PI / 2; P.push([cx * (w / 2 - r) + Math.cos(a) * r, cz * (d / 2 - r) + Math.sin(a) * r]); }
      P.forEach(([a, b], i) => { const [c, e] = P[(i + 1) % P.length], l = Math.hypot(c - a, e - b), n = Math.max(1, Math.round(l / 0.42)); for (let q = 0; q < n; q++) { const u = q / n, h = 0.62 + az() * 0.16; m.cil(0.2, 0.21, h, ['#8a6a48', '#9c7a54', '#7a5c40'][(q + i) % 3], { x: mezcla(a, c, u), y: h / 2 - 0.55, z: mezcla(b, e, u), n: 7 }).cil(0.15, 0.15, 0.02, '#dcb580', { x: mezcla(a, c, u), y: h - 0.545, z: mezcla(b, e, u), n: 7 }); } }); }
    // Las tinas: de duelas, con su aro, y el tinte hasta arriba.
    // La grande, a la derecha, es la que mueven: su paleta va aparte (`VIVO.pala`).
    for (const [tx, tz, r, col, esp] of [[TINA[0], TINA[1], 0.98, '#1f3a86', '#5f86d8'], [0.75, 0.45, 0.88, '#3d74c9', '#a9c9f4'], [-1.6, 0.2, 0.84, '#c8432f', '#f29a7c']]) m.en({ x: tx, z: tz }, () => {
      m.torno([[r * 0.86, 0], [r, 0.34], [r * 0.98, 0.84], [r * 0.86, 0.84], [r * 0.86, 0.6]], (px, _y, pz) => (Math.floor((Math.atan2(pz, px) + 3.15) * 3.2) % 2 ? '#a8743c' : '#bb8850'), { n: 22 }); for (const h of [0.2, 0.62]) m.torno([[r * (h < 0.3 ? 0.96 : 1.0) + 0.02, h - 0.05], [r + 0.05, h], [r * (h < 0.3 ? 0.98 : 0.99) + 0.02, h + 0.05]], '#6b4b32', { n: 20 });
      m.cil(r * 0.87, r * 0.87, 0.04, col, { y: 0.7, n: 20 }); for (let i = 0; i < 5; i++) m.esfera(0.12 + az() * 0.08, esp, { x: Math.cos(i * 1.4) * r * 0.6, y: 0.73, z: Math.sin(i * 1.4) * r * 0.6, sy: 0.24, n: 7 });
      if (tx !== TINA[0]) m.cil(0.045, 0.055, 1.5, RAMA[1], { x: r * 0.34, y: 1.12, z: -r * 0.3, rz: -0.5, rx: -0.3, n: 6 }); // la paleta, recostada
    });
    // El tendal: dos horquetas, una vara y las madejas, del azul al blanco.
    m.en({ x: -3.7, z: -0.35 }, () => { for (const s of [-1, 1]) { m.cil(0.06, 0.08, 1.7, RAMA[0], { x: s * 1.0, y: 0.8, n: 6 }); for (const q of [-1, 1]) m.cil(0.04, 0.05, 0.36, RAMA[0], { x: s, y: 1.72, z: q * 0.09, rx: q * 0.5, n: 5 }); } m.cil(0.05, 0.05, 2.5, RAMA[1], { y: 1.64, rz: Math.PI / 2, n: 6 }); ['#26428c', '#3d66b8', '#6f9be0', '#b9d0f4', '#fff4de'].forEach((q, i) => madeja(m, -0.72 + i * 0.36, 1.22, -0.02, q, 1.15)); });
    canastoDeAlgodon(m, -4.1, 0.0, 1.0, 1.05, az); canastoDeAlgodon(m, -3.05, 0.0, 1.15, 0.85, az);
  });
}
// ── El telar grande: un rancho abierto detrás de la librería, con la tela a medio hacer. ──
/** En alto, sobre troncos: así, desde la plaza y desde la portada, quien teje se ve por encima de los techos. */
export const RANCHO = { x: -26.9, z: 78.4, ry: -0.04, w: 7.6, d: 4.6, alza: 1.5 };
const pisoRancho = () => altura(RANCHO.x, RANCHO.z) + 0.15 + RANCHO.alza;
/** Dónde se para quien teje, dentro del rancho, y dónde quien mueve el tinte: del suelo de su sitio, en metros. `TINA`: el centro de la tina grande, en el patio. */
const TINA = [3.2, 0.3], TELAR = [-0.75, -0.1], TARIMA = 0.36;
export const PUESTO = { teje: () => { const { x, z, ry } = RANCHO, [a, b] = TELAR; return [x + a * Math.cos(ry) + b * Math.sin(ry), z - a * Math.sin(ry) + b * Math.cos(ry), ry, pisoRancho() + 0.04 + TARIMA]; }, tinte: () => [PATIO.x + TINA[0] - 0.05, PATIO.z - 1.45, 0.03, PATIO.y + 0.02] };
/** Lo que se mueve en el oficio: la paleta de la tina, el peine del telar y la lanzadera. Siempre están; a sus horas los mueven dos vecinos (guiones.js), y el resto del día se quedan quietos. */
export const VIVO = {};
/** El farol del rancho alumbra lo de adentro, y nada más. */
const lumbreDelRancho = () => { const { x, z } = RANCHO, y = pisoRancho(); return { brillo: `{ vec3 l = vec3(${(x + 0.7).toFixed(2)}, ${(y + 2.95).toFixed(2)}, ${(z + 2.0).toFixed(2)}) - vMundo; float d = length(l), q = 1. - d/6.4; if (q > 0. && uNoche > .01) outgoingLight += diffuseColor.rgb*vec3(1.25, .78, .40)*q*q*smoothstep(-.12, .55, dot(normalize((vec4(normal, 0.)*viewMatrix).xyz), l/d))*uNoche*2.6; }` }; };
function telarGrande(m, v, hal) {
  const { x, z, ry, w, d, alza } = RANCHO, y = pisoRancho(), az = semilla(91), H = 3.7, MA = '#8a5a34', CL = '#b98048';
  m.en({ x, y, z, ry }, () => v.en({ x, y, z, ry }, () => {
    // El piso, de tablas sobre troncos parados, con su orilla de rama y cuatro gradas al frente.
    muro(m, w - 0.5, d - 0.5, [[-alza - 1.2, 0], [-0.2, 0]], '#5d4430', 0.5); muro(m, w + 0.3, d + 0.3, [[-0.24, 0], [0, 0.03], [0.02, -0.5]], '#a8703a', 0.4); m.caja(w, 0.12, d, '#c99c66', { y: -0.02 });
    { const n = 17; for (let i = 0; i < n; i++) for (const q of [-1, 1]) if (q > 0 || i % 2) { const px = -w / 2 + 0.1 + (i * (w - 0.2)) / (n - 1); m.cil(0.2, 0.23, alza + 1.2, ['#8a6a48', '#9c7a54', '#7a5c40'][i % 3], { x: px, y: -0.22 - (alza + 1.2) / 2, z: q * (d / 2 - 0.12), n: 7 }); } for (let i = 1; i < 10; i++) for (const s of [-1, 1]) m.cil(0.2, 0.23, alza + 1.2, ['#8a6a48', '#9c7a54', '#7a5c40'][i % 3], { x: s * (w / 2 - 0.1), y: -0.22 - (alza + 1.2) / 2, z: -d / 2 + (i * d) / 10, n: 7 }); }
    for (let i = 0; i < 4; i++) m.bloque(1.7, 0.16, 0.5, i % 2 ? '#b98048' : '#a8703a', { x: 0.9, y: -0.34 - i * 0.36, z: d / 2 + 0.36 + i * 0.4, r: 0.04 }); for (const s of [-1, 1]) m.tubo([[0.9 + s * 0.78, -0.24, d / 2 + 0.05], [0.9 + s * 0.78, -2.0, d / 2 + 2.0]], 0.1, RAMA, { n: 6, tramos: 1 });
    for (const s of [-1, 1]) for (const q of [-1, 1]) horcon(m, s * (w / 2 - 0.3), q * (d / 2 - 0.3), H, s, s > 0 ? 0 : Math.PI / 2);
    // El techo da la punta a la plaza: así el telar se ve entero, y desde lejos se distingue de las casas.
    m.en({ y: H - 0.05, ry: Math.PI / 2 }, () => tejado(m, d + 0.5, w, 2.7, { semi: 23, a: 0.6 }));
    for (const q of [-1, 1]) { const e = q * (d / 2 - 0.3); m.tubo([[-w / 2 - 0.1, H + 0.02, e], [0, H + 0.1, e], [w / 2 + 0.1, H + 0.02, e]], 0.12, RAMA, { n: 7, tramos: 6 }); m.cil(0.09, 0.11, 2.3, RAMA[0], { y: H + 1.2, z: e, n: 6 }); }
    [-3.0, -2.55, 1.35, 1.85, 2.35, 2.85].forEach((mx, i) => madeja(m, mx, H - 0.5 - (i % 2) * 0.12, d / 2 - 0.28, HILO[(i * 5 + 1) % 6], 0.95)); // las madejas, secándose en la viga; ninguna delante de quien teje
    m.en({ z: -d / 2 + 0.35 }, () => muro(m, w - 0.5, 0.3, [[0, 0], [2.5, 0], [2.6, -0.1]], '#f3dcb0', 0.14)); // la pared del fondo, baja: por arriba entra el aire
    tela(m, [-3.3, 2.35, -d / 2 + 0.56], [-1.95, 2.35, -d / 2 + 0.56], 1.7, 3, 0.02); // una pieza terminada, en la pared
    // El telar, parado y de frente a la plaza: quien teje queda detrás, en una tarima, con la cara por encima de la viga y las manos a los lados de los hilos. Lo ya tejido se ve de frente. Medido desde quien teje.
    m.en({ x: TELAR[0], z: TELAR[1], y: 0.04 }, () => {
      m.bloque(2.0, TARIMA, 1.35, '#a8703a', { y: TARIMA / 2, z: -0.05, r: 0.04 }); for (const q of [-0.42, 0, 0.42]) m.caja(2.01, 0.02, 0.025, '#7a4e2c', { y: TARIMA, z: q - 0.05 });
      for (const s of [-1, 1]) m.bloque(0.18, 2.12, 0.2, MA, { x: s * 1.2, y: 1.06, z: 0.97, r: 0.05 }).bloque(0.2, 0.16, 1.1, MA, { x: s * 1.2, y: 0.08, z: 1.0, r: 0.04 }).esfera(0.13, '#e8644a', { x: s * 1.2, y: 2.2, z: 0.97, n: 9 }).torno([[0.12, 0], [0.14, 0.04], [0.12, 0.08]], '#f4b63e', { x: s * 1.2, y: 1.98, z: 0.97, n: 9 });
      m.cil(0.085, 0.085, 2.5, CL, { y: 1.86, z: 0.97, rz: Math.PI / 2, n: 10 }).cil(0.13, 0.13, 1.5, '#e8644a', { y: 0.46, z: 0.97, rz: Math.PI / 2, n: 11 }).cil(0.08, 0.08, 2.5, CL, { y: 0.46, z: 0.97, rz: Math.PI / 2, n: 9 });
      for (let i = 0; i < 24; i++) m.caja(0.02, 0.72, 0.014, HILO[Math.floor(i / 2) % 6], { x: -0.69 + i * 0.06, y: 1.52, z: 0.97 }); // la urdimbre
      m.caja(1.44, 0.05, 0.03, '#f4b63e', { y: 1.18, z: 0.975 });
      for (let i = 0; i < 24; i++) m.cil(0.1, 0.1, 0.034, HILO[Math.floor(i / 2) % 6], { x: -0.69 + i * 0.06, y: 1.86, z: 0.97, rz: Math.PI / 2, n: 8 });
      tela(m, [-0.72, 1.19, 0.99], [0.72, 1.19, 0.99], 0.7, 4, 0); // lo que ya está tejido
    });
    // Los conos de hilo, en su repisa, y el algodón que llega por la cuerda.
    for (const f of [0, 1]) { m.caja(2.3, 0.07, 0.36, MA, { x: 2.2, y: 1.0 + f * 0.75, z: -1.62 }); for (let i = 0; i < 7; i++) m.cil(0.09, 0.13, 0.36, HILO[(i + f * 2) % 6], { x: 1.26 + i * 0.32, y: 1.22 + f * 0.75, z: -1.6, n: 8 }); }
    canastoDeAlgodon(m, 2.55, 0.04, 1.3, 1.2, az); canastoDeAlgodon(m, 1.6, 0.04, 1.65, 0.95, az); canastoDeAlgodon(m, 2.75, 0.04, 0.2, 1.0, az);
    // El farol, colgado de la viga: un nido tejido con la luz adentro.
    const fx = 0.72, fy = 2.95, fz = 2.3; m.cil(0.02, 0.02, 2.5, '#6b4b32', { x: fx, y: fy + 1.6, z: fz, n: 5 }).torno([[0.05, 0.44], [0.2, 0.36], [0.32, 0.16], [0.29, 0.13], [0.17, 0.3], [0.03, 0.36]], ['#a87a3c', '#e0ba74'], { x: fx, y: fy, z: fz, n: 12 }).torno([[0.27, -0.13], [0.29, -0.17], [0.18, -0.29], [0, -0.31]], '#a87a3c', { x: fx, y: fy, z: fz, n: 12 });
    for (let i = 0; i < 8; i++) { const a = i * 0.785; m.cil(0.014, 0.014, 0.32, '#a87a3c', { x: fx + Math.cos(a) * 0.285, y: fy, z: fz + Math.sin(a) * 0.285, n: 4 }); }
    v.esfera(0.17, '#ffe7b0', { x: fx, y: fy - 0.01, z: fz, n: 10 });
  }));
  hal.push([x + 0.72, y + 2.95, z + 2.4, 4.6]);
}
/** El peine, la lanzadera y la paleta, cada uno en su sitio de descanso. */
export function oficioVivo() {
  const G = new T.Group(), con = (k, f, luz) => { const m = new Modelo(); f(m); const o = new T.Mesh(m.geometria(), mate({}, luz ? lumbreDelRancho() : {})); o.castShadow = o.receiveShadow = true; o.name = k; G.add((VIVO[k] = o)); return o; }, [x, z, ry, y] = PUESTO.teje();
  // El peine: una regla de lado a lado de los hilos, con sus dientes; baja a apretar cada pasada. La lanzadera va por delante de los hilos.
  VIVO.fondo = 0.97; const pon = (o, a, b, c) => { o.position.set(a, b, c).applyAxisAngle(new T.Vector3(0, 1, 0), ry).add(new T.Vector3(x, y - TARIMA, z)); o.rotation.y = ry; };
  pon(con('peine', (m) => { m.bloque(2.02, 0.1, 0.07, '#8a5a34', { r: 0.03 }).bloque(2.02, 0.045, 0.05, '#e0ba74', { y: 0.055, r: 0.015 }); for (let i = 0; i < 25; i++) m.caja(0.018, 0.16, 0.03, '#e6cf9a', { x: -0.72 + i * 0.06, y: -0.11 }); }, true), 0, 1.72, 1.0);
  pon(con('lanzadera', (m) => { m.torno([[0, -0.24], [0.04, -0.17], [0.062, -0.07], [0.062, 0.07], [0.04, 0.17], [0, 0.24]], '#e09a52', { rz: Math.PI / 2, n: 9 }).cil(0.05, 0.05, 0.2, '#31549f', { z: 0.028, rz: Math.PI / 2, n: 9 }); }, true), 0.3, 1.27, 1.03);
  // La paleta: su origen es la punta de arriba y cuelga hacia abajo.
  const L = 1.9, a = con('pala', (m) => { m.tubo([[0, 0.12, 0], [0.01, -L / 2, 0], [0, -L + 0.3, 0]], 0.05, RAMA, { n: 7, tramos: 4 }).bloque(0.3, 0.46, 0.06, '#a68460', { y: -L + 0.16, r: 0.03 }).bloque(0.302, 0.3, 0.062, '#31549f', { y: -L + 0.08, r: 0.03 }); });
  a.position.set(PATIO.x + TINA[0] + 0.62, PATIO.y + 2.0, PATIO.z + TINA[1] - 0.5); a.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), new T.Vector3(-0.3, -1, 0.3).normalize());
  return G;
}
/** El tendedero: de casa a casa, por encima del callejón. */
function tendederos(m) {
  const poste = (x, z, h) => { const y = altura(x, z); m.en({ y: y - 0.1 }, () => horcon(m, x, z, h, 1)); return [x, y + h - 0.12, z]; };
  mecate(m, poste(-40.6, 69.4, 5.4), poste(-33.2, 69.0, 5.4), 0.32, [0, 5, 2, 1], { alto: 1.5, ancho: 1.35 }); mecate(m, poste(-56.4, 69.6, 5.2), poste(-48.8, 69.2, 5.2), 0.32, [3, 1, 6, 0], { alto: 1.45, ancho: 1.35 });
}
/** La cuerda del algodón: de la casa que está en la raíz baja, canasto a canasto, lo que se hila en el telar grande. Son unos segundos de viaje; todo sale de `uTiempo`. */
const CUERDA = { a: [-20, 25.2, 11.25], b: [-21.9, 0, 78.4], cae: 1.5, n: 5, tarda: 46 };
function cuerdaDelAlgodon(m) {
  const { a, cae, n, tarda } = CUERDA, b = [CUERDA.b[0], altura(CUERDA.b[0], CUERDA.b[2]) + 6.55, CUERDA.b[2]], en = (t) => [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - cae * 4 * t * (1 - t), mezcla(a[2], b[2], t)]; m.tubo(Array.from({ length: 17 }, (_, i) => en(i / 16)), 0.045, '#6b4b32', { n: 4, tramos: 30, tapas: false });
  for (const [q, h] of [[a, 0], [b, 2.2]]) { if (h) m.cil(0.09, 0.12, h, RAMA[0], { x: q[0], y: q[1] - h / 2 + 0.15, z: q[2], n: 6 }); m.cil(0.26, 0.26, 0.12, '#a8743c', { x: q[0], y: q[1], z: q[2], rz: Math.PI / 2, n: 12 }); }
  const c = new Modelo(), az = semilla(6), va = []; for (let i = 0; i < n; i++) { const de = c.partes.length; canastoDeAlgodon(c, 0, -1.55, 0, 1.55, az); for (let j = 0; j < 3; j++) { const g = j * 2.094; c.tubo([[0, -0.05, 0], [Math.cos(g) * 0.68, -0.85, Math.sin(g) * 0.68]], 0.025, '#6b4b32', { n: 4, tramos: 1, tapas: false }); } c.cil(0.13, 0.13, 0.1, '#a8743c', { rz: Math.PI / 2, n: 9 }); for (let j = de; j < c.partes.length; j++) for (let q = 0; q < c.partes[j].attributes.position.count; q++) va.push(i / n); }
  const g = c.geometria(); g.setAttribute('va', new T.Float32BufferAttribute(va, 1));
  const o = new T.Mesh(g, mate({}, { cabezaV: `attribute float va; vec3 porCuerda(float t) { return mix(vec3(${a.map((q) => q.toFixed(2))}), vec3(${b.map((q) => q.toFixed(2))}), t) - vec3(0., ${(cae * 4).toFixed(2)}*t*(1. - t), 0.); }`, vertice: `float tv = fract(va + uTiempo/${tarda.toFixed(1)}), sale = smoothstep(0., .035, tv)*smoothstep(1., .965, tv), vai = sin(uTiempo*1.3 + va*20.)*.06; transformed.x += transformed.y*vai; transformed = transformed*sale + porCuerda(tv);` })); o.castShadow = false; o.receiveShadow = true; o.frustumCulled = false; return o;
}
/** Lo que ocupa el suelo: ahí no crece nada. */
/** Debajo de la cuerda no crece ningún árbol. */
export const bajoLaCuerda = (x, z, r) => { const { a, b } = CUERDA, u = b[0] - a[0], w = b[2] - a[2], k = Math.min(1, Math.max(0, ((x - a[0]) * u + (z - a[2]) * w) / (u * u + w * w))); return Math.hypot(x - a[0] - k * u, z - a[2] - k * w) < r; };
export const enTelares = (x, z, r = 0) => (Math.abs(x - PATIO.x) < PATIO.w / 2 + r && Math.abs(z - PATIO.z) < PATIO.d / 2 + r) || (Math.abs(x - RANCHO.x) < RANCHO.w / 2 + 0.3 + r && z > RANCHO.z - RANCHO.d / 2 - 0.4 - r && z < RANCHO.z + RANCHO.d / 2 + 2.0 + r);
/** El farol: un poste de rama y un nido tejido con la luz adentro, como los del árbol. */
export function farol(m, v, x, z, hal) {
  const y = PISO; m.tubo([[x, y - 0.1, z], [x + 0.05, y + 1.2, z], [x - 0.04, y + 2.6, z], [x, y + 3.72, z]], (t) => 0.095 + 0.12 * Math.max(0, 1 - t * 5) ** 2, RAMA, { n: 7, tramos: 9 });
  for (const s of [-1, 1]) m.tubo([[x, y + 3.3, z], [x + s * 0.24, y + 3.55, z], [x + s * 0.36, y + 3.86, z]], 0.045, RAMA, { n: 5, tramos: 4 });
  m.torno([[0.14, 3.72], [0.3, 3.8], [0.35, 3.94], [0.31, 3.98]], '#b98a48', { x, y, z, n: 10 }).torno([[0.36, 4.42], [0.4, 4.38], [0.34, 4.6], [0.2, 4.82], [0.05, 5.0], [0, 5.0]], ['#a87a3c', '#e0ba74'], { x, y, z, n: 10 });
  for (let i = 0; i < 6; i++) { const a = i * 1.047; m.tubo([[x + Math.cos(a) * 0.32, y + 3.94, z + Math.sin(a) * 0.32], [x + Math.cos(a) * 0.39, y + 4.18, z + Math.sin(a) * 0.39], [x + Math.cos(a) * 0.36, y + 4.42, z + Math.sin(a) * 0.36]], 0.028, '#a87a3c', { n: 4, tramos: 2, tapas: false }); }
  v.esfera(0.29, '#fff3d0', { x, y: y + 4.18, z, sy: 1.05, n: 10 }); hal.push([x, y + 4.16, z, 3.4]);
}
