// ── Bajo la ceiba: helechos y hongos, junto a las raíces que salen de la tierra (esas van con el tronco, en ceiba-a-piezas.js). Este texto entra en vegetacion.js. ──
function helecho() {
  const p = [], n = [], c = [], ix = [], A = new T.Color('#6f9f5a'), B = new T.Color('#ffffff'), k = new T.Color(), N = 4;
  for (let h = 0; h < 7; h++) {
    const a = h * 2.39996, s = Math.sin(a), q = Math.cos(a), L = 0.82 + ((h * 7) % 5) * 0.07, sube = 0.75 + ((h * 3) % 4) * 0.16, b = p.length / 3;
    for (let i = 0; i <= N; i++) { const t = i / N, r = L * t, y = L * (sube * 1.7 * t - 1.35 * t * t), w = 0.17 * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.84)) + 0.004; for (const l of [-1, 0, 1]) { p.push(s * r + q * w * l, y - Math.abs(l) * w * 0.35, q * r - s * w * l); n.push(s * 0.25 + q * l * 0.35, 0.86, q * 0.25 - s * l * 0.35); k.copy(A).lerp(B, 0.25 + t * 0.75).multiplyScalar(l ? 1 : 0.86).toArray(c, c.length); } if (i < N) for (const j of [0, 1]) { const o = b + i * 3 + j; ix.push(o, o + 1, o + 3, o + 1, o + 4, o + 3); } }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); return g;
}
/** Un hongo de los del árbol: pie de crema y sombrero naranja con motas. */
function hongo(m, x, z, s, k, gira) {
  const y = altura(x, z); m.en({ x, y: y - 0.12, z, s, rz: gira }, () => {
    m.torno([[0, 0], [0.3, 0.02], [0.22, 0.34], [0.2, 0.7], [0.3, 0.92]], ['#e6cfa4', '#fff1d8'], { n: 9 }); m.hueso = -1; m.torno([[0, 0.8], [0.5, 0.78], [0.84, 0.84], [0.88, 0.94], [0.74, 1.18], [0.42, 1.4], [0, 1.48]], [['#c9603a', '#f29a5a'], ['#c98a34', '#f6cf7d'], ['#b8453c', '#ee7a62']][k % 3], { n: 14 });
    for (let i = 0; i < 6; i++) { const a = i * 2.4, r = i ? 0.34 + (i % 3) * 0.16 : 0.05, h = 1.48 - r * r * 0.86; m.esfera(0.085, '#fff6e2', { x: Math.cos(a) * r, y: h, z: Math.sin(a) * r, sy: 0.5, n: 6 }); }
    m.hueso = 0;
  });
}
function bajoLaCeiba(mata2) {
  const G = new T.Group(), m = new Modelo(), az = semilla(83), H = [];
  for (const l of PUNTOS_R) for (let i = 1; i < l.length; i++) for (const s of [-1, 1]) if (az() < 0.42) { const [x, z, r] = l[i], a = az() * 6.28, d = r + 0.5 + az() * 1.1, u = x + Math.cos(a) * d, v = z + Math.sin(a) * d * s; if (lejosDelCamino(u, v) > 1.9 && lejosDelRio(u, v) > 1.5) H.push([u, altura(u, v) - 0.05, v, 0.9 + az() * 1.0, ['#4f9a48', '#63ad52', '#3f8a4a', '#86c25a'][Math.floor(az() * 4)]]); }
  for (const [x, z, s, k] of [[4.8, 38, 2, 0], [6.4, 37.4, 1.2, 0], [-4.2, 53, 1.6, 1], [-5.4, 52.4, 1, 1], [10.4, 51, 1.7, 2], [9.3, 51.8, 1.05, 2], [40.6, 43.6, 2.1, 0], [42.2, 44.4, 1.3, 1], [59, 36.4, 1.9, 1], [60.4, 37.2, 1.2, 1], [49.6, 58.6, 1.5, 2], [-30, 28, 1.8, 0], [-28.6, 28.6, 1.1, 0], [-24.4, 43, 1.5, 2], [71, 27, 1.8, 2], [17.8, 57.6, 1.2, 1]]) if (lejosDelCamino(x, z) > 2 && lejosDelRio(x, z) > 1.6) hongo(m, x, z, s, k, (az() - 0.5) * 0.24);
  const o = new T.Mesh(m.geometria(), mate({}, { cabezaV: 'attribute float hueso; varying float vLuz;', vertice: 'vLuz = -hueso;', cabeza: 'varying float vLuz;', brillo: 'outgoingLight += (diffuseColor.rgb*.55 + vec3(.10,.07,.03))*vLuz*uNoche;' })); // de noche los hongos alumbran bajito
  o.castShadow = o.receiveShadow = true; o.frustumCulled = false; G.add(o); const im = siembra(helecho(), mata2, H, { sombra: false }); G.add(im); return G;
}
