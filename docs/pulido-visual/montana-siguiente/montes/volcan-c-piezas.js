// El volcán C (composición, en bloques): la laguna y sus pozas metidas en la ladera, la cueva de donde nace la cascada, los bejucos de la pared, los maquilishuats del borde bajo,
// el portal del beneficio, el cafetín sobre la laguna y el mirador del borde.
const POZAS = SUYO.POZAS;
const ROSAS = [['#d8468f', '#ffb3d6'], ['#e35a9c', '#ffc6e0'], ['#c93a86', '#ff9ecb'], ['#ee7fb4', '#ffd9ea']];
/** El agua, en una sola malla: 0, la cal del borde; 1, la superficie; 2, lo que cae. */
const AGUA_POZAS = { cabezaV: 'attribute float hueso; varying float vCae;', vertice: 'vCae = hueso;', cabeza: `varying float vCae; ${RUIDO}`, color: `
  if (vCae > 1.5) { float n = ruido(vec2(vMundo.x*2.9 + vMundo.z*1.3, vMundo.y*.55 + uTiempo*1.9)); diffuseColor.rgb = mix(vec3(.40,.86,.83), vec3(.93,1.,.98), smoothstep(.36, .64, n)); }
  else if (vCae > .5) { float n = ruido(vMundo.xz*vec2(.55, 1.5) + vec2(uTiempo*.16, uTiempo*.10)) + ruido(vMundo.xz*vec2(1.1, 3.1) - uTiempo*.16); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80,1.,.96), smoothstep(1.24, 1.5, n)*.5); }`,
  // De noche la laguna es la luz de la montaña.
  brillo: 'outgoingLight += (vCae > .5 ? diffuseColor.rgb*vec3(.5,1.,.98)*.62 : diffuseColor.rgb*vec3(.10,.30,.32)*step(vCae, .1))*uNoche;' };
