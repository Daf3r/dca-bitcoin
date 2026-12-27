// «La caminante» (boceto 56, la tortuga A): las placas, el ala, las patas, el cuello y la cara; las casas del lomo y sus huertos.
const PIEL_A = ['#5f9c93', '#7db3a4', '#4b837e'], PANZA_A = '#f3e2b4', { en: enConcha, LOMAS: LOMAS_A } = SUYO;
const TONOS_A = [['#7a3038', '#d9604c', '#ef8d63', '#ffdfa6', '#ffd58c'], ['#74303e', '#cf5560', '#ea8276', '#ffe0b8', '#ffcf9a'], ['#7d3a2c', '#dd7a45', '#f2a45c', '#ffe7ad', '#ffe09a']];
/** Las placas de los lados. Por delante, tres hileras que siguen al camino: así ninguna queda cortada. Por detrás, dos hileras corridas media placa. */
function placasDeLado(m) {
  const { S1, S2 } = SUYO; let k = 0;
  // `a` y `b`: lo alto y lo bajo de la hilera, en grados. Los lados salen un poco en medio, y la placa queda de seis puntas.
  const fila = (cortes, a, b, alto) => { for (let i = 0; i < cortes.length - 1; i++) { const s0 = cortes[i] + 0.7, s1 = cortes[i + 1] - 0.7, sm = (s0 + s1) / 2, me = (s) => (a(s) + b(s)) / 2; placaDeAnios(m, enConcha, [[s0 + 1.4, b(s0)], [s0, me(s0)], [s0 + 1.4, a(s0)], [sm, a(sm) - 0.7], [s1 - 1.4, a(s1)], [s1, me(s1)], [s1 - 1.4, b(s1)]], { alto: alto[i], tonos: TONOS_A[(k * 2 + (k > 5 ? 1 : 0)) % 3], sem: ++k, n: 5, rayos: 14 }); } };
  fila([-22, -3, 14], (s) => S1(s) + 4, () => 84, [1.8, 2.8]); fila([37, 54], (s) => S1(s) + 4, () => 84, [3.4]);
  fila([-60, -37, -14, 9, 31, 49], (s) => (s < -44 ? 26 : S2(s) + 3.6), (s) => S1(s) - 5, [4.2, 4.8, 4.6, 3.8, 2.2]);
  fila([-19, 3, 25, 46], () => 21, (s) => S2(s) - 5, [2.2, 3.2, 3.6]);
  placaDeAnios(m, enConcha, [[60.5, 83], [60.5, 28], [69, 21], [82, 30], [82, 83]], { alto: 3.4, tonos: TONOS_A[0], sem: ++k, n: 5, rayos: 14 }); placaDeAnios(m, enConcha, [[-61.5, 72], [-61.5, 30], [-68, 22], [-81, 30], [-81, 74]], { alto: 3.4, tonos: TONOS_A[1], sem: ++k, n: 5, rayos: 14 });
  for (const s of [-60, -30, 0, 30, 60]) placaDeAnios(m, enConcha, [[s - 14.6, -80.5], [s - 14.6, -54.6], [s, -47.4], [s + 14.6, -54.6], [s + 14.6, -80.5]], { alto: 4.3, tonos: TONOS_A[k % 3], sem: ++k, n: 6, rayos: 15 });
  for (const s of [-45, -15, 15, 45]) placaDeAnios(m, enConcha, [[s - 14.6, -45.6], [s - 14.6, -25.4], [s, -18], [s + 14.6, -25.4], [s + 14.6, -45.6], [s, -53]], { alto: 4.6, tonos: TONOS_A[k % 3], sem: ++k, n: 5, rayos: 12 });
}
/** Las lomas de arriba: cada una, un cerrito de seis lados con sus anillos. */
function lomasDeArriba(m) {
  LOMAS_A.forEach((l, i) => {
    const P = (a, r) => { const x = l.x + Math.cos(a) * r, z = l.z + Math.sin(a) * r; return [x, z]; }, R = 4, tonos = TONOS_A[(i + 1) % 3].map((t) => new T.Color(t)), C = new T.Color(), M = 36, r1 = l.r * 1.62, r0 = l.r * 0.62;
    const hex = (a) => Math.cos(Math.PI / 6) / Math.cos((((a % (ARO / 6)) + ARO / 6) % (ARO / 6)) - Math.PI / 6);
    const V = (t, h, j) => { const a = (j / M) * ARO, r = mezcla(r1, r0, t) * hex(a), [x, z] = P(a, r), y = l.y - (1 - t) ** 0.86 * (r1 - r0) * 0.92 + h, d = DESPEJA(x, y, z, 1.4, 2.6), s = altura(x, z); return [x, d > 0.98 ? Math.max(y, s - 1.4) : Math.min(y, s - 0.3 + d * 1.6), z]; };
    for (let k = 0; k < R; k++) for (const canto of [1, 0]) {
      const t0 = k / R, t1 = canto ? t0 + 0.03 : (k + 1) / R, h0 = canto ? -0.5 : 0.35, h1 = canto ? 0.35 : -0.35;
      const g = manta(2, M, (j, u) => { const t = u ? t1 : t0, v = V(t, u ? h1 : h0, j), e = Math.abs(((j / M) * 12) % 1 - 0.5) * 2; C.copy(tonos[0]).lerp(tonos[1], paso(0, 0.3, t)).lerp(tonos[2], paso(0.3, 0.7, t)).lerp(tonos[3], paso(0.7, 1, t)).lerp(tonos[4], paso(0.55, 0.9, e) * 0.5).multiplyScalar(canto ? 0.72 : 1); return [...v, `#${C.getHexString()}`]; });
      const N = g[0].attributes.normal, p = g[0].attributes.position.array; let q = 0; for (let j = 0; j < p.length; j += 3) q += N.array[j] * (p[j] - l.x) + N.array[j + 2] * (p[j + 2] - l.z) + N.array[j + 1] * 2; if (q < 0) { const ix = g[0].index.array; for (let j = 0; j < ix.length; j += 3) [ix[j], ix[j + 1]] = [ix[j + 1], ix[j]]; for (let j = 0; j < N.array.length; j++) N.array[j] *= -1; }
      m.pon(...g);
    }
  });
}
/** Un punto del ala: `a`, por dónde de la vuelta; `r`, cuánto afuera (1, donde acaba el caparazón). Sobre el cuello se levanta en arco. */
const enAla = (a, r) => { const { CX, CZ, LI, LD, LZ, Y0 } = SUYO, c = Math.cos(a), s = Math.sin(a), y = r < 1 ? mezcla(3.6, 3.2, (r - 0.955) / 0.045) : r < 1.18 ? 3.2 - 3.4 * ((r - 1) / 0.18) ** 1.25 : -0.2 - (r - 1.18) * 40; return [CX + (c < 0 ? LI : LD) * Math.sign(c) * Math.abs(c) ** 0.94 * r, Y0 + y + 4.2 * Math.exp(-(((a - 0.86) / 0.3) ** 2)) * paso(0.98, 1.16, r), CZ + LZ * Math.sign(s) * Math.abs(s) ** 0.86 * r]; };
/** El ala: veintiséis placas que salen hacia afuera como el vuelo de un sombrero, cada una con su panza y su punta. */
function alaDe(m) {
  const N = 26, C = new T.Color();
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * ARO + 0.012, a1 = ((i + 1) / N) * ARO - 0.012, am = (a0 + a1) / 2, K = TONOS_A[i % 3].map((t) => new T.Color(t)), S = 8;
    // De adentro hacia afuera y vuelta por debajo: [cuánto afuera, panza, tono, cuánto baja].
    const F = [[0.95, 0.1, 0, 0], [1, 0.5, 1, 0], [1.05, 0.9, 2, 0], [1.11, 1, 3, 0], [1.17, 0.6, 2, 0], [1.2, 0.2, 1, 0], [1.17, 0, 0, 1.7], [0.97, 0, 0, 5.4]];
    const g = manta(F.length, S, (j, k) => { const u = j / S, a = mezcla(a0, a1, u), [r, pz, t, baja] = F[k], b = Math.sin(Math.PI * u) ** 0.7, [x, y, z] = enAla(a, r + (k > 2 && k < 7 ? 0.025 * b : 0)), Y = y + pz * b - baja, d = DESPEJA(x, Y, z, 1.3, 2.6); C.copy(K[t]).multiplyScalar(k > 5 ? 0.42 : 0.9 + 0.14 * b); if (t === 3) C.lerp(K[4], 0.6 * Math.abs(((u * 3) % 1) - 0.5) * 2); return [x, d < 0.98 ? Math.min(Y, altura(x, z) - 0.3 + d * 2) : Y, z, `#${C.getHexString()}`]; });
    alDerecho(g[0], (n) => (n % F.length < 2 || n % F.length > 4 ? null : { x: Math.cos(am), y: 0.8, z: Math.sin(am) })); m.pon(...g);
  }
}
/** Una pata de columna: nace debajo del ala, se adelanta un poco y pisa con sus uñas. `ry`, hacia dónde apunta el pie. */
function pataDe(m, x, z, y1, { r = 5, ry = 0, dz = 3 } = {}) {
  const X = x + Math.sin(ry) * dz, Z = z + Math.cos(ry) * dz, y0 = altura(X, Z) - 0.9, h = y1 - y0;
  m.tubo([[x, y1 - 1, z], [mezcla(x, X, 0.55), y0 + h * 0.62, mezcla(z, Z, 0.55)], [mezcla(x, X, 0.9), y0 + h * 0.3, mezcla(z, Z, 0.9)], [X, y0 + 0.3, Z]], (t) => r * (1.16 - 0.34 * paso(0, 0.55, t) + 0.16 * paso(0.72, 1, t)) * (1 + 0.022 * Math.sin(t * 34)), PIEL_A[0], { n: 28, tramos: 30, tapas: false });
  m.pon(new T.SphereGeometry(r * 0.98, 26, 12), PIEL_A[0], { x: X, y: y0 + 0.5, z: Z, sy: 0.34 });
  for (let i = 0; i < 5; i++) { const a = ry + (i - 2) * 0.42; m.esfera(1, '#f6ecd2', { x: X + Math.sin(a) * r * 0.93, y: y0 + 1.5, z: Z + Math.cos(a) * r * 0.93, sx: 0.98, sy: 1.2, sz: 0.62, ry: a, rx: -0.15, n: 12 }); }
  // Las escamas grandes de la rodilla, como tejitas.
  for (let i = 0; i < 11; i++) { const f = Math.floor(i / 4), a = ry + ((i % 4) - 1.5 + (f % 2) * 0.5) * 0.44, y = y0 + 3.6 + f * h * 0.17, k = 1 - (y - y0) / h, rr = r * (0.84 + 0.05 * f); m.esfera(1, i % 3 ? '#e2c48a' : '#d99a6a', { x: mezcla(x, X, 0.55 + 0.4 * k) + Math.sin(a) * rr, y, z: mezcla(z, Z, 0.55 + 0.4 * k) + Math.cos(a) * rr, sx: 0.92, sy: 0.78, sz: 0.3, ry: a, n: 7, m: 6 }); }
}
/** La cabeza: baja y adelantada, en tres cuartos, mordisqueando una flor. No mira a quien abre la app: mira su prado. */
const CAB_A = { x: 43, y: 15.6, z: 33, ry: 0.42, rx: 0.1, s: 1.06 };
function caraA(m) {
  const A = [[0, 0.5, -8, 4.4, 4.2, 4.6], [0, 0.8, -5, 5.5, 5, 4.9], [0, 0.9, -2, 6.2, 5.5, 5], [0, 0.6, 1.2, 6, 5.2, 4.7], [0, 0, 4, 5.1, 4.3, 4.1], [0, -0.6, 6.4, 3.9, 3.3, 3.4], [0, -1.1, 8.2, 2.6, 2.3, 2.6], [0, -1.5, 9.1, 1.2, 1.2, 1.6], [0, -1.7, 9.35, 0.05, 0.05, 0.05]];
  anillado(m, A, (_x, y, z, _i, s) => (s < -0.32 && y < -1.8 ? PANZA_A : z > 7 ? '#e6d09a' : PIEL_A[1]), { n: 40, e: 0.94 });
  // Los escudos de la frente.
  for (const [x, y, z, a, b, d, c] of [[0, 5.9, -0.2, 2.2, 0.6, 2.1, '#e8b568'], [-2.7, 5.4, -2.2, 1.6, 0.55, 1.7, '#df9a5e'], [2.7, 5.4, -2.2, 1.6, 0.55, 1.7, '#df9a5e'], [0, 5.9, -4.4, 1.9, 0.5, 1.8, '#df9a5e'], [0, 4.5, 3.5, 1.5, 0.5, 1.4, '#efc983']]) m.esfera(1, c, { x, y, z, sx: a, sy: b, sz: d, rx: 0.1 + z * 0.06, n: 7, m: 6 });
  for (const l of [-1, 1]) {
    // La ceja, un bulto redondo: el ojo queda debajo, grande y tranquilo.
    m.esfera(1, PIEL_A[1], { x: 4.1 * l, y: 3.6, z: 3.5, sx: 2, sy: 1.5, sz: 2, n: 20 });
    ojoDeTortuga(m, { x: 4.5 * l, y: 2.1, z: 4.2, ry: 0.72 * l, rx: -0.05, rz: -0.06 * l, s: 1.62 }, { piel: PIEL_A[1], ab: 0.78 });
    m.esfera(1, '#f49a88', { x: 5 * l, y: -1.1, z: 3.6, sx: 0.5, sy: 0.85, sz: 1.3, ry: -0.5 * l, n: 12 }).esfera(0.26, TINTA_T, { x: 0.8 * l, y: 0.1, z: 8.75, n: 8 });
    // La boca: una línea que sube al final.
    m.tubo([[0.05 * l, -2.2, 9.25], [1.4 * l, -2.5, 8.55], [2.9 * l, -2.65, 7.1], [4.2 * l, -2.35, 5.3], [5.1 * l, -1.6, 3.5], [5.55 * l, -0.7, 2.3]], 0.22, TINTA_T, { n: 6, tramos: 26 });
  }
  // La flor que mastica.
  m.tubo([[-1.6, -2.6, 8.2], [-2.5, -2.5, 9.6], [-3.2, -1.7, 10.8]], 0.18, '#5c9a45', { n: 5, tramos: 8 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * ARO; m.esfera(0.9, '#ff7fa6', { x: -3.3 + Math.cos(a) * 1, y: -1.5 + Math.sin(a) * 1, z: 11.1, sz: 0.4, n: 9 }); } m.esfera(0.62, '#ffd35a', { x: -3.3, y: -1.5, z: 11.4, n: 9 });
}
function laCaminante() {
  const m = new Modelo(); m.detalle = 1;
  // El cuello: sale de debajo del ala, por el arco, y se adelanta; con los pliegues de quien lleva siglos estirándolo.
  m.tubo([[26, 17.6, 8], [32.6, 16.4, 16.4], [38, 15.2, 23.4], [41.4, 15.4, 29]], (t) => mezcla(7.4, 5.1, t) * (1 + 0.04 * Math.sin(t * 46)), (_x, y) => (y < 12 ? PANZA_A : PIEL_A[0]), { n: 30, tramos: 46 });
  m.en(CAB_A, () => caraA(m));
  pataDe(m, 21, 25.6, 18.6, { r: 5.3, ry: 0.12, dz: 5 }); pataDe(m, -14.6, 23.4, 18.6, { r: 5.2, ry: -0.12, dz: 5.4 }); pataDe(m, 26, -24, 18.6, { r: 5.4, ry: 2.8 }); pataDe(m, -15, -26, 18.6, { r: 5.3, ry: 3.3 });
  // La panza: una bóveda clara que baja un poco entre las patas.
  m.pon(new T.SphereGeometry(1, 40, 16), (_x, y) => (y < -0.2 ? '#b99a6a' : '#3c6863'), { x: 6, y: 17.4, z: -4, sx: 32, sy: 3.6, sz: 30 });
  const g = m.geometria(); g.deleteAttribute('hueso'); const a = new T.Mesh(g, pielDeTortuga()); a.castShadow = a.receiveShadow = true; return a;
}
/** Una casa de la caminante: redonda, de barro claro, con el techo como una placa: seis lados y sus anillos. */
const TECHO_A = ['#256d6b', '#2f8a83', '#58aa98', '#a9dcc0'];
function casaA(m, v, ha, x, y, z, { s = 1, ry = 0, muro = '#f6e3c0', puerta: P = '#c4553f', luz = 3.4, chimenea = true } = {}) {
  ambos(m, v, { x, y, z, ry, s }, () => {
    m.cil(2.5, 2.32, 0.5, '#c98f6a', { y: 0, n: 12 }).cil(2.1, 1.98, 2.5, muro, { y: 1.4, n: 14 }).cil(2.14, 2.14, 0.22, '#e0b07a', { y: 0.5, n: 14 });
    // La puerta en arco y una ventana a cada lado, con su luz.
    for (const [a, w, h, y0, c] of [[0, 0.5, 1.5, 0.25, P], [-0.86, 0.4, 0.8, 1.1, null], [0.86, 0.4, 0.8, 1.1, null]]) ambos(m, v, { x: Math.sin(a) * 2.02, z: Math.cos(a) * 2.02, ry: a }, () => { m.pon(new T.ShapeGeometry(arcoA(w + 0.14, h + 0.12)), '#8a4b35', { y: y0 - 0.04, z: 0.03 }); (c ? m : v).pon(new T.ShapeGeometry(arcoA(w, h)), c ?? '#ffd98a', { y: y0, z: 0.07 }); });
    let y0 = 2.6; for (const [r0, r1, h, c] of [[3.1, 2.75, 0.34, 0], [2.7, 1.95, 0.62, 1], [1.9, 1.16, 0.56, 2], [1.1, 0.3, 0.5, 3]]) { m.pon(new T.CylinderGeometry(r1, r0, h, 6), TECHO_A[c], { y: y0 + h / 2, ry: Math.PI / 6 }); y0 += h; }
    if (chimenea) m.cil(0.3, 0.26, 1.3, '#d98a62', { x: 1.3, y: 3.9, z: -0.7, n: 8 }).cil(0.38, 0.38, 0.18, '#a85f44', { x: 1.3, y: 4.6, z: -0.7, n: 8 });
    ha.push([...enMundo(m, 0, 1.4, 2.6), luz]);
  });
}
const arcoA = (w, h) => { const s = new T.Shape(); s.moveTo(-w, 0).lineTo(-w, h - w).absarc(0, h - w, w, Math.PI, 0, true).lineTo(w, 0).lineTo(-w, 0); return s; };
/** Dos piezas a la vez: lo que hace sombra y sus vidrios. */
const ambos = (m, v, o, f) => m.en(o, () => v.en(o, f)), enMundo = (m, x, y, z) => new T.Vector3(x, y, z).applyMatrix4(m.m).toArray();
/** El millón: la garita del cuello. Tres postes en alto, su techo de placa y la campana con que se le avisa que ya puede dar otro paso. */
function garitaA(m, v, ha, t) {
  ambos(m, v, { x: t.x + 0.4, y: t.y + 0.05, z: t.z - 0.6, s: 1.1 }, () => {
    m.pon(new T.CylinderGeometry(2.6, 2.9, 0.5, 6), '#d9a878', { y: 0.1, ry: Math.PI / 6 }); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; m.tubo([[Math.sin(a) * 2.1, 0.3, Math.cos(a) * 2.1], [Math.sin(a) * 1.9, 4.2, Math.cos(a) * 1.9]], 0.16, '#8a4b35', { n: 6, tramos: 1 }); if (i) m.tubo([[Math.sin(a) * 2.05, 1.2, Math.cos(a) * 2.05], [Math.sin(a + ARO / 6) * 2.05, 1.2, Math.cos(a + ARO / 6) * 2.05]], 0.1, '#e0b07a', { n: 5, tramos: 1 }); }
    let y0 = 4.1; for (const [r0, r1, h, c] of [[2.9, 2.5, 0.34, 0], [2.45, 1.6, 0.66, 1], [1.55, 0.8, 0.6, 2], [0.75, 0.15, 0.6, 3]]) { m.pon(new T.CylinderGeometry(r1, r0, h, 6), TECHO_A[c], { y: y0 + h / 2, ry: Math.PI / 6 }); y0 += h; }
    m.torno([[0, 1.1], [0.35, 1.05], [0.5, 0.6], [0.62, 0.2], [0.85, 0], [0.7, 0], [0, 0.2]], '#ffce5a', { y: 2.5, n: 16 }); v.esfera(0.2, '#ffd98a', { y: 2.45, n: 8 }); ha.push([...enMundo(m, 0, 2.6, 1.6), 5]);
  });
}
/** Los huertos: en las franjas de tierra, a lo largo del camino, hileras de matas; a ratos, buganvilia. */
function huertosA(m) {
  const { S1, S2 } = SUYO, az = semilla(83), V = ['#4f9440', '#6db04b', '#3d7d3c', '#8cc557'], F = ['#e0488a', '#f27ab0', '#ffd35a', '#fff3e0'];
  const hilera = (de, a, f, paso_, s, flor) => { for (let g = de; g <= a; g += paso_) { const [x, , z] = enConcha(g, f(g)); if (!lejosDe(x, z, 1.75)) continue; const y = altura(x, z), k = s * (0.8 + az() * 0.4); m.esfera(1, [V[Math.floor(az() * 2) * 2], V[1 + Math.floor(az() * 2) * 2]], { x, y: y + k * 0.3, z, sx: k * 1.1, sy: k * 0.85, sz: k, ry: az() * 3, n: 7, m: 5 }); if (az() < flor) for (let i = 0; i < 3; i++) m.esfera(k * 0.3, F[Math.floor(az() * 4)], { x: x + (az() - 0.5) * k * 1.4, y: y + k * (0.8 + az() * 0.4), z: z + k * (0.3 + az() * 0.5), n: 6, m: 5 }); } };
  hilera(-44, 12, (g) => S1(g) - 3.6, 2.1, 0.62, 0.3); hilera(-20, 34, (g) => S1(g) - 6.4 + 2, 2.3, 0.5, 0); hilera(15, 36, () => 72, 1.9, 0.62, 0.35); hilera(15, 36, () => 66, 1.9, 0.55, 0.1); hilera(-28, 50, (g) => S2(g) + 3, 2.4, 0.55, 0.45); hilera(-16, 40, (g) => S2(g) - 3.6, 2.4, 0.55, 0.35);
  for (const c of [-61, -36.8, -13.8, 9.2, 31.2]) for (let f = S2(c) + 6; f < S1(c) - 7; f += 4.6) hilera(c, c, () => f, 1, 0.7 + az() * 0.3, 0.55);
}
const lejosDe = (x, z, r) => !camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < r);
/** La llegada: un arco de madera con buganvilia y, a su lado, la bandera, sola contra el cielo. */
function llegada(m, v, ha, b, o) {
  const y = altura(o.x, o.z) + 0.05;
  m.en({ x: o.x + 1.2, y, z: o.z - 0.8 }, () => { m.bloque(2.4, 0.16, 0.6, '#d39a5b', { y: 0.62, r: 0.05 }).bloque(2.4, 0.46, 0.12, '#b0733c', { y: 1.08, z: -0.3, r: 0.04 }); for (const s of [-0.9, 0.9]) m.caja(0.16, 0.6, 0.5, '#8a5634', { x: s, y: 0.3 }); });
  b.push([o.x - 1.9, y - 0.1, o.z + 0.2, 7.6, 1.35, '#ffb43c']); void v; void ha;
}
function propio(m, v, ha) {
  placasDeLado(m); lomasDeArriba(m); alaDe(m); huertosA(m);
  // Los 100 mil: la casa del pie, junto a la cola. El millón: la garita.
  const c = rellanos.cabana; casaA(m, v, ha, c.x, c.y + 0.1, c.z - 0.6, { s: 1.25, luz: 5 }); garitaA(m, v, ha, rellanos.torre);
  // La calle del ala: tres casas en el vuelo del caparazón. Y dos en las sillas del lomo.
  for (const [a, s, ry, muro, P] of [[1.36, 0.92, 0.1, '#fbeccb', '#2f8a83'], [1.17, 1, 0.3, '#f2c9a0', '#c4553f'], [1.6, 0.8, 0, '#f6e3c0', '#d08a2e']]) { const [x, y, z] = enAla(a, 1.05); casaA(m, v, ha, x, y + 0.5, z, { s, ry, muro, puerta: P }); }
  for (const [g, f, s, ry] of [[17.5, 6, 0.86, 0.1], [49, 8, 0.8, 0.3]]) { const [x, , z] = enConcha(g, f); casaA(m, v, ha, x, altura(x, z) + 0.1, z, { s, ry, muro: g > 20 ? '#f2c9a0' : '#fbeccb' }); }
  asiento(m, rellanos.osos, { arriba: '#f0b184', tapa: ['#f6c59a', '#eca978'], canto: ['#d9604c', '#cf5560', '#dd7a45'], pie: ['#a8444a', '#b5503c', '#96383f'], ancho: [5.2, 5] });
}
function agüita(G, m) { G.add(laCaminante()); void m; }
const nubesPropias = () => algodon([[-30, 21, -40, 4], [92, 20, -40, 5]]);
