// ── Lo volcánico de la playa (se cose en playa.js) ──
/** Columnas de basalto: donde la lava llegó al agua y se partió al enfriarse. En racimos que bajan de alto hacia afuera; ninguna queda en la vía ni donde se para la gente. */
function basalto(m) {
  const az = semilla(661), TONOS = ['#4a434b', '#564d57', '#3f3942', '#625863'];
  // [x, z, cuántas vueltas, lo alto del centro, hacia dónde baja]
  for (const [cx, cz, n, alto, hx, hz] of [[-39.6, -24.2, 3, 4.6, -1, 0.3], [-80.6, -39.6, 3, 3.3, 0.6, 0.5], [-94.6, -53, 3, 3.6, 1, 0.4], [-43.4, -29.4, 3, 3.6, -0.5, 0.7]]) for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
    const u = (i + (j % 2) * 0.5) * 0.98, w = j * 0.85, q = hypot(u, w); if (q > n * 0.95) continue;
    const x = cx + u, z = cz + w, y = max(-0.9, min(arena(x, z), 2)) - 0.3, h = max(0.35, alto * (1 - (q / n) ** 1.6 * 0.75) - (u * hx + w * hz) * 0.45 + (az() - 0.5) * 0.7);
    if (aVia(x, z) < 2.5) continue;
    m.pon(new T.CylinderGeometry(0.54, 0.56, h, 6, 1), (_x, py) => (py > y + h - 0.02 ? (az() < 0.4 ? '#7d9a4e' : '#7a6f79') : TONOS[(i * 3 + j + 40) % 4]), { x, y: y + h / 2, z, ry: 0.26 });
  }
  // Dos charcas que deja la marea entre las piedras: el mismo turquesa de la laguna, sobre la arena negra.
  for (const [x, s, r] of [[-76.4, 1.9, 1.15], [-47.3, 1.7, 0.95]]) { const z = orillaEn(x) - s, y = max(arena(x, z), AGUA + 0.04);
    m.pon(new T.CircleGeometry(1, 18).rotateX(-PI / 2), '#38d6cb', { x, y: y + 0.07, z, sx: r * 1.45, sz: r }).pon(new T.CircleGeometry(1, 14).rotateX(-PI / 2), '#17a3a3', { x: x - 0.1, y: y + 0.08, z: z + 0.05, sx: r * 0.9, sz: r * 0.55 });
    for (let i = 0; i < 13; i++) { const a = i * 0.483, k = 0.2 + az() * 0.2; m.pon(new T.IcosahedronGeometry(1, 0), TONOS[i % 4], { x: x + cos(a) * r * 1.5, y: y + 0.05, z: z + sin(a) * r * 1.06, s: k, sy: k * 0.75, ry: az() * 6 }); } }
}
