// ── El muro de piedra seca (se cose en escuela.js; lo usan la loma de la escuela y el cafetalito): piedra de lava sin mezcla, cada una de su tamaño, en hiladas que se acaban antes por las puntas.
// Va a nivel, como un andén de verdad: sigue la curva de la loma, y la tierra de atrás queda pareja con el borde. ──
const PIEDRA_SECA = ['#7f7177', '#6d6067', '#8f8085', '#625760', '#9a8b8e', '#75676c'], CON_MUSGO = [['#6d6067', '#8a9a58'], ['#7f7177', '#7f9450']];
/** Cuatro piedras: cajas a las que el tiempo les comió las esquinas. */
const cantos = [];
function canto(k) {
  if (!cantos[k]) {
    const g = new T.BoxGeometry(2, 2, 2, 2, 2, 2).toNonIndexed().deleteAttribute('uv'), p = g.attributes.position, az = semilla(301 + k * 7), va = new Map();
    for (let i = 0; i < p.count; i++) {
      const q = [p.getX(i), p.getY(i), p.getZ(i)], c = q.join(), n = q.filter(Boolean).length;
      if (!va.has(c)) { const s = [1.04, 1.04, 0.93, 0.76][n]; va.set(c, q.map((v) => v * s + (az() - 0.5) * 0.2)); }
      p.setXYZ(i, ...va.get(c));
    }
    g.computeVertexNormals(); cantos[k] = g;
  }
  return cantos[k];
}
/** Sigue la loma a la misma altura: de `de`, hacia `va` (1 o −1), `largo` metros. Devuelve puntos cada 20 cm, con el lado de abajo de la loma. */
export function aNivel([x, z], va, largo) {
  const y0 = altura(x, z), l = [];
  for (let s = 0; s <= largo; s += 0.2) {
    const e = 0.4, gx = (altura(x + e, z) - altura(x - e, z)) / (2 * e), gz = (altura(x, z + e) - altura(x, z - e)) / (2 * e), g = Math.hypot(gx, gz) || 1, corrige = (y0 - altura(x, z)) / g * 0.5;
    x += (gx / g) * corrige; z += (gz / g) * corrige;
    l.push({ x, z, y: y0, bx: -gx / g, bz: -gz / g });
    x += (-gz / g) * va * 0.2; z += (gx / g) * va * 0.2;
  }
  // El rumbo se empareja: la loma tiene lomitas, y un muro no las sigue todas.
  return l.map((q, i) => { const c = l.slice(Math.max(0, i - 4), i + 5), m = (k) => c.reduce((a, b) => a + b[k], 0) / c.length, bx = m('bx'), bz = m('bz'), n = Math.hypot(bx, bz) || 1; return { x: m('x'), z: m('z'), y: q.y, bx: bx / n, bz: bz / n }; });
}
/** En línea recta, sobre el suelo que haya. `lado`: hacia dónde mira la cara (1, a la derecha de quien va de `a` a `b`). */
export function enLinea([x0, z0], [x1, z1], lado = 1) {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 0.2), bx = (-(z1 - z0) / L) * lado, bz = ((x1 - x0) / L) * lado;
  return Array.from({ length: n + 1 }, (_, i) => { const x = mezcla(x0, x1, i / n), z = mezcla(z0, z1, i / n); return { x, z, y: altura(x, z), bx, bz }; });
}
/** `alto`: del pie al borde. `flores`: qué se siembra arriba; sin eso, solo el muro. `m2`: dónde van las matas, si es otra malla. */
export function muroSeco(m, l, az, { alto = 0.84, hiladas = 3, flores = null, mata = null, relleno = true } = {}) {
  const L = (l.length - 1) * 0.2, en = (s) => { const u = Math.min(l.length - 1.001, Math.max(0, s / 0.2)), i = Math.floor(u), k = u - i, a = l[i], b = l[i + 1]; return { x: mezcla(a.x, b.x, k), z: mezcla(a.z, b.z, k), y: a.y, bx: mezcla(a.bx, b.bx, k), bz: mezcla(a.bz, b.bz, k) }; };
  const h = alto / hiladas, borde = (s) => alto * paso(0, 0.55 * hiladas, Math.min(s, L - s) + 0.25);
  for (let f = 0; f < hiladas; f++) for (let s = f * 0.5 + az() * 0.3, fin = L - f * 0.5 - az() * 0.3; s < fin - 0.2;) {
    // Abajo, las grandes; arriba, lajas más largas y bajas, que le hacen de borde.
    const w = Math.min((f ? 0.4 : 0.52) + az() * 0.44, fin - s), q = en(s + w / 2), arriba = f === hiladas - 1, a = Math.atan2(q.bx, q.bz), mete = f * 0.07 + (az() - 0.5) * 0.07, gr = 0.3 - f * 0.02;
    m.pon(canto(Math.floor(az() * 4)), arriba && az() < 0.34 ? CON_MUSGO[Math.floor(az() * 2)] : PIEDRA_SECA[Math.floor(az() * 6)], { x: q.x - q.bx * mete, z: q.z - q.bz * mete, y: q.y + h * (f + 0.5) + (az() - 0.5) * 0.04 - 0.03, ry: a + (az() - 0.5) * 0.24, rz: (az() - 0.5) * 0.12, sx: w * 0.53, sy: h * (f ? 0.52 + az() * 0.07 : 0.72), sz: gr });
    s += w;
  }
  // El corazón del muro, oscuro, para que entre piedra y piedra se vea sombra y no la grama; y la tierra del arriate, del borde a la loma.
  const p = [], c = [], ix = [], N = l.length - 1, pinta = (k) => { const q = new T.Color(k); c.push(q.r, q.g, q.b); };
  for (let i = 0; i <= N; i++) {
    const q = l[i], s = i * 0.2, y = q.y + borde(s) - 0.09; let d = 0.2; while (relleno && d < 2.2 && altura(q.x - q.bx * d, q.z - q.bz * d) < y - 0.02) d += 0.1;
    p.push(q.x - q.bx * 0.02, q.y - 0.4, q.z - q.bz * 0.02, q.x - q.bx * 0.08, y, q.z - q.bz * 0.08, q.x - q.bx * 0.08, y, q.z - q.bz * 0.08, q.x - q.bx * (d + 0.16), y + 0.03, q.z - q.bz * (d + 0.16));
    for (const k of ['#3a3036', '#3a3036', i % 3 ? '#6e4d3a' : '#7d5a44', '#7a6a42']) pinta(k); q.fondo = d; q.alza = y;
    if (i) for (const j of relleno ? [0, 2] : [0]) { const a = (i - 1) * 4 + j, b = i * 4 + j; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
  const nn = g.attributes.normal; if (nn.getY(2) < 0) { const o = g.index.array; for (let i = 0; i < o.length; i += 3) { const t = o[i]; o[i] = o[i + 1]; o[i + 1] = t; } g.computeVertexNormals(); }
  m.pon(g, new Float32Array(c));
  if (flores) for (let s = 0.9; s < L - 0.7; s += 0.72 + az() * 0.4) {
    const q = l[Math.round(s / 0.2)], d = 0.42 + az() * Math.max(0, q.fondo - 0.8), k = 0.5 + az() * 0.2; if (q.alza - q.y < 0.4) continue;
    const K = flores[Math.floor(az() * flores.length)]; mata(m, q.x - q.bx * d, q.alza - 0.02, q.z - q.bz * d, k, az, K, 6);
    for (let i = 0; i < 6; i++) { const a = az() * 6.283, r = 0.16 + az() * 0.4; m.pon(petalon(), K[i % 3], { x: q.x - q.bx * d + Math.cos(a) * r, y: q.alza + 0.2 + az() * 0.26, z: q.z - q.bz * d + Math.sin(a) * r * 0.7, s: 0.13 + az() * 0.05, ry: a }); }
    // Alguna guía se descuelga por el muro.
    if (az() < 0.36) for (let i = 0; i < 5; i++) m.esfera(0.5, i % 2 ? '#3f8f4c' : '#57a855', { x: q.x + q.bx * (0.2 + i * 0.03) - q.bz * (az() - 0.5) * 0.24, y: q.alza + 0.06 - i * 0.12, z: q.z + q.bz * (0.2 + i * 0.03) + q.bx * (az() - 0.5) * 0.24, s: 0.4 - i * 0.055, sy: 0.2, n: 6, m: 4 });
  }
}
let petalonG; const petalon = () => (petalonG ??= new T.IcosahedronGeometry(1, 0));
