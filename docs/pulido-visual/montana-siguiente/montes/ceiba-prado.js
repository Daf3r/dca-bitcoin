// ── Bajo la ceiba: helechos y hongos, junto a las raíces que salen de la tierra (esas van con el tronco, en ceiba-a-piezas.js). Este texto entra en vegetacion.js. ──
function helecho() {
  const p = [], n = [], c = [], ix = [], A = new T.Color('#6f9f5a'), B = new T.Color('#ffffff'), k = new T.Color(), N = 3;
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
  for (const l of [...PUNTOS_R.slice(0, 9), ...PUNTOS_R.slice(16)]) for (let i = 1; i < l.length; i++) for (const s of [-1, 1]) if (az() < 0.42) { const [x, z, r] = l[i], a = az() * 6.28, d = r + 0.5 + az() * 1.1, u = x + Math.cos(a) * d, v = z + Math.sin(a) * d * s; if (lejosDelCamino(u, v) > 1.9 && lejosDelRio(u, v) > 1.5) H.push([u, altura(u, v) - 0.05, v, 0.9 + az() * 1.0, ['#4f9a48', '#63ad52', '#3f8a4a', '#86c25a'][Math.floor(az() * 4)]]); }
  for (const [x, z, s, k] of [[-36.2, 15.1, 2.1, 0], [-37.8, 14.5, 1.3, 0], [-33.2, 18.4, 1.7, 1], [-39.6, 20, 1.15, 2], [4.8, 38, 2, 0], [6.4, 37.4, 1.2, 0], [-4.2, 53, 1.6, 1], [-5.4, 52.4, 1, 1], [10.4, 51, 1.7, 2], [9.3, 51.8, 1.05, 2], [40.6, 43.6, 2.1, 0], [42.2, 44.4, 1.3, 1], [59, 36.4, 1.9, 1], [60.4, 37.2, 1.2, 1], [49.6, 58.6, 1.5, 2], [-30, 28, 1.8, 0], [-28.6, 28.6, 1.1, 0], [-24.4, 43, 1.5, 2], [71, 27, 1.8, 2], [17.8, 57.6, 1.2, 1]]) if (lejosDelCamino(x, z) > 2 && lejosDelRio(x, z) > 1.6) hongo(m, x, z, s, k, (az() - 0.5) * 0.24);
  const o = new T.Mesh(m.geometria(), mate({}, { cabezaV: 'attribute float hueso; varying float vLuz;', vertice: 'vLuz = -hueso;', cabeza: 'varying float vLuz;', brillo: 'outgoingLight += (diffuseColor.rgb*.55 + vec3(.10,.07,.03))*vLuz*uNoche;' })); // de noche los hongos alumbran bajito
  o.castShadow = o.receiveShadow = true; o.frustumCulled = false; G.add(o); const im = siembra(helecho(), mata2, H, { sombra: false }); G.add(im); return G;
}
/** La espalda del cerro: árboles, matas, helechos y piedras, sin tapar la vereda ni el muelle. Va aparte: solo se enciende cuando se mira desde atrás. Nada da sombra: el sol viene de frente y ahí ya la da el tronco. */
function espaldaVerde([copa, monte, nor, pi]) {
  const VERDES = ['#5fae55', '#4c9a4e', '#79bd5c', '#3f8f52'], OTONO = '#f0a83a', G = new T.Group(), q = semilla(91), A = [[], []], M = [], H = [], P = []; G.name = 'espalda'; ESPALDA.push(G);
  for (const [x, z, s, k] of [[-8, -48, 1.7, 0], [-14.6, -41, 1.35, 1], [-12, -53.6, 1.2, 2], [7, -62, 1.3, 4], [24.4, -60.4, 1.25, 1], [22, -65, 1.0, 0], [38, -55.4, 1.45, 2], [44.8, -64.6, 1.2, 0], [55.6, -46.8, 1.6, 4], [56.4, -53.6, 1.15, 1], [-27.6, -27, 1.5, 0], [-29.6, -35, 1.2, 2], [-28, -18, 1.3, 1], [60.6, -14, 1.35, 0], [66.4, -24, 1.2, 4], [54.4, -37, 1.1, 2], [-24, -10, 1.35, 0], [-34, -14, 1.2, 1], [-38.6, -4, 1.3, 2], [-19, -5, 1.0, 4], [-33, -24, 1.1, 0]]) A[k % 2].push([x, altura(x, z) - 0.05, z, s, k === 4 ? OTONO : VERDES[k]]);
  for (let i = 0; i < 260; i++) { const x = mezcla(-30, 66, q()), z = mezcla(-72, -28, q()), y = altura(x, z), t = 0.55 + q() * 0.6; if (y < 0.4 || Math.abs(x - 28) < 3.6 || (y > 11.6 && z > -44) || fbm(x * 0.11 + 7, z * 0.11, 2) < 0.5 || enRaiz(x, z, 0.4)) continue; if (i % 5) M.push([x, y - 0.1, z, t, i % 9 === 1 ? '#e9b24a' : VERDES[i % 4]]); else P.push([x, y - 0.3 * t, z, t * 1.1, ['#93a5ad', '#7d929e', '#a3aca6'][i % 3]]); }
  for (const l of PUNTOS_R.slice(9)) for (let i = 2; i < l.length; i++) for (const s of [-1, 1]) if (q() < 0.4) { const [x, z, r] = l[i], d = r + 0.5 + q() * 0.9, u = x + d * s, v = z + (q() - 0.5) * 2; if (altura(u, v) > 0.6 && Math.abs(u - 28) > 4) H.push([u, altura(u, v) - 0.08, v, 0.9 + q() * 0.7, ['#6fae52', '#86bd5c', '#5c9c4e'][i % 3]]); }
  G.add(...A.map((l, i) => siembra(redondo(i * 2 + 1).scale(1.2, 0.86, 1.2), copa, l, { sombra: false })), siembra(mata(), monte, M, { sombra: false }), siembra(helecho(), nor, H, { sombra: false }), siembra(roca(2), pi, P, { ladeo: 0.6, sombra: false })); for (const o of G.children) o.layers.set(1); return G; // en el agua no se reflejan
}
