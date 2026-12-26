// ── La laguna del mundo remendado (se cose en laguna.js): un retazo de agua, pespunteado a la pradera ──
function orillaDeCostura(m) {
  const P = [...contornoDe, contornoDe[0]], az = semilla(77); let falta = 0.8, k = 0; const haciaAfuera = Math.sign(P.slice(1).reduce((q, [c, d], i) => q + (c - P[i][0]) * (d + P[i][1]), 0)) || 1; // de qué lado queda el prado
  for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], L = Math.hypot(c - a, d - b); let s = falta; for (; s < L; s += 1.7) {
    const t = s / L, x = a + (c - a) * t, z = b + (d - b) * t, nx = (d - b) / L, nz = -(c - a) / L, e = (az() - 0.5) * 0.5; k++;
    if (Math.hypot(x - 32.4, z - 93.6) < 2.6 || (x > 44 && z > 96.2) || (x > 43.6 && z > 92.6)) continue; // se abre donde entra el río, donde sale el arroyo y donde pasa el muelle
    const q = [-0.35, 0.05, 0.75, 1.15].map((u, j) => { u *= haciaAfuera; const X = x + nx * u + nz * e * u, Z = z + nz * u - nx * e * u; return [X, Math.max(altura(X, Z), AGUA) + [-0.12, 0.2, 0.2, -0.12][j], Z]; }); m.tubo(q, 0.105, k % 2 ? '#c79a5e' : '#b0814c', { n: 6, tramos: 8 });
  } falta = s - L; }
  // Tres carretes a la orilla, de los que salió el hilo.
  for (const [x, z, s, c, g] of [[22.2, 91.2, 1, '#3fe39a', 0.3], [23.6, 89.7, 0.72, '#7a55b0', 1.2], [48.6, 88.6, 0.86, '#e9a24a', -0.4]]) { const y = altura(x, z); m.en({ x, y, z, s, ry: g }, () => { for (const h of [0.1, 1.5]) m.cil(0.72, 0.72, 0.2, ['#c79a5e', '#e4c08a'], { y: h, n: 16 }); m.cil(0.46, 0.46, 1.2, c, { y: 0.8, n: 14 }); for (let j = 0; j < 5; j++) m.pon(new T.TorusGeometry(0.47, 0.06, 5, 16), c, { y: 0.36 + j * 0.22, rx: Math.PI / 2 }); m.cil(0.16, 0.16, 0.06, '#5b3b28', { y: 1.62, n: 8 }); }); }
}
