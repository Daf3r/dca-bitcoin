// ── El puerto del cielo. Este texto entra en pueblo.js: la misma planta, las mismas puertas y los mismos vecinos. Los techos son cascos volteados y lonas; la plaza, una cubierta de tablas. ──
const CORAL = '#e2735a', CORALO = '#b5503f', TURQ = '#3fa9a5', TURQO = '#2a7f80', SOL = '#f7c65b', SOLO = '#d8973a', LILA = '#a88be0', LONA = '#fff1da', ROBLE = '#7a4a32', TABLA = '#c98a5a', TABLAO = '#a86a44', SOGA = '#e9c98b', LATON = '#ffce5a';
/** Qué lleva cada casa arriba, por su semilla: un casco (color, fondo y hacia qué lado mira la proa) o una lona de dos tonos. Dos vecinas nunca llevan lo mismo. */
const TECHOS = { 2: ['casco', SOL, SOLO, -1], 3: ['lona', CORAL], 4: ['casco', TURQ, TURQO, 1], 5: ['lona', TURQ], 6: ['casco', CORAL, CORALO, -1], 7: ['lona', SOL], 8: ['casco', CORAL, CORALO, 1], 9: ['lona', TURQ], 10: ['casco', SOL, SOLO, 1], 11: ['casco', TABLA, ROBLE, -1], 12: ['lona', CORAL], 13: ['casco', TURQ, TURQO, 1], 14: ['lona', SOL], 57: ['casco', CORAL, CORALO, -1], 77: ['casco', TABLA, ROBLE, 1] };
const techoDe = (semi) => TECHOS[semi] ?? [['casco', CORAL, CORALO, 1], ['lona', TURQ], ['casco', SOL, SOLO, -1], ['lona', CORAL], ['casco', TURQ, TURQO, 1]][semi % 5];
/** Un casco de tablas traslapadas, boca abajo: la borda en y = 0 y la quilla arriba. `L`, medio largo; `B`, media manga; `H`, puntal; `proa`, hacia qué lado mira. */
const manga = (t, B, t0 = 0.3) => { const s = Math.max(0, (Math.abs(t) - t0) / (1 - t0)); return B * (1 - (t > 0 ? 0.96 * s ** 1.75 : 0.4 * s ** 2)); }, LLENO = (w, L) => Math.max(0.3, ((w / 2 / L) - 0.32) / 0.68), puntal = (t, H) => H * (1 - (t > 0 ? 0.24 : 0.12) * Math.abs(t) ** 3.4), perfilDe = (u) => 1 - 0.22 * u - 0.78 * u ** 3;
function casco(m, L, B, H, color, fondo, proa = 1, { filas = 6, cubierta = TABLAO, timon = true, banda = LONA, lanza = 0.34, arrufo = 0.12, t0 = 0.3 } = {}) {
  const q0 = 1 - t0, T_ = [-1, -1 + q0 * 0.45, -t0, -t0 / 3, t0 / 3, t0, t0 + q0 * 0.3, t0 + q0 * 0.55, t0 + q0 * 0.8, 1], U_ = [], pos = [], col = [], c = new T.Color(); let s = [0], q = [1, 0];
  for (let i = 1; i <= 60; i++) { const u = 1 - i / 60, p = [u, perfilDe(u)]; s.push(s.at(-1) + Math.hypot((p[0] - q[0]) * B, (p[1] - q[1]) * H)); q = p; }
  for (let f = 0; f <= filas; f++) { const o = (f / filas) * s[60]; let i = 0; while (i < 59 && s[i + 1] < o) i++; U_.push(1 - (i + (o - s[i]) / (s[i + 1] - s[i])) / 60); }
  // La roda lanza hacia adelante en la borda, y la borda se arrufa en las puntas: es lo que dice que esto fue un barco.
  const P = (t, u, lado, k) => { const b = manga(t, B, t0), h = puntal(t, H), y = perfilDe(u); return [proa * (t * L + (t > 0 ? t ** 6 * (1 - y) * H * lanza : 0)), y * h - arrufo * H * Math.abs(t) ** 2.6 * (1 - y) + k * 0.35, lado * (u * b + k)]; };
  const cara = (A, B_, C, D, giro) => { for (const p of giro ? [A, B_, C, A, C, D] : [A, C, B_, A, D, C]) pos.push(...p); for (let i = 0; i < 6; i++) c.toArray(col, col.length); };
  for (const lado of [1, -1]) for (let f = 0; f < filas; f++) for (let i = 0; i < T_.length - 1; i++) {
    const a = T_[i], b = T_[i + 1], g = (lado * proa) > 0, tono = f === 0 ? ROBLE : f === 1 ? banda : f >= filas - 2 ? fondo : color;
    c.set(tono).multiplyScalar(0.94 + ((i * 7 + f * 5) % 4) * 0.035);
    cara(P(a, U_[f], lado, 0.09), P(b, U_[f], lado, 0.09), P(b, U_[f + 1], lado, 0.015), P(a, U_[f + 1], lado, 0.015), g);
    c.multiplyScalar(0.55); cara(P(a, U_[f], lado, -0.02), P(b, U_[f], lado, -0.02), P(b, U_[f], lado, 0.09), P(a, U_[f], lado, 0.09), g);
  }
  c.set(cubierta); for (let i = 0; i < T_.length - 1; i++) { const a = T_[i], b = T_[i + 1]; cara(P(a, 0.98, 1, 0), P(b, 0.98, 1, 0), P(b, 0.98, -1, 0), P(a, 0.98, -1, 0), proa < 0); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); m.pon(g, new Float32Array(col));
  // El espejo de popa, la quilla con su roda y el timón.
  const e = new T.Shape(U_.map((u) => new T.Vector2(u * manga(-1, B, t0), perfilDe(u) * puntal(-1, H))).concat(U_.slice(0, -1).reverse().map((u) => new T.Vector2(-u * manga(-1, B, t0), perfilDe(u) * puntal(-1, H))))); m.placa(e, 0.1, fondo, { x: -proa * L - 0.05, y: -arrufo * H * 0.6, ry: Math.PI / 2, bisel: 0.01 });
  const K = [[-1.02, 0.02], [-1.02, 0.6], [-1, 0.95]].map(([t, y]) => [proa * t * L, y * puntal(-1, H) + 0.06, 0]).concat([-0.7, -0.3, 0.1, 0.5, 0.8, 0.95].map((t) => [proa * t * L, puntal(t, H) + 0.08, 0]), [0.92, 0.66, 0.33, 0, -0.1].map((y) => [proa * (L + 0.06 + (1 - y) * H * lanza), y * puntal(1, H) - arrufo * H * (1 - y), 0])); m.tubo(K, 0.13, ROBLE, { n: 5, tramos: 26 });
  if (timon) m.placa(new T.Shape([[0, -0.1], [0.62, -0.16], [0.56, H * 0.5], [0.2, H * 0.92], [0, H * 0.92]].map(([a, b]) => new T.Vector2(a, b))), 0.1, banda === LONA ? color : banda, { x: -proa * (L + 0.14), z: proa > 0 ? -0.05 : 0.05, ry: proa > 0 ? Math.PI : 0 });
}
/** Una lona tendida sobre su cumbrera: cae con panza, sube en las puntas y termina en ondas. */
function lona(m, W, B, H, tono) {
  const n = Math.max(5, Math.round(W / 0.62) | 1), F = 5, pos = [], col = [], c = new T.Color(), pt = (x, u, lado, k = 0) => { const t = (2 * x) / W, a = H + 0.34 * t * t, b = -0.02 + 0.16 * t * t; return [x, a + (b - a) * u - 0.3 * Math.sin(Math.PI * u) + k, lado * B * u]; };
  for (const lado of [1, -1]) for (let i = 0; i < n; i++) { const x0 = -W / 2 + (i * W) / n, x1 = x0 + W / n; for (let f = 0; f < F; f++) for (const k of [0.03, -0.03]) { c.set(i % 2 ? LONA : tono); if (k < 0) c.multiplyScalar(0.6); const q = [pt(x0, f / F, lado, k), pt(x1, f / F, lado, k), pt(x1, (f + 1) / F, lado, k), pt(x0, (f + 1) / F, lado, k)], g = lado * k > 0; for (const j of g ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) pos.push(...q[j]); for (let j = 0; j < 6; j++) c.toArray(col, col.length); }
    const [x, y, z] = pt((x0 + x1) / 2, 1, lado); m.cil(W / n / 2, W / n / 2, 0.05, i % 2 ? LONA : tono, { x, y: y + 0.03, z: z + lado * 0.03, rx: Math.PI / 2, n: 10 }); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); m.pon(g, new Float32Array(col));
  m.tubo([-1.14, -0.5, 0, 0.5, 1.14].map((t) => [(t * W) / 2, H + 0.34 * t * t + 0.04, 0]), 0.1, ROBLE, { n: 5, tramos: 10 }); for (const s of [-1, 1]) m.esfera(0.17, LATON, { x: s * W * 0.57, y: H + 0.49, n: 8 });
}
/** El techo del puerto, con las medidas del de hoy: se apoya en y = 0 y su alero cae donde caía. */
export function tejado(m, w, d, alto, { a = 0.42, semi = 1 } = {}) {
  const [que, c, f, proa] = techoDe(semi), B = d / 2 + a + 0.06; m.en({ y: (-alto * a) / (d / 2) }, () => (que === 'casco' ? casco(m, w / 2 + (semi === 77 ? 0.05 : 0.8), B + 0.06, alto * 1.32 + 0.4, c, f, proa, semi === 77 ? { timon: false, arrufo: 0, t0: 0.8 } : { t0: LLENO(w, w / 2 + 0.8) }) : lona(m, w + a * 1.7, B, alto * 1.24 + 0.4, c)));
}
/** Una ventana redonda, de latón. */
function ojoDeBuey(m, v, x, y, z, r = 0.5, ry = 0, rx = 0) { m.en({ x, y, z, ry, rx }, () => v.en({ x, y, z, ry, rx }, () => { m.pon(new T.TorusGeometry(r, r * 0.2, 5, 16), LATON, { z: 0.05 }).cil(r, r, 0.08, ROBLE, { rx: Math.PI / 2, n: 14 }); v.cil(r * 0.86, r * 0.86, 0.05, '#3f7480', { z: 0.05, rx: Math.PI / 2, n: 14 }); m.caja(r * 1.7, 0.05, 0.05, LATON, { z: 0.09 }).caja(0.05, r * 1.7, 0.05, LATON, { z: 0.09 }); })); }
/** La manga de aire de los barcos, donde hoy va la chimenea. */
function manguerote(m, x, y, z, s = 1, ry = -1.15) { m.en({ x, y, z, s, ry }, () => { m.tubo([[0, -0.5, 0], [0, 0.7, 0], [0, 1.15, 0.12], [0, 1.36, 0.5]], 0.27, SOL, { n: 9, tramos: 8 }).pon(new T.CylinderGeometry(0.62, 0.28, 0.5, 14, 1, true).rotateX(Math.PI / 2), SOL, { y: 1.42, z: 0.72, rx: -0.2 }).pon(new T.TorusGeometry(0.62, 0.07, 5, 16), SOLO, { y: 1.47, z: 0.96, rx: -0.2 }).cil(0.58, 0.58, 0.04, CORALO, { y: 1.44, z: 0.86, rx: Math.PI / 2 - 0.2, n: 14 }).cil(0.34, 0.34, 0.12, ROBLE, { y: 0.05, n: 10 }); }); }
function casa(m, v, o) {
  const { x, z, ry = 0, w = 5.4, d = 4.6, h = 2.75, alto = 1.95, color, zoc, semi = 1, puertaEn = 0, pc = MAD, arcoP = false, flores = true, chimenea, vidrios = [-1, 1], extra, vive } = o, [que, , , proa] = techoDe(semi);
  const az = semilla(semi * 31 + 7), y = o.y ?? altura(x, z + (d / 2) * Math.cos(ry)) + 0.02, lado = mezclaColor(color, '#6b4a6e', 0.16), junta = mezclaColor(color, '#5a3a4a', 0.3), Z = d / 2;
  m.en({ x, y, z, ry }, () => v.en({ x, y, z, ry }, () => {
    m.caja(w + 0.12, 1.6, d + 0.12, '#a57a60', { y: -0.72 }).pon(bloqueCasa(w, h, d), (px) => (Math.abs(px) > w / 2 - 0.02 ? lado : color), { y: h / 2 }).caja(w + 0.09, 0.5, d + 0.09, zoc, { y: 0.25 });
    // Las tablas del forro y los cuatro postes blancos.
    for (let i = 0; i < 5; i++) m.caja(w + 0.03, 0.035, d + 0.03, junta, { y: 0.78 + i * 0.42 }); for (const a of [-1, 1]) for (const b of [-1, 1]) m.caja(0.28, h - 0.3, 0.28, LONA, { x: a * (w / 2 - 0.08), y: h / 2 - 0.15, z: b * (Z - 0.08) });
    const B = Z + 0.48, H = que === 'casco' ? alto * 1.32 + 0.4 : alto * 1.24 + 0.4, e = (-alto * 0.42) / Z, L = w / 2 + 0.8;
    for (const s of [-1, 1]) {
      const t = (s * proa * (w / 2)) / L, pared = que === 'casco' ? Array.from({ length: 11 }, (_, i) => { const q = -Z + (i / 10) * d; return [q, Math.max(0, e + perfilDe(Math.min(1, (Math.abs(q) * 1.09) / manga(t, B + 0.06, LLENO(w, L)))) * puntal(t, H) - 0.24)]; }) : [[0, alto * 1.24 - 0.2]];
      m.placa(new T.Shape([[-Z, 0], ...pared, [Z, 0]].map((q) => new T.Vector2(...q))), 0.03, lado, { x: s * (w / 2 - 0.02) - 0.015, y: h - 0.02, ry: Math.PI / 2, bisel: 0 });
      ojoDeBuey(m, v, s * (w / 2 + 0.02), 1.62, 0, 0.46, (s * Math.PI) / 2); ojoDeBuey(m, v, s * (w / 2 + 0.02), h + 0.72, 0, 0.32, (s * Math.PI) / 2);
    }
    m.en({ y: h - 0.02 }, () => tejado(m, w, d, alto, { semi }));
    const punto = (px, py, pz) => new T.Vector3(px, py, pz).applyMatrix4(m.m).toArray(), za = d / 2 + 0.62;
    ALEROS.push([punto(-w / 2 - 0.4, h - 0.46, za), punto(w / 2 + 0.4, h - 0.46, za)]); PUERTAS.push([...punto(puertaEn, 1.42, Z + 0.2), ry]);
    const de = m.partes.length; puerta(m, puertaEn, Z, 0.95, 1.85, pc, { enArco: arcoP, marco: LONA }); if (vive) VIVEN[vive] = { partes: [0, 1, 2, 3, 4, 5].map((i) => [de + i, 0]), en: punto(puertaEn, 1.1, Z + 0.1) };
    for (const s of vidrios) { const vx = puertaEn * 0.2 + s * (w / 2 - 1.05); ojoDeBuey(m, v, vx, 1.66, Z + 0.03, 0.5); if (flores) { m.bloque(1.25, 0.28, 0.36, TABLAO, { x: vx, y: 0.92, z: Z + 0.24, r: 0.05 }); mata(m, vx, 1.0, Z + 0.26, 0.62, az, undefined, 7); } }
    // En el casco, un ojo de buey sobre la puerta: el cuarto de arriba. Donde hay letrero, no.
    if (que === 'casco' && !extra) { const u = 0.8; ojoDeBuey(m, v, puertaEn, h + e + perfilDe(u) * H + 0.06, u * (B + 0.06) + 0.12, 0.4, 0, -Math.atan2(B * 1, H * (0.22 + 2.34 * u * u))); }
    if (!extra) { const [lx, ly, lz] = [puertaEn, 2.12, Z + 0.3]; m.cil(0.05, 0.05, 0.3, ROBLE, { x: lx, y: ly + 0.22, z: lz, n: 5 }).cil(0.17, 0.05, 0.14, LATON, { x: lx, y: ly + 0.17, z: lz, n: 8 }); v.cil(0.12, 0.12, 0.22, '#fff3d0', { x: lx, y: ly, z: lz, n: 8 }); PORTALES.push([...punto(lx, ly, lz), ry]); }
    if (chimenea) manguerote(m, chimenea, h + H * 0.8 + e, -0.5, 0.86);
    extra?.({ w, d, h, az });
  }));
}
/** Un farol de barco sobre su poste, con dos vueltas de cabo. La luz queda donde estaba. */
export function farol(m, v, x, z, hal) {
  const y = PISO; m.cil(0.3, 0.24, 0.34, TABLAO, { x, y: y + 0.17, z, n: 9 }).cil(0.13, 0.1, 3.7, ROBLE, { x, y: y + 1.85, z, n: 8 }); for (const k of [0.95, 3.2]) m.cil(0.18, 0.18, 0.3, SOGA, { x, y: y + k, z, n: 8 });
  m.cil(0.32, 0.36, 0.12, CORAL, { x, y: y + 3.78, z, n: 10 }).cil(0.4, 0.1, 0.34, CORAL, { x, y: y + 4.68, z, n: 10 }).pon(new T.TorusGeometry(0.13, 0.035, 5, 10), LATON, { x, y: y + 4.95, z }); for (let i = 0; i < 4; i++) m.cil(0.025, 0.025, 0.68, LATON, { x: x + Math.cos(i * 1.571 + 0.785) * 0.31, y: y + 4.17, z: z + Math.sin(i * 1.571 + 0.785) * 0.31, n: 4 }); m.pon(new T.TorusGeometry(0.31, 0.03, 4, 12).rotateX(Math.PI / 2), LATON, { x, y: y + 4.17, z });
  v.cil(0.25, 0.25, 0.64, '#fff3d0', { x, y: y + 4.16, z, n: 10 }); hal.push([x, y + 4.16, z, 3.4]);
}
/** Un globo a medio inflar: gajos de colores entre franjas de lona. Sirve de techo al kiosco y de cúpula al campanario. */
function gajos(m, perfil, n, tonos, y, giro = 0) { for (let i = 0; i < n; i++) m.pon(new T.LatheGeometry(perfil.map(([a, b]) => new T.Vector2(a, b)), 2, (i / n) * 6.283 + giro, 6.283 / n), tonos[i % tonos.length], { y }); }
/** Un palo del puerto: su cofa, una verga con la vela aferrada y los obenques. */
function palo(m, x, z, alto, { cofa = 0.72, verga = 0, tono = LONA, ry = 0, obenque = 2.2 } = {}) {
  const y = altura(x, z) - 0.4; m.en({ x, y, z, ry }, () => {
    m.cil(0.3, 0.13, alto, [ROBLE, TABLA], { y: alto / 2, n: 8 }).cil(0.62, 0.56, 0.9, TABLAO, { y: 0.45, n: 10 }).esfera(0.2, LATON, { y: alto + 0.08, n: 8 }); for (const k of [0.3, 0.52]) m.cil(0.3, 0.3, 0.3, SOGA, { y: alto * k, n: 8 });
    m.cil(0.5, 0.86, 0.5, TABLA, { y: alto * cofa, n: 10 }).cil(0.92, 0.92, 0.1, LONA, { y: alto * cofa + 0.28, n: 10 });
    for (const s of [-1, 1]) { for (const k of [-0.5, 0.5]) m.tubo([[s * 0.5, alto * cofa - 0.2, k * 0.4], [s * obenque, 0.3, k]], 0.05, SOGA, { n: 4, tramos: 1, tapas: false }); for (let i = 1; i < 6; i++) { const t = i / 6; m.caja(0.05, 0.05, mezcla(0.4, 1, t), SOGA, { x: s * mezcla(0.5, obenque, t), y: mezcla(alto * cofa - 0.2, 0.3, t) }); } }
    if (verga) { m.cil(0.09, 0.09, verga, ROBLE, { y: alto * 0.88, z: 0.22, rz: Math.PI / 2, n: 6 }).cil(0.26, 0.26, verga * 0.84, tono, { y: alto * 0.88 - 0.24, z: 0.26, rz: Math.PI / 2, n: 8 }); for (let i = 0; i < 5; i++) m.cil(0.29, 0.29, 0.1, SOGA, { x: (i / 4 - 0.5) * verga * 0.76, y: alto * 0.88 - 0.24, z: 0.26, rz: Math.PI / 2, n: 8 }); }
  });
  return [x, y + alto, z];
}
const noray = (m, x, z, s = 1) => { m.torno([[0.4, -0.1], [0.3, 0.06], [0.21, 0.2], [0.19, 0.46], [0.36, 0.54], [0.37, 0.64], [0.24, 0.76], [0, 0.79]], TURQO, { x, y: PISO, z, s, n: 12 }); for (const k of [0.24, 0.37]) m.pon(new T.TorusGeometry(0.25 * s, 0.075 * s, 5, 12).rotateX(Math.PI / 2 + (k > 0.3 ? 0.12 : -0.1)), SOGA, { x, y: PISO + k * s, z }); };
/** Lo que está por subir a bordo: dos cajas de tablas y un barril al otro lado de la maceta, donde nadie se para (una caja de metro y medio le tapa los pies a quien esté hasta siete metros detrás), y un rollo de cabo. */
function carga(m, x, z) {
  const caja = (s, o, c) => m.en(o, () => { m.bloque(s, s * 0.86, s, c, { y: s * 0.43, r: 0.03 }); for (const k of [0.09, 0.77]) m.bloque(s + 0.05, s * 0.12, s + 0.05, TABLAO, { y: s * k, r: 0.02 }); for (const a of [-1, 1]) for (const b of [-1, 1]) m.caja(s * 0.12, s * 0.8, s * 0.12, TABLAO, { x: a * s * 0.47, y: s * 0.43, z: b * s * 0.47 }); });
  caja(1.15, { x, y: PISO, z, ry: 0.2 }, TABLA); caja(0.78, { x: x + 0.06, y: PISO + 0.99, z: z - 0.05, ry: -0.25 }, '#d8a878');
  m.en({ x: x + 1.12, y: PISO, z: z - 0.34 }, () => { m.torno([[0, 0], [0.4, 0], [0.5, 0.36], [0.53, 0.62], [0.5, 0.88], [0.4, 1.22], [0.34, 1.22], [0.34, 1.17], [0, 1.17]], (px, py, pz) => (Math.floor(Math.atan2(pz, px) * 2.6 + 20) % 2 ? TABLA : '#b9774a'), { n: 16 }); for (const [y, r] of [[0.24, 0.475], [0.98, 0.475]]) m.torno([[r - 0.03, -0.05], [r + 0.035, -0.05], [r + 0.035, 0.05], [r - 0.03, 0.05]], TURQO, { y, n: 16 }); });
  for (let i = 0; i < 4; i++) m.pon(new T.TorusGeometry(0.44 - (i % 2) * 0.05, 0.085, 6, 20).rotateX(Math.PI / 2), i % 2 ? '#d9b27a' : SOGA, { x: -25.4, y: PISO + 0.08 + i * 0.13, z: 108.4 });
}
const PORTALES = [];
/** La torre de amarre, al lado del andén: se sube por dentro y arriba espera el barco. */
export const LONAS = { puerto: null };
export const TORRE = { x: -57.2, z: 41.4, y: 12.5 }, BARCO = { x: -49.2, y: 12.8, z: 41.8, s: 0.9 }, BOTE = { x: -31.6, y: 12.6, z: 57.6, palo: [-34.6, 59.4, 8.4] };
const FANALES = [[4.1, 1.45], [-3.9, 2.35]]; // a proa y a popa, en medidas del barco
function torreDeAmarre(m, v, hal) {
  const { x, z, y: Y } = TORRE, y0 = altura(x, z) - 0.6, H = Y - y0; m.en({ x, y: y0, z }, () => v.en({ x, y: y0, z }, () => {
    const a = (y) => mezcla(1.75, 1.1, y / H); for (const i of [-1, 1]) for (const k of [-1, 1]) m.tubo([[i * a(0), 0, k * a(0)], [i * a(H), H, k * a(H)]], 0.17, ROBLE, { n: 6, tramos: 1 });
    for (let p = 0; p < 2; p++) { const b = (p * H) / 2, c = ((p + 1) * H) / 2; for (let l = 0; l < 4; l++) m.en({ ry: (l * Math.PI) / 2 }, () => m.tubo([[-a(b), b, a(b)], [a(c), c, a(c)]], 0.08, TABLA, { n: 4, tramos: 1 }).caja(2 * a(c), 0.14, 0.14, TABLAO, { y: c, z: a(c) })); }
    // La escalera, de lado a lado por dentro.
    for (let i = 0; i < 16; i++) { const p = Math.floor((i / 16) * 2), t = ((i / 16) * 2) % 1, q = p % 2 ? 1 - t : t; m.caja(0.42, 0.08, 1, LONA, { x: mezcla(-1.05, 1.05, q), y: ((i + 0.5) / 16) * H, z: p % 2 ? 0.4 : -0.4 }); }
    m.bloque(3.9, 0.26, 3.4, TABLAO, { y: H, r: 0.05 }); for (let i = 0; i < 8; i++) m.bloque(0.45, 0.08, 3.4, i % 2 ? '#d8b083' : '#c79a6a', { x: -1.72 + i * 0.49, y: H + 0.15, r: 0.02 });
    for (const [p, q] of [[[-1.85, 1.6], [1.85, 1.6]], [[-1.85, -1.6], [1.85, -1.6]], [[-1.85, -1.6], [-1.85, 1.6]]]) { for (let i = 0; i <= 4; i++) m.cil(0.07, 0.07, 0.95, LONA, { x: mezcla(p[0], q[0], i / 4), y: H + 0.6, z: mezcla(p[1], q[1], i / 4), n: 6 }); for (const k of [0.62, 1.02]) m.tubo([[p[0], H + k, p[1]], [(p[0] + q[0]) / 2, H + k - 0.07, (p[1] + q[1]) / 2], [q[0], H + k, q[1]]], 0.045, SOGA, { n: 4, tramos: 4 }); }
    m.cil(0.16, 0.1, 2.6, [ROBLE, TABLA], { x: -1.5, y: H + 1.3, z: -1.3, n: 7 }).esfera(0.18, LATON, { x: -1.5, y: H + 2.65, z: -1.3, n: 8 });
    m.cil(0.26, 0.3, 0.1, CORAL, { x: 1.7, y: H + 1.35, z: 1.45, n: 9 }).cil(0.32, 0.07, 0.26, CORAL, { x: 1.7, y: H + 1.98, z: 1.45, n: 9 }).cil(0.07, 0.07, 1.2, ROBLE, { x: 1.7, y: H + 0.7, z: 1.45, n: 6 }); v.cil(0.2, 0.2, 0.46, '#fff3d0', { x: 1.7, y: H + 1.62, z: 1.45, n: 9 });
  })); hal.push([x + 1.7, Y + 1.62, z + 1.45, 2.6], ...FANALES.map(([a, b]) => [BARCO.x + a * BARCO.s, BARCO.y + b * BARCO.s, BARCO.z + 0.3, 2.8]));
  // El poste de la amarra de proa.
  m.cil(0.3, 0.24, 1.3, ROBLE, { x: -41.4, y: altura(-41.4, 44) + 0.4, z: 44, n: 8 }).cil(0.32, 0.32, 0.14, LATON, { x: -41.4, y: altura(-41.4, 44) + 1.05, z: 44, n: 8 });
}
/** Lo que se mueve con el aire, en una sola malla: el barco y el bote amarrados, las velas puestas a secar, la manga de viento y los gallardetes. dato: qué hace, cuánto, a qué compás y cuánto se enciende de noche. */
function aire() {
  const partes = [], junto = (f, dato) => { const m = new Modelo(); f(m); const g = m.geometria(), p = g.attributes.position, d = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i++) d.set(dato(p.getX(i), p.getY(i), p.getZ(i)), i * 4); g.setAttribute('dato', new T.BufferAttribute(d, 4)); partes.push(g); };
  const globoLargo = (m, R, L, tonos, y) => { const P = [[0, -1], [0.34, -0.95], [0.66, -0.78], [0.9, -0.46], [1, -0.05], [0.95, 0.38], [0.76, 0.72], [0.42, 0.93], [0, 1]], n = 12; for (let i = 0; i < n; i++) m.pon(new T.LatheGeometry(P.map(([a, b]) => new T.Vector2(a * R, b * L)), 1, (i / n) * 6.2832, 6.2832 / n).rotateZ(-Math.PI / 2), tonos[i % tonos.length], { y }); };
  // El barco del puerto.
  junto((m) => m.en({ x: BARCO.x, y: BARCO.y, z: BARCO.z, s: BARCO.s }, () => {
    m.en({ rx: Math.PI }, () => casco(m, 4.6, 1.75, 2.1, CORAL, CORALO, 1, { cubierta: '#d8b083', banda: LONA, timon: false }));
    for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const t = -0.9 + i * 0.23; m.cil(0.05, 0.05, 0.62, LONA, { x: t * 4.6, y: 0.3, z: s * manga(t, 1.75) * 0.96, n: 5 }); } for (const s of [-1, 1]) m.tubo(Array.from({ length: 9 }, (_, i) => { const t = -0.92 + i * 0.232; return [t * 4.6, 0.6, s * manga(t, 1.75) * 0.96]; }), 0.05, SOGA, { n: 4, tramos: 14 });
    // La camareta de popa, el timón y el farol de proa.
    m.bloque(2.1, 1.15, 1.9, LONA, { x: -2.6, y: 0.58, r: 0.06 }).bloque(2.2, 0.2, 2, TURQ, { x: -2.6, y: 0.12, r: 0.04 }).cil(1.12, 1.12, 2.3, TURQ, { x: -2.6, y: 1.05, rz: Math.PI / 2, sx: 0.42, n: 12 }); for (const k of [-0.5, 0.5]) m.pon(new T.TorusGeometry(0.22, 0.06, 5, 12), LATON, { x: -2.6 + k, y: 0.66, z: 0.97 }).cil(0.2, 0.2, 0.05, '#ffe2a0', { x: -2.6 + k, y: 0.66, z: 0.96, rx: Math.PI / 2, n: 10 });
    m.pon(new T.TorusGeometry(0.36, 0.05, 5, 14).rotateY(Math.PI / 2), ROBLE, { x: -1, y: 0.85 }).cil(0.08, 0.08, 0.8, ROBLE, { x: -1, y: 0.4, n: 6 }).cil(0.1, 0.05, 2, ROBLE, { x: 5.6, y: 0.36, rz: -1.3, n: 6 });
    globoLargo(m, 2.55, 6.6, [TURQ, LONA, TURQ, LONA, TURQ, SOL].map((c, i) => `#${(parseInt(c.slice(1), 16) + 21 + i).toString(16).padStart(6, '0')}`), 5.7); // con su seña: en las fiestas cambian (cielo-a-fiestas.js)
    for (const t of [-0.52, -0.05, 0.46]) m.pon(new T.TorusGeometry(2.58 * [0.88, 1, 0.92][Math.round((t + 0.52) * 2)], 0.06, 4, 20).rotateY(Math.PI / 2), SOGA, { x: t * 6.6, y: 5.7 });
    for (const [a, b] of [[-3.6, -3.4], [-1.2, -0.35], [1.2, -0.35], [3.4, 3.05]]) for (const s of [-1, 1]) m.tubo([[a, 0.5, s * 1.45], [b, 4.4, s * 2.1]], 0.05, SOGA, { n: 4, tramos: 1, tapas: false });
    for (const g of [0, 1, -1]) m.en({ x: -5.2, y: 5.7, rx: g * 1.9 }, () => m.placa(new T.Shape([[0.9, 1.1], [-0.3, 2.7], [-1.7, 2.7], [-1.4, 0.4], [-0.6, 0.3]].map(([a, b]) => new T.Vector2(a, b))), 0.12, CORAL, { z: -0.06, bisel: 0.02 }));
  }), (x, y) => { const X = (x - BARCO.x) / BARCO.s, Y = (y - BARCO.y) / BARCO.s; return [1.2, 0.34, 0, Y > 2.9 ? 0.5 : 0.1 + 0.8 * Math.max(...FANALES.map(([a, b]) => Math.exp(-((X - a) ** 2 + (Y - b) ** 2) / 1.6)))]; });
  // Sus dos fanales, a proa y a popa. La luz se mece con él.
  junto((m) => { for (const [a, b] of FANALES) m.en({ x: BARCO.x + a * BARCO.s, y: BARCO.y + b * BARCO.s, z: BARCO.z }, () => m.cil(0.2, 0.2, 0.42, '#ffe2a0', { n: 8 })); }, () => [1.2, 0.34, 0, 1.6]);
  junto((m) => { for (const [a, b] of FANALES) m.en({ x: BARCO.x + a * BARCO.s, y: BARCO.y + b * BARCO.s, z: BARCO.z }, () => m.cil(0.27, 0.27, 0.09, LATON, { y: -0.24, n: 8 }).cil(0.3, 0.06, 0.24, LATON, { y: 0.32, n: 8 }).cil(0.06, 0.06, b, ROBLE, { y: -0.25 - b * 0.45, n: 5 })); }, () => [1.2, 0.34, 0, 0.5]);
  // La pasarela: quieta en la torre y suelta sobre la cubierta, así que sube y baja con el barco.
  { const a = [TORRE.x + 1.6, TORRE.y + 0.22], b = [BARCO.x - 3.6, BARCO.y + 0.16], L = b[0] - a[0], g = Math.atan2(b[1] - a[1], L); junto((m) => m.en({ x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z: BARCO.z, rz: g }, () => { m.caja(L, 0.09, 0.95, '#d8b083'); for (let i = 0; i < 6; i++) m.caja(0.1, 0.06, 0.95, TABLAO, { x: (i / 5 - 0.5) * L * 0.86, y: 0.07 }); }), (x) => [1, 0.34 * Math.max(0, Math.min(1, (x - a[0]) / L)), 0, 0.2]); }
  // El bote, amarrado al palo de las casas de atrás.
  junto((m) => m.en({ x: BOTE.x, y: BOTE.y, z: BOTE.z, ry: 0.3 }, () => {
    m.en({ rx: Math.PI }, () => casco(m, 1.9, 0.85, 1, TURQ, TURQO, 1, { filas: 4, cubierta: '#d8b083', timon: false })); m.en({ y: 3.5 }, () => gajos(m, [[0.3, -1.75], [0.95, -1.1], [1.5, -0.1], [1.5, 0.7], [1.05, 1.4], [0.4, 1.72], [0, 1.76]], 12, [CORAL, LONA, SOL, LONA], 0)); m.pon(new T.TorusGeometry(0.32, 0.07, 5, 12).rotateX(Math.PI / 2), CORALO, { y: 1.74 });
    for (const [a, b] of [[-1.3, -0.5], [-1.3, 0.5], [1.2, -0.45], [1.2, 0.45]]) m.tubo([[a, 0.05, b], [a * 0.22, 1.76, b * 0.5]], 0.035, SOGA, { n: 4, tramos: 1, tapas: false });
  }), (x, y) => [1, 0.26, 2.1, y > BOTE.y + 1.6 ? 0.75 : 0]);
  // Sus amarras: sueltas en el palo y firmes en la borda.
  const [px, pz, ph] = BOTE.palo, py = altura(px, pz) - 0.4 + ph * 0.94; for (const [a, b, cae, fase, q] of [[[px, py, pz], [BOTE.x - 1.5, BOTE.y, BOTE.z + 0.4], 0.35, 2.1, 0.26], [[TORRE.x - 1.5, TORRE.y + 2.4, TORRE.z - 1.3], [BARCO.x - 3.9, BARCO.y + 0.4, BARCO.z], 0.3, 0, 0.34], [[-41.4, altura(-41.4, 44) + 0.7, 44], [BARCO.x + 4.1, BARCO.y - 0.1, BARCO.z], 0.3, 0, 0.34]]) junto((m) => m.tubo(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - cae * 4 * t * (1 - t), mezcla(a[2], b[2], t)]; }), 0.06, SOGA, { n: 4, tramos: 12 }), (x) => [1, q * Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))), fase, 0]);
  // Las velas puestas a secar, entre sus palos.
  for (const [a, b, h, c, fase] of TENDIDAS) junto((m) => { const n = 9, W = Math.hypot(b[0] - a[0], b[2] - a[2]), g = -Math.atan2(b[2] - a[2], b[0] - a[0]); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, y = mezcla(a[1], b[1], t) - 0.5 * 4 * t * (1 - t); m.pon(new T.PlaneGeometry(W / n + 0.01, h * (0.72 + 0.28 * t), 1, 4).translate(0, (-h * (0.72 + 0.28 * t)) / 2, 0), i % 2 ? LONA : c, { x: mezcla(a[0], b[0], t), y, z: mezcla(a[2], b[2], t), ry: g }); } m.tubo(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - 0.5 * 4 * t * (1 - t) + 0.04, mezcla(a[2], b[2], t)]; }), 0.05, SOGA, { n: 4, tramos: 10 }); }, (x, y) => { const t = (x - a[0]) / (b[0] - a[0]); return [-1, Math.max(0, mezcla(a[1], b[1], t) - 0.5 * 4 * t * (1 - t) - y), fase, 0.12]; });
  // La lona del andén de la torre: se tiende cuando llueve, para quien espera el barco.
  { const q = [TORRE.x - 0.3, TORRE.y + 0.1, TORRE.z, 3.5, 3.6, 4.2, 0.8]; junto((m) => lonita(m, ...q, CORAL), (_x, y, z) => [3, y - q[1] - q[5], z - q[2] + q[4] / 2, 0.12]); junto((m) => palosDeLona(m, ...q), (_x, y) => [4, y - q[1] + 0.5, 0, 0]); }
  // La manga de viento de la torre y los gallardetes de los palos.
  junto((m) => m.en({ x: MANGA[0], y: MANGA[1], z: MANGA[2] }, () => { for (let i = 0; i < 5; i++) { const r = (k) => mezcla(0.46, 0.2, k / 5); m.pon(new T.CylinderGeometry(r(i), r(i + 1), 0.48, 10, 1, true).rotateZ(Math.PI / 2), i % 2 ? LONA : CORAL, { x: 0.42 + i * 0.46, y: -0.05 * i * i }); } }), (x) => [0, 0.09 * Math.max(0, x - MANGA[0] - 0.4), 0.4, 0.15]);
  for (const [x, y, z, c, l] of GALLARDETES) junto((m) => m.pon(new T.PlaneGeometry(l, 0.62, 8, 1).translate(l / 2, 0, 0), c, { x: x + 0.14, y: y - 0.35, z }), (q) => [2, (q - x) / l, x, 0.2]);
  const p = new T.Mesh(mergeGeometries(partes), mate({ side: T.DoubleSide }, { cabezaV: `attribute vec4 dato; varying float vLuz, vFarol; uniform float uReloj, uCalla, uPaseo, uLona;${TRAS.v}`, color: TRAS.c, cabeza: 'varying vec4 vTras; varying float vLuz, vFarol; uniform float uReloj, uGala;',
    vertice: `${TRAS.p} vFarol = step(.49, dato.w)*step(dato.w, .51); vLuz = dato.w*(dato.x > .5 && dato.x < 1.5 && dato.w > .49 && dato.w < .51 ? mix(.12, 1.7, clamp(.42 - .8*normal.y, 0., 1.)) : 1.); if (dato.x < -.5) { float g = .93*smoothstep(0., .5, uLona); transformed += normal*(sin(uReloj*1.5 + dato.z + position.x*.5 + position.y*.35)*.65 + sin(uReloj*2.6 + dato.z*2. + position.y*.8)*.35)*.05*max(0., dato.y - .4)*(1. - g)*(1. - .7*uCalla); transformed.y += dato.y*g; } else if (dato.x > 2.5) ${DE_LLUVIA} else if (dato.x < .5) transformed += normal*(sin(uReloj*1.5 + dato.z + position.x*.5 + position.y*.35)*.65 + sin(uReloj*2.6 + dato.z*2. + position.y*.8)*.35)*dato.y*(1. - .7*uCalla); else if (dato.x < 1.5) transformed.y += step(2., dato.z)*uPaseo*dato.y/.26 + sin(uReloj*.62 + dato.z)*dato.y*(1. - .75*uCalla) + step(1.1, dato.x)*(1. - .75*uCalla)*(position.x - ${BARCO.x.toFixed(1)})*.014*sin(uReloj*.47 + 1.); else { transformed.y += sin(uReloj*2.4 - dato.y*5. + dato.z)*.22*dato.y; transformed.z += cos(uReloj*2.4 - dato.y*5. + dato.z)*.16*dato.y; }`,
    brillo: 'outgoingLight += diffuseColor.rgb*vec3(1.1,.78,.5)*uNoche*vLuz; outgoingLight += diffuseColor.rgb*vec3(1.05,.72,.42)*uNoche*vFarol*uGala*(.78 + .16*sin(uReloj*.8));' })); p.receiveShadow = true; LONAS.puerto = p; return p;
}
const TENDIDAS = [[[34.4, 13.3, 60.4], [38.4, 13.1, 61], 2.8, CORAL, 0], [[38.4, 13.1, 61], [42.2, 13.4, 61.4], 2.5, TURQ, 1.7]], GALLARDETES = [], MANGA = [0, 0, 0];
/** Los palos y lo demás que va quieto. */
function puertoQuieto(m, v, hal) {
  GALLARDETES.length = 0; PORTALES.splice(0, Math.max(0, PORTALES.length - 10)); // si el pueblo se arma otra vez, solo las de esta vez
  const alza = (q, c, l = 2.6) => GALLARDETES.push([...q, c, l]);
  { const [x, y, z] = palo(m, ...BOTE.palo, { verga: 0 }); MANGA.splice(0, 3, x + 0.1, y - 0.5, z); } alza(palo(m, -26.2, 61.2, 8.6, { verga: 4, tono: '#f2a18d' }), TURQ);
  for (const [i, [a, b]] of TENDIDAS.entries()) for (const q of i ? [b] : [a, b]) { const y = altura(q[0], q[2]) - 0.4; m.cil(0.2, 0.12, q[1] - y + 0.5, [ROBLE, TABLA], { x: q[0], y: (q[1] + y + 0.5) / 2, z: q[2], n: 7 }).esfera(0.17, LATON, { x: q[0], y: q[1] + 0.55, z: q[2], n: 7 }); }
  torreDeAmarre(m, v, hal);
  // El borde de la cubierta: los norays, con un cabo que cuelga de uno a otro. Donde se echa el perro queda el paso abierto.
  const N = [[-24, 109.9], [-27.8, 111.3], [-31.7, 112.7], [-36, 113.35], [-40.3, 113.9], [-44.7, 114.4], [-49.2, 114.65]]; for (const [x, z] of N) noray(m, x, z, 1.55);
  for (let i = 1; i < N.length; i++) { if (i === 2) continue; const [a, b] = [N[i - 1], N[i]]; m.tubo(Array.from({ length: 11 }, (_, k) => { const t = k / 10; return [mezcla(a[0], b[0], t), PISO + 0.62 - 0.42 * 4 * t * (1 - t), mezcla(a[1], b[1], t) + 0.05]; }), 0.085, SOGA, { n: 6, tramos: 18 }); }
  carga(m, -18.9, 108.3);
  // La luz de cada puerta de atrás, debajo del alero.
  for (const [x, y, z, ry] of PORTALES) { hal.push([x, y, z + 0.35, 3.4]); for (const s of [-1.6, 1.6]) hal.push([x + s * Math.cos(ry), y - 0.45, z + 0.3 - s * Math.sin(ry), 1.7]); }
}