const aguaDe = (p, z) => p.y - (z - p.z) * p.i;
const enPoza = (p, x, z) => { const u = (x - p.x) / p.rx, v = (z - p.z) / p.rz; return Math.hypot(u, v) / SUYO.radio(p, Math.atan2(v, u)); };
const enBorde = (p, a, sale) => { const r = SUYO.radio(p, a), nx = Math.cos(a) / p.rx, nz = Math.sin(a) / p.rz, n = Math.hypot(nx, nz); return [p.x + Math.cos(a) * p.rx * r + (nx / n) * sale, p.z + Math.sin(a) * p.rz * r + (nz / n) * sale]; };
/** A qué poza cae lo que sale de `p` por ese rumbo: su número, o -1 si ahí hay tierra. */
const cae = (k, a, sale = 1.05) => { const [x, z] = enBorde(POZAS[k], a, sale); for (let i = POZAS.length - 1; i > k; i--) if (enPoza(POZAS[i], x, z) < 0.97 && aguaDe(POZAS[i], z) < aguaDe(POZAS[k], z) - 0.3) return i; return -1; };
/** El muro de una poza en un rumbo: el labio de cal, grueso aquí y delgado allá, y la cal que escurrió por la ladera: baja acanalada y pegada a la tierra, más abierta cuanto más baja, hasta el suelo o hasta el agua de la poza que sigue. */
function muro(k, a, afuera = 0) {
  const p = POZAS[k], n = (f, d) => ruido(Math.cos(a) * f + p.s, Math.sin(a) * f + d), i = cae(k, a), asoma = Math.max(i > 0 ? paso(1.5, 5, [-0.12, -0.06, 0, 0.06, 0.12].filter((d) => { const q = cae(k, a + d); return k ? q > 0 : q === 1; }).length) : 0, k ? paso(p.hundida ? 0.5 : 0.05, p.hundida ? 0.85 : 0.42, Math.sin(a)) : 0), w = aguaDe(p, enBorde(p, a, 0)[1]), suelo = (s) => { const [x, z] = enBorde(p, a, s); return Math.min(w - 0.3, i > 0 ? aguaDe(POZAS[i], z) - 0.25 : altura(x, z) - 0.3); };
  const gordo = 0.14 + 0.5 * paso(0.34, 0.72, n(2.6, 3)), alto = 0.06 + 0.24 * paso(0.4, 0.8, n(3.4, 8)), R = Math.sqrt(p.rx * p.rz), H = w - suelo(1), S = Math.min(2, 0.12 + H * 0.42) * (0.75 + 0.5 * n(3, 6)), canal = Math.abs(Math.sin(a * R * 1.15 + 2.4 * n(2, 1))), g = suelo(gordo + S), f = afuera;
  const pon = (s, y) => { const [x, z] = enBorde(p, a, mezcla(Math.min(s, 0.2), s, asoma)); return [x, y - (1 - asoma) * Math.max(0, w - y) * 0.3, z]; };
  // Baja en tres escalones blandos, cada uno con su panza.
  const baja = (t) => pon(gordo + 0.04 + S * t ** 1.25 + 0.15 * Math.abs(Math.sin(t * 8.4 + n(3, 2) * 3)) + (canal - 0.5) * 0.3 * Math.sin(Math.PI * Math.min(1, t * 1.1)) + f, mezcla(w - 0.05, g, t));
  return [pon(-0.5, w - 0.35), pon(-0.08, w + 0.05 + alto), pon(gordo + f, w + 0.1 + alto), baja(0.12), baja(0.3), baja(0.48), baja(0.66), baja(0.84), baja(1)];
}
/** El rumbo de la columna i de n: apretadas adelante, que es lo que se ve, y ralas atrás. */
const rumbo = (i, n) => { const o = (i / n) * ARO; return o + 0.6 * Math.cos(o); };
const LAVA = ['#5f5158', '#72636a', '#4d434c'], MUSGO = ['#5d8f3c', '#8cba4e'];
function agüita(G, mr) {
  const m = new Modelo(), A = new T.Color('#0b98a6'), B = new T.Color('#45d6cb'), O = new T.Color('#c8fbee'), c = new T.Color(), O2 = new T.Color(), tono = (q) => (q < 0.74 ? c.lerpColors(A, B, paso(0.1, 0.74, q)) : c.lerpColors(B, O, paso(0.74, 0.99, q))).getHex(), brumas = [];
  const CAL_P = ['#bfeee2', '#fff8ea', '#fffdf6', '#f7ead2', '#ecd6af', '#d8b98c', '#b8936b', '#8a6a55', '#4d3f42'], VERDIN = ['#bfeee2', '#f6f2dc', '#dfe3b6', '#b3c07a', '#8fa957', '#729343', '#577a38', '#435e35', '#34402f'];
  POZAS.forEach((p, k) => {
    const N = k ? 48 : 66, W = k ? 28 : 48, az = semilla(p.s);
    m.hueso = 0;
    // El musgo baja por la cal a trechos, donde no corre el agua.
    // El labio aparte de lo que baja (`hueso`): de noche solo el labio recoge la luz del agua, y por debajo queda la sombra.
    const M = Array.from({ length: N + 1 }, (_, i) => muro(k, rumbo(i, N))), color = (i, j) => { const a = rumbo(i, N), v = cae(k, a) < 0 ? paso(0.5, 0.74, ruido(a * 2.2 + p.s, 1.7)) * 0.9 : 0, canal = 0.9 + 0.16 * ruido(a * Math.sqrt(p.rx * p.rz) * 1.7, j * 0.4); return c.set(CAL_P[j]).lerp(O2.set(VERDIN[j]), v).multiplyScalar(j > 2 ? canal : 1).getHex(); };
    m.pon(...manta(4, N, (i, j) => [...M[i][j], color(i, j)])); m.hueso = 0.3; m.pon(...manta(6, N, (i, j) => [...M[i][j + 3], color(i, j + 3)])); m.hueso = 0;
    // Alguna piedra de lava quedó dentro del labio, con su musgo encima.
    if (k) for (let i = 0, n = 0; i < 40 && n < (k === 6 ? 4 : 3); i++) {
      const a = mezcla(-0.25, 1.25, az()) * Math.PI; if (cae(k, a) > 0 && az() < 0.75) continue; n++;
      const r = 0.42 + az() * 0.5, [x, z] = enBorde(p, a, 0.1 + az() * 0.3), y = aguaDe(p, z); m.pon(roca(n + k), LAVA[n % 3], { x, y: y - 0.05, z, sx: r * 1.25, sy: r * 0.85, sz: r, ry: az() * 6 }).pon(new T.IcosahedronGeometry(1, 0), MUSGO, { x: x - r * 0.1, y: y + r * 0.42, z: z - r * 0.1, sx: r * 1.02, sy: r * 0.44, sz: r * 0.86, ry: az() * 6 });
    }
    m.hueso = 1;
    m.pon(...manta(4, W, (i, j) => { const a = (i / W) * ARO, q = [0, 0.46, 0.8, 1][j], r = SUYO.radio(p, a) * q, x = p.x + Math.cos(a) * p.rx * r, z = p.z + Math.sin(a) * p.rz * r; return [x, aguaDe(p, z) + 0.02, z, tono(q)]; }));
    // Lo que rebosa: láminas pegadas al muro, del labio al agua de la poza de abajo. Donde abajo hay tierra, no rebosa.
    m.hueso = 2;
    const V = 90, da = (Math.PI * (k ? 0.72 : 0.76)) / V, a0 = (k ? 0.14 : 0.12) * Math.PI, sirve = Array.from({ length: V + 1 }, (_, i) => cae(k, a0 + i * da) > 0); let de = -1;
    for (let i = 0; i <= V + 1; i++) {
      if (i <= V && sirve[i]) { if (de < 0) de = i; continue; }
      if (de < 0) continue;
      const largo = (i - 1 - de) * da, R = Math.sqrt(p.rx * p.rz), n = Math.max(1, Math.round((largo * R) / (k ? 2.5 : 3))); if (largo * R > 0.8) for (let h = 0; h < n; h++) {
        // Unas son un hilo y otras una sábana: nunca dos iguales seguidas.
        const a = a0 + de * da + (largo * (h + 0.5 + (az() - 0.5) * 0.5)) / n, r = Math.hypot(Math.sin(a) * p.rx, Math.cos(a) * p.rz), w = Math.min(largo * r * 0.42, h % 2 ? 0.16 + az() * 0.2 : 0.5 + az() * 0.55), t0 = az() * 9;
        m.pon(...manta(9, w > 0.4 ? 4 : 2, (u, j) => { const s = (u / (w > 0.4 ? 4 : 2)) * 2 - 1, q = muro(k, a + (s * w * (0.82 + 0.4 * ruido(j * 0.9 + t0, 2) + j * 0.03)) / r, 0.12)[j]; return [q[0], q[1] + (j === 8 ? 0.3 : 0.05), q[2], '#c9f4ee']; }));
        const f = muro(k, a, 0.2)[8]; brumas.push([f[0], f[1] + 0.35, f[2] + 0.1, 0.55 + w * 0.9]);
      }
      de = -1;
    }
  });
  m.hueso = 0;
  const o = new T.Mesh(m.geometria(), mate({ side: T.DoubleSide }, AGUA_POZAS)); o.receiveShadow = true; G.add(o);
  // La cascada: nace en una cueva de la pared, cae detrás del camino, le pasa por debajo y entra a la laguna.
  const { nace, pie, sale, entra } = CASCADA(); brumas.push([pie[0], pie[1] + 0.5, pie[2] + 0.4, 2.2], [entra[0], entra[1] + 0.3, entra[2] + 0.4, 2]);
  G.add(new T.Mesh(cortina(nace, pie, 1, 1.5, 0.8), mr), new T.Mesh(cortina(sale, entra, 1.1, 1.5, 0.5), mr), bruma(brumas));
  if (verdes) { const v = new T.Mesh(verdes.geometria(), hojasMate({ side: T.DoubleSide })); v.castShadow = v.receiveShadow = true; G.add(v); }
  G.add(petalos());
}
let verdes = null;
/** En la pared del fondo, a qué z está esa altura. */
const enLaPared = (x, y) => { let z = -4; while (z > -26 && altura(x, z) < y) z -= 0.1; return z; };
const CASCADA = () => { const x = 41, zc = enLaPared(x, 38.4), q = camino.filter((c) => c.p.y > 30 && c.p.y < 33).reduce((a, c) => (Math.abs(c.p.x - 39.6) < Math.abs(a.p.x - 39.6) ? c : a)), l = q.w.z > 0 ? 1 : -1, en = (s) => [q.p.x + q.w.x * l * s, q.p.z + q.w.z * l * s], [px, pz] = en(-2), [sx, sz] = en(1.5), [ex, ez] = en(3.2);
  return { cueva: { x, y: 38.7, z: zc + 0.25 }, nace: [x, 38.5, zc + 0.7], pie: [px + 0.5, q.p.y - 0.2, pz], arco: { x: sx, y: q.p.y - 0.62, z: sz + 0.1 }, sale: [sx, q.p.y - 0.75, sz + 0.2], entra: [ex, aguaDe(POZAS[0], ez) + 0.1, ez + 0.4] }; };
