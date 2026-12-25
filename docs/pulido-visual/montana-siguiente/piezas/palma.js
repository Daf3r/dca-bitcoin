/** Una palmera suelta, en el sitio de cada pino. */
export function pino() {
  const m = new Modelo(), az = semilla(77), eje = (u) => [0.5 * u * u, 3.7 * u, 0.16 * u];
  m.tubo(Array.from({ length: 7 }, (_, i) => eje(i / 6)), (t) => 0.15 - 0.06 * t + 0.06 * (1 - t) ** 6, (_x, y) => ((y * 3) % 1 < 0.25 ? '#8a6b4c' : '#b0926f'), { n: 7, tramos: 16 });
  const [cx, cy, cz] = eje(1), N = 9, pos = [], col = [], V = new T.Vector3(), c = new T.Color(), A = new T.Color('#2f8a4e'), B = new T.Color('#9ad05c');
  for (let i = 0; i < 3; i++) m.esfera(0.12, '#8a5a2c', { x: cx + Math.cos(i * 2.1) * 0.14, y: cy - 0.12, z: cz + Math.sin(i * 2.1) * 0.14, n: 6 });
  for (let h = 0; h < N; h++) {
    const a = (h / N) * 6.283 + (az() - 0.5) * 0.3, L = 1.75 + az() * 0.35, sube = h % 2 ? 0.55 : 1.05, ca = Math.cos(a), sa = Math.sin(a), K = 6;
    const rib = (u) => V.set(cx + ca * L * u * (1 - 0.12 * u), cy + 0.06 + sube * u - 1.8 * u * u, cz + sa * L * u * (1 - 0.12 * u));
    for (let k = 0; k < K; k++) for (const l of [-1, 1]) {
      const u0 = 0.05 + (k / K) * 0.95, u1 = Math.min(1, u0 + 1.5 / K), um = (u0 + u1) / 2, w = 0.62 * Math.sin(Math.PI * mezcla(0.16, 0.93, um)) ** 0.75;
      const p = rib(u0).toArray(), q = rib(u1).toArray(), r = rib(Math.min(1.06, um + 0.12)).toArray();
      r[0] += -sa * l * w; r[2] += ca * l * w; r[1] -= 0.42 * w;
      pos.push(...(l > 0 ? [...p, ...r, ...q] : [...p, ...q, ...r]));
      for (const v of l > 0 ? [0, 1, 0] : [0, 0, 1]) { c.copy(A).lerp(B, 0.2 + 0.35 * um + 0.4 * v); c.toArray(col, col.length); }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  const no = g.attributes.normal.array;
  for (let i = 0; i < no.length; i += 3) if (no[i + 1] < 0) { no[i] *= -1; no[i + 1] *= -1; no[i + 2] *= -1; }
  m.pon(g, new Float32Array(col));
  return m.geometria();
}
