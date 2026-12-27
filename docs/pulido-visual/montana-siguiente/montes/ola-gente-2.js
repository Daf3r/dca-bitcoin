// ── La otra mitad de la gente del puerto helado (boceto 56). Este texto entra en osos.js, detrás de ola-gente.js, y usa sus mismos paños y colores. ──
/** Lo que se lleva en la mano. En una fiesta (`calafate~libre`) va al hueso que se guarda, para que las manos queden libres. */
const LIBRE_ = { si: false }, enMano_ = (h) => (LIBRE_.si ? SUELTO : h);
const GI = { ciruela: '#7d5a92', ciruela2: '#5b3f6e', brea: '#33323a', brea2: '#22212a', petroleo: '#2f6f9a', petroleo2: '#225275', vino: '#963a4c', vino2: '#6e2737', lona: '#f3e2bd', lona2: '#e0c794', luz: '#ffdc8a', hierro: '#4a5560', hielo: '#8fdce0', hielo2: '#c9f3f1', madera: '#a8703f' };
/** Una cinta o un cinto que abraza el cuerpo a la altura `y`, sin separarse. */
const cinta_ = (m, y, h, c, mas) => m.torno([[anchoTorso(y) - 1, y - h / 2 - 0.3], [anchoTorso(y - h / 2) + mas, y - h / 2], [anchoTorso(y) + mas + 0.8, y], [anchoTorso(y + h / 2) + mas, y + h / 2], [anchoTorso(y) - 1, y + h / 2 + 0.3]], c, { sz: FONDO + 0.02, n: 34 });
/** Un delantal: el pechero, la falda y su cinta atrás. */
const delantal = (m, c, canto, { alto = 40, bajo = 9, w = 0.92 } = {}) => {
  pano(m, -w, w, () => 28, () => bajo, 2.7, c, 26, 8); pano(m, -0.5, 0.5, () => alto, () => 26, 1.9, c, 16, 5);
  cinta_(m, 28, 3.2, canto, 3);
  for (const s of [-1, 1]) correa(m, [[s * 0.44, alto - 1.4], [s * 0.62, 46], [s * 1.3, 50.4], [s * 2.2, 48]], 1.3, canto, 0.7);
};
/** El suroeste: el sombrero de hule de los puertos, corto al frente y largo por la nuca, para que el agua no baje por el cuello. */
function suroeste(m, c, forro) {
  m.hueso = CABEZA;
  m.en({ y: 83, z: -1, rx: -0.12 }, () => {
    m.torno([[26, -1.4], [28.6, 0], [28, 6], [25.4, 12], [19, 17.6], [10, 20.6], [0, 21.4]], c, { sz: 0.94, n: 36 });
    m.pon(sabana(44, 7, (u, v) => { const a = u * 6.2832, at = 0.5 - 0.5 * Math.cos(a), r = 27.4 + v * mezcla(8, 17, at ** 1.6); return [Math.sin(a) * r, 0.6 - v ** 1.5 * mezcla(-1.6, 9.5, at ** 1.4), Math.cos(a) * r * 0.94]; }), c);
    m.pon(sabana(44, 5, (u, v) => { const a = -u * 6.2832, at = 0.5 - 0.5 * Math.cos(a), r = 27 + v * mezcla(7.8, 16.8, at ** 1.6); return [Math.sin(a) * r, -0.4 - v ** 1.5 * mezcla(-1.6, 9.5, at ** 1.4), Math.cos(a) * r * 0.94]; }), forro);
    for (const a of [0.8, 2.36, 3.93, 5.5]) m.sin(() => m.tubo([[Math.sin(a) * 27.8, 5, Math.cos(a) * 26], [Math.sin(a) * 19, 17.8, Math.cos(a) * 17.8], [0, 21.8, 0]], 0.55, forro, { n: 5, tramos: 10 }));
  });
}
Object.assign(VESTIR, {
  /** Quien cose las velas: boina de lana, delantal de lona con carretes, y un paño de vela sobre las patas, con la aguja a media puntada. */
  velera(m) {
    base(m, { orejas: 'lado', pestanas: true, cejas: '#d2ab8c', pantalon: GI.ciruela2, bota: GH.cuero2, brazos: [{ manga: GI.ciruela, puno: GH.crema, codo: [-28, 32, 9], mano: [-17, 29.6, 29], dedos: [0.86, -0.25, 0.4], palma: [0.1, -0.6, -0.8], cierra: 0.5 }, { manga: GI.ciruela, puno: GH.crema, codo: [30, 35, 10], mano: [18, 37.6, 32], dedos: [-0.72, -0.2, 0.62], palma: [-0.3, -0.7, -0.5], cierra: 0.62 }] }, () => {
      prenda(m, GI.ciruela, 12.6, { borde: GI.ciruela2 }); m.torno([[13, 45], [21, 44.6], [23, 47.6], [21.4, 50.6], [15, 51]], GH.crema, { sz: 0.96, n: 30 });
      delantal(m, GI.lona, GH.cuero, { alto: 41, bajo: 8 });
      // Los carretes de hilo, en la cinta.
      for (const [a, c] of [[-0.95, GH.teja], [-1.2, GH.mar], [1.05, GH.mostaza]]) { const p = enRopa(a, 24.4, 3.6); m.cil(2.5, 2.5, 5.4, c, { x: p[0], y: p[1], z: p[2], n: 12 }); for (const d of [-3, 3]) m.cil(3.1, 3.1, 0.9, GI.madera, { x: p[0], y: p[1] + d, z: p[2], n: 12 }); }
      // La vela: cae de las dos manos en pliegues, con un remiendo rojo, y el hilo que sube hasta la aguja.
      m.hueso = SUELTO;
      const cae = (u, v) => { const x = mezcla(-22, 20, u), p = Math.sin(u * 15 + 0.6) * (0.5 + 2.3 * v ** 0.8), pie = paso(0.72, 1, v); return [x * (1 + 0.34 * v) + 9 * v * v, Math.max(0.5 + 0.5 * Math.sin(u * 9) ** 2, mezcla(31.5 - 4.4 * Math.sin(Math.PI * u), -7, v)), 28.4 + 3.6 * Math.sin(Math.PI * u) + p + 4 * v + 13 * pie]; };
      m.pon(sabana(40, 16, (u, v) => cae(u, v)), GI.lona).pon(sabana(30, 10, (u, v) => { const [x, y, z] = cae(1 - u, v); return [x, y - 0.1, z - 0.8]; }), GI.lona2);
      m.pon(sabana(14, 8, (u, v) => { const [x, y, z] = cae(0.32 + 0.3 * u, 0.2 + 0.34 * v); return [x, y, z + 0.8]; }), GH.teja); m.tubo(Array.from({ length: 13 }, (_, i) => { const [x, y, z] = cae(i / 12, 0.01); return [x, y + 0.4, z]; }), 1, GH.soga, { n: 6, tramos: 26 });
      m.sin(() => { for (let i = 0; i < 6; i++) for (const s of [0, 1]) { const [x, y, z] = cae(0.31 + 0.32 * s, 0.23 + i * 0.055); m.esfera(1, GH.crema, { x, y, z: z + 1.5, sx: 1.5, sy: 0.5, sz: 0.5, n: 5 }); } });
      m.hueso = enMano_(MANO_D); m.tubo([[21, 40.6, 32], [13.4, 34.4, 38]], (t) => 0.95 - 0.55 * t, '#cfd8df', { n: 7, tramos: 4 }); m.sin(() => m.tubo([[21, 40.6, 32], [25, 47, 34], [20, 45, 38], [9, 34, 36.6], [4, 27, 34.4]], 0.45, GH.teja, { n: 4, tramos: 18 })); m.hueso = CUERPO;
    });
    m.hueso = CABEZA; m.en({ y: 82, z: -1.4, rx: -0.12, rz: -0.13 }, () => m.torno([[26.6, -2], [29.8, -0.8], [30, 3], [28.4, 4.4]], GH.crema, { sz: 0.93, n: 40 }).torno([[28.2, 3], [31.4, 4.4], [34, 7], [35.2, 10.4], [34.4, 14], [31.4, 17.4], [26, 20.2], [18, 22.4], [8, 23.6], [0, 23.8]], GI.ciruela, { sz: 0.94, n: 48 }).tubo([[0, 23, 0], [1, 27, 0]], 1.5, GI.ciruela2, { n: 8, tramos: 3 }));
  },
  /** Quien calafatea: overol negro de brea, camisa mostaza, gorra de cuero sin visera, el mazo de calafate y el hierro en la otra mano; al cinto, la madeja de estopa. */
  calafate(m) {
    base(m, { orejas: 'ala', bigote: true, cejas: '#6b4a3a', pantalon: GI.brea, bota: GH.cuero, suela: GI.brea2, brazos: [{ manga: GH.mostaza, puno: GH.cuero2, codo: [-29, 32, 8], agarra: { p: [-24.5, 28, 24], eje: [0.3, -0.75, 0.6] } }, { manga: GH.mostaza, puno: GH.cuero2, codo: [31, 37, 4], agarra: { p: [35, 40, 21], eje: [0.14, 0.9, 0.42] } }] }, () => {
      prenda(m, GH.mostaza, 22); peto(m, GI.brea, { alto: 41 }); pano(m, -0.36, 0.36, () => 25, () => 16, 3.2, GH.cuero, 12, 5);
      cinta_(m, 20, 4.4, GH.cuero2, 3);
      // La estopa: una madeja peluda, colgada de la faja.
      for (let k = 0; k < 4; k++) m.tubo(Array.from({ length: 19 }, (_, i) => { const a = (i / 18) * 6.2832, p = enRopa(-1.35, 15 + 6.4 * Math.cos(a), 4.6 + k * 0.5); return [p[0], p[1], p[2] + (5.2 - k * 0.5) * Math.sin(a) + (k - 1.5)]; }), 1.7, k % 2 ? '#d9b981' : '#c39d62', { n: 6, tramos: 26 });
      m.hueso = enMano_(MANO_D); m.tubo([[33.2, 29, 15.8], [35, 40, 21], [37.6, 56, 28.4]], 1.7, GI.madera, { n: 8, tramos: 8 }); m.en({ x: 37.8, y: 57.4, z: 29, rx: 0.42, rz: -0.14 }, () => { m.cil(4.8, 4.8, 25, GH.cuero, { rx: Math.PI / 2, n: 16 }); for (const z of [-11, -5.4, 5.4, 11]) m.cil(5.3, 5.3, 2, ORO, { z, rx: Math.PI / 2, n: 16 }); });
      m.hueso = enMano_(MANO_I); m.tubo([[-27, 34.5, 18.8], [-24.5, 28, 24], [-20.6, 18, 32]], (t) => 1.6 - 0.2 * t, GI.hierro, { n: 8, tramos: 6 }).cil(3, 3, 1.8, GI.hierro, { x: -27.2, y: 35, z: 18.4, rx: 0.7, n: 12 }); m.en({ x: -20, y: 16.4, z: 33.2, rx: -0.68, ry: -0.3 }, () => m.bloque(8, 6, 1.6, '#7b8892', { r: 0.5 })); m.hueso = CUERPO;
    });
    m.hueso = CABEZA; bigote(m, '#8a5a3c', 1.02);
    m.en({ y: 82.6, z: -1, rx: -0.12 }, () => { m.torno([[26.6, -1], [29, 1], [28.6, 7], [26.6, 12.4], [22.8, 16.8], [16.6, 20.2], [8.6, 22.2], [0, 22.8]], GH.cuero, { sz: 0.93, n: 44 }).torno([[27, -2.8], [31.2, -1.8], [32, 1.2], [31.2, 4.4], [28, 5]], GH.cuero2, { sz: 0.93, n: 42 }).esfera(1, GH.cuero2, { y: 23, sx: 3, sy: 1.6, sz: 3, n: 12 }); for (const a of [0.5, 1.55, 2.6, 3.64, 4.7, 5.74]) m.sin(() => m.tubo([[Math.sin(a) * 28.8, 6, Math.cos(a) * 26.8], [Math.sin(a) * 23, 17, Math.cos(a) * 21.4], [Math.sin(a) * 12, 21.8, Math.cos(a) * 11.2], [0, 23, 0]], 0.5, GH.cuero2, { n: 5, tramos: 8 })); });
  },
  /** Quien cuida las boyas y las enciende al caer la tarde: abrigo de hule pintado como una boya, suroeste y un farol de latón. */
  boyera(m) {
    const B = { manga: GH.teja, puno: GH.crema };
    base(m, { orejas: 'ala', pestanas: true, boca: 'abierta', cejas: '#d2ab8c', pantalon: GH.noche, bota: GH.mostaza2, brazos: [B, { ...B, codo: [29, 36, 7], agarra: { p: [30, 38, 24], eje: [0.05, 0.3, 0.95] } }] }, () => {
      prenda(m, GH.teja, 10.4, { borde: GH.teja2 }); m.torno([[20, 21.4], [27, 22], [26.4, 33.6], [18, 34]], GH.crema, { sz: 0.985, n: 36 });
      m.sin(() => m.tubo([enRopa(0, 12, 0.7), enRopa(0, 22, 1.6), enRopa(0, 34, 1.6), enRopa(0, 47, 0.4)], 0.8, GH.teja2, { n: 5, tramos: 12 })); for (const y of [16, 27.6, 40]) boton(m, 4.2, y, 1.9, ORO, 1.4);
      m.torno([[13, 45.4], [21.4, 45], [23.8, 48.6], [22, 51.6], [16, 52]], GH.teja2, { sz: 0.96, n: 30 });
      // El farol: la argolla en la mano, el vidrio encendido y su jaula de latón.
      m.hueso = enMano_(MANO_D); m.en({ x: 30, y: 38, z: 25 }, () => { m.torno([[5.2, -0.7], [6, 0], [5.2, 0.7]], ORO, { y: -5.4, rx: Math.PI / 2, n: 18 }); m.torno([[0, -10.6], [3.4, -11], [8.4, -14.6], [9, -16.2], [0, -16.6]], ORO, { n: 20 }).torno([[0, -31], [7, -30.8], [7.4, -23], [6.6, -16.4], [0, -16]], GI.luz, { n: 18 }).torno([[0, -35.4], [9.4, -35.2], [9.6, -32], [7.4, -30.6], [0, -30.6]], ORO, { n: 20 }); for (let i = 0; i < 4; i++) { const a = 0.785 + i * 1.5708; m.tubo([[Math.sin(a) * 8.4, -16, Math.cos(a) * 8.4], [Math.sin(a) * 8.7, -24, Math.cos(a) * 8.7], [Math.sin(a) * 8.4, -31.6, Math.cos(a) * 8.4]], 0.7, GH.mostaza2, { n: 5, tramos: 6 }); } }); m.hueso = CUERPO;
      // La punta de repuesto y la mecha, en un tubo de cuero a la espalda.
      m.en({ x: 4, y: 30, z: -25, rz: 0.5 }, () => m.cil(4, 4, 34, GH.cuero, { n: 14 }).cil(4.5, 4.5, 3, GH.cuero2, { y: 15, n: 14 }).cil(4.5, 4.5, 3, GH.cuero2, { y: -12, n: 14 }).cil(1.3, 1.3, 14, GI.madera, { y: 23, n: 8 }).esfera(2.4, GH.crema, { y: 30, n: 10 })); correa(m, [[-0.75, 48], [-0.2, 38], [0.5, 26], [1.4, 18], [2.6, 20]], 1.2, GH.cuero2, 1.7);
    });
    suroeste(m, GH.teja, GH.teja2);
  },
  /** Quien corta el hielo: suéter de ochos, chaleco de cuero con borrego, orejeras y un bloque turquesa agarrado con las tenazas. */
  hielera(m) {
    base(m, { orejas: 'lado', cejas: '#a9a2b4', boca: 'abierta', pantalon: GI.brea, bota: GH.cuero, brazos: [-1, 1].map((l) => ({ manga: GI.petroleo, puno: GI.petroleo2, codo: [28 * l, 33, 8], agarra: { p: [13.4 * l, 34.6, 30], eje: [l * 0.9, 0.25, 0.1] } })) }, () => {
      prenda(m, GI.petroleo, 12.4, { borde: GI.petroleo2 }); m.sin(() => { for (const a of [-0.3, 0, 0.3]) for (let i = 0; i < 9; i++) { const p = enRopa(a + (i % 2 ? 0.045 : -0.045), 15 + i * 3.7, 0.5); m.esfera(1, '#4488b5', { x: p[0], y: p[1], z: p[2], sx: 2.1, sy: 2.5, sz: 1.1, rz: i % 2 ? 0.6 : -0.6, n: 7 }); } });
      saco(m, GH.cuero, { abre: 0.62, y0: 13.6, escote: 34, filo: GH.borra }); m.torno([[14, 46], [22, 45.4], [24.6, 48.8], [22.4, 52], [16, 52.4]], GH.borra, { sz: 0.96, n: 30 });
      // Las tenazas y su bloque: dos brazos de hierro que muerden por los lados.
      m.hueso = SUELTO; for (const l of [-1, 1]) m.tubo([[-10 * l, 35.6, 30], [-2 * l, 33.4, 30.6], [5 * l, 29.4, 31], [12.4 * l, 23, 31.4], [12.2 * l, 17, 31.4], [9.4 * l, 14.6, 31.4]], 1.25, GI.hierro, { n: 7, tramos: 22 }); m.esfera(2.1, ORO, { y: 32.6, z: 31.2, sz: 0.8, n: 12 });
      m.bloque(20, 19, 16, GI.hielo, { y: 14.4, z: 31.6, r: 1.6 }); m.sin(() => m.bloque(15, 2.2, 0.8, GI.hielo2, { y: 20.4, z: 39.8, r: 0.3 }).bloque(2.2, 9, 0.8, GI.hielo2, { x: -6.6, y: 14, z: 39.8, r: 0.3 }).esfera(1.2, GI.hielo2, { x: 4, y: 12, z: 39.8, n: 7 }).esfera(0.8, GI.hielo2, { x: 6.4, y: 15.4, z: 39.8, n: 7 })); m.hueso = CUERPO;
    });
    // Las orejeras: el arco por encima de la cabeza y dos borlas de lana, una a cada lado.
    m.hueso = CABEZA; m.tubo([[-33.6, 72, 0], [-31.6, 86, -1], [-21, 99.6, -2], [0, 105.6, -2.4], [21, 99.6, -2], [31.6, 86, -1], [33.6, 72, 0]], 2, GI.petroleo2, { n: 8, tramos: 36 }); for (const l of [-1, 1]) { m.esfera(1, GH.teja, { x: 34 * l, y: 68, z: 1, sx: 6.6, sy: 10.6, sz: 10.6, n: 18 }); borra(m, 13, 2.8, (a) => [33 * l, 68 + 9.6 * Math.cos(a), 1 + 9.6 * Math.sin(a)]); }
  },
  /** Quien hace el caldo de pescado en la cocina del barco: abrigo acolchado, delantal, pañoleta de lunares y el cucharón. */
  caldera(m) {
    base(m, { orejas: 'lado', pestanas: true, cejas: '#a9a2b4', pantalon: GI.vino2, bota: GH.mar2, brazos: [{ manga: GI.vino, puno: GH.crema, codo: [-29, 32, 8], mano: [-17.4, 27.6, 27], dedos: [0.75, 0.1, 0.6], palma: [0.2, 0.96, 0], cierra: 0.3 }, { manga: GI.vino, puno: GH.crema, codo: [30, 36, 5], agarra: { p: [31, 42, 21], eje: [0.05, 0.95, 0.3] } }] }, () => {
      prenda(m, GI.vino, 11.4, { borde: GI.vino2 }); m.sin(() => { for (const y of [18, 25, 32, 39]) m.torno([[anchoTorso(y) + 1.4, y - 0.7], [anchoTorso(y) + 2.2, y], [anchoTorso(y) + 1.4, y + 0.7]], GI.vino2, { sz: FONDO + 0.02, n: 30 }); });
      delantal(m, GH.crema, GH.mar, { alto: 40, bajo: 9 }); m.sin(() => { const p = enRopa(0, 18, 3.3), s = new T.Shape(); s.moveTo(6, 0); s.quadraticCurveTo(1.5, 4.6, -4, 0.8); s.lineTo(-7.6, 3.4); s.lineTo(-7.6, -3.4); s.lineTo(-4, -0.8); s.quadraticCurveTo(1.5, -4.6, 6, 0); m.placa(s, 0.7, GH.mar, { x: p[0], y: p[1], z: p[2], bisel: 0.2, curva: 8 }); });
      // El tazón, con el caldo a la vista, y el cucharón.
      m.hueso = enMano_(MANO_I); m.torno([[0, 28.6], [5, 28.6], [6, 30], [10.2, 35.4], [10.8, 38.6], [9.8, 38.8], [8.8, 36], [0, 35.8]], GH.mar, { x: -10.6, z: 30, n: 26 }).cil(9.4, 9.4, 0.8, '#f0b04e', { x: -10.6, y: 37, z: 30, n: 22 }); m.sin(() => { for (const [x, z, c] of [[-13.6, 32, '#e8674a'], [-8, 28, '#9cc65a'], [-7.6, 33, '#fff1d8'], [-13, 27, '#fff1d8']]) m.esfera(1, c, { x, y: 37.6, z, sx: 1.7, sy: 0.8, sz: 1.5, n: 7 }); });
      m.hueso = enMano_(MANO_D); m.tubo([[31.6, 28, 16.6], [31, 42, 21], [31, 60, 26.6], [30.6, 66, 29.6]], 1.35, GI.hierro, { n: 8, tramos: 14 }).torno([[0, -5.6], [5, -4.6], [7.6, -0.6], [7.8, 2], [6.8, 2], [5.6, -1.6], [0, -2.6]], '#7b8892', { x: 30.6, y: 66.4, z: 35.4, n: 20 }); m.hueso = CUERPO;
    });
    m.hueso = CABEZA; m.en({ y: 82.4, z: -1, rx: -0.14 }, () => { m.torno([[27.2, -2], [29.2, -0.6], [29, 5], [27, 11], [22.8, 16], [16, 19.8], [8, 21.8], [0, 22.4]], GH.mar, { sz: 0.93, n: 44 }).torno([[27.6, -3.2], [30.8, -2], [31, 1.4], [29, 3.2]], GH.mar2, { sz: 0.93, n: 40 }); m.sin(() => { for (const [y, r, n, d] of [[7.4, 28.4, 11, 0], [13.6, 25.2, 9, 0.35], [18.6, 18.4, 6, 0]]) for (let i = 0; i < n; i++) { const a = d + (i / n) * 6.2832; m.esfera(1.5, GH.crema, { x: Math.sin(a) * r, y, z: Math.cos(a) * r * 0.93, n: 8 }); } }); });
    m.en({ y: 77, z: -28.6 }, () => { m.esfera(3.8, GH.mar, { n: 12 }); for (const l of [-1, 1]) m.esfera(1, GH.mar, { x: 6 * l, y: -8, z: -1, sx: 4.6, sy: 10, sz: 1.8, rz: 0.45 * l, n: 12 }); });
  },
  /** El grumete: patina sobre el hielo con una vela en la mano y deja que el viento lo lleve. Gorro largo de rayas, con la borla que le cae por la espalda. */
  grumete(m) {
    const R = { rayas: [GH.crema, GH.mar], vueltas: 3, manga: GH.crema, largo: 0.62 };
    base(m, { boca: 'diente', orejas: 'lado', pantalon: GH.mostaza, bota: GH.teja, suela: '#7b8892', cejas: '#d2ab8c', brazos: [R, { ...R, codo: [28, 35, 7], agarra: { p: [36, 40, 18], eje: [0, 1, 0] } }] }, () => {
      rayada(m, [GH.crema, GH.mar], 4); saco(m, GH.noche, { abre: 0.5, y0: 14, escote: 37, filo: ORO }); bufandaDeLana(m, GH.teja, GH.crema, -1);
      m.hueso = enMano_(MANO_D); m.tubo([[36, -1, 18], [36, 40, 18], [36, 104, 18]], (t) => 1.9 - 0.5 * t, GI.madera, { n: 8, tramos: 8 }).esfera(2.8, ORO, { x: 36, y: 105.6, z: 18, n: 10 }).tubo([[36, 22, 18], [57, 20.6, 9], [77, 20, -1]], 1.2, GI.madera, { n: 7, tramos: 10 });
      const vela = (u, v) => { const w = 1 - u; return [36 + 41 * w * v, mezcla(20.6, 101, u), 18 - 19 * w * v - 7.5 * Math.sin(Math.PI * v) * w]; };
      for (const [a, b, c, d] of [[0, 0.24, GH.crema, GI.lona2], [0.24, 0.37, GH.teja, GH.teja2], [0.37, 0.5, GH.crema, GI.lona2], [0.5, 0.63, GH.teja, GH.teja2], [0.63, 0.99, GH.crema, GI.lona2]]) m.pon(sabana(3, 8, (u, v) => vela(mezcla(a, b, u), v)), c).pon(sabana(3, 8, (u, v) => { const [x, y, z] = vela(mezcla(a, b, u), 1 - v); return [x, y, z - 0.6]; }), d); m.hueso = CUERPO;
    });
    // Las cuchillas de los patines, debajo de cada bota.
    for (const l of [-1, 1]) { m.hueso = l < 0 ? PIE_I : PIE_D; m.bloque(1.6, 2.6, 27, '#8d9aa5', { x: 11.4 * l, y: -1.6, z: 3.4, r: 0.6 }).tubo([[11.4 * l, -1.8, 16.4], [11.4 * l, -0.8, 19.6], [11.4 * l, 2.4, 20.6]], 0.8, '#8d9aa5', { n: 6, tramos: 8 }); }
    m.hueso = CABEZA; m.en({ y: 82.4, z: -1, rx: -0.12 }, () => { m.torno([[26.8, -2.4], [30.4, -1.2], [30.6, 3.4], [28.6, 4.6]], GH.crema, { sz: 0.93, n: 36 }); m.torno([[28.6, 3.4], [28.4, 7], [26, 12.6]], GH.teja, { sz: 0.93, n: 34 }).torno([[26, 12.6], [20.4, 18.2], [16.6, 20.6]], GH.crema, { sz: 0.93, n: 34 }).torno([[16.6, 20.6], [10, 23.4], [0, 24]], GH.teja, { sz: 0.93, n: 30 }); });
    [[-1, 104, -7, 12, 0], [-5, 104, -17, 10.6, 1], [-10, 99, -26, 9.2, 0], [-14.6, 91, -32.6, 7.8, 1], [-17.6, 82, -36, 6.4, 0]].forEach(([x, y, z, r, k]) => m.esfera(r, k ? GH.crema : GH.teja, { x, y, z, n: 14 })); m.esfera(5.6, GH.mostaza, { x: -19.4, y: 73.6, z: -37.4, n: 14 });
  },
});
