// ── La laguna de la ceiba (se cose en laguna.js): una raíz baja a beber y se vuelve orilla, las hojas de agua, y la barca hecha de una vaina ──
function orillaDeRaiz(m) {
  const az = semilla(78), suelo = (x, z) => altura(x, z), R = (P, r, semi, sube = 0.34) => raizC_(m, P.flatMap(([x, z, y], i) => { const a = P[i - 1], en = (X, Z, h, u) => [X, h ?? max_(suelo(X, Z), AGUA - 0.5) + r * sube * (0.7 + 0.5 * sin_(u * 1.9)) - r * 1.7 * paso(1.9, 0, u) * Math.hypot(1, suelo(X + 0.5, Z) - suelo(X - 0.5, Z), suelo(X, Z + 0.5) - suelo(X, Z - 0.5)), Z]; return [...(a && y === undefined ? [1, 2].map((k) => en(mezcla(a[0], x, k / 3), mezcla(a[1], z, k / 3), undefined, i - 1 + k / 3)) : []), en(x, z, y, i)]; }), (t) => r * mezcla(0.4, 1, paso(0, 0.26, t)) * (1 - 0.76 * t ** 1.2), { n: 12, tramos: 40, semi, musgo: 1 });
  // La grande cruza la ladera, en diagonal, y rodea la orilla de la izquierda; dos más chicas se meten al agua.
  R([[26.6, 83.6], [24.6, 86.2], [22.4, 88.7], [21.9, 92.2], [23.0, 96.4], [22.6, 100.4], [24.6, 104.0, 0.35], [27.6, 105.8, -0.35]], 0.74, 5); R([[21.4, 90.0], [24.0, 91.6], [26.2, 91.9, 0.3], [28.2, 92.7, -0.45]], 0.46, 8, 0.5); R([[22.9, 97.4], [25.2, 98.7, 0.42], [27.0, 99.0, -0.35]], 0.4, 11, 0.5);
  for (const [x, z, s] of [[22.6, 90.5, 0.6], [23.7, 95.2, 0.5], [23.6, 101.6, 0.62]]) m.torno([[0, 0.02], [0.62, 0], [0.98, 0.05], [1, 0.14], [0.8, 0.4], [0.42, 0.58], [0, 0.64]], (_x, q) => (q < 0.05 * s ? '#f8e6c6' : q < 0.28 * s ? '#f0a052' : '#e07a36'), { x, y: suelo(x, z) + 0.75, z, s, n: 14 });
  // Las hojas de agua: anchas como bandeja, con el borde levantado; una de cada tres lleva flor. Van donde no pasan los patos ni quien nada.
  const HOJAS = [[27.6, 95.0, 1.1, 0], [28.3, 101.2, 1.25, 1], [30.6, 102.6, 0.95, 0], [26.6, 97.2, 0.75, 0], [36.4, 90.8, 0.9, 1], [38.2, 91.6, 1.15, 0], [40.4, 91.0, 0.8, 0], [36.6, 101.6, 1.05, 0], [38.6, 102.4, 0.8, 1]];
  for (const [x, z, s, f] of HOJAS) {
    m.torno([[0, 0.02], [0.5, 0.015], [0.93, 0.03], [1.0, 0.2], [1.04, 0.2], [0.98, 0.0], [0.5, -0.03]], (_x, q, _z) => (q > 0.12 * s ? '#c9dc86' : '#5fae5c'), { x, y: AGUA + 0.03, z, s, ry: az() * 6, n: 22 });
    for (let i = 0; i < 9; i++) { const a = i * 0.698; m.caja(0.86 * s, 0.012, 0.03, '#a4d07a', { x: x + cos_(a) * 0.46 * s, y: AGUA + 0.03 + 0.032 * s, z: z + sin_(a) * 0.46 * s, ry: -a }); }
    if (f) m.en({ x: x + 0.24 * s, y: AGUA + 0.08, z: z - 0.1, s: s * 0.8 }, () => { for (let k = 0; k < 2; k++) for (let i = 0; i < 7; i++) hojaDe(m, 0.5 - k * 0.12, [[0, 0.05], [0.4, 0.14], [0.8, 0.08], [1, 0]], 0.02, k ? ['#ffd9e6', '#fff4f2'] : ['#f29abf', '#ffd3e2'], { y: 0.02, ry: i * 0.898 + k * 0.45, rx: k ? 0.55 : 1.05, dobla: -0.4, lleno: 0.15, n: 4 }); m.esfera(0.1, '#ffc94a', { y: 0.14, n: 7 }); });
  }
  // Algodón que cayó en el agua y en la arena.
  for (const [x, z] of [[29.4, 92.4], [35.2, 101.0], [26.0, 101.8], [40.8, 100.0], [31.4, 90.4], [24.8, 94.0]]) for (const k of [0, 1, 2]) m.esfera(0.15 + az() * 0.07, '#fffaf0', { x: x + cos_(k * 2.1) * 0.17, y: max_(suelo(x, z), AGUA) + 0.08, z: z + sin_(k * 2.1) * 0.15, sy: 0.8, n: 6, m: 4 });
}
const max_ = Math.max, cos_ = Math.cos, sin_ = Math.sin;
