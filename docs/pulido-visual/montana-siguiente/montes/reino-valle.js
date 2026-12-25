// ── El pueblo del reino. Este texto entra en pueblo.js: la misma planta, las mismas puertas y los mismos vecinos, con la piedra, los techos y las telas de arriba. ──
const RP = ['#d9ceb4', '#c6b999', '#e6dcc4', '#b3a88e'], ANILES = ['#2c4796', '#35539f', '#27408a', '#3f5fae', '#304c98'], ORO_R = '#e2ad45', VIGA = '#6b4a33';
/** Una piedra vista de lejos: tapa, cuatro costados en talud y nada más. Diez triángulos; un bloque lleva ciento ocho. */
const SILLARES = new Map();
export function sillar(m, w, h, d, c, o = {}) {
  const k = `${w.toFixed(2)},${h.toFixed(2)},${d.toFixed(2)}`; let g = SILLARES.get(k); if (!g) { const r = Math.min(o.r ?? 0.05, w * 0.3, d * 0.3), a = w / 2, b = d / 2, y = h / 2, p = [], q = [[-a, b], [a, b], [a, -b], [-a, -b]], i = [[-a + r, b], [a - r, b], [a - r, -b + r], [-a + r, -b + r]];
    const cara = (...v) => { for (const j of [0, 1, 2, 0, 2, 3]) p.push(...v[j]); }; cara(...i.map(([x, z]) => [x, y, z])); for (let j = 0; j < 4; j++) { const n = (j + 1) % 4; cara([q[j][0], -y, q[j][1]], [q[n][0], -y, q[n][1]], [i[n][0], y, i[n][1]], [i[j][0], y, i[j][1]]); }
    g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); SILLARES.set(k, g); }
  return m.pon(g, c, o);
}
/** El pendón del reino: una tela añil con su filo y su rombo dorado, la insignia que ya lleva «Tú» en la gorra. */
export function pendon(m, x, y, z, w = 0.6, h = 1.5, ry = 0) {
  const f = (a, b, p) => new T.Shape([[-a / 2, 0], [a / 2, 0], [a / 2, -b], [0, -b + p], [-a / 2, -b]].map((q) => new T.Vector2(...q)));
  m.en({ x, y, z, ry }, () => {
    m.cil(0.035, 0.035, w + 0.24, '#8a5a34', { rz: Math.PI / 2, n: 6 }).esfera(0.07, ORO_R, { x: w / 2 + 0.14, n: 7 }).esfera(0.07, ORO_R, { x: -w / 2 - 0.14, n: 7 });
    m.placa(f(w, h, w * 0.32), 0.03, ORO_R, { z: -0.015, bisel: 0.001 }).placa(f(w * 0.84, h - w * 0.12, w * 0.3), 0.03, '#2c4796', { z: 0.012, bisel: 0.001 });
    m.pon(new T.CircleGeometry(w * 0.24, 4), ORO_R, { y: -h * 0.42, z: 0.05, sy: 1.25 });
  });
}
/** Una fila de banderines entre dos puntos: triángulos añil, crema y vino. */
export function banderola(m, a, b, cae, n) { for (let i = 1; i < n; i++) { const t = i / n, q = [0, 1, 2].map((k) => mezcla(a[k], b[k], t)); m.pon(new T.CircleGeometry(0.2, 3).rotateZ(-Math.PI / 2), ['#2c4796', '#f3e6c8', '#8a2f45', ORO_R][i % 4], { x: q[0], y: q[1] - cae * 4 * t * (1 - t) - 0.14, z: q[2] + 0.02, sy: 1.5, ry: -Math.atan2(b[2] - a[2], b[0] - a[0]) }); } }
/** Un mojón de piedra con su punta añil y su luz: marcan dónde empieza el camino del reino. */
export function mojon(m, v, hal, x, z, alto = 2.5) {
  const y = altura(x, z) - 0.1; m.en({ x, y, z }, () => { m.bloque(0.95, 0.4, 0.95, RP[1], { y: 0.2, r: 0.06 }).bloque(0.72, alto, 0.72, RP[0], { y: alto / 2 + 0.3, r: 0.06 }).bloque(0.95, 0.2, 0.95, RP[2], { y: alto + 0.36, r: 0.05 }).pon(new T.ConeGeometry(0.62, 0.95, 4, 1).rotateY(Math.PI / 4), ANILES[1], { y: alto + 0.94 }).esfera(0.1, ORO_R, { y: alto + 1.46, n: 8 }).pon(new T.CircleGeometry(0.17, 4), ORO_R, { y: 1.1, z: 0.37, sy: 1.25 }); });
  v.caja(0.34, 0.5, 0.06, '#fff0c4', { x, y: y + alto - 0.2, z: z + 0.36 }); hal.push([x, y + alto - 0.2, z + 0.5, 2]);
}
/*VESTIDO*/
/** Un faldón de pizarra: cada laja es una cara apenas levantada, con su canto. Ocho triángulos donde la teja lleva veinticuatro. */
const PIZARRAS = [['#ffffff', 0], ['#c9d2e6', 0.35], ['#8fc0c9', 0.4], ['#d3b8e0', 0.3]].map(([c, k]) => [new T.Color(c), k]);
function lajas(w, largo, alto, az, tono = 0) {
  const cols = Math.round(w / (obra.detalle < 1 ? 0.8 : 0.54)), L = Math.hypot(largo, alto), filas = Math.max(3, Math.round(L / (obra.detalle < 1 ? 0.85 : 0.6))), ny = largo / L, nz = alto / L, pos = [], col = [], c = new T.Color();
  for (let f = 0; f < filas; f++) for (let k = -1; k < cols; k++) {
    c.set(ANILES[Math.floor(az() * 5)]).lerp(PIZARRAS[tono][0], PIZARRAS[tono][1]).multiplyScalar(0.86 + az() * 0.26);
    const u0 = f / filas, u1 = Math.min(1 + 0.05 / filas, (f + 1.06) / filas), d = f % 2 ? 0.5 : 0, x0 = Math.max(-w / 2, -w / 2 + ((k + d) * w) / cols + 0.012), x1 = Math.min(w / 2, -w / 2 + ((k + 1 + d) * w) / cols - 0.012); if (x1 - x0 < 0.03) continue;
    const p = (x, u, q) => [x, alto * (1 - u) + ny * q, largo * u + nz * q], A = p(x0, u0, 0.02), B = p(x1, u0, 0.02), C = p(x1, u1, 0.1), D = p(x0, u1, 0.1), E = p(x0, u1, 0), F = p(x1, u1, 0);
    pos.push(...D, ...C, ...B, ...D, ...B, ...A, ...E, ...F, ...C, ...E, ...C, ...D); for (let i = 0; i < 6; i++) c.toArray(col, col.length); c.multiplyScalar(0.5); for (let i = 0; i < 6; i++) c.toArray(col, col.length);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return { g, col };
}
/** El tejado del reino: el mismo sitio y el mismo alero, más empinado, de pizarra añil, con su cumbrera y dos remates dorados. */
export function tejado(m, w, d, alto, { a = 0.42, semi = 1 } = {}) {
  alto *= 1.5; const az = semilla(semi * 97 + 5), largo = d / 2 + a, H = alto * (largo / (d / 2)), baja = -(H - alto), W = w + a * 1.5;
  for (const s of [1, -1]) {
    const { g, col } = lajas(W, largo, H, az, semi % 4), an = Math.atan2(H, largo), L = Math.hypot(largo, H); m.en({ y: baja + 0.06, ry: s > 0 ? 0 : Math.PI }, () => m.pon(g, new Float32Array(col)));
    m.en({ y: baja, ry: s > 0 ? 0 : Math.PI }, () => { m.caja(W, 0.12, L + 0.02, '#5a4636', { y: H / 2 - 0.02, z: largo / 2, rx: an }); for (const x of [-1, 1]) m.bloque(0.2, 0.26, L + 0.16, VIGA, { x: (x * (W + 0.1)) / 2, y: H / 2 + 0.04, z: largo / 2, rx: an, r: 0.05 }); });
  }
  m.caja(W + 0.1, 0.2, 0.26, '#223873', { y: baja + H + 0.1 }); for (const s of [-1, 1]) m.pon(new T.ConeGeometry(0.13, 0.62, 6), ORO_R, { x: (s * W) / 2, y: baja + H + 0.5 }).esfera(0.13, ORO_R, { x: (s * W) / 2, y: baja + H + 0.2, n: 7 });
}
/** Una puerta de arco con su cerco de dovelas: las mismas seis partes que espera quien la pinta del color de cada vecino. */
function cercoDePuerta(m, x, z, w, h) { const r = w / 2 + 0.14, n = 7; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) sillar(m, 0.34 - (i % 2) * 0.08, (h - r) / 3 - 0.03, 0.2, RP[(i + (s > 0 ? 1 : 0)) % 4], { x: x + s * (r + 0.1), y: ((i + 0.5) * (h - r)) / 3, z: z + 0.06, r: 0.03 }); for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * Math.PI; sillar(m, 0.3, i === 3 ? 0.44 : 0.32, 0.22, i === 3 ? RP[2] : RP[i % 2], { x: x + Math.cos(a) * (r + 0.1), y: h - r + Math.sin(a) * (r + 0.1), z: z + 0.07, rz: a - Math.PI / 2, r: 0.03 }); } }
function casa(m, v, o) {
  const { x, z, ry = 0, w = 5.4, d = 4.6, h = 2.75, alto = 1.95, color, semi = 1, puertaEn = 0, pc = MAD, postigos, flores = true, chimenea, vidrios = [-1, 1], extra, vive } = o;
  const az = semilla(semi * 31 + 7), y = o.y ?? altura(x, z + (d / 2) * Math.cos(ry)) + 0.02, cal = mezclaColor(color, '#f4ead2', 0.42), lado = mezclaColor(cal, '#6b5a6e', 0.16), Z = d / 2, H2 = alto * 1.5;
  m.en({ x, y, z, ry }, () => v.en({ x, y, z, ry }, () => {
    m.caja(w + 0.16, 1.6, d + 0.16, '#978c78', { y: -0.72 }).pon(bloqueCasa(w, h, d), (px) => (Math.abs(px) > w / 2 - 0.02 ? lado : cal), { y: h / 2 }).caja(w + 0.12, 1.02, d + 0.12, RP[1], { y: 0.5 });
    // La piedra de abajo, sillar a sillar solo donde se ve; las vigas, arriba.
    for (let f = 0; f < 2; f++) for (let i = 0; i < 7; i++) { const a = w / 7, cx = -w / 2 + (i + 0.5 + (f ? 0.25 : -0.05)) * a; if (Math.abs(cx - puertaEn) < 0.85 || Math.abs(cx) > w / 2 - 0.2) continue; sillar(m, a * 0.88, 0.42, 0.1, RP[Math.floor(az() * 4)], { x: cx, y: 0.27 + f * 0.47, z: Z + 0.07, r: 0.04 }); }
    for (const s of [-1, 1]) sillar(m, 0.22, h - 1, 0.2, VIGA, { x: s * (w / 2 - 0.08), y: 1 + (h - 1) / 2, z: Z - 0.02, r: 0.04 }); m.bloque(w + 0.1, 0.18, 0.16, VIGA, { y: 1.06, z: Z + 0.02, r: 0.03 }).bloque(w + 0.1, 0.2, 0.18, VIGA, { y: h - 0.14, z: Z + 0.02, r: 0.03 });
    for (const s of [-1, 1]) {
      m.pon(prisma(d, H2, 0.02), lado, { x: (s * (w - 0.02)) / 2, y: h - 0.001, ry: Math.PI / 2 }).bloque(0.14, 0.2, d, VIGA, { x: s * (w / 2 + 0.02), y: h, r: 0.03 }).bloque(0.14, H2 * 0.92, 0.2, VIGA, { x: s * (w / 2 + 0.02), y: h + H2 * 0.45, r: 0.03 });
      for (const k of [-1, 1]) sillar(m, 0.12, H2 * 0.62, 0.16, VIGA, { x: s * (w / 2 + 0.02), y: h + H2 * 0.28, z: k * d * 0.19, rx: k * 0.62, r: 0.03 });
      ventana(m, v, s * (w / 2 + 0.01), 1.75, 0, 0.8, 0.9, VIGA, { ry: (s * Math.PI) / 2 });
    }
    m.en({ y: h - 0.02 }, () => tejado(m, w, d, alto, { semi }));
    const punto = (px, py, pz) => new T.Vector3(px, py, pz).applyMatrix4(m.m).toArray(), za = d / 2 + 0.62;
    ALEROS.push([punto(-w / 2 - 0.4, h - 0.46, za), punto(w / 2 + 0.4, h - 0.46, za)]); PUERTAS.push([...punto(puertaEn, 1.42, d / 2 + 0.2), ry]);
    const de = m.partes.length; puerta(m, puertaEn, Z, 0.95, 1.95, pc, { enArco: true, marco: '#8f7452' }); if (vive) VIVEN[vive] = { partes: [0, 1, 2, 3, 4, 5].map((i) => [de + i, 0]), en: punto(puertaEn, 1.1, d / 2 + 0.1) };
    cercoDePuerta(m, puertaEn, Z, 0.95, 1.98);
    for (const s of vidrios) {
      const vx = puertaEn * 0.2 + s * (w / 2 - 1.05); ventanaArco(m, v, vx, 1.75, Z + 0.01, 0.78, 1.02, VIGA, 0); if (postigos) for (const k of [-1, 1]) postigo(m, vx + k * 0.72, 1.7, Z + 0.05, mezclaColor(color, '#2c3350', 0.35), 0);
      if (flores) { m.bloque(1.2, 0.26, 0.34, '#7a5236', { x: vx, y: 1.0, z: Z + 0.26, r: 0.05 }); mata(m, vx, 1.08, Z + 0.28, 0.6, az, ['#8f7ad0', '#ffffff', '#e2ad45'], 7); }
    }
    // Un hastial al frente, sobre la puerta: da la silueta picuda de las casas de arriba. Donde hay letrero, no.
    if (!extra) { const g = 1.9, u = 2, yy = h + 0.5; m.pon(prisma(g, u, 1.5), cal, { x: puertaEn, y: yy, z: Z - 0.85 }); for (const k of [-1, 1]) m.bloque(Math.hypot(u, g / 2) + 0.42, 0.13, 2, ANILES[(semi + (k > 0 ? 1 : 0)) % 5], { x: puertaEn + k * (g / 4 + 0.1), y: yy + u / 2 + 0.02, z: Z - 0.68, rz: -k * Math.atan2(u, g / 2), r: 0.03 }); ventanaArco(m, v, puertaEn, yy + 0.62, Z - 0.06, 0.5, 0.78, VIGA, 0); m.pon(new T.ConeGeometry(0.09, 0.5, 6), ORO_R, { x: puertaEn, y: yy + u + 0.4, z: Z + 0.2 }); }
    if (chimenea) m.bloque(0.78, 2.6, 0.78, RP[1], { x: chimenea, y: h + H2 - 0.1, z: -0.7, r: 0.06 }).bloque(1, 0.22, 1, RP[2], { x: chimenea, y: h + H2 + 1.2, z: -0.7, r: 0.05 }).cil(0.2, 0.17, 0.3, '#4b3a33', { x: chimenea, y: h + H2 + 1.42, z: -0.7, n: 8 });
    if (!extra && semi % 2) pendon(m, puertaEn + (puertaEn > 0 ? -1 : 1) * 1.02, h - 0.3, Z + 0.22, 0.5, 1.25);
    extra?.({ w, d, h, az });
  }));
}
/** La aguja del campanario: ocho caras de pizarra, cuatro pináculos y la cruz de siempre arriba. */
function aguja(m, R, F) {
  const n = 7; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, r = (t) => R * 1.24 * (1 - t) ** 1.08 + 0.05, g = new T.CylinderGeometry(r(b), r(a) + 0.07, 4.9 / n, 8, 1, true).toNonIndexed(); g.computeVertexNormals(); m.pon(g, ANILES[i % 5], { y: 10.05 + 4.9 * (a + 0.5 / n), ry: Math.PI / 8 }); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) m.bloque(0.42, 0.8, 0.42, RP[2], { x: a * R, y: 10.35, z: b * R, r: 0.05 }).pon(new T.ConeGeometry(0.34, 1, 4, 1).rotateY(Math.PI / 4), ORO_R, { x: a * R, y: 11.2, z: b * R });
  void F;
}
/** Una torre redonda del reino, para las orillas del pueblo. */
function torreon(m, v, x, z, r, h, mira = 0) {
  const y = altura(x, z) - 0.6; m.en({ x, y, z, ry: mira }, () => v.en({ x, y, z, ry: mira }, () => {
    for (let f = 0; f < 6; f++) { const g = new T.CylinderGeometry(r * (1.02 - f * 0.012), r * (1.12 - f * 0.02), h / 6, 12, 1, true); m.pon(g, RP[(f * 2) % 4], { y: (f + 0.5) * (h / 6) }); }
    for (let i = 0; i < 26; i++) { const a = i * 2.4, f = (i * 5) % 12; sillar(m, 0.62, 0.34, 0.12, RP[i % 4], { x: Math.sin(a) * r * 1.03, y: 0.7 + (f / 12) * (h - 1.2), z: Math.cos(a) * r * 1.03, ry: a, r: 0.04 }); }
    m.pon(new T.CylinderGeometry(r * 1.3, r * 1.02, 0.8, 12, 1), RP[2], { y: h + 0.3 }); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; sillar(m, 0.6, 0.7, 0.32, RP[i % 2 ? 0 : 2], { x: Math.sin(a) * r * 1.2, y: h + 1, z: Math.cos(a) * r * 1.2, ry: a, r: 0.05 }); }
    for (let i = 0; i < 6; i++) { const a = i / 6, b = (i + 1) / 6, q = (t) => r * 1.12 * (1 - t) + 0.03, g = new T.CylinderGeometry(q(b), q(a) + 0.09, 0.62, 10, 1, true).toNonIndexed(); g.computeVertexNormals(); m.pon(g, ANILES[i % 5], { y: h + 1.1 + i * 0.6 }); }
    m.pon(new T.ConeGeometry(0.12, 0.7, 6), ORO_R, { y: h + 5 }); ventanaArco(m, v, 0, h * 0.68, r * 1.03, 0.6, 1.2, RP[3], 0); pendon(m, 0, h * 0.5, r * 1.12, 0.8, 1.7);
  }));
}
