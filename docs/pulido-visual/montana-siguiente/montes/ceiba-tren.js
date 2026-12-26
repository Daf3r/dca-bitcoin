// ── El tren de la ceiba (se cose en tren.js): un vagón de algodón en pacas, otro de telas de añil, y los bejucos que cuelgan del viaducto ──
function plataforma(m, M) {
  ruedas(m, [-1.35, -0.85, 0.85, 1.35], 0.27);
  m.bloque(4.2, 0.2, 1.2, '#2a2f3a', { y: 0.6, r: 0.04 }).bloque(4.1, 0.12, 1.42, '#7a4f2c', { y: 0.76, r: 0.03 });
  for (const l of [-1, 1]) { for (const y of [0.94, 1.17]) m.bloque(4.06, 0.17, 0.07, M[(y > 1) + (l > 0)], { y, z: 0.68 * l, r: 0.02 }); for (const x of [-1.98, -0.68, 0.68, 1.98]) m.bloque(0.12, 0.62, 0.13, '#2b5fa8', { x, y: 1.06, z: 0.71 * l, r: 0.02 }); m.bloque(0.08, 0.42, 1.3, M[1], { x: 2.02 * l, y: 1.05, r: 0.02 }); }
  m.bloque(0.5, 0.12, 0.2, '#2a2f3a', { x: 2.25, y: 0.6, r: 0.03 });
}
const TABLA_V = ['#b97c45', '#a86c39', '#c98f56'], vacio_ = () => { const v = new Modelo(); v.caja(0.02, 0.02, 0.02, '#4c7f8a', { y: 0.7 }); return v; };
/** Las pacas: el algodón se sale por entre los mecates. */
function vagonDeAlgodon() {
  const m = new Modelo(), az = semilla(93); plataforma(m, TABLA_V);
  for (const [x, y, z, w] of [[-1.35, 1.3, 0, 1.1], [0, 1.32, 0, 1.12], [1.35, 1.3, 0, 1.1], [-0.68, 2.06, 0, 1.04], [0.68, 2.08, 0, 1.06]]) {
    m.en({ x, y, z, ry: (az() - 0.5) * 0.08 }, () => {
      for (let i = 0; i < 14; i++) { const a = i * 2.4, t = (i + 0.5) / 14; m.esfera(0.27 + az() * 0.08, i % 3 ? '#fffaf0' : '#f3ebdb', { x: cos_(a) * w * 0.31, y: (t - 0.5) * 0.52, z: sin_(a) * 0.38, n: 7, m: 5 }); }
      m.bloque(w * 0.86, 0.62, 0.98, '#fbf4e6', { r: 0.16 }); for (const q of [-0.26, 0.26]) m.bloque(0.05, 0.86, 1.26, '#b98a48', { x: q, r: 0.02 });
    });
  }
  return [m, vacio_(), 4.75];
}
/** Los rollos de tela: añil liso, a rayas y crudo, acostados como leña. */
function vagonDeTelas() {
  const m = new Modelo(); plataforma(m, TABLA_V); const C = [['#2b5fa8', '#1f4a88'], ['#f6ead2', '#d9c39a'], ['#3f86c6', '#2b5fa8'], ['#24478f', '#1b3670'], ['#8fc3e0', '#5f9fc8']];
  let k = 0; for (const [n, y] of [[4, 1.06], [3, 1.62], [2, 2.16]]) for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 0.92, [c, o] = C[k++ % 5]; m.cil(0.33, 0.33, 1.3, c, { x, y, z: 0, rx: Math.PI / 2, n: 14 });
    for (const s of [-1, 1]) m.cil(0.24, 0.24, 0.03, o, { x, y, z: 0.66 * s, rx: Math.PI / 2, n: 12 }).cil(0.07, 0.07, 0.06, '#c98f56', { x, y, z: 0.68 * s, rx: Math.PI / 2, n: 7 }); if (k % 2) for (const q of [-0.36, -0.12, 0.12, 0.36]) m.cil(0.337, 0.337, 0.07, k % 4 === 1 ? '#fff3dc' : '#3f86c6', { x, y, z: q, rx: Math.PI / 2, n: 14 });
  }
  return [m, vacio_(), 4.75];
}
const cos_ = Math.cos, sin_ = Math.sin;
/** Lo que creció en el viaducto: bejucos con hoja que cuelgan de la cornisa y, en los pilares de cerca del cerro, una raíz que sube del agua. En el marco de cada arco. */
function verdeDelArco(m, i, L, r, base) {
  const az = semilla(700 + i * 7), V = ['#4f8f3d', '#6fae4c', '#8cc25a'], cerca = i < 9;
  for (const l of cerca ? [1, -1] : [1]) for (let k = 0; k < (cerca ? 3 : 1); k++) {
    if (!cerca && az() < 0.45) continue; const x = (az() - 0.5) * L * 0.96, H = (abs_(x) > r * 0.8 ? 1.5 : 0.7) + az() * (abs_(x) > r * 0.8 ? 1.9 : 0.5), z = 1.42 * l, y = VIA - 0.3;
    m.tubo([[x, y + 0.08, z - 0.12 * l], [x + 0.05, y - 0.15, z], [x - 0.05, y - H * 0.6, z - 0.1 * l], [x + 0.04, y - H, z - 0.2 * l]], 0.035, V[0], { n: 3, tramos: 5, tapas: false });
    const N = Math.round(H * 3.4); for (let j = 0; j < N; j++) { const t = (j + 0.4) / N; m.pon(new T.OctahedronGeometry(0.19 - t * 0.06, 0), V[(j + k) % 3], { x: x + (j % 2 ? 0.12 : -0.12), y: y - H * t, z: z - 0.12 * l * t + 0.05 * l, sy: 0.7, sz: 0.5, ry: j, rz: j % 2 ? 0.5 : -0.5 }); }
  }
  if (i === 1 || i === 3 || i === 6) for (const l of [1]) { const X = L / 2 - 0.05, s = i % 2 ? 1 : -1; raizC_(m, [[X - s * 1.1, -1.4, 1.9 * l], [X - s * 0.55, 0.3, 1.5 * l], [X + s * 0.32, base - 1.6, 1.22 * l], [X - s * 0.3, base + 0.1, 1.22 * l], [X + s * 0.35, base + r * 0.7, 1.18 * l], [X + s * 0.1, VIA - 0.35, 1.36 * l]], (t) => 0.4 * (1 - 0.68 * t), { n: 9, tramos: 26, semi: i, musgo: 1 }); }
}
const abs_ = Math.abs;

