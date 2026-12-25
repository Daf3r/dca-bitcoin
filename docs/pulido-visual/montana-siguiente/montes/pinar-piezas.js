// Las piezas de los pinares: el pino de la peña, la terraza de la cumbre y lo que va en las torres.
/** El pino viejo de la peña: tronco torcido y copas planas, como mesas, todas hacia un lado. De 6 metros. */
function pinoViejo(m, s = 1) {
  const o = new T.Vector3().applyMatrix4(m.m), alto = 6 * new T.Vector3().setFromMatrixScale(m.m).x;
  mecido(m, (_x, y) => 1.25 * Math.max(0, (y - o.y) / alto - 0.3) ** 1.4, (q) => pinoQuieto(q, s));
}
function pinoQuieto(m, s) {
  const az = semilla(Math.round(s * 1000)), V = ['#1f5f49', '#2c7a55', '#3f9360', '#64ad68'], T1 = '#6b4029';
  const e = 0.75 + az() * 0.5, tr = [[0, -0.8, 0], [0.12, 0.8, 0.05], [-0.25 * e, 2, 0.1], [0.35 * e, 3.4, 0], [0.75 * e, 4.7, 0.05], [0.6 * e, 5.6, 0]];
  m.tubo(tr, (t) => 0.36 - 0.26 * t, T1, { n: 7, tramos: 12 });
  const mesa = (x, y, z, r) => {
    m.pon(tallada(new T.CylinderGeometry(r * 0.62, r, r * 0.3, 11, 1)), [V[0], V[1]], { x, y, z, ry: az() * 6, sz: 0.82 });
    m.pon(tallada(new T.CylinderGeometry(r * 0.3, r * 0.74, r * 0.24, 9, 1)), [V[2], V[3]], { x: x + r * 0.06, y: y + r * 0.25, z, ry: az() * 6, sz: 0.82 });
  };
  for (const [x, y, z, r, i] of [[1.75, 3.5, 0.3, 1.25, 2], [-1.55 * e, 2.9, -0.1, 1.15, 2], [1.9, 4.75, -0.2, 1.4, 3], [-0.65, 4.65, 0.25, 1.35, 3], [0.6 * e, 5.75, 0, 1.6, 5]]) {
    m.tubo([tr[i], [(tr[i][0] + x) / 2, y - 0.35, z / 2], [x, y - 0.05, z]], (t) => 0.13 - 0.07 * t, T1, { n: 5, tramos: 4 });
    mesa(x, y, z, r);
  }
}
/** La llegada: un techito de teja verde sobre cuatro postes, la banca, la baranda y el pino más viejo. */
function llegada(m, v, ha, b, o) {
  const y = altura(o.x, o.z) + 0.06;
  m.en({ x: o.x + 0.6, y, z: o.z - 1.1, s: 0.92 }, () => {
    m.pon(new T.CylinderGeometry(2.7, 2.9, 0.42, 6), ['#8b7c78', '#c9b8a8'], { y: 0.12, ry: Math.PI / 6 });
    for (let i = 0; i < 6; i++) { const a = (i / 6) * ARO; m.cil(0.13, 0.15, 2.5, '#b4482f', { x: Math.cos(a) * 1.9, y: 1.55, z: Math.sin(a) * 1.9, n: 9 }); }
    m.pon(tallada(new T.CylinderGeometry(1.95, 2.95, 0.55, 6, 1)), '#256c69', { y: 3.02, ry: Math.PI / 6 }).pon(tallada(new T.ConeGeometry(2.15, 1.35, 6, 1)), '#2f8a80', { y: 3.92, ry: Math.PI / 6 }).pon(tallada(new T.CylinderGeometry(2.98, 2.98, 0.12, 6, 1)), '#1c5152', { y: 2.75, ry: Math.PI / 6 });
    m.torno([[0.3, 0], [0.16, 0.18], [0.24, 0.42], [0, 0.8]], '#ffce5a', { y: 4.5, n: 12 });
    m.bloque(2.2, 0.16, 0.6, '#c08a54', { y: 0.86, z: -0.75, r: 0.05 }).bloque(2.2, 0.5, 0.12, '#a8733f', { y: 1.3, z: -1.02, r: 0.04 });
    for (const s of [-0.85, 0.85]) m.bloque(0.14, 0.6, 0.5, '#6e4026', { x: s, y: 0.55, z: -0.75, r: 0.03 });
    v.cil(0.2, 0.17, 0.42, '#ffd98a', { y: 2.25, n: 8 });
  });
  ha.push([o.x + 0.6, y + 2.2, o.z, 3]);
  b.push([o.x - 3.6, y - 0.1, o.z + 0.6, 7.6, 1.35, '#ffb43c']);
}
function propio(m, v, ha) {
  const P = [[28.2, -4.6, 1.16], [16.4, -8.4, 0.8], [29.8, -8.6, 1.02], [38.6, 0, 0.84], [31.6, 0.4, 0.7], [12.8, -1.4, 0.92], [-3.4, -1.6, 1.16], [1.6, -0.6, 0.74], [5.2, -5, 0.86], [-8.4, -1.6, 0.92], [55.4, -4.4, 1.3], [52, -2, 0.74], [51, 1, 0.94], [61.4, 0.4, 1], [66.4, -4.4, 1.02], [54.6, 6.4, 0.8], [61.8, 7, 0.86], [-18.8, -6, 1.12], [-24.2, -8, 0.8], [74.6, -8, 1], [80.4, -6, 0.8], [37.2, 8.4, 0.76], [-9.4, 8, 0.7]];
  for (const [i, [x, z, s]] of P.entries()) m.en({ x, y: altura(x, z), z, s, ry: i % 2 ? 0.3 : Math.PI + 0.2 }, () => pinoViejo(m, s + i * 0.01));
  // Los peñascos caídos al pie de las torres.
  const az = semilla(83);
  for (let i = 0; i < 60; i++) { const [x0, x1] = i % 3 === 0 ? [-14, 7] : i % 3 === 1 ? [10, 40] : [44, 70], x = mezcla(x0, x1, az()), z = 13 + az() * 9, y = altura(x, z), s = 0.5 + az() ** 2 * 1.5; if (y > 24 || camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < 2.2 + s) || Math.hypot(x - 42.6, z - 14) < 4) continue; m.pon(roca(i), ['#b3a398', '#9b8c86', '#c9b8a8'][i % 3], { x, y: y + s * 0.15, z, s, ry: az() * 6 }); }
  // Peñas en el filo de cada torre y matas entre ellas: el borde se quiebra contra el cielo.
  for (const l of filos) for (let i = 0; i < l.p.length * 2; i++) {
    const [ax, az1] = l.p[i >> 1], [bx, bz] = l.p[((i >> 1) + 1) % l.p.length], t = (i % 2) * 0.5 + az() * 0.4, x = mezcla(mezcla(ax, bx, t), l.c[0], 0.2), z = mezcla(mezcla(az1, bz, t), l.c[1], 0.2), y = altura(x, z), s = 0.55 + az() * 0.95;
    if (y < 23 || Math.abs(y - l.y) > 2.8 || camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < 1.5 + s) || Object.values(rellanos).some((r) => Math.hypot(r.x - x, r.z - z) < 4.4)) continue;
    if (az() < 0.3) { for (const [u, w, k] of [[0, 0, 0.8], [0.6, 0.2, 0.55], [-0.5, 0.3, 0.5]]) m.pon(tallada(new T.IcosahedronGeometry(k * s, 1)), ['#2c7a55', '#58a35f'], { x: x + u * s, y: y + k * s * 0.4, z: z + w * s, sy: 0.8, ry: i }); continue; }
    m.pon(roca(i), ['#a99a90', '#bcab9c', '#8f8078'][i % 3], { x, y: y + s * 0.12, z, s, sy: s * (0.7 + az() * 0.7), ry: az() * 6, rz: (az() - 0.5) * 0.4 });
  }
  asiento(m, rellanos.osos, { arriba: '#b9a594', tapa: ['#cbb8a6', '#b9a594'], canto: ['#a08c80', '#b7a496', '#8d7a72'], pie: ['#8a776f', '#9d8a80', '#78675f'], ancho: [5.2, 5] });
  const T1 = tramosDe('puente');
  T1.forEach((t, i) => (i < 2 ? puenteTroncos : puenteColgante)(m, t));
}
function agüita(G, m) {
  const f = (g) => G.add(new T.Mesh(g, m));
  f(cortina([44.6, 38.3, -1.9], [44.6, 24.7, 2.6], 0.7, 1.3));
  f(remanso(44.6, 24.75, 4.9, 2.6, 2.1));
  f(cortina([44.4, 24.72, 6.6], [43.9, altura(43.8, 11.6) + 0.4, 10], 1, 1.2, 0.5));
}
const nubesPropias = () => { const az = semilla(19), l = []; for (let i = 0; i < 36; i++) { const x = -13 + i * 3.6 + az() * 3, u = Math.sin(i * 0.9) + Math.sin(i * 0.37 + 1); l.push([x, 24.5 + u * 1.5 + az() * 1.4 - Math.max(0, x - 70) * 0.16, -27 - az() * 9, 3.3 + az() * 2.6]); } return algodon(l); };
