// ── La orilla del poniente (se cose en playa.js; la boca, también en tren.js): arena clara, las raíces que bajan a beber al lago y las dos bocas del túnel, redondas y con musgo. ──
// Las raíces son las de las paradas: `raizC_` se copia de ceiba-paradas.js al coser (ceiba.mjs).
const TONM_ = ['#7fae4c', '#5f9a3f', '#96c25a'];
/** La boca del túnel, vista de frente en +z: un lomo de tierra con musgo en vez del dintel recto. `yT`, donde estaba el dintel; `z0`, hasta dónde se mete en el cerro. */
export function formaDeBoca(f, yT, R, yR) {
  f.moveTo(-3, -4).lineTo(-3, yT - 1.9).bezierCurveTo(-3, yT + 0.1, -1.7, yT + 0.6, 0, yT + 0.6).bezierCurveTo(1.7, yT + 0.6, 3, yT + 0.1, 3, yT - 1.9).lineTo(3, -4).lineTo(R, -4).lineTo(R, yR).absarc(0, yR, R, 0, Math.PI, false).lineTo(-R, -4).lineTo(-3, -4);
}
export function lomoDeMusgo(m, yT, z0, lado = 1, pie = null) {
  const NU = 18, NV = 6, p = [], c = [], ix = [], K = new T.Color(), A = new T.Color(TONM_[1]), B = new T.Color(TONM_[2]), D = new T.Color('#4a7f38');
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const u = i / NU, v = j / NV, a = mezcla(Math.PI * 1.06, -Math.PI * 0.06, u), g = ruido(u * 9 + z0, v * 7 + 3), cae = v > 0.9 ? 1 : 0, ex = 0.2 + 0.3 * g + 0.28 * Math.sin(Math.PI * v) - cae * 0.1, fl = 0.5 + 0.5 * Math.sin(i * 1.9 + z0 * 3);
    const X = Math.cos(a) * (3.05 + ex), Y = yT - 1.95 + Math.max(-0.5, Math.sin(a)) * (2.5 + ex) - cae * (0.34 + 0.4 * fl) * Math.max(0.3, Math.sin(a)), Z = mezcla(z0 - 0.8, 0.34, v) - cae * 0.02;
    p.push(X, Y, Z); K.copy(D).lerp(A, tope(g * 1.5)).lerp(B, tope(g * 1.7 - 0.7) * tope(Math.sin(a) + 0.2)).toArray(c, c.length);
    if (i < NU && j < NV) { const q = j * (NU + 1) + i; ix.push(q, q + NU + 1, q + 1, q + 1, q + NU + 1, q + NU + 2); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); m.pon(g, new Float32Array(c));
  // Una raíz la abraza y baja por un lado; otra, más fina, por el otro. Y tres bejucos cortos.
  raizC_(m, [[lado * 1.2, yT + 0.75, z0 + 0.4], [lado * 0.2, yT + 1.05, z0 * 0.45], [-lado * 1.5, yT + 0.75, -0.1], [-lado * 2.9, yT - 0.8, 0.42], [-lado * 3.3, yT - 2.8, 0.34], [-lado * 3.05, yT - 4.6, 0.26], ...(pie ? pie[0] : [[-lado * 3.3, yT - 6.4, 0.05]])], (t) => (pie ? 0.62 * (1 - 0.5 * t ** 1.6) : 0.5 * (1 - 0.86 * t ** 1.6)), { n: 9, tramos: pie ? 30 : 18, semi: 3 + lado });
  raizC_(m, [[lado * 2.0, yT + 0.3, z0 * 0.6], [lado * 3.0, yT - 0.7, -0.1], [lado * 3.3, yT - 2.6, 0.3], [lado * 3.0, yT - 4.2, 0.24], ...(pie ? pie[1] : [[lado * 3.2, yT - 5.4, 0.05]])], (t) => (pie ? 0.42 * (1 - 0.5 * t ** 1.6) : 0.34 * (1 - 0.84 * t ** 1.6)), { n: 8, tramos: pie ? 24 : 13, semi: 7 });
  for (const [x, L] of [[-0.9, 0.7], [0.5, 1.05], [1.5, 0.6]]) { m.tubo([[x, yT + 0.35, 0.42], [x + 0.04, yT + 0.35 - L * 0.6, 0.5], [x, yT + 0.35 - L, 0.46]], 0.035, '#5a8b40', { n: 4, tramos: 5, tapas: false }); for (let i = 0; i < 4; i++) m.esfera(0.11, TONM_[i % 3], { x: x + (i % 2 ? 0.09 : -0.09), y: yT + 0.3 - (L * (i + 0.6)) / 4, z: 0.5, sy: 0.6, n: 6 }); }
}
