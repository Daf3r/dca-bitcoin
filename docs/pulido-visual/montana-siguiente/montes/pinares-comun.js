// ── Lo que comparten las dos composiciones de los pinares (boceto 56): el techo curvo, la casa colgada, el farol de papel, el puente y el pino viejo. ──
const ambos = (m, v, d, f) => m.en(d, () => v.en(d, f)), enMundo = (m, x, y, z) => new T.Vector3(x, y, z).applyMatrix4(m.m).toArray();
const MADERO = ['#4b3026', '#5a3a2b', '#3f281f'], TABLON = ['#a8764a', '#97683f', '#b98556'], PAPEL = '#ffd991', LACA = /*LACA*/'#c4472c', PANO = '#f2e3c4', TECHO_P = /*TECHO*/['#2f7f78', '#256c69', '#3b9087'], FILO_P = /*FILO*/'#1c5152', ORO = '#e8b24a';
/** Un farol de papel: la bolita de gajos con sus tapas. */
function papel(m, v, ha, x, y, z, r = 0.3, halo = 2.2, cuelga = 0.35) {
  if (cuelga) m.cil(0.025, 0.025, cuelga, MADERO[2], { x, y: y + r + cuelga / 2, z, n: 3, abierto: true });
  v.esfera(r, PAPEL, { x, y, z, sy: 1.12, n: 9 }); m.cil(r * 0.5, r * 0.5, r * 0.26, LACA, { x, y: y + r * 1.08, z, n: 7 }).cil(r * 0.5, r * 0.5, r * 0.26, LACA, { x, y: y - r * 1.08, z, n: 7 });
  if (halo) ha.push([...enMundo(m, x, y, z), halo]);
}
/** Dónde está la pared a esa altura: se entra desde delante hasta tocar piedra. */
const pared = (x, y, z0 = 26, z1 = -14) => { for (let z = z0; z > z1; z -= 0.12) if (altura(x, z) > y) return z; return z1; };
/** El cuerpo de una casa: tablas oscuras, paños claros y ventanas de papel con su celosía. Se apoya en y = 0. */
function cuerpoDe(m, v, w, d, h, { n = Math.max(2, Math.round(w / 1.35)), puerta = 1, lados = true } = {}) {
  m.caja(w, h, d, MADERO[0], { y: h / 2 }).caja(w + 0.1, 0.16, d + 0.1, LACA, { y: h * 0.27 }).caja(w + 0.1, 0.14, d + 0.1, MADERO[2], { y: h - 0.07 });
  const paso_ = w / n;
  for (let i = 0; i < n; i++) { const x = (i + 0.5) * paso_ - w / 2, D = d / 2 + 0.03; if (i === puerta) { m.caja(paso_ * 0.7, h * 0.76, 0.08, TABLON[1], { x, y: h * 0.4, z: D }); continue; } v.caja(paso_ * 0.68, h * 0.46, 0.08, PAPEL, { x, y: h * 0.6, z: D }); m.caja(0.05, h * 0.46, 0.05, MADERO[2], { x, y: h * 0.6, z: D + 0.05 }).caja(paso_ * 0.68, 0.05, 0.05, MADERO[2], { x, y: h * 0.62, z: D + 0.05 }); }
  for (let i = 0; i <= n; i++) m.caja(0.14, h, 0.14, MADERO[2], { x: i * paso_ - w / 2, y: h / 2, z: d / 2 + 0.03 });
  if (lados) for (const s of [-1, 1]) { v.caja(0.08, h * 0.42, d * 0.4, PAPEL, { x: s * (w / 2 + 0.02), y: h * 0.6, z: d * 0.08 }); m.caja(0.05, h * 0.42, 0.05, MADERO[2], { x: s * (w / 2 + 0.07), y: h * 0.6, z: d * 0.08 }); }
}
/** Una baranda de laca: dos pasamanos y sus palitos. */
function baranda(m, a, b, { h = 0.72, color = LACA } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(2, Math.round(L / 0.8)), P = (t, y) => [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) + y, mezcla(a[2], b[2], t)];
  for (const y of [h, h * 0.45]) m.tubo([P(0, y), P(1, y)], y === h ? 0.065 : 0.04, color, { n: 4, tramos: 1 });
  for (let i = 0; i <= n; i++) { const [x, y, z] = P(i / n, h / 2); m.caja(0.09, h, 0.09, color, { x, y, z }); }
}
/** Una casa colgada de la peña: se le da en qué punto y a qué altura; ella busca la pared, se mete un poco y se sostiene con puntales. */
function colgada(m, v, ha, x, y, { w = 4.2, d = 2.8, h = 2.3, techo = 1.7, ry = 0, vuela = 0.9, pisos = 1, farol = 1, z0 = 26, mete = 0.7, halo = 4, baja = 3.4 } = {}) {
  const zp = Math.max(pared(x - w * 0.3, y + 0.4, z0), pared(x + w * 0.3, y + 0.4, z0)), z = zp - mete + d / 2;
  ambos(m, v, { x, y, z, ry }, () => {
    const X = w / 2 + 0.35, Z = d / 2 + vuela;
    m.caja(X * 2, 0.2, d + vuela + 0.2, TABLON[0], { y: -0.1, z: vuela / 2 }).caja(X * 2 + 0.1, 0.26, 0.2, MADERO[1], { y: -0.14, z: Z + 0.05 }); for (const s of [-1, 0, 1]) m.caja(0.2, 0.26, d + vuela, MADERO[2], { x: s * X * 0.82, y: -0.32, z: vuela / 2 });
    baranda(m, [-X, 0, Z], [X, 0, Z]); for (const s of [-1, 1]) baranda(m, [s * X, 0, Z], [s * X, 0, d / 2]);
    let Y = 0, W = w; for (let p = 0; p < pisos; p++) { m.en({ y: Y }, () => v.en({ y: Y }, () => cuerpoDe(m, v, W, d * (1 - p * 0.12), h * (1 - p * 0.1)))); Y += h * (1 - p * 0.1); const ul = p === pisos - 1; m.en({ y: Y }, () => aguaCurva(m, W, d * (1 - p * 0.12), ul ? techo : 1, { a: ul ? 0.75 : 0.6, cumbrera: ul })); if (!ul) { Y += 0.35; W *= 0.8; } }
    for (let i = 0; i < farol; i++) papel(m, v, ha, (i % 2 ? -1 : 1) * (w / 2 + 0.25), h - 0.45, d / 2 + 0.55, 0.27, 2.2);
    ha.push([...enMundo(m, 0, h * 0.6, d / 2 + 0.7), halo]);
  });
  // Los puntales: del canto del piso a la peña, más abajo.
  for (const s of [-1, 1]) { const px = x + s * w * 0.42, pz = pared(px, y - baja, z0); m.tubo([[px, y - 0.3, z + d / 2 + vuela * 0.6], [px, y - baja, pz - 0.4]], 0.15, MADERO[1], { n: 5, tramos: 1 }).tubo([[px, y - 0.3, z], [px, y - baja * 0.62, pared(px, y - baja * 0.62, z0) - 0.4]], 0.11, MADERO[0], { n: 5, tramos: 1 }); }
  return { z, frente: z + d / 2 + vuela };
}
/** Una pasarela pegada a la peña, de un punto a otro: tablas, puntales y baranda. */
function pasarela(m, a, b, { z0 = 26, ancho = 1.3 } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(3, Math.round(L / 1.1)), P = []; for (let i = 0; i <= n; i++) { const t = i / n, x = mezcla(a[0], b[0], t), y = mezcla(a[1], b[1], t); P.push([x, y, pared(x, y, z0) + ancho * 0.4]); }
  for (let i = 1; i < n; i++) P[i][2] = Math.max(P[i][2], (P[i - 1][2] + P[i + 1][2]) / 2);
  for (let i = 0; i < n; i++) { const [p, q] = [P[i], P[i + 1]], r = Math.hypot(q[0] - p[0], q[2] - p[2]); m.caja(r + 0.12, 0.14, ancho, TABLON[i % 3], { x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2, z: (p[2] + q[2]) / 2, ry: -Math.atan2(q[2] - p[2], q[0] - p[0]), rz: Math.atan2(q[1] - p[1], r) }); }
  for (let i = 0; i <= n; i += 2) { const [x, y, z] = P[i]; m.tubo([[x, y - 0.1, z + ancho * 0.4], [x, y - 1.6, pared(x, y - 1.6, z0) - 0.3]], 0.09, MADERO[1], { n: 4, tramos: 1 }); }
  for (let i = 0; i < n; i += 2) baranda(m, [P[i][0], P[i][1], P[i][2] + ancho * 0.46], [P[Math.min(n, i + 2)][0], P[Math.min(n, i + 2)][1], P[Math.min(n, i + 2)][2] + ancho * 0.46], { h: 0.62 });
}
/** El puente colgante de este mapa: el de siempre, de madera oscura, con sus cuatro faroles y uno grande que cuelga debajo, a la mitad. */
function puenteDeFaroles(m, v, ha, t, { grande = 0.52, halo = 5 } = {}) {
  puenteColgante(m, t, { tabla: [TABLON[0], TABLON[1]], poste: MADERO[0], cuerda: '#e7c98d' });
  for (const u of [0, 1]) for (const l of [-1.38, 1.38]) { const [x, y, z] = enTramo(t, u, l, 2.05); papel(m, v, ha, x, y, z + 0.42, 0.24, 1.8, 0.2); }
  if (grande) { const [x, y, z] = enTramo(t, 0.5, 1.35, -1.25); papel(m, v, ha, x, y, z, grande, halo, 0.7); }
}
/** Una tira de farolitos entre dos puntos. */
function tira(m, v, ha, a, b, { n = 6, cae = 0.7, r = 0.17, cada = 3 } = {}) {
  const P = (t) => [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - cae * 4 * t * (1 - t), mezcla(a[2], b[2], t)]; m.tubo([0, 0.25, 0.5, 0.75, 1].map(P), 0.03, MADERO[2], { n: 3, tramos: 8, tapas: false });
  for (let i = 0; i < n; i++) { const [x, y, z] = P((i + 0.5) / n); papel(m, v, ha, x, y - r - 0.1, z, r, i % cada === 1 ? 2 : 0, 0.12); }
}
/** El pino de la peña, ligero: tronco torcido y copas planas, como mesas, todas hacia un lado. */
function pinoPeña(m, s = 1, C = ['#1f5f49', '#2c7a55', '#3f9360', '#64ad68']) {
  const az = semilla(Math.round(s * 1000)), T1 = '#5c3826', e = 0.75 + az() * 0.5, tr = [[0, -0.8, 0], [0.12, 0.8, 0.05], [-0.25 * e, 2, 0.1], [0.35 * e, 3.4, 0], [0.75 * e, 4.7, 0.05], [0.6 * e, 5.6, 0]];
  m.tubo(tr, (t) => 0.36 - 0.26 * t, T1, { n: 6, tramos: 8 });
  for (const [x, y, z, r, i] of [[1.75, 3.5, 0.3, 1.25, 2], [-1.55 * e, 2.9, -0.1, 1.15, 2], [1.9, 4.75, -0.2, 1.4, 3], [-0.65, 4.65, 0.25, 1.35, 3], [0.6 * e, 5.75, 0, 1.6, 5]]) { m.tubo([tr[i], [x, y - 0.05, z]], 0.09, T1, { n: 4, tramos: 1 }); mesaDe(m, x, y, z, r, C, az() * 6); }
}
function mesaDe(m, x, y, z, r, C, ry = 0) { m.pon(tallada(new T.CylinderGeometry(r * 0.62, r, r * 0.3, 9, 1)), [C[0], C[1]], { x, y, z, ry, sz: 0.82 }).pon(tallada(new T.CylinderGeometry(r * 0.3, r * 0.74, r * 0.24, 8, 1)), [C[2], C[3]], { x: x + r * 0.06, y: y + r * 0.25, z, ry: ry + 1, sz: 0.82 }); }
/** Peñas y matas en el filo de cada torre, y lo que se cayó al pie. */
function filosYPeñas(m, caidas, libreDe = () => true) {
  const az = semilla(83);
  for (let i = 0; i < 46; i++) { const [x0, x1] = caidas[i % caidas.length], x = mezcla(x0, x1, az()), z = 13 + az() * 9, y = altura(x, z), s = 0.5 + az() ** 2 * 1.5; if (y > 24 || !libreDe(x, z) || camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < 2.2 + s)) continue; m.pon(roca(i), ['#b3a398', '#9b8c86', '#c9b8a8'][i % 3], { x, y: y + s * 0.15, z, s, ry: az() * 6 }); }
  for (const l of filos) for (let i = 0; i < l.p.length * 2; i++) {
    const [ax, az1] = l.p[i >> 1], [bx, bz] = l.p[((i >> 1) + 1) % l.p.length], t = (i % 2) * 0.5 + az() * 0.4, x = mezcla(mezcla(ax, bx, t), l.c[0], 0.2), z = mezcla(mezcla(az1, bz, t), l.c[1], 0.2), y = altura(x, z), s = 0.55 + az() * 0.95;
    if (y < 23 || Math.abs(y - l.y) > 2.8 || camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < 1.5 + s) || Object.values(rellanos).some((r) => Math.hypot(r.x - x, r.z - z) < 4.4)) continue;
    if (az() < 0.36) { for (const [u, w, k] of [[0, 0, 0.8], [0.6, 0.2, 0.55]]) m.pon(tallada(new T.IcosahedronGeometry(k * s, 1)), ['#2c7a55', '#58a35f'], { x: x + u * s, y: y + k * s * 0.4, z: z + w * s, sy: 0.8, ry: i }); continue; }
    m.pon(roca(i), ['#a99a90', '#bcab9c', '#8f8078'][i % 3], { x, y: y + s * 0.12, z, s, sy: s * (0.7 + az() * 0.7), ry: az() * 6, rz: (az() - 0.5) * 0.4 });
  }
}
/** El mar de nubes: bancos de bolas chatas. `B`: [x0, x1, y, z, hondo, radio, cuántas]. */
const marDe = (B) => { const az = semilla(19), l = []; for (const [x0, x1, y, z, f, r, n] of B) for (let i = 0; i < n; i++) { const t = (i + az() * 0.7) / n; l.push([mezcla(x0, x1, t), y + Math.sin(i * 1.1) * r * 0.22 + (az() - 0.5) * r * 0.3, z - az() * f, r * (0.72 + az() * 0.5)]); } return nubesLigeras(l); };
function nubesLigeras(l) {
  const m = new Modelo(), az = semilla(61);
  for (const [x, y, z, r] of l) for (let i = 0; i < 4; i++) { const a = az() * ARO, q = i ? 0.8 + az() * 0.4 : 0, s = r * (i ? 0.5 + az() * 0.28 : 1); m.esfera(s, ['#bcd4dd', '#ffffff'], { x: x + Math.cos(a) * r * q * 1.6, y: y + (i ? -r * 0.14 : 0), z: z + Math.sin(a) * r * q * 0.7, sy: 0.55, n: i ? 8 : 10 }); }
  const o = new T.Mesh(m.geometria(), mate({}, { brillo: 'outgoingLight = mix(outgoingLight, vec3(.96,.99,1.)*mix(1., .35, uNoche), .5);' })); return o;
}
