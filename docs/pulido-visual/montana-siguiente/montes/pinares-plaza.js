// ── La plaza de los pinares (boceto 56): laja, agua por tronco hueco, faroles de papel, el quiosco de seis lados y la torre del reloj. Se cose al final de pueblo.js. ──
const LACA = '#c4472c', PAPEL = '#ffd991', LAJA = ['#8f8d84', '#a3a095', '#7c7b74', '#b3ae9f'], TABLON = ['#a8764a', '#97683f', '#b98556'], MUSGOS = ['#4f7a34', '#7fa548'];
/** El techo de cuatro lados, con las puntas alzadas. `R`: hasta la esquina del alero; `r0`: si es una falda, por dónde empieza (0 a 1). */
function techoCuatro(m, R, h, { C = TECHO_P, filo = FILO_P, punta = 0.45, r0 = 0, remate = true } = {}) {
  const e = Array.from({ length: 5 }, (_, i) => [Math.sin((i * Math.PI) / 2 + Math.PI / 4), Math.cos((i * Math.PI) / 2 + Math.PI / 4)]), nz = 4, nx = 6;
  const p = (i, s, u) => { const q = r0 + (1 - r0) * u, t = (s + 1) / 2; return [(e[i][0] * (1 - t) + e[i + 1][0] * t) * R * q, h * (1 - u) ** 1.45 + punta * Math.abs(s) ** 3 * u * u, (e[i][1] * (1 - t) + e[i + 1][1] * t) * R * q]; };
  for (let i = 0; i < 4; i++) {
    for (let k = 0; k < nx; k++) { const s0 = (k / nx) * 2 - 1, s1 = ((k + 1) / nx) * 2 - 1, q = [], ix = []; for (let j = 0; j <= nz; j++) q.push(...p(i, s0, j / nz), ...p(i, s1, j / nz)); for (let j = 0; j < nz; j++) { const b = j * 2; ix.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); } m.pon(aro_(q, ix), C[k % 2 ? 0 : 1 + (i % 2)]); }
    m.tubo([-1, -0.6, 0, 0.6, 1].map((s) => p(i, s, 1)), 0.09, filo, { n: 5, tramos: 7 }).tubo([0, 0.35, 0.7, 1].map((u) => { const [x, y, z] = p(i, -1, u); return [x, y + 0.03, z]; }), 0.1, filo, { n: 5, tramos: 5 });
  }
  m.pon(new T.CylinderGeometry(R * 0.97, R * 0.97, 0.06, 4, 1).rotateY(Math.PI / 4), MADERO[2], { y: -0.06 }); if (remate) m.torno([[0.34, 0], [0.16, 0.2], [0.26, 0.48], [0, 1.0]], ORO, { y: h - 0.05, n: 10 });
}
const farolito = (m, v, x, y, z, r = 0.26, cuelga = 0.3) => { if (cuelga) m.cil(0.022, 0.022, cuelga, MADERO[2], { x, y: y + r + cuelga / 2, z, n: 4, abierto: true }); v.esfera(r, PAPEL, { x, y, z, sy: 1.12, n: 10 }); for (const s of [-1, 1]) m.cil(r * 0.5, r * 0.5, r * 0.26, LACA, { x, y: y + s * r * 1.08, z, n: 8 }); };
/** Una planta de maceta: un pinito viejo en su bandeja. */
export function maceta(m, x, y, z, s, az) {
  m.en({ x, y, z, s, ry: az() * 6 }, () => {
    m.bloque(1.05, 0.36, 0.7, '#6d5f86', { y: 0.24, r: 0.07 }).bloque(1.15, 0.1, 0.8, '#7f7198', { y: 0.42, r: 0.04 }).esfera(0.46, MUSGOS, { y: 0.42, sy: 0.3, sz: 0.66, n: 9 }); for (const k of [-1, 1]) m.caja(0.16, 0.1, 0.5, '#574b6c', { x: k * 0.36, y: 0.05 });
    m.tubo([[0.12, 0.44, 0], [-0.1, 0.74, 0.03], [0.1, 1.02, 0], [0.02, 1.3, 0]], (u) => 0.095 - 0.055 * u, '#6b4329', { n: 6, tramos: 8 }).tubo([[0.02, 0.92, 0], [0.42, 1.0, 0.08]], 0.035, '#6b4329', { n: 5, tramos: 2 });
    for (const [a, b, c, r] of [[0.46, 1.06, 0.08, 0.3], [-0.24, 1.14, -0.02, 0.3], [0.04, 1.42, 0, 0.36]]) m.esfera(r, ['#2f6f45', '#7db35a'], { x: a, y: b, z: c, sy: 0.5, n: 9 });
  });
}
/** El farol de la calle: un poste de madera con su techito, y la luz de papel que cuelga. */
export function farol(m, v, x, z, hal) {
  const y = PISO; m.en({ x, y, z }, () => v.en({ x, y, z }, () => {
    m.cil(0.34, 0.27, 0.34, LAJA[1], { y: 0.15, n: 6 }).caja(0.19, 4.5, 0.19, MADERO[0], { y: 2.4 }).caja(0.95, 0.12, 0.14, MADERO[1], { y: 4.78 }); for (const k of [-1, 1]) m.caja(0.09, 0.5, 0.09, MADERO[1], { x: k * 0.2, y: 4.58, rz: k * 0.8 });
    m.en({ y: 4.86 }, () => techoCuatro(m, 0.78, 0.42, { punta: 0.14, remate: false })); m.esfera(0.08, ORO, { y: 5.3, n: 7 }); m.caja(0.62, 0.09, 0.1, MADERO[1], { y: 4.62, z: 0.3, ry: Math.PI / 2 }); farolito(m, v, 0, 4.14, 0.5, 0.3, 0.16);
  })); hal.push([x, y + 4.16, z + 0.5, 3.4]);
}
/** La fuente: el agua llega por un tronco hueco, llena la taza de piedra y de ahí rebosa a la pila. */
function fuente(m, X, Z) {
  const y = PISO, az = semilla(12);
  m.pon(new T.CylinderGeometry(2.62, 2.78, 0.9, 10), [LAJA[2], LAJA[1]], { x: X, y: y + 0.4, z: Z }).torno([[2.62, 0.78], [2.66, 0.94], [2.52, 1.0], [2.24, 0.98], [2.2, 0.82], [2.2, 0.5]], LAJA[3], { x: X, y, z: Z, n: 10 });
  for (const [a, k] of [[0.5, 0.42], [2.1, 0.3], [3.6, 0.46], [4.9, 0.34]]) m.esfera(k, MUSGOS, { x: X + Math.cos(a) * 2.42, y: y + 0.96, z: Z + Math.sin(a) * 2.42, sy: 0.34, ry: -a, sx: 0.7, n: 8 });
  for (const [a, b, c, s, k] of [[0, 0.75, -0.3, 0.95, 1], [-0.75, 0.7, 0.1, 0.62, 3], [0.7, 0.68, 0.05, 0.6, 2], [0.1, 0.7, 0.6, 0.55, 5], [0, 1.3, -0.1, 0.62, 4]]) m.pon(roca(k), LAJA[k % 4], { x: X + a, y: y + b, z: Z + c, s, ry: az() * 6 });
  m.torno([[0, 1.62], [0.5, 1.62], [0.86, 1.86], [0.92, 2.04], [0.8, 2.06], [0.7, 1.94], [0, 1.9]], LAJA[3], { x: X, y, z: Z + 0.12, n: 12 });
  // El tronco hueco, en su horqueta.
  for (const k of [-1, 1]) m.tubo([[X + k * 0.55, y + 0.5, Z - 1.75], [X - k * 0.16, y + 3.15, Z - 1.6]], 0.1, MADERO[0], { n: 6, tramos: 1 }); m.tubo([[X - 0.5, y + 2.52, Z - 1.66], [X + 0.5, y + 2.52, Z - 1.66]], 0.08, MADERO[1], { n: 6, tramos: 1 });
  m.tubo([[X, y + 2.86, Z - 2.5], [X, y + 2.52, Z - 0.42]], 0.21, TABLON[1], { n: 9, tramos: 1 }).cil(0.15, 0.15, 0.04, '#3b2417', { x: X, y: y + 2.515, z: Z - 0.4, rx: Math.PI / 2 + 0.16, n: 9 }); for (const u of [0.18, 0.62]) m.cil(0.235, 0.235, 0.1, MADERO[2], { x: X, y: y + mezcla(2.86, 2.52, u), z: Z + mezcla(-2.5, -0.42, u), rx: Math.PI / 2 + 0.16, n: 9 });
  // El cucharón de palo y el barquito de papel de siempre.
  m.cil(0.17, 0.14, 0.18, TABLON[2], { x: X + 1.72, y: y + 1.1, z: Z + 1.62, n: 9 }).tubo([[X + 1.72, y + 1.13, Z + 1.62], [X + 1.0, y + 1.22, Z + 2.24]], 0.035, TABLON[1], { n: 5, tramos: 1 });
  m.pon(new T.ConeGeometry(0.42, 0.24, 4).rotateX(Math.PI), '#e8573c', { x: X + 1.35, y: y + 0.86, z: Z + 0.9, sx: 1.2, sz: 0.55 }).pon(prisma(0.5, 0.62, 0.03), '#fff6e2', { x: X + 1.37, y: y + 0.96, z: Z + 0.9 });
  const partes = [], disco = (r, h, dz = 0) => { const c = new T.CircleGeometry(r, 26).rotateX(-Math.PI / 2).translate(X, y + h, Z + dz), u = c.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, Math.hypot(u.getX(i) - 0.5, u.getY(i) - 0.5) * 2, 0); partes.push(c.toNonIndexed()); };
  disco(2.22, 0.8); disco(0.78, 2.0, 0.12);
  const chorro = (pts, r) => { const c = new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), 9, r, 6), u = c.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, 2.5 + u.getY(k), u.getX(k)); partes.push(c.toNonIndexed()); };
  chorro([[X, y + 2.52, Z - 0.5], [X, y + 2.46, Z - 0.22], [X, y + 2.26, Z - 0.02], [X, y + 1.98, Z + 0.06]], 0.105);
  for (let i = 0; i < 5; i++) { const a = 0.25 + i * 0.66, c = Math.cos(a), s = Math.sin(a); chorro([[X + c * 0.76, y + 2.03, Z + 0.12 + s * 0.76], [X + c * 0.98, y + 1.98, Z + 0.12 + s * 0.98], [X + c * 1.12, y + 1.5, Z + 0.12 + s * 1.12], [X + c * 1.18, y + 0.8, Z + 0.12 + s * 1.18]], i % 2 ? 0.05 : 0.075); }
  return partes;
}
/** El quiosco: seis postes de laca, su celosía y un techo de puntas alzadas. */
function kiosco(m, v, X, Z) {
  const R = 2.15, y = PISO; m.en({ x: X, y, z: Z }, () => v.en({ x: X, y, z: Z }, () => {
    m.pon(new T.CylinderGeometry(R + 0.42, R + 0.52, 0.5, 6), [LAJA[2], LAJA[1]], { y: 0.22, ry: Math.PI / 6 }).pon(new T.CylinderGeometry(R + 0.3, R + 0.3, 0.3, 6), TABLON[0], { y: 0.66, ry: Math.PI / 6 }).bloque(1.5, 0.24, 0.5, LAJA[3], { y: 0.12, z: R + 0.62, r: 0.05 }).bloque(1.4, 0.24, 0.42, LAJA[1], { y: 0.36, z: R + 0.34, r: 0.05 });
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + Math.PI / 6, b = a + Math.PI / 6, q = R * Math.cos(Math.PI / 6); m.cil(0.14, 0.12, 2.8, LACA, { x: Math.sin(a) * R, y: 2.2, z: Math.cos(a) * R, n: 9 }).cil(0.2, 0.2, 0.16, LAJA[3], { x: Math.sin(a) * R, y: 0.88, z: Math.cos(a) * R, n: 8 });
      m.en({ x: Math.sin(b) * q, z: Math.cos(b) * q, ry: b }, () => { m.caja(R, 0.2, 0.14, MADERO[1], { y: 3.5 }).caja(R, 0.07, 0.07, MADERO[1], { y: 3.12 }); for (let k = 0; k < 4; k++) m.caja(0.06, 0.32, 0.06, MADERO[1], { x: (k - 1.5) * R * 0.24, y: 3.3 }); if (i === 5) return; m.caja(R, 0.1, 0.1, LACA, { y: 1.66 }).caja(R, 0.07, 0.07, LACA, { y: 1.02 }); for (let k = 0; k < 4; k++) m.caja(0.06, 0.62, 0.06, LACA, { x: (k - 1.5) * R * 0.24, y: 1.34 }).caja(R * 0.2, 0.05, 0.05, LACA, { x: (k - 1.5) * R * 0.24 + (k % 2 ? 0.1 : -0.1), y: 1.34 + (k % 2 ? 0.13 : -0.13) }); });
    }
    m.en({ y: 3.66 }, () => techoHex(m, R + 0.95, 1.9, { punta: 0.6, C: ['#2f7f78', '#256c69', '#3b9087'], filo: '#1c5152' })); for (const i of [0, 5]) farolito(m, v, Math.sin(i * 1.0472 + 0.5236) * (R + 0.72), 3.32, Math.cos(i * 1.0472 + 0.5236) * (R + 0.72), 0.2, 0.14); farolito(m, v, 0, 2.95, 0, 0.36, 0.5);
  }));
}
/** El puesto: su techito curvo, dos faroles y las cajas de caquis, castañas y hongos. */
function puesto(m, v) {
  m.bloque(2.6, 0.85, 1.1, MADERO[1], { y: 0.45, r: 0.05 }).bloque(2.8, 0.12, 1.3, TABLON[0], { y: 0.92, r: 0.04 }); for (let i = 0; i < 6; i++) m.caja(0.06, 0.7, 0.05, MADERO[2], { x: -1.1 + i * 0.44, y: 0.46, z: 0.56 });
  for (const x of [-1.25, 1.25]) for (const z of [-0.5, 0.5]) m.caja(0.13, 2.5, 0.13, MADERO[0], { x, y: 1.25, z }); for (let i = 0; i < 9; i++) { const x = -1.5 + i * 0.375; m.pon(manta_(x - 0.19, x + 0.19), i % 2 ? '#f2e3c4' : '#4a5f8f'); }
  const fr = ['#ee7a2c', '#8a4a2a', '#e9d2a6', '#c9384a', '#6fa04a']; for (let c = 0; c < 5; c++) for (let i = 0; i < 9; i++) m.esfera(c === 1 ? 0.1 : 0.13, fr[c], { x: -1.05 + c * 0.52 + ((i % 3) - 1) * 0.15, y: 1.05 + (i > 6 ? 0.16 : 0), z: 0.05 + (Math.floor(i / 3) - 1) * 0.26, sy: c === 2 ? 0.7 : 0.9, n: 7, m: 6 });
  for (const x of [-1.35, 1.35]) farolito(m, v, x, 1.98, 0.78, 0.2, 0.2);
}
/** Una banca: un tablón grueso sobre dos piedras. */
function banco(m) { for (const k of [-1, 1]) m.bloque(0.42, 0.5, 0.52, LAJA[k > 0 ? 1 : 0], { x: k * 0.8, y: 0.25, r: 0.1 }); m.bloque(2.4, 0.16, 0.66, TABLON[1], { y: 0.58, r: 0.06 }).bloque(2.3, 0.3, 0.1, TABLON[0], { y: 1.02, z: -0.34, rx: -0.12, r: 0.04 }); for (const k of [-1, 1]) m.caja(0.1, 0.62, 0.1, MADERO[1], { x: k * 0.95, y: 0.86, z: -0.32, rx: -0.12 }); }
/** El armazón de carga de quien trae cosas del monte: bultos amarrados, un canasto y su farol. */
function armazon(m, v, x, z, ry) {
  const d = { x, y: PISO, z, ry }; m.en(d, () => v.en(d, () => { m.en({ rx: -0.16 }, () => {
    for (const k of [-1, 1]) m.caja(0.1, 2.0, 0.1, MADERO[1], { x: k * 0.42, y: 1.0 }).tubo([[k * 0.42, 1.7, 0.05], [k * 0.36, 1.2, 0.3], [k * 0.4, 0.6, 0.06]], 0.045, LACA, { n: 5, tramos: 6 }); for (const q of [0.3, 1.0, 1.75]) m.caja(0.94, 0.09, 0.09, MADERO[0], { y: q });
    m.bloque(0.9, 0.5, 0.62, TABLON[0], { y: 0.55, z: -0.36, r: 0.05 }).bloque(0.82, 0.42, 0.56, TABLON[2], { y: 1.02, z: -0.36, r: 0.05 }).pon(new T.CylinderGeometry(0.24, 0.24, 1.1, 10).rotateZ(Math.PI / 2), '#6a4a6e', { y: 1.46, z: -0.34 }).pon(new T.CylinderGeometry(0.2, 0.2, 1.0, 10).rotateZ(Math.PI / 2), '#e0b25a', { y: 1.82, z: -0.32 }); for (const k of [-0.3, 0.3]) m.caja(0.06, 1.5, 0.72, '#e7c98d', { x: k, y: 1.1, z: -0.36 });
  }); farolito(m, v, 0.62, 1.5, 0.06, 0.16, 0.12); m.caja(0.3, 0.05, 0.05, MADERO[1], { x: 0.54, y: 1.82, z: 0.02 }); }));
}
/** La cortinilla de tela que cuelga en la puerta de cada negocio. */
function cortinilla(m, x, y, z, w, color, claro = '#f2e3c4') { m.cil(0.035, 0.035, w + 0.3, MADERO[2], { x, y: y + 0.02, z, rz: Math.PI / 2, n: 5 }); for (let i = 0; i < 3; i++) m.caja(w / 3 - 0.03, 0.62, 0.04, color, { x: x + (i - 1) * (w / 3), y: y - 0.3, z, rx: 0.05 }); m.esfera(0.13, claro, { x, y: y - 0.3, z: z + 0.02, sz: 0.2, n: 10 }); }
/** La laja de la plaza, dibujada una vez: piedras de cinco y seis lados, con musgo en las juntas. */
function lajas(k, L) {
  const n = 6, az = semilla(8), P = [], im = k.createImageData(L, L), D = im.data, tono = [[158, 156, 146], [172, 168, 156], [142, 141, 134], [184, 178, 163], [165, 158, 144], [150, 152, 148]];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) P.push([(i + 0.5 + (az() - 0.5) * 0.78 + (j % 2) * 0.3) / n, (j + 0.5 + (az() - 0.5) * 0.7) / n, Math.floor(az() * 6), 0.94 + az() * 0.12]);
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const u = x / L, w = y / L, J = Math.floor(w * n); let a = 9, b = 9, q = P[0];
    for (let dj = -2; dj <= 2; dj++) for (let i = 0; i < n; i++) { const p = P[(((J + dj) % n) + n) % n * n + i]; let dx = Math.abs(p[0] - u), dy = Math.abs(p[1] - w); dx = Math.min(dx % 1, 1 - (dx % 1)); dy = Math.min(dy, 1 - dy); const d = Math.sqrt(dx * dx + dy * dy); if (d < a) { b = a; a = d; q = p; } else if (d < b) b = d; }
    const e = (b - a) * L, j = e < 5 ? 1 : e < 9 ? (9 - e) / 4 : 0, g = q[3] * (0.97 + ((x * 7 + y * 13) % 11) * 0.005) * (e < 14 && e > 8 ? 1.06 : 1), [r, v, c] = tono[q[2]], o = (y * L + x) * 4; D[o] = mezcla(r * g, 92, j); D[o + 1] = mezcla(v * g, 108, j); D[o + 2] = mezcla(c * g, 66, j); D[o + 3] = 255;
  }
  k.putImageData(im, 0, 0);
}
/** Las gradas de la plaza: por delante se baja al prado por dos escalones largos. */
function gradas(m, curva) {
  const b = new T.CatmullRomCurve3(curva.map((q) => q.clone())), n = Math.round(b.getLength() / 1.5), q = b.getSpacedPoints(n), az = semilla(29);
  for (const [sale, h] of [[0.5, 0.17], [1.02, 0.33]]) for (let i = 0; i < n; i++) {
    const a = q[i], e = q[i + 1], x = (a.x + e.x) / 2, z = (a.z + e.z) / 2, dx = e.x - a.x, dz = e.z - a.z, L = Math.hypot(dx, dz) || 1, s = dx < 0 ? 1 : -1; if (z < 107.4 || x > -20) continue;
    m.bloque(L * (1 + sale * 0.03) + 0.1, 0.34, 0.62, LAJA[Math.floor(az() * 4)], { x: x + ((dz * s) / L) * sale, y: PISO - h - 0.13, z: z - ((dx * s) / L) * sale, ry: Math.atan2(-dz, dx), r: 0.05 });
  }
}
/** Una franja de la manta que hace de toldo: sale recta y se cuelga por delante. */
function manta_(x0, x1) { const P = [[2.72, -0.72], [2.86, -0.1], [2.62, 0.62], [2.38, 1.02], [2.06, 1.06]], p = [], ix = []; for (const [y, z] of P) p.push(x0, y, z, x1, y, z); for (let i = 0; i < 4; i++) { const b = i * 2; ix.push(b, b + 2, b + 1, b + 1, b + 2, b + 3, b, b + 1, b + 2, b + 1, b + 3, b + 2); } return aro_(p, ix).toNonIndexed(); }