/** Al pie de la boca, el sillar terminaba en un filo contra la loma: las dos raíces que la abrazan bajan hasta el lago por delante de los pilares, y entre ellas hay piedras con musgo y helechos. En el marco de la boca: +z hacia fuera. */
const PIE_BOCA = [[[3.15, 4.4, 0.42], [2.75, 3.1, 0.62], [2.05, 2.05, 1.0], [2.2, 0.9, 1.5], [3.1, -0.4, 2.1], [3.6, -1.9, 3.1]], [[-2.95, 4.6, 0.42], [-2.3, 3.2, 0.7], [-1.75, 1.9, 1.05], [-2.1, 0.5, 1.6], [-2.8, -1.6, 2.6]]];
function pieDeLaBoca(m) {
  raizC_(m, [[2.8, 3.3, 0.5], [3.5, 2.5, 0.75], [4.5, 1.7, 0.9], [5.4, 0.7, 1.5], [6.1, -0.9, 2.4]], (t) => 0.36 * (1 - 0.5 * t), { n: 8, tramos: 16, semi: 21 });
  for (const [x, y, z, s, i] of [[1.35, 1.5, 0.75, 0.62, 0], [2.95, 1.75, 0.75, 0.7, 1], [3.9, 1.1, 1.15, 0.78, 2], [2.9, 0.15, 1.75, 0.6, 3], [4.7, 0.1, 1.9, 0.62, 4], [1.5, -0.1, 1.75, 0.66, 5], [-1.7, 0.6, 1.3, 0.66, 6], [-3.6, 0.5, 1.2, 0.72, 7]]) {
    const q = { x, y, z, ry: i * 1.7, sx: s * 1.2, sy: s * 0.82, sz: s }; m.pon(roca(i), ['#a59f92', '#b9b2a3', '#948d80'][i % 3], q); if (i % 3 !== 2) m.pon(roca(i), ['#7fae4c', '#5f9a3f'][i % 2], { ...q, y: y + s * 0.2, sx: s * 1.02, sy: s * 0.72, sz: s * 0.88 });
  }
  for (const [x, y, z, s] of [[2.0, 2.75, 0.55, 0.8], [3.75, 2.05, 0.8, 0.95], [4.9, 1.45, 0.8, 0.8], [-3.5, 1.6, 0.7, 0.8]]) for (let i = 0; i < 7; i++) { const g = i * 0.898, c = Math.cos(g), e = Math.sin(g); m.tubo([[x, y, z], [x + c * 0.36 * s, y + 0.5 * s, z + e * 0.36 * s], [x + c * 0.86 * s, y + 0.3 * s, z + e * 0.86 * s]], (t) => 0.085 * s * (1 - 0.8 * t) * (t < 0.1 ? 0.5 : 1), i % 2 ? '#4f9a48' : '#6fb552', { n: 4, tramos: 4, tapas: false }); }
}
