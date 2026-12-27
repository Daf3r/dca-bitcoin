// Las piezas de la ola congelada: el labio y el tubo de hielo, los carámbanos, el barco atrapado en la cresta y los témpanos del pie.
const tallaDe = (z) => (z > -2 ? 1 - tope((z + 2) / 37) ** 1.3 : z < -14 ? 1 - tope((-14 - z) / 34) ** 1.6 : 1);
/** Cuánto labio queda en cada corte: entero al fondo, y se recoge hacia adelante hasta quedar en el filo. */
const labioDe = (z) => (z > -4 ? 1 - paso(-4, 17, z) : z < -17 ? 1 - paso(-17, -31, z) : 1);
const curvaDe = (l) => new T.CatmullRomCurve3(l.map(([x, y]) => new T.Vector3(x, y, 0)), false, 'centripetal');
const FUERA = curvaDe([[34, 57.8], [38, 59.4], [43.6, 59.7], [50.4, 57.8], [57.6, 53.4], [63.6, 46.4], [67, 37.4]]), DENTRO = curvaDe([[39.6, 40.6], [43.4, 46], [49.4, 49], [55.4, 48.2], [60.8, 44.4], [65, 38.6], [67, 37.4]]), PARED = curvaDe([[39.6, 40.6], [37.8, 33], [38.2, 25.4], [41.6, 19.2], [46.6, 14.6], [52, 10.6], [58, 5]]);
const enCorte = ([x, y], z) => { const k = tallaDe(z); return [6 + (x - 6) * k, 12 + (y - 12) * k, z]; };
const HIELO_OLA = { cabezaV: 'attribute float hueso; varying float vFr; varying vec3 vNo;', vertice: 'vFr = hueso; vNo = -normalize(mat3(modelMatrix)*objectNormal);', cabeza: `varying float vFr; varying vec3 vNo; ${RUIDO}\n/*FRANJAS*/`, color: `
  diffuseColor.rgb = franjas(vMundo, vFr, normalize(vNo).y);`, brillo: `
  { vec3 vv = normalize(vViewPosition); float no = normalize(vNo).y, fino = smoothstep(46., 68., vMundo.x)*smoothstep(30., 44., vMundo.y), v = vuelta(vFr), rz = 1. - abs(dot(vv, normal)), fz = pow(rz, 3.)*smoothstep(1., .78, rz), sp = pow(max(dot(normalize(vv + uSolVista), normal), 0.), 46.), hondo = smoothstep(.78, .22, no);
    // De día, el sol lo atraviesa por lo delgado; de noche, la luz que guarda sale de adentro. Los reflejos lo hacen hielo y no pintura.
    outgoingLight += (vec3(.05,.24,.25)*fino + vec3(.30,.40,.44)*fz*.55 + vec3(.9,.92,.85)*sp*.5*smoothstep(-.05, .3, no) + vec3(.10,.22,.24)*v*hondo)*(1. - uNoche*.85);
    outgoingLight += diffuseColor.rgb*vec3(.35,1.05,1.15)*uNoche*(.20 + .62*v + .26*fino)*hondo; }` };
