// Las piezas de las islas de hielo: los racimos de cristales que cuelgan, la nieve de encima, los islotes que suben y bajan, los escalones de témpano, el iglú de la llegada y la cascada de la que nace el río.
const { ISLAS, borde, dentro, encima } = SUYO;
const MADC1 = ['#b98246', '#a56b41', '#c78f52', '#94603a'];
/** Los islotes sueltos: [x, y, z, radio, cuánto cuelga]. Nadie los pisa: son los que flotan de verdad. */
const ISLOTES = [[49.6, 60.4, -14, 2.7, 4.2], [20.2, 59, -13, 2.1, 3.4], [77.4, 53.6, -9, 3, 5], [73.6, 38.6, -4, 2.3, 4], [-6.4, 33.4, -7, 2.3, 3.8], [46.8, 40.6, -12, 2.2, 3.6], [15.6, 49.6, -12, 1.5, 2.5], [84, 44.8, -14, 1.9, 3.2]];
/** El hielo y la nieve, con un solo material. `cara`: x, del centro (0) al filo (±1) de la cara; y, de arriba (0) a la punta (1); z, a qué isla pertenece (más de 9: flota); w, hielo (0), nieve (1) o ramas (2). */
const HIELO_ISLA = {
  cabezaV: 'attribute vec4 cara; varying vec4 vCara; uniform float uReloj;', vertice: 'vCara = cara; if (cara.z > 9.) transformed.y += sin(uReloj*.5235988 + cara.z*2.1)*.55;',
  cabeza: `varying vec4 vCara; uniform float uReloj; ${RUIDO}`,
  color: `
  if (vCara.w < .5) {
    float t = vCara.y, u = abs(vCara.x); vec3 h = diffuseColor.rgb;
    // Arriba, escarchado; en medio, hondo; la punta, casi agua. Capas de aire a lo ancho y una grieta clara de vez en cuando.
    h = mix(h, vec3(.50,.78,.90), smoothstep(.26, .0, t)*.6); h = mix(h, vec3(.22,.68,.80), smoothstep(.5, 1., t)*.55);
    float ca = ruido(vec2(vMundo.y*1.1 + vCara.z*7., (vMundo.x + vMundo.z)*.12)); h *= .86 + .28*ca; h = mix(h, vec3(.66,.90,.96), smoothstep(.035, .0, abs(ca - .62))*.5);
    h = mix(h, vec3(.78,.95,1.), smoothstep(.84, .98, u)*.5); diffuseColor.rgb = h;
  } else if (vCara.w < 1.5) diffuseColor.rgb *= .96 + .06*ruido(vMundo.xz*.8);`,
  brillo: `{
  vec3 vv = normalize(vViewPosition); float hielo = step(vCara.w, .5), fz = pow(1. - abs(dot(vv, normal)), 2.4), sp = pow(max(dot(normalize(vv + uSolVista), normal), 0.), 30.);
  outgoingLight += hielo*(vec3(.16,.34,.40)*fz + vec3(.9,.92,.85)*sp*.35 + diffuseColor.rgb*vec3(.10,.30,.32)*smoothstep(.2, 1., vCara.y))*(1. - uNoche*.85);
  // De noche el frío respira: se enciende la isla de abajo, luego la que sigue, y así hasta la cumbre. Una vuelta cada 40 segundos.
  float k = min(vCara.z, 3.5), v = smoothstep(.17, .0, abs(fract(uReloj/40. - k*.17 + .3) - .5));
  outgoingLight += hielo*diffuseColor.rgb*vec3(.40,1.05,1.15)*uNoche*(.34 + .30*vCara.y + 1.25*v*(.5 + .5*vCara.y)); }`,
};
/** Junta caras planas: posición, normal, color y `cara`. */
function caras() {
  const p = [], n = [], c = [], k = [], a = new T.Vector3(), b = new T.Vector3(), t = new T.Color();
  const tri = (A, B, C, tono, ka, kb, kc) => { a.set(B[0] - A[0], B[1] - A[1], B[2] - A[2]).cross(b.set(C[0] - A[0], C[1] - A[1], C[2] - A[2])).normalize(); p.push(...A, ...B, ...C); t.set(tono); for (let i = 0; i < 3; i++) { n.push(a.x, a.y, a.z); c.push(t.r, t.g, t.b); } k.push(...ka, ...kb, ...kc); };
  return { tri, p, n, c, k };
}
const AZULES = ['#1c6ea8', '#2b83bb', '#3b98ca', '#2374b4', '#4fabd6', '#185f98'];
/** Un cristal que cuelga: prisma de cinco a siete lados, cortado en punta al sesgo. */
function cristal(Q, az, [x, y, z], r, L, isla, sale = [0, 0]) {
  const N = 5 + Math.floor(az() * 3), g = az() * ARO, tono = AZULES[Math.floor(az() * 6)], pie = r * (1 + az() * 0.9), A = [], B = [], fx = x + sale[0], fz = z + sale[1], punta = [fx + (az() - 0.5) * r * 0.7, y - L, fz + (az() - 0.5) * r * 0.7];
  for (let i = 0; i < N; i++) { const a = g + ((i + (az() - 0.5) * 0.35) / N) * ARO, q = r * (0.86 + az() * 0.28); A.push([x + Math.cos(a) * q, y, z + Math.sin(a) * q]); B.push([fx + Math.cos(a) * q * 0.88, y - Math.max(L * 0.25, L - pie * (0.8 + 0.5 * az())), fz + Math.sin(a) * q * 0.88]); }
  const h = (q) => (y - q[1]) / L;
  for (let i = 0; i < N; i++) { const j = (i + 1) % N; Q.tri(A[i], A[j], B[i], tono, [-1, 0, isla, 0], [1, 0, isla, 0], [-1, h(B[i]), isla, 0]); Q.tri(A[j], B[j], B[i], tono, [1, 0, isla, 0], [1, h(B[j]), isla, 0], [-1, h(B[i]), isla, 0]); Q.tri(B[i], B[j], punta, tono, [-1, h(B[i]), isla, 0], [1, h(B[j]), isla, 0], [0, 1, isla, 0]); }
}
/** La nieve de encima: sigue la loma, hace el labio y chorrea por el canto. `alto(x, z)`: hasta dónde llega. */
function nieveDe(Q, N, M, en, isla, hasta) {
  const V = (i, j) => en((i / N) * ARO, j), T2 = [], C = new T.Color();
  for (let i = 0; i < N; i++) { T2.push([]); for (let j = 0; j <= M; j++) T2[i].push(V(i, j)); }
  // Normales suaves: se promedian por vértice.
  const nor = T2.map((l) => l.map(() => new T.Vector3())), a = new T.Vector3(), b = new T.Vector3(), w = (q) => new T.Vector3(...q);
  const F = []; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const i2 = (i + 1) % N; F.push([[i, j], [i, j + 1], [i2, j]], [[i2, j], [i, j + 1], [i2, j + 1]]); }
  for (const f of F) { const [x, y, z] = f.map(([i, j]) => w(T2[i][j])); a.subVectors(y, x).cross(b.subVectors(z, x)); for (const [i, j] of f) nor[i][j].add(a); }
  { const s = new T.Vector3(); nor.forEach((l) => s.add(l[1])); nor.forEach((l) => l[0].copy(s)); }
  for (const f of F) for (const [i, j] of f) { const q = T2[i][j], v = nor[i][j].clone().normalize(); Q.p.push(...q); Q.n.push(v.x, v.y, v.z); C.set(j <= hasta ? '#ffffff' : j === hasta + 1 ? '#eef7fb' : j === hasta + 2 ? '#cfe8f3' : '#9fd0e6'); Q.c.push(C.r, C.g, C.b); Q.k.push(0, 0, isla, 1); }
}
/** Un pinito de tres faldas, nevado. */
function pinito(m, x, y, z, s, i = 0) { m.cil(0.13 * s, 0.17 * s, 0.9 * s, '#7a4f2e', { x, y: y + 0.3 * s, z, n: 6 }); for (const [r, h, u] of [[1.05, 1.5, 1.15], [0.82, 1.35, 1.95], [0.55, 1.2, 2.7]]) m.pon(tallada(new T.ConeGeometry(r * s, h * s, 8, 1)), ['#4f8f86', '#f2fafb'], { x, y: y + u * s, z, ry: i + u }); }
function lasIslas() {
  const Q = caras(), az = semilla(83);
  ISLAS.forEach(({ c, r, hondo }, k) => {
    const s = k === 2 ? 2.9 : 2.45, mia = camino.filter((q) => q.que === 'rama' && dentro(k, q.p.x, q.p.z) < 1.05 && Math.abs(q.p.y - encima(k, q.p.x, q.p.z)) < 2.6);
    for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) {
      const x = c[0] + (i + (j & 1 ? 0.5 : 0)) * s * 1.02 + (az() - 0.5) * 0.7, z = c[2] + j * s * 0.88 + (az() - 0.5) * 0.7, q = dentro(k, x, z); if (q > 0.91) continue;
      const L = Math.max(1.8, hondo * (1 - q ** 1.5) * (0.62 + az() * 0.5) + 1.7 + az() * 1.3), u = (x - c[0]) * 0.05, w = (z - c[2]) * 0.05;
      cristal(Q, az, [x, c[1] - 0.7, z], s * (0.56 + az() * 0.12), L, k, [u * L * 0.18, w * L * 0.18]);
    }
    // La loma, con la repisa del camino cavada; el labio redondo y lo que chorrea.
    const M = k === 2 ? 32 : 25, N = k === 2 ? 150 : 116, H = M - 5;
    nieveDe(Q, N, M, (a, j) => {
      const a1 = -a, R = borde(k, a1), co = Math.cos(a1), si = Math.sin(a1), g = 0.5 + 2.6 * Math.max(0, ruido(co * 3.4 + k * 5, si * 3.4 + 9) - 0.28) ** 1.4 + 0.5 * ruido(a1 * 9, k), f = Math.max(0, j - H), q = f ? [1, 1.035, 1.05, 1.035, 1, 0.93][f] : j / H, x = c[0] + co * R * r[0] * q, z = c[2] + si * R * r[1] * q;
      let y = encima(k, x, z), d = 99, m = null; if (f < 2) for (const p of mia) { const e = Math.hypot(p.p.x - x, p.p.z - z); if (e < d) { d = e; m = p; } }
      if (m) y = mezcla(m.p.y - 0.16, y, paso(1.35, 2.9, d));
      return [x, y - (f ? [0, 0.12, 0.42, 0.5 + g * 0.5, 0.5 + g, 0.4 + g][f] : 0), z];
    }, k, H);
  });
  for (const [k, [x, y, z, r, L]] of ISLOTES.entries()) {
    const id = 10 + k; cristal(Q, az, [x, y - 0.3, z], r * 0.6, L * 1.3, id); for (let i = 0; i < 7; i++) { const a = (i / 7) * ARO + az(); cristal(Q, az, [x + Math.cos(a) * r * 0.56, y - 0.35, z + Math.sin(a) * r * 0.5], r * (0.34 + az() * 0.12), L * (0.4 + az() * 0.45), id); }
    nieveDe(Q, 22, 7, (a, j) => { const a1 = -a, R = r * (1 + 0.1 * Math.sin(a1 * 3 + k)), g = 0.2 + 0.5 * ruido(Math.cos(a1) * 2 + k, Math.sin(a1) * 2), q = [0, 0.35, 0.65, 0.88, 1.02, 1.05, 1, 0.9][j]; return [x + Math.cos(a1) * R * q, y + [0.75, 0.66, 0.5, 0.32, 0.05, -0.25, -0.35 - g, -0.3 - g][j] * r * 0.5, z + Math.sin(a1) * R * q * 0.9]; }, id, 4);
    if (k % 2 === 0) for (const [d, s] of [[0, 1], [0.95, 0.66]]) for (const [cr, h, u] of [[1, 1.5, 1], [0.78, 1.35, 1.75], [0.5, 1.2, 2.45]]) { const X = x + d * r * 0.5, S = s * r * 0.34, Y = y + r * 0.26 + u * S; for (let i = 0; i < 7; i++) { const a = (i / 7) * ARO, b = ((i + 1) / 7) * ARO, p = (t) => [X + Math.cos(t) * cr * S, Y - h * S * 0.5, z + Math.sin(t) * cr * S]; Q.tri([X, Y + h * S * 0.5, z], p(b), p(a), i % 3 ? '#7fb3ad' : '#e9f5f7', ...Array(3).fill([0, 0, id, 2])); } }
  }
  const g = new T.BufferGeometry(); for (const [n, l, d] of [['position', Q.p, 3], ['normal', Q.n, 3], ['color', Q.c, 3], ['cara', Q.k, 4]]) g.setAttribute(n, new T.Float32BufferAttribute(l, d));
  const o = new T.Mesh(g, mate({}, HIELO_ISLA)); o.castShadow = o.receiveShadow = true; return o;
}
const ESCARCHA = ['#a7d6ea', '#8fc8e2', '#bfe3f1', '#7dbbdb'];
/** El camino de arriba: sobre cada isla, losas de hielo con su canto; entre una y otra, escalones de témpano, cada uno su islita, con su cuerda. */
function escalera(m, tr) {
  const az = semilla(29), enIsla = (i) => ISLAS.some((_, k) => dentro(k, camino[i].p.x, camino[i].p.z) < 0.99 && Math.abs(camino[i].p.y - encima(k, camino[i].p.x, camino[i].p.z)) < 2.6);
  // En pedazos: sobre una isla o en el aire.
  const T1 = []; for (let i = tr[0]; i <= tr[1]; i++) { const e = enIsla(i), u = T1.at(-1); if (u && u.e === e) u.b = i; else T1.push({ e, a: u ? u.b : i, b: i }); }
  for (const { e, a, b } of T1.filter((q) => q.b > q.a)) {
    const t2 = [a, b], L = largoDe(t2), s = (t) => mezcla(largos[a], largos[b], t), ej = (t) => camino[Math.min(b, Math.round(mezcla(a, b, t)))];
    if (e) {
      const n = Math.round(L / 0.74);
      for (let i = 0; i <= n; i++) {
        const t = i / n, q = ej(t), ry = Math.atan2(q.t.x, q.t.z), [x, y, z] = enTramo(t2, t, (az() - 0.5) * 0.12, 0), cu = sube(q, Math.round(mezcla(a, b, t)));
        m.hueso = LOSA(s(t)); m.bloque(1.9 + az() * 0.2, 0.3, 0.64, ESCARCHA[Math.floor(az() * 4)], { x, y: y - 0.06, z, ry: ry + (az() - 0.5) * 0.08, rx: -Math.atan(cu), r: 0.08 });
        for (const l of [-1, 1]) { const [u, v, w] = enTramo(t2, t, 1.14 * l, 0.02); m.bloque(0.3, 0.52 + az() * 0.1, 0.66, ESCARCHA[(i + 1) % 4], { x: u, y: v, z: w, ry: ry + (az() - 0.5) * 0.1, rx: -Math.atan(cu), r: 0.09 }); }
        m.hueso = 0;
      }
      continue;
    }
    const n = Math.max(3, Math.round(L / 1.08));
    for (let i = 0; i <= n; i++) {
      const t = i / n, q = ej(t), ry = Math.atan2(q.t.x, q.t.z) + (az() - 0.5) * 0.1, [x, y, z] = enTramo(t2, t, 0, 0), h = 1.3 + az() * 1.5;
      m.hueso = LOSA(s(t)); m.bloque(2.5 + az() * 0.24, 0.36, 0.98, ESCARCHA[i % 4], { x, y: y - 0.1, z, ry, r: 0.09 }); m.hueso = 0;
      // Lo que cuelga de cada escalón: tres cristales cortos.
      for (const [l, g, k] of [[-0.66, 0.5, 0.6], [0.05, 0.62, 1], [0.72, 0.46, 0.7]]) { const [u, v, w] = enTramo(t2, t, l, -0.24); m.pon(tallada(new T.CylinderGeometry(g * 0.98, g * 0.66, h * k * 0.6, 6, 1)), ['#3d97c6', '#7cc4e0'], { x: u, y: v - h * k * 0.3, z: w, ry: az() * 3, sz: 0.82 }).pon(tallada(new T.ConeGeometry(g * 0.66, h * k * 0.5, 6, 1)), ['#8adbe8', '#4fb0d4'], { x: u, y: v - h * k * 0.85, z: w, rx: Math.PI, ry: az() * 3, sz: 0.82 }); }
    }
    const k = Math.max(2, Math.round(L / 2.9));
    for (const l of [-1.2, 1.2]) { const P = []; for (let i = 0; i <= k; i++) { m.tubo([enTramo(t2, i / k, l, -0.3), enTramo(t2, i / k, l, 1.12)], 0.09, '#7a4f2e', { n: 6, tramos: 1 }); const [x, y, z] = enTramo(t2, i / k, l, 1.2); m.esfera(0.14, '#ffffff', { x, y, z, sy: 0.7, n: 7 }); P.push(enTramo(t2, i / k, l, 1.02)); if (i < k) P.push(enTramo(t2, (i + 0.5) / k, l, 0.72)); } m.tubo(P, 0.055, '#ecd9a8', { n: 5, tramos: k * 6 }); }
  }
}
/** El iglú: hiladas de bloques, su túnel de entrada y la luz adentro. */
function iglu(m, v, ha, x, y, z, R, ry) {
  m.en({ x, y, z, ry }, () => {
    m.pon(new T.SphereGeometry(R * 0.965, 26, 12, 0, ARO, 0, Math.PI / 2), ['#5da3c8', '#8cc4de'], {});
    const az = semilla(3); let e = 0;
    for (let j = 0; j < 6; j++) {
      const a0 = e, a1 = Math.min(1.42, e + 0.25), am = (a0 + a1) / 2, rr = R * Math.cos(am), n = Math.max(5, Math.round((ARO * rr) / 1)); e = a1 + 0.012;
      for (let i = 0; i < n; i++) { const g = ((i + (j % 2) * 0.5) / n) * ARO, d = Math.abs(Math.atan2(Math.sin(g), Math.cos(g))); if (j < 3 && d < 0.42) continue; m.en({ ry: g }, () => m.bloque((ARO * rr) / n - 0.07, R * 0.245, 0.34, ['#eef8fc', '#dcf0f8', '#ffffff', '#cde7f3'][Math.floor(az() * 4)], { y: R * Math.sin(am), z: R * Math.cos(am) - 0.05, rx: -am, r: 0.07 })); }
    }
    m.esfera(R * 0.26, ['#ffffff', '#eef8fc'], { y: R * 0.97, sy: 0.35, n: 12 });
    for (const [q, zz] of [[0, 0.95], [1, 1.24]]) for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI; m.bloque(0.42, 0.34, R * 0.3, q ? '#ffffff' : '#dcf0f8', { x: Math.cos(a) * 1.02, y: Math.sin(a) * 1.12 + 0.1, z: R * zz, rz: a - Math.PI / 2, r: 0.07 }); }
    m.pon(new T.CylinderGeometry(0.86, 0.86, 0.06, 20), '#7a3f1d', { y: 0.42, z: R * 1.02, rx: Math.PI / 2 });
    for (const [a, s] of [[1.9, 0.9], [-1.7, 0.7], [0.8, 0.6], [3.2, 0.8]]) m.esfera(s, ['#dff0f8', '#ffffff'], { x: Math.sin(a) * R * 1.02, y: 0, z: Math.cos(a) * R * 1.02, sy: 0.4, n: 12 });
  });
  v.en({ x, y, z, ry }, () => v.pon(new T.CylinderGeometry(0.74, 0.8, 0.06, 20), '#ffd98a', { y: 0.36, z: R * 1.05, rx: Math.PI / 2 }));
  ha.push([x + Math.sin(ry) * R * 1.3, y + 0.8, z + Math.cos(ry) * R * 1.3, 3.6]);
}
function llegada(m, v, ha, b, o) {
  iglu(m, v, ha, o.x + 0.4, o.y - 0.1, o.z - 0.5, 3.1, 0.5);
  b.push([o.x - 3.2, o.y - 0.2, o.z + 0.6, 7.4, 1.35, '#ffb43c']);
}
/** De dónde sale el agua de la isla grande: una boca de hielo, bajo el labio de nieve. */
const BOCA = [44.2, 47.6, 4.3];
function propio(m, v, ha) {
  for (const t of tramosDe('rama')) escalera(m, t);
  // Del iglú a donde están los tres: unos témpanos sueltos, sin cuerda.
  const az = semilla(41); for (let i = 0; i < 6; i++) { const t = i / 5, x = mezcla(51.4, 55.6, t), y = mezcla(50, 46, t ** 0.9), z = mezcla(0.4, 2.6, Math.sin(t * 2)), s = 0.8 + az() * 0.35; m.pon(tallada(new T.CylinderGeometry(s, s * 0.8, 0.4, 7)), '#f4fbff', { x, y, z, ry: i }).pon(tallada(new T.ConeGeometry(s * 0.82, 1.3 + az(), 6, 1)), ['#7cc4e0', '#3d97c6'], { x, y: y - 0.8, z, rx: Math.PI, ry: i }); }
  // Pinos, uno que otro, detrás del camino.
  for (const [i, [k, x, z, s]] of [[0, 21, 5.6, 1.15], [0, 23.4, 4.6, 0.85], [0, 37, 9.6, 0.8], [1, 13.8, -2.6, 1.2], [1, 16.6, -0.6, 0.9], [1, 11.8, -4.4, 0.8], [2, 26.2, -5, 1.35], [2, 28.6, -7.4, 1.05], [2, 24.4, -7.4, 0.9], [2, 49.4, -8, 1.1], [3, 67.6, -3.4, 1.15], [3, 65.6, -5.6, 0.9], [3, 55.4, -4.4, 1]].entries()) pinito(m, x, encima(k, x, z), z, s, i);
  // La boca del agua, con carámbanos.
  const [x, y, z] = BOCA; m.esfera(1.75, ['#1b5580', '#0b2740'], { x, y: y + 0.35, z: z - 0.62, sy: 0.72, sz: 0.5, n: 18 });
  for (let i = 0; i < 13; i++) { const a = (i / 12 - 0.5) * 4.4 + (az() - 0.5) * 0.3, u = Math.abs(a) / 2.2, L = 0.35 + az() * 0.8 + u ** 2 * (1.6 + az() * 1.6), g = 0.1 + L * 0.07; m.cil(0.012, g, L, ['#e9fbff', '#7fc4e4'], { x: x + a, y: y + 1.55 - u * 0.35 - L / 2, z: z + 0.3 - u * 0.35, n: 7 }); }
  void v; void ha;
}
/** La cascada: hilos que se abren al caer, con el borde deshecho y transparente; abajo, ondas en la poza y una nubecita de rocío. De noche toma el azul de las islas. Una sola malla. `cual`: hilos (0), ondas (1) o rocío (2). */
function cascadaIsla([ax, ay, az0], [bx, by, bz]) {
  const pos = [], uv = [], cual = [], ix = [], alto = ay - by, n = 40, C = 10;
  const tela = (w0, w1, atras, fase) => {
    const b0 = pos.length / 3;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= C; j++) {
      const t = i / n, s = (j / C) * 2 - 1, h = Math.min(1, 1 - (1 - t) ** 2.6), w = mezcla(w0, w1, t ** 0.8);
      pos.push(mezcla(ax, bx, h) + s * w, ay - alto * t ** 1.5 - s * s * 0.3 * (1 - t), mezcla(az0, bz, h) + (1 - s * s) * 0.5 * (0.4 + t) - atras); uv.push(s, t); cual.push(fase);
      if (i < n && j < C) { const k = b0 + i * (C + 1) + j; ix.push(k, k + C + 1, k + 1, k + 1, k + C + 1, k + C + 2); }
    }
  };
  tela(1.05, 2.9, 0.55, 0.3); tela(0.9, 2.1, 0, 0);
  const plano = (x, y, z, w, h, tipo, tumba) => { const k = pos.length / 3; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x + u * w, y + (tumba ? 0 : v * h), z - (tumba ? v * h : 0)); uv.push(u, v); cual.push(tipo); } ix.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  plano(bx, by + 0.1, bz + 1, 3.4, 2.3, 1, true);
  for (const [dx, dy, dz, r, f] of [[-1.9, 1.1, 0.5, 2.5, 0], [2, 1.2, 0.7, 2.6, 0.13], [0.1, 1.5, 1.3, 3.1, 0.26], [-3.5, 0.7, 0.9, 1.8, 0.39], [3.6, 0.7, 1, 1.9, 0.52], [0.4, 3.2, 0.4, 2.3, 0.65]]) plano(bx + dx, by + dy, bz + dz, r, r * 0.72, 2.05 + f, false);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('cual', new T.Float32BufferAttribute(cual, 1)); g.setIndex(ix);
  const o = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { ...U, ...UA }, transparent: true, depthWrite: false,
    vertexShader: 'attribute float cual; varying vec2 vS; varying vec3 vMundo; varying float vC; void main(){ vS = uv; vC = cual; vMundo = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying vec2 vS; varying vec3 vMundo; varying float vC; uniform vec3 uRio, uRioBajo, uEspuma; ${NIEBLA} ${RUIDO}
      void main(){
        vec3 claro = mix(uEspuma, vec3(.20,.47,.74), uNoche), hondo = mix(mix(uRio, uEspuma, .10), vec3(.045,.17,.36), uNoche), c; float a;
        if (vC < .9) {
          // Los hilos: se tuercen un poco, unos anchos y otros finos, y corren más deprisa cuanto más caen.
          float fa = vC*31., t = vS.y, y = pow(t, .72)*9., tu = (ruido(vec2(vS.x*1.4 + fa, y*.7 - uTiempo*.9)) - .5)*.62, x = vS.x + tu*t;
          float h = ruido(vec2(x*2.6 + fa, y*.75 - uTiempo*1.25))*.5 + ruido(vec2(x*6.5 + fa, y*1.1 - uTiempo*2.1))*.32 + ruido(vec2(x*15. + fa, y*2.2 - uTiempo*3.4))*.18;
          float orilla = smoothstep(1., mix(.72, .30, t), abs(x) + (ruido(vec2(x*6. + fa, y*.9 - uTiempo*2.6)) - .5)*.5*t);
          c = mix(hondo, claro, smoothstep(.42, .60, h)); a = orilla*mix(.97, .58 + .42*smoothstep(.36, .54, h), smoothstep(.10, .75, t))*(vC > .1 ? .55 : 1.);
          a *= smoothstep(0., .03, t)*mix(1., .55, smoothstep(.90, 1., t));
        } else if (vC < 1.5) {
          float r = length(vS), on = sin(r*17. - uTiempo*3.1 + ruido(vMundo.xz*1.7)*2.4); c = claro; a = smoothstep(.45, .95, on)*smoothstep(1., .55, r)*.55 + smoothstep(.55, .1, r)*.6;
        } else {
          float f = fract(vC)*40., r = length(vS + (vec2(ruido(vMundo.xy*.8 + f + uTiempo*.22), ruido(vMundo.yx*.8 - f - uTiempo*.19)) - .5)*.75); c = mix(mix(vec3(.80,.93,1.), vec3(.24,.52,.80), uNoche), uEspuma, .12); a = smoothstep(.95, .10, r)*(.66 + .06*sin(uTiempo*.7 + f));
        }
        if (a < .01) discard;
        gl_FragColor = vec4(conNiebla(c, vMundo), min(a, 1.));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  o.renderOrder = 2; return o;
}
function agüita(G, m) {
  G.add(lasIslas());
  const y0 = altura(44, 9.4), f = (g) => G.add(new T.Mesh(g, m));
  f(remanso(44, y0 + 0.3, 10, 3.6, 2.4)); G.add(cascadaIsla(BOCA, [44, y0 + 0.35, 8.9]));
}
const nubesPropias = () => algodon([[88, 27, -36, 5], [95, 25.6, -38, 6], [-32, 24, -36, 4]]);
