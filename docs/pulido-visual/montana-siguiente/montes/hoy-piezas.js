// Lo que cambia en la montaña de hoy, además de su roca: el asiento de los tres, el nacimiento del río, el puente y el mirador de la campana.
/** El ojo de agua: donde el río nace hoy, una boca entre piedras con la nieve encima, que gotea. */
function nacimiento(m) {
  const n = NACE(), a = rioAlto[n].p, az = semilla(8);
  // Más arriba la zanja va llena de peñas caídas: el agua sale de debajo.
  for (let i = 1; i < n; i++) { const q = rioAlto[i].p; if (q.y > rellanos.osos.y - 1.7) continue; m.pon(roca(i), ['#8ea4b1', '#7b929f', '#a3b4bd'][i % 3], { x: q.x + (az() - 0.5) * 0.4, y: q.y + 0.35, z: q.z, sx: 1.35, sy: 1.15, sz: 0.95, ry: az() * 6 }); }
  ojoDeAgua(m, { x: a.x + 0.05, y: a.y + 0.05, z: a.z + 0.35 }, { r: 1.12, hielo: true });
}
/** El mirador de la campana: al otro lado del puente, un techito de teja, la campana que mueve el viento, la baranda con banderines y su banca. */
function mirador(m, v, ha, mi) {
  const KX = -0.15, y = mi.y + 0.13, M1 = '#a9683a', M2 = '#6e4026', T1 = '#2f8a72', T2 = '#246b5a';
  m.en({ x: mi.x + KX, y, z: mi.z - 0.55, s: 0.8 }, () => {
    m.pon(new T.CylinderGeometry(1.72, 1.9, 0.34, 6), ['#8fa0aa', '#c4cfd2'], { y: 0.14, ry: Math.PI / 6 });
    for (let i = 0; i < 6; i++) { const a = (i / 6) * ARO; m.cil(0.1, 0.12, 2.75, M1, { x: Math.cos(a) * 1.42, y: 1.65, z: Math.sin(a) * 1.42, n: 8 }).cil(0.18, 0.2, 0.2, M2, { x: Math.cos(a) * 1.42, y: 0.4, z: Math.sin(a) * 1.42, n: 8 }); }
    m.pon(tallada(new T.CylinderGeometry(1.35, 2.12, 0.5, 6, 1)), T2, { y: 3.18, ry: Math.PI / 6 }).pon(tallada(new T.ConeGeometry(1.5, 1.2, 6, 1)), T1, { y: 3.98, ry: Math.PI / 6 }).pon(tallada(new T.CylinderGeometry(2.16, 2.16, 0.1, 6, 1)), '#1c5548', { y: 2.92, ry: Math.PI / 6 }).esfera(0.17, '#ffce5a', { y: 4.66, n: 10 });
    m.cil(0.08, 0.08, 2.5, M2, { y: 2.72, rz: Math.PI / 2, n: 7 });
  });
  // La campana cuelga de su viga: se mece de lado, más abajo que arriba.
  mecido(m, (_x, py) => tope((y + 2.16 - py) / 1.4) * 0.5, (q) => q.en({ x: mi.x + KX, y: y + 2.14, z: mi.z - 0.55, s: 0.8 }, () => {
    q.cil(0.05, 0.05, 0.3, M2, { y: -0.12, n: 6 }).torno([[0, -0.2], [0.24, -0.24], [0.36, -0.5], [0.42, -0.95], [0.66, -1.22], [0.6, -1.28], [0, -1.2]], ['#c9862a', '#ffd36b'], { n: 22 }).esfera(0.13, '#7a4a1c', { y: -1.33, n: 10 }).cil(0.022, 0.022, 0.5, '#e8d5a4', { y: -1.6, n: 5 });
  }));
  // La baranda sigue el borde de la repisa, menos donde llega el puente; de ella cuelgan los banderines.
  const P = []; for (let i = 0; i <= 9; i++) { const a = mezcla(2.35, -0.75, i / 9); P.push([mi.x + Math.cos(a) * 2.86, mi.z + Math.sin(a) * 2.48]); }
  P.forEach(([x, z], i) => { m.cil(0.085, 0.1, 1.16, M1, { x, y: y + 0.55, z, n: 7 }).esfera(0.12, '#ffce5a', { x, y: y + 1.17, z, n: 8 }); if (i) for (const h of [0.5, 0.98]) m.tubo([[P[i - 1][0], y + h, P[i - 1][1]], [x, y + h, z]], 0.055, M2, { n: 6, tramos: 1, tapas: false }); });
  mecido(m, (_x, py) => tope((y + 0.98 - py) / 0.5) * 0.16, (q) => P.forEach(([x, z], i) => {
    if (!i) return; const [a, b] = P[i - 1], L = Math.hypot(x - a, z - b), ry = Math.atan2(-(z - b), x - a);
    for (const u of [0.28, 0.72]) q.pon(new T.CylinderGeometry(L * 0.21, 0.01, 0.46, 3, 1).scale(1, 1, 0.12), ['#dd4a34', '#ffd35c', '#1d7f80', '#fff4de'][(i * 2 + (u > 0.5)) % 4], { x: mezcla(a, x, u), y: y + 0.74, z: mezcla(b, z, u) + 0.05, ry });
  }));
  // La banca, de frente al valle, y el farol.
  m.en({ x: mi.x - 1.35, y, z: mi.z + 0.55, ry: 0.35 }, () => { m.bloque(1.5, 0.12, 0.5, '#c98b4e', { y: 0.5, r: 0.04 }).bloque(1.5, 0.4, 0.09, '#b0733c', { y: 0.86, z: -0.24, r: 0.03 }); for (const s of [-0.55, 0.55]) m.bloque(0.12, 0.5, 0.42, M2, { x: s, y: 0.25, r: 0.03 }); });
  v.en({ x: mi.x + KX, y: y + 2.2, z: mi.z + 0.42 }, () => v.cil(0.13, 0.11, 0.3, '#ffd98a', { y: -0.16, n: 8 }));
  ha.push([mi.x + KX, y + 1.9, mi.z + 0.9, 2.4]);
}
/** Dónde sale el agua: debajo del asiento de los tres, en el mismo cauce de siempre. */
function NACE() { return rioAlto.findIndex((q) => q.p.y < rellanos.osos.y - 4.6); }
