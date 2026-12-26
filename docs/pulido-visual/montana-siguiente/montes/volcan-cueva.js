// ── La cueva del volcán (se cose en cueva.js): basalto tibio, la poza turquesa que alumbra las paredes y las raíces de los árboles de arriba, que bajan a buscar el agua ──
const RAIZ = ['#8b6a4b', '#a07c58', '#755740'];
function raices(m, az) {
  const an = angosta;
  /** Una raíz: baja del techo haciendo eses, se adelgaza, y suelta hebras finas. */
  const raiz = (x, z, largo, gr, va = 0) => {
    const y0 = techo(x, z) + 0.35, pts = [], f = az() * 6, n = 6;
    for (let i = 0; i <= n; i++) { const t = i / n; pts.push([x + (sin(f + t * 5) * 0.22 + va * t) * (0.3 + t), y0 - largo * t, z + cos(f + t * 4) * 0.16 * t]); }
    m.tubo(pts, (t) => gr * (1 - t * 0.82), RAIZ[(az() * 3) | 0], { n: 6, tramos: 12 });
    for (let i = 0; i < 3; i++) { const t = 0.35 + az() * 0.45, k = floor(t * n), p = pts[k], l = (az() < 0.5 ? -1 : 1) * (0.2 + az() * 0.35); m.tubo([p, [p[0] + l * 0.7, p[1] - 0.35, p[2] + 0.05], [p[0] + l, p[1] - 0.8 - az() * 0.7, p[2] + 0.04]], (u) => gr * 0.4 * (1 - u * 0.8), RAIZ[2], { n: 4, tramos: 6 }); }
  };
  // Las grandes, por las dos paredes; y una cortina alta sobre la boca. Ninguna baja delante de un cristal ni del camino.
  for (const [x, z, l, g, v] of [[-5.4, 3.4, 3.4, 0.2, -0.5], [-6.6, 6.8, 2.5, 0.16, -0.4], [-4.2, 10.4, 1.9, 0.13, -0.3], [5.6, 2.6, 3.6, 0.22, 0.5], [7.0, 7.6, 2.7, 0.17, 0.4], [5.2, 10.8, 1.9, 0.13, 0.3], [2.9, 1.9, 2.2, 0.13, 0.4], [-2.6, 1.7, 2.0, 0.12, -0.4]]) if (!NACEN.some(([a, , b]) => hypot(a - x * an, b - z) < 1.25)) raiz(x * an, z, l, g, v * an);
  for (let i = 0; i < 9; i++) { const u = (i - 4) / 4; raiz(u * 2.5 * an, 1.5 + az() * 0.5, 0.7 + abs(u) * 1.5 + az() * 0.3, 0.06 + az() * 0.03, u * 0.2); }
  // Las que llegan hasta el agua se abren en el piso, junto a la poza.
  for (const [x, z, a] of [[1.55, 7.2, 2.6], [1.75, 10.6, 3.6], [6.9, 10.9, 0.6]]) for (let k = -1; k <= 1; k++) { const b = a + k * 0.5, X0 = x * an; m.tubo([[X0, suelo(X0, z) + 0.05, z], [X0 + cos(b) * 0.5, suelo(X0 + cos(b) * 0.5, z + sin(b) * 0.5) + 0.12, z + sin(b) * 0.5], [X0 + cos(b) * 1.1, suelo(X0 + cos(b) * 1.1, z + sin(b) * 1.1) - 0.02, z + sin(b) * 1.1]], (t) => 0.12 - 0.09 * t, RAIZ[k + 1], { n: 5, tramos: 6 }); }
  // Helechos: donde entra la luz y en la orilla del agua.
  const helecho = (x, z, s) => m.en({ x: x * an, y: suelo(x * an, z) - 0.03, z, s, ry: az() * 6 }, () => { for (let i = 0; i < 7; i++) hojaDe(m, 0.95, [[0, 0.05], [0.25, 0.14], [0.7, 0.1], [1, 0]], 0.015, i % 2 ? ['#2f7d45', '#6fbf58'] : ['#3d8a48', '#8acb62'], { y: 0, ry: i * 0.9, rx: 0.75 + (i % 3) * 0.12, dobla: 0.9, lleno: 0.1, n: 7 }); });
  for (const [x, z, s] of [[-2.5, 1.0, 0.85], [2.2, 1.3, 0.75], [-3.9, 4.4, 0.8], [1.05, 8.3, 0.62], [7.4, 9.9, 0.9], [6.4, 12.6, 0.85], [-5.6, 11.2, 0.8]]) helecho(x, z, s);
}
