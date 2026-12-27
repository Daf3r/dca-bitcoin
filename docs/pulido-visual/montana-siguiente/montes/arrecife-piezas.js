// La del arrecife (boceto 56, la tortuga B): el caparazón de carey azul, las aletas, la cabeza baja y el arrecife: mesas, abanicos, tubos y cuernos de coral.
const { en: enCareyB, ALETAS, PICOS } = SUYO, enMundo = (m, x, y, z) => new T.Vector3(x, y, z).applyMatrix4(m.m).toArray(), ambos = (m, v, o, f) => m.en(o, () => v.en(o, f));
const PIEL_B = ['#4f6ea6', '#6d8fc2', '#38508a'], PANZA_B = '#f7e8c4', CAREY = [['#f3dca8', '#17506c', '#22788c', '#4fb3a8', '#f2c25e'], ['#f3dca8', '#1b4a72', '#2a6f9a', '#5aa9bd', '#ffd27a'], ['#f3dca8', '#145a63', '#1f8580', '#63bf9f', '#f6cf70']];
const CORAL = { rosa: ['#ff7f9c', '#ffb0bd'], naranja: ['#ff8a4c', '#ffbe86'], amarillo: ['#ffc53d', '#ffe08a'], lila: ['#a77be0', '#d3b6f5'], rojo: ['#e2504e', '#ff8f7a'], menta: ['#57c9b0', '#a8ecd6'] };
/** Una placa de carey: lisa, abombada, con el filo claro y vetas de miel que salen del centro. */
function placaDeCarey(m, pol, { alto = 1.5, tonos, sem = 1, n = 6 } = {}) {
  const az = semilla(sem * 71 + 3), c0 = pol.reduce((s, q) => [s[0] + q[0] / pol.length, s[1] + q[1] / pol.length], [0, 0]), per = [], K = tonos.map((t) => new T.Color(t)), C = new T.Color(), vetas = Array.from({ length: 16 }, () => az());
  pol.forEach((q, i) => { const w = pol[(i + 1) % pol.length]; for (let j = 0; j < n; j++) per.push([mezcla(q[0], w[0], j / n), mezcla(q[1], w[1], j / n)]); });
  const M = per.length, V = (k, h, i) => { const q = per[((i % M) + M) % M], a = mezcla(c0[0], q[0], k), r = mezcla(c0[1], q[1], k), p = new T.Vector3(...enCareyB(a, r)), A = new T.Vector3(...enCareyB(a + 0.5, r)), B = new T.Vector3(...enCareyB(a, r - 0.01)), N = new T.Vector3().crossVectors(A.sub(p), B.sub(p)).normalize(); if (N.y < 0) N.negate(); const d = DESPEJA(p.x, p.y, p.z, 1.3, 2.6), o = p.clone().addScaledVector(N, h * d - (1 - d) * 0.9); if (d < 0.98) o.y = Math.min(o.y, altura(p.x, p.z) + h * d + d - 0.25); o.N = N; return o; };
  const F = [[0.985, -0.7], [0.975, 0.42], [0.93, 0.62], [0.9, 0.66], [0.72, 0.84], [0.45, 0.96], [0.2, 1], [0.01, 1]];
  const g = manta(F.length, M, (j, l) => { const [k, h] = F[l], v = V(k, l ? h * alto : h, j), e = vetas[Math.floor((j / M) * 16) % 16]; C.copy(K[l < 3 ? 0 : 1]); if (l >= 3) C.lerp(K[2], paso(0.9, 0.55, k)).lerp(K[3], paso(0.5, 0.1, k)).lerp(K[4], e > 0.62 ? 0.42 * paso(0.95, 0.6, k) : 0); return [v.x, v.y, v.z, `#${C.getHexString()}`]; });
  alDerecho(g[0], V(0.01, 0, 0).N); m.pon(...g);
}
function carey(m) {
  let k = 0; const pon = (pol, alto = 1.5) => placaDeCarey(m, pol, { alto, tonos: CAREY[k % 3], sem: ++k });
  const T1 = (a) => 0.94 - (118 - a) * 0.0019, T2 = (a) => 0.65 - (a - 42) * 0.0012, seis = (a0, a1, f, g, p = 0.012) => { const m0 = (a0 + a1) / 2; return [[a0, f(a0)], [m0, f(m0) + p], [a1, f(a1)], [a1, g(a1)], [m0, g(m0) - p], [a0, g(a0)]]; };
  // Entre las dos vueltas del camino, cuatro grandes; arriba de la segunda, otras tres, que se meten bajo el coral.
  for (const [a, b] of [[49, 68], [69.4, 88.4], [89.8, 108.8], [110.2, 129]]) pon(seis(a, b, (s) => (s > 119 ? 0.93 : T1(s) - 0.05), (s) => T2(s) + 0.055), 1.7);
  for (const [a, b] of [[44, 66], [67.6, 90], [91.6, 114]]) pon(seis(a, b, (s) => T2(s) - 0.055, () => 0.36, 0.006), 1.2);
  for (const [a, b] of [[47, 61], [62.4, 76.4], [77.8, 92]]) pon(seis(a, b, () => 0.985, (s) => T1(s) + 0.042, 0), 0.9);
  for (const [a, b] of [[-14, 12], [13.4, 42], [117, 146], [147.4, 176]]) pon(seis(a, b, () => (a < 0 || a > 140 ? 0.58 : 0.53), () => 0.3, 0.006), 1.4);
  for (const [a, b] of [[131, 152], [153.4, 176]]) pon(seis(a, b, () => 0.945, () => 0.6), 1.9);
  for (const [a, b] of [[27, 47], [6, 25.6]]) pon(seis(a, b, (s) => (s > 40 ? 0.7 : 0.945), () => 0.56), 1.9);
  for (let i = 0; i < 7; i++) { const a = 178 + i * 26; pon(seis(a, a + 24.6, () => 0.945, () => 0.62), 1.9); } for (let i = 0; i < 5; i++) { const a = 184 + i * 34; pon(seis(a, a + 32.6, () => 0.6, () => 0.3), 1.5); }
  // El borde: placas en punta, como los pétalos de una flor; más grandes atrás.
  const N = 24, C = new T.Color();
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * 360 + 7.5 + 0.5, a1 = a0 + 14, K = CAREY[(i + 1) % 3].map((t) => new T.Color(t)), F = [[0.94, 0.6, 1], [0.985, 1.5, 2], [1.04, 1.4, 3], [1.09, 0.4, 2], [1.12, -0.9, 0], [1.09, -2.1, 5], [0.94, -4.8, 5]], S = 8;
    const g = manta(F.length, S, (j, l) => { const u = j / S, a = mezcla(a0, a1, u), [r, h, t] = F[l], b = Math.sin(Math.PI * u) ** 0.7, [x, , z] = enCareyB(a, l > 1 && l < 6 ? r + 0.035 * b : r), nuca = 3 * Math.exp(-(((((a % 360) - 86) / 17)) ** 2)) * paso(0.94, 1.06, r), y = 14.6 + h * (0.55 + 0.45 * b) + nuca + (r < 0.96 ? 1.4 : 0), d = l > 5 ? 1 : DESPEJA(x, y, z, 1.4, 2.8); C.copy(t === 5 ? K[1] : K[t]); if (t === 5) C.multiplyScalar(0.45); else if (j === 0 || j === S) C.lerp(K[0], 0.75); else if (l === 2 && j % 3 === 1) C.lerp(K[4], 0.5); return [x, d < 0.98 ? Math.min(y, altura(x, z) - 0.4 + d * 1.8) : y, z, `#${C.getHexString()}`]; });
    const am = ((a0 + a1) / 2) * (Math.PI / 180); alDerecho(g[0], (q) => (q % F.length < 1 || q % F.length > 3 ? null : { x: Math.cos(am), y: 1, z: Math.sin(am) })); m.pon(...g);
  }
}
/** Una aleta: larga, plana, con el canto de adelante grueso y sus escamas grandes en hilera. */
function aletaDeMar(m, A, cara = [0, 1, 0]) {
  const NA = new T.Vector3(...cara).normalize(), eje = (t) => { const q = c.getPoint(t), d = c.getTangent(t), l = new T.Vector3().crossVectors(d, NA).normalize(), n = new T.Vector3().crossVectors(l, d).normalize(); return { q, d, l, n }; };
  const c = new T.CatmullRomCurve3(A.map(([x, z, y, r]) => new T.Vector3(x, y - r * 0.4, z))), W = (t) => { const s = t * (A.length - 1), i = Math.min(A.length - 2, Math.floor(s)); return mezcla(A[i][3], A[i + 1][3], s - i) * (t < 0.04 ? 0.5 + t * 12 : 1); }, N = 40, S = 22, K = PIEL_B.map((q) => new T.Color(q)), P = new T.Color(PANZA_B), C = new T.Color();
  const g = manta(S + 1, N, (i, j) => { const t = i / N, { q, l, n } = eje(t), a = (j / S) * ARO, u = Math.cos(a), v = Math.sin(a), w = W(t), h = v * w * (v > 0 ? 0.4 : 0.42); C.copy(K[0]).lerp(K[1], v > 0 ? 0.5 * v : 0).lerp(P, v < 0.08 ? 0.92 : v < 0.3 ? 0.4 : 0); q.addScaledVector(l, u * w * 1.02).addScaledVector(n, h + 0.04); return [q.x, q.y, q.z, `#${C.getHexString()}`]; });
  { const p = g[0].attributes.position.array, L = Array.from({ length: N + 1 }, (_, i) => c.getPoint(i / N)), o = p.length / 3 === (N + 1) * (S + 1); alDerecho(g[0], (i) => { const q = L[Math.floor(i / (S + 1))]; return o ? { x: p[i * 3] - q.x, y: p[i * 3 + 1] - q.y, z: p[i * 3 + 2] - q.z } : NA; }); } m.pon(...g);
  // Escamas grandes en los dos cantos; el medio es para caminar.
  for (let i = 0; i < 15; i++) for (const l of [-1, 1]) { const t = 0.07 + i * 0.063, e = eje(t), w = W(t), u = 0.66 * l, k = w * 0.24, q = e.q.addScaledVector(e.l, u * w).addScaledVector(e.n, w * 0.4 * Math.sqrt(1 - u * u)), M4 = new T.Matrix4().makeBasis(e.l, e.n, e.d.clone().negate()).setPosition(q), b = new T.SphereGeometry(1, 7, 5); b.scale(k, 0.18, k * 1.15); b.rotateZ(-0.4 * l); b.applyMatrix4(M4); m.pon(b, i % 3 ? '#34497f' : '#f0dca6'); }
}
/** La cabeza: baja, casi de frente, con los ojos grandes. Trae una estrella de mar pegada en la frente. */
const CAB_B = { x: 7.6, y: 14.4, z: 36.4, ry: -0.22, rx: -0.1, s: 1.12 };
function caraB(m) {
  const A = [[0, 0.3, -9, 4.6, 4, 4.6], [0, 0.8, -5.6, 5.7, 5, 5], [0, 1, -2.4, 6.7, 5.7, 5.2], [0, 0.8, 0.8, 6.8, 5.6, 5], [0, 0.2, 3.8, 6, 4.8, 4.5], [0, -0.3, 5.8, 4.7, 3.7, 3.7], [0, -0.7, 7.2, 3.1, 2.4, 2.6], [0, -1, 8, 1.6, 1.3, 1.5], [0, -1.2, 8.3, 0.05, 0.05, 0.05]];
  anillado(m, A, (_x, y, z, _i, s) => (s < -0.3 && y < -1.6 ? PANZA_B : z > 7 ? '#f0d79b' : PIEL_B[1]), { n: 42, e: 0.95 });
  for (const [x, y, z, a, b, d, c] of [[0, 6.15, 0.4, 2, 0.5, 2.1, '#2f447c'], [-2.9, 5.7, -1.6, 1.8, 0.5, 1.9, '#40599a'], [2.9, 5.7, -1.6, 1.8, 0.5, 1.9, '#40599a'], [0, 6.2, -3.8, 2, 0.5, 1.9, '#40599a'], [-1.5, 5, 3.4, 1.3, 0.45, 1.3, '#40599a'], [1.5, 5, 3.4, 1.3, 0.45, 1.3, '#40599a']]) m.esfera(1, c, { x, y, z, sx: a, sy: b, sz: d, rx: 0.1 + z * 0.09, n: 7, m: 6 });
  for (const l of [-1, 1]) {
    m.esfera(1, PIEL_B[1], { x: 3.9 * l, y: 3.7, z: 3.5, sx: 2, sy: 1.4, sz: 2, n: 20 }); ojoDeTortuga(m, { x: 4 * l, y: 1.9, z: 4.7, ry: 0.5 * l, rx: -0.05, rz: -0.05 * l, s: 1.86 }, { piel: PIEL_B[1], ab: 0.82, iris: '#7a4a2a' });
    m.esfera(1, '#ff9d92', { x: 5 * l, y: -0.9, z: 4.3, sx: 0.5, sy: 0.9, sz: 1.35, ry: -0.5 * l, n: 12 }).esfera(0.26, TINTA_T, { x: 0.75 * l, y: 0, z: 7.95, n: 8 });
    m.tubo([[0.05 * l, -1.6, 8.3], [1.6 * l, -2.05, 7.75], [3.2 * l, -2.2, 6.6], [4.7 * l, -1.8, 5], [5.7 * l, -1, 3.4], [6.15 * l, -0.2, 2.4]], 0.22, TINTA_T, { n: 6, tramos: 26 });
  }
  m.en({ x: -3.6, y: 5.5, z: 2.2, rx: 0.85, ry: -0.5, rz: 0.3, s: 1.15 }, () => estrella(m, '#ff8a4c'));
}
function estrella(m, c = '#ff7f9c') { for (let i = 0; i < 5; i++) { const a = (i / 5) * ARO; m.tubo([[0, 0.1, 0], [Math.sin(a) * 0.7, 0.16, Math.cos(a) * 0.7], [Math.sin(a) * 1.35, 0.02, Math.cos(a) * 1.35]], (t) => 0.46 * (1 - t * 0.72), c, { n: 7, tramos: 5 }); } m.esfera(0.42, '#ffd9a8', { y: 0.32, sy: 0.4, n: 8 }); }
function laMarina() {
  const m = new Modelo(); m.detalle = 1;
  m.tubo([[3, 14.4, 4], [4, 15, 16], [6.4, 14.6, 26], [7.8, 14.4, 33]], (t) => mezcla(9.4, 6, t) * (1 + 0.035 * Math.sin(t * 40)), (_x, y) => (y < 11.4 ? PANZA_B : PIEL_B[0]), { n: 32, tramos: 44 });
  m.en(CAB_B, () => caraB(m)); aletaDeMar(m, ALETAS[0]); aletaDeMar(m, ALETAS[1], [-0.1, 0.55, 0.84]);
  // Atrás, las dos chicas, que hacen de timón, y la colita. La izquierda va más cerrada, para no tapar el túnel del tren.
  for (const l of [-1, 1]) aletaDeMar(m, l > 0 ? [[40, -57, 1, 1.8], [35, -53, 2, 4.4], [28, -45, 4.6, 5.4], [18, -34, 8, 5.4]] : [[-17, -66, 1, 1.8], [-16.4, -60, 2, 4.4], [-14, -51, 4.6, 5.4], [-9, -38, 8, 5.4]]);
  m.tubo([[3, 9, -42], [3, 6, -52], [3, 1.6, -60]], (t) => mezcla(3.4, 0.3, t), PIEL_B[0], { n: 14, tramos: 10 });
  const g = m.geometria(); g.deleteAttribute('hueso'); const a = new T.Mesh(g, pielDeTortuga('vec3(.26,.28,.32)', 'mix(diffuseColor.rgb, vec3(.70,.78,.80), .30)', '.62')); a.castShadow = a.receiveShadow = true; return a;
}
/** Una mesa de coral: un tallo que se abre en un plato ancho, con el filo claro. Encima caben una casa o un mirador. */
function mesa(m, x, y, z, r, [c, c2], h = r * 0.9) {
  const pr = [[r * 0.2, -h], [r * 0.26, -h * 0.62], [r * 0.55, -h * 0.4], [r * 0.9, -h * 0.2], [r, 0], [r * 0.95, 0.24], [r * 0.6, 0.16], [0.01, 0.12]], cs = [c, c, c, c, c2, '#fff1dc', c2, c2].map((q, i) => new T.Color(q).multiplyScalar(i < 2 ? 0.86 : 1)), M = 42, Q = new T.Color();
  const g = manta(pr.length, M, (j, l) => { const a = (j / M) * ARO, k = l > 2 && l < 6 ? 1 + 0.05 * Math.sin(a * 7 + x) + 0.03 * Math.sin(a * 11) : 1; return [x + Math.cos(a) * pr[l][0] * k, y + pr[l][1], z + Math.sin(a) * pr[l][0] * k, `#${Q.copy(cs[l]).multiplyScalar(l < 4 && j % 2 ? 0.8 : 1).getHexString()}`]; }); alDerecho(g[0], (n) => (n % pr.length > 5 ? { x: 0, y: 1, z: 0 } : null)); m.pon(...g);
}
/** Un puñado de tubos, cada uno con su boca oscura; de noche, adentro hay luz. */
function tubos(m, v, x, y, z, s, [c, c2], n = 6) { const az = semilla(Math.round(x * 31 + z * 7) + 900); for (let i = 0; i < n; i++) { const a = i * 2.4 + az(), d = i ? 0.75 + 0.18 * i : 0, h = (3.4 - i * 0.34) * (0.8 + az() * 0.4), r = 0.62 - i * 0.03, X = x + Math.cos(a) * d * s, Z = z + Math.sin(a) * d * s * 0.8; m.en({ x: X, y: y - 0.7, z: Z, rz: -Math.cos(a) * 0.16 * (d ? 1 : 0), rx: Math.sin(a) * 0.16 * (d ? 1 : 0), s }, () => { m.cil(r * 0.66, r, h + 0.7, c, { y: (h + 0.7) / 2, n: 10 }).torno([[r * 0.62, h + 0.66], [r * 1.16, h + 0.7], [r * 1.12, h + 0.86], [r * 0.6, h + 0.8]], c2, { n: 12 }); }); v.en({ x: X, y: y - 0.7, z: Z, rz: -Math.cos(a) * 0.16 * (d ? 1 : 0), rx: Math.sin(a) * 0.16 * (d ? 1 : 0), s }, () => v.pon(new T.CircleGeometry(r * 0.64, 10), '#7ff0da', { y: h + 0.8, rx: -Math.PI / 2 })); } }
/** Un abanico: varillas que se abren y arcos que las cosen. */
function abanico(m, x, y, z, s, [c, c2], ry = 0) { m.en({ x, y: y - 0.3, z, ry, s }, () => { m.cil(0.3, 0.2, 0.9, c, { y: 0.3, n: 7 }); const P = (a, r) => [Math.sin(a) * r * 1.02, 0.6 + Math.cos(a) * r, 0.18 * Math.sin(r * 2 + a)]; for (let i = -5; i <= 5; i++) { const a = i * 0.215, R = 4.2 - Math.abs(i) * 0.17; m.tubo([P(a * 0.6, 0.2), P(a * 0.9, R * 0.5), P(a, R)], (t) => 0.15 - 0.07 * t, i % 2 ? c : c2, { n: 5, tramos: 6 }); } for (const r of [1.4, 2.2, 3, 3.7]) m.tubo(Array.from({ length: 11 }, (_, i) => P((i - 5) * 0.2, r - Math.abs(i - 5) * 0.05)), 0.075, c2, { n: 4, tramos: 20 }); }); }
/** Cuernos de ciervo: ramas que se parten dos veces, con la punta clara. */
function cuernos(m, x, y, z, s, [c, c2], sem = 1) { const az = semilla(sem * 53 + 11), rama = (p, d, l, r, k) => { const q = [p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l]; m.tubo([p, [mezcla(p[0], q[0], 0.5) + d[0] * 0.1, mezcla(p[1], q[1], 0.5) - 0.06 * l, mezcla(p[2], q[2], 0.5)], q], (t) => r * (1 - 0.3 * t), k ? c : c2, { n: 6, tramos: 3 }); if (!k) m.esfera(r * 0.74, '#fff3e0', { x: q[0], y: q[1], z: q[2], n: 7, m: 6 }); else for (let i = 0; i < 2 + (k > 1 ? 1 : 0); i++) { const a = az() * ARO, b = [d[0] + Math.cos(a) * 0.62, d[1] + 0.25, d[2] + Math.sin(a) * 0.5], L = Math.hypot(...b); rama(q, b.map((e) => e / L), l * 0.74, r * 0.7, k - 1); } }; m.en({ x, y: y - 0.3, z, s }, () => { for (let i = 0; i < 4; i++) { const a = i * 1.7 + az(); rama([Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], [Math.cos(a) * 0.5, 0.84, Math.sin(a) * 0.42], 1.5, 0.3, 2); } }); }
/** Un coral cerebro: media bola con surcos. */
function cerebro(m, x, y, z, r, [c, c2]) { const g = manta(20, 12, (i, j) => { const a = (j / 19) * ARO, b = (i / 12) * Math.PI * 0.56, s = Math.sin(a * 9 + Math.sin(b * 8) * 2.4), R = r * (1 + 0.035 * s); return [x + Math.cos(a) * Math.sin(b) * R, y - r * 0.2 + Math.cos(b) * R * 0.86, z + Math.sin(a) * Math.sin(b) * R, s > 0 ? c2 : c]; }); alDerecho(g[0], () => ({ x: 0, y: 1, z: 0 })); m.pon(...g); }
/** La casa caracola: el cuerpo redondo con su puerta y, encima, las vueltas de la concha hasta la punta. */
const arcoB = (w, h) => { const s = new T.Shape(); s.moveTo(-w, 0).lineTo(-w, h - w).absarc(0, h - w, w, Math.PI, 0, true).lineTo(w, 0).lineTo(-w, 0); return s; };
function caracola(m, v, ha, x, y, z, { s = 1, ry = 0, tono = ['#fff0dc', '#f7a58e', '#ffd2b4'], puerta: P = '#1f7f8c', luz = 3.4 } = {}) {
  ambos(m, v, { x, y, z, ry, s }, () => {
    m.torno([[1.9, -0.2], [2.35, 0.5], [2.5, 1.3], [2.3, 2.1], [1.7, 2.6], [0.01, 2.7]], (_x, h) => (h < 0.3 ? tono[1] : tono[0]), { n: 22 });
    // Las vueltas: un cordón gordo que sube en espiral y se va afinando, echado hacia un lado.
    const E = Array.from({ length: 40 }, (_, i) => { const t = i / 39, a = t * ARO * 2.7 + 1.2, r = 1.75 * (1 - t) ** 0.9; return [Math.cos(a) * r + t * 0.9, 2.3 + t * 3.1, Math.sin(a) * r]; }); m.tubo(E, (t) => 0.98 * (1 - t) ** 0.72 + 0.06, (_x, h) => (Math.sin(h * 5.4) > 0.35 ? tono[1] : tono[2]), { n: 10, tramos: 74 });
    for (const [a, w, h, y0, c] of [[0, 0.56, 1.6, 0.02, P], [-0.88, 0.36, 0.72, 1, null], [0.88, 0.36, 0.72, 1, null]]) ambos(m, v, { x: Math.sin(a) * 2.42, z: Math.cos(a) * 2.42, ry: a, rx: -0.03 }, () => { m.pon(new T.ShapeGeometry(arcoB(w + 0.16, h + 0.14)), '#c9745f', { y: y0 - 0.05, z: 0.08 }); (c ? m : v).pon(new T.ShapeGeometry(arcoB(w, h)), c ?? '#ffd98a', { y: y0, z: 0.13 }); });
    ha.push([...enMundo(m, 0, 1.3, 3), luz]);
  });
}
/** El millón: el mirador de la almeja. Dos valvas abiertas y, adentro, la perla que de noche alumbra. */
function almeja(m, v, ha, t) {
  ambos(m, v, { x: t.x + 0.2, y: t.y + 0.1, z: t.z - 0.4, ry: -0.2, s: 1.15 }, () => {
    const valva = (sube) => { const g = manta(5, 26, (j, l) => { const a = ((j / 26) * 1.24 - 0.12) * Math.PI, k = [0.05, 0.4, 0.75, 1, 1.06][l], e = 1 + 0.07 * Math.cos(j * 2.4), r = 3 * k * e, c = Math.cos(a) * r, f = Math.sin(a) * r, h = 0.95 * (1 - k * k) + 0.14 * Math.cos(j * 2.4) * k; return sube ? [c, 0.5 + f * 0.95, -1.3 - h - f * 0.18, l > 3 ? '#fff4e4' : j % 3 ? '#b78be6' : '#d8bdf7'] : [c, 0.62 - h * 0.6, -1.3 + f, l > 3 ? '#fff4e4' : j % 3 ? '#ffc7d2' : '#ffe3e6']; }); alDerecho(g[0], () => (sube ? { x: 0, y: 0.2, z: 1 } : { x: 0, y: 1, z: 0 })); const d = g[0].clone(); m.pon(...g); const q = d.index.array; for (let i = 0; i < q.length; i += 3) [q[i], q[i + 1]] = [q[i + 1], q[i]]; for (let i = 0; i < d.attributes.normal.array.length; i++) d.attributes.normal.array[i] *= -1; m.pon(d, sube ? '#7d58b5' : '#c98aa6'); };
    valva(true); valva(false); m.cil(1.5, 1.9, 0.5, '#e9c9a8', { y: 0.05, z: -0.4, n: 14 }); v.esfera(0.86, '#fff3d6', { y: 1.35, z: -0.5, n: 18 }); ha.push([...enMundo(m, 0, 1.6, 0.6), 6]);
  });
}
/** La llegada: una banca de coral y la bandera, sola contra el cielo. */
function llegada(m, v, ha, b, o) {
  const y = altura(o.x, o.z) + 0.05; m.en({ x: o.x + 1.5, y, z: o.z - 0.7 }, () => { m.bloque(2.3, 0.2, 0.7, '#ffd9b8', { y: 0.62, r: 0.08 }); for (const s of [-0.8, 0.8]) m.cil(0.32, 0.22, 0.6, '#ff8f7a', { x: s, y: 0.3, n: 8 }); });
  b.push([o.x - 1.9, y - 0.1, o.z + 0.2, 7.6, 1.35, '#ffb43c']); void v; void ha;
}
function propio(m, v, ha) {
  carey(m); const K = CORAL, en = (x, z) => altura(x, z);
  // El plato de cada pico: el arrecife se corona de mesas, y el de los tres hermanos también.
  const [cu, os, de, iz, fin] = PICOS; mesa(m, de[0] + 1, de[2] + 1.2, de[1], 7.4, K.rosa, 6); mesa(m, iz[0] - 0.6, iz[2] + 0.6, iz[1] + 0.6, 6.4, K.naranja, 5.4); mesa(m, fin[0] + 2, fin[2] - 1, fin[1] + 1, 5.4, K.lila, 5); mesa(m, cu[0] - 9, 49.6, cu[1] - 5, 5, K.amarillo, 6); mesa(m, cu[0] + 9.6, 50.6, cu[1] - 5, 4.6, K.menta, 6); void os;
  caracola(m, v, ha, de[0] + 1.4, de[2] + 1.3, de[1] + 0.4, { s: 1.06, ry: 0.16 }); caracola(m, v, ha, iz[0] - 0.6, iz[2] + 0.7, iz[1] + 0.8, { s: 0.94, ry: -0.2, tono: ['#fdf3e2', '#b48ae0', '#e4cff8'], puerta: '#d9604c' });
  // La de los 100 mil, en la arena, junto a la aleta. Otra a media ladera.
  const c = rellanos.cabana; caracola(m, v, ha, c.x, c.y + 0.1, c.z - 0.5, { s: 1.3, luz: 5, ry: 0.1 }); almeja(m, v, ha, rellanos.torre); { const [x, , z] = enCareyB(141, 0.55); caracola(m, v, ha, x, en(x, z) + 0.2, z, { s: 0.86, ry: -0.5, tono: ['#fff6e6', '#4fb3b0', '#bdeee0'], puerta: '#e2504e' }); }
  // El jardín: grande lo que se ve de lejos, chico lo de la orilla del camino.
  const libre = (x, z, r) => !camino.some((q) => Math.hypot(q.p.x - x, q.p.z - z) < r), si = (x, z, r, f) => { if (libre(x, z, r)) f(en(x, z)); };
  for (const [x, z, s, k, ry] of [[-14.4, -3, 1.05, 'rosa', 0.2], [17.6, -4.6, 1.15, 'rojo', -0.2], [31, -3, 0.95, 'amarillo', 0.3], [-27, -5, 0.9, 'lila', 0.4], [4.4, -11, 1.2, 'naranja', 0]]) si(x, z, 1.1, (y) => abanico(m, x, y, z, s * 1.4, K[k], ry));
  for (const [x, z, s, k, n] of [[-1.6, 0.6, 1, 'lila', 6], [14.6, 0.8, 0.94, 'amarillo', 6], [-13, 0.6, 0.8, 'menta', 5], [28.6, 1.4, 0.95, 'naranja', 6], [6.4, 8.4, 0.8, 'rosa', 5], [-20.6, 9.8, 0.8, 'amarillo', 5]]) si(x, z, 1.4, (y) => tubos(m, v, x, y, z, s * 1.35, K[k], n));
  let n = 0; for (const [x, z, s, k] of [[-4.6, -1.4, 1.05, 'naranja'], [19, 5.4, 1, 'rosa'], [-17.6, -5.4, 1.1, 'amarillo'], [33.6, -6, 1.1, 'menta'], [13.4, 8.6, 0.8, 'lila'], [-9.6, 8.2, 0.85, 'rojo'], [-29, 2, 0.9, 'rosa'], [16, -12, 1.2, 'lila'], [-2, -14, 1.2, 'rosa']]) si(x, z, 1.2, (y) => cuernos(m, x, y, z, s * 1.4, K[k], ++n));
  for (const [x, z, r, k] of [[-0.6, 9.6, 1.7, 'menta'], [24, 6.4, 1.8, 'amarillo'], [-15, 6.8, 1.5, 'lila'], [9.6, 2, 1.2, 'rosa'], [-24, -2, 1.6, 'menta'], [22.4, -6, 1.6, 'naranja'], [17, 9, 1.9, 'rosa'], [-6, 6.4, 1.3, 'amarillo'], [30, 4, 1.7, 'lila']]) si(x, z, r + 0.9, (y) => cerebro(m, x, y, z, r * 1.25, K[k]));
  // Luces del arrecife: puntitos turquesa que solo se notan de noche.
  const az = semilla(417); for (let i = 0; i < 150; i++) { const a = az() * 180, r = 0.2 + az() * 0.42, [x, , z] = enCareyB(a, r); if (!libre(x, z, 1.2)) continue; const y = en(x, z); v.esfera(0.15 + az() * 0.15, ['#8ff5e0', '#b9a2ff', '#ffb3cf'][i % 3], { x, y: y + 0.12, z, n: 6, m: 5 }); }
  asiento(m, rellanos.osos, { arriba: '#ffc0a6', tapa: ['#ffd2bd', '#ffb79a'], canto: ['#ff8f7a', '#f7767a', '#ffa36e'], pie: ['#c9566a', '#d4685c', '#b84a68'], ancho: [5.4, 5.2] });
}
/** El agua que todavía le escurre: del borde al arroyo, al mar y entre placa y placa. */
function agüita(G, m) {
  G.add(laMarina()); const f = (a, b, w0, w1, arco = 0.5) => G.add(new T.Mesh(cortina(a, b, w0, w1, arco), m)), borde = (a, y) => { const [x, , z] = enCareyB(a, 1.13); return [x, y, z]; };
  const p = borde(64, 14.2); f(p, [p[0] + 0.5, altura(p[0] + 0.5, p[2] + 2.4) + 0.1, p[2] + 2.4], 1.3, 1.9); for (const [a, w] of [[108, 0.9], [8, 1.2], [-14, 1], [186, 1.1]]) { const q = borde(a, 14), k = a > 90 && a < 120 ? [0, 1.6] : [a < 90 ? 1.4 : -1.4, 0.4], X = q[0] + k[0], Z = q[2] + k[1]; f(q, [X, Math.max(0, altura(X, Z)) + 0.1, Z], w * 0.8, w * 1.2); }
}
const nubesPropias = () => algodon([[92, 21, -40, 5]]);
