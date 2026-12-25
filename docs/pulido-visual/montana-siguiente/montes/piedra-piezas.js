// Las piezas de la piedra negra: columnas de basalto, la boca del túnel, el puente de piedra y la banca de la cumbre.
const NEGRO = ['#4a4550', '#5a525c', '#3d3a46', '#665a60', '#524a55'];
/** Una columna de seis lados, de `y0` a `y1`, con la tapa más clara. */
function columna(m, x, z, y0, y1, r, i) {
  m.pon(tallada(new T.CylinderGeometry(r, r * 1.03, y1 - y0, 6, 1)), [NEGRO[2], NEGRO[i % 5]], { x, y: (y0 + y1) / 2, z, ry: 0.26 });
  m.pon(tallada(new T.CylinderGeometry(r * 0.94, r, 0.14, 6, 1)), '#8d8084', { x, y: y1 + 0.06, z, ry: 0.26 });
}
/** Un grupo de columnas: manojos de gruesas y de finas, a saltos de altura, con algunas rotas y otras que se están cayendo. `y`: (x, z) => lo alto. */
function columnas(m, x0, x1, z0, z1, y, s, tope0) {
  const az = semilla(s), R = 0.58, D = 1.74 * R;
  const pon = (x, z, r) => {
    const g = Math.floor(ruido(x * 0.42 + s, z * 0.42) * 5), h0 = y(x, z) + (g - 2) * 1.15 + (az() - 0.5) * 0.7, p = altura(x, z), h = Math.min(h0, p + tope0 + g * 0.55), q = az(), i = Math.floor(az() * 5);
    if (h < p + 0.4 || camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < 2.3)) return;
    const y0 = Math.min(p - 1.5, h - 1), cae = q < 0.1 ? 0.13 + az() * 0.16 : 0, L = h - y0;
    m.en({ x, y: y0, z, rz: cae * (az() < 0.5 ? -1 : 1), rx: cae * 0.8 }, () => {
      m.pon(tallada(new T.CylinderGeometry(r, r * 1.03, L, 6, 1)), [NEGRO[2], NEGRO[i]], { y: L / 2, ry: 0.26 });
      // La tapa: casi siempre a nivel; las rotas acaban en un corte de lado.
      if (q > 0.86) m.pon(tallada(new T.CylinderGeometry(r * 0.2, r * 1.02, r * 1.1, 6, 1)), [NEGRO[i], '#7a6d74'], { x: r * 0.12, y: L + r * 0.4, ry: 0.26, rz: 0.3 });
      else m.pon(tallada(new T.CylinderGeometry(r * 0.9, r, 0.16, 6, 1)), q > 0.5 ? '#7d7278' : '#6a6068', { y: L + 0.07, ry: 0.26, rz: (az() - 0.5) * 0.12 });
    });
  };
  for (let f = 0, z = z0; z <= z1; f++, z += R * 1.5) for (let k = 0, x = x0 + (f % 2) * D * 0.5; x <= x1; k++, x += D) {
    const gordo = ruido(Math.floor(x / (D * 2)) * 3.1 + s, Math.floor(z / (R * 3)) * 2.7) > 0.52;
    if (gordo) { if (k % 2 === 0 && f % 2 === 0) pon(x + D * 0.5, z + R * 0.75, R * 1.72); } else pon(x, z, R * (0.9 + az() * 0.12));
  }
  // Las que ya cayeron, tendidas al pie.
  for (let i = 0; i < 5; i++) { const x = mezcla(x0, x1, az()), z = z1 + 0.6 + az() * 1.6, L = 1.2 + az() * 1.8; if (camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < 3)) continue; m.pon(tallada(new T.CylinderGeometry(0.5, 0.5, L, 6, 1)), [NEGRO[2], NEGRO[i]], { x, y: altura(x, z) + 0.3, z, rz: Math.PI / 2 + (az() - 0.5) * 0.3, ry: az() * 3 }); }
}
/** El paso de lajas: losas anchas sobre pilares cortos, a ras del agua; las pozas pasan por debajo. */
function pasoDeLajas(m, tr, C) {
  const L = largoDe(tr), n = Math.round(L / 1.75), az = semilla(9), de = (t) => { const q = camino[Math.round(tr[0] + (tr[1] - tr[0]) * t)]; return Math.atan2(q.t.x, q.t.z); };
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, [x, y, z] = enTramo(tr, t, (az() - 0.5) * 0.12, -0.2), a = enTramo(tr, i / n), b = enTramo(tr, (i + 1) / n), D = Math.hypot(b[0] - a[0], b[2] - a[2]);
    m.bloque(2.7 + az() * 0.35, 0.46, L / n - 0.1, C.losa[i % C.losa.length], { x, y, z, ry: de(t) + (az() - 0.5) * 0.05, rx: -Math.atan2(b[1] - a[1], D), r: 0.1 });
  }
  for (let i = 0; i <= n; i += 3) for (const l of [-0.8, 0.8]) { const [x, y, z] = enTramo(tr, i / n, l, 0), p = altura(x, z) - 0.6; m.pon(tallada(new T.CylinderGeometry(0.55, 0.78, y - 0.4 - p, 7, 1)), [NEGRO[2], NEGRO[i % 5]], { x, y: (y - 0.4 + p) / 2, z, ry: i }); }
}
/** La boca de un tubo de lava: el arco redondo de la colada que se enfrió, con su labio grueso, y muy adentro, un resplandor. */
function bocaDeLava(m, v, ha, de, paso1) {
  // Justo donde la peña le gana al camino.
  let i = de - paso1 * 9;
  while (i !== de + paso1 * 6 && altura(camino[i].p.x + camino[i].t.x * paso1, camino[i].p.z + camino[i].t.z * paso1) < camino[i].p.y + 2.8) i += paso1;
  const c = camino[i], sale = paso1 < 0, l = (sale ? -2.1 : -1.7) * paso1, ry = Math.atan2(c.t.x, c.t.z) + (sale ? 0.42 : Math.PI), hondo = sale ? 0.5 : 1.9, [N1, N2, N3] = sale ? [['#4a3438', '#6e4a42'], ['#5a3c38', '#865644'], ['#6a3a2c', '#9a5c3c']] : [['#2b2832', '#4d4853'], ['#38323c', '#5d545e'], ['#4a3436', '#6a4640']], donde = { x: c.p.x + c.t.x * l, y: c.p.y - 0.2, z: c.p.z + c.t.z * l, ry };
  // Labios: anillos de lava, uno sobre otro, cada vez más gruesos hacia afuera; ninguno del todo redondo.
  const labio = (R, g, z, tonos, s) => {
    const q = new T.TorusGeometry(R, g, 9, 34, Math.PI + 0.9), p = q.attributes.position;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), w = p.getZ(k), a = Math.atan2(y, x), r = Math.hypot(x, y), f = 1 + (ruido(a * 2.1 + s, w * 1.4 + s) - 0.5) * 0.16 + (ruido(a * 6 + s, w * 3) - 0.5) * 0.06; p.setXYZ(k, Math.cos(a) * r * f, Math.sin(a) * r * f * 1.08, w * (1 + (ruido(a * 3 + s, 4) - 0.5) * 0.5)); }
    m.pon(tallada(q), tonos, { y: 1.35, z, rz: -0.45 });
  };
  m.en(donde, () => {
    labio(2.95, sale ? 0.7 : 0.95, -0.5, N1, 3 + de); labio(2.42, 0.62, 0.12, N2, 8 + de); labio(2.02, 0.34, 0.3, N3, 13 + de);
    // Por dentro: paredes lisas que se van a lo oscuro y, al fondo, tibias.
    const tubo = new T.CylinderGeometry(2.05, 1.85, hondo, 26, 5, true).rotateX(Math.PI / 2), a = tubo.attributes.position, ix = tubo.index.array;
    for (let k = 0; k < ix.length; k += 3) [ix[k], ix[k + 1]] = [ix[k + 1], ix[k]];
    tubo.computeVertexNormals(); void a;
    m.pon(tubo, (_x, _y, z) => (z > 0.7 ? '#3a2c30' : z > 0.3 ? '#2a2026' : z > -0.3 ? '#251a1e' : '#321a18'), { y: 1.35, z: 0.15 - hondo / 2 });
    m.pon(new T.RingGeometry(0.01, 1.95, 26, 5), (x, y) => { const r = Math.hypot(x, y + 0.5); return r < 0.5 ? '#c8602c' : r < 0.95 ? '#74301a' : r < 1.4 ? '#3a1c18' : '#1f161a'; }, { y: 1.35, z: 0.3 - hondo });
    for (const [x, L] of [[-1.1, 0.5], [-0.5, 0.75], [0.2, 0.55], [0.9, 0.7]]) m.cil(0.02, 0.13, L, '#2f2a33', { x, y: 1.35 + Math.sqrt(4.4 - x * x) * 0.98 - L / 2, z: 0.1, n: 6 });
  });
  const f = Math.sin(ry), g = Math.cos(ry); ha.push([donde.x + f * 0.4, donde.y + 1.5, donde.z + g * 0.4, 2.6]); void v;
}
/** La llegada: una media rueda de columnas, como un respaldo, con su banca y su farol, mirando a la laguna. */
function llegada(m, v, ha, b, o) {
  const y = altura(o.x, o.z), az = semilla(41);
  for (let i = 0; i < 13; i++) { const a = -2.9 + (i / 12) * 2.66, r = 2.9; const x = o.x - 0.2 + Math.cos(a) * r, z = o.z - 0.2 + Math.sin(a) * r * 0.8, h = y + 1.1 + Math.sin((i / 12) * Math.PI) * 2.1 + az() * 0.7; if (altura(x, z) > y - 1.3) columna(m, x, z, altura(x, z) - 1, h, 0.44, i); }
  m.en({ x: o.x, y, z: o.z - 0.9 }, () => {
    m.bloque(2.7, 0.18, 0.78, '#c98b4e', { y: 0.66, r: 0.06 }).bloque(2.7, 0.62, 0.14, '#b0733c', { y: 1.2, z: -0.38, r: 0.05 });
    for (const s of [-1, 1]) m.bloque(0.4, 0.62, 0.66, '#5a525c', { x: s, y: 0.3, r: 0.06 });
  });
  m.cil(0.09, 0.12, 1.9, '#2c2a33', { x: o.x + 2.6, y: y + 0.95, z: o.z + 0.4, n: 7 }).pon(new T.ConeGeometry(0.42, 0.34, 6), '#2c2a33', { x: o.x + 2.6, y: y + 2.5, z: o.z + 0.4 });
  v.cil(0.24, 0.2, 0.44, '#ffd98a', { x: o.x + 2.6, y: y + 2.12, z: o.z + 0.4, n: 8 });
  ha.push([o.x + 2.6, y + 2.1, o.z + 0.4, 3]);
  b.push([o.x - 3.2, y - 0.2, o.z - 0.6, 7.6, 1.35, '#ffb43c']);
}
function propio(m, v, ha) {
  // El muro de columnas: a los dos lados de la mella y bajo el mirador de los tres.
  const cae = (x0, x1, y0, y1) => (x) => mezcla(y0, y1, tope((x - x0) / (x1 - x0)));
  columnas(m, 11.6, 19.2, 8.6, 15.8, (x, z) => cae(12, 19.4, 41, 31)(x) - (z - 8.6) * 1.75, 5, 2.4);
  columnas(m, 37.6, 49, 9, 15.8, (x, z) => Math.min(cae(37.4, 41, 32, 40)(x), cae(45, 49, 40, 33)(x)) - (z - 9) * 1.8, 7, 6);
  asiento(m, rellanos.osos, { arriba: '#6d646c', tapa: ['#857a80', '#6d646c'], canto: ['#4a4550', '#5a525c', '#403c48'], pie: ['#35323d', '#46414c', '#2e2b36'], ancho: [5.3, 5.2] });
  const [tn] = tramosDe('tunel'), P = { losa: ['#d9c6a8', '#cbb698', '#e4d3b6'], muro: ['#7c6f74', '#928388', '#6d6166', '#a19095'] };
  pasoDeLajas(m, tramosDe('puente')[0], P);
  bocaDeLava(m, v, ha, tn[0], 1);
  bocaDeLava(m, v, ha, tn[1], -1);
  // Bombas de lava sueltas por la ladera.
  const az = semilla(83);
  for (let i = 0; i < 90; i++) { const x = -26 + az() * 104, z = 14 + az() * 26, y = altura(x, z), s = 0.35 + az() ** 2 * 1.4; if (camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < 2.2 + s) || (Math.abs(x - 28.6) < 11 && z < 35)) continue; m.pon(roca(i), NEGRO[i % 5], { x, y: y + s * 0.15, z, s, ry: az() * 6 }); }
}
const FORMA_POZAS = /*POZAS*/;
/** El agua de las pozas, en una sola malla: 0, la piedra del borde; 1, la superficie; 2, lo que cae. */
const AGUA_POZAS = { cabezaV: 'attribute float hueso; varying float vCae;', vertice: 'vCae = hueso;', cabeza: `varying float vCae; ${RUIDO}`, color: `
  if (vCae > 1.5) { float n = ruido(vec2(vMundo.x*3.1 + vMundo.z*1.7, vMundo.y*.5 + uTiempo*1.9)); diffuseColor.rgb = mix(vec3(.42,.86,.82), vec3(.94,1.,.98), smoothstep(.38, .62, n)); }
  else if (vCae > .5) { float n = ruido(vMundo.xz*vec2(.55, 1.5) + vec2(uTiempo*.16, uTiempo*.10)) + ruido(vMundo.xz*vec2(1.1, 3.1) - uTiempo*.16); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80,1.,.96), smoothstep(1.24, 1.5, n)*.5); }` };
