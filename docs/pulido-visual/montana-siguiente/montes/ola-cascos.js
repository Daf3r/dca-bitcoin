// ── Las piezas de barco de la ola (boceto 56): el casco de tingladillo, la caseta, el palo, la ropa tendida, los faroles y el hielo que agarra. Las usan la montaña y el pueblo. ──
const ALQ = ['#34323a', '#3e3b43', '#2b2930'], ROJA = ['#b5402f', '#a33728', '#c44e3b'], MOST = ['#dba23a', '#c78e2c', '#e8b657'], VERDE = ['#2c7f7a', '#256c69', '#379189'], CAL = ['#f4e6c8', '#ead7b0', '#fbf0d9'], LATON = '#e6b04a', LUMBRE = '#ffd287', SOGA = '#e2cb9c', PALO = ['#7a4a2c', '#a9713f'], TABLA_M = ['#c79a62', '#b5864f', '#d6ad78'];
/** Lo mismo dentro de la malla de lo sólido y de la de los vidrios. */
const ambos = (m, v, d, f) => m.en(d, () => v.en(d, f));
/** Dónde queda en el mundo un punto de lo que se está armando. */
const enMundo = (m, x, y, z) => new T.Vector3(x, y, z).applyMatrix4(m.m).toArray();
/**
 * Un casco de tablas montadas una sobre otra. La popa en -L/2 y la proa en +L/2; `y` = 0 es la borda en el medio. `C`: [obra viva, franja, costado, borda].
 * Devuelve sus medidas para poner cosas encima: `alto(u)`, la borda; `media(u)`, el medio ancho; `hondo(u)`, lo que baja.
 */
