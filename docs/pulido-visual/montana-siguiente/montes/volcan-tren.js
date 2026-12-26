// ── Los vagones del café (se cosen en tren.js): plataforma de madera con barandas y los sacos estibados ──
function vagonDeCafe(semi) {
  const m = new Modelo(), v = new Modelo(), az = semilla(semi * 31), M = ['#b97c45', '#a86c39', '#c98f56'];
  ruedas(m, [-1.35, -0.85, 0.85, 1.35], 0.27);
  m.bloque(4.2, 0.2, 1.2, '#2a2f3a', { y: 0.6, r: 0.04 }).bloque(4.1, 0.12, 1.42, '#7a4f2c', { y: 0.76, r: 0.03 });
  for (const l of [-1, 1]) { for (const y of [0.94, 1.17]) m.bloque(4.06, 0.17, 0.07, M[(y > 1) + (l > 0)], { y, z: 0.68 * l, r: 0.02 }); for (const x of [-1.98, -0.68, 0.68, 1.98]) m.bloque(0.12, 0.62, 0.13, '#2f7a6a', { x, y: 1.06, z: 0.71 * l, r: 0.02 }); m.bloque(0.08, 0.42, 1.3, M[1], { x: 2.02 * l, y: 1.05, r: 0.02 }); }
  // Cuatro parados a cada lado y tres acostados encima.
  for (let i = 0; i < 5; i++) for (const l of [-1, 1]) sacoDeCafe(m, -1.62 + i * 0.81 + (az() - 0.5) * 0.06, 0.82, 0.31 * l, { ry: az() * 6, s: 0.86 + az() * 0.08, i: i + (l > 0 ? 1 : 0) });
  for (let i = 0; i < 3; i++) sacoDeCafe(m, -1.15 + i * 1.12, 1.5, (az() - 0.5) * 0.2, { ry: (az() - 0.5) * 0.3, acostado: true, s: 0.92, i });
  m.bloque(0.5, 0.12, 0.2, '#2a2f3a', { x: 2.25, y: 0.6, r: 0.03 });
  v.caja(0.02, 0.02, 0.02, '#4c7f8a', { y: 0.7 });
  return [m, v, 4.75];
}
