// Las piezas de la piedra negra: columnas de basalto, la boca del túnel, el puente de piedra y la banca de la cumbre.
const NEGRO = ['#4a4550', '#5a525c', '#3d3a46', '#665a60', '#524a55'];
/** Una columna de seis lados, de `y0` a `y1`, con la tapa más clara. */
function columna(m, x, z, y0, y1, r, i) {
  m.pon(tallada(new T.CylinderGeometry(r, r * 1.03, y1 - y0, 6, 1)), [NEGRO[2], NEGRO[i % 5]], { x, y: (y0 + y1) / 2, z, ry: 0.26 });
  m.pon(tallada(new T.CylinderGeometry(r * 0.94, r, 0.14, 6, 1)), '#8d8084', { x, y: y1 + 0.06, z, ry: 0.26 });
}
/** Un grupo de columnas: panal apretado, cada una a su altura. `y`: (x, z) => lo alto. */
function columnas(m, x0, x1, z0, z1, r, y, s) {
  const az = semilla(s);
  for (let f = 0, z = z0; z <= z1; f++, z += r * 1.5) for (let x = x0 + (f % 2) * r * 0.87; x <= x1; x += r * 1.74) { const h = y(x, z) + (az() - 0.5) * 1.3, p = altura(x, z); if (h > p + 0.35 && !camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < 2.3)) columna(m, x, z, Math.min(p - 1.5, h - 1), h, r * 0.97, Math.floor(az() * 5)); }
}
/** Puente de piedra de un arco: dovelas, relleno y su pretil. */
function puentePiedra(m, tr, C) {
  const L = largoDe(tr), n = Math.round(L / 0.62), az = semilla(9), de = (t) => { const q = camino[Math.round(tr[0] + (tr[1] - tr[0]) * t)]; return Math.atan2(q.t.x, q.t.z); };
  const bajo = (t) => -4.4 + 3.7 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2));
  for (let i = 0; i <= n; i++) {
    const t = i / n, ry = de(t), [x, y, z] = enTramo(tr, t, 0, -0.18);
    m.bloque(2.9, 0.4, 0.58, C.losa[i % C.losa.length], { x, y, z, ry, r: 0.05 });
    for (const l of [-1.36, 1.36]) {
      const [a, b, c] = enTramo(tr, t, l, 0.32); m.bloque(0.36, 0.62 + (i % 3 === 0 ? 0.16 : 0), 0.56, C.muro[Math.floor(az() * C.muro.length)], { x: a, y: b, z: c, ry, r: 0.06 });
      for (let h = -0.55; h > bajo(t); h -= 0.5) { const [d, e, f] = enTramo(tr, t, l * 0.98, h); m.bloque(0.4, 0.48, 0.6, C.muro[Math.floor(az() * C.muro.length)], { x: d, y: e, z: f, ry, r: 0.04 }); }
    }
  }
  const k = Math.round(L / 0.55);
  for (let i = 0; i <= k; i++) { const t = i / k, [x, y, z] = enTramo(tr, t, 0, bajo(t)); m.bloque(3, 0.5, 0.62, i % 2 ? '#6d6166' : '#83757a', { x, y, z, ry: de(t), rx: 0, r: 0.06 }); }
}
/** La boca de un túnel de lava: un anillo de peñas y lo oscuro adentro. */
function bocaDeLava(m, de, paso1) {
  // Justo donde la peña le gana al camino.
  let i = de - paso1 * 9;
  while (i !== de + paso1 * 6 && altura(camino[i].p.x + camino[i].t.x * paso1, camino[i].p.z + camino[i].t.z * paso1) < camino[i].p.y + 2.8) i += paso1;
  const c = camino[i], l = -0.5 * paso1, ry = Math.atan2(c.t.x, c.t.z), az = semilla(i);
  m.en({ x: c.p.x + c.t.x * l, y: c.p.y, z: c.p.z + c.t.z * l, ry }, () => {
    m.pon(new T.CylinderGeometry(1.9, 1.9, 2.6, 22).rotateX(Math.PI / 2), '#17141c', { y: 1.15, sy: 1.12 });
    for (let j = 0; j < 13; j++) { const a = -0.42 + (j / 12) * (Math.PI + 0.84), s = 0.78 + az() * 0.4; m.pon(roca(j), j % 4 === 2 ? '#8a4632' : NEGRO[j % 5], { x: Math.cos(a) * 2.35, y: 1.1 + Math.sin(a) * 2.6, z: (az() - 0.5) * 0.5, s: s * 0.86, sz: 1.7, rz: a, ry: (az() - 0.5) * 0.5 }); }
  });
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
function propio(m) {
  // El muro de columnas: a los dos lados de la mella y bajo el mirador de los tres.
  const cae = (x0, x1, y0, y1) => (x) => mezcla(y0, y1, tope((x - x0) / (x1 - x0)));
  columnas(m, 15.4, 24.4, 8.6, 15.4, 0.86, (x, z) => cae(15.4, 24.4, 40, 28)(x) - (z - 8.6) * 1.75, 5);
  columnas(m, 34.4, 48.4, 9, 15.6, 0.86, (x, z) => Math.min(cae(34.4, 40.4, 28.4, 40.6)(x), cae(44.4, 48.4, 40.6, 33)(x)) - (z - 9) * 1.85, 7);
  const [tn] = tramosDe('tunel'), P = { losa: ['#d9c6a8', '#cbb698', '#e4d3b6'], muro: ['#7c6f74', '#928388', '#6d6166', '#a19095'] };
  puentePiedra(m, tramosDe('puente')[0], P);
  bocaDeLava(m, tn[0], 1);
  bocaDeLava(m, tn[1], -1);
  // Bombas de lava sueltas por la ladera.
  const az = semilla(83);
  for (let i = 0; i < 90; i++) { const x = -26 + az() * 104, z = 14 + az() * 26, y = altura(x, z), s = 0.35 + az() ** 2 * 1.4; if (camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < 2.2 + s) || Math.hypot(x - 29, z - 20) < 4) continue; m.pon(roca(i), i % 5 === 0 ? '#8a4632' : NEGRO[i % 5], { x, y: y + s * 0.15, z, s, ry: az() * 6 }); }
}
function agüita(G, m) {
  const f = (g) => G.add(new T.Mesh(g, m)), y = 29.7;
  // La laguna: turquesa en el centro y casi blanca en la orilla.
  const g = new T.RingGeometry(0.01, 1, 72, 8).rotateX(-Math.PI / 2).scale(17.4, 1, 11.4).translate(27.4, y, -5.2), q = g.attributes.uv, col = [], A = new T.Color('#0fa7ad'), B = new T.Color('#6fe3d0'), c = new T.Color();
  for (let i = 0; i < q.count; i++) c.lerpColors(A, B, paso(0.35, 1, Math.hypot(q.getX(i) - 0.5, q.getY(i) - 0.5) * 2)).toArray(col, i * 3);
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  const lag = new T.Mesh(g, mate());
  lag.receiveShadow = true;
  G.add(lag);
  f(remanso(29, y - 0.02, 6, 2.5, 3));
  f(cortina([28.9, y, 8.6], [29.2, 16.9, 12.4], 2.1, 2.5));
}
const nubesPropias = () => algodon([[-30, 21, -30, 4], [-24, 22.5, -34, 5], [82, 22, -30, 5], [89, 20, -32, 6]]);