function casco(m, { L = 9, B = 1.7, H = 1.7, sube = 1, C = [ALQ, [LATON], ROJA, CAL], n = 18, k = 7, llena = 2.6, popa = 0.78, cubierta = TABLA_M, abre = 1 } = {}) {
  const alto = (u) => sube * (3.2 * Math.max(0, u - 0.52) ** 1.75 + 1.6 * Math.max(0, 0.34 - u) ** 1.5), media = (u) => B * (1 - Math.max(0, (u - 0.42) / 0.58) ** llena) * (popa + (1 - popa) * paso(0, 0.36, u)), hondo = (u) => H * (1 - 0.72 * Math.max(0, (u - 0.6) / 0.4) ** 2.2);
  // Tabla por tabla, cada una con su color entero y montada un dedo sobre la de abajo: así la luz dibuja el tingladillo.
  const en = (u, q, l, mas = 1) => { const a = (q / k) * Math.PI * 0.5, h = alto(u) - hondo(u) * Math.cos(a) ** 0.8; return [(u - 0.5) * L, h, media(u) * abre * l * Math.sin(a) ** 0.72 * mas]; }, P = [], K_ = [], I = [], col = new T.Color();
  for (const l of [-1, 1]) for (let q = 0; q < k; q++) for (let i = 0; i < n; i++) {
    const o = P.length / 3, f = (q + 0.5) / k, t = q === k - 1 ? C[3] : q === k - 2 ? C[1] : f > 0.42 ? C[2] : C[0]; col.set(t[(q + (i % 6 === 2 ? 1 : 0)) % t.length]);
    for (const [u, r] of [[i / n, 0], [(i + 1) / n, 0], [i / n, 1], [(i + 1) / n, 1]]) { P.push(...en(u, q + r, l, r ? 1 : 1.045)); col.toArray(K_, K_.length); }
    I.push(...(l > 0 ? [o, o + 1, o + 2, o + 1, o + 3, o + 2] : [o, o + 2, o + 1, o + 1, o + 2, o + 3]));
  }
  { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); m.pon(g, new Float32Array(K_)); }
  // El espejo de popa, la cubierta, la borda y la roda.
  m.pon(...manta(2, 10, (i, j) => { const a = (i / 10 - 0.5) * Math.PI, c = Math.cos(a), s = Math.sin(a); return [-L / 2 - 0.012 * L * (j ? c : 0), alto(0) - (j ? hondo(0) * c ** 0.8 : 0), media(0) * Math.sign(s) * Math.abs(s) ** 0.72, j ? C[2][0] : C[2][1] ?? C[2][0]]; }));
  if (cubierta) m.pon(...manta(3, n, (i, j) => { const u = i / n; return [(u - 0.5) * L, alto(u) - 0.3 + (j === 1 ? 0.06 : 0), media(u) * (1 - j) * 0.96, cubierta[i % cubierta.length]]; }));
  for (const l of [-1, 1]) m.tubo(Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [(u - 0.5) * L, alto(u) + 0.03, media(u) * l]; }), 0.085, C[3][0], { n: 5, tramos: 16 });
  m.tubo([[L * 0.36, -hondo(0.86) + alto(0.86) - 0.05, 0], [L * 0.47, -0.1 + alto(0.97) - hondo(1) * 0.5, 0], [L * 0.505, alto(1) + 0.35 * sube, 0]], 0.11, C[3][0], { n: 5, tramos: 7 });
  return { L, B, H, alto, media, hondo };
}
/** Un ojo de buey encendido, con su aro de latón. Mira hacia +z (o hacia donde diga `ry`). */
const ojoDeBuey = (m, v, x, y, z, r = 0.3, ry = 0) => ambos(m, v, { x, y, z, ry }, () => { m.cil(r * 1.32, r * 1.32, 0.1, LATON, { rx: Math.PI / 2, n: 14 }); v.cil(r, r, 0.14, '#ffd998', { rx: Math.PI / 2, n: 14 }); });
/** La caseta: paredes de tabla, techo que vuela, ventanas prendidas y su chimenea de lata. */
function caseta(m, v, ha, { x = 0, y = 0, z = 0, w = 2.6, d = 2.2, h = 1.7, pared = CAL[0], filo = ROJA[0], techo = ALQ, chimenea = true, ventanas = 2, halo = 2.6 } = {}) {
  ambos(m, v, { x, y, z }, () => {
    m.bloque(w, h, d, [mezclaTono(pared), pared], { y: h / 2, r: 0.09 }).bloque(w + 0.12, 0.3, d + 0.12, filo, { y: 0.15, r: 0.05 }).bloque(w + 0.7, 0.17, d + 0.7, techo[0], { y: h + 0.06, r: 0.07 }).bloque(w + 0.3, 0.16, d + 0.3, techo[1], { y: h + 0.2, r: 0.07 });
    for (const s of [-1, 1]) { for (let i = 0; i < ventanas; i++) { const vx = ventanas === 1 ? 0 : (i / (ventanas - 1) - 0.5) * w * 0.54; m.bloque(0.68, 0.68, 0.08, filo, { x: vx, y: h * 0.6, z: s * (d / 2 + 0.02), r: 0.04 }); v.bloque(0.48, 0.48, 0.1, LUMBRE, { x: vx, y: h * 0.6, z: s * (d / 2 + 0.035), r: 0.03 }); } ojoDeBuey(m, v, s * (w / 2 + 0.02), h * 0.6, 0, 0.24, Math.PI / 2); }
    if (chimenea) m.cil(0.15, 0.13, 1.1, '#4a4a55', { x: -w * 0.28, y: h + 0.7, z: -d * 0.2, n: 8 }).cil(0.25, 0.05, 0.2, '#383842', { x: -w * 0.28, y: h + 1.36, z: -d * 0.2, n: 8 });
    if (halo) ha.push([...enMundo(m, 0, h * 0.62, d / 2 + 0.4), halo]);
  });
}
const mezclaTono = (c) => '#' + new T.Color(c).lerp(new T.Color('#a98f7a'), 0.3).getHexString();
/** Un palo con su botavara, la vela recogida y los obenques. */
function palo(m, { x = 0, y = 0, z = 0, h = 6, r = 0.13, bota = 0, vela = '#e9d8b4', lado = 1.3, cae = 1.6, punta = LATON } = {}) {
  m.en({ x, y, z }, () => {
    m.cil(r, r * 0.6, h, PALO, { y: h / 2, n: 7 }).esfera(r * 1.25, punta, { y: h + 0.05, n: 8 });
    if (bota) m.tubo([[0, h * 0.26, 0], [bota, h * 0.34, 0]], r * 0.6, PALO[0], { n: 5, tramos: 1 }).tubo(Array.from({ length: 6 }, (_, i) => [bota * (0.06 + i * 0.17), h * (0.29 + i * 0.016) + 0.12, 0]), (t) => 0.2 + 0.05 * Math.sin(t * 19), vela, { n: 6, tramos: 12 });
    for (const l of [-1, 1]) for (const q of [-1, 1]) m.tubo([[q * cae * 0.4, 0, lado * l], [0, h * 0.86, 0]], 0.028, SOGA, { n: 3, tramos: 1, tapas: false });
  });
}
/** Una cuerda con banderas, ropa o faroles, de `a` a `b` (en las medidas de donde se arma). */
const cuelga = (a, b, cae, t) => [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - cae * 4 * t * (1 - t), mezcla(a[2], b[2], t)];
const ROPA_T = ['#e8604a', '#fff1d8', '#f0b544', '#3f9c96', '#fff1d8', '#6f8fc4', '#e98a6b'];
function ropa(m, a, b, { cae = 0.35, n = 5, s = 1, de = 0 } = {}) {
  m.tubo(Array.from({ length: 7 }, (_, i) => cuelga(a, b, cae, i / 6)), 0.028, SOGA, { n: 3, tramos: 8, tapas: false });
  const ry = -Math.atan2(b[2] - a[2], b[0] - a[0]);
  for (let i = 0; i < n; i++) {
    const [x, y, z] = cuelga(a, b, cae, (i + 0.7) / (n + 0.4)), c = ROPA_T[(i + de) % 7], q = (i * 3 + de) % 4;
    m.en({ x, y, z, ry, s }, () => { if (q === 0) m.caja(0.62, 0.72, 0.05, c, { y: -0.38 }).caja(0.98, 0.24, 0.05, c, { y: -0.16 }); else if (q === 1) m.caja(0.9, 0.95, 0.04, c, { y: -0.5 }).caja(0.9, 0.1, 0.05, ROPA_T[(i + de + 2) % 7], { y: -0.8 }); else if (q === 2) { for (const l of [-1, 1]) m.caja(0.22, 0.75, 0.05, c, { x: l * 0.14, y: -0.42 }); m.caja(0.52, 0.2, 0.05, c, { y: -0.1 }); } else for (const l of [-1, 1]) m.caja(0.15, 0.36, 0.05, c, { x: l * 0.17, y: -0.2 }).caja(0.24, 0.12, 0.05, c, { x: l * 0.17 + 0.05, y: -0.36 }); });
  }
}
function hileraDeFaroles(m, v, ha, a, b, { cae = 0.6, n = 6, r = 0.17, cada = 2, brillo = 1.1 } = {}) {
  m.tubo(Array.from({ length: 9 }, (_, i) => cuelga(a, b, cae, i / 8)), 0.03, '#5a4a3c', { n: 3, tramos: 12, tapas: false });
  for (let i = 0; i < n; i++) { const [x, y, z] = cuelga(a, b, cae, (i + 0.5) / n); m.cil(r * 0.9, r * 0.35, r * 0.6, '#3a3640', { x, y: y - r * 0.35, z, n: 6 }); v.cil(r * 0.72, r * 0.72, r * 1.3, LUMBRE, { x, y: y - r * 1.25, z, n: 7 }); if (i % cada === 0) ha.push([...enMundo(m, x, y - r, z), brillo]); }
}
/** Un farol de barco sobre su gancho. */
function farolDeBarco(m, v, ha, x, y, z, s = 1, halo = 2) {
  ambos(m, v, { x, y, z, s }, () => { m.cil(0.17, 0.2, 0.08, '#3a3640', { n: 7 }).cil(0.24, 0.06, 0.2, '#3a3640', { y: 0.56, n: 7 }); for (let i = 0; i < 4; i++) m.caja(0.035, 0.44, 0.035, LATON, { x: 0.17 * Math.cos(i * 1.571 + 0.78), y: 0.25, z: 0.17 * Math.sin(i * 1.571 + 0.78) }); v.cil(0.14, 0.14, 0.38, LUMBRE, { y: 0.25, n: 8 }); if (halo) ha.push([...enMundo(m, 0, 0.3, 0), halo]); });
}
/** Un ancla, de pie. */
function ancla(m, s = 1, c = '#4a4a55') { m.en({ s }, () => { m.cil(0.11, 0.09, 2.5, c, { y: 1.35, n: 7 }).cil(0.09, 0.09, 1.5, PALO[1], { y: 2.2, rx: Math.PI / 2, n: 6 }).pon(new T.TorusGeometry(0.24, 0.06, 5, 12), c, { y: 2.8 }); m.tubo([[-1.15, 0.95, 0], [-0.85, 0.3, 0], [0, 0.02, 0], [0.85, 0.3, 0], [1.15, 0.95, 0]], 0.12, c, { n: 6, tramos: 14 }); for (const l of [-1, 1]) m.pon(new T.ConeGeometry(0.3, 0.55, 4), c, { x: l * 1.17, y: 1.0, rz: -l * 0.35 }); }); }
/** Una boya de campana: el flotador a franjas, la jaula, la campana de latón y su luz. */
function boya(m, v, ha, s = 1) {
  ambos(m, v, { s }, () => {
    m.torno([[0, -1.25], [0.75, -1.05], [1.32, -0.45], [1.4, 0.1]], ROJA[1], { n: 16 }).torno([[1.4, 0.1], [1.36, 0.42], [1.24, 0.62]], CAL[0], { n: 16 }).torno([[1.24, 0.62], [0.95, 0.9], [0, 0.98]], ROJA[0], { n: 16 });
    for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.6; m.tubo([[Math.cos(a) * 0.86, 0.9, Math.sin(a) * 0.86], [Math.cos(a) * 0.34, 3, Math.sin(a) * 0.34]], 0.07, '#4a4a55', { n: 5, tramos: 1 }); }
    m.cil(0.62, 0.62, 0.07, '#4a4a55', { y: 1.95, n: 12, abierto: true }).torno([[0.05, 2.55], [0.2, 2.5], [0.27, 2.2], [0.42, 1.82]], LATON, { n: 14 }).esfera(0.1, '#8a5a2a', { y: 1.8, n: 7 }).cil(0.42, 0.42, 0.1, ROJA[0], { y: 3.02, n: 12 }).cil(0.3, 0.05, 0.22, ROJA[0], { y: 3.62, n: 10 });
    v.cil(0.2, 0.2, 0.44, LUMBRE, { y: 3.29, n: 10 }); if (ha) ha.push([...enMundo(m, 0, 3.3, 0), 2.6 * s]);
  });
}
/** El hielo que agarró a un barco: pedazos alrededor de donde entra, blancos arriba. Va en metros del mundo. */
function agarra(m, x, z, { L, B, ry = 0, n = 12, s = 0.8, de = 1 } = {}) {
  const az = semilla(de * 31 + 7), c = Math.cos(ry), e = Math.sin(ry), y0 = altura(x, z);
  for (let i = 0; i < n; i++) { const a = (i / n) * ARO + az() * 0.3, u = Math.cos(a) * L * 0.5, w = Math.sin(a) * B * 1.02, px = x + u * c + w * e, pz = z - u * e + w * c, r = s * (0.55 + az() * 0.7), y = altura(px, pz); if (Math.abs(y - y0) > 0.75 * Math.hypot(px - x, pz - z) + 0.5) continue; m.pon(roca(i % 5), (_x, q) => (q > 0.3 ? '#f7fbff' : q > -0.1 ? '#b7dff0' : '#7fbcdb'), { x: px, y: y - r * 0.28, z: pz, sx: r, sy: r * 0.9, sz: r * 0.9, ry: az() * 6 }); }
}
/** Un entablado sobre pilotes: las tablas, sus vigas y las patas hasta el suelo. */
function muelle(m, x, y, z, w, d, { ry = 0, baranda = false } = {}) {
  m.en({ x, y, z, ry }, () => { const n = Math.round(w / 0.5); for (let i = 0; i < n; i++) m.pon(piedra(w / n - 0.05, 0.16, d - (i % 3) * 0.12, 0.03), TABLA_M[(i * 2) % 3], { x: ((i + 0.5) / n - 0.5) * w }); for (const s of [-1, 1]) m.caja(w, 0.22, 0.2, PALO[0], { y: -0.18, z: s * (d / 2 - 0.3) }); });
  const c = Math.cos(ry), e = Math.sin(ry), k = Math.max(1, Math.round(w / 2.6));
  for (let i = 0; i <= k; i++) for (const s of [-1, 1]) { const u = (i / k - 0.5) * (w - 0.4), q = s * (d / 2 - 0.25), px = x + u * c + q * e, pz = z - u * e + q * c, b = Math.min(altura(px, pz), y) - 0.5; m.cil(0.16, 0.14, y - b + (baranda && s > 0 ? 1 : 0.25), PALO, { x: px, y: (y + b) / 2 + (baranda && s > 0 ? 0.5 : 0.12), z: pz, n: 6 }); }
}
/** La baranda de cabo a los dos lados y, donde el camino va en el aire, los pilotes que lo cargan hasta el hielo. */
function pasarela(m, { poste = PALO, cabeza = CAL[0], soga = SOGA, abre = () => false } = {}) {
  const N = camino.length, cada = 3, tope_ = 0.86;
  for (const l of [-1, 1]) { let antes = null;
    for (let i = 4; i < N - 3; i += cada) { const c = camino[i], d = orilla(i, l) + 0.06, x = c.p.x + c.w.x * d * l, z = c.p.z + c.w.z * d * l, y = c.p.y + c.k * d * l, s = Math.min(altura(x, z), y) - 0.45; if (abre(x, z)) { antes = null; continue; }
      m.tubo([[x, s, z], [x, y + tope_, z]], 0.095, poste[c.p.y > 15 ? 0 : 1], { n: 5, tramos: 1 }).esfera(0.13, cabeza, { x, y: y + tope_, z, n: 6 });
      if (antes) { const q = [x, y + tope_ - 0.1, z], me = [mezcla(antes[0], q[0], 0.5), mezcla(antes[1], q[1], 0.5) - 0.2, mezcla(antes[2], q[2], 0.5)]; m.tubo([antes, me, q], 0.045, soga, { n: 4, tramos: 4, tapas: false }); }
      antes = [x, y + tope_ - 0.1, z]; } }
}
