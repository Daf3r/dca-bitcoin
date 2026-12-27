// ── La huerta del puerto (boceto 56, C). Entra en temporada.js en el sitio de la milpa: cuatro botes viejos llenos de tierra, sembrados de coles. Las etapas y las fechas son las de la app; cambia lo que se siembra. ──
const BOTES = [[-2.42, -1.24, '#dba23a'], [2.42, -1.24, '#3a6f94'], [-2.42, 1.26, '#b5402f'], [2.42, 1.26, '#2f8580']], TIERRA_DE = 0.66;
/** Dónde va la mata `i` del surco `s`: dos hileras por bote. */
const enBote = (s, i) => { const b = BOTES[(s >> 1) * 2 + (i > 4 ? 1 : 0)], c = (i % 5) - 2; return [b[0] + c * 0.76, b[1] + (s % 2 ? -1 : 1) * (Math.abs(c) === 2 ? 0.24 : 0.4), b]; };
const pisoDe = (b) => { const [x, z] = aqui(b[0], b[1]); return altura(x, z) - 0.06; };
/** Una col: brote, mata abierta o cabeza cerrada. */
function maiz(etapa) {
  const m = new Modelo(), P = [[0, 0.03], [0.3, 0.12], [0.62, 0.2], [0.86, 0.17], [1, 0.03]];
  const hojas = (n, largo, rx, y, tonos, giro = 0) => { for (let i = 0; i < n; i++) hoja(m, largo, P, 0.02, tonos, { y, ry: giro + (i / n) * 6.2832, rx, dobla: 0.34, n: 6, sx: 1.25 }); };
  if (etapa === 'siembra') { hojas(4, 0.5, 0.62, 0, ['#4f9a6a', '#a9dc9a']); return m.geometria(); }
  if (etapa === 'jilote') { hojas(7, 0.74, 0.95, 0.02, ['#2c7a68', '#8fcfa4']); hojas(5, 0.6, 0.55, 0.05, ['#3f8f74', '#b4dfae'], 0.4); hojas(4, 0.42, 0.24, 0.08, ['#7d5aa8', '#e2c4f0'], 0.2); return m.geometria(); }
  hojas(8, 0.8, 1.02, 0.02, ['#1f6a5a', '#7cc39a']); m.esfera(0.29, ['#3f9470', '#bfe39a'], { y: 0.27, sy: 0.88, n: 12 }); hojas(6, 0.6, 0.5, 0.04, ['#2f8468', '#a4d99a'], 0.4);
  return m.geometria();
}
/** Un bote volcado hacia arriba y medio hundido, con su borda clara; `lona`: tapado hasta que vuelva a sembrarse. */
function boteDeTierra(m, color, lona, az) {
  const n = 18, f = 10, L = 4.7, pos = [], col = [], ix = [], c = new T.Color(), W = (u) => 0.98 * Math.sin(Math.PI * (0.07 + 0.86 * u)) ** 0.5, alto = (u) => 0.82 + 0.34 * Math.abs(2 * u - 1) ** 3;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= f; j++) { const u = i / n, v = (j / f) * 2 - 1; pos.push((u - 0.5) * L * (0.9 + 0.1 * Math.abs(v)), Math.abs(v) ** 2.3 * alto(u) - 0.1, v * W(u)); c.set(Math.abs(v) > 0.93 ? '#fff1d8' : color).multiplyScalar(j % 2 ? 0.93 : 1.03).toArray(col, col.length); if (i < n && j < f) { const a = i * (f + 1) + j, b = a + f + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); m.pon(g, new Float32Array(col));
  const borda = (l) => Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [(u - 0.5) * L, alto(u) - 0.1, l * W(u)]; });
  for (const l of [-1, 1]) m.tubo(borda(l), 0.055, '#fff1d8', { n: 5, tramos: 24 }); for (const l of [-1, 1]) m.tubo([[l * L * 0.5, alto(1) - 0.1, -W(1)], [l * L * 0.515, alto(1), 0], [l * L * 0.5, alto(1) - 0.1, W(1)]], 0.07, '#dba23a', { n: 6, tramos: 6 });
  // La tierra, o la lona amarrada.
  const s = new T.Shape(); for (let k = 0; k <= 28; k++) { const u = k <= 14 ? k / 14 : (28 - k) / 14, l = k <= 14 ? 1 : -1; (k ? s.lineTo : s.moveTo).call(s, (u - 0.5) * L * 0.95, l * W(u) * 0.9); }
  if (!lona) { m.pon(new T.ShapeGeometry(s).rotateX(-Math.PI / 2), '#6a4530', { y: TIERRA_DE - 0.05 }); for (let i = 0; i < 26; i++) m.pon(new T.IcosahedronGeometry(0.11 + az() * 0.09, 0), ['#7d5238', '#5d3b29', '#8a5c40'][i % 3], { x: (az() - 0.5) * L * 0.8, y: TIERRA_DE - 0.04, z: (az() - 0.5) * 1.3, sy: 0.6, ry: az() * 6 }); }
  else { const q = [], t = [], N = 14, K = 6; for (let i = 0; i <= N; i++) for (let j = 0; j <= K; j++) { const u = i / N, v = (j / K) * 2 - 1; q.push((u - 0.5) * L * 0.97, alto(u) - 0.08 + 0.34 * (1 - v * v) * Math.sin(Math.PI * (0.1 + 0.8 * u)), v * W(u) * 1.03); if (i < N && j < K) { const a = i * (K + 1) + j, b = a + K + 1; t.push(a, a + 1, b, a + 1, b + 1, b); } }
    const h = new T.BufferGeometry(); h.setAttribute('position', new T.Float32BufferAttribute(q, 3)); h.setIndex(t); h.computeVertexNormals(); m.pon(h, '#efe0bf'); for (const u of [0.22, 0.5, 0.78]) m.tubo([-1, -0.5, 0, 0.5, 1].map((v) => [(u - 0.5) * L * 0.97, alto(u) - 0.04 + 0.34 * (1 - v * v) * Math.sin(Math.PI * (0.1 + 0.8 * u)), v * W(u) * 1.06]), 0.035, '#c39d62', { n: 5, tramos: 10 }); }
}
function tierra(etapa) {
  const m = new Modelo(), az = semilla(77);
  BOTES.forEach((b, k) => { const [x, z] = aqui(b[0], b[1]); m.en({ x, y: pisoDe(b), z, ry: MILPA.ry + [0.03, -0.04, -0.02, 0.05][k] }, () => boteDeTierra(m, b[2], etapa === 'rastrojo', az)); });
  // El brezo se mete por la orilla, y unos guijarros la calzan.
  for (let i = 0; i < 26; i++) { const a = i * 0.2417 + az() * 0.1, r = (Math.abs(Math.cos(a) / 5.3) ** 5 + Math.abs(Math.sin(a) / 2.75) ** 5) ** -0.2, [x, z] = aqui(Math.cos(a) * r, Math.sin(a) * r), y = altura(x, z);
    if (i % 3) for (let k = 0; k < 3; k++) hoja(m, 0.34 + az() * 0.3, [[0, 0.03], [0.4, 0.05], [1, 0]], 0.015, k % 2 ? '#c79a3e' : '#9aa04e', { x: x + (az() - 0.5) * 0.34, y: y - 0.04, z: z + (az() - 0.5) * 0.2, ry: az() * 6.28, rx: 0.25 + az() * 0.3, dobla: 0.3, n: 5 }); else m.pon(new T.IcosahedronGeometry(0.2 + az() * 0.16, 1), ['#8a8f96', '#a9adb0', '#73787f'][i % 3 === 0 ? (i / 3) % 3 : 0], { x, y: y + 0.03, z, sy: 0.6, ry: az() * 6 }); }
  // El balde de regar y la pala, junto al primer bote.
  if (etapa !== 'rastrojo') { const [x, z] = aqui(5.35, 2.5), y = altura(x, z); m.en({ x, y, z, ry: 0.5 }, () => m.torno([[0, 0], [0.26, 0], [0.36, 0.5], [0.31, 0.5], [0.24, 0.08]], '#a56c3e', { n: 14 }).cil(0.35, 0.335, 0.06, '#dba23a', { y: 0.38, n: 14 }).cil(0.29, 0.29, 0.03, '#7fd0dc', { y: 0.36, n: 14 }).tubo([[-0.34, 0.48, 0], [-0.24, 0.8, 0], [0.24, 0.8, 0], [0.34, 0.48, 0]], 0.022, '#e3c48c', { n: 5, tramos: 12 })); }
  return m.geometria();
}