// Cada poza es una terraza de travertino: el agua se recuesta hacia quien mira, el borde es de cal clara y la pared baja en pliegues hasta la lava.
const RECUESTA = 0.37, aguaDe = (p, z) => p.y - (z - p.z) * RECUESTA - 0.1 * ((z - p.z) / p.rz) ** 2;
const radioDe = (p, a) => 1 + (ruido(Math.cos(a) * 1.5 + p.s, Math.sin(a) * 1.5 + 5) - 0.5) * 0.3 + (ruido(Math.cos(a) * 4 + p.s, Math.sin(a) * 4 + 9) - 0.5) * 0.12;
const dentroDe = (p, x, z) => { const u = (x - p.x) / p.rx, v = (z - p.z) / p.rz, a = Math.atan2(v, u); return Math.hypot(u, v) / radioDe(p, a); };
const enBorde = (p, a, sale) => { const r = radioDe(p, a), nx = Math.cos(a) / p.rx, nz = Math.sin(a) / p.rz, n = Math.hypot(nx, nz); return [p.x + Math.cos(a) * p.rx * r + (nx / n) * sale, p.z + Math.sin(a) * p.rz * r + (nz / n) * sale]; };
/** Una malla de filas por columnas, con su color por punto. */
const manta = (filas, cols, f) => {
  const p = [], ix = [], col = [], c = new T.Color();
  for (let i = 0; i <= cols; i++) for (let j = 0; j < filas; j++) { const [x, y, z, k] = f(i, j); p.push(x, y, z); c.set(k).toArray(col, col.length); if (i < cols && j < filas - 1) { const b = i * filas + j; ix.push(b, b + filas, b + 1, b + 1, b + filas, b + filas + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return [g, new Float32Array(col)];
};
function agüita(G) {
  const m = new Modelo(), az = semilla(31), y = 29.72, A = new T.Color('#0fa0ab'), B = new T.Color('#5fe0d0'), O = new T.Color('#c8fbee'), c = new T.Color(), tono = (q) => (q < 0.72 ? c.lerpColors(A, B, paso(0.2, 0.72, q)) : c.lerpColors(B, O, paso(0.72, 0.99, q))).getHex(), brumas = [];
  // La laguna: turquesa en el centro y casi blanca en la orilla. Por la mella se sale: una lengua de agua cruza el borde y cae a la primera poza.
  m.hueso = 1;
  m.pon(new T.RingGeometry(0.01, 1, 64, 7).rotateX(-Math.PI / 2), (x, _y, z) => `#${c.lerpColors(A, B, paso(0.35, 1, Math.hypot(x, z))).getHexString()}`, { x: 27, y, z: -6, sx: 20.6, sz: 14.9 });
  const P0 = FORMA_POZAS[0];
  m.pon(...manta(9, 26, (i, j) => { const u = i / 26, t = j / 8, x = mezcla(mezcla(19, 24, t), mezcla(37, 35, t), u) + (ruido(i * 0.6, j) - 0.5) * 0.3, z = mezcla(5.6, 9.6, t); return [x, Math.min(y + 0.03, Math.max(aguaDe(P0, z) + 0.03, y + 0.03 - paso(0.5, 1, t) * 1.6)), z, t < 0.55 ? '#5fe0d0' : '#a8f2e4']; }));
  FORMA_POZAS.forEach((p, k) => {
    const N = 84, CAL = ['#bfeee2', '#fff8ea', '#fffdf6', '#f6e8cf', '#e6cba2', '#c9a27a', '#fdf2dc', '#eed9b4', '#cfa980', '#86706a'];
    // El borde y su pared, en pliegues: más hondos cuanto más bajan. Atrás solo asoma el filo.
    m.hueso = 0;
    m.pon(...manta(10, N, (i, j) => {
      const a = (i / N) * ARO, pl = (ruido(Math.cos(a) * 9 + p.s, Math.sin(a) * 9) - 0.5) * 0.9, filo = 0.14 + ruido(i * 0.5 + p.s, 3) * 0.16, rep = 0.28 + ruido(Math.cos(a) * 3 + p.s, Math.sin(a) * 3 + 2) * 0.42, S = [-0.42, -0.16, 0.1, 0.3, 0.34 + pl * 0.25, 0.42 + pl * 0.4, 0.98 + pl * 0.5, 1.06 + pl * 0.6, 1.14 + pl * 0.8, 1.9 + pl][j], [x, z] = enBorde(p, a, S), [bx, bz] = enBorde(p, a, 0), w = aguaDe(p, bz), g = altura(x, z) - 0.25, alto = Math.max(0.3, w - g);
      const dy = [-0.3, filo, filo + 0.04, -0.05, -rep * alto * 0.5, -rep * alto, -rep * alto - 0.02, -rep * alto - 0.22, -mezcla(rep, 1, 0.72) * alto, -alto][j]; void bx;
      const q = CAL[j]; return [x, Math.min(w + filo + 0.04, Math.max(g, w + dy)), z, (j === 4 || j === 5 || j > 7) && ruido(i * 0.9 + p.s, 1.7) > 0.58 ? CAL[Math.min(9, j + 1)] : q];
    }));
    // El espejo.
    m.hueso = 1;
    m.pon(...manta(9, N, (i, j) => { const a = (i / N) * ARO, q = j / 8, r = radioDe(p, a) * q, x = p.x + Math.cos(a) * p.rx * r, z = p.z + Math.sin(a) * p.rz * r; return [x, aguaDe(p, z) + 0.02, z, tono(q)]; }));
    // Los hilos: salen por donde el borde es más bajo, se pegan a la pared y corren hasta la poza de abajo.
    m.hueso = 2;
    const hilos = [[[0.28, 0.3], [0.33, 0.16], [0.46, 0.14], [0.63, 0.36], [0.68, 0.14], [0.77, 0.2]], [[0.22, 0.3], [0.30, 0.13], [0.42, 0.24], [0.56, 0.12]], [[0.42, 0.15], [0.56, 0.3], [0.62, 0.13], [0.74, 0.2]], [[0.30, 0.16], [0.40, 0.26], [0.55, 0.9], [0.64, 0.18], [0.76, 0.14]]][k];
    for (const [t, w] of hilos) {
      const a = t * Math.PI, [x0, z0] = enBorde(p, a, -0.6), [x1, z1] = enBorde(p, a, 0.5), d = [x1 - x0, z1 - z0], L = Math.hypot(...d), R = []; let x = x0, z = z0, h = aguaDe(p, z0) + 0.05, vx = d[0] / L, vz = d[1] / L, v = 0.02, pasos = 0, cae = false;
      while (pasos++ < 60) {
        R.push([x, h, z, w * (cae ? 1.15 : 0.75) * (0.85 + ruido(pasos * 0.4, t * 20) * 0.35), vx, vz]);
        const en = FORMA_POZAS.findIndex((o, i) => i !== k && dentroDe(o, x, z) < 0.93);
        if ((en >= 0 && en > k && h < aguaDe(FORMA_POZAS[en], z) + 0.1) || z > 32.6) break;
        const sale = dentroDe(p, x, z), S = sale < 1.0 ? 0.2 : h - altura(x, z) > 0.4 ? 0.07 : 0.3; x += vx * S; z += vz * S; vz = mezcla(vz, 1, 0.05); vx *= 0.985;
        if (sale < 1.04) h = Math.max(h, aguaDe(p, z) + 0.05 + 0.24 * paso(0.9, 1, sale));
        else { cae = true; v = Math.min(0.5, v + 0.06); let piso = altura(x, z) + 0.1; for (let i = k + 1; i < 4; i++) if (dentroDe(FORMA_POZAS[i], x, z) < 1.05) piso = Math.max(piso, aguaDe(FORMA_POZAS[i], z) + 0.05); if (h - v <= piso) { h = piso; v = 0.02; } else h -= v; }
      }
      if (R.length < 5) continue;
      m.pon(...manta(3, R.length - 1, (i, j) => { const [rx, ry, rz, rw, ux, uz] = R[i], s = (j - 1) * rw; return [rx - uz * s, ry + (j === 1 ? 0.07 : -0.04), rz + ux * s, '#c9f4ee']; }));
      const u = R.at(-1); brumas.push([u[0], u[1] + 0.15, u[2] + 0.2, 0.7 + w * 1.5]);
    }
  });
  const o = new T.Mesh(m.geometria(), mate({ side: T.DoubleSide }, AGUA_POZAS));
  o.receiveShadow = true;
  G.add(o);
  // Una pizca de espuma donde pega.
  G.add(bruma(brumas));
}
const nubesPropias = () => algodon([[-30, 21, -30, 4], [-24, 22.5, -34, 5], [82, 22, -30, 5], [89, 20, -32, 6]]);
