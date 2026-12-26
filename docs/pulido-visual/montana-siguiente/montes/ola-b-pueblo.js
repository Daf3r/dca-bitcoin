
// ── El pueblo del puerto (boceto 56, composición B): casas de tablas rojas y mostaza, de techo empinado de alquitrán y cantos crema. Techos de tablas, no de teja. ──
const ALQUI = ['#3b3942', '#45434d', '#34323a', '#4c4a55'], TRES = [ALQUI, ['#8c3b2c', '#9a4432', '#7d3326', '#a34c38'], ALQUI, ['#3a6270', '#43707e', '#325562', '#4a7a88']];
/** El techo: dos aguas muy paradas, en cinco hiladas de tabla, con su cumbrera y sus cantos claros. */
export function tejado(m, w, d, alto, { a = 0.42, tonos = ALQUI, orilla = '#f4e6c8', semi = 1 } = {}) {
  const T_ = tonos === TEJA || tonos === ALQUI ? TRES[semi % 4] : tonos, D = d / 2 + a, H = alto * 1.24 * (D / (d / 2)), baja = -a * (H / D), W = w + a * 1.5, an = Math.atan2(H, D), L = Math.hypot(D, H), n = 5;
  for (const s of [1, -1]) {
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, c = T_[(i * 3 + semi) % T_.length]; m.caja(W, 0.1, L / n + 0.12, c, { y: baja + H * (1 - u) + 0.05, z: s * D * u, rx: s * (an - 0.055) }); }
    for (const x of [-1, 1]) m.caja(0.16, 0.26, L + 0.12, orilla, { x: (x * (W + 0.08)) / 2, y: baja + H / 2 + 0.03, z: (s * D) / 2, rx: s * an });
  }
  m.caja(W + 0.16, 0.16, 0.34, T_[1], { y: baja + H + 0.08 });
  // Los dos piñones, cerrados con tabla.
  for (const x of [-1, 1]) { const g = new T.BufferGeometry(), X = (x * w) / 2, h = H + baja - 0.04, z = d / 2; g.setAttribute('position', new T.Float32BufferAttribute(x > 0 ? [X, 0, z, X, 0, -z, X, h, 0] : [X, 0, -z, X, 0, z, X, h, 0], 3)); g.computeVertexNormals(); m.pon(g, '#efdfbd'); }
}
/** La ventanita del desván, en el piñón o en el agua del techo. */
export function desvan(m, v, w, d, alto, semi) {
  const D = d / 2 + 0.42, H = alto * 1.24 * (D / (d / 2)), baja = -0.42 * (H / D), n = w > 5 ? 2 : 1;
  for (let i = 0; i < n; i++) { const x = n > 1 ? (i - 0.5) * w * 0.44 : (semi % 2 ? 0.14 : -0.1) * w, u = 0.62, y = baja + H * (1 - u), z = D * u;
    m.caja(1.12, 1.05, 1.1, '#f4e6c8', { x, y: y + 0.42, z: z - 0.2 }).caja(0.98, 0.95, 0.06, '#7a2f22', { x, y: y + 0.42, z: z + 0.36 }); v.caja(0.7, 0.66, 0.08, '#ffd998', { x, y: y + 0.42, z: z + 0.37 });
    for (const s of [-1, 1]) m.caja(0.92, 0.1, 1.5, '#3b3942', { x: x + s * 0.36, y: y + 1.13, z: z - 0.1, rz: -s * 0.62 }); }
}
const TELA_B = ['#fff1d8', '#e8604a', '#f0b544', '#3f9c96', '#fff1d8', '#6f8fc4'];
/** Ropa tendida, en un cabo que cuelga. */
function tendida(m, a, b, n, cae = 0.5) {
  const p = (t) => [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - cae * 4 * t * (1 - t), mezcla(a[2], b[2], t)], ry = -Math.atan2(b[2] - a[2], b[0] - a[0]);
  m.tubo([0, 0.2, 0.4, 0.6, 0.8, 1].map(p), 0.03, '#e2cb9c', { n: 3, tramos: 10, tapas: false });
  for (let i = 0; i < n; i++) { const [x, y, z] = p((i + 0.8) / (n + 0.6)), c = TELA_B[i % 6]; m.en({ x, y, z, ry }, () => { if (i % 3 === 0) m.caja(0.62, 0.74, 0.05, c, { y: -0.4 }).caja(1, 0.24, 0.05, c, { y: -0.16 }); else if (i % 3 === 1) m.caja(0.9, 0.95, 0.04, c, { y: -0.5 }); else { for (const l of [-1, 1]) m.caja(0.22, 0.75, 0.05, c, { x: l * 0.14, y: -0.42 }); m.caja(0.52, 0.2, 0.05, c, { y: -0.1 }); } }); }
}
