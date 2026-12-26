// Las piezas de la ceiba hueca: la casa del tronco caído, el corazón hueco con su ojo de agua, los nidos y la flor.
const { hueco, G: GAMBAS } = SUYO;
/** 100 mil: una rama que cayó hace años, vuelta casa. */
function casaDelTronco(m, v, ha, b, o) {
  m.en({ x: o.x, y: o.y - 0.1, z: o.z - 0.6, ry: 0.34 }, () => {
    m.pon(new T.CylinderGeometry(3.1, 3.4, 7.4, 22, 1, true), (_x, y) => (y > 1.4 ? '#6f9a3f' : '#a98e6c'), { y: 2.5, z: -2.6, rx: Math.PI / 2, ry: 0 });
    m.pon(new T.TorusGeometry(3.06, 0.42, 7, 26), '#8a6f50', { y: 2.5, z: 1.1 }).pon(new T.CylinderGeometry(2.86, 2.86, 0.3, 26), ['#c99a5c', '#f0cf94'], { y: 2.5, z: 0.86, rx: Math.PI / 2 });
    for (const r of [1.1, 1.9, 2.55]) m.pon(new T.TorusGeometry(r, 0.05, 4, 24), '#a8733f', { y: 2.5, z: 1.03 });
    m.pon(new T.CylinderGeometry(1.12, 1.12, 0.3, 20), '#6e4026', { y: 1.8, z: 1.05, rx: Math.PI / 2 }).bloque(2.24, 1.8, 0.3, '#6e4026', { y: 0.9, z: 1.05, r: 0.04 }).pon(new T.CylinderGeometry(0.9, 0.9, 0.3, 20), '#2f8a72', { y: 1.8, z: 1.14, rx: Math.PI / 2 }).bloque(1.8, 1.76, 0.3, '#2f8a72', { y: 0.92, z: 1.14, r: 0.04 }).esfera(0.12, '#ffce5a', { x: 0.55, y: 1.4, z: 1.36, n: 8 });
    for (const x of [-1.95, 1.95]) m.pon(new T.TorusGeometry(0.5, 0.13, 6, 16), '#6e4026', { x, y: 2.7, z: 1.08 });
    m.bloque(3.2, 0.24, 1.2, '#c78f52', { y: 0.12, z: 1.9, r: 0.05 }); for (const [x, s] of [[-2.4, 1], [2.5, 0.8]]) m.cil(0.4 * s, 0.3 * s, 0.6 * s, '#c96f45', { x, y: 0.4, z: 1.9, n: 10 }).esfera(0.5 * s, ['#4f9a48', '#ff9fca'], { x, y: 0.95, z: 1.9, n: 9 });
    // Un retoño que le nació encima.
    m.tubo([[-0.6, 5.4, -1.4], [-0.9, 6.6, -1.3], [-0.5, 7.6, -1.2]], 0.16, '#8a6f50', { n: 6, tramos: 4 }).pon(CANTO[1], '#6fb352', { x: -0.4, y: 8, z: -1.2, sx: 1.3, sy: 0.9, sz: 1.2 }).pon(CANTO[2], '#93c766', { x: -1.2, y: 7.4, z: -1, sx: 0.8, sy: 0.6, sz: 0.8 });
  });
  v.en({ x: o.x, y: o.y - 0.1, z: o.z - 0.6, ry: 0.34 }, () => { for (const x of [-1.95, 1.95]) v.pon(new T.CylinderGeometry(0.46, 0.46, 0.1, 16), '#ffcf7a', { x, y: 2.7, z: 1.06, rx: Math.PI / 2 }); v.pon(new T.CylinderGeometry(0.3, 0.3, 0.1, 14), '#ffcf7a', { y: 2, z: 1.32, rx: Math.PI / 2 }); });
  ha.push([o.x + 0.4, o.y + 2.4, o.z + 1.4, 4.6]); b.push([o.x - 4.4, o.y, o.z + 0.2, 12.4, 1.25, '#f7931a']);
}
function llegada(m, v, ha, b, o) {
  tablado(m, o, 3.4); b.push([o.x + 6.4, o.y - 0.4, o.z - 1.6, 9.8, 1.35, '#ffb43c']); m.tubo([[o.x + 1, o.y - 2.4, o.z - 1.6], [o.x + 4.6, o.y - 1.6, o.z - 1.6], [o.x + 6.4, o.y - 0.2, o.z - 1.6]], 0.3, CASTANO[0], { n: 7, tramos: 2 });
  m.pon(new T.CylinderGeometry(0.9, 1.3, 0.9, 12), ['#4f8a3c', '#86b955'], { x: o.x + 1.2, y: o.y + 0.5, z: o.z - 0.8 }); for (let i = 0; i < 5; i++) { const a = (i / 5) * ARO + 0.9; m.pon(CANTO[i % 4], '#6fa648', { x: o.x + 1.2 + Math.cos(a) * 1.2, y: o.y + 0.7, z: o.z - 0.8 + Math.sin(a) * 1.1, sx: 0.8, sy: 0.24, sz: 0.5, ry: -a }); }
  ha.push([o.x + 1.2, o.y + 3, o.z + 0.4, 8]);
}
function propio(m, v, ha, b) {
  const az = semilla(37), o = rellanos.torre;
  casaDelTronco(m, v, ha, b, rellanos.cabana); for (const t of tramosDe('rama')) andador(m, t, TABLON);
  // Los hongos que sostienen el camino por fuera del tronco.
  let s = 0; camino.forEach((c, i) => { if (c.que !== 'rama' || i % 1) return; s += i ? c.p.distanceTo(camino[i - 1].p) : 0; if (s < 4.2 || c.p.y < 32 || c.p.x > 45 || c.p.x < 11 || c.p.z < 2) return; s = 0; const l = c.w.z >= 0 ? 1 : -1; repisaDeHongo(m, c.p.x + c.w.x * l * 0.4, c.p.y - 1.3, c.p.z + c.w.z * l * 0.4, Math.atan2(c.w.x * l, c.w.z * l), 0.95 + az() * 0.3, i); });
  // El corazón: farolitos que bajan de la bóveda y otros junto al camino.
  for (const [x, y, z, e] of [[24.6, 34.4, -5, 1.5], [32.2, 33.4, -5.4, 1.5], [28.4, 36.8, 5, 1.8]]) { m.cil(0.04, 0.04, 6, '#6e4a2e', { x, y: y + 4, z, n: 4, abierto: true }); farolito(m, v, ha, x, y, z, e); }
  // El millón: los nidos, colgados de la rama grande.
  tablado(m, o, 2.7); nido(m, v, ha, 62.6, 34.6, 1.6, 0.4, 1.3, { gira: -0.1 }); nido(m, v, ha, 69.6, 35.4, 0.6, 2.6, 1.16, { gira: -0.25, C: ['#8f6a3c', '#c99a58'] }); nido(m, v, ha, 75.6, 34.6, -1.4, 0.4, 0.98, { gira: -0.35 });
  b.push([o.x + 4, o.y - 0.8, o.z - 0.8, 11.8, 1.25, '#f7931a']); ha.push([o.x, o.y + 1.6, o.z + 1, 3]);
  asiento(m, rellanos.osos, { arriba: '#8fbf55', tapa: ['#a5cf67', '#86b955'], canto: ['#a98e6c', '#8a6f50', '#c0a684'], pie: ['#8a6f50', '#6f5a42', '#9c805e'], ancho: [5.2, 5] });
  for (const [x, y, z, L] of [[-13, 37, -3, 6], [-9.4, 37.6, -1, 4.2], [-5, 38.2, 0, 7], [40.6, 37, 3, 3.4], [79.4, 33.4, -2.4, 6], [83, 33.6, -3, 4], [2, 37.4, 1, 5]]) bejuco(m, x, y, z, L, az);
}
function agüita(G, mr) {
  const quieta = [[rellanos.torre, 2.6, 7], [rellanos.cumbre, 3.4, 9], [rellanos.osos, 4.6, 8, false]];
  arbol(G, { quieta, caja: [-36, 8.4, -44, 90, 57.6, 46], acostada: (x, y) => (y > 31 && Math.abs(x - 26) > 15 ? 1 : 0), esDentro: (x, y, z) => tope(0.5 + (0.75 - hueco(x, y, z)) * 0.5), luz: (x, y, z) => mezcla(1, mezcla(0.42, 1, paso(-10, 10, z)), paso(1.3, 0.3, hueco(x, y, z))) });
  const o = rellanos.cumbre; G.add(flor(o.x + 1.6, o.y + 0.7, o.z - 1.4, 6.4)); G.add(new T.Mesh(remanso(28, 13.15, 5, 5.8, 4.6), mr)); void GAMBAS;
}
