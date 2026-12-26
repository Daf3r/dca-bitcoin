// Las piezas de la ceiba de los pisos: la casa del algodón, el rancho de las hamacas, las dos puertas del tronco y el nido de arriba.
const { hueco: DEL_TRONCO } = SUYO;
/** 100 mil: donde se guarda el algodón de la ceiba. La casa va parada en la primera rama, con sus canastos afuera. */
function casaDelAlgodon(m, v, ha, b, o) {
  tablado(m, { ...o, x: o.x + 0.4 }, 5, { abre: 2.6 });
  m.en({ x: o.x - 0.8, y: o.y + 0.1, z: o.z - 1.2, ry: 0.24, s: 1.28 }, () => {
    m.bloque(5, 3, 3.8, ['#c98f52', '#e3b878'], { y: 1.5, r: 0.08 }); for (const y of [0.5, 1.1, 1.7, 2.3]) m.caja(5.06, 0.05, 3.86, '#a8733f', { y }); for (const x of [-2.46, 2.46]) m.cil(0.2, 0.22, 3.1, '#7a4f2e', { x, y: 1.55, z: 1.86, n: 7 });
    for (const l of [-1, 1]) for (const [k, c] of [[0, '#8f4f34'], [1, '#a8623f'], [2, '#c07a4c']]) m.bloque(6, 0.26, 1.24, c, { y: 3.1 + k * 0.72, z: l * (1.98 - k * 0.86), rx: l * 0.7, r: 0.06 });
    m.pon(new T.CylinderGeometry(0.01, 2.2, 1.7, 3, 1), '#e3b878', { y: 3.66, z: 0, ry: Math.PI / 2, sz: 2.2, sx: 0.9 });
    m.bloque(1.3, 2, 0.16, '#2f8a72', { x: -0.9, y: 1.06, z: 1.94, r: 0.06 }).esfera(0.1, '#ffce5a', { x: -0.45, y: 1, z: 2.06, n: 7 }); m.bloque(1.5, 1.2, 0.14, '#7a4f2e', { x: 1.2, y: 1.7, z: 1.92, r: 0.05 });
    // Los canastos, colmados.
    for (const [x, z, s] of [[2.6, 2.9, 1], [0.7, 3, 0.8], [3.8, 1.6, 0.86]]) { m.cil(0.62 * s, 0.46 * s, 0.8 * s, ['#a8733f', '#dcb26c'], { x, y: 0.4 * s, z, n: 11 }); for (const [u, w, q] of [[0, 0, 0.5], [0.3, 0.1, 0.36], [-0.28, 0.12, 0.34]]) m.pon(CANTO[1], '#fffaf0', { x: x + u * s, y: (0.86 + q * 0.4) * s, z: z + w * s, s: q * s * 1.2 }); }
  });
  v.en({ x: o.x - 0.8, y: o.y + 0.1, z: o.z - 1.2, ry: 0.24, s: 1.28 }, () => v.caja(1.24, 0.94, 0.1, '#ffcf7a', { x: 1.2, y: 1.7, z: 1.97 }));
  ha.push([o.x + 0.6, o.y + 1.9, o.z + 1.6, 4]); b.push([o.x - 5.4, o.y - 0.4, o.z + 0.4, 9.6, 1.25, '#f7931a']);
}
/** El millón: un rancho de palma en la punta de la segunda rama, con dos hamacas. */
function rancho(m, v, ha, b, o) {
  tablado(m, o, 4.2, { abre: 2.4 });
  m.en({ x: o.x - 0.6, y: o.y + 0.1, z: o.z - 0.4 }, () => {
    for (const [x, z] of [[-2.4, 1.8], [2.4, 1.8], [-2.4, -1.6], [2.4, -1.6]]) m.cil(0.15, 0.18, 3.4, '#7a4f2e', { x, y: 1.7, z, n: 7 });
    for (const [r, h, y, c] of [[3.9, 1.5, 3.7, ['#b07a34', '#d9a94e']], [2.8, 1.5, 4.6, ['#c08a3e', '#e6bd64']], [1.6, 1.5, 5.5, ['#cf9c4a', '#f0cf80']]]) m.pon(tallada(new T.ConeGeometry(r, h, 16, 1, true)), c, { y }).pon(new T.ConeGeometry(r * 0.98, h * 0.4, 16, 1, true), '#8a5f2c', { y: y - h * 0.32 });
    m.esfera(0.24, '#ffce5a', { y: 6.35, n: 8 });
    for (const [z, C] of [[1.8, ['#e8593f', '#ffd35a', '#fff3dc']], [-1.6, ['#2f8fb0', '#fff3dc', '#7cc7c0']]]) {
      const [g, k] = manta(5, 10, (i, j) => { const t = i / 10, s = (j / 4) * 2 - 1, w = 0.72 * Math.sin(Math.PI * t) + 0.05; return [mezcla(-2, 2, t), 1.9 - 1.15 * Math.sin(Math.PI * t) + s * s * 0.34 * Math.sin(Math.PI * t), z + s * w, C[i % 3]]; }); m.pon(g, k); const d = g.clone(); d.setIndex([...g.index.array].reverse()); d.computeVertexNormals(); m.pon(d, k);
      for (const l of [-1, 1]) m.tubo([[l * 2, 1.9, z], [l * 2.4, 2.3, z]], 0.05, '#f3e3b8', { n: 4, tramos: 1 });
    }
  });
  farolito(m, v, ha, o.x - 0.6, o.y + 2.7, o.z + 0.2, 1.3); ha.push([o.x, o.y + 2, o.z + 2, 4]); b.push([o.x - 4.6, o.y - 0.6, o.z - 0.6, 10.4, 1.25, '#f7931a']);
}
/** La cumbre: un nido tejido con ramas, mullido de algodón. */
function llegada(m, v, ha, b, o) {
  tablado(m, o, 3.4, { baranda: false }); const az = semilla(7); m.en({ x: o.x, y: o.y - 1.1, z: o.z, s: 1.42 }, () => {
  for (const [r, y, g, c] of [[3.1, 0.3, 0.42, '#8a5f3a'], [3.3, 0.72, 0.4, '#a5764a'], [3.45, 1.12, 0.38, '#c6935a'], [3.4, 1.5, 0.32, '#dcb26c']]) m.pon(new T.TorusGeometry(r, g, 6, 24), c, { y, rx: Math.PI / 2, sy: 0.86 });
  for (let i = 0; i < 30; i++) { const a = (i / 30) * ARO + az() * 0.2, h = 0.3 + az() * 1.2, u = 0.34 + az() * 0.2; m.tubo([[Math.cos(a) * 3.3, h, Math.sin(a) * 2.9], [Math.cos(a + u) * (3.8 + az() * 0.5), h + 0.5 - az() * 0.7, Math.sin(a + u) * (3.3 + az() * 0.5)]], 0.09, ['#7a4f2e', '#c6935a', '#e3c487'][i % 3], { n: 4, tramos: 1 }); }
  for (let i = 0; i < 9; i++) { const a = az() * ARO, r = az() * 1.8; m.pon(CANTO[1], ['#fffaf0', '#fff1df'][i % 2], { x: Math.cos(a) * r, y: 0.62, z: Math.sin(a) * r * 0.86, s: 1 + az() * 0.4, sy: 0.3 }); } }); // el fondo, mullido con el algodón de la casa
  // El farolito, colgado de una rama seca: el nido va sin techo, para quien llega.
  m.tubo([[o.x - 3.6, o.y + 0.4, o.z - 2.6], [o.x - 4, o.y + 5.2, o.z - 2.6], [o.x - 2.8, o.y + 7, o.z - 2.2], [o.x - 1.4, o.y + 6.9, o.z - 1.8]], 0.2, '#7a4f2e', { n: 6, tramos: 6 });
  farolito(m, v, ha, o.x - 1.5, o.y + 5.8, o.z - 1.8, 1.7); ha.push([o.x, o.y + 1.8, o.z + 1.4, 5]); b.push([o.x - 6.4, o.y - 1.8, o.z - 0.4, 12.6, 1.35, '#ffb43c']);
}
/** Una puerta en el tronco: su marco de corteza, abierta, con luz adentro. */
function puerta(m, v, ha, [x, z, y], ry) { m.en({ x, y, z, ry }, () => { for (const [z, r, g, c] of [[0, 1.9, 0.42, '#8a5f3a'], [-0.6, 2, 0.5, '#7a4f2e'], [-1.3, 2.1, 0.6, '#6e4a2e']]) { m.pon(new T.TorusGeometry(r, g, 7, 18, Math.PI), c, { y: 2.9, z }); for (const l of [-1, 1]) m.cil(g, g * 1.2, 3.2, c, { x: l * r, y: 1.3, z, n: 8 }); } }); farolito(m, v, ha, x + 2.7, y + 3.4, z + 0.8, 1.1); ha.push([x, y + 2, z + 0.4, 3.6]); }
function propio(m, v, ha, b) {
  const az = semilla(37); casaDelAlgodon(m, v, ha, b, rellanos.cabana); rancho(m, v, ha, b, rellanos.torre); for (const t of tramosDe('rama')) andador(m, t, TABLON);
  puerta(m, v, ha, [38.4, 6, 23.9], -0.72); puerta(m, v, ha, [36.6, 1.8, 32.5], -0.82);
  // Entre las dos puertas, por dentro va la escalera: se le ven las ventanas, y de noche, su luz.
  const cara = (x, y) => { let z = 26; while (z > -20 && DEL_TRONCO(x, y, z) > 0.05) z -= 0.1; return z; };
  for (const [x, y, s] of [[43.4, 27, 1.15], [47.6, 30.2, 1.05], [42.6, 34.8, 0.9], [45.8, 38.8, 0.85]]) { const z = cara(x, y), ry = Math.atan2(cara(x - 0.8, y) - cara(x + 0.8, y), 1.6) * 0.8, en = { x, y, z: z + 0.1, ry, s }; m.en(en, () => m.pon(new T.TorusGeometry(1, 0.24, 7, 20), '#7a4f2e', { z: 0.06 }).bloque(0.12, 1.9, 0.12, '#8a5f3a', { z: 0.2, r: 0.03 }).bloque(1.9, 0.12, 0.12, '#8a5f3a', { z: 0.2, r: 0.03 }).bloque(2.2, 0.2, 0.6, '#a5764a', { y: -1.16, z: 0.3, r: 0.05 })); v.en(en, () => v.pon(new T.CylinderGeometry(0.96, 0.96, 0.1, 20), '#ffcf7a', { rx: Math.PI / 2, z: 0.06 })); ha.push([x, y, z + 0.8, 2.6 * s]); }
  asiento(m, rellanos.osos, { arriba: '#8fbf55', tapa: ['#a5cf67', '#86b955'], canto: ['#a98e6c', '#8a6f50', '#c0a684'], pie: ['#8a6f50', '#6f5a42', '#9c805e'], ancho: [5.2, 5] });
  for (const [x, y, z, L] of [[-19, 18.6, 5, 4.4], [-13, 18, 7, 3], [5.6, 18, 6, 3], [15, 18, 5, 3], [21, 29, 3.6, 3.4], [12, 30, 3.4, 4.4], [-5, 38, -5, 6], [-2, 37.6, -4.4, 4], [66, 41, -3.4, 5], [76, 42, -5, 7], [70, 29.6, -6, 5]]) bejuco(m, x, y, z, L, az);
  for (const [x, y, z, k] of [[31, 28.4, 5.4, 0], [24, 29.2, 5.4, 1], [13, 29.6, 5.2, 0], [30, 18.6, 7, 1], [12, 18.2, 7, 0]]) repisaDeHongo(m, x, y, z, 0, 0.8, k);
}
function agüita(G, mr) {
  const quieta = [[rellanos.cabana, 4.4, 7, false], [rellanos.torre, 3.8, 7, false], [rellanos.cumbre, 3.2, 8], [rellanos.osos, 4.6, 8, false]];
  arbol(G, { quieta, caja: [-42, 8.4, -42, 90, 61, 56], acostada: (x, y) => (Math.abs(x - 46) > 16 && y > 16 ? 1 : 0), esDentro: (x, y, z) => paso(-0.9, -2.2, DEL_TRONCO(x, y, z)) });
  G.add(new T.Mesh(remanso(12.6, 13.35, 3.6, 5.4, 3.6), mr));
}
