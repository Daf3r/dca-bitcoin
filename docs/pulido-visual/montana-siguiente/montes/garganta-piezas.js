// «La garganta» (boceto 56, los pinares B): la casa de la aguja, la posada colgada del muro y el pino viejo que hace de último puente.
/** La llegada: bajo la copa del pino viejo, una banca, el farol grande y la bandera. La copa es el techo. */
function llegada(m, v, ha, b, o) {
  const y = altura(o.x, o.z) + 0.06;
  m.en({ x: o.x - 1.2, y, z: o.z + 0.6 }, () => {
    m.pon(new T.CylinderGeometry(3, 3.2, 0.34, 9), ['#8b7c78', '#c9b8a8'], { y: 0.1 });
    m.bloque(2.6, 0.16, 0.62, TABLON[2], { y: 0.86, z: -0.6, r: 0.05 }).bloque(2.6, 0.52, 0.12, TABLON[0], { y: 1.32, z: -0.88, r: 0.04 }); for (const s of [-1, 1]) m.caja(0.16, 0.66, 0.52, MADERO[0], { x: s, y: 0.5, z: -0.6 });
  });
  b.push([o.x - 4.4, y - 0.1, o.z + 1.4, 7.6, 1.35, '#ffb43c']);
}
/** El pino viejo: echó raíz en el muro de enfrente, cruzó el vacío buscando el sol y su copa cayó sobre la cumbre. Por su lomo se camina. */
function pinoPuente(m, v, ha, t) {
  const T1 = ['#5c3826', '#7a4e33'], P = (u, l, y) => enTramo(t, u, l, y), a = P(0, 0, 0), z = P(1, 0, 0);
  const eje = [[a[0] + 7.5, a[1] - 5.5, a[2] - 2.6], [a[0] + 3.6, a[1] - 2.2, a[2] - 0.9], P(0.04, 0, -1.25), P(0.3, 0, -1.05), P(0.55, 0, -1.0), P(0.8, 0, -0.95), [z[0] + 0.4, z[1] - 0.8, z[2] - 0.6], [z[0] - 2.4, z[1] + 1.3, z[2] - 3.2], [z[0] - 5.2, z[1] + 3.6, z[2] - 4.6], [z[0] - 9.6, z[1] + 5.2, z[2] - 4.8]];
  m.tubo(eje, (u) => (u < 0.72 ? mezcla(1.45, 0.95, u / 0.72) : mezcla(0.95, 0.3, (u - 0.72) / 0.28)) * (1 + 0.05 * Math.sin(u * 47)), T1, { n: 10, tramos: 60 });
  // Las raíces: corren sobre la peña y se descuelgan por el muro, pegadas a la piedra.
  for (const [x1, z1, x2, r] of [[6.4, -3.4, 10.4, 0.42], [4.6, 2.2, 7.4, 0.36], [2.2, 3.4, 2.6, 0.44], [0.2, 2.6, -0.6, 0.36]]) { const X = a[0] + x1, Q = [[a[0] + 1.8, a[1] - 0.7, a[2] - 0.6], [a[0] + mezcla(1.8, x1, 0.55), Math.max(altura(a[0] + mezcla(1.8, x1, 0.55), a[2] + z1 * 0.55), a[1] - 1.4) + 0.05, a[2] + z1 * 0.55]]; if (z1 < 0) for (const u of [0.5, 1]) Q.push([mezcla(X, a[0] + x2, u), altura(mezcla(X, a[0] + x2, u), a[2] + z1) + 0.05, a[2] + z1]); else for (const [u, b] of [[0.2, 2.6], [0.6, 5.4], [1, 9.4]]) { const px = mezcla(X, a[0] + x2, u); Q.push([px, a[1] - b, pared(px, a[1] - b, 9) + 0.12]); } m.tubo(Q, (u) => r * (1.2 - 0.85 * u), T1, { n: 6, tramos: 12 }); }
  // Lo que se pisa: tablas puestas sobre el lomo, su cuerda y los faroles.
  const L = largoDe(t), n = Math.round(L / 0.62); for (let i = 1; i < n; i++) { const [x, y, q] = P(i / n, 0, -0.02), c = camino[Math.round(t[0] + ((t[1] - t[0]) * i) / n)]; m.hueso = TABLA(mezcla(largos[t[0]], largos[t[1]], i / n)); m.caja(2.3, 0.16, 0.46, TABLON[i % 3], { x, y, z: q, ry: Math.atan2(c.t.x, c.t.z) }); m.hueso = 0; }
  const k = 7; for (const l of [-1.15, 1.15]) { for (let i = 0; i <= k; i++) m.tubo([P(i / k, l, -0.5), P(i / k, l, 1.1)], 0.075, MADERO[0], { n: 5, tramos: 1 }); m.tubo(Array.from({ length: k * 2 + 1 }, (_, i) => P(i / (k * 2), l, i % 2 ? 0.8 : 1.04)), 0.05, '#e7c98d', { n: 4, tramos: k * 4 }); }
  for (const u of [0.16, 0.5, 0.84]) { const [x, y, q] = P(u, 1.5, -2.3); m.tubo([P(u, 0.9, -0.9), [x, y + 1.1, q]], 0.09, T1[0], { n: 4, tramos: 1 }); papel(m, v, ha, x, y, q, u === 0.5 ? 0.6 : 0.4, u === 0.5 ? 5 : 3, 0.6); }
  // Las ramas y la copa: mesas anchas, una sobre otra, que hacen techo sobre la cumbre.
  const C = ['#1d5a47', '#2a7553', '#3f9360', '#6db56c'], [X, Y, Z] = z;
  for (const [dx, dy, dz, r, raiz] of [[-10.6, 5.3, -4.6, 3.9, 0], [-5.4, 6.7, -5.4, 4.5, 0], [0, 5.7, -4.8, 3.6, 1], [-14.6, 3.9, -4.2, 2.9, 0], [3.6, 3.9, -3.4, 2.5, 2], [-7.8, 4.2, -2.6, 2.6, 1]]) { m.tubo([raiz === 2 ? eje[6] : raiz ? eje[7] : eje[8], [X + dx, Y + dy - 0.2, Z + dz]], (u) => 0.3 - 0.18 * u, T1[0], { n: 5, tramos: 2 }); mesaDe(m, X + dx, Y + dy, Z + dz, r, C, dx); }
  for (const [u, dy, dz, r] of [[0.34, 1.5, -2.6, 1.5], [0.66, 1.9, -2.8, 1.7]]) { const [x, y, q] = P(u, 0, 0); m.tubo([[x, y - 1, q], [x - 0.5, y + dy, q + dz]], 0.16, T1[0], { n: 5, tramos: 1 }); mesaDe(m, x - 0.6, y + dy + 0.2, q + dz, r, C, u * 9); }
  papel(m, v, ha, X - 6.6, Y + 3.1, Z - 1.9, 0.5, 5, 0.9);
}
/** El millón: la torre de los faroles, de la primera composición. Tres cuartos de seis lados, uno sobre otro, en la punta de la aguja, con su corredor volado. */
function cuartoHex(m, v, R, h) {
  m.pon(new T.CylinderGeometry(R, R, h, 6), MADERO[0], { y: h / 2, ry: Math.PI / 6 }).pon(new T.CylinderGeometry(R + 0.07, R + 0.07, 0.14, 6), LACA, { y: h * 0.26, ry: Math.PI / 6 }).pon(new T.CylinderGeometry(R + 0.07, R + 0.07, 0.12, 6), MADERO[2], { y: h - 0.06, ry: Math.PI / 6 });
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3, D = R * Math.cos(Math.PI / 6); ambos(m, v, { x: Math.sin(a) * D, z: Math.cos(a) * D, ry: a }, () => { v.caja(R * 0.66, h * 0.44, 0.07, PAPEL, { y: h * 0.6 }); m.caja(0.05, h * 0.44, 0.05, MADERO[2], { y: h * 0.6, z: 0.05 }).caja(R * 0.66, 0.05, 0.05, MADERO[2], { y: h * 0.62, z: 0.05 }); }); const b = a + Math.PI / 6; m.cil(0.1, 0.1, h, MADERO[2], { x: Math.sin(b) * R, y: h / 2, z: Math.cos(b) * R, n: 5 }); }
}
function torreDeFaroles(m, v, ha, t) {
  ambos(m, v, { x: t.x, y: t.y + 0.1, z: t.z - 1.2, s: 1.12 }, () => {
    m.pon(new T.CylinderGeometry(3.25, 3.05, 0.26, 6), TABLON[0], { y: 0, ry: Math.PI / 6 }).pon(new T.CylinderGeometry(3.34, 3.34, 0.14, 6), MADERO[1], { y: -0.12, ry: Math.PI / 6 });
    for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 + Math.PI / 6, b = a + Math.PI / 3, R = 3.1; if (i !== 5) baranda(m, [Math.sin(a) * R, 0.12, Math.cos(a) * R], [Math.sin(b) * R, 0.12, Math.cos(b) * R]); m.tubo([[Math.sin(a) * 2.9, -0.2, Math.cos(a) * 2.9], [Math.sin(a) * 1.7, -3.6, Math.cos(a) * 1.7]], 0.17, MADERO[1], { n: 5, tramos: 1 }); }
    let y = 0.14; for (const [R, h, ro, H, u] of [[1.9, 2.3, 3, 0.85, 0], [1.5, 1.9, 2.5, 0.8, 0], [1.15, 1.6, 2.1, 1.6, 1]]) { m.en({ y }, () => v.en({ y }, () => cuartoHex(m, v, R, h))); y += h; m.en({ y }, () => techoHex(m, ro, H, { remate: !!u, r0: u ? 0 : 0.36, punta: 0.42, C: TONOS_P[1].techo, filo: TONOS_P[1].filo })); for (const a of u ? [0, 1] : [5, 0, 1, 2]) papel(m, v, ha, Math.sin((a * Math.PI) / 3 - Math.PI / 6) * ro * 0.93, y - 0.3, Math.cos((a * Math.PI) / 3 - Math.PI / 6) * ro * 0.93, 0.2, 0, 0.1); y += u ? 0 : 0.36; }
    ha.push([...enMundo(m, 0, 1.6, 2.6), 5.4], [...enMundo(m, 0, 4.2, 2.2), 4.4], [...enMundo(m, 0, 6.3, 1.8), 3.4]);
  });
}
/** Los 100 mil: la posada del pie, dos alas en escuadra con su corredor y el farol grande a la entrada. */
function posada(m, v, ha, c) {
  ambos(m, v, { x: c.x - 0.6, y: c.y + 0.1, z: c.z - 0.6, ry: 0.1 }, () => {
    m.caja(11.4, 0.5, 6.6, '#a59286', { y: 0.05 }).caja(11, 0.16, 6.2, TABLON[0], { y: 0.36 });
    ambos(m, v, { x: -1.3, y: 0.42, z: -0.7 }, () => { cuerpoDe(m, v, 6.4, 3.4, 2.5, { n: 5, puerta: 2 }); m.en({ y: 2.5 }, () => aguaCurva(m, 6.4, 3.4, 2.1, { a: 1.15, punta: 0.6, nx: 14 })); ha.push([...enMundo(m, 0, 1.6, 2.6), 6]); });
    ambos(m, v, { x: 3.7, y: 0.42, z: 0.5, ry: -Math.PI / 2 }, () => { cuerpoDe(m, v, 3.9, 2.8, 2.1, { n: 3, puerta: 1 }); m.en({ y: 2.1 }, () => aguaCurva(m, 3.9, 2.8, 1.8, { a: 0.85 })); });
    baranda(m, [-5.4, 0.42, 3], [-1.9, 0.42, 3]); baranda(m, [0.1, 0.42, 3], [5.4, 0.42, 3]); for (const x of [-3.9, 1.3]) papel(m, v, ha, x, 2.35, 1.9, 0.34, 2.8);
    m.caja(2, 0.24, 0.9, '#b9a698', { x: -0.9, y: 0.1, z: 3.5 });
  });
}
function propio(m, v, ha) {
  const [q0, q1, q2, q3, q4] = tramosDe('puente');
  puenteTroncos(m, q0, [MADERO[0], TABLON[1], TABLON[2]]); for (const q of [q1, q2, q3]) puenteDeFaroles(m, v, ha, q, { grande: q === q1 ? 0.75 : 0.5, halo: q === q1 ? 7 : 4.6 }); pinoPuente(m, v, ha, q4);
  posada(m, v, ha, rellanos.cabana); torreDeFaroles(m, v, ha, rellanos.torre);
  escalera(m, v, ha); te(m); helechos(m); canos(m); bordos(m); labioDeAgua(m); bambusal(m);
  // La posada grande, colgada del muro de la derecha: tres casas, sus pasarelas y las tiras de farolitos.
  const A = colgada(m, v, ha, 48.6, 31, { w: 5.2, d: 3.2, h: 2.2, pisos: 2, techo: 1.8, farol: 2, halo: 5 }), B = colgada(m, v, ha, 56.4, 28.8, { w: 4.4, farol: 2 }), C = colgada(m, v, ha, 63, 31.4, { w: 3.6, d: 2.6, h: 2.1 });
  pasarela(m, [51.4, 31], [54.2, 28.8]); pasarela(m, [58.9, 28.8], [61, 31.4]); tira(m, v, ha, [51.2, 33.4, A.frente], [54.4, 31.2, B.frente], { n: 5 }); tira(m, v, ha, [58.6, 31.2, B.frente], [61.2, 33.4, C.frente], { n: 5 });
  // En el muro de la izquierda, dos al pie y un nido arriba.
  colgada(m, v, ha, 15.4, 23.8, { w: 4, h: 2.1, d: 2.6 }); colgada(m, v, ha, 4.6, 22.2, { w: 3.6, h: 2, d: 2.5 }); colgada(m, v, ha, 11.6, 48, { w: 3, h: 1.9, d: 2.2, techo: 1.4, vuela: 0.6, baja: 2.4 });
  const PINOS = [[11.6, -8.4, 1], [7.4, -0.8, 0.8], [-2.4, -2.6, 0.9], [-5.8, -4.4, 0.8], [52.6, -5.6, 1.1], [60, -4.4, 1.2], [65, -2.4, 0.92], [70.6, -4.4, 0.9], [61.4, 10.6, 0.7], [-10.4, 5, 0.8], [-17.8, -5, 1.1], [-23.6, -8, 0.8], [78, -7, 1], [84, -6, 0.8]];
  for (const [i, [x, z, s]] of PINOS.entries()) m.en({ x, y: altura(x, z), z, s, ry: i % 2 ? 0.3 : Math.PI + 0.2 }, () => pinoPeña(m, s + i * 0.01));
  filosYPeñas(m, [[-10, 20], [42, 68]], (x) => x < 22 || x > 42);
  asiento(m, rellanos.osos, { arriba: '#b9a594', tapa: ['#cbb8a6', '#b9a594'], canto: ['#a08c80', '#b7a496', '#8d7a72'], pie: ['#8a776f', '#9d8a80', '#78675f'], ancho: [5.2, 5] });
}
function agüita(G, m) { const f = (g) => G.add(new T.Mesh(g, m)); f(cortina(SALTO_G[0], SALTO_G[1], 0.72, 0.86, 0.5, { hebras: false })); f(cortina(SALTO_G[2], SALTO_G[3], 0.8, 1.15, 0.5, { espuma: false })); agüitaDeTerrazas(G, m); G.add(espejos(), nieblaBaja(NIEBLAS)); }
const nubesPropias = () => marDe([[-46, -15, 19.5, 6, 7, 4.2, 9], [-40, -12, 24, -8, 6, 3.4, 7], [72, 100, 21, 6, 8, 4.2, 8], [70, 100, 27, -8, 6, 3.6, 7], [22, 44, 20.5, 11, 3, 2.7, 7], [22, 44, 24.5, -9, 3, 3.4, 6], [38.6, 44.4, 21.9, 5, 2, 2.5, 4], [-60, 110, 23, -34, 9, 5, 26]]);
