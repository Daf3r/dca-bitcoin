// «La caminante» (boceto 56, la tortuga A): las placas, el ala, las patas, el cuello y la cara; las casas del lomo y sus huertos.
const PIEL_A = ['#5f9c93', '#7db3a4', '#4b837e'], PANZA_A = '#f3e2b4', { en: enConcha, LOMAS: LOMAS_A } = SUYO;
const TONOS_A = [['#7a3038', '#d9604c', '#ef8d63', '#ffdfa6', '#ffd58c'], ['#74303e', '#cf5560', '#ea8276', '#ffe0b8', '#ffcf9a'], ['#7d3a2c', '#dd7a45', '#f2a45c', '#ffe7ad', '#ffe09a']];
/** Las placas de los lados: dos hileras corridas media placa, por delante y por detrás. */
function placasDeLado(m) {
  let k = 0;
  for (const l of [1, -1]) {
    for (const s of [-60, -30, 0, 30, 60]) placaDeAnios(m, enConcha, [[s - 14.6, 80.5 * l], [s - 14.6, 54.6 * l], [s, 47.4 * l], [s + 14.6, 54.6 * l], [s + 14.6, 80.5 * l]], { alto: 4.3, tonos: TONOS_A[k % 3], sem: ++k, n: 7, rayos: 15 });
    for (const s of [-45, -15, 15, 45]) placaDeAnios(m, enConcha, [[s - 14.6, 45.6 * l], [s - 14.6, 25.4 * l], [s, 18 * l], [s + 14.6, 25.4 * l], [s + 14.6, 45.6 * l], [s, 53 * l]], { alto: 4.6, tonos: TONOS_A[(k + 1) % 3], sem: ++k, n: 6, rayos: 12 });
  }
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
/** El ala: veintiséis placas que salen hacia afuera, cada una con su panza y su punta. */
function alaDe(m) {
  const { CX, CZ, LI, LD, LZ, Y0 } = SUYO, N = 26, C = new T.Color();
  const en = (a, r) => { const c = Math.cos(a), s = Math.sin(a); return [CX + (c < 0 ? LI : LD) * Math.sign(c) * Math.abs(c) ** 0.94 * r, CZ + LZ * Math.sign(s) * Math.abs(s) ** 0.86 * r]; };
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * ARO + 0.012, a1 = ((i + 1) / N) * ARO - 0.012, K = TONOS_A[i % 3].map((t) => new T.Color(t)), S = 8;
    // De adentro hacia afuera y vuelta por debajo: [cuánto afuera, altura, panza, tono].
    const F = [[0.955, 3.9, 0.2, 0], [0.985, 4.0, 0.5, 1], [1.02, 2.6, 0.9, 2], [1.055, 1.1, 0.9, 3], [1.1, 0, 0.5, 4], [1.115, -0.7, 0.2, 1], [1.08, -1.5, 0, 0], [0.96, -1.9, 0, 0]];
    const g = manta(F.length, S, (j, k) => { const u = j / S, a = mezcla(a0, a1, u), [r, y, pz, t] = F[k], b = Math.sin(Math.PI * u) ** 0.7, [x, z] = en(a, r + (k > 2 && k < 6 ? 0.03 * b : 0)), Y = Y0 - 0.6 + y + pz * b, d = DESPEJA(x, Y, z, 1.3, 2.6); C.copy(K[t === 4 ? 2 : t]).multiplyScalar(k > 5 ? 0.6 : 0.92 + 0.12 * b); if (t === 3) C.lerp(K[4], 0.6 * Math.abs(((u * 3) % 1) - 0.5) * 2); return [x, d < 0.98 ? Math.min(Y, altura(x, z) - 0.3 + d * 2) : Y, z, `#${C.getHexString()}`]; });
    alDerecho(g[0]); m.pon(...g);
  }
}
/** Una pata de columna: gruesa, con sus pliegues y cinco uñas. */
function pataDe(m, x, z, y1, { r = 5, ry = 0, dz = 1.4 } = {}) {
  const y0 = altura(x, z + dz) - 0.8, h = y1 - y0;
  m.tubo([[x - 0.4, y1 + 2.4, z - 3.4], [x, y0 + h * 0.72, z - 0.8], [x + 0.2, y0 + h * 0.36, z + dz * 0.5], [x, y0 + 0.4, z + dz]], (t) => r * (1.12 - 0.3 * Math.sin(Math.PI * tope(t * 1.15)) + (t > 0.86 ? (t - 0.86) * 1.2 : 0)) , PIEL_A[0], { n: 26, tramos: 26 });
  for (let i = 0; i < 5; i++) { const a = ry + (i - 2) * 0.46; m.esfera(1, '#f6ecd2', { x: x + Math.sin(a) * r * 1.02, y: y0 + 1.5, z: z + dz + Math.cos(a) * r * 1.02, sx: 1.05, sy: 1.25, sz: 0.8, ry: a, n: 12 }); }
  for (let i = 0; i < 9; i++) { const a = ry + (((i * 5) % 9) - 4) * 0.27, y = y0 + 3.4 + (i % 4) * h * 0.17; m.esfera(1, '#e6cf96', { x: x + Math.sin(a) * r * 0.9, y, z: z + dz * 0.6 + Math.cos(a) * r * 0.9, sx: 0.85, sy: 0.62, sz: 0.4, ry: a, n: 6 }); }
}
/** La cabeza: baja, a la altura de la escuela, mordisqueando una flor. */
const CAB_A = { x: 52.4, y: 17.4, z: 22.6, ry: 0.62, rx: 0.13, s: 1 };
function caraA(m) {
  const A = [[0, 0.4, -8, 4.6, 4.3, 4.6], [0, 0.6, -5, 5.6, 5, 4.9], [0, 0.6, -2, 6.1, 5.4, 4.9], [0, 0.4, 1.2, 5.8, 5.1, 4.5], [0, 0, 4, 4.7, 4.2, 3.9], [0, -0.5, 6.2, 3.5, 3.2, 3.2], [0, -1, 7.7, 2.3, 2.2, 2.5], [0, -1.5, 8.5, 1.1, 1.2, 1.6], [0, -1.8, 8.7, 0.05, 0.05, 0.05]];
  anillado(m, A, (_x, y, z, _i, s) => (s < -0.32 && y < -1.6 ? PANZA_A : z > 6.6 ? '#dcc58c' : PIEL_A[1]), { n: 40, e: 0.92 });
  // La frente con sus escudos, y las cejas que le hacen techo a los ojos.
  for (const [x, y, z, a, b, d, c] of [[0, 5.2, 0.4, 2.3, 0.7, 2.2, '#e3b36a'], [-2.8, 4.7, -2, 1.7, 0.6, 1.8, '#d99a5c'], [2.8, 4.7, -2, 1.7, 0.6, 1.8, '#d99a5c'], [0, 5.4, -4, 2, 0.6, 1.9, '#d99a5c'], [0, 3.9, 3.7, 1.6, 0.6, 1.5, '#e8c07c'], [-1.9, 4.4, 2.2, 1.1, 0.5, 1.2, '#d99a5c'], [1.9, 4.4, 2.2, 1.1, 0.5, 1.2, '#d99a5c']]) m.esfera(1, c, { x, y, z, sx: a, sy: b, sz: d, rx: 0.12 + z * 0.05, n: 7, m: 6 });
  for (const l of [-1, 1]) {
    ojoDeTortuga(m, { x: 4.72 * l, y: 1.7, z: 3.2, ry: 0.86 * l, rx: -0.06, s: 1.22 }, { piel: PIEL_A[1] });
    m.esfera(1, '#f29a86', { x: 4.95 * l, y: -1, z: 3.0, sx: 0.5, sy: 0.72, sz: 1.1, ry: -0.5 * l, n: 12 }).esfera(0.24, TINTA_T, { x: 0.72 * l, y: 0.1, z: 7.72, n: 8 });
    // La boca: una línea que sube al final.
    const b = [[0.05 * l, -2.1, 8.62], [1.2 * l, -2.35, 8.0], [2.5 * l, -2.5, 6.9], [3.7 * l, -2.35, 5.4], [4.6 * l, -1.9, 3.6], [5.05 * l, -1.35, 2.2]]; m.tubo(b, 0.2, TINTA_T, { n: 6, tramos: 26 });
  }
  // La flor que mastica.
  m.tubo([[1.5, -2.5, 7.8], [2.5, -2.3, 9.4], [3.1, -1.6, 10.8]], 0.17, '#5c9a45', { n: 5, tramos: 8 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * ARO; m.esfera(0.78, '#ff7fa6', { x: 3.2 + Math.cos(a) * 0.86, y: -1.4 + Math.sin(a) * 0.86, z: 11.1, sz: 0.4, n: 9 }); } m.esfera(0.55, '#ffd35a', { x: 3.2, y: -1.4, z: 11.35, n: 9 });
}
function laCaminante() {
  const m = new Modelo(); m.detalle = 1;
  // El cuello: sale de debajo del ala, baja y se adelanta; con los pliegues de quien lleva siglos estirándolo.
  const C = [[36, 19.6, 4], [42, 18.4, 9], [46.6, 16.6, 14.4], [49.6, 16.6, 19]]; m.tubo(C, (t) => mezcla(7.4, 5, t) * (1 + 0.045 * Math.sin(t * 46)), (_x, y) => (y < 13.4 ? PANZA_A : PIEL_A[0]), { n: 30, tramos: 46 });
  m.en(CAB_A, () => caraA(m));
  pataDe(m, 36.5, 25.4, 20, { r: 5.2, ry: 0.35 }); pataDe(m, -17.4, 22.6, 20, { r: 5, ry: -0.1 }); pataDe(m, 33, -26, 20, { r: 5.2, ry: 2.8 }); pataDe(m, -18, -25, 20, { r: 5, ry: 3.2 });
  // La cola, corta.
  m.tubo([[-31, 17.6, -4], [-37, 15.4, -3], [-41, 12.4, -1.4]], (t) => mezcla(3.4, 0.5, t), PIEL_A[0], { n: 14, tramos: 14 });
  const g = m.geometria(); g.deleteAttribute('hueso'); const a = new T.Mesh(g, pielDeTortuga()); a.castShadow = a.receiveShadow = true; return a;
}
function llegada(m, v, ha, b, o) { b.push([o.x - 2.6, altura(o.x, o.z), o.z + 0.4, 7.4, 1.35, '#ffb43c']); void v; void ha; }
function propio(m, v, ha) {
  placasDeLado(m); lomasDeArriba(m); alaDe(m);
  void v; void ha;
  asiento(m, rellanos.osos, { arriba: '#f0b184', tapa: ['#f6c59a', '#eca978'], canto: ['#d9604c', '#cf5560', '#dd7a45'], pie: ['#a8444a', '#b5503c', '#96383f'], ancho: [5.2, 5] });
}
function agüita(G, m) { G.add(laCaminante()); void m; }
const nubesPropias = () => algodon([[-30, 21, -40, 4], [92, 20, -40, 5]]);
