// «La aldea colgada» (boceto 56, los pinares A): las torres de siempre, con el pueblo pegado a la peña como nidos de golondrina.
/** Un cuarto de seis lados: paños de papel entre postes. */
function cuartoHex(m, v, R, h) {
  m.pon(new T.CylinderGeometry(R, R, h, 6), MADERO[0], { y: h / 2, ry: Math.PI / 6 }).pon(new T.CylinderGeometry(R + 0.05, R + 0.05, 0.16, 6), LACA, { y: h * 0.26, ry: Math.PI / 6 });
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3, q = a + Math.PI / 6, w = R * 0.62; m.en({ ry: a }, () => v.en({ ry: a }, () => { const z = R * 0.866 + 0.02; v.caja(w, h * 0.48, 0.07, PAPEL, { y: h * 0.6, z }); for (const x of [-w / 6, w / 6]) m.caja(0.05, h * 0.48, 0.05, MADERO[2], { x, y: h * 0.6, z: z + 0.05 }); m.caja(w, 0.05, 0.05, MADERO[2], { y: h * 0.62, z: z + 0.05 }); })); m.cil(0.1, 0.1, h, MADERO[2], { x: Math.sin(q) * R, y: h / 2, z: Math.cos(q) * R, n: 5 }); }
}
/** La llegada: el templete de seis postes, el farol y el pino más viejo. */
function llegada(m, v, ha, b, o) {
  const y = altura(o.x, o.z) + 0.06;
  ambos(m, v, { x: o.x + 0.6, y, z: o.z - 1.1 }, () => {
    m.pon(new T.CylinderGeometry(2.9, 3.1, 0.42, 6), ['#8b7c78', '#c9b8a8'], { y: 0.12, ry: Math.PI / 6 });
    for (let i = 0; i < 6; i++) { const a = (i / 6) * ARO + Math.PI / 6; m.cil(0.13, 0.15, 2.5, LACA, { x: Math.sin(a) * 1.95, y: 1.55, z: Math.cos(a) * 1.95, n: 7 }); }
    m.en({ y: 2.8 }, () => techoHex(m, 3.2, 1.7, { punta: 0.6 }));
    m.caja(2.2, 0.16, 0.6, TABLON[2], { y: 0.86, z: -0.75 }).caja(2.2, 0.5, 0.12, TABLON[0], { y: 1.3, z: -1.02 }); papel(m, v, ha, 0, 2, 0.2, 0.36, 4.4, 0.4);
  });
  b.push([o.x - 3.6, y - 0.1, o.z + 0.6, 7.6, 1.35, '#ffb43c']);
}
/** Los 100 mil: la casa de té, sobre patas, con su corredor alrededor y un farol en cada esquina. */
function casaDeTe(m, v, ha, c) {
  ambos(m, v, { x: c.x - 0.4, y: c.y + 1.3, z: c.z - 0.6, ry: 0.12 }, () => {
    for (const x of [-4, -1.4, 1.4, 4]) for (const z of [-2.6, 2.8]) m.cil(0.17, 0.2, 2.4, MADERO[1], { x, y: -1.1, z, n: 6 });
    m.caja(9.6, 0.24, 6.8, TABLON[0], { y: 0 }).caja(9.8, 0.3, 0.2, MADERO[1], { y: -0.05, z: 3.4 }); baranda(m, [-4.7, 0.1, 3.3], [-1, 0.1, 3.3]); baranda(m, [1, 0.1, 3.3], [4.7, 0.1, 3.3]); for (const s of [-1, 1]) baranda(m, [s * 4.7, 0.1, 3.3], [s * 4.7, 0.1, -3.2]);
    for (let i = 0; i < 4; i++) m.caja(1.8, 0.2, 0.46, TABLON[i % 3], { y: -0.28 - i * 0.3, z: 3.7 + i * 0.42 });
    m.en({ y: 0.1 }, () => v.en({ y: 0.1 }, () => cuerpoDe(m, v, 6, 3.8, 2.5, { n: 5, puerta: 2 }))); m.en({ y: 2.6 }, () => aguaCurva(m, 6, 3.8, 1.3, { a: 1.35, cumbrera: false, nx: 14, punta: 0.55 })); m.en({ y: 3.25 }, () => v.en({ y: 3.25 }, () => cuerpoDe(m, v, 3.9, 2.2, 1.3, { n: 4, puerta: -1 }))); m.en({ y: 4.55 }, () => aguaCurva(m, 3.9, 2.2, 1.7, { a: 0.95, punta: 0.5 }));
    for (const x of [-3.9, 3.9]) papel(m, v, ha, x, 2, 2.5, 0.36, 3); ha.push([...enMundo(m, 0, 1.6, 2.8), 6]);
  });
}
/** El millón: la torre de los faroles. Tres cuartos de seis lados, uno sobre otro, en la repisa de la torre de la izquierda. */
function torreDeFaroles(m, v, ha, t) {
  ambos(m, v, { x: t.x, y: t.y + 0.05, z: t.z - 0.9, s: 1.16 }, () => {
    m.pon(new T.CylinderGeometry(2.7, 2.9, 0.4, 6), ['#8b7c78', '#c9b8a8'], { y: 0.05, ry: Math.PI / 6 }); let y = 0.2;
    for (const [R, h, ro, H, u] of [[1.9, 2.4, 3, 0.85, 0], [1.5, 2, 2.5, 0.8, 0], [1.15, 1.7, 2.1, 1.7, 1]]) { m.en({ y }, () => v.en({ y }, () => cuartoHex(m, v, R, h))); y += h; m.en({ y }, () => techoHex(m, ro, H, { remate: !!u, r0: u ? 0 : 0.36, punta: 0.42 })); for (const a of [1, 5, 0, 2]) papel(m, v, ha, Math.sin((a * Math.PI) / 3 + Math.PI / 6) * ro * 0.93, y - 0.18, Math.cos((a * Math.PI) / 3 + Math.PI / 6) * ro * 0.93, 0.19, a === 0 || a === 5 ? 1.8 : 0, 0.22); ha.push([...enMundo(m, 0, y - h * 0.45, R + 0.9), 3.4]); y += u ? 0 : 0.42; }
  });
}
function propio(m, v, ha) {
  const [q0, q1, ...resto] = tramosDe('puente');
  for (const q of [q0]) puenteTroncos(m, q, [MADERO[0], TABLON[1], TABLON[2]]); puenteDeFaroles(m, v, ha, q1, { grande: 0, halo: 0 }); for (const q of resto) puenteDeFaroles(m, v, ha, q, { grande: 0.55, halo: 5 });
  casaDeTe(m, v, ha, rellanos.cabana); torreDeFaroles(m, v, ha, rellanos.torre);
  // La torre de la derecha: el barrio alto, de repisa en repisa.
  const A = colgada(m, v, ha, 55, 27.4, { w: 4.8, d: 3, pisos: 2, farol: 2, halo: 5 }), C = colgada(m, v, ha, 51.4, 37.4, { w: 3.6, d: 2.5, h: 2.1 }), D = colgada(m, v, ha, 60.4, 38.4, { w: 4, d: 2.6, h: 2.1 }), E = colgada(m, v, ha, 55.2, 46.6, { w: 3.2, d: 2.2, h: 1.9, techo: 1.4, vuela: 0.6, baja: 2.6 });
  pasarela(m, [53.4, 37.4], [58.2, 38.4]); tira(m, v, ha, [53, 39.6, C.frente], [58.6, 40.6, D.frente], { n: 6 }); void [A, E];
  // La del centro: dos arriba del camino y dos abajo.
  const F = colgada(m, v, ha, 22, 35.6, { w: 4.2, d: 2.7, h: 2.1, techo: 1.5 }), G_ = colgada(m, v, ha, 31, 36.4, { w: 3.8, d: 2.6, h: 2.1, techo: 1.5 }); pasarela(m, [24.2, 35.6], [29, 36.4]); tira(m, v, ha, [24, 37.8, F.frente], [29.2, 38.6, G_.frente], { n: 5 });
  colgada(m, v, ha, 17.4, 21.6, { w: 4.2, d: 2.7 }); colgada(m, v, ha, 27.4, 20.2, { w: 3.8, d: 2.6, h: 2.1 });
  // La de la izquierda.
  colgada(m, v, ha, -5, 25.4, { w: 4, d: 2.6, h: 2.1 });
  const P = [[28.2, -4.6, 1.16], [16.4, -8.4, 0.8], [29.8, -8.6, 1.02], [38.6, 0, 0.84], [31.6, 0.4, 0.7], [12.8, -1.4, 0.92], [-3.4, -1.6, 1.16], [1.6, -0.6, 0.74], [5.2, -5, 0.86], [55.4, -4.4, 1.3], [51, 1, 0.8], [61.4, 0.4, 1], [66.4, -4.4, 1.02], [-18.8, -6, 1.12], [-24.2, -8, 0.8], [74.6, -8, 1], [80.4, -6, 0.8], [37.2, 8.4, 0.76]];
  for (const [i, [x, z, s]] of P.entries()) m.en({ x, y: altura(x, z), z, s, ry: i % 2 ? 0.3 : Math.PI + 0.2 }, () => pinoPeña(m, s + i * 0.01));
  filosYPeñas(m, [[-14, 7], [10, 40], [44, 70]], (x, z) => Math.hypot(x - 42.6, z - 14) > 4);
  asiento(m, rellanos.osos, { arriba: '#b9a594', tapa: ['#cbb8a6', '#b9a594'], canto: ['#a08c80', '#b7a496', '#8d7a72'], pie: ['#8a776f', '#9d8a80', '#78675f'], ancho: [5.2, 5] });
}
function agüita(G, m) {
  const f = (g) => G.add(new T.Mesh(g, m));
  f(cortina([44.6, 38.3, -1.9], [44.6, 24.7, 2.6], 0.7, 1.3)); f(remanso(44.6, 24.75, 4.9, 2.6, 2.1)); f(cortina([44.4, 24.72, 6.6], [43.9, altura(43.8, 11.6) + 0.4, 10], 1, 1.2, 0.5));
}
const nubesPropias = () => marDe([[-46, -13, 21, 5, 7, 4.2, 10], [-40, -14, 26, -9, 6, 3.6, 7], [68, 100, 21.5, 5, 8, 4.2, 8], [70, 100, 27.5, -9, 6, 3.6, 7], [5, 12, 24, -5, 4, 3, 4], [40, 50, 25.5, -13, 3, 3.4, 5], [-60, 110, 24, -34, 9, 5, 26]]);