function laOla() {
  const Z = [], pos = [], fr = [], ix = [], NL = 22, NP = 26, F0 = [32.2, 56.9];
  for (let z = 33.6; z > -46; z -= z > 16 || z < -30 ? 1.5 : 1) Z.push(z);
  // Un corte: el borde de afuera, la punta redonda, el techo del tubo y la pared hasta el pie.
  const corte = (z) => {
    const e = Math.max(0.0004, labioDe(z)), L = [[...F0]], v = new T.Vector3();
    for (let i = 0; i <= NL; i++) { FUERA.getPoint((i / NL) * e, v); L.push([v.x, v.y]); }
    const a = L.at(-1), b = DENTRO.getPoint(e), gx = b.x - a[0], gy = b.y - a[1], g = Math.hypot(gx, gy);
    for (const t of [0.12, 0.32, 0.55, 0.8]) L.push([a[0] + gx * t + (-gy) * Math.sin(Math.PI * t) * 0.3 * (g > 1 ? 1 : 0), a[1] + gy * t + gx * Math.sin(Math.PI * t) * 0.3 * (g > 1 ? 1 : 0)]);
    for (let i = NL; i >= 0; i--) { DENTRO.getPoint((i / NL) * e, v); L.push([v.x, v.y]); }
    for (let i = 1; i <= NP; i++) { PARED.getPoint(i / NP, v); L.push([v.x, v.y]); }
    return L;
  };
  // Donde el labio nace, sus filas se juntan en un punto. Se cuentan por lo que miden (`fila`): contadas de a una, dejaban una costura en diagonal.
  Z.forEach((z, j) => { const k = tallaDe(z), L = corte(z), e = labioDe(z), fila = (i) => (i <= NL + 1 ? i * e : i < NL + 6 ? i - (NL + 1) * (1 - e) : i <= 2 * NL + 6 ? (NL + 1) * e + 4 + (i - NL - 5) * e : i - (2 * NL + 2) * (1 - e)); L.forEach((q, i_) => { const i = fila(i_); const n = (ruido(i * 0.5, z * 0.22) - 0.5) * 0.9 * k, p = enCorte([q[0] + n * 0.4, q[1] + n * (i_ > 1 ? 0.6 : 0)], z); pos.push(...p); fr.push((1 - k) * 25 + (z < -2 ? (-2 - z) * 0.34 : 0) + i * 0.028); if (!i_) { const a = pos.length - 3; pos[a] -= 1.9; pos[a + 1] -= 0.8; } }); if (j) { const M = L.length, a = (j - 1) * M, b = j * M; for (let i = 0; i < M - 1; i++) ix.push(a + i, b + i, a + i + 1, a + i + 1, b + i, b + i + 1); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('hueso', new T.Float32BufferAttribute(fr, 1)); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(pos.length).fill(1), 3)); g.setIndex(ix); g.computeVertexNormals();
  const o = new T.Mesh(g, mate({ side: T.DoubleSide }, HIELO_OLA)); o.castShadow = o.receiveShadow = true; return o;
}
/** La nieve del filo, los dedos de espuma helada y los carámbanos: así se quedó el borde en el momento de romper. */
function adornos(m) {
  const az = semilla(71), v = new T.Vector3(), w = new T.Vector3(), Z0 = 27, Z1 = -34, N = 150;
  const orilla = (z, atras, sale) => { const e = labioDe(z), u = Math.max(0, e - atras), a = FUERA.getPoint(u, v), d = FUERA.getTangent(Math.min(1, u + 0.001), w), k = tallaDe(z), [x, y] = enCorte([a.x, a.y], z); return [x - d.y * sale * mezcla(0.6, 1, k), y + d.x * sale * mezcla(0.6, 1, k), z, d.x, d.y]; };
  // El manto: empieza en nada sobre el lomo, engorda en el filo y chorrea por delante, más largo aquí y más corto allá.
  m.pon(...manta(9, N, (i, j) => {
    const z = mezcla(Z1, Z0, i / N), k = mezcla(0.55, 1, tallaDe(z)), q = ruido(i * 0.17, 3), r = ruido(i * 0.42, 9), largo = (0.05 + 0.09 * q + 0.04 * r), cae = (0.5 + 2.6 * q ** 2 + 1.5 * Math.max(0, r - 0.55)) * k, gordo = (0.5 + 0.5 * r + 0.35 * q) * k;
    const [x, y, , tx, ty] = orilla(z, j < 5 ? largo * (1 - j / 4) : 0, j < 5 ? gordo * Math.sin(Math.PI * (0.05 + 0.62 * (j / 4))) : 0), f = Math.max(0, j - 4) / 4;
    const s = j < 5 ? 0 : 0.55 * k * Math.sin(Math.PI * Math.min(1, f * 0.9)); return [x + tx * s - (j === 8 ? 0.3 : 0), y + ty * s - cae * f + (j === 5 ? gordo * 0.5 : 0), z, j < 6 ? '#ffffff' : j < 8 ? '#e4f1f8' : '#b9dcec'];
  }));
  // Los dedos de espuma: ganchos que se abren hacia adelante y se doblan hacia abajo.
  for (let z = 22; z > -30; z -= 1.15 + az() * 1.7) {
    const k = mezcla(0.5, 1, tallaDe(z)), [x, y, , tx, ty] = orilla(z, 0, 0), L = (1.1 + az() * 2.5) * k * mezcla(0.6, 1, labioDe(z)), g = (0.42 + az() * 0.3) * k, dz = (az() - 0.35) * 1.4;
    m.tubo([[x - tx * 0.6, y - ty * 0.6 + 0.2, z], [x + (tx * 0.55 + 0.12) * L, y + ty * 0.45 * L + 0.1, z + dz * 0.3], [x + (tx * 0.75 + 0.2) * L, y + ty * 0.7 * L - 0.5 * L, z + dz * 0.6], [x + (tx * 0.55 + 0.05) * L, y + ty * 0.7 * L - 1.05 * L, z + dz * 0.7]], (t) => g * (1 - t) ** 0.7 + 0.03, ['#dcedf6', '#ffffff'], { n: 8, tramos: 9 });
    if (az() < 0.5) m.esfera(g * 0.8, ['#dcedf6', '#ffffff'], { x: x + tx * 0.3 * L, y: y + ty * 0.3 * L + g * 0.5, z: z + 0.4, sy: 0.8, n: 9 });
  }
  for (let z = 13; z > -22; z -= 0.42 + az() * 0.6) { const e = labioDe(z), k = tallaDe(z); if (e < 0.2) continue; DENTRO.getPoint(Math.max(0, e - 0.03 - az() * 0.09), v); const [x, y] = enCorte([v.x, v.y], z), L = (0.9 + az() ** 2.4 * 5) * k * (0.4 + e * 0.6), g = 0.16 + L * 0.075; m.cil(0.02, g, L, ['#e9fbff', '#8fcbe8'], { x, y: y - L / 2 + 0.3, z, n: 7, rz: (az() - 0.5) * 0.05 }); }
  // La cornisa: donde el lomo nevado se vuelve hielo, un rollo de nieve cubre la unión. Mide lo mismo arriba que en la punta.
  m.pon(...manta(9, N, (i, j) => { const z = mezcla(-45, 35, i / N), k = tallaDe(z), g = mezcla(0.5, 1, paso(0, 0.4, k)), q = ruido(i * 0.23, 5), a = [2.3 + q * 0.5, 1.8 + q * 0.4, 1.1, 0.3, -0.5, -1.1 - q * 0.5, -1.6 - q * 1, -2 - q * 1.6, -2.1 - q * 1.7][j] * g, h = [-0.4, 0.05, 0.36 + q * 0.2, 0.62 + q * 0.4, 0.6 + q * 0.4, 0.5 + q * 0.3, 0.42, 0.16, -0.4][j] * g, [cx, cy] = enCorte([32.6, 57.5], z), x = cx - 0.5 - a; return [x, (a > 1 ? Math.min(cy, altura(x, z) + 0.1) : cy + Math.min(1.7, (0.5 - a) * 0.36) * mezcla(0.5, 1, k)) + h, z, j > 6 ? '#dcedf6' : '#fbfdff']; }));
}
/** El hielo que lo agarró: sube por el casco en lenguas desiguales, le ganó la borda en dos sitios y quedó en costras. Va en las medidas del barco. */
function atrapado(m, L, alto, media) {
  const N = 84, F = FUERA.getPoints(80), cresta = (x) => { if (x < 34) return mezcla(57, 57.8, paso(30, 34, x)); const k = F.findIndex((p) => p.x > x), a = F[k - 1] ?? F[0], b = F[k] ?? F.at(-1); return mezcla(a.y, b.y, (x - a.x) / (b.x - a.x || 1)); };
  // La altura del hielo debajo de cada punto, en las medidas del barco (que va ladeado y con la proa en alto).
  const hielo = (x, z) => (cresta(41.6 + 1.26 * (x * 0.92 - z * 0.35)) - 60.2) / 1.26 - x * 0.12 + z * 0.169;
  // Cuánto trepa a cada lado: poco en la popa, una lengua grande en la amura que da al frente y otra por atrás.
  const trepa = (a) => { const l = (c, w) => Math.exp(-(((((a - c + 9.4248) % ARO) - Math.PI) / w) ** 2)); return 0.22 + 0.4 * r(a, 2.2, 4) + 1.5 * l(0.92, 0.17) + 0.8 * l(1.55, 0.1) + 1.1 * l(2.2, 0.13) + 1.4 * l(4.9, 0.3) + 0.8 * l(3.5, 0.16); }, r = (a, k, s) => ruido(Math.cos(a) * k + s, Math.sin(a) * k + s);
  m.pon(...manta(8, N, (i, j) => {
    const a = ARO - (i / N) * ARO, u = Math.min(0.985, Math.max(0.015, 0.5 + 0.5 * Math.cos(a))), k = j / 7, s = Math.sign(Math.sin(a)), b = Math.max(0.1, media(u)) * Math.min(1, Math.abs(Math.sin(a)) * 2.4) * s, q = r(a, 3.4, j * 0.7) - 0.5;
    const fuera = (1 - k) ** 1.6 * (1.5 + 1.6 * r(a, 1.5, 8)) + (j === 7 ? -0.1 : 0.13 + 0.12 * (1 - k)), x = (u - 0.5) * L + Math.cos(a) * fuera, z = b + Math.sin(a) * fuera, abajo = hielo(x, z), fondo = alto(u) - 2.7 * (1 - 0.75 * Math.max(0, (u - 0.6) / 0.4) ** 2);
    const h = Math.min(Math.max(trepa(a), fondo - hielo((u - 0.5) * L, b) + 0.2 + 0.75 * trepa(a)), alto(u) + 0.12 - hielo((u - 0.5) * L, b));
    return [x, abajo - 0.3 + (h + 0.3) * k ** 1.5 + q * 0.12, z, j > 5 ? '#ffffff' : j > 3 ? '#dff1f9' : j > 2 ? '#a9d9ee' : j > 1 ? '#6fb6da' : '#3f8fc0'];
  }));
  // Costras que saltaron con el golpe y se quedaron pegadas, y lo que chorreó de la borda.
  for (const [i, [u, y, s]] of [[0.8, 0.9, 0.42], [0.72, 0.35, 0.3], [0.36, 0.25, 0.34], [0.2, 0.55, 0.26]].entries()) m.pon(roca(i + 3), (_x, q) => (q > 0.1 ? '#f4fbff' : '#a9d8ec'), { x: (u - 0.5) * L, y, z: media(u) + 0.02, sx: s, sy: s * 1.3, sz: s * 0.6, rz: i });
  for (let i = 0; i < 9; i++) { const u = 0.3 + i * 0.055, g = 0.3 + 0.5 * ruido(i * 1.7, 3); m.cil(0.008, 0.06, g, '#e4f5fc', { x: (u - 0.5) * L, y: alto(u) - 0.05 - g / 2, z: media(u) + 0.1, n: 6 }); }
}
/** El barco: se lo llevó la ola y ahí se quedó, clavado en la cresta. Es el refugio de la cumbre. */
function barco(m, v, ha) {
  const L = 13.4, B = 2.35, W = ['#8a5232', '#9c6240', '#7a4529'], N = 26, K = 12;
  const alto = (u) => 0.55 + 1.5 * Math.max(0, u * 2 - 1.15) ** 1.6 * 2 + 1.1 * Math.max(0, 0.42 - u) ** 1.4 * 3, media = (u) => B * Math.min(1, 1 - Math.max(0, (u - 0.42) / 0.58) ** 2.5) * (0.8 + 0.2 * paso(0, 0.3, u)), hondo = (u) => 2.7 * (1 - 0.75 * Math.max(0, (u - 0.6) / 0.4) ** 2);
  const AQUI = { x: 41.6, y: 60.2, z: -8.4, ry: -0.36, rz: 0.12, rx: 0.17, s: 1.26 }; m.en(AQUI, () => v.en(AQUI, () => {
    atrapado(m, L, alto, media);
    m.pon(...manta(K * 2 + 1, N, (i, j) => { const u = i / N, a = ((j - K) / K) * Math.PI * 0.5, s = Math.sin(a), c = Math.cos(a), y = alto(u) - hondo(u) * c ** 0.75, z = media(u) * Math.sign(s) * Math.abs(s) ** 0.7, f = Math.abs(j - K) / K; return [(u - 0.5) * L, y, z, Math.abs(j - K) >= K - 1 ? '#f3dfb6' : Math.abs(j - K) === K - 2 ? '#2f8a80' : W[(Math.abs(j - K) + (i % 7 === 0 ? 1 : 0)) % 3]]; }));
    // La popa, la cubierta y la borda.
    m.pon(...manta(2, 14, (i, j) => { const a = (i / 14 - 0.5) * Math.PI, y = alto(0) - (j ? hondo(0) * Math.cos(a) ** 0.75 : 0); return [-0.5 * L, y, media(0) * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.7, j ? '#7a4529' : '#a56b41']; }));
    m.pon(...manta(2, N, (i, j) => { const u = i / N; return [(u - 0.5) * L, alto(u) - 0.42, media(u) * (j * 2 - 1) * 0.97, i % 3 ? '#d8a868' : '#c8965a']; }));
    for (const l of [-1, 1]) m.tubo(Array.from({ length: 14 }, (_, i) => { const u = i / 13; return [(u - 0.5) * L, alto(u) + 0.04, media(u) * l]; }), 0.13, '#f3dfb6', { n: 6, tramos: 30 });
    // La caseta de popa, con sus ventanas prendidas.
    m.bloque(3.1, 1.75, 3, '#f0dcb4', { x: -4.4, y: 1.55, r: 0.12 }).bloque(3.7, 0.28, 3.7, '#2f8a80', { x: -4.4, y: 2.55, r: 0.1 }).bloque(3.3, 0.24, 3.3, ['#dcecf5', '#ffffff'], { x: -4.5, y: 2.76, r: 0.12 }).bloque(0.1, 1.2, 0.8, '#7a4529', { x: -2.82, y: 1.3, z: 0.6, r: 0.04 });
    for (const x of [-5.2, -3.7]) for (const l of [-1, 1]) { m.bloque(0.78, 0.78, 0.1, '#7a4529', { x, y: 1.7, z: 1.5 * l, r: 0.05 }); v.bloque(0.56, 0.56, 0.12, '#ffdf9e', { x, y: 1.7, z: 1.52 * l }); }
    // Dos palos con sus velas recogidas y nevadas.
    for (const [x, h, b] of [[-0.9, 7, 5.4], [3.1, 6, 4.4]]) {
      m.cil(0.2, 0.13, h, ['#6e4026', '#8f5a36'], { x, y: h / 2, n: 8 }).esfera(0.24, '#ffce5a', { x, y: h + 0.1, n: 9 });
      m.en({ x, ry: 1.02 }, () => { for (const [y, w] of [[h * 0.78, b * 0.78], [h * 0.5, b]]) { m.cil(0.1, 0.1, w, '#6e4026', { y, rx: Math.PI / 2, n: 6 }); m.tubo(Array.from({ length: 9 }, (_, i) => [0.16, y - 0.2 - 0.1 * Math.abs(Math.sin(i * 1.57)), (i / 8 - 0.5) * w * 0.94]), (t) => 0.23 + 0.05 * Math.sin(t * 25), ['#cfc0a0', '#fbf0d6'], { n: 8, tramos: 26 }); m.tubo([[0, y + 0.16, -w * 0.42], [0, y + 0.2, 0], [0, y + 0.16, w * 0.42]], 0.15, '#f7fbff', { n: 6, tramos: 8 }); } });
      for (const l of [-1, 1]) m.tubo([[x - 0.9, 0.7, media(0.5) * l], [x, h * 0.92, 0]], 0.035, '#e8d4a2', { n: 4, tramos: 1 }).tubo([[x + 0.9, 0.7, media(0.5) * l], [x, h * 0.92, 0]], 0.035, '#e8d4a2', { n: 4, tramos: 1 });
    }
    // La vela mayor quedó abierta: tiesa y con escarcha abajo.
    for (const l of [-1, 1]) m.en({ x: -0.9, ry: 1.02 }, () => m.pon(...manta(9, 12, (i, j) => { const u = (i / 12 - 0.5) * l, t = j / 8, w = mezcla(4.1, 5.1, t); return [0.1 + l * 0.02 + 1.15 * Math.sin(Math.PI * t) ** 0.8 * (1 - (u * 2) ** 2 * 0.55), mezcla(5.3, 3.65, t) - (t === 1 ? 0.22 * Math.abs(Math.sin(i * 1.3)) : 0), u * w, t > 0.85 ? '#dff0f8' : j === 3 || j === 4 ? '#e0683a' : '#fbf0d6']; })));
    m.tubo([[6.2, 2.3, 0], [9.4, 3.7, 0]], (t) => 0.17 - 0.08 * t, '#8f5a36', { n: 7, tramos: 4 }).tubo([[9.3, 3.65, 0], [3.1, 5.5, 0]], 0.035, '#e8d4a2', { n: 4, tramos: 1 }).tubo([[3.1, 5.8, 0], [-0.9, 6.7, 0]], 0.035, '#e8d4a2', { n: 4, tramos: 1 });
    // El farol de popa.
    m.cil(0.07, 0.07, 1.4, '#2c2a33', { x: -6.8, y: 2.1, n: 6 }).pon(new T.ConeGeometry(0.42, 0.34, 6), '#2c2a33', { x: -6.8, y: 3.35 }); v.cil(0.26, 0.2, 0.5, '#ffd98a', { x: -6.8, y: 2.95, n: 8 });
    // La nieve que se le juntó en la cubierta.
    for (const [x, z, s] of [[1.2, 1.2, 1], [-1.8, -1.1, 0.8], [5, 0.3, 0.9]]) m.esfera(s, ['#dcecf5', '#ffffff'], { x, y: 0.35, z, sy: 0.35, n: 10 });
    for (const [x, y, z, r] of [[-6.8, 2.95, 0.4, 3.4], [-4.4, 1.7, 1.9, 2.6]]) ha.push([...new T.Vector3(x, y, z).applyMatrix4(m.m).toArray(), r]);
  }));
}
function llegada(m, v, ha, b, o) {
  barco(m, v, ha);
  // La plancha para subir a bordo.
  m.en({ x: 34.6, y: 59.5, z: -7.6, rz: 0.42, ry: 0.1 }, () => { m.bloque(5, 0.16, 1.1, '#c08a54', { r: 0.04 }); for (let i = -2; i <= 2; i++) m.bloque(0.14, 0.08, 1.1, '#8a5634', { x: i, y: 0.12, r: 0.02 }); });
  b.push([o.x - 2.7, o.y - 0.3, o.z - 1.4, 8.6, 1.35, '#ffb43c']);
}
/** Un témpano: un bloque de hielo de caras planas, azul abajo y blanco arriba. */
const tempano = (m, x, z, s, i, y = altura(x, z)) => m.pon(roca(i), (_x, q) => (q > 0.35 ? '#f6fbff' : q > -0.1 ? '#a9d8ec' : '#6fb4d6'), { x, y: y + s * 0.22, z, sx: s, sy: s * (0.8 + (i % 3) * 0.25), sz: s * 0.9, ry: i * 1.7 });
function propio(m) {
  adornos(m);
  asiento(m, rellanos.osos, { arriba: '#f1f7fb', tapa: ['#ffffff', '#e8f1f7'], canto: ['#a9d3e8', '#c6e4f1', '#8cc0dc'], pie: ['#5f9fc6', '#79b3d3', '#4a89b4'], hielo: true });
  const az = semilla(57);
  // La punta: donde la pared termina en el prado, el hielo se astilló.
  for (const [i, [x, z, s]] of [[10.4, 33.4, 1.5], [12.6, 31.8, 1], [14, 29.4, 2.7], [17.4, 30.2, 0.9], [9.4, 35, 0.7], [20.6, 29.4, 1.3]].entries()) tempano(m, x, z, s, i);
  // Los pedazos que saltaron al romper: al pie, del lado del lago, nunca hacia el pueblo.
  for (let i = 0; i < 34; i++) { const x = 40 + az() * 34, z = 14 + az() * 22, s = 0.5 + az() ** 2 * 2.1; if (rioAlto.some((q) => Math.hypot(q.p.x - x, q.p.z - z) < 2.4 + s) || altura(x, z) < 2) continue; tempano(m, x, z, s, i); }
  for (let i = 0; i < 16; i++) { const x = -34 + az() * 40, z = 26 + az() * 14, s = 0.4 + az() * 0.7; if (camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < 2.6 + s)) continue; tempano(m, x, z, s, i); }
}
function agüita(G) { G.add(laOla()); }
const nubesPropias = () => algodon([[-34, 21, -34, 4], [88, 21, -34, 5], [96, 19.5, -38, 6]]);
