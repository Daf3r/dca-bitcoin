// ── El cafetalito del prado (se cose en temporada.js): va en la parcela de la milpa, con sus mismas fechas. En mayo y junio, el almácigo; en julio, la mata en flor y con granos verdes;
// de agosto a octubre, pintones; de noviembre a abril, rojos. En las mañanas de faena, el pescador anda con su canasto. ──
const GRANO = { siembra: null, jilote: ['#8cc05a', '#a5cf6a', '#8cc05a'], doblada: ['#e9a83a', '#f0c050', '#d8662c'], tapisca: ['#e0322c', '#c9271f', '#f0632f'], rastrojo: ['#e0322c', '#c9271f', '#a8231c'] };
/** Una mata de café, liviana (hay unas cincuenta): el cuerpo en tres pisos, las hojas de una sola cara que se ven por los dos lados, y los granos en la punta de la rama. */
function cafeto(etapa) {
  const m = new Modelo(), az = semilla(83), V1 = ['#2c7340', '#4f9f4d'], V2 = ['#3b8746', '#74b757'], PISOS = [[0.42, 0.66], [0.86, 0.7], [1.3, 0.5]], c = GRANO[etapa], bolita = new T.IcosahedronGeometry(1, 0);
  // La hoja: dos triángulos por mitad, con la punta caída.
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, -0.15, 0.24, 0.03, 0, 0.27, 0.09, 0.15, 0.24, 0.03, 0, 0.62, -0.1], 3)); g.setIndex([0, 2, 1, 0, 3, 2, 1, 2, 4, 2, 3, 4]); g.computeVertexNormals();
  PISOS.forEach(([y, r], p) => {
    m.pon(new T.SphereGeometry(r * 0.9, 7, 4), ['#235c35', '#3f8a47'], { y, sy: 0.5 });
    const n = [9, 9, 7][p];
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832 + p * 0.5 + az() * 0.2; m.pon(g, i % 2 ? V1 : V2, { x: Math.cos(a) * r * 0.66, y: y + 0.27, z: Math.sin(a) * r * 0.66, ry: Math.PI / 2 - a, rx: 1.95 + az() * 0.3, s: 1.0 + az() * 0.25 }); }
    if (c) for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832 + p + 0.3, k = r * (0.98 + az() * 0.08); for (let q = 0; q < 2; q++) m.pon(bolita, c[(i + q) % 3], { x: Math.cos(a + q * 0.2) * k, y: y + 0.02 + az() * 0.1, z: Math.sin(a + q * 0.2) * k, s: 0.08 }); }
  });
  for (let i = 0; i < 4; i++) m.pon(g, i % 2 ? V1 : V2, { y: 1.52, ry: i * 1.571 + 0.4, rx: 1.0, s: 0.9 });
  if (etapa === 'jilote') for (let i = 0; i < 12; i++) { const a = i * 2.4, [y, r] = PISOS[i % 3]; m.pon(bolita, '#fffdf4', { x: Math.cos(a) * r * 0.8, y: y + 0.26, z: Math.sin(a) * r * 0.8, s: 0.11, sy: 0.075 }); }
  return m.geometria();
}
/** El almácigo: la bolsa negra con su matita de dos pares de hojas. */
function almacigo() {
  const m = new Modelo();
  m.cil(0.2, 0.18, 0.4, '#3a343c', { y: 0.2, n: 9 }).cil(0.17, 0.17, 0.03, '#6b4630', { y: 0.4, n: 9 }).cil(0.02, 0.025, 0.4, '#5f9a4a', { y: 0.58, n: 5 });
  for (let i = 0; i < 6; i++) hoja(m, 0.36, [[0, 0.02], [0.4, 0.1], [0.75, 0.08], [1, 0]], 0.015, i % 2 ? ['#3b8746', '#74b757'] : ['#4a9650', '#8ac765'], { y: 0.55 + (i > 3 ? 0.2 : 0), ry: i * 1.57 + (i > 3 ? 0.8 : 0), rx: 0.95, dobla: 0.5, lleno: 0.1, n: 4 });
  return m.geometria();
}
/** La tierra: surcos bajos cubiertos de hoja seca, un tapial de lava por la orilla de atrás y dos matas de guineo que dan sombra. */
function tierraDeCafe(etapa) {
  const m = new Modelo(), az = semilla(77), NX = 34, NZ = 18, p = [], ix = [], { an, al } = MILPA;
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const u = (i / NX - 0.5) * (an + 0.9), v = (j / NZ - 0.5) * (al + 0.7), borde = Math.min(1, (0.97 + 0.035 * Math.sin(u * 2.3 + v) - (Math.abs(u / (an / 2 + 0.45)) ** 5 + Math.abs(v / (al / 2 + 0.35)) ** 5) ** 0.2) * 7), [x, z] = aqui(u, v); p.push(x, altura(x, z) + (borde <= 0.02 ? -0.14 : 0.05 * borde + (0.07 * Math.cos((v / al + 0.5) * SURCOS * 6.2832 + Math.PI) + 0.06) * borde), z); }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
  m.pon(g, (_x, _y, _z, i) => ['#7d5a44', '#8b6549', '#6e4d3a', '#a07a4e'][(i * 7 + (i >> 3)) % 4]);
  const pon = (u, v, f) => { const [x, z] = aqui(u, v); m.en({ x, y: altura(x, z), z, ry: MILPA.ry }, f); };
  // El tapial: piedra de lava sin mezcla, con musgo arriba. Atrás y a los lados; por delante queda abierto.
  const PI2 = ['#7f7177', '#6d6067', '#8f8085', '#625760'];
  for (const [u0, v0, u1, v1] of [[-an / 2 - 0.7, -al / 2 - 0.75, an / 2 + 0.7, -al / 2 - 0.75], [an / 2 + 0.75, -al / 2 - 0.6, an / 2 + 0.75, al / 2 - 0.4]]) { const L = Math.hypot(u1 - u0, v1 - v0), gi = Math.atan2(v1 - v0, u1 - u0); for (const f of [0, 1]) for (let d = 0; d < L - 0.1;) { const w = 0.42 + az() * 0.4, c = d + w / 2, k = c / L; pon(u0 + (u1 - u0) * k, v0 + (v1 - v0) * k, () => m.en({ ry: -gi }, () => m.pon(new T.BoxGeometry(w - 0.03, 0.32, 0.46), f ? ['#8a9a58', '#7f7177', '#94867f'][Math.floor(az() * 3)] : PI2[Math.floor(az() * 4)], { y: 0.12 + f * 0.3, rz: (az() - 0.5) * 0.06, ry: (az() - 0.5) * 0.12 }))); d += w; } }
  // Los guineos, en las dos esquinas de atrás.
  for (const [u, v, k] of [[-4.5, -2.1, 1], [4.4, -1.9, 0.9]]) pon(u, v, () => m.en({ s: k }, () => {
    m.tubo([[0, -0.1, 0], [0.05, 1.4, 0], [0, 2.9, 0.03]], (t) => 0.2 - 0.07 * t, ['#7d9a4c', '#a8bf66'], { n: 8, tramos: 5 });
    for (let i = 0; i < 9; i++) hoja(m, 2.0 + az() * 0.4, [[0, 0.05], [0.12, 0.26], [0.55, 0.32], [0.9, 0.17], [1, 0]], 0.02, i % 2 ? ['#4f9f4d', '#9ccf62'] : ['#3b8746', '#83bf58'], { y: 2.75, ry: i * 0.698 + 0.3, rx: 0.55 + (i % 3) * 0.16, dobla: 1.15, lleno: 0.1, n: 9 });
    m.tubo([[0.1, 2.75, 0.1], [0.32, 2.6, 0.42], [0.38, 2.1, 0.55]], 0.05, '#7d9a4c', { n: 5, tramos: 5 });
    for (let f = 0; f < 3; f++) for (let i = 0; i < 6; i++) { const a = i * 1.047; m.pon(new T.CylinderGeometry(0.035, 0.05, 0.26, 5), '#e8c84a', { x: 0.37 + Math.cos(a) * 0.12, y: 2.42 - f * 0.17, z: 0.52 + Math.sin(a) * 0.12, rx: Math.sin(a) * 0.5, rz: -Math.cos(a) * 0.5 }); }
    m.torno([[0, 0], [0.07, 0.06], [0.08, 0.16], [0, 0.3]], '#a8324e', { x: 0.38, y: 1.72, z: 0.56, n: 8 });
  }));
  void etapa;
  return m.geometria();
}
/** Lo cortado: el canasto lleno de café maduro y dos sacos. */
const cosechaDeCafe = () => {
  const m = new Modelo(), az = semilla(6);
  m.torno([[0, 0], [0.5, 0], [0.62, 0.3], [0.7, 0.62], [0.74, 0.66], [0.68, 0.68], [0.6, 0.6], [0, 0.5]], ['#a26c38', '#cf9a58'], { n: 18 });
  for (const y of [0.18, 0.36, 0.54]) m.torno([[0.55 + y * 0.2, y - 0.03], [0.6 + y * 0.2, y], [0.55 + y * 0.2, y + 0.03]], '#8a5a2c', { n: 18 });
  for (let i = 0; i < 46; i++) { const a = i * 2.4, r = Math.sqrt(i / 46) * 0.62; m.pon(new T.IcosahedronGeometry(0.095, 0), ['#e0322c', '#c9271f', '#f0632f', '#d83a2a'][Math.floor(az() * 4)], { x: Math.cos(a) * r, y: 0.7 - r * r * 0.34 + az() * 0.04, z: Math.sin(a) * r }); }
  sacoDeCafe(m, 1.25, 0, 0.1, { i: 1 }); sacoDeCafe(m, 1.2, 0, -0.85, { ry: 1, i: 2, s: 0.94 });
  const o = new T.Mesh(m.geometria(), mate()); o.castShadow = o.receiveShadow = true; o.scale.setScalar(1.1); return o;
};
