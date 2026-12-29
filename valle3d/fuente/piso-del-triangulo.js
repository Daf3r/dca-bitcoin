/** Triángulos cercanos al pie. Un solo índice temporal para todo el sembrado. */
export function pisoDe(suelo, lado = 2) {
  const casilla = (x, z) => Math.floor(x / lado) * 4096 + Math.floor(z / lado);
  const tabla = new Map(),
    p = suelo.attributes.position.array,
    ix = suelo.index.array;
  for (let q = 0; q < ix.length; q += 3) {
    const a = 3 * ix[q],
      b = 3 * ix[q + 1],
      c = 3 * ix[q + 2],
      ax = p[a],
      az = p[a + 2],
      bx = p[b],
      bz = p[b + 2],
      cx = p[c],
      cz = p[c + 2];
    const i1 = Math.floor(Math.max(ax, bx, cx) / lado),
      j1 = Math.floor(Math.max(az, bz, cz) / lado);
    for (let i = Math.floor(Math.min(ax, bx, cx) / lado); i <= i1; i++)
      for (let j = Math.floor(Math.min(az, bz, cz) / lado); j <= j1; j++) {
        const k = i * 4096 + j;
        if (!tabla.has(k)) tabla.set(k, []);
        tabla.get(k).push(q);
      }
  }
  return (x, z) => {
    const caras = tabla.get(casilla(x, z));
    if (caras)
      for (const q of caras) {
        const a = 3 * ix[q],
          b = 3 * ix[q + 1],
          c = 3 * ix[q + 2],
          ax = p[a],
          az = p[a + 2],
          bx = p[b],
          bz = p[b + 2],
          cx = p[c],
          cz = p[c + 2];
        const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
        if (Math.abs(d) < 1e-9) continue;
        const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d,
          v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d;
        if (u >= 0 && v >= 0 && u + v <= 1) return u * p[a + 1] + v * p[b + 1] + (1 - u - v) * p[c + 1];
      }
    return -Infinity;
  };
}
