// ── Lo que espera en el andén (se cose en anden.js): una estiba de sacos junto a la galería, contra la baranda. Nadie camina por ahí. ──
function cargaDeCafe(m, Y, _z0, z1) {
  for (const [x, z, ry, i] of [[0.35, z1 - 0.72, 0.2, 0], [1.2, z1 - 0.66, -0.3, 1], [2.02, z1 - 0.74, 0.1, 2]]) sacoDeCafe(m, x, Y, z, { ry, i, s: 0.92 });
  sacoDeCafe(m, 0.8, Y + 0.72, z1 - 0.7, { acostado: true, ry: 0.06, i: 1, s: 0.9 });
}
