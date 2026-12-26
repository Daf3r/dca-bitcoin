// «El puerto bajo la ola» (boceto 56, composición B): el barco grande que se resguardó bajo el labio, su muelle, y las casas sobre pilotes que siguen lomo arriba.
const TECHO = [ALQ, ['#8c3b2c', '#9a4432', '#7d3326'], ['#3a6270', '#43707e', '#325562']];
const PINTA = { roja: [ROJA[0], '#f4e6c8'], mostaza: [MOST[0], '#f4e6c8'], crema: ['#f1e2c2', ROJA[1]], verde: [VERDE[0], '#f4e6c8'] };
/** El techo parado de este puerto: dos aguas de tabla con alquitrán y cantos claros. */
function aguas(m, w, d, h, { a = 0.34, canto = CAL[0], n = 4, tono = ALQ } = {}) {
  const D = d / 2 + a, H = h * (D / (d / 2)), baja = -a * (H / D), an = Math.atan2(H, D), L = Math.hypot(D, H), W = w + a * 1.6;
  for (const s of [1, -1]) { for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; m.caja(W, 0.09, L / n + 0.1, tono[(i + (s > 0 ? 0 : 1)) % 3], { y: baja + H * (1 - u) + 0.05, z: s * D * u, rx: s * (an - 0.05) }); } for (const x of [-1, 1]) m.caja(0.14, 0.22, L + 0.1, canto, { x: (x * (W + 0.06)) / 2, y: baja + H / 2 + 0.03, z: (s * D) / 2, rx: s * an }); }
  m.caja(W + 0.12, 0.14, 0.28, tono[2], { y: baja + H + 0.06 });
  return { H: H + baja, piñon: (c) => { for (const x of [-1, 1]) { const g = new T.BufferGeometry(), X = (x * w) / 2, q = H + baja - 0.03, z = d / 2; g.setAttribute('position', new T.Float32BufferAttribute(x > 0 ? [X, 0, z, X, 0, -z, X, q, 0] : [X, 0, -z, X, 0, z, X, q, 0], 3)); g.computeVertexNormals(); m.pon(g, c); } } };
}
/** Una casa sobre pilotes: el entablado a nivel, sus patas hasta el hielo o la tierra con riostras, y la casa de tablas encima. `y`: a qué altura va el piso. */
function palafito(m, v, ha, x, z, { y, ry = 0, w = 3.7, d = 2.9, h = 2.1, cual = 'roja', vuela = 1.1, ropaA = 0, halo = 3.2, alto = 1.8, techo = 0, hunde = 0.85 } = {}) {
  const [pared, filo] = PINTA[cual], c = Math.cos(ry), e = Math.sin(ry), P = (a, b) => [x + a * c + b * e, z - a * e + b * c], X = w / 2 + 0.45, Z0 = -d / 2 - 0.25, Z1 = d / 2 + vuela, esq = [[-X, Z0], [X, Z0], [-X, Z1], [X, Z1]], Y = y ?? mezcla(Math.max(...esq.map(([a, b]) => altura(...P(a, b)))), altura(x, z), hunde) + 0.3;
  for (const [a, b] of [...esq, [0, Z1]]) { const [px, pz] = P(a * 0.94, b * 0.95), s = Math.min(altura(px, pz), Y) - 0.6; if (Y - s < 0.7) continue; m.cil(0.21, 0.18, Y - s, PALO, { x: px, y: (Y + s) / 2, z: pz, n: 6 }); }
  for (const l of [-1, 1]) { const [ax, az_] = P(l * X * 0.94, Z1 * 0.95), [bx, bz] = P(l * X * 0.94, Z0 * 0.95), s = altura(ax, az_); if (Y - s > 1.6) m.tubo([[ax, s + 0.2, az_], [bx, Y - 0.15, bz]], 0.1, PALO[0], { n: 5, tramos: 1 }); }
  { const [ax, az_] = P(-X * 0.94, Z1 * 0.95), [bx, bz] = P(0, Z1 * 0.95), s = altura(ax, az_), q = altura(bx, bz); if (Y - s > 1.8) m.tubo([[ax, s + 0.3, az_], [bx, Y - 0.2, bz]], 0.1, PALO[1], { n: 5, tramos: 1 }).tubo([[bx, Math.min(q, Y) + 0.1, bz], [ax, Y - 0.2, az_]], 0.1, PALO[0], { n: 5, tramos: 1 }); }
  ambos(m, v, { x, y: Y, z, ry }, () => {
    const n = 7; for (let i = 0; i < n; i++) m.caja(X * 2, 0.14, (Z1 - Z0) / n - 0.05, TABLA_M[i % 3], { y: 0, z: Z0 + ((i + 0.5) * (Z1 - Z0)) / n });
    m.caja(w, h, d, pared, { y: h / 2 + 0.05 }); for (let i = 1; i < 5; i++) m.caja(w + 0.04, 0.035, d + 0.04, mezclaTono(pared), { y: (i * h) / 5 + 0.05 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) m.caja(0.16, h, 0.16, filo, { x: (a * w) / 2, y: h / 2 + 0.05, z: (b * d) / 2 });
    m.en({ y: h + 0.05 }, () => aguas(m, w, d, alto, { tono: TECHO[techo] }).piñon(pared));
    for (const s of [-1, 1]) { m.caja(0.84, 0.84, 0.08, filo, { x: s * w * 0.27, y: h * 0.56, z: d / 2 + 0.03 }); v.caja(0.62, 0.62, 0.1, LUMBRE, { x: s * w * 0.27, y: h * 0.56, z: d / 2 + 0.05 }); m.caja(0.06, 0.62, 0.04, filo, { x: s * w * 0.27, y: h * 0.56, z: d / 2 + 0.11 }); m.caja(0.08, 0.76, 0.76, filo, { x: s * (w / 2 + 0.03), y: h * 0.56 }); v.caja(0.1, 0.56, 0.56, LUMBRE, { x: s * (w / 2 + 0.05), y: h * 0.56 }); }
    m.caja(0.66, 1.42, 0.09, mezclaTono(filo), { y: 0.78, z: d / 2 + 0.03 });
    m.cil(0.16, 0.14, 1.3, '#4a4a55', { x: -w * 0.27, y: h + alto * 0.78, z: -d * 0.16, n: 7 }).cil(0.26, 0.05, 0.2, '#383842', { x: -w * 0.27, y: h + alto * 0.78 + 0.74, z: -d * 0.16, n: 7 });
    // La baranda, el farol de la esquina y, si toca, la ropa.
    for (const s of [-1, 1]) m.caja(0.1, 0.8, 0.1, CAL[0], { x: s * X * 0.95, y: 0.45, z: Z1 - 0.1 }); m.tubo([[-X * 0.95, 0.78, Z1 - 0.1], [X * 0.95, 0.78, Z1 - 0.1]], 0.05, SOGA, { n: 4, tramos: 1 });
    farolDeBarco(m, v, ha, X * 0.95, 0.88, Z1 - 0.1, 0.8, 1.3); ha.push([...enMundo(m, 0, h * 0.6, d / 2 + 0.5), halo]);
    if (ropaA) ropa(m, [-X * 0.9, h * 0.98, Z1 - 0.3], [X * 0.9, h * 0.98, Z1 - 0.3], { n: 3, cae: 0.16, s: 0.7, de: ropaA });
  });
  return { Y, P };
}
/** 100 mil: la popa de un navío. Se partió, quedó derecha y hoy es la casa grande del puerto: dos hileras de ventanas, su balcón y los faroles. */
function popa(m, v, ha, c) {
  muelle(m, c.x - 0.2, c.y + 0.16, c.z - 0.1, 12.6, 6.6, { ry: 0.05 });
  ambos(m, v, { x: c.x - 0.4, y: c.y + 0.3, z: c.z - 1.3, ry: 0.12, rz: -0.035, s: 1.06 }, () => {
    const perfil = (w0, w1, h, r) => { const s = new T.Shape(); s.moveTo(-w0 / 2 + r, 0).lineTo(w0 / 2 - r, 0).quadraticCurveTo(w0 / 2, 0, w0 / 2, r).lineTo(w1 / 2, h).lineTo(-w1 / 2, h).lineTo(-w0 / 2, r).quadraticCurveTo(-w0 / 2, 0, -w0 / 2 + r, 0); return s; }, cuerpo = (w0, w1, h, r, f, y, col) => m.pon(new T.ExtrudeGeometry(perfil(w0, w1, h, r), { depth: f, bevelEnabled: false, curveSegments: 6 }), col, { y, z: -f / 2 });
    cuerpo(4.2, 8.2, 2.6, 2.05, 4.9, -0.7, ALQ[0]); cuerpo(8.2, 7.7, 2.35, 0.05, 4.7, 1.9, ROJA[0]); cuerpo(7.3, 6.5, 2.2, 0.05, 4.4, 4.35, MOST[0]);
    for (let i = 0; i < 4; i++) { const u = i / 4; m.caja(mezcla(5.9, 8.1, u ** 0.7), 0.05, 0.06, '#57535f', { y: -0.05 + i * 0.5, z: 2.46 }); } m.caja(0.42, 2.7, 0.7, PALO[0], { y: 0.4, z: 2.7 }).caja(0.5, 0.16, 0.76, LATON, { y: 0.2, z: 2.7 }).caja(0.5, 0.16, 0.76, LATON, { y: 1.2, z: 2.7 }); // el timón
    for (const [y, w, t] of [[1.9, 8.5, CAL[0]], [4.25, 8.3, ALQ[0]], [6.55, 7, CAL[0]]]) m.caja(w, 0.24, 5.1, t, { y });
    for (let i = 0; i < 4; i++) m.caja(8.2 - i * 0.12, 0.04, 4.76, ROJA[1], { y: 2.3 + i * 0.5 });
    // Las dos galerías de ventanas, con sus marcos y sus pilares.
    for (const [y, n, w, h, z, f] of [[3.05, 4, 1.05, 1.15, 2.37, PALO[0]], [5.4, 3, 1.15, 1.15, 2.22, ROJA[1]]]) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * (w + 0.72); m.caja(w + 0.22, h + 0.22, 0.1, f, { x, y, z }); v.caja(w, h, 0.12, LUMBRE, { x, y, z: z + 0.03 }); for (const q of [-1, 1]) m.caja(0.055, h, 0.05, f, { x: x + (q * w) / 6, y, z: z + 0.11 }); m.caja(w, 0.055, 0.05, f, { x, y, z: z + 0.11 }); }
    // El balcón de abajo.
    m.caja(8.4, 0.18, 1.1, TABLA_M[0], { y: 4.2, z: 2.8 }); for (let i = 0; i < 13; i++) m.cil(0.07, 0.09, 0.62, CAL[i % 2], { x: -3.96 + i * 0.66, y: 4.58, z: 3.25, n: 6 }); m.caja(8.3, 0.12, 0.18, LATON, { y: 4.93, z: 3.25 });
    // El coronamiento: el arco tallado con su sol de latón y los tres faroles.
    { const s = new T.Shape(); s.moveTo(-3.3, 0).lineTo(-3.5, 0.75).quadraticCurveTo(-1.9, 0.7, -1.1, 1.65).quadraticCurveTo(0, 2.25, 1.1, 1.65).quadraticCurveTo(1.9, 0.7, 3.5, 0.75).lineTo(3.3, 0); m.pon(new T.ExtrudeGeometry(s, { depth: 0.36, bevelEnabled: false, curveSegments: 7 }), ROJA[0], { y: 6.7, z: 1.95 }); }
    ojoDeBuey(m, v, 0, 7.72, 2.34, 0.46);
    for (const x of [-3.1, 0, 3.1]) { m.cil(0.06, 0.06, x ? 0.9 : 0.5, ALQ[0], { x, y: x ? 7.5 : 8.9, z: 2.1, n: 5 }); farolDeBarco(m, v, ha, x, x ? 7.85 : 9.1, 2.1, 2, 2.2); }
    // Atrás, el techo y la chimenea; a los lados, la puerta de tablas y un cabo con ropa.
    m.caja(6.7, 0.2, 4.7, ALQ[1], { y: 6.75 }).cil(0.22, 0.2, 2, '#4a4a55', { x: 2.6, y: 7.7, z: -1, n: 8 }).cil(0.36, 0.07, 0.26, '#383842', { x: 2.6, y: 8.8, z: -1, n: 8 });
    ha.push([...enMundo(m, 0, 3.4, 3.2), 5.4], [...enMundo(m, 0, 5.6, 3), 4.4]);
    for (const l of [-1, 1]) for (const z of [-1.6, 1.3]) m.tubo([[l * 5.3, -0.2, z], [l * 3.8, 2.1, z]], 0.13, PALO[1], { n: 5, tramos: 1 });
  });
  m.cil(0.09, 0.13, 6, PALO, { x: c.x + 6, y: c.y + 3, z: c.z + 0.6, n: 6 }); ropa(m, [c.x + 3.9, c.y + 5.6, c.z + 0.6], [c.x + 6, c.y + 5.3, c.z + 0.6], { n: 2, cae: 0.12, s: 0.9, de: 2 });
}
/** El millón: el palo mayor. El barco entero quedó dentro del hielo y solo asoma esto: el palo, sus vergas y la cofa, que ahora es una casita. */
function cofa(m, v, ha, t) {
  const H = 15.5, y0 = 9.2;
  ambos(m, v, { x: t.x + 0.6, y: t.y - 0.4, z: t.z - 1, rz: 0.05, ry: 0.2 }, () => {
    m.cil(0.42, 0.26, H, PALO, { y: H / 2, n: 10 }).esfera(0.3, LATON, { y: H + 0.1, n: 9 }); for (const y of [1.4, 3, 5.8, 7.6]) m.cil(0.47, 0.47, 0.16, ALQ[0], { y, n: 10 });
    // La cofa: el piso redondo, la barrica con sus ventanas y el sombrero de alquitrán.
    m.cil(2.15, 1.5, 0.34, TABLA_M[0], { y: y0, n: 16 }).cil(2.2, 2.2, 0.12, ALQ[0], { y: y0 + 0.2, n: 16 }); for (let i = 0; i < 12; i++) m.cil(0.05, 0.05, 0.7, CAL[0], { x: 2.05 * Math.cos(i * 0.5236), y: y0 + 0.55, z: 2.05 * Math.sin(i * 0.5236), n: 5 }); m.pon(new T.TorusGeometry(2.05, 0.06, 5, 24), LATON, { y: y0 + 0.92, rx: Math.PI / 2 });
    m.torno([[1.2, y0 + 0.2], [1.42, y0 + 0.9], [1.42, y0 + 1.4], [1.22, y0 + 2.1]], (x, y, z) => ROJA[Math.floor((Math.atan2(z, x) + 3.2) * 3.2) % 3], { n: 20 }); for (const y of [y0 + 0.55, y0 + 1.8]) m.cil(1.42, 1.42, 0.11, LATON, { y, n: 20, abierto: true });
    m.cil(1.85, 0.32, 1.3, ALQ, { y: y0 + 2.72, n: 14 }).cil(1.86, 1.86, 0.12, CAL[0], { y: y0 + 2.1, n: 14 });
    for (const a of [-0.55, 0.55, 1.9, -1.9]) m.en({ ry: a }, () => v.en({ ry: a }, () => ojoDeBuey(m, v, 0, y0 + 1.22, 1.4, 0.32))); ha.push([...enMundo(m, 0, y0 + 1.3, 1.6), 4]);
    // Las vergas, con su vela roja recogida; y arriba, el gallardete.
    for (const [y, w, r] of [[6.3, 8.6, 0.46], [13.4, 5.2, 0.3]]) { m.cil(0.13, 0.13, w, PALO[0], { y, z: 0.4, rz: Math.PI / 2, n: 7 }); m.tubo(Array.from({ length: 11 }, (_, i) => [(i / 10 - 0.5) * w * 0.94, y - 0.22 - 0.14 * Math.abs(Math.sin(i * 1.57)), 0.58]), (q) => r * (0.5 + 0.5 * Math.sin(Math.PI * q)) * (0.86 + 0.14 * Math.cos(q * 31)), [ROJA[1], ROJA[2]], { n: 8, tramos: 30 }); for (let i = 1; i < 8; i++) m.caja(0.07, r * 1.9, r * 1.9, SOGA, { x: (i / 8 - 0.5) * w * 0.86, y: y - 0.3, z: 0.56 }); }
    // Los obenques, clavados en el hielo, con sus flechastes: es la escala de cuerda.
    for (const l of [-1, 1]) { const A = [l * 4.2, 0.1, 1.5], B_ = [l * 1.7, y0 - 0.1, 0.3], C_ = [l * 5.6, 0.1, 0.6]; for (const q of [A, C_, [l * 4.9, 0.1, 1.05]]) m.tubo([q, B_], 0.05, SOGA, { n: 4, tramos: 1 }); for (let i = 1; i < 12; i++) { const u = i / 12; m.tubo([[mezcla(A[0], B_[0], u), mezcla(A[1], B_[1], u), mezcla(A[2], B_[2], u)], [mezcla(C_[0], B_[0], u), mezcla(C_[1], B_[1], u), mezcla(C_[2], B_[2], u)]], 0.035, SOGA, { n: 3, tramos: 1, tapas: false }); } }
    hileraDeFaroles(m, v, ha, [-1.9, y0 + 0.4, 0.8], [-6.4, 1.6, 2.6], { n: 6, cae: 0.7, cada: 3, r: 0.17, brillo: 1.4 });
    // Lo que asoma de la cubierta: la escotilla y la rueda del timón.
    caseta(m, v, ha, { x: 2.6, y: -0.2, z: 0.4, w: 2.3, d: 1.9, h: 1.3, pared: CAL[0], filo: ROJA[0], techo: ALQ, chimenea: false, ventanas: 1, halo: 2.2 });
  });
}
/** El barco grande: llegó buscando abrigo, la ola se cerró encima y nunca lo tocó. La gente del puerto vive en él. */
function navio(m, v, ha, x, z, { ry = -0.16, s = 1, tiende = 3.4 } = {}) {
  const L = 25, B = 3.7, H = 5, y = altura(x, z) + H * s + 2.2;
  ambos(m, v, { x, y, z, ry, s, rz: 0.02 }, () => {
    const q = casco(m, { L, B, H, sube: 2, C: [ALQ, MOST, ROJA, CAL], n: 24, k: 13, popa: 0.86 });
    for (let i = 0; i < 8; i++) { const u = 0.17 + i * 0.083, X = (u - 0.5) * L; ojoDeBuey(m, v, X, q.alto(u) - 1.75, q.media(u) * 0.985, 0.34); if (i % 3 === 1) ha.push([...enMundo(m, X, q.alto(u) - 1.7, q.media(u) + 0.6), 2.6]); }
    // El alcázar de popa: dos pisos de casa, su baranda y el farol grande.
    ambos(m, v, { x: -L * 0.36, y: q.alto(0.14) - 0.35 }, () => {
      m.caja(6.4, 2.5, 5.4, CAL[0], { y: 1.25 }).caja(6.7, 0.24, 5.8, ROJA[0], { y: 2.6 }).caja(3.9, 1.9, 4.2, ROJA[0], { x: -1, y: 3.6 }); m.en({ x: -1, y: 4.55 }, () => aguas(m, 3.9, 4.2, 1.7, { tono: TECHO[2] }).piñon(ROJA[0]));
      for (let i = 0; i < 4; i++) { const X = -2.35 + i * 1.55; m.caja(1, 1.1, 0.1, ROJA[0], { x: X, y: 1.35, z: 2.72 }); v.caja(0.76, 0.86, 0.12, LUMBRE, { x: X, y: 1.35, z: 2.74 }); m.caja(0.06, 0.86, 0.04, ROJA[0], { x: X, y: 1.35, z: 2.82 }); }
      for (const X of [-2, 0]) { m.caja(1, 1, 0.1, CAL[0], { x: X, y: 3.6, z: 2.12 }); v.caja(0.76, 0.76, 0.12, LUMBRE, { x: X, y: 3.6, z: 2.14 }); }
      for (let i = 0; i < 9; i++) m.caja(0.09, 0.6, 0.09, CAL[0], { x: -3.1 + i * 0.78, y: 3.0, z: 2.75 }); m.caja(6.5, 0.1, 0.14, LATON, { y: 3.32, z: 2.75 });
      m.cil(0.2, 0.18, 1.7, '#4a4a55', { x: 1.7, y: 3.4, z: -1, n: 8 }).cil(0.34, 0.06, 0.26, '#383842', { x: 1.7, y: 4.35, z: -1, n: 8 });
      farolDeBarco(m, v, ha, -3.5, 5.0, 0, 2.3, 3); m.cil(0.08, 0.1, 1.8, ALQ[0], { x: -3.5, y: 4.1, n: 6 }); ha.push([...enMundo(m, 0, 1.6, 3.4), 6]);
    });
    // Tres palos, con las velas recogidas, y de punta a punta los faroles.
    const palos = [[-L * 0.17, 13.6, 7], [L * 0.09, 15.4, 8], [L * 0.31, 12, 6]];
    for (const [X, h, w] of palos) {
      const y0 = q.alto(X / L + 0.5) - 0.3; m.cil(0.26, 0.13, h, PALO, { x: X, y: y0 + h / 2, n: 8 }).esfera(0.24, LATON, { x: X, y: y0 + h + 0.08, n: 8 });
      m.en({ x: X, y: y0, ry: 0.5 }, () => { for (const [k, f, r] of [[0.5, 1, 0.4], [0.78, 0.68, 0.27]]) { m.cil(0.1, 0.1, w * f, PALO[0], { y: h * k, z: 0.28, rz: Math.PI / 2, n: 6 }); m.tubo(Array.from({ length: 9 }, (_, i) => [(i / 8 - 0.5) * w * f * 0.94, h * k - 0.2 - 0.12 * Math.abs(Math.sin(i * 1.57)), 0.42]), (t) => r * (0.5 + 0.5 * Math.sin(Math.PI * t)), k < 0.6 ? [MOST[1], MOST[2]] : [CAL[1], CAL[2]], { n: 7, tramos: 22 }); } });
      for (const l of [-1, 1]) for (const o of [-1.1, 1.1]) m.tubo([[X + o, q.alto(X / L + 0.5) + 0.05, q.media(X / L + 0.5) * l], [X, y0 + h * 0.8, 0]], 0.035, SOGA, { n: 3, tramos: 1, tapas: false });
    }
    m.tubo([[L * 0.47, q.alto(0.97) - 0.1, 0], [L * 0.68, q.alto(1) + 2.2, 0]], (t) => 0.24 - 0.1 * t, PALO[0], { n: 7, tramos: 3 });
    const pt = palos.map(([X, h]) => [X, q.alto(X / L + 0.5) + h * 0.93, 0]); hileraDeFaroles(m, v, ha, [-L * 0.48, q.alto(0) + 5.6, 0], pt[0], { n: 7, cae: 0.7, cada: 3, r: 0.2, brillo: 1.5 }); hileraDeFaroles(m, v, ha, pt[0], pt[1], { n: 7, cae: 1.1, cada: 3, r: 0.2, brillo: 1.5 }); hileraDeFaroles(m, v, ha, pt[1], pt[2], { n: 6, cae: 1, cada: 3, r: 0.2, brillo: 1.5 }); hileraDeFaroles(m, v, ha, pt[2], [L * 0.67, q.alto(1) + 2.1, 0], { n: 7, cae: 0.9, cada: 3, r: 0.2, brillo: 1.5 });
    ropa(m, [-L * 0.17, tiende, 1.4], [L * 0.09, tiende - 0.1, 1.4], { n: 6, cae: 0.4, s: 1.05 });
    // La cuna que lo tiene derecho: durmientes, polines y puntales.
    for (const X of [-9.4, -6, -2.6, 0.8, 4.2, 7]) { m.caja(0.6, 0.7, 6.4, PALO[0], { x: X, y: -H - 0.2 }).caja(0.5, 3, 0.5, PALO[0], { x: X, y: -H - 1.8, z: 2.4 }).caja(0.5, 3, 0.5, PALO[0], { x: X, y: -H - 1.8, z: -2.4 }); for (const l of [-1, 1]) m.tubo([[X, -H - 1.2, l * 4.6], [X, -2.2, l * q.media(X / L + 0.5) * 0.98]], 0.19, PALO[1], { n: 6, tramos: 1 }); }
    m.caja(19, 0.5, 0.7, PALO[1], { x: -1, y: -H - 0.35 });
  });
}
function llegada(m, v, ha, b, o) {
  llegadaDeOla(m, v, ha, b, o);
  popa(m, v, ha, rellanos.cabana); cofa(m, v, ha, rellanos.torre);
  // Bajo el labio: el barco, su muelle y las casas trepadas a la pared de hielo.
  navio(m, v, ha, 53, 12, { ry: -0.1, s: 0.9 });
  muelle(m, 53, altura(53, 21) + 1.1, 19.4, 13, 2.6);
  palafito(m, v, ha, 35.6, 21.4, { cual: 'mostaza', ry: 0.2, w: 4, y: altura(35.6, 23) + 1.2, ropaA: 1, techo: 0 });
  palafito(m, v, ha, 40.6, 5.6, { cual: 'roja', ry: 0.2, w: 4.2, y: altura(41, 14) + 9.6, techo: 2 });
  palafito(m, v, ha, 38.4, 13, { cual: 'crema', ry: 0.2, w: 3.8, y: altura(39, 17) + 4.4, techo: 1 });
  // Lomo arriba: las casas que ya no cupieron abajo, cada una con su piso a nivel y la espalda metida en el hielo.
  palafito(m, v, ha, 7.2, 25.8, { cual: 'mostaza', ry: 0.1, w: 5.2, d: 3.3, h: 2.3, alto: 2.2, ropaA: 3, techo: 0 }); palafito(m, v, ha, -1.6, 18, { cual: 'roja', ry: -0.04, w: 4.4, d: 3.1, techo: 2 });
  palafito(m, v, ha, 13.8, 21.8, { cual: 'crema', ry: 0.16, w: 3.7, techo: 1, alto: 2.1 }); palafito(m, v, ha, 17.6, 9.4, { cual: 'verde', ry: 0.1, w: 4.4, d: 3, techo: 0 });
}
const ESPALDA = [];
function propio(m) { propioDeOla(m); pasarela(m, { poste: [ROJA[1], ROJA[1]], cabeza: CAL[0] }); }
function agüita(G) {
  G.add(laOla(), aurora());
  const d = new Modelo(); ballena(d);
  cardumen(d, [[0.40, 14, 1, '#e8604a'], [0.34, 11, 1.05, '#f0b544'], [0.29, 8, 1, '#e8604a'], [0.24, 10.4, 0.9, '#fff1d8'], [0.46, 11.6, 0.95, '#fff1d8']]);
  const o = new T.Mesh(d.geometria(), mate({ side: T.DoubleSide }, POR_DENTRO)); o.castShadow = false; o.receiveShadow = true; G.add(o);
}
