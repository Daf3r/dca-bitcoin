// ── La milpa del mundo remendado (se cose en temporada.js): un retazo de tierra cosido al prado, con un botón en cada esquina ──
function orlaDeMilpa() {
  const m = new Modelo(), W = MILPA.an / 2 + 0.75, D = MILPA.al / 2 + 0.7, en = (u, v, h = 0) => { const [x, z] = aqui(u, v); return [x, altura(x, z) + h, z]; }, V = [[-W, -D], [W, -D], [W, D], [-W, D]];
  V.forEach(([a, b], i) => { const [c, d] = V[(i + 1) % 4], L = Math.hypot(c - a, d - b), n = Math.round(L / 1.15), nx = (d - b) / L, nz = -(c - a) / L;
    m.tubo(Array.from({ length: 13 }, (_, j) => en(mezcla(a, c, j / 12), mezcla(b, d, j / 12), 0.05)), 0.16, '#7ee8b8', { n: 6, tramos: 26 });
    for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, u = mezcla(a, c, t), w = mezcla(b, d, t); m.tubo([en(u - nx * 0.55, w - nz * 0.55, -0.1), en(u - nx * 0.2, w - nz * 0.2, 0.24), en(u + nx * 0.2 + nz * 0.12, w + nz * 0.2 - nx * 0.12, 0.24), en(u + nx * 0.55 + nz * 0.2, w + nz * 0.55 - nx * 0.2, -0.1)], 0.09, j % 2 ? '#c79a5e' : '#b0814c', { n: 5, tramos: 6 }); }
    const [x, y, z] = en(a, b, 0.1), C = ['#c4574a', '#3d62b4', '#e9a24a', '#7a55b0'][i]; m.en({ x, y, z, rx: 0.12 }, () => { m.cil(0.55, 0.55, 0.16, C, { y: 0.1, n: 16 }).pon(new T.TorusGeometry(0.48, 0.08, 5, 18), C, { y: 0.19, rx: Math.PI / 2 }); for (const [e, f] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.cil(0.07, 0.07, 0.04, '#2b2320', { x: e * 0.15, y: 0.19, z: f * 0.15, n: 6 }); }); });
  return m.geometria();
}
/** La capa y los parches del espantapájaros: es el rey de la milpa, y por eso lleva la de retazos. */
function capaDeEspanta(m) {
  const C = ['#2a8a60', '#3aa870', '#23774f', '#7a55b0', '#2a8a60', '#e9a24a', '#23774f'], n = 7, P = (k, h) => { const a = Math.PI * (1.12 + 0.76 * (k / n)), r = 0.34 + h * 0.36 + 0.05 * Math.sin(k * 2.2) * h; return [Math.cos(a) * r * 1.5, 2.04 - h * 1.35, Math.sin(a) * r]; };
  for (let k = 0; k < n; k++) { const p = [], q = [P(k, 0), P(k + 1, 0), P(k + 1, 1), P(k, 1)]; for (const o of [[0, 1, 2], [0, 2, 3], [0, 2, 1], [0, 3, 2]]) for (const i of o) p.push(...q[i]); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); m.pon(g, C[k]); }
  m.bloque(0.2, 0.2, 0.03, '#7a55b0', { x: -0.15, y: 1.42, z: 0.28, rz: -0.2, r: 0.02 }).esfera(0.07, '#e9b95a', { x: -0.2, y: 2.0, z: 0.2, n: 9 }).esfera(0.07, '#e9b95a', { x: 0.2, y: 2.0, z: 0.2, n: 9 });
}