/** La boca de donde nace la cascada: tallada en la pared. Adentro, la sombra; el canto es delgado y de la misma tierra; y lo tapan a medias el musgo y las guías que cuelgan. */
function cueva(H, m, p) {
  const N = 16, y0 = p.y - 0.75, az = semilla(43), R = Array.from({ length: N + 1 }, () => az()), en = (o, r, sale) => { const x = p.x + Math.cos(o) * r * 1.15, y = Math.max(y0 + Math.sin(o) * r, y0 - 1.2); return [x, y, enLaPared(x, Math.min(y, 42)) + sale]; };
  // De abajo a la izquierda, por arriba, a abajo a la derecha: por abajo queda abierta, que por ahí sale el agua.
  m.pon(...manta(4, N, (i, j) => { const o = mezcla(Math.PI * 1.12, -Math.PI * 0.12, i / N), q = R[i], a = Math.max(0, Math.sin(o)); return [...en(o, [0.05, 1.95 + q * 0.5, 2.1 + q * 0.5, 2.5 + q * 0.7][j], [0.05, 0.16, 0.34 + a * 0.5, -0.5][j]), ['#150e0d', '#2b1d17', ['#a37d54', '#8f6946', '#b38c60'][i % 3], ['#97804b', '#8a6c46', '#7f8b48'][i % 3]][j]]; }));
  // La repisa por donde rebosa: piedras de lava a los lados del chorro.
  for (const [u, v, w, r] of [[-1.5, -0.8, 0.3, 0.5], [1.55, -0.85, 0.3, 0.56], [-1, -1.02, 0.4, 0.3]]) m.pon(roca(Math.round(r * 9)), LAVA[Math.round(r * 9) % 3], { x: p.x + u, y: p.y + v, z: enLaPared(p.x + u, p.y + v) + w, s: r, ry: az() * 6 });
  // Arriba, cojines de musgo de distinto tamaño, y las guías que caen por delante de la boca.
  for (const [o, r, s] of [[2.5, 2.4, 0.6], [2.05, 2.5, 0.82], [1.62, 2.4, 0.56], [1.15, 2.6, 0.9], [0.6, 2.5, 0.6], [0.15, 2.6, 0.44]]) { const [x, y, z] = en(o, r, 0.25); follaje(H, x, y + 0.15, z, s, [['#4f8a3c', '#98c05c'], ['#5b9a45', '#a6ca62']][Math.round(s * 9) % 2], Math.round(s * 10), true); }
  const l = []; for (const [o, largo] of [[2.35, 1.5], [2.12, 0.9], [1.9, 1.8], [1.5, 0.7], [1.2, 1.2], [0.86, 2], [0.6, 1.1], [0.3, 1.6]]) { const [x, y, z] = en(o, 2.35, 0.95), n = Math.round(largo / 0.36); for (let i = 0; i < n; i++) l.push([x + Math.sin(i + o * 5) * 0.1, y - i * 0.36, z, mezcla(0.8, 0.42, i / n), i % 2 ? 1 : -1, (az() - 0.5) * 0.9, ['#5b9a45', '#86b454', '#468641'][Math.floor(az() * 3)]]); }
  H.pon(...hojitas(l));
}
/** Hojas en hilera, de dos en dos: con esto se hacen los bejucos. `l`: [x, y, z, tamaño, hacia qué lado, giro, color]. */
function hojitas(l) {
  const pos = [], col = [], c = new T.Color();
  for (const [x, y, z, s, lado, g, k] of l) { const u = Math.cos(g), v = Math.sin(g), P = [[0, 0.1, 0], [lado * 0.46, -0.12, 0.3], [lado * 0.5, -0.86, 0.34], [lado * 0.02, -0.52, 0.16]].map(([a, b, d]) => [x + (a * u - d * v) * s, y + b * s, z + (a * v + d * u) * s]); for (const q of lado > 0 ? [0, 3, 2, 0, 2, 1] : [0, 2, 3, 0, 1, 2]) pos.push(...P[q]); c.set(k); for (let i = 0; i < 6; i++) c.toArray(col, col.length); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return [g, new Float32Array(col)];
}
/** Un maquilishuat: tronco claro que se abre en brazos y la copa en nubes, más alta que ancha. */
function maquilishuat(H, m, x, y, z, s, k, az) {
  m.tubo([[x, y - 1.4, z], [x + 0.2 * s, y + 2 * s, z], [x + 0.45 * s, y + 3.8 * s, z]], (t) => (0.5 - 0.2 * t) * s, '#b09a8c', { n: 7, tramos: 4, tapas: false });
  for (let i = 0; i < 4; i++) { const a = (i / 4) * ARO + az(), r = (1.7 + az() * 0.8) * s, h = y + (5 + az() * 1.2) * s, u = x + 0.6 * s + Math.cos(a) * r, w = z + Math.sin(a) * r * 0.8; m.tubo([[x + 0.3 * s, y + 2.9 * s, z], [mezcla(x, u, 0.5), y + 4.2 * s, mezcla(z, w, 0.5)], [u, h, w]], (t) => (0.28 - 0.15 * t) * s, '#b09a8c', { n: 5, tramos: 3, tapas: false }); }
  for (let i = 0; i < 12; i++) { const q = Math.sqrt((i + 0.5) / 12), a = i * 2.4 + k, r = q * 2.9 * s, c = Math.sqrt(1 - q * q * 0.9); follaje(H, x + 0.6 * s + Math.cos(a) * r, y + (5 + c * 3 + (az() - 0.5) * 0.6) * s, z + Math.sin(a) * r * 0.8, (1 + c * 0.5 + az() * 0.3) * s, ROSAS[Math.floor(az() * 4)], i, true); }
}
/** Los bejucos: mantos de hoja que cuelgan por la pared de adentro y se acaban en puntas, sin tapar el camino. */
function bejucos(H, az, cuantos = 40) {
  const [cx, cz] = SUYO.C, en = (g, q) => { const u = Math.cos(g), v = Math.sin(g); return [cx + u * q * (u < 0 ? 23 : 19.5), cz + v * q * (v < 0 ? 19 : 13)]; }, lejos = (x, z, y) => camino.reduce((d, c) => (c.p.y > 28 && Math.abs(c.p.y - y) < 3.4 ? Math.min(d, Math.hypot(c.p.x - x, c.p.z - z)) : d), 99), L = SUYO.LAGUNA, { cueva: boca } = CASCADA(), VERDE = [['#468641', '#5b9a45', '#86b454'], ['#4f9145', '#6ca64a', '#98c05c'], ['#3b7c40', '#508f45', '#78a950']];
  const ya = []; for (let n = 0, i = 0; n < cuantos && i < 4000; i++) {
    const g = (mezcla(186, 344, az()) * Math.PI) / 180, q0 = mezcla(0.6, 0.985, az() ** 0.7), [x0, z0] = en(g, q0), y0 = altura(x0, z0); if ((x0 < 14.5 && y0 > 48) || lejos(x0, z0, y0) < 1.7 || Math.hypot(x0 - boca.x, (y0 - boca.y) * 0.5) < 3.8 || ya.some(([a, b, c]) => Math.hypot(a - x0, b - z0, (c - y0) * 0.5) < 2.3)) continue;
    const largo = 2 + az() * 3.6, w = 1 + az() * 1.3; let q1 = q0; while (q1 > 0.3) { const [x, z] = en(g, q1 - 0.01), y = altura(x, z); if (y0 - y > largo || lejos(x, z, y) < 1.5 || Math.hypot((x - L.x) / L.rx, (z - L.z) / L.rz) < 1.06) break; q1 -= 0.01; }
    const [x1, z1] = en(g, q1); if (y0 - altura(x1, z1) < 1.8) continue; n++; ya.push([x0, z0, y0]);
    // Cada mata echa varias guías de distinto largo: arriba, tupidas y de hoja grande; abajo, una hilera que se acaba en punta.
    const K = VERDE[Math.floor(az() * 3)], l = [], guias = Math.round(3 + w * 2.2), h = Math.max(1, y0 - altura(x1, z1));
    for (let c = 0; c < guias; c++) { const u = guias > 1 ? (c / (guias - 1) - 0.5) * 2 : 0, da = (u * w + (az() - 0.5) * 0.3) / 20, cae = (0.42 + 0.58 * az()) * (1 - Math.abs(u) * 0.3), hojas = Math.max(3, Math.round((h * cae) / 0.46)), s0 = az() * 6;
      for (let i = 0; i < hojas; i++) { const e = (i + 0.3) / hojas, q = mezcla(q0, q1, e * cae), [x, z] = en(g + da + Math.sin(e * 4 + s0) * 0.006, q); l.push([x - Math.cos(g) * 0.3, altura(x, z) + 0.5, z - Math.sin(g) * 0.3, mezcla(1.25, 0.46, e) * (0.8 + az() * 0.4), i % 2 ? 1 : -1, g + Math.PI * 0.5 + (az() - 0.5) * 0.9, K[Math.min(2, Math.floor(e * 1.6 + az() * 1.3))]]); } }
    H.pon(...hojitas(l));
  }
}
/** Un puente de cinco arcos: cal, dovelas de piedra de lava, tajamares en los pilares y algún sillar a la vista. */
function puenteDeArcos(m, tr) {
  const n = 5, N = 70, arco = (t) => { const s = Math.abs(((t * n) % 1) - 0.5) * 2; return s > 0.8 ? 4.4 : 0.62 + 2.7 * (1 - Math.sqrt(1 - (s / 0.8) ** 2)); }, F = ['#f6e8cb', '#efdcb6', '#e4cb9c'], en = (i, l, y) => enTramo(tr, i / N, l, y);
  // El frente y la espalda, de la baranda al arco; el techo de cada arco, y la baranda con su remate.
  for (const l of [1.62, -1.62]) m.pon(...manta(3, N, (i, j) => [...en(l > 0 ? i : N - i, l, [0.72, -0.1, -arco((l > 0 ? i : N - i) / N)][j]), F[j]]));
  m.pon(...manta(1, N, (i, j) => [...en(i, j ? -1.62 : 1.62, -arco(i / N)), '#cfb184']));
  m.pon(...manta(1, N, (i, j) => [...en(i, j ? 1.4 : -1.4, -0.02), '#e2c696']));
  const az = semilla(61), piedra = (i, y, w, h, l, k, rz = 0) => { const [x, yy, z] = en(i, l, y), [x2, , z2] = en(i + 0.5, l, y), ry = Math.atan2(z - z2, x2 - x); m.caja(w, h, 0.16, k, { x, y: yy, z, ry, rz }); }, L = Math.hypot(en(N, 0, 0)[0] - en(0, 0, 0)[0], en(N, 0, 0)[2] - en(0, 0, 0)[2]) / N;
  for (let a = 0; a < n; a++) {
    for (let i = 0; i < 9; i++) { const o = (Math.PI * (i + 0.5)) / 9, c = -Math.cos(o), t = (a + 0.5 + c * 0.43) * (N / n), y = -(0.62 + 2.7 * (1 - Math.sin(o))) + 0.2; piedra(t, y, 0.8, 0.56, 1.66, ['#7d6b68', '#8f7a70', '#6b5b5e', '#a08a78'][(i * 3 + a) % 4], Math.PI / 2 - o); }
    // Sillares sueltos en lo liso del muro.
    for (let i = 0; i < 4; i++) { const t = (a + 0.5 + (az() - 0.5) * 0.9) * (N / n), alto = arco(t / N); piedra(t, -0.05 - az() * Math.max(0.1, alto - 1.1), 0.5 + az() * 0.4, 0.26, 1.62, ['#d9bd8a', '#c9a976', '#8a7a78'][i % 3]); }
  }
  for (let a = 1; a < n; a++) { const [x, y, z] = en((a * N) / n, 1.75, -2.9), [, y1] = en((a * N) / n, 1.75, -1.3); m.cil(0.66, 0.52, y1 - y + 2.2, '#dcc08e', { x, y: (y + y1) / 2 - 1.1, z, n: 6 }).cil(0.6, 0.05, 0.5, '#fff4dd', { x, y: y1 + 0.24, z, n: 6 }); }
  // La hilada de remate, piedra a piedra.
  for (let i = 0; i < 26; i++) piedra(((i + 0.5) * N) / 26, 0.8, (L * N) / 26 - 0.12, 0.2, 1.74, i % 3 ? '#fff1d8' : '#e2cba0');
  for (const l of [1.5, -1.5]) m.pon(...manta(2, N, (n0, j) => { const i = l < 0 ? n0 * 0.93 : n0; const k = [[0.2, 0.66], [0.2, 0.9], [-0.2, 0.9]][j]; return [...en(i, l + k[0], k[1]), '#fff4dd']; }));
}
/** Una sombrilla con su mesa y dos bancos. */
function sombrilla(m, x, z, k) {
  m.en({ x, z }, () => { m.cil(0.07, 0.08, 2.9, MADERA, { y: 1.45, n: 6 }).cil(0.62, 0.62, 0.12, '#f7ecd9', { y: 0.95, n: 10 }); for (const s of [-1, 1]) m.cil(0.26, 0.26, 0.5, MADERA, { x: s * 0.95, y: 0.3, z: 0.2, n: 8 });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * ARO, b = ((i + 1) / 8) * ARO, g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 3.3, 0, Math.cos(b) * 1.7, 2.6, Math.sin(b) * 1.7, Math.cos(a) * 1.7, 2.6, Math.sin(a) * 1.7, 0, 3.24, 0, Math.cos(a) * 1.7, 2.54, Math.sin(a) * 1.7, Math.cos(b) * 1.7, 2.54, Math.sin(b) * 1.7], 3)); g.computeVertexNormals(); m.pon(g, i % 2 ? k : '#fff1d6'); } });
}
/** El cafetín de la laguna, sobre pilotes: su mostrador abierto, el toldo, el tejado, las mesas y una taza grande que se lee de lejos. */
function cafetin(m, v, ha, o) {
  const pon = (q) => { for (const x of [-5.6, -2, 1.8, 5.6]) for (const z of [-2.6, 3]) q.cil(0.17, 0.19, 2.6, MADERA, { x, y: -1.3, z, n: 7 }); };
  m.en(o, () => {
    pon(m); m.caja(12, 0.3, 6.6, '#c08a54', { z: 0.2 }).caja(12.2, 0.16, 0.3, '#8a5634', { y: -0.1, z: 3.5 });
    m.caja(6.6, 2.7, 2.8, CAL, { x: -2.2, y: 1.5, z: -1.2 }).caja(6.7, 0.7, 2.9, '#1f8f93', { x: -2.2, y: 0.5, z: -1.2 });
    m.caja(4.6, 0.2, 1, '#e2b27c', { x: -2.2, y: 1.28, z: 0.5 });
    for (let i = 0; i < 9; i++) m.caja(0.75, 0.1, 1.9, i % 2 ? '#fff1d6' : '#d9483b', { x: -2.2 + (i - 4) * 0.75, y: 2.74, z: 1, rx: 0.36 });
    m.en({ x: -2.2, y: 2.85, z: -1.2 }, () => techito(m, 7.6, 4, 1.8));
    // La taza: el letrero sin letras.
    m.cil(0.12, 0.14, 2.6, MADERA, { x: 2.2, y: 1.4, z: 2.6, n: 7 }).cil(1.05, 1.05, 0.14, '#fffdf6', { x: 2.2, y: 2.75, z: 2.6, n: 16 }).cil(0.86, 0.56, 1.05, '#fffdf6', { x: 2.2, y: 3.35, z: 2.6, n: 16 }).cil(0.74, 0.74, 0.06, '#6b3b22', { x: 2.2, y: 3.88, z: 2.6, n: 16 }); m.pon(new T.TorusGeometry(0.34, 0.11, 7, 14), '#fffdf6', { x: 3.1, y: 3.4, z: 2.6 }).cil(0.88, 0.8, 0.2, '#d9483b', { x: 2.2, y: 3.5, z: 2.6, n: 16 });
    sombrilla(m, 4.6, 1.6, '#e2735a'); sombrilla(m, 4, -1.4, '#2f9aa0');
    // La baranda de adelante, con su hueco al centro.
    for (let i = 0; i <= 12; i++) m.cil(0.06, 0.06, 0.9, MADERA, { x: -5.9 + (i * 11.8) / 12, y: 0.6, z: 3.35, n: 5 }); m.caja(11.9, 0.1, 0.14, '#e2b27c', { y: 1.05, z: 3.35 });
  });
  v.en(o, () => v.caja(4.4, 1.05, 0.08, '#8a5a34', { x: -2.2, y: 1.95, z: 0.22 }));
  for (const x of [-4.8, -2.2, 0.4]) { v.esfera(0.2, '#ffd98a', { x: o.x + x, y: o.y + 2.5, z: o.z + 2.1, n: 7 }); ha.push([o.x + x, o.y + 2.4, o.z + 2.3, 3]); }
  ha.push([o.x + 4.4, o.y + 2.2, o.z + 1.4, 3.4]);
}
function llegada(m, v, ha, b, o) {
  // 10M: el mirador del borde. Cuatro columnas de cal, su tejadito y una banca que mira a la laguna.
  const y = altura(o.x, o.z), q = rellanos.mirador;
  m.en({ x: q.x, y: q.y - 0.2, z: q.z }, () => { m.cil(2.5, 2.7, 0.4, '#e6cfa8', { y: 0.1, n: 12 }); for (const x of [-1.5, 1.5]) for (const z of [-1.2, 1.2]) m.cil(0.16, 0.2, 2.8, CAL, { x, y: 1.7, z, n: 9 }).bloque(0.5, 0.4, 0.5, ZOCALO, { x, y: 0.45, z, r: 0.04 }); m.bloque(2.4, 0.18, 0.7, MADERA, { y: 0.85, z: -0.8, r: 0.05 }); m.en({ y: 3.1 }, () => techito(m, 4.2, 3.6, 1.6)); });
  ha.push([q.x, q.y + 2.4, q.z + 1.6, 3.4]); b.push([o.x - 3.8, y - 0.2, o.z + 0.2, 12.2, 1.35, '#ffb43c']);
}
function propio(m, v, ha, b) {
  const az = semilla(29), H = new Modelo();
  // Los maquilishuats del borde bajo: sueltos, cada uno de su tamaño, con sus faroles colgados.
  [[28.6, -26.2, 1.02], [36.6, -25, 0.84], [45, -18.6, 1.34], [53.2, -12.4, 1.04], [62.6, -4.6, 0.8]].forEach(([x, z, s], k) => { const y = altura(x, z); maquilishuat(H, m, x, y, z, s, k, az);
    for (let i = 0; i < 3; i++) { const u = x + (i - 0.8) * 1.9 * s, w = z + 2 * s, h = y + (3.7 + (i % 2) * 0.5) * s; m.cil(0.03, 0.03, 1.4, MADERA, { x: u, y: h + 0.9, z: w, n: 4 }).cil(0.34, 0.1, 0.24, '#33424e', { x: u, y: h + 0.36, z: w, n: 6 }); v.cil(0.26, 0.22, 0.54, '#ffd98a', { x: u, y: h, z: w, n: 7 }); ha.push([u, h, w, 4.4]); } });
  bejucos(H, az); verdes = H;
  // 100k: el portal del beneficio, con el café tendido al sol. La bandera, en el prado, fuera del cafetal.
  const c = rellanos.cabana; corredor(m, v, { x: c.x - 0.4, y: c.y, z: c.z - 1.6, ry: 0.12, s: 1.1 }); { const q = rellanos.patio; patioDeSecado(m, q.x, q.y + 0.34, q.z, 11, 4.6, 0.14); }
  { const x = c.x + 7.4, z = c.z - 7.6; b.push([x, altura(x, z) - 0.2, z, 9, 1.3, '#ff9a2e']); } ha.push([c.x - 0.6, c.y + 1.8, c.z + 1, 5]);
  // 1M: el cafetín de la laguna. La bandera, en el hombro, contra el cielo.
  const t = rellanos.torre, p = POZAS[0], o = { x: 21, y: aguaDe(p, -1.4) + 0.75, z: -1.8 }; cafetin(m, v, ha, o); b.push([t.x + 4.2, t.y - 0.6, t.z - 0.4, 10.4, 1.25, '#ff9a2e']);
  // El muellecito que lleva del camino al cafetín.
  { const P = new T.CatmullRomCurve3([[o.x + 5.9, o.y + 0.1, o.z + 1.4], [32, o.y + 0.1, 0.4], [38.6, o.y + 0.16, 1.4], [44.6, 29.9, 1]].map((q) => new T.Vector3(...q))), n = 26; for (let i = 0; i < n; i++) { const q = P.getPointAt((i + 0.5) / n), d = P.getTangentAt((i + 0.5) / n); m.caja(0.62, 0.14, 1.7, i % 3 ? '#c08a54' : '#ad7845', { x: q.x, y: q.y, z: q.z, ry: Math.atan2(-d.z, d.x) }); if (i % 5 === 2) for (const s of [-0.75, 0.75]) m.cil(0.1, 0.1, 2.5, MADERA, { x: q.x, y: q.y - 0.75, z: q.z + s, n: 6 }); } }
  for (const [x, z, ry, k] of [[29.2, 5, 0.3, '#e2735a'], [36, 4.2, -0.35, '#f2b544']]) m.en({ x, y: aguaDe(p, z) + 0.1, z, ry, s: 1.25 }, () => m.pon(new T.SphereGeometry(1, 14, 7, 0, ARO, Math.PI / 2, Math.PI / 2).scale(1.5, 0.62, 0.62), k, { y: 0.5 }).pon(new T.RingGeometry(0.8, 1, 18).rotateX(-Math.PI / 2).scale(1.5, 1, 0.62), '#fff1d6', { y: 0.52 }).caja(0.3, 0.1, 1, MADERA, { y: 0.4 }));
  // La cueva de la cascada, y el ojo por donde el agua pasa bajo el camino.
  const { cueva: boca, arco } = CASCADA(); cueva(H, m, boca); ojoDeAgua(m, arco, { r: 0.72, piedra: ['#e6cfa8', '#f3e2c2', '#d3b58c'], tapa: ['#6fae4a', '#9ccb5c'] });
  asiento(m, rellanos.osos, { arriba: '#7fae50', tapa: ['#9c6a4e', '#8a5a44'], canto: ['#a87458', '#8f5d48', '#b98566'], pie: ['#7a4c3c', '#93624c', '#6a4034'], ancho: [5.3, 5.2] });
  puenteDeArcos(m, tramosDe('puente')[0]);
}
/** Los pétalos que se lleva el viento: salen de las copas, cruzan el cielo despacio y se posan. */
function petalos(n = 70, talla = 1) {
  const g = new T.InstancedBufferGeometry(), b = new T.CircleGeometry(0.2 * talla, 5).scale(1, 0.62, 1), az = semilla(3); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('en', new T.InstancedBufferAttribute(new Float32Array(Array.from({ length: n * 4 }, () => az())), 4)); g.instanceCount = n;
  const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...U }, vertexShader: `attribute vec4 en; varying vec3 vMundo; varying float vL; uniform float uReloj; void main(){ float t = fract(uReloj/40. + en.x), s = uReloj*(1.1 + en.y) + en.z*6.28; vec3 c = vec3(mix(24., 58., en.y) + t*30., mix(54., 36., en.y) + en.w*3. - t*t*22., mix(-24., -6., en.z)) + vec3(sin(s)*.9, sin(s*.7)*.5, 0.); vec3 p = position*smoothstep(0., .06, t)*smoothstep(1., .92, t); float a = s, q = sin(s*.8); p = vec3(p.x*cos(a) - p.y*sin(a)*q, p.x*sin(a) + p.y*cos(a)*q, p.y*sqrt(1. - q*q)); vL = .8 + .2*q; vMundo = c + p; gl_Position = projectionMatrix*viewMatrix*vec4(vMundo, 1.); }`,
    fragmentShader: `varying vec3 vMundo; varying float vL; ${NIEBLA} void main(){ gl_FragColor = vec4(conNiebla(vec3(1.,.55,.76)*vL*mix(1., .42, uNoche), vMundo), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` }));
  m.frustumCulled = false; return m;
}
const nubesPropias = () => new T.Group(); // ninguna propia: a la altura del cerro parecían témpanos en el agua. Quedan las del cielo
