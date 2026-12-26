// ── La ceiba que es la montaña: lo común de sus composiciones. Se cose en terreno.js, detrás de cuerpo-comun.js y delante de FORMA. ──
/** Una gamba: la raíz en tabla. Sale alta y delgada del tronco y baja en curva hasta meterse en el prado. `a`, hacia dónde (0, a quien mira; más, a la derecha). Su lomo se camina. */
const gamba = (cx, cz, a, { L, alto, base = 11, ancho = 1.5, cae = 1.8, tuerce = 1, s = 1, hunde = 0 }) => {
  const sa = Math.sin(a), ca = Math.cos(a), lado = (u) => tuerce * (Math.sin(u * 0.13 + s) * 1.6 + Math.sin(u * 0.29 + s * 2.3) * 0.7) * tope((u - 8) / 14), alza = (u) => mezcla(base, alto, (1 - tope(u / L)) ** cae) - hunde * tope((u - L * 0.74) / (L * 0.26 + 5)) ** 2; // `hunde`: cuánto se mete en la tierra al final
  const f = (x, y, z) => {
    const dx = x - cx, dz = z - cz, u = dx * sa + dz * ca; if (u < -3 || u > L + 7) return 20;
    const w = Math.abs(dx * ca - dz * sa - lado(u)), t = tope(u / L), y1 = alza(u), g = w - ancho * (1 + 0.35 * t) - Math.max(0, y1 - y) * 0.13 + Math.max(0, u - L) * 0.6, h = (y - y1) * 0.66;
    return Math.hypot(Math.max(g + 0.9, 0), Math.max(h + 0.9, 0)) + Math.min(Math.max(g, h) + 0.9, 0) - 0.9;
  };
  /** Un punto del lomo, a `u` metros del eje, `l` metros a un lado. */
  f.lomo = (u, l = 0) => { const q = lado(u) + l; return [cx + sa * u + ca * q, cz + ca * u - sa * q, alza(u)]; };
  f.dir = [sa, ca]; return f;
};
/** El tronco: su eje y su grueso cambian con la altura, y la corteza hace pliegues de arriba abajo. */
const tronco = (ejeX, ejeZ, radio, s = 1) => (x, y, z) => { const dx = x - ejeX(y), dz = z - ejeZ(y), r = Math.hypot(dx, dz), a = Math.atan2(dx, dz); return (r - radio(y) * (1 + 0.035 * Math.sin(a * 7 + s + Math.sin(y * 0.12) * 0.8) + 0.03 * Math.sin(a * 13 + y * 0.07) + (ruido(Math.sin(a) * 2.4 + s, Math.cos(a) * 2.4 + y * 0.05) - 0.5) * 0.16)) * 0.85; };
/** Una rama: puntos con su grueso, [x, y, z, r]. */
const ramaDe = (l) => { const H = l.slice(1).map((b, i) => hueso(l[i], b, l[i][3], b[3])), X = [Math.min(...l.map((q) => q[0] - q[3])) - 6, Math.max(...l.map((q) => q[0] + q[3])) + 6]; return (x, y, z) => { if (x < X[0] || x > X[1]) return 20; let d = 99; for (const h of H) d = une(d, h(x, y, z), 0.8); return d; }; };
/** Los pisos de hojas: tortas anchas y bajas hechas de cojines. `l`: [x, y, z, ancho, alto, hondo]. Junto al camino y donde alguien se sienta (`libre`), ni un cojín. */
function copa(l, libre, s = 61) {
  const az = semilla(s), P = l.map(([a, b, c, rx, ry, rz]) => {
    const B = [], K = Math.round((rx * rz + (rx + rz) * ry * 1.4) / 7.6);
    for (let i = 0; i < K; i++) { const y = 1 - ((i + 0.5) / K) * 1.8, r = Math.sqrt(Math.max(0, 1 - y * y)), g = i * 2.39996 + az() * 0.6, e = 0.84 + az() * 0.16, q = [a + Math.cos(g) * r * rx * e, b + y * (y > 0 ? ry : ry * 0.42) * e, c + Math.sin(g) * r * rz * e], R = 1.9 + az() * 1.5, d = libre(...q); if (d > R * 0.85) B.push([...q, Math.min(R, d)]); }
    return { caja: [a - rx - 4, a + rx + 4, b - ry - 4, b + ry + 4, c - rz - 4, c + rz + 4], B };
  });
  return (x, y, z) => { let d = 20; for (const { caja: k, B } of P) { if (x < k[0] || x > k[1] || y < k[2] || y > k[3] || z < k[4] || z > k[5]) continue; for (const [a, b, c, r] of B) { const q = Math.hypot(x - a, (y - b) * 1.18, z - c) - r; if (q < d + 0.7) d = une(d, q, 0.7); } } return d; };
}
/** A cuántos metros queda el camino en rama (o un claro), contando el alto de quien pasa. `R`: [x, z, y]; `C`: [x, y, z, radio]. */
const aireDe = (R, C) => (x, y, z) => { let m = 99; for (let i = 1; i < R.length; i++) { const [ax, bz, ay] = R[i - 1], [ex, ez, ey] = R[i], dx = ex - ax, dz = ez - bz, t = tope(((x - ax) * dx + (z - bz) * dz) / (dx * dx + dz * dz || 1)), yy = mezcla(ay, ey, t), v = y < yy ? (yy - y) * 1.5 : Math.max(0, y - yy - 5.5); m = Math.min(m, Math.hypot(x - ax - dx * t, z - bz - dz * t, v) - 1.5 - (z > bz + dz * t ? 1.2 : 0)); } for (const [a, b, c, r] of C) m = Math.min(m, Math.hypot(x - a, y < b ? (b - y) * 1.6 : Math.max(0, y - b - 4), z - c) - r); return m; };
