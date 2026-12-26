// ── La copa de la ceiba hueca, armada al abrir: cojines y, encima, hojas sueltas. No se esculpe ni se baja. ──
function copaEnCojines(G, { B, l: PISOS }, { hojas = 3600, atras = 1000 } = {}) {
  const ico = [1, 2].map((d) => { const g = new T.IcosahedronGeometry(1, d).attributes.position.array, V = [], I = [], ve = new Map(); for (let i = 0; i < g.length; i += 3) { const k = [g[i], g[i + 1], g[i + 2]].map((q) => Math.round(q * 500)).join(); if (!ve.has(k)) { ve.set(k, V.length); V.push([g[i], g[i + 1], g[i + 2]]); } I.push(ve.get(k)); } return { V, I }; });
  const p = [], n = [], c = [], d = [], ix = [], k = new T.Color(), v = new T.Vector3(), AP = 1.16; // AP: cuánto se aplasta cada cojín
  const cerca = B.map(([x, y, z, r], i) => B.filter((q, j) => j !== i && Math.hypot(q[0] - x, q[1] - y, q[2] - z) < q[3] + r + 1.2)), hondo = (i, x, y, z) => { let m = 9; for (const [a, b, e, r] of cerca[i]) m = Math.min(m, Math.hypot(x - a, (y - b) * AP, z - e) - r); return m; };
  /** La luz de un punto: hacia arriba, claro; por debajo y donde dos cojines se juntan, oscuro. Cada piso da su vuelta entera, y así la copa se lee como pisos y no como bolas. */
  const pinta = (i, x, y, z, nx, ny, nz, sube = 0) => {
    const [a, b, e, rx, ry, rz] = PISOS[B[i][4]]; v.set((x - a) / (rx * rx), (y - b) / (ry * ry), (z - e) / (rz * rz)).normalize().multiplyScalar(0.7); v.x += nx * 0.6; v.y += ny * 0.6; v.z += nz * 0.6; v.normalize();
    const u = tope(v.y * 0.62 + 0.3 + paso(-0.4, 1, (y - b) / ry) * 0.12 + sube + (ruido(x * 0.4, z * 0.4 + y * 0.3) - 0.5) * 0.3); return k.copy(VERDE[0]).lerp(VERDE[1], paso(0, 0.38, u)).lerp(VERDE[2], paso(0.34, 0.74, u)).lerp(VERDE[3], paso(0.8, 1.1, u) * 0.8);
  };
  B.forEach(([x, y, z, r], i) => {
    const { V, I } = ico[PISOS[B[i][4]][2] < -20 && z < PISOS[B[i][4]][2] ? 0 : 1], b0 = p.length / 3, dentro = [];
    for (const [a, b, e] of V) { const q = r * (0.94 + ruido(a * 2 + i * 3.1, e * 2 + b * 1.7) * 0.16), X = x + a * q, Y = y + (b * q) / AP, Z = z + e * q, h = hondo(i, X, Y, Z); dentro.push(h < -0.12); p.push(X, Y, Z); pinta(i, X, Y, Z, a, b, e).multiplyScalar(mezcla(0.62, 1, paso(-0.2, 1.1, h))).toArray(c, c.length); n.push(v.x, v.y, v.z); d.push(1, 0, 0, 1); }
    for (let j = 0; j < I.length; j += 3) if (!(dentro[I[j]] && dentro[I[j + 1]] && dentro[I[j + 2]])) ix.push(b0 + I[j], b0 + I[j + 1], b0 + I[j + 2]);
  });
  const hace = (P, N, C, D, J) => { const g = new T.BufferGeometry(); for (const [m, l, e] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['dato', D, 4]]) g.setAttribute(m, new T.Float32BufferAttribute(l, e)); g.setIndex(J); return g; };
  const M = ceibaMate(), o = new T.Mesh(hace(p, n, c, d, ix), M); o.castShadow = o.receiveShadow = true; G.add(o);
  // Las hojas del borde: en lo que se ve desde el valle; por detrás, menos y más grandes, para que de ningún lado se vean bolas lisas.
  const az = semilla(19), P2 = [], N2 = [], C2 = [], D2 = [], I2 = [], S = []; let suma = 0; for (const b of B) S.push((suma += b[3] * b[3])); const nn = new T.Vector3(), a1 = new T.Vector3(), a2 = new T.Vector3(), w = new T.Vector3(), dir = new T.Vector3(), ojo = new T.Vector3();
  for (const [cuantas, detras] of [[hojas, false], [atras, true]]) for (let t = 0, van = 0; t < cuantas * 6 && van < cuantas; t++) {
    const q = az() * suma; let i = 0, f = S.length - 1; while (i < f) { const m = (i + f) >> 1; S[m] < q ? (i = m + 1) : (f = m); } const [x0, y0, z0, r] = B[i], b = az() * 2 - 1, g = az() * ARO, s0 = Math.sqrt(1 - b * b); nn.set(Math.cos(g) * s0, b, Math.sin(g) * s0); if (nn.z < -0.35 !== detras) continue;
    const x = x0 + nn.x * r, y = y0 + (nn.y * r) / AP, z = z0 + nn.z * r, h = hondo(i, x, y, z); if (h < 0.1) continue; van++; detras ? ojo.copy(nn) : ojo.set(-x, 24 - y, 220 - z).normalize();
    pinta(i, x, y, z, nn.x, nn.y, nn.z, 0.1 + (az() - 0.5) * 0.3).multiplyScalar(mezcla(0.74, 1, paso(0, 1.1, h))); const N1 = v.clone(); a1.set(0, 1, 0).cross(nn); if (a1.lengthSq() < 0.01) a1.set(1, 0, 0); a1.normalize(); a2.crossVectors(nn, a1); const g0 = az() * ARO, s = (0.9 + az() * 0.65) * (detras ? 1.5 : 1);
    for (let j = 0; j < 5; j++) {
      const a = g0 + (j / 5) * ARO, L = s * (1.15 + az() * 0.5), W = s * 0.38; dir.copy(nn).multiplyScalar(0.6).addScaledVector(a1, Math.cos(a) * 0.8).addScaledVector(a2, Math.sin(a) * 0.8); dir.y -= 0.12; dir.normalize(); w.crossVectors(dir, nn).normalize();
      const e0 = P2.length / 3; for (const [f1, l, e] of [[-0.1, 0, 0.72], [0.5, 1, 1], [0.5, -1, 0.92], [1, 0, 1.18]]) { P2.push(x + dir.x * L * f1 + w.x * W * l, y + dir.y * L * f1 + w.y * W * l - f1 * f1 * 0.22, z + dir.z * L * f1 + w.z * W * l); C2.push(k.r * e, k.g * e, k.b * e); N2.push(N1.x * 0.85 + dir.x * 0.25, N1.y * 0.85 + dir.y * 0.25, N1.z * 0.85 + dir.z * 0.25); D2.push(1, 0, 0, 1); }
      const cara = dir.clone().multiplyScalar(-1).cross(w).dot(ojo); I2.push(...(cara > 0 ? [e0, e0 + 1, e0 + 2, e0 + 1, e0 + 3, e0 + 2] : [e0, e0 + 2, e0 + 1, e0 + 1, e0 + 2, e0 + 3]));
    }
  }
  const h = new T.Mesh(hace(P2, N2, C2, D2, I2), M); h.receiveShadow = true; h.layers.set(1); G.add(h);
}
