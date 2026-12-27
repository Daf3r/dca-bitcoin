// ── Los pinos de la orilla (boceto 56): donde el valle de siempre tiene palmeras, aquí el viento los ha doblado. Mismo tronco y mismos sitios: la hamaca cuelga igual. ──
export function palmera(m, x, z, alto, cae, hacia, az) {
  const H = alto * 0.86, y = arena(x, z) - 0.15, dx = cos(hacia) * cae, dz = sin(hacia) * cae, eje = (u) => [x + dx * u * u + 0.22 * sin(u * 7 + x) * u, y + H * u, z + dz * u * u];
  m.tubo(Array.from({ length: 9 }, (_, i) => eje(i / 8)), (t) => 0.34 - 0.24 * t + 0.14 * (1 - t) ** 6, ['#4c3024', '#7a5138'], { n: 7, tramos: 14 });
  const mesa = (a, b, c, r) => { const g = az() * 6; m.cil(r, r * 0.66, r * 0.26, ['#1c5644', '#2c7a55'], { x: a, y: b, z: c, ry: g, sz: 0.8, n: 9 }).cil(r * 0.76, r * 0.3, r * 0.24, ['#3f9360', '#6cb26c'], { x: a + r * 0.05, y: b + r * 0.24, z: c, ry: g + 1, sz: 0.8, n: 8 }); };
  for (const [u, largo, r, g] of [[0.6, 1.5, 0.95, 2.6], [0.74, 1.7, 1.15, 0.3], [0.88, 1.25, 1.05, 4.2]]) { const a = hacia + g + (az() - 0.5) * 0.6, [p, q, s] = eje(u), fin = [p + cos(a) * largo, q + 0.4, s + sin(a) * largo]; m.tubo([[p, q, s], [p + cos(a) * largo * 0.5, q + 0.08, s + sin(a) * largo * 0.5], fin], 0.09, '#5c3a28', { n: 5, tramos: 3 }); mesa(fin[0], fin[1], fin[2], r); }
  const [p, q, s] = eje(1); mesa(p, q, s, 1.35);
}
