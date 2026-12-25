// Las piezas de la tortuga: la cabeza, el cuello, las aletas, las palmeras del lomo y la casita de la llegada.
const PIELT = ['#8fc48a', '#7db67c', '#a9d59b'], ESCAMA = '#4f8f66', VIENTRE = '#f6e9bf', TINTA = '#24110f';
/** Una bola estirada. */
const bolaT = (m, c, x, y, z, a, b, d, o = {}) => m.pon(new T.SphereGeometry(1, o.n ?? 40, o.k ?? 28), c, { ...o, x, y, z, sx: a, sy: b, sz: d });
/** Una escama pegada a una bola: un disco de seis lados que sigue su curva. */
function escama(m, [cx, cy, cz, a, b, d], lon, lat, r, c = ESCAMA, n = 6) {
  const p = [], ix = [], K = 5, S = 24;
  const V = (u, v) => { const l = lon + u, t = lat + v; return [cx + a * 1.012 * Math.cos(t) * Math.sin(l), cy + b * 1.012 * Math.sin(t), cz + d * 1.012 * Math.cos(t) * Math.cos(l)]; };
  p.push(...V(0, 0));
  for (let k = 1; k <= K; k++) for (let i = 0; i < S; i++) { const g = (i / S) * ARO, q = (r * k) / K * (Math.cos(Math.PI / n) / Math.cos(((g + 0.3) % (ARO / n)) - Math.PI / n)) ** 0.7; p.push(...V((Math.cos(g) * q) / Math.max(0.35, Math.cos(lat)), Math.sin(g) * q)); }
  for (let i = 0; i < S; i++) { const j = (i + 1) % S; ix.push(0, 1 + i, 1 + j); for (let k = 0; k < K - 1; k++) { const A = 1 + k * S; ix.push(A + i, A + S + i, A + j, A + j, A + S + i, A + S + j); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
  if (g.attributes.normal.getX(0) * (p[0] - cx) + g.attributes.normal.getY(0) * (p[1] - cy) + g.attributes.normal.getZ(0) * (p[2] - cz) < 0) { for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; g.setIndex(ix); g.computeVertexNormals(); }
  m.pon(g, c);
}
/** Una aleta: un remo ancho que se dobla. `l`: [centro, medio ancho]; `n`, hacia dónde mira la cara de arriba. */
function aleta(m, eje, ancho, grueso, color) {
  const c = new T.CatmullRomCurve3(eje.map((q) => new T.Vector3(...q))), N = 34, S = 18, p = [], ix = [], col = [], Y = new T.Vector3(0, 1, 0), A = new T.Color(color[0]), B = new T.Color(color[1]), k = new T.Color();
  for (let i = 0; i <= N; i++) {
    const t = i / N, q = c.getPointAt(t), d = c.getTangentAt(t), l = new T.Vector3().crossVectors(d, Y).normalize(), n = new T.Vector3().crossVectors(l, d).normalize(), w = ancho(t), g = grueso(t);
    for (let j = 0; j < S; j++) { const a = (j / S) * ARO, u = Math.cos(a), v = Math.sin(a); p.push(q.x + l.x * u * w + n.x * v * g, q.y + l.y * u * w + n.y * v * g, q.z + l.z * u * w + n.z * v * g); k.copy(A).lerp(B, tope(0.5 + v * 0.5)).toArray(col, col.length); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + ((j + 1) % S); ix.push(a, a + S, b, b, a + S, b + S); }
  for (const [i, s] of [[0, 1], [N, -1]]) { const b = p.length / 3, q = c.getPointAt(i / N); p.push(q.x, q.y, q.z); (s > 0 ? A : B).toArray(col, col.length); for (let j = 0; j < S; j++) ix.push(...(s > 0 ? [b, i * S + j, i * S + ((j + 1) % S)] : [b, i * S + ((j + 1) % S), i * S + j])); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
  m.pon(g, new Float32Array(col));
}
/** La aleta de adelante: sale de debajo del borde, baja por la arena y descansa sobre el agua. */
const ALETA = [[34.6, 6.6, 20], [43.6, 6, 29], [52.6, 2.6, 37], [62.6, 0.1, 40], [71.6, -0.7, 38]], anchoAleta = (t) => 1.2 + 6.4 * Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.8)) ** 0.8;
/** Dónde va la cabeza: junto al caparazón y vuelta hacia el pueblo, para que la cara salga entera también en el teléfono. */
const CAB = { x: 51.4, y: 26.8, z: 15.6, ry: -0.34, rz: -0.05, rx: 0.09, s: 1.02 };
/** La tortuga, en una sola piel. Medidas en metros. */
function tortuga() {
  const m = new Modelo(), K = 0.12, sin = (f) => { m.hueso = 100; f(); m.hueso = 0; };
  m.detalle = 1;
  // El cuerpo, debajo del borde.
  bolaT(m, (x, y) => (y > -0.35 ? PIELT[1] : VIENTRE), 12, 5, -4, 40, 9.4, 37, { n: 60, k: 24 });
  // El cuello, con la garganta clara y sus pliegues.
  const C = [[32, 11, 3], [40.6, 13, 8], [47, 16.6, 11.6], [50.4, 21.6, 13.4]];
  m.tubo(C, (t) => mezcla(9.8, 6.5, Math.sin(t * Math.PI / 2)), PIELT[1], { n: 34, tramos: 34 });
  const G1 = [[38, 6.4, 9.6], [44.4, 9.8, 14], [49.2, 15.4, 16], [51, 21.4, 16.2]]; // la garganta, clara
  m.hueso = 100; m.tubo(G1, (t) => mezcla(6.2, 4.7, t), VIENTRE, { n: 30, tramos: 26 }); m.hueso = 0;
  m.en(CAB, () => {
    const S = [0, 0, 0, 8.9, 7.9, 8.6], M = [0, -2.2, 4.4, 6.7, 5, 6.6];
    bolaT(m, PIELT[0], ...S);
    bolaT(m, PIELT[2], ...M);
    // Las cejas: dos bultos sobre los ojos.
    for (const s of [-1, 1]) bolaT(m, PIELT[0], s * 4.5, 2, 5, 2.9, 2.5, 3);
    sin(() => {
      // Las escamas de la frente y de las sienes.
      escama(m, S, 0, 1.18, 0.3); for (let i = 0; i < 5; i++) escama(m, S, -1.24 + i * 0.62, 0.74 - (i % 2 ? 0 : 0.03), 0.21);
      for (const s of [-1, 1]) { escama(m, S, s * 1.5, 0.22, 0.23); escama(m, S, s * 1.62, -0.28, 0.2); escama(m, S, s * 2.05, 0.42, 0.24); escama(m, S, s * 2.15, -0.1, 0.22); escama(m, S, s * 2.7, 0.2, 0.26); }
      // Los ojos cerrados: un arco tranquilo.
      for (const s of [-1, 1]) {
        const q = (u) => { const x = s * 4.6 + u * 2.3, y = 1.9 - (1 - u * u) * 1.2, k = Math.sqrt(Math.max(0.05, 1 - ((x - s * 4.5) / 2.9) ** 2 * 0.86 - ((y - 2) / 2.5) ** 2 * 0.86)); return [x, y, 5 + 3 * k + 0.14]; };
        m.tubo(Array.from({ length: 9 }, (_, i) => q(i / 4 - 1)), 0.24, TINTA, { n: 8, tramos: 30 });
        escama(m, S, s * 0.98, -0.16, 0.16, '#f2a58c', 40);
        bolaT(m, TINTA, s * 1.05, -0.2, 10.75, 0.36, 0.46, 0.3, { n: 10, k: 8 });
      }
      // La sonrisa.
      const b = (u) => { const x = u * 4.7, y = -3.5 - (1 - u * u) * 1.15, k = Math.sqrt(Math.max(0.03, 1 - (x / 6.7) ** 2 - ((y + 2.2) / 5) ** 2)); return [x, y, 4.4 + 6.6 * k + 0.05]; };
      m.tubo(Array.from({ length: 13 }, (_, i) => b(i / 6 - 1)), 0.25, TINTA, { n: 8, tramos: 40 });
    });
  });
  sin(() => {
    for (const [t, k] of [[0.42, 1], [0.6, 1], [0.76, 1]]) { const c = new T.CatmullRomCurve3(C.map((q) => new T.Vector3(...q))), q = c.getPointAt(t), d = c.getTangentAt(t), l = new T.Vector3(0, 0, 1).cross(d).normalize(), f = new T.Vector3().crossVectors(d, l).normalize(), r = mezcla(9.8, 6.5, Math.sin(t * Math.PI / 2)) * 1.008; m.tubo(Array.from({ length: 9 }, (_, i) => { const a = -0.9 + (i / 8) * 1.8; return q.clone().addScaledVector(f, Math.cos(a) * r).addScaledVector(l, Math.sin(a) * r).toArray(); }), 0.16 * k, '#5b9a6a', { n: 6, tramos: 18 }); }
  });
  // La aleta de adelante, tendida sobre el agua, y la de atrás.
  aleta(m, ALETA, anchoAleta, (t) => mezcla(3, 0.55, t), [VIENTRE, PIELT[0]]);
  aleta(m, [[44, 5, -16], [56, 3.4, -24], [70, 0, -28]], (t) => 1.2 + 5 * Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.8)) ** 0.8, (t) => mezcla(2.6, 0.5, t), [VIENTRE, PIELT[1]]);
  sin(() => { for (const [x, y, z, a, d, r] of [...[[44, 9.6, 24, 1.7, 1.3, 0.6], [48.6, 8.6, 27.6, 2, 1.5, 0.6], [53, 6.8, 31.4, 2.1, 1.5, 0.5], [57.6, 4.6, 34.6, 2.1, 1.4, 0.4], [62.4, 2.5, 36.8, 1.9, 1.3, 0.3], [50.6, 7.2, 33.6, 1.7, 1.2, 0.5], [55.6, 4.9, 38, 1.7, 1.1, 0.4], [60.8, 2.7, 40.4, 1.5, 1, 0.3]].map(([x, ...q]) => [x - 3.4, ...q])]) bolaT(m, ESCAMA, x, y, z, a, 0.42, d, { ry: -r, rz: -0.36, n: 18, k: 8 }); });
  const g = m.geometria(), h = g.attributes.hueso, c = null;
  g.deleteAttribute('hueso'); g.scale(1 / K, 1 / K, 1 / K);
  void c; void h;
  // Sin contorno: es un cerro, no un personaje. El ojo se abre un momento cada medio minuto, por la hora de verdad: el mismo en todos los aparatos.
  const [PIEL] = pielYLinea(), G = new T.Group(), R = new T.Group(), a = new T.Mesh(g, PIEL), ojo = new T.Mesh(ojito(), mate({ side: T.DoubleSide }));
  a.castShadow = a.receiveShadow = true;
  // Respira: la cabeza sube y baja despacio, y las aletas con ella. El eje, dentro del caparazón.
  const E = [34, 9, 2];
  G.scale.setScalar(K); G.add(a); G.position.set(-E[0], -E[1], -E[2]);
  const cara = new T.Group(); cara.position.set(CAB.x - E[0], CAB.y - E[1], CAB.z - E[2]); cara.rotation.set(CAB.rx, CAB.ry, CAB.rz); cara.scale.setScalar(CAB.s); cara.add(ojo);
  R.position.set(...E); R.add(G, cara);
  a.onBeforeRender = () => {
    const t = U.uReloj.value, w = ARO / 9, q = ((t + 18) / 30) % 1; // respira cada 9 segundos; todo divide a la hora, y no hay salto
    R.rotation.z = 0.021 * Math.sin(t * w); R.rotation.x = 0.006 * Math.sin(t * w * 0.5 + 1);
    const ab = paso(0, 0.024, q) * paso(0.17, 0.14, q) * (1 - paso(0.092, 0.1, q) * paso(0.112, 0.104, q)) * (1 - U.uNoche.value);
    ojo.visible = ab > 0.03; ojo.scale.y = Math.max(ab, 0.03); ojo.position.y = 0.2 * (1 - ojo.scale.y);
  };
  return R;
}
/** El ojo que se abre un momento: un óvalo oscuro con su brillo, posado en el bulto. Cerrado se aplasta sobre su línea y no se ve. */
function ojito() {
  const m = new Modelo(), S = -4.6, F = (x, y, d) => 5 + 3 * Math.sqrt(Math.max(0.05, 1 - ((x + 4.5) / 2.9) ** 2 * 0.86 - ((y - 2) / 2.5) ** 2 * 0.86)) + d;
  const disco = (cx, cy, a, b, c, d) => { const g = new T.CircleGeometry(1, 30), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = cx + p.getX(i) * a, y = cy + p.getY(i) * b; p.setXYZ(i, x, y, F(x, y, d)); } g.computeVertexNormals(); m.pon(g, c); };
  disco(S, 1.75, 1.75, 1.5, '#fffaf0', 0.26); disco(S + 0.15, 1.7, 1.2, 1.32, TINTA, 0.36); disco(S + 0.6, 2.2, 0.36, 0.4, '#ffffff', 0.44); disco(S - 0.3, 1.1, 0.18, 0.2, '#ffffff', 0.44);
  return m.geometria();
}
/** Una palmera, con el tronco inclinado y nueve hojas. */
function palmera(m, s, i) {
  const az = semilla(400 + i), d = 0.5 + az() * 0.9;
  m.tubo([[0, -0.6, 0], [0.12 * d, 1.4, 0], [0.5 * d, 3, 0.06], [d, 4.4, 0.1]], (t) => 0.26 - 0.11 * t, (_x, y) => ((y * 2.4) % 1 < 0.26 ? '#8a6b4c' : '#b0926f'), { n: 7, tramos: 16 });
  for (let h = 0; h < 10; h++) {
    const a = (h / 10) * ARO + az() * 0.3, L = 2.1 + az() * 0.5, sube = h % 2 ? 0.5 : 1.05, p = [], ca = Math.cos(a), sa = Math.sin(a), K = 6;
    const rib = (u) => [d + ca * L * u, 4.45 + sube * u - 2 * u * u, 0.1 + sa * L * u];
    for (let k = 0; k < K; k++) for (const l of [-1, 1]) { const u0 = 0.03 + (k / K) * 0.95, u1 = Math.min(1, u0 + 1.6 / K), um = (u0 + u1) / 2, w = 0.72 * Math.sin(Math.PI * mezcla(0.16, 0.94, um)) ** 0.75, A = rib(u0), B = rib(u1), C = rib(Math.min(1.05, um + 0.12)); C[0] -= sa * l * w; C[2] += ca * l * w; C[1] -= 0.4 * w; p.push(...A, ...(l > 0 ? [...C, ...B] : [...B, ...C])); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals();
    const N = g.attributes.normal.array; for (let j = 0; j < N.length; j += 3) if (N[j + 1] < 0) { N[j] *= -1; N[j + 1] *= -1; N[j + 2] *= -1; }
    m.pon(g, h % 2 ? '#3f9a52' : '#7dbf56');
  }
  for (let j = 0; j < 3; j++) m.esfera(0.17, '#8a5a2c', { x: d + Math.cos(j * 2.1) * 0.2, y: 4.3, z: 0.1 + Math.sin(j * 2.1) * 0.2, n: 7 });
}
/** La llegada: la casita blanca de teja coral, con su banca mirando al mar. */
function llegada(m, v, ha, b, o) {
  const y = altura(o.x, o.z) + 0.04;
  m.en({ x: o.x + 1.4, y, z: o.z - 1.6, s: 1.12 }, () => {
    m.bloque(4, 0.3, 3.2, '#e4d3b6', { y: 0.1, r: 0.08 }).bloque(3.4, 2.1, 2.6, '#fff6e4', { y: 1.3, r: 0.1 });
    for (const s of [-1, 1]) m.bloque(4.1, 0.2, 1.95, s > 0 ? '#ef7a5c' : '#e2674a', { y: 2.98, z: s * 0.78, rx: s * 0.62, r: 0.06 });
    for (const s of [-1, 1]) m.pon(new T.CylinderGeometry(0.02, 1.32, 1.02, 4, 1).rotateY(Math.PI / 4).scale(0.08, 1, 1.35), '#fff6e4', { x: s * 1.62, y: 2.82 });
    m.bloque(4.2, 0.2, 0.3, '#c9503a', { y: 3.5, r: 0.08 }).bloque(0.85, 1.4, 0.12, '#2f8a80', { x: -0.7, y: 1.02, z: 1.32, r: 0.05 }).bloque(0.95, 0.8, 0.1, '#2f8a80', { x: 0.85, y: 1.5, z: 1.31, r: 0.05 });
    v.caja(0.72, 0.58, 0.06, '#ffd98a', { x: 0.85, y: 1.5, z: 1.37 });
  });
  m.en({ x: o.x - 2.4, y, z: o.z + 0.2, ry: 0.3 }, () => { m.bloque(1.9, 0.14, 0.56, '#c98b4e', { y: 0.6, r: 0.05 }).bloque(1.9, 0.44, 0.1, '#b0733c', { y: 1.02, z: -0.26, r: 0.04 }); for (const s of [-0.7, 0.7]) m.bloque(0.14, 0.6, 0.46, '#8a5634', { x: s, y: 0.3, r: 0.04 }); });
  ha.push([o.x + 2.3, y + 1.7, o.z + 0.2, 2.6]);
  b.push([o.x - 4.4, y - 0.2, o.z + 0.8, 7.2, 1.35, '#ffb43c']);
}
const PLACAS_T = [[-0.619, 0], [-0.31, 0], [0, 0], [0.31, 0], [0.619, 0], [-0.464, 0.267], [-0.155, 0.267], [0.155, 0.267], [0.464, 0.267], [-0.464, -0.267], [-0.155, -0.267], [0.155, -0.267], [0.464, -0.267], [-0.31, 0.533], [0, 0.533], [0.31, 0.533], [-0.31, -0.533], [0, -0.533], [0.31, -0.533]];
/** Qué tan cerca de una junta queda un punto del caparazón (0 es la junta) y qué tan afuera (1 es el borde). */
function enConcha(x, z) {
  const u = (x - 14) / (x < 14 ? 56 : 32), v = (z + 4) / 40, q = Math.hypot(u, v), f = Math.asin(Math.min(1, q)) / (Math.PI / 2), U0 = (u / (q || 1)) * f, V0 = (v / (q || 1)) * f; let a = 9, b = 9;
  for (const [pu, pv] of PLACAS_T) { const d = Math.hypot(U0 - pu, V0 - pv); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
  const o = f - 0.76, g = (((Math.atan2(V0, U0) / Math.PI) * 13) % 1 + 1) % 1; return { q, junta: o > 0 ? Math.min(o, Math.min(g, 1 - g) * 0.22) : Math.min(b - a, -o) };
}
const lejosDe = (x, z, r) => !camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < r), libreT = (x, z, r) => lejosDe(x, z, r) && Object.values(rellanos).every((p) => Math.hypot(p.x - x, p.z - z) > r + 3.2);
/** Una mata de zacate: hojas en punta, abiertas; de vez en cuando, con una flor. */
function mataT(m, x, z, s, az, flor) {
  const y = altura(x, z), T1 = ['#6fae45', '#4f8f3c', '#93c455', '#3f7d38'];
  for (let i = 0, n = 4 + Math.floor(az() * 3); i < n; i++) { const a = az() * ARO, L = s * (0.55 + az() * 0.7), t = T1[Math.floor(az() * 4)]; m.en({ x: x + Math.cos(a) * s * 0.18, y: y - 0.08, z: z + Math.sin(a) * s * 0.18, ry: -a }, () => m.cil(0.11 * s, 0.01, L, ['#3b7433', t], { x: 0.16 * L, y: L * 0.46, rz: -0.36 - az() * 0.3, n: 4 })); }
  if (flor) { m.cil(0.03, 0.03, s * 0.7, '#4f8f3c', { x, y: y + s * 0.35, z, n: 4 }).esfera(0.2 * s, flor, { x, y: y + s * 0.75, z, sy: 0.7, n: 7 }); }
}
function propio(m) {
  const az = semilla(29);
  // El lomo es un cerro vivo: palmeras en grupos, cada una con sus matorrales, nunca una sola en medio de la placa.
  const P = [[-30, 6, 1.05], [-27.4, 3.4, 1.35], [-31.6, 1.6, 0.85], [-19.6, 3, 1.2], [-17.4, -0.6, 0.9], [6.6, -8.4, 1.05], [20.6, -7.6, 1.25], [23.6, -5.6, 0.9], [35.4, 3, 1.2], [37.6, 6.6, 0.9], [30.6, -3.4, 1], [-27.4, 13.6, 0.9]];
  for (const [i, [x, z, s]] of P.entries()) m.en({ x, y: altura(x, z), z, s: s * 1.1, ry: i * 2.4 }, () => palmera(m, s, i));
  const V = ['#3f8a45', '#5aa64a', '#2f7440', '#77b64f'];
  for (const [gx, gz, n, R] of [[-29, 4, 7, 3.4], [-18.6, 1.4, 5, 2.6], [21.8, -6.4, 6, 2.8], [36.4, 4.6, 5, 2.4], [-6.6, 15.4, 5, 2.4], [14.8, 16.6, 4, 2], [-21.6, 27, 6, 3], [22.6, 25.4, 5, 2.4], [2, 31, 4, 2], [-36.6, 15.4, 5, 2.8], [31.6, 21.8, 4, 1.8]])
    for (let i = 0; i < n; i++) { const a = az() * ARO, d = R * Math.sqrt(az()), x = gx + Math.cos(a) * d, z = gz + Math.sin(a) * d * 0.7, s = 0.42 + az() * 0.7; if (!libreT(x, z, 1.7 + s) || enConcha(x, z).q > 0.93) continue; m.esfera(1, [V[Math.floor(az() * 2) * 2], V[1 + Math.floor(az() * 2) * 2]], { x, y: altura(x, z) + s * 0.34, z, sx: s * (1 + az() * 0.4), sy: s * 0.82, sz: s, ry: az() * 3, n: 9 }); if (az() < 0.4) mataT(m, x + s * 1.2, z + s * 0.6, 0.9, az, ['#ff8f6b', '#ffd35a', '#fff3e0', '#f07aa0'][Math.floor(az() * 4)]); }
  // Zacate en las juntas, a tramos, como en las grietas de una acera vieja.
  let puestas = 0;
  for (let i = 0; i < 9000 && puestas < 230; i++) { const x = -42 + az() * 88, z = -14 + az() * 50, c = enConcha(x, z); if (c.q > 0.985 || c.junta > 0.016 || ruido(x * 0.13 + 4, z * 0.13) < 0.42 || !libreT(x, z, 1.9)) continue; puestas++; mataT(m, x, z, 0.8 + az() * 0.75, az, az() < 0.13 ? ['#ff8f6b', '#ffd35a', '#fff3e0'][Math.floor(az() * 3)] : null); }
  // Percebes, en racimos, abajo del borde: hasta ahí llegó la marea.
  for (let i = 0; i < 20; i++) { const a = -0.12 + (i / 19) * 3.3, k = 0.9 + az() * 0.07, x0 = 14 + Math.cos(a) * k * (Math.cos(a) < 0 ? 56 : 32), z0 = -4 + Math.sin(a) * k * 40; if (!lejosDe(x0, z0, 3.4) || az() < 0.18) continue;
    for (let j = 0, n = 3 + Math.floor(az() * 5); j < n; j++) { const x = x0 + (az() - 0.5) * 2.2, z = z0 + (az() - 0.5) * 1.6, s = 0.28 + az() * 0.34, y = altura(x, z); m.cil(s, s * 0.5, s * 1.1, ['#a3947c', '#dccfb6'], { x, y: y + s * 0.4, z, rx: 0.35, rz: (az() - 0.5) * 0.5, n: 7 }).cil(s * 0.36, s * 0.36, 0.05, '#4c4038', { x, y: y + s * 0.95, z: z + s * 0.2, rx: 0.35, n: 6 }); } }
  // La espuma alrededor de la aleta: está en el agua, no es otra loma.
  const E = new T.CatmullRomCurve3(ALETA.map((q) => new T.Vector3(...q))), N = 46, p = [], ix = [];
  for (let i = 0; i <= N; i++) { const s = i / N, lado = s < 0.5 ? 1 : -1, u = s < 0.5 ? mezcla(0.52, 1, s * 2) : mezcla(1, 0.52, s * 2 - 1), q = E.getPointAt(u), d = E.getTangentAt(u), l = [-d.z, d.x], w = anchoAleta(u), fin = Math.sin(Math.PI * s); for (const e of [0.1, 0.55 + 0.5 * ruido(i * 0.6, 2)]) p.push(q.x + l[0] * lado * (w + e) * (u > 0.985 ? 0.4 : 1) + d.x * e * fin * 0.8, 0.13, q.z + l[1] * lado * (w + e) * (u > 0.985 ? 0.4 : 1) + d.z * e * fin * 0.8); if (i < N) { const b = i * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b, b + 2, b + 1, b + 1, b + 2, b + 3); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); m.pon(g, '#f2fbf8');
  asiento(m, rellanos.osos, { arriba: '#4f9a55', tapa: ['#5aa75c', '#4f9a55'], canto: ['#4c6b3a', '#5f7f45', '#3f5a33'], pie: ['#33492c', '#43603a', '#2a3d26'], ancho: [5.2, 5] });
}
function agüita(G, m) {
  G.add(tortuga());
}
const nubesPropias = () => algodon([[-30, 21, -40, 4], [92, 20, -40, 5], [99, 18.6, -42, 6]]);
