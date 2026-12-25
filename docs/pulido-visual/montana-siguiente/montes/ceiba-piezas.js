// Las piezas de la ceiba: el tronco con sus contrafuertes, las ramas, la copa, la pasarela que sube, la puerta y las ventanas del tronco, y el rancho de la llegada.
const { LOBOS, encima, frente, tronco, enTronco, RAICES, CX, CZ } = SUYO, CORTEZA = ['#dccdb4', '#bda88b', '#8f7862', '#5f4c40'], MADC1 = ['#d09a5e', '#b98246', '#c78f52', '#dcab70'];
/** Una piel cerrada en redondo: `f(i, j)` → [x, y, z, color], con `i` alrededor y `j` a lo alto. */
function redonda(filas, cols, f) {
  const p = [], ix = [], col = [], c = new T.Color();
  for (let i = 0; i < cols; i++) for (let j = 0; j < filas; j++) { const [x, y, z, k] = f(i, j); p.push(x, y, z); (k.isColor ? c.copy(k) : c.set(k)).toArray(col, col.length); const n = ((i + 1) % cols) * filas, b = i * filas; if (j < filas - 1) ix.push(b + j, n + j, b + j + 1, b + j + 1, n + j, n + j + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return [g, new Float32Array(col)];
}
// Una sola malla y un solo material para el tronco y la copa: la corteza lleva vetas y musgo; las hojas, motas.
/** Las hojas: motas de luz y sombra. Cada 40 segundos, con la hora de verdad, un soplo cruza la copa; de noche, cada 20, se encienden las luciérnagas de abajo hacia arriba. */
const ceibaMate = () => mate({}, {
  cabezaV: 'attribute float hoja; varying float vHoja;', cabeza: `${RUIDO}\nuniform float uReloj; varying float vHoja;\nfloat az3(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719)))*43758.5453); }`,
  vertice: 'vHoja = hoja; float me = hoja*max(position.y - 30., 0.)*.006; transformed.x += sin(uTiempo*.9 + position.x*.16 + position.z*.11)*me; transformed.y += sin(uTiempo*1.2 + position.x*.21)*me*.7;',
  color: `if (vHoja < .5) {
    vec2 q = vMundo.xz - vec2(${CX}., ${CZ}.); float an = atan(q.x, q.y), v1 = ruido(vec2(an*13. + ruido(vMundo.yy*.21)*1.4, vMundo.y*.17)), v2 = ruido(vec2(an*34., vMundo.y*.55)), v3 = ruido(vMundo.xy*.9 + vMundo.z*.7);
    diffuseColor.rgb *= .70 + .52*v1; diffuseColor.rgb *= 1. - .30*smoothstep(.60, .72, v2); diffuseColor.rgb *= 1. - .16*smoothstep(.42, .5, fract(vMundo.y*.36 + v1*.5))*smoothstep(.58, .5, fract(vMundo.y*.36 + v1*.5));
    float mu = max(smoothstep(.30, .55, nm.y + (v3 - .5)*.7)*smoothstep(38., 30., vMundo.y), smoothstep(24., 15., vMundo.y + v3*9. - 4.)*smoothstep(.40, .62, v1 + (v3 - .5)*.5)*.8);
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.095,.210,.060), vec3(.230,.370,.095), v2*.6 + v3*.4), mu*.9);
    } else {
    vec3 P = vMundo; float ar = smoothstep(.42, .72, nm.y); vec2 q = mix(P.xy + vec2(P.z*.35, 0.), P.xz, step(.5, ar)); float h1 = ruido(q*1.55)*.58 + ruido(q*3.4 + 5.)*.42, h2 = ruido(q*.36 + 3.), h3 = ruido(q*7.1);
    diffuseColor.rgb *= .78 + .44*smoothstep(.32, .70, h1); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*vec3(1.34,1.16,.72), smoothstep(.48, .74, h2)*.6); diffuseColor.rgb *= .90 + .24*h3;
    // El soplo: las hojas enseñan el revés, más claro.
    float w = fract(uReloj/40.)*190. - 70., so = smoothstep(17., 0., abs(P.x + (P.y - 45.)*.5 - w + (h2 - .5)*16.));
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*1.30 + vec3(.050,.075,.030), so*smoothstep(.40, .62, h1 + (h3 - .5)*.3)*(1. - uNoche*.6));
    }`,
  brillo: `if (vHoja > .5) {
    outgoingLight += diffuseColor.rgb*vec3(.10,.18,.34)*uNoche*max(dot(normalize((vec4(normal, 0.)*viewMatrix).xyz), normalize(vec3(.8,.5,.3))), 0.);
    if (uNoche > .02) {
      vec3 c = floor(vMundo/1.5), f = fract(vMundo/1.5) - .5; float a = az3(c), b = az3(c + 7.3), sale = step(.70, a), r = length(f - (vec3(b, az3(c + 3.1), az3(c + 5.7)) - .5)*.5);
      float u = fract(uReloj/20. - (vMundo.y - 32.)/46. - b*.22), en = smoothstep(.0, .08, u)*smoothstep(.60, .22, u);
      outgoingLight += (vec3(1.,.90,.42)*smoothstep(.19, .05, r)*3. + vec3(.80,.86,.20)*smoothstep(.50, .05, r)*.75)*sale*en*uNoche;
    }
    } else { outgoingLight += diffuseColor.rgb*vec3(.10,.16,.30)*uNoche*max(dot(normalize((vec4(normal, 0.)*viewMatrix).xyz), normalize(vec3(.8,.5,.3))), 0.); }`,
});
/** Claros en la copa: [x, y, radio]. Ahí las hojas se abren y se ve la rama. */
const CLAROS_COPA = [[43.6, 43.4, 2.9], [58.4, 41.6, 2.4], [15.6, 39.8, 2.5], [30.6, 42.4, 2.8], [2.6, 41.6, 2.1]].map(([x, y, r]) => [x, y, frente(x, y), r]);
/** La copa. Cada bulto lleva sus cojines de hojas; junto al camino y donde alguien se sienta, casi nada. */
function copaCeiba() {
  const az = semilla(61), P = [], C = [], I = [], O = [new T.Color('#1d4d36'), new T.Color('#2f7a48'), new T.Color('#4f9f52'), new T.Color('#93c766')], k = new T.Color();
  const cerca = (x, y, z) => { let d = 99; for (const c of camino) if (c.que === 'rama' && c.p.y > 36) d = Math.min(d, Math.hypot(c.p.x - x, (c.p.y - y) * 0.8, c.p.z - z)); for (const [n, r] of [['torre', 3.2], ['cumbre', 2.9], ['osos', 3.6]]) { const o = rellanos[n]; d = Math.min(d, Math.hypot(o.x - x, o.y - y, o.z - z) - r); } return d; };
  LOBOS.forEach(([a, b, c, rx, ry, rz]) => {
    const N = 90, M = 46, bajo = ry * 0.5, K = Math.round((rx * rz + (rx + rz) * ry) / 5.2), B = [];
    const en = (nx, ny, nz) => [a + nx * rx, b + ny * (ny > 0 ? ry : bajo), c + nz * rz];
    for (let i = 0; i < K; i++) { const y = 1 - ((i + 0.5) / K) * 1.72, r = Math.sqrt(Math.max(0, 1 - y * y)), g = i * 2.39996 + az() * 0.5, q = en(Math.cos(g) * r, y, Math.sin(g) * r), d = cerca(...q); B.push([...q, (2.3 + az() * 1.9) * mezcla(0.5, 1, paso(1.6, 4.6, d))]); }
    const base = P.length / 3;
    for (let j = 0; j <= M; j++) for (let i = 0; i < N; i++) {
      const t = (j / M) * Math.PI, g = (i / N) * ARO, nx = Math.cos(g) * Math.sin(t), ny = Math.cos(t), nz = Math.sin(g) * Math.sin(t), p = en(nx, ny, nz); let h = 0;
      for (const [x, y, z, r] of B) { const d2 = (p[0] - x) ** 2 + (p[1] - y) ** 2 + (p[2] - z) ** 2; if (d2 < r * r) h = Math.max(h, 0.62 * r * Math.sqrt(1 - d2 / (r * r))); }
      const l = 1 / Math.hypot(nx / rx, ny / ry, nz / rz), n = [(nx / rx) * l, (ny / (ny > 0 ? ry : bajo * 1.6)) * l, (nz / rz) * l], s = 1 / Math.hypot(...n), cc = cerca(...p), sale = h * mezcla(0.12, 1, paso(0.9, 3.4, cc)) - 0.5;
      // En los claros la copa se hunde y se oscurece.
      let hoyo = 0; for (const [x, y, z, r] of CLAROS_COPA) hoyo = Math.max(hoyo, 1 - ((p[0] - x) ** 2 + (p[1] - y) ** 2 + (p[2] - z) ** 2 * 0.5) / (r * r)); hoyo = paso(0, 0.6, hoyo); const se = sale - hoyo * 3.2;
      P.push(p[0] + n[0] * s * se, p[1] + n[1] * s * se, p[2] + n[2] * s * se);
      const u = tope((h / 2.3) * 0.75 + ny * 0.34 + 0.06); k.copy(O[0]).lerp(O[1], paso(0, 0.35, u)).lerp(O[2], paso(0.3, 0.72, u)).lerp(O[3], paso(0.74, 1.05, u) * 0.8).multiplyScalar(1 - 0.62 * hoyo).toArray(C, C.length);
      if (j < M) { const q = base + j * N, m = (i + 1) % N; I.push(q + i, q + m, q + N + i, q + N + i, q + m, q + N + m); }
    }
  });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  // Los racimos: hojas de verdad que salen de la copa y le hacen el borde. Tres verdes, más claras en la punta.
  const NO = [...g.attributes.normal.array], n0 = P.length / 3, TO = ['#3a8a4c', '#5fae52', '#9fcf62'].map((c) => new T.Color(c)), u = new T.Vector3(), v = new T.Vector3(), w = new T.Vector3(), nn = new T.Vector3(), dir = new T.Vector3();
  const metido = (x, y, z) => LOBOS.filter(([a, b, c, rx, ry, rz]) => ((x - a) / rx) ** 2 + ((y - b) / (y > b ? ry : ry * 0.5)) ** 2 + ((z - c) / rz) ** 2 < 0.9).length > 0;
  for (let q = 0; q < 5600; q++) {
    const i = Math.floor(az() * n0) * 3, x = P[i], y = P[i + 1], z = P[i + 2]; nn.set(NO[i], NO[i + 1], NO[i + 2]);
    if (nn.z < -0.35 || metido(x, y, z) || cerca(x, y, z) < 2.1 || CLAROS_COPA.some(([a, b, , r]) => Math.hypot(x - a, y - b) < r * 0.62)) continue;
    u.set(0, 1, 0).cross(nn); if (u.lengthSq() < 0.01) u.set(1, 0, 0); u.normalize(); v.crossVectors(nn, u);
    const g0 = az() * ARO, s = 0.75 + az() * 0.55, tono = TO[Math.min(2, Math.floor(az() * 1.55 + tope(nn.y + 0.35) * 1.15))];
    for (let h = 0; h < 5; h++) {
      const a = g0 + (h / 5) * ARO, L = s * (1.1 + az() * 0.5), W = s * 0.34; dir.copy(nn).multiplyScalar(0.62).addScaledVector(u, Math.cos(a) * 0.8).addScaledVector(v, Math.sin(a) * 0.8); dir.y -= 0.12; dir.normalize(); w.crossVectors(dir, nn).normalize();
      for (const cara of [1, -1]) {
        const b = P.length / 3; for (const [f, l, c] of [[-0.1, 0, 0.72], [0.5, 1, 1], [0.5, -1, 0.92], [1, 0, 1.18]]) { P.push(x + dir.x * L * f + w.x * W * l - (f > 0.9 ? 0 : 0), y + dir.y * L * f + w.y * W * l - f * f * 0.22, z + dir.z * L * f + w.z * W * l); C.push(tono.r * c, tono.g * c, tono.b * c); NO.push(nn.x * 0.8 + dir.x * 0.3, nn.y * 0.8 + dir.y * 0.3, nn.z * 0.8 + dir.z * 0.3); }
        I.push(...(cara > 0 ? [b, b + 1, b + 2, b + 1, b + 3, b + 2] : [b, b + 2, b + 1, b + 1, b + 2, b + 3]));
      }
    }
  }
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(NO, 3)); g.setIndex(I);
  return g;
}
/** Hasta dónde llega una rama, y qué tan gorda va. */
const RAMAS = [[[[19, 30.6, -2], [12, 33.6, -0.6], [1, 34.8, 1.4], [-9, 36.4, 2]], 3.3, 1.1], [[[33, 32, -3], [43, 36, -2.4], [55, 37.4, -1.4], [65.4, 39, -1]], 3.3, 1.1], [[[29, 34, -4], [38, 39, -4], [49, 42.6, -4]], 3, 1.6], [[[22, 34, -5], [15, 38, -6], [8, 41, -5]], 2.8, 1.5], [[[28, 33, 2], [34, 37.4, 4.6], [41, 41, 3]], 1.9, 0.9], [[[23, 33, 2], [19, 37.6, 3], [14, 41, 2]], 1.9, 0.9]];
function troncoCeiba() {
  const m = new Modelo(), az = semilla(13), c = new T.Color(), A = new T.Color(CORTEZA[0]), B = new T.Color(CORTEZA[1]), D = new T.Color(CORTEZA[2]); m.detalle = 1;
  const Y = [8, 10, 11.6, 13, 14, 15, 16, 17, 18, 19, 20, 21.2, 22.6, 24, 26, 28, 30, 32, 34, 36, 38, 40, 43];
  m.pon(...redonda(Y.length, 168, (i, j) => { const a = (i / 168) * ARO, y = Y[j], r = tronco(y, a), lado = Math.max(tronco(y, a + 0.12), tronco(y, a - 0.12)), h = paso(-0.6, 1.2, lado - r - 0.2); c.copy(A).lerp(B, 0.35 + 0.4 * h).lerp(D, h * 0.85); return [CX + Math.sin(a) * r + (ruido(a * 3, y * 0.2) - 0.5) * 0.8, y, CZ + Math.cos(a) * r, c.clone()]; }));
  for (const [p, r0, r1] of RAMAS) m.tubo(p, (t) => mezcla(r0, r1, t ** 0.8) * (1 + 0.06 * Math.sin(t * 23)), CORTEZA[1], { n: 14, tramos: 26 });
  // En cada claro asoma su rama, que cruza y se vuelve a meter.
  for (const [i, [x, y, z, r]] of CLAROS_COPA.entries()) { const l = x < CX ? -1 : 1; m.tubo([[x - l * r * 1.5, y - r * 0.75, z - 2.3], [x - l * 0.3, y - 0.15, z - 1.05], [x + l * r * 1.5, y + r * 0.6, z - 2]], (t) => mezcla(0.62, 0.4, t), CORTEZA[1], { n: 10, tramos: 12 }).tubo([[x - l * 0.2, y - 0.1, z - 1.1], [x + l * 0.5, y + r * 0.5, z - 1.3], [x + l * (0.5 - (i % 2)), y + r * 1.3, z - 2.4]], (t) => mezcla(0.32, 0.2, t), CORTEZA[1], { n: 8, tramos: 8 }); }
  // Las raíces, que siguen por el cerro y se van metiendo en la tierra.
  for (const [a, s] of [...RAICES, [-0.95, 0.6], [0.7, 0.6], [-0.2, 0.5], [2.65, 0.5], [-1.55, 0.6]]) {
    const L = 17 + az() * 12 * s, p = []; let g = a, x = CX + Math.sin(a) * 15, z = CZ + Math.cos(a) * 15;
    for (let i = 0; i <= 9; i++) { const t = i / 9, r = mezcla(1.5 * s + 0.4, 0.2, t ** 0.8); if (i > 2 && camino.some((q) => q.que !== 'rama' && Math.hypot(q.p.x - x, q.p.z - z) < 2.4)) break; p.push([x, altura(x, z) + r * mezcla(0.5, -0.4, t ** 3), z]); g += (az() - 0.5) * 0.85; g = mezcla(g, a, 0.3); x += Math.sin(g) * L / 9; z += Math.cos(g) * L / 9; }
    if (p.length > 4) m.tubo(p, (t) => mezcla(1.5 * s + 0.4, 0.22, t ** 0.8), CORTEZA[1], { n: 10, tramos: 30 });
  }
  // La raíz grande, la que se sube: una pared de corteza que va del suelo al tronco, con el camino en el lomo.
  const N = camino.map((c, i) => [c, i]).filter(([c]) => c.que === 'rama' && c.p.y < 32 && c.p.x > 15.6).map(([c]) => c), S = [[-1.02, 0], [-1.3, 0.16], [-1.34, 0.4], [-1.6, 0.7], [-2.5, 1], [2.5, 1], [1.6, 0.7], [1.34, 0.4], [1.3, 0.16], [1.02, 0]];
  m.pon(...manta(S.length, N.length - 1, (i, j) => { const c = N[i], [l0, u] = S[j], fin = paso(41, 27, c.p.x), l = mezcla(l0, Math.sign(l0) * Math.min(1.25, Math.abs(l0)), fin), w = l * (1 + 0.16 * (ruido(i * 0.24, u * 4 + (l > 0 ? 9 : 0)) - 0.5) * 2 * (u > 0 ? 1 : 0)), x = c.p.x + c.w.x * w, z = c.p.z + c.w.z * w, h = mezcla(Math.max(0.6, c.p.y - 0.34 - altura(x, z) + 1.2), 1.5 + 0.5 * Math.sin(c.p.x * 0.7), fin), dentro = fin * u * 1.6; return [x - (c.p.x - CX) * 0.06 * dentro, c.p.y - 0.34 - h * u, z - dentro, u > 0.3 && Math.sin(i * 0.9) < -0.2 ? CORTEZA[2] : CORTEZA[u < 0.2 ? 0 : 1]]; }));
  return m.geometria();
}
/** La pasarela: tablas de lado a lado sobre dos troncos, con su cuerda. Se sostiene en el tronco, en el cerro o en la copa. */
function pasarela(m, tr) {
  const L = largoDe(tr), n = Math.round(L / 0.44), az = semilla(9), an = (t) => (camino[Math.min(tr[1], Math.round(mezcla(tr[0], tr[1], t)))].a ?? 1) * 1.16;
  for (let i = 0; i <= n; i++) {
    const t = i / n, j = Math.min(tr[1], Math.round(mezcla(tr[0], tr[1], t))), q = camino[j], cu = cuestaDe(j, tr[0], tr[1]), [x, y, z] = enTramo(tr, t, 0, 0);
    m.hueso = TABLA(mezcla(largos[tr[0]], largos[tr[1]], t)); m.bloque(an(t) * 2 + (az() - 0.5) * 0.24, 0.15, 0.38, MADC1[Math.floor(az() * 4)], { x, y: y + (az() - 0.5) * 0.03, z, ry: Math.atan2(q.t.x, q.t.z) + (az() - 0.5) * 0.05, rx: -Math.atan(cu) * 0.55, r: 0.04 });
    // El canto, de tabla clara: es lo que se ve desde el pueblo, y se enciende con el paso.
    for (const l of [-1, 1]) { const [a, b, d] = enTramo(tr, t, an(t) * l, -0.1); m.bloque(0.2, 0.5, 0.52, i % 7 ? '#e6bd7f' : '#cf9d62', { x: a, y: b, z: d, ry: Math.atan2(q.t.x, q.t.z), rx: -Math.atan(cu), r: 0.05 }); }
    m.hueso = 0;
  }
  const k = Math.max(2, Math.round(L / 2.5));
  for (const l of [-1, 1]) {
    const P = []; for (let i = 0; i <= k; i++) { const t = i / k, w = an(t) + 0.02; m.tubo([enTramo(tr, t, w * l, -0.4), enTramo(tr, t, w * l, 1.02)], 0.095, '#7a4f2e', { n: 6, tramos: 1 }); P.push(enTramo(tr, t, w * l, 0.94)); if (i < k) P.push(enTramo(tr, (i + 0.5) / k, w * l, 0.72)); }
    m.tubo(P, 0.055, '#ecd9a8', { n: 5, tramos: k * 6 });
  }
  // Los puntales, cortos, desde el tronco. Más afuera la sostiene la raíz (`contrafuerte`).
  for (let i = 0; i <= k; i++) { const t = i / k, [x, y, z] = enTramo(tr, t, 0, -0.3), a = Math.atan2(x - CX, z - CZ); if (y > 35 || Math.hypot(x - CX, z - CZ) - tronco(y, a) > 4.6 || x > 32) continue; m.tubo([enTronco(y - 2.6, a, -0.5), [x + Math.sin(a) * 0.6, y, z + Math.cos(a) * 0.6]], 0.2, '#7a4f2e', { n: 7, tramos: 2 }).tubo([enTronco(y, a, -0.5), [x + Math.sin(a) * 0.9, y, z + Math.cos(a) * 0.9]], 0.16, '#8a5f3a', { n: 7, tramos: 1 }); }
}
/** Una ventana redonda en el tronco, con su marco y su alero. */
function ventanaT(m, v, y, a, s) {
  const [x, , z] = enTronco(y, a, 0.1), en = { x, y, z, ry: a, s };
  m.en(en, () => { m.pon(new T.TorusGeometry(0.82, 0.17, 8, 24), '#8a5f3a', { z: 0.12 }).bloque(0.1, 1.5, 0.1, '#8a5f3a', { z: 0.2, r: 0.03 }).bloque(1.5, 0.1, 0.1, '#8a5f3a', { z: 0.2, r: 0.03 }).pon(new T.CylinderGeometry(0.98, 0.98, 0.5, 20, 1, false, -Math.PI / 2, Math.PI), '#6e4a2e', { rx: Math.PI / 2, ry: 0, z: 0, s: 1.02 }); m.bloque(1.9, 0.16, 0.5, '#a56b41', { y: -1, z: 0.3, r: 0.05 }); for (let i = 0; i < 5; i++) m.esfera(0.17, ['#ff8f6b', '#ffd35a', '#f07aa0'][i % 3], { x: -0.7 + i * 0.35, y: -0.78, z: 0.4, n: 7 }).esfera(0.2, '#3f8a45', { x: -0.62 + i * 0.32, y: -0.88, z: 0.36, n: 7 }); });
  v.en(en, () => v.pon(new T.CylinderGeometry(0.8, 0.8, 0.08, 24), '#ffd98a', { rx: Math.PI / 2, z: 0.1 }));
}
/** La llegada: un rancho redondo, con techo de palma y su mirador de tablas. */
function llegada(m, v, ha, b, o) {
  const y = o.y;
  m.pon(new T.CylinderGeometry(3.9, 3.6, 0.5, 26), ['#8a5f3a', '#c78f52'], { x: o.x, y: y - 0.2, z: o.z, sz: 0.86 });
  for (let i = -7; i <= 7; i++) { const x = i * 0.52, w = Math.sqrt(Math.max(0, 3.86 ** 2 - x * x)) * 0.86; m.bloque(0.48, 0.12, w * 2, MADC1[(i + 7) % 4], { x: o.x + x, y: y + 0.08, z: o.z, r: 0.04 }); }
  m.en({ x: o.x + 0.5, y: y + 0.1, z: o.z - 0.7 }, () => {
    m.cil(1.75, 1.75, 2.1, ['#e9d3a0', '#fbeccb'], { y: 1.05, n: 20 }); for (let i = 0; i < 10; i++) { const a = (i / 10) * ARO; m.cil(0.11, 0.11, 2.2, '#8a5f3a', { x: Math.cos(a) * 1.78, y: 1.1, z: Math.sin(a) * 1.78, n: 7 }); }
    m.bloque(0.95, 1.6, 0.2, '#6e4026', { x: -0.55, y: 0.86, z: 1.68, ry: -0.3, r: 0.1 }).esfera(0.07, '#ffce5a', { x: -0.24, y: 0.85, z: 1.86, n: 8 });
    // La palma del techo: tres vueltas de hojas, cada una más corta, con la punta desflecada.
    for (const [r, h, yy, c] of [[2.95, 1.25, 2.35, ['#a67c3e', '#cda45a']], [2.25, 1.2, 3.05, ['#b98c48', '#ddb768']], [1.45, 1.3, 3.75, ['#c99a52', '#e9c67c']]]) m.pon(tallada(new T.ConeGeometry(r, h, 18, 1, false)), c, { y: yy }).pon(new T.ConeGeometry(r * 1.04, h * 0.5, 30, 1, true), c[0], { y: yy - h * 0.3 });
    m.esfera(0.22, '#ffce5a', { y: 4.5, n: 10 });
  });
  v.en({ x: o.x + 0.5, y: y + 0.1, z: o.z - 0.7 }, () => v.caja(0.72, 0.72, 0.1, '#ffd98a', { x: 0.75, y: 1.25, z: 1.6, ry: 0.42 }));
  for (let i = 0; i < 12; i++) { const a = -0.5 + (i / 11) * 4.2, x = o.x + Math.cos(a) * 3.66, z = o.z + Math.sin(a) * 3.1; if (lejosDelCamino(x, z) < 1.6) continue; m.cil(0.09, 0.09, 1, '#7a4f2e', { x, y: y + 0.5, z, n: 6 }); }
  ha.push([o.x + 1, y + 1.6, o.z + 0.9, 3]);
  b.push([o.x - 3.1, y - 0.1, o.z + 0.4, 7.4, 1.35, '#ffb43c']);
}
function propio(m, v, ha) {
  const az = semilla(37);
  for (const t of tramosDe('rama')) pasarela(m, t);
  const P = tramosDe('puente'); puenteTroncos(m, P[0]); puenteColgante(m, P[1]);
  // El descanso del tronco, de donde sale el puente.
  { const q = camino[P[1][0]].p; m.pon(new T.CylinderGeometry(1.9, 1.7, 0.4, 20), ['#8a5f3a', '#c78f52'], { x: q.x + 0.8, y: q.y - 0.3, z: q.z - 0.2 }); for (const d of [-1, 1]) m.tubo([enTronco(q.y - 4, -0.62 + d * 0.1, -0.5), [q.x + 0.8 + d, q.y - 0.4, q.z]], 0.24, '#7a4f2e', { n: 8, tramos: 2 }); }
  // La puerta, entre dos contrafuertes, con su farolito y su camino de rodajas; y las ventanas.
  const a = -0.12, yp = altura(CX + Math.sin(a) * 16, CZ + Math.cos(a) * 16), [dx, , dz] = enTronco(yp + 1.4, a, 0.35);
  m.en({ x: dx, y: yp - 0.2, z: dz, ry: a, s: 1.25 }, () => { m.pon(new T.CylinderGeometry(1.25, 1.25, 0.5, 22), '#6e4a2e', { y: 2.1, rx: Math.PI / 2 }).bloque(2.5, 2.2, 0.5, '#6e4a2e', { y: 1.05, r: 0.05 }).pon(new T.CylinderGeometry(0.98, 0.98, 0.3, 22), '#2f8a72', { y: 2.1, z: 0.2, rx: Math.PI / 2 }).bloque(1.96, 2.1, 0.3, '#2f8a72', { y: 1.05, z: 0.2, r: 0.04 }); for (const x of [-0.5, 0, 0.5]) m.bloque(0.06, 2.8, 0.06, '#246b5a', { x, y: 1.5, z: 0.36, r: 0.02 }); m.esfera(0.12, '#ffce5a', { x: 0.7, y: 1.3, z: 0.42, n: 8 }).bloque(3, 0.3, 1, '#b9a083', { y: 0, z: 0.7, r: 0.08 }).bloque(2.4, 0.3, 0.7, '#a89072', { y: -0.24, z: 1.4, r: 0.08 }).cil(0.2, 0.26, 0.5, '#3a3f4a', { x: 1.65, y: 2.4, z: 0.5, n: 8 }); });
  v.en({ x: dx, y: yp - 0.2, z: dz, ry: a, s: 1.25 }, () => { v.pon(new T.CylinderGeometry(0.42, 0.42, 0.08, 18), '#ffd98a', { y: 2.2, z: 0.36, rx: Math.PI / 2 }).cil(0.15, 0.17, 0.36, '#ffd98a', { x: 1.65, y: 2.4, z: 0.62, n: 8 }); });
  ha.push([dx, yp + 2.6, dz + 1, 3.4]);
  for (const [y, g, s] of [[24.2, -0.34, 1.05], [33.6, 0.3, 1.05], [35.2, -0.1, 0.85]]) { ventanaT(m, v, y, g, s); const [x, , z] = enTronco(y, g, 1); ha.push([x, y, z, 1.9]); }
  // Repisas de hongo, y gallitos (las bromelias) prendidos de la corteza.
  for (const [y, g, s] of [[20.2, -0.42, 1], [21.4, -0.36, 0.75], [22.4, -0.44, 0.6], [26.4, 0.62, 0.8], [27.3, 0.56, 0.6], [30.6, -0.9, 0.9]]) { const [x, , z] = enTronco(y, g, -0.1); m.pon(new T.SphereGeometry(1, 18, 8, 0, ARO, 0, Math.PI / 2), ['#c9713f', '#f3c58a'], { x, y, z, sx: s * 1.15, sy: s * 0.36, sz: s * 0.95 }).pon(new T.CylinderGeometry(1, 0.7, 0.14, 18), '#fbe7c6', { x, y: y - 0.05, z, sx: s * 1.13, sz: s * 0.93 }); }
  for (const [x, y, z, s] of [[9.6, 36.2, 2.2, 1.1], [46, 38.8, -0.4, 1.1], [57, 39, 0.6, 0.9], [...enTronco(30.2, 0.86, 0.1), 1], [...enTronco(25.4, -1, 0.1), 1]]) for (let i = 0; i < 9; i++) { const g = (i / 9) * ARO, L = s * (1.3 + az() * 0.5); m.en({ x, y, z, ry: g }, () => m.tubo([[0, 0, 0], [L * 0.3, L * 0.5, 0], [L * 0.75, L * 0.62, 0]], (t) => 0.13 * s * (1 - t * 0.9), i % 2 ? '#6fae45' : '#4f8f3c', { n: 5, tramos: 5 })); if (i < 3) m.cil(0.1 * s, 0.03, 1.1 * s, ['#e2553f', '#ff9a6b'], { x: x + (i - 1) * 0.16, y: y + 0.8 * s, z, n: 6 }); }
  // Lianas, que mece el viento; y los nidos colgados de la chorcha.
  const cuelga = (x, y, z, L, f) => mecido(m, (_x, yy) => tope((y - yy) / L) * 1.5, (w) => f(w, x, y, z, L));
  for (const [x, y, z, L] of [[-14.6, 34.4, 5, 6.4], [-10.4, 34, 7, 4.6], [-6.6, 34, 7.4, 6], [41, 38.4, 5.4, 7.4], [45, 38, 6, 5], [54, 38.6, 5, 8], [70.4, 37, 3.6, 6], [73, 37.4, 1, 4.4], [59.6, 37, 4.4, 5]]) cuelga(x, y, z, L, (w) => { w.tubo([[x, y + 1.4, z], [x + 0.3, y - L * 0.5, z + 0.2], [x, y - L, z]], 0.09, '#5b7f3a', { n: 5, tramos: 9 }); for (let i = 1; i < L * 1.6; i++) w.esfera(0.3, i % 2 ? '#5fa048' : '#7fbd58', { x: x + (i % 2 ? 0.24 : -0.2), y: y - i * 0.62, z, sx: 1.2, sy: 0.6, n: 6 }); });
  for (const [i, L] of [3.4, 4.6, 3].entries()) cuelga(62.4 + i * 2.5, 36.6, 4.8 - i * 0.7, L, (w, x, y, z) => w.tubo([[x, y + 1.6, z], [x, y - L * 0.35, z]], 0.07, '#8a6b45', { n: 5, tramos: 2 }).torno([[0, 0], [0.5, 0.22], [0.68, 0.7], [0.5, 1.3], [0.26, 2], [0.1, 2.6]], ['#b48a50', '#d6b071'], { x, y: y - L * 0.35 - 2.4, z, n: 14 }));
  asiento(m, rellanos.osos, { arriba: '#c78f52', tapa: ['#d09a5e', '#c78f52'], canto: ['#8a5f3a', '#a56b41', '#7a4f2e'], pie: ['#3f7d3c', '#2f6b3c', '#4f9a48'], ancho: [5.2, 5] });
}
function agüita(G) {
  const L = [troncoCeiba(), copaCeiba()], g = new T.BufferGeometry(), n0 = L[0].attributes.position.count;
  for (const a of ['position', 'normal', 'color']) g.setAttribute(a, new T.Float32BufferAttribute([...L[0].attributes[a].array, ...L[1].attributes[a].array], 3));
  g.setAttribute('hoja', new T.Float32BufferAttribute(Float32Array.from({ length: n0 + L[1].attributes.position.count }, (_, i) => (i < n0 ? 0 : 1)), 1)); g.setIndex([...L[0].index.array, ...Array.from(L[1].index.array, (i) => i + n0)]);
  const o = new T.Mesh(g, ceibaMate()); o.castShadow = o.receiveShadow = true; G.add(o);
}
const nubesPropias = () => new T.Group();
