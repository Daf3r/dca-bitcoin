// ── La orilla de la laguna (se cose en laguna.js): la misma costra de cal de las pozas de arriba, y heliconias entre las piedras de lava ──
function orillaDeCal(m) {
  const az = semilla(915), P = [...contornoDe, contornoDe[0]].map(([x, z]) => [x, z]);
  let falta = 0; const CALES = ['#fbf0d8', '#f3e2c2', '#fff7e6', '#ead2a6'];
  for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], L = Math.hypot(c - a, d - b); let s = falta; for (; s < L; s += 0.62 + az() * 0.2) {
    const k = s / L, x = a + (c - a) * k, z = b + (d - b) * k;
    // Se abre donde entra el río, donde sale el arroyo y donde pasa el muelle.
    if (Math.hypot(x - 32.4, z - 93.6) < 1.9 || (x > 44 && z > 96.6) || (x > 44.6 && z > 93.4)) continue;
    const r = 0.5 + az() * 0.34;
    m.pon(new T.SphereGeometry(1, 7, 4, 0, 6.2832, 0, 1.75), CALES[Math.floor(az() * 4)], { x, y: AGUA - 0.02 + az() * 0.05, z, sx: r * 1.25, sy: 0.2 + az() * 0.13, sz: r * 0.86, ry: Math.atan2(b - d, c - a) + (az() - 0.5) * 0.5 });
  } falta = s - L; }
  // Heliconias, al lado del muelle y en la orilla de atrás.
  for (const [x, z, s] of [[49.6, 93.6, 1], [28.2, 92.4, 0.95], [25.4, 94.2, 0.8]]) m.en({ x, y: altura(x, z) - 0.05, z, s, ry: x }, () => {
    for (let i = 0; i < 7; i++) hojaDe(m, 1.7 + az() * 0.4, [[0, 0.04], [0.2, 0.2], [0.6, 0.24], [0.92, 0.1], [1, 0]], 0.02, i % 2 ? ['#3b8746', '#8ac765'] : ['#2f7d45', '#6fb557'], { ry: i * 0.9, rx: 0.22 + (i % 3) * 0.12, dobla: 0.55, lleno: 0.1, n: 7 });
    for (const [a, h] of [[0.4, 1.7], [2.6, 1.45], [4.4, 1.55]]) { const dx = Math.cos(a) * 0.3, dz = Math.sin(a) * 0.3; m.tubo([[dx * 0.3, 0.1, dz * 0.3], [dx, h - 0.6, dz], [dx * 1.2, h, dz * 1.2]], 0.03, '#5f9a4a', { n: 5, tramos: 4 }); for (let i = 0; i < 5; i++) m.pon(new T.ConeGeometry(0.075, 0.36, 5), i % 2 ? '#e8452f' : '#f2782f', { x: dx * 1.1 + (i % 2 ? 0.13 : -0.13), y: h - 0.42 + i * 0.13, z: dz * 1.1, rz: (i % 2 ? -1 : 1) * 1.0 }); }
  });
}
