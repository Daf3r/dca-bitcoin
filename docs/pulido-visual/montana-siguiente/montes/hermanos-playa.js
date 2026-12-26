// ── Lo de los tres en la playa negra del volcán (se cose en enseres-ano.js, solo en `h-volcan`) ──
const DE_LA_PLAYA = {
  /** El volcán de arena: el mismo de la montaña, hecho a mano. `agua`: cuánta lleva ya, de 0 a 1; llena, rebosa por delante. */
  volcanDeArena(agua = 1) {
    const m = new Modelo(), az = semilla(17), n = 26, F = [[1.95, 0], [1.6, 0.16], [1.2, 0.62], [0.86, 1.12], [0.62, 1.46], [0.5, 1.5], [0.42, 1.36], [0.3, 1.12]], P = [], I = [];
    // La boca, más baja por delante, como la de verdad.
    F.forEach(([r, y], j) => { for (let i = 0; i <= n; i++) { const a = (i / n) * 6.2832, q = Math.sin(i * 1.7 + j) * 0.035 * (j < 7 ? 1 : 0), baja = y > 1.3 ? 0.22 * Math.max(0, Math.sin(a)) ** 3 : 0; P.push(Math.cos(a) * (r + q), y - baja + (j === 0 ? -0.12 : 0), Math.sin(a) * (r + q)); } });
    for (let j = 0; j < F.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    m.pon(g, (_x, y) => (y < 0.2 ? '#4a444c' : ['#5d565f', '#675f68', '#554e57'][Math.floor(az() * 3)]));
    // El camino: conchitas que dan la vuelta hasta arriba.
    for (let i = 0; i < 26; i++) { const t = i / 25, a = 2.5 - t * 5.4, r = mezcla(1.72, 0.62, t), y = mezcla(0.1, 1.42, t ** 0.92); m.esfera(0.062, i % 3 ? '#fff3dc' : '#f7c7b0', { x: Math.cos(a) * r, y: y + 0.03, z: Math.sin(a) * r, sy: 0.6, n: 6, m: 4 }); }
    // Los maquilishuats: flores rosadas en su palito, por el borde de atrás. Y la bandera, una hoja.
    for (const [a, h] of [[-0.5, 0.3], [-0.95, 0.38], [-1.4, 0.32], [0.15, 0.28]]) { const x = Math.cos(a) * 0.56, z = Math.sin(a) * 0.56; m.tubo([[x, 1.4, z], [x * 1.05, 1.5 + h, z * 1.05]], 0.022, '#8a6a52', { n: 4, tramos: 1 }); for (let i = 0; i < 4; i++) m.esfera(0.1, i % 2 ? '#f58fbd' : '#ffb3d3', { x: x * 1.05 + Math.cos(i * 1.6) * 0.08, y: 1.54 + h + (i % 2) * 0.05, z: z * 1.05 + Math.sin(i * 1.6) * 0.08, n: 7, m: 5 }); }
    m.tubo([[-0.46, 1.4, -0.28], [-0.48, 2.25, -0.28]], 0.026, '#8a6a52', { n: 5, tramos: 1 }).bloque(0.36, 0.22, 0.03, '#f2a33a', { x: -0.29, y: 2.12, z: -0.28, r: 0.01 });
    if (agua > 0) {
      m.pon(new T.CircleGeometry(0.44, 18).rotateX(-Math.PI / 2), '#38d6cb', { y: mezcla(1.14, 1.31, agua), s: mezcla(0.76, 1, agua) });
      if (agua > 0.6) { // rebosa: dos pocitas y el charco al pie
        m.tubo([[0, 1.3, 0.42], [0.05, 1.12, 0.74], [-0.02, 0.66, 1.12], [0.06, 0.2, 1.52], [0.02, 0.05, 1.9]], (t) => 0.09 + 0.05 * t, (_x, _y, _z, i) => (i % 5 ? '#4fe0d5' : '#c9fbf4'), { n: 6, tramos: 12 });
        for (const [x, y, z, r] of [[0.02, 0.7, 1.12, 0.3], [0.04, 0.03, 2.05, 0.62]]) m.cil(r * 1.12, r * 1.2, 0.12, '#4a444c', { x, y: y - 0.02, z, n: 14 }).pon(new T.CircleGeometry(r, 14).rotateX(-Math.PI / 2), '#38d6cb', { x, y: y + 0.05, z });
      }
    }
    return arma(m);
  },
  /** La cubetita, como la lleva el chiquitín: por delante, con las dos manos. En medidas de oso. */
  cubetaTres(c = '#e0493c') {
    const m = new Modelo();
    m.en({ x: -14.5, y: -2, z: 2 }, () => { m.torno([[0, -13], [9, -13], [13, 9], [14, 10], [13.4, 11.4], [12, 10], [11.6, 4]], c, { n: 16 }).pon(new T.CircleGeometry(11.7, 16).rotateX(-Math.PI / 2), '#38d6cb', { y: 5.5 }).torno([[10.4, -3], [11.4, -2], [11.6, 0.6], [11, 1.4]], '#fff3dc', { n: 16 });
    m.tubo([[-13, 9, 0], [-9, 19, 5], [0, 23, 7], [9, 19, 5], [13, 9, 0]], 0.9, '#fff3dc', { n: 5, tramos: 10 }); });
    return enCapa(arma(m));
  },
  /** Las huellas en la arena, de la orilla al volcán: [[x, z, giro], …], con la altura ya puesta. */
  huellas(l = [], alto = () => 0) { const m = new Modelo(); l.forEach(([x, y, z, g], i) => { const s = i % 2 ? 1 : -1, dx = Math.cos(g) * 0.17 * s, dz = -Math.sin(g) * 0.17 * s; m.pon(new T.CircleGeometry(0.17, 9).rotateX(-Math.PI / 2), '#2f2a31', { x: x + dx, y: y + 0.03, z: z + dz, sz: 1.35, ry: g }); }); void alto; return arma(m); },
};
