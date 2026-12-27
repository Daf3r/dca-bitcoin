// ── El arroz de los estanques (boceto 56, los pinares). Se cose en temporada.js en vez de la milpa y va con sus mismas fechas: almácigo en mayo, alto en julio, dorado desde agosto, corte en noviembre y, de diciembre a abril, el retoño y el agua quieta. ──
/** La mata de cada etapa: [hojas, alto, cuánto se abre, colores, con espiga]. */
const ARROZ = { siembra: [6, 0.62, 0.2, ['#5f9f35', '#b4e066'], 0], rastrojo: [7, 0.6, 0.26, ['#5d9a33', '#a9d85c'], 0], jilote: [10, 1.12, 0.36, ['#3d7f2c', '#93cc4e'], 0], doblada: [9, 1.08, 0.42, ['#9c8a2e', '#e8c655'], 3], tapisca: [9, 1.04, 0.44, ['#b08a34', '#f2cd66'], 3] };
function mataDeArroz(etapa) {
  const [n, H, abre, color, espiga] = ARROZ[etapa], m = new Modelo(), p = [], ix = [];
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + 0.3, c = Math.cos(a), s = Math.sin(a), k = 0.82 + ((i * 37) % 10) * 0.035, w = 0.045 + H * 0.022, r = 0.1 + (i % 3) * 0.035, b = p.length / 3;
    for (const [u, h, l] of [[0, 0, 1], [0.34, 0.62, 0.9], [1, i % 3 ? 0.93 : 1.04, 0]]) for (const q of l ? [-1, 1] : [0]) p.push(c * (r + abre * u) - s * w * l * q, H * h * k, s * (r + abre * u) + c * w * l * q);
    ix.push(b, b + 2, b + 1, b + 1, b + 2, b + 3, b + 2, b + 4, b + 3);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const q = g.attributes.normal; for (let i = 0; i < q.count; i++) q.setXYZ(i, q.getX(i) * 0.3, 0.9, q.getZ(i) * 0.3);
  m.pon(g, color);
  // La espiga, cargada, que se dobla para afuera.
  for (let i = 0; i < espiga; i++) { const a = i * 2.1 + 0.7, c = Math.cos(a), s = Math.sin(a); m.tubo([[c * 0.16, H * 0.86, s * 0.16], [c * 0.4, H * 1.06, s * 0.4], [c * 0.62, H * 0.84, s * 0.62]], (t) => 0.05 * Math.sin(Math.PI * mezcla(0.25, 0.9, t)) + 0.012, ['#c98f2c', '#ffd977'], { n: 4, tramos: 3 }); }
  return m.geometria();
}
/** Un haz de arroz amarrado, parado sobre el bordo a secar. */
function hazDeArroz(m, o) { m.en(o, () => { for (let i = 0; i < 14; i++) { const a = i * 0.449, r = 0.4 + (i % 2) * 0.05; m.tubo([[Math.cos(a) * r, 0, Math.sin(a) * r], [Math.cos(a) * 0.12, 0.86, Math.sin(a) * 0.12], [Math.cos(a) * 0.42, 1.36 + (i % 3) * 0.06, Math.sin(a) * 0.42]], (t) => 0.06 + 0.03 * Math.max(0, t - 0.7), i % 3 ? ['#b98d3a', '#f0cf74'] : ['#a67c30', '#dcb558'], { n: 4, tramos: 4 }); } m.torno([[0.17, -0.05], [0.21, 0], [0.17, 0.05]], '#8a5a2c', { y: 0.86, n: 10 }); }); }
/** Lo que se ve además de las matas: en el corte, los haces sobre los bordos. */
function secadero(etapa) { const m = new Modelo(); if (etapa !== 'tapisca') return null; for (const [i, t, k] of [[1, 0.2, 1], [1, 0.3, 0.9], [1, 0.74, 1.05], [2, 0.3, 1], [2, 0.42, 0.92], [3, 0.6, 1]]) { const l = bordeDe(i), p = l[Math.floor(l.length * t)]; if (p) hazDeArroz(m, { x: p[0] + p[2] * 0.24, y: NIVEL[i] + 0.12, z: p[1] + p[3] * 0.24, s: k }); } return m.geometria(); }
/** Dónde va cada mata: en hileras que siguen el canto, con claros de agua para que se vea el cielo. */
function matasDeArroz(etapa) {
  const az = semilla(41), l = [];
  for (const i of ESTANQUES) for (let r = 0; r < 11; r++) bordeDe(i, 0.62).forEach(([x, z, a, b], k) => {
    const X = x + a * (1.05 + r * 0.82) + (az() - 0.5) * 0.1, Z = z + b * (1.05 + r * 0.82) + (az() - 0.5) * 0.1, g = az() * 6.28, s = 0.88 + az() * 0.26, falta = az(), e = enTerraza(X, Z); void k;
    if (!e || e.i !== i || e.f < 0.85 || e.d < 0.75 || e.m < 0.85 || orillaDe(X, Z) < 0.7 || enClaroDeAgua(i, X, Z) || enBordo(i, X, Z) || l.some((q) => q[4] === i && Math.hypot(q[0] - X, q[2] - Z) < 0.5)) return;
    if (etapa === 'tapisca' && falta < 0.45) return;
    l.push([X, NIVEL[i] + 0.06, Z, s, i, g]);
  });
  return l;
}
