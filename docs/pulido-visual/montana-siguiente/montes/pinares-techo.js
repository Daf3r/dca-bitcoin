// ── El techo curvo de los pinares (boceto 56). Se cose en camino.js y en pueblo.js: cada archivo lleva su copia. ──
const aro_ = (a, b) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(a, 3)); if (b) g.setIndex(b); g.computeVertexNormals(); return g; };
/** Tres tonos de teja, para que cada casa se distinga de la de al lado: pizarra, índigo y musgo viejo. La escuela entera va de índigo; las demás, según dónde estén. */
const TONOS_P = [{ techo: ['#526577', '#465867', '#617688'], filo: '#2b3843' }, { techo: ['#455178', '#394467', '#546089'], filo: '#262d48' }, { techo: ['#6f7447', '#5e633b', '#7f8555'], filo: '#3c4026' }];
const tonoDe = (m) => { const x = m.m.elements[12], z = m.m.elements[14]; return TONOS_P[x > 5 && z > 45 ? 1 : (((Math.round(x / 6.2) + Math.round(z / 9)) % 3) + 3) % 3]; };
/** El techo curvo: dos aguas que se acuestan al bajar y levantan las puntas. Va en listones de teja; por debajo, madera. `y` 0 es donde se apoya. */
function aguaCurva(m, w, d, h, { a = 0.75, tono = tonoDe(m), C = tono.techo, filo = tono.filo, punta = 0.42, nx = 10, nz = 4, cumbrera = true } = {}) {
  const D = d / 2 + a, W = w / 2 + a * 0.9, p = (s, X, u) => { const e = Math.abs(X) ** 3; return [X * W * (1 + 0.05 * u), h * (1 - u) ** 1.45 - 0.16 * h + punta * e * (0.35 + 0.65 * u), s * u * D]; };
  for (const s of [1, -1]) {
    for (let i = 0; i < nx; i++) { // cada listón, su tono: así se lee la teja sin dibujarla
      const x0 = (i / nx) * 2 - 1, x1 = ((i + 1) / nx) * 2 - 1, q = [], ix = [];
      for (let j = 0; j <= nz; j++) q.push(...p(s, x0, j / nz), ...p(s, x1, j / nz));
      for (let j = 0; j < nz; j++) { const b = j * 2; s > 0 ? ix.push(b, b + 2, b + 1, b + 1, b + 2, b + 3) : ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
      m.pon(aro_(q, ix), C[i % 2 ? 0 : 1 + ((i >> 1) % 2)]);
    }
    const bajo = [], bi = []; for (let i = 0; i <= 4; i++) { const X = i / 2 - 1; bajo.push(...p(s, X, 0.35), ...p(s, X, 1)); } for (let i = 0; i < 4; i++) { const b = i * 2; s > 0 ? bi.push(b, b + 2, b + 1, b + 1, b + 2, b + 3) : bi.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
    m.pon(aro_(bajo, bi).translate(0, -0.12, 0), MADERO[2]);
    m.tubo([-1, -0.66, 0, 0.66, 1].map((X) => { const [x, y, z] = p(s, X, 1); return [x, y - 0.02, z]; }), 0.09, filo, { n: 5, tramos: 8 });
    for (const X of [-1, 1]) m.tubo([0, 0.3, 0.65, 1].map((u) => { const [x, y, z] = p(s, X, u); return [x, y + 0.03, z]; }), 0.1, filo, { n: 5, tramos: 5 });
  }
  if (cumbrera) { m.tubo([-1.1, -0.7, 0, 0.7, 1.1].map((X) => [X * W, h * 0.84 + 0.1 + punta * Math.abs(X) ** 3 * 0.5, 0]), 0.15, filo, { n: 6, tramos: 9 }); for (const X of [-1.12, 1.12]) m.esfera(0.17, ORO, { x: X * W, y: h * 0.84 + 0.16 + punta * 0.68, n: 7 }); }
  for (const X of [-1, 1]) { const x = (X * w) / 2, z = d / 2, t = h * 0.8; m.pon(aro_(X > 0 ? [x, -0.1, z, x, -0.1, -z, x, t, 0] : [x, -0.1, -z, x, -0.1, z, x, t, 0]), PANO); }
}
/** El techo de seis lados, con las puntas alzadas. `R`: hasta la esquina del alero. */
function techoHex(m, R, h, { C = TECHO_P, filo = FILO_P, punta = 0.4, remate = true, r0 = 0 } = {}) {
  const e = Array.from({ length: 7 }, (_, i) => [Math.sin((i * Math.PI) / 3 + Math.PI / 6), Math.cos((i * Math.PI) / 3 + Math.PI / 6)]), nz = 4, nx = 4;
  const p = (i, s, u) => { const q = r0 + (1 - r0) * u, t = (s + 1) / 2; return [(e[i][0] * (1 - t) + e[i + 1][0] * t) * R * q, h * (1 - u) ** 1.45 + punta * Math.abs(s) ** 3 * u * u, (e[i][1] * (1 - t) + e[i + 1][1] * t) * R * q]; };
  for (let i = 0; i < 6; i++) {
    for (let k = 0; k < nx; k++) { const s0 = (k / nx) * 2 - 1, s1 = ((k + 1) / nx) * 2 - 1, q = [], ix = []; for (let j = 0; j <= nz; j++) q.push(...p(i, s0, j / nz), ...p(i, s1, j / nz)); for (let j = 0; j < nz; j++) { const b = j * 2; ix.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); } m.pon(aro_(q, ix), C[k % 2 ? 0 : 1 + (i % 2)]); }
    m.tubo([-1, -0.6, 0, 0.6, 1].map((s) => p(i, s, 1)), 0.08, filo, { n: 5, tramos: 7 }).tubo([0, 0.35, 0.7, 1].map((u) => { const [x, y, z] = p(i, -1, u); return [x, y + 0.03, z]; }), 0.09, filo, { n: 5, tramos: 5 });
  }
  m.cil(R * 0.97, R * 0.97, 0.06, MADERO[2], { y: -0.06, n: 6 }); if (remate) m.torno([[0.3, 0], [0.15, 0.2], [0.24, 0.45], [0, 0.9]], ORO, { y: h - 0.05, n: 8 });
}
