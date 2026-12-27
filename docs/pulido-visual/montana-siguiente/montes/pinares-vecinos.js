// ── Los vecinos de oficio, vestidos de los pinares (boceto 56). Este texto entra en osos.js, detrás de pinares-gente-2.js. Hacen lo de siempre (hornear, repartir cartas, tocar, enseñar) con ropa y cosas de aquí; las manos no cambian de sitio, para que sus gestos sigan valiendo. Los tres hermanos no se tocan. ──
const GW = { durazno: '#ef9a72', durazno2: '#c4623f', bambu: '#d9b56a', bambu2: '#b28a42', vino: '#8d3448', vino2: '#65243a', oro: '#e6ad3c', oro2: '#b97f22', cielo: '#6fa3c4', bosque: '#2f6b52', bosque2: '#1f4a39' };
/** Lo que vista `f`, con unos tonos en vez de otros. Se suma a la ropa que ya traiga puesta. */
const conTonosP = (m, M, f) => { const antes = m.tinte, de = (c) => (antes ? antes(M[c] ?? c) : M[c] ?? c); m.tinte = (c) => (typeof c === 'string' ? de(c) : Array.isArray(c) ? c.map(de) : typeof c === 'function' ? (...q) => de(c(...q)) : c); f(m); m.tinte = antes; };
/** Un chaleco acolchado, abierto por delante: sus costuras en rombos y dos cordones que lo cierran. */
const acolchado = (m, c, hilo, filo, y0 = 15) => {
  saco(m, c, { abre: 0.5, y0, escote: 37, filo });
  m.sin(() => { for (const s of [-1, 1]) for (let k = 0; k < 8; k++) m.tubo(Array.from({ length: 9 }, (_, i) => { const u = i / 8, a = 0.72 + ((k + (s > 0 ? u : 1 - u) * 1.6) / 9.6) * 4.84; return enRopa(a, mezcla(y0 + 1.4, 39, u), 1.05); }), 0.5, hilo, { n: 4, tramos: 14 }); });
  for (const y of [23, 31]) { m.tubo([enRopa(-0.5, y, 1.4), enRopa(-0.2, y + 0.6, 2), enRopa(0.2, y + 0.6, 2), enRopa(0.5, y, 1.4)], 0.9, filo, { n: 6, tramos: 12 }); const p = enRopa(0, y + 0.6, 2.4); m.esfera(1.9, filo, { x: p[0], y: p[1], z: p[2], sz: 0.7, n: 10 }); }
};
const ABUELA_DE_SIEMPRE = VESTIR.abuela;
Object.assign(TELA, { panadera: [GW.durazno, GW.durazno2], abuela: [GP.musgo, '#5f7a37'], maestra: [GP.indigo, GP.indigo2], osezna: [GP.laca, GP.laca2], osezno: [GP.jade, GP.jade2], cartero: [GW.oro, GW.oro2], musico: [GW.vino, GW.vino2], globero: [GW.cielo], pescador: [GW.bosque, GW.bosque2] });
Object.assign(VESTIR, {
  /** Quien hornea: aquí el pan es al vapor. Chaqueta durazno, delantal índigo, su gorro alto con banda de laca y la vaporera de bambú, llena. */
  panadera(m) {
    base(m, { orejas: 'lado', cejas: false, pestanas: true, boca: 'abierta', pantalon: GP.indigo2, bota: GP.laca2, brazos: [-1, 1].map((l) => ({ manga: GW.durazno, puno: GP.crema, largo: 0.6, codo: [28 * l, 32, 8], mano: [24.5 * l, 21.5, 16], dedos: [-0.35 * l, -0.1, 0.93], palma: [-0.9 * l, 0.45, 0], cierra: 0.42 })) }, () => {
      chaqueta(m, GW.durazno, GP.crema, GP.indigo, 12); pano(m, -0.95, 0.95, () => 26, () => 10, 2.6, GP.indigo, 26, 7); m.sin(() => { for (const [a, y] of [[-0.6, 14], [-0.2, 12.6], [0.24, 14.4], [0.62, 12.8]]) { const p = enRopa(a, y, 3.2); m.esfera(1, GP.crema, { x: p[0], y: p[1], z: p[2], sx: 1.5, sy: 1.5, sz: 0.5, n: 8 }); } });
      m.hueso = SUELTO; // la vaporera se mueve con las dos manos
      for (const [y, h] of [[15.4, 6.6], [22.6, 7]]) m.torno([[0, 0], [20, 0], [21.4, 0.8], [21.4, h - 0.8], [20.4, h], [18.6, h], [18.6, 1.6], [0, 1.6]], (x, _y, z) => (Math.floor(Math.atan2(z, x) * 7) % 2 ? GW.bambu : '#e5c684'), { y, z: 22, sz: 0.66, n: 44 }).torno([[21.2, h * 0.5 - 0.8], [22.3, h * 0.5], [21.2, h * 0.5 + 0.8]], GW.bambu2, { y, z: 22, sz: 0.66, n: 40 });
      for (const [x, z, k] of [[-11, 19, 6.4], [11, 19, 6.4], [0, 17, 6.8], [-6, 26, 6.6], [6.6, 26, 6.6]]) { m.torno([[0, -3.4], [k * 0.9, -3], [k, 0], [k * 0.82, k * 0.5], [k * 0.4, k * 0.78], [k * 0.12, k * 0.86], [0, k * 0.96]], '#fffaf0', { x, y: 28.6, z, n: 18 }); m.sin(() => m.esfera(1, GP.laca, { x, y: 28.6 + k * 0.92, z, sx: 1.7, sy: 1, sz: 1.7, n: 8 })); }
      m.hueso = CUERPO;
    });
    m.hueso = CABEZA;
    m.en({ y: 82.4, z: -1, rx: -0.1 }, () => { m.torno([[26, -1.4], [28.8, 0], [29, 7.4], [27.6, 8.6]], GP.laca, { sz: 0.93, n: 38 }).torno([[27.8, 7.6], [31.6, 11], [33.6, 16], [32.6, 21.4], [28, 25.6], [18.4, 28], [8, 29], [0, 29.2]], '#fffaf0', { sz: 0.94, n: 44 }); m.sin(() => { for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.2832; m.tubo([[Math.sin(a) * 28.4, 8.6, Math.cos(a) * 26.6], [Math.sin(a) * 33.8, 16, Math.cos(a) * 31.8], [Math.sin(a) * 28.4, 25.6, Math.cos(a) * 26.8]], 0.5, '#e8dfd0', { n: 4, tramos: 10 }); } }); });
  },
  /** La mayor del pueblo: el mismo pelo y los mismos ojos; vestido ciruela, falda índigo y un chaleco acolchado de musgo para el fresco de la peña. */
  abuela(m) {
    conTonosP(m, { '#8f2f4b': GP.ciruela, '#b04263': GP.ciruela, '#2d3163': GP.indigo2, '#e06a86': GP.crema, '#c74f6e': GP.ciruela, '#9e3655': GP.crema, '#5a2a35': GP.cuero2 }, ABUELA_DE_SIEMPRE);
    m.hueso = CUERPO; acolchado(m, GP.musgo, '#a9c06f', GP.papel2, 24);
  },
  /** Quien vende globos: aquí son de papel, redondos y de gajos de colores. Bombín de fieltro, chaqueta celeste y faja de laca. */
  globero(m) {
    base(m, { orejas: 'ala', bigote: true, pantalon: GP.indigo2, bota: GP.cuero2, brazos: [{ manga: GW.cielo, puno: GP.crema }, { manga: GW.cielo, puno: GP.crema, codo: [28, 38, 5], agarra: { p: [33, 52, 14], eje: [0.15, 1, 0.05] }, dedos: [0.2, 0.5, 1] }] }, () => { chaqueta(m, GW.cielo, GP.crema, GP.laca); });
    polainas(m, GP.crema); bigote(m, '#7a4526', 1); m.hueso = CABEZA;
    m.en({ y: 85, z: -1, rx: -0.09 }, () => { ala(m, GP.indigo2, { r0: 14, r1: 34, sz: 0.94, grueso: 2.6, alza: (_a, v) => 4.4 * v ** 3 }); m.torno([[24.6, 0], [25.6, 2], [25.8, 9], [23.6, 15.4], [18, 20.4], [10, 22.8], [0, 23.4]], GP.indigo, { sz: 0.94, n: 38 }).torno([[25.6, 1.4], [26.7, 2], [26.7, 7], [25.8, 7.6]], GP.papel2, { sz: 0.94, n: 38 }); });
    m.hueso = SUELTO;
    const G = [[24, 127, 0, [GP.laca, '#fffaf0', GP.papel2], 1], [53, 133, -4, [GP.jade, '#fffaf0', GW.durazno], 1.04], [40, 107, 15, [GP.indigo, GP.papel2, '#fffaf0'], 1], [69, 109, 4, [GP.papel2, GP.laca, '#fffaf0'], 0.96], [57, 87, 17, [GW.durazno, '#fffaf0', GP.jade], 0.9]];
    for (const [x, y, z, C, k] of G) {
      m.en({ x, y, z, s: k, rz: (x - 45) * -0.008 }, () => { m.pon(new T.SphereGeometry(13.2, 36, 18), (px, _y, pz) => C[Math.floor(((Math.atan2(pz, px) / 6.2832 + 1.001) % 1) * 9) % C.length]); m.cil(3.6, 3.6, 1, GP.crema, { y: 13, n: 14 }).cil(3.6, 3.6, 1, GP.crema, { y: -13, n: 14 }); });
      m.sin(() => m.tubo([[33, 52, 14], [mezcla(33, x, 0.45), mezcla(52, y - 12, 0.55), mezcla(14, z, 0.5)], [x, y - 12.8 * k, z]], 0.42, '#5a3320', { n: 5, tramos: 10 }));
    }
  },
  /** Quien enseña: túnica índigo con orilla crema, faja ancha jade, una flor de ciruelo en el pelo y su libro cosido. */
  maestra(m) {
    base(m, { cola: false, pestanas: true, bota: GP.laca2, copete: true, brazos: [-1, 1].map((l) => ({ manga: GP.indigo, puno: GP.crema, codo: [27 * l, 31, 7], mano: [15.5 * l, 22.5, 19.5], dedos: [-0.42 * l, 0.88, 0.2], palma: [0, 0.1, 1], cierra: 0.2 })) }, () => {
      prenda(m, GP.indigo, 26); falda(m, GP.indigo, { r: 29, capas: [[8.4, 2.2, GP.crema], [12, 1.3, GP.laca]] });
      m.sin(() => { m.tubo([enRopa(0.62, 48, 0.6), enRopa(0.3, 42, 0.8), enRopa(-0.08, 35, 0.8), enRopa(-0.3, 30, 0.7)], 1.9, GP.crema, { n: 6, tramos: 18 }).tubo([enRopa(-0.62, 48, 0.6), enRopa(-0.32, 43, 0.7), enRopa(-0.06, 38, 0.7)], 1.9, GP.crema, { n: 6, tramos: 12 }); });
      m.torno([[22, 24], [26.4, 24.4], [25.8, 31.6], [21, 32]], GP.jade, { sz: 0.98, n: 32 }).torno([[25.8, 27.2], [27, 28], [25.6, 28.8]], GP.papel2, { sz: 0.98, n: 32 });
      m.hueso = SUELTO; // lo guarda cuando toca otra cosa
      m.en({ x: 0, y: 33, z: 26.5, rx: -0.35 }, () => { for (const l of [-1, 1]) m.bloque(12.4, 16, 1.4, l > 0 ? GP.laca : GP.laca2, { x: 6 * l, rz: 0.03 * l, ry: -0.3 * l, r: 0.5 }).bloque(10.8, 14, 1.5, '#fff8e6', { x: 5.6 * l, z: 1, ry: -0.3 * l, r: 0.5 }); m.sin(() => { m.bloque(5, 8.6, 0.5, GP.crema, { x: 6.4, y: 1.6, z: -1.6, ry: -0.3, r: 0.2 }); for (const y of [-6, -2, 2, 6]) m.bloque(2.6, 0.8, 0.8, GP.crema, { y, z: -1.4, r: 0.2 }); }); });
    });
    lentes(m, '#b98a35', 7); m.hueso = CABEZA;
    m.en({ x: -20, y: 92, z: 14, rz: 0.5, ry: -0.5, rx: -0.3 }, () => { m.tubo([[-8, -5, -1], [0, 0, 0], [7, 9, 0], [9, 16, -1]], 0.9, GP.cuero2, { n: 6, tramos: 12 }); for (const [x, y, k] of [[0, 1, 1], [7, 10.6, 0.72], [9.4, 17, 0.45]]) m.en({ x, y, z: 1, s: k }, () => { for (let i = 0; i < 5; i++) { const a = i * 1.2566; m.esfera(1, '#f58aa2', { x: Math.sin(a) * 3.8, y: Math.cos(a) * 3.8, sx: 3, sy: 3, sz: 1.3, n: 10 }); } m.esfera(1.7, GP.papel2, { z: 1.2, n: 8 }); }); });
  },
  /** Quien toca: chaqueta vino, gorro redondo de fieltro con su borla y un laúd de caja cuadrada y cuello largo, de tres cuerdas. */
  musico(m) {
    base(m, { orejas: 'ala', bigote: true, ojos: 'felices', pantalon: GP.indigo2, bota: GP.cuero2, brazos: [{ manga: GW.vino, puno: GP.crema, codo: [-29, 32, 12], mano: [-11, 31, 31.5], dedos: [0.86, -0.5, -0.06], palma: [0, -0.1, -1], cierra: 0.4 }, { manga: GW.vino, puno: GP.crema, codo: [29, 32, 6], agarra: { p: [28.5, 37, 25.4], eje: [0.932, 0.362, 0.02] }, dedos: [0, 0, 1], palma: [-0.3, 1, 0] }] }, () => {
      chaqueta(m, GW.vino, GP.crema, GP.papel2);
      m.en({ x: -4, y: 24.5, z: 24, rz: -1.2, rx: -0.12 }, () => {
        m.bloque(23, 24, 6.4, GP.cuero, { y: -2.5, r: 3 }).bloque(20.4, 21.4, 1.4, '#fff3dc', { y: -2.5, z: 3.1, r: 2 }).bloque(3.6, 42, 2.4, '#5a2f1c', { y: 28, z: 1.8, r: 0.6 }).bloque(7, 9, 2.2, GP.laca, { y: 52, z: 1, rx: -0.2, r: 1.4 });
        m.sin(() => { m.bloque(9, 1.8, 1.2, '#5a2f1c', { y: -8, z: 4.1, r: 0.3 }); [-1, 0, 1].forEach((x) => m.cil(0.28, 0.28, 58, '#fff1cf', { x: x * 1.1, y: 19, z: 4.1, n: 4 })); }); for (const [x, y] of [[5, 49.6], [-5, 52], [5, 54.4]]) m.cil(1, 1.5, 5.4, ORO, { x, y, z: 1, rz: Math.PI / 2, n: 8 });
      });
    });
    bigote(m, '#4a2618', 1.1); m.hueso = CABEZA;
    m.en({ y: 82.6, z: -1, rx: -0.12 }, () => { m.torno([[27, -2], [29.6, -0.8], [29.8, 9], [27.4, 14.6], [20, 18.4], [9, 20], [0, 20.4]], GW.vino, { sz: 0.93, n: 42 }).torno([[29, -2.4], [31.2, -1.2], [31.4, 4.4], [29.8, 5.4]], GP.papel2, { sz: 0.93, n: 40 }).esfera(3.2, ORO, { y: 21, n: 12 }); m.tubo([[0, 21, 0], [-14, 23, 3], [-26, 14, 4], [-31, 3, 4]], 1, GP.papel2, { n: 6, tramos: 20 }).torno([[0, -12], [3.4, -12], [2.4, -3], [1, 0], [0, 0.4]], GP.papel2, { x: -31.4, y: 3, z: 4, n: 12 }); });
  },
  /** Quien pesca en la quebrada: su barba de siempre, camisa crema, peto de hule verde bosque y sombrero de caña de ala caída. */
  pescador(m) {
    const R = { manga: GP.crema, puno: GP.jade };
    base(m, { orejas: 'ala', cejas: '#a9a2b4', pantalon: GW.bosque, bota: GP.papel2, suela: GP.cuero2, canaMas: 7, bigote: true, brazos: [{ ...R, codo: [-27, 33, 4], mano: [-20.5, 25, 13.5], dedos: [0.75, -0.55, 0.36], palma: [0.4, 0, -0.9], cierra: 0.3 }, { ...R, codo: [27, 34, 6], agarra: { p: [23.8, 28.8, 20.6], eje: [4, 11, 10] }, dedos: [-0.35, -0.5, 0.6] }] }, () => { prenda(m, GP.crema, 22); peto(m, GW.bosque, { alto: 41, hebilla: ORO }); });
    m.hueso = CABEZA;
    for (const [x, y, z, a, b, c] of [[0, 45, 18, 14, 13, 9], [-13, 51, 15, 11, 12, 9], [13, 51, 15, 11, 12, 9], [-21, 58, 9, 8, 12, 9], [21, 58, 9, 8, 12, 9]]) m.esfera(1, '#c9c2d0', { x, y, z, sx: a, sy: b, sz: c, n: 16 });
    bigote(m, '#e2dce6', 0.9); m.hueso = CABEZA;
    m.en({ y: 84, z: -1, rx: -0.08 }, () => m.torno([[0, 4], [24, 3], [35, -5], [36.6, -4.4], [35.4, -3], [27, 5], [25.6, 13], [22, 17], [0, 18.4]], (x, y, z) => (Math.floor(Math.hypot(x, z) / 4 + y / 4) % 2 ? GW.bambu : '#e5c684'), { sz: 0.95, n: 42 }).torno([[26.4, 4.6], [27.8, 6], [27, 10.4], [25.6, 10.8]], GP.laca, { sz: 0.95, n: 36 }));
  },
  /** Quien sube las cartas por las gradas: chaqueta mostaza de orilla índigo, gorra índigo, valija de cuero y polainas. */
  cartero(m) {
    base(m, { orejas: 'lado', cejas: false, pantalon: GP.indigo2, bota: GP.cuero2, brazos: [{ manga: GW.oro, puno: GP.indigo }, { manga: GW.oro, puno: GP.indigo, codo: [28, 32, 8], mano: [25, 28, 21], dedos: [-0.3, 0.94, 0.1], palma: [-0.15, 0, 1], cierra: 0.12 }] }, () => {
      chaqueta(m, GW.oro, GP.indigo, GP.laca);
      correa(m, [[-1.1, 50.2], [-0.65, 47.4], [0, 38], [0.45, 30], [0.95, 23], [1.5, 20.5], [2.1, 24], [2.9, 33.5], [3.6, 43], [4.4, 49.6], [5.18, 50.2]], 1.8, GP.cuero2, 1.4);
      m.bloque(8, 18, 20, GP.cuero, { x: 30, y: 15, z: 1, r: 2 }).bloque(8.8, 9, 21, GP.laca, { x: 30.1, y: 20.5, z: 1, r: 2 }).esfera(1, ORO, { x: 34.8, y: 16.6, z: 1, sx: 1, sy: 1.8, sz: 1.8, n: 10 });
    });
    polainas(m, GP.crema);
    gorra(m, { copa: GP.indigo, banda: GP.laca, vis: GP.indigo2, filo: ORO, alto: 24 });
    m.en({ y: 95.5, z: 25.6, rx: -0.3 }, () => m.bloque(11, 7.6, 1.4, '#ffe9b0', { r: 0.6 }).sin(() => m.tubo([[-4.6, 2.9, 1], [0, -0.6, 1], [4.6, 2.9, 1]], 0.5, '#b5742a', { n: 5, tramos: 8 })));
    m.hueso = SUELTO;
    m.en({ x: 22.5, y: 37.4, z: 27.4, rx: -0.2, ry: -0.2, rz: -0.12 }, () => m.bloque(17, 11.5, 1, '#fffaf0', { r: 0.4 }).sin(() => m.tubo([[-7.6, 5, 0.6], [0, -1.4, 0.6], [7.6, 5, 0.6]], 0.45, '#c9ab8a', { n: 5, tramos: 8 }).esfera(1, ROJO, { y: -1.4, z: 0.8, sx: 1.9, sy: 1.9, sz: 0.5, n: 10 })));
  },
  /** La niña: vestidito de laca con orilla crema, faja jade con su moño atrás y un lazo en la oreja. */
  osezna(m) {
    base(m, { cola: false, pestanas: true, bota: GP.indigo2, cejas: '#d2ab8c', brazos: [-1, 1].map((l) => ({ manga: GP.laca, puno: GP.crema, codo: [26 * l, 33, 2], mano: [27.6 * l, 22, 7], dedos: [0.3 * l, -0.9, 0.3], palma: [-0.35 * l, -0.2, -0.9], cierra: 0.42 })) }, () => {
      prenda(m, GP.laca, 26); falda(m, GP.laca, { r: 27, capas: [[8.4, 2, GP.crema]] });
      m.sin(() => { m.tubo([enRopa(0.62, 48, 0.6), enRopa(0.3, 42, 0.8), enRopa(-0.08, 35, 0.8), enRopa(-0.3, 31, 0.7)], 1.9, GP.crema, { n: 6, tramos: 18 }).tubo([enRopa(-0.62, 48, 0.6), enRopa(-0.32, 43, 0.7), enRopa(-0.06, 38, 0.7)], 1.9, GP.crema, { n: 6, tramos: 12 }); for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.3, y = 14 + (i % 2) * 5; const R = 30 - (y - 7) * 0.42; m.esfera(1, GP.papel, { x: Math.sin(a) * R, y, z: Math.cos(a) * R * 0.94, sx: 1.9, sy: 1.9, sz: 1.9, n: 7 }); } });
      m.torno([[22, 25], [25.8, 25.4], [25.2, 31.4], [21, 32]], GP.jade, { sz: 0.98, n: 32 }); for (const l of [-1, 1]) m.esfera(1, GP.jade, { x: 7.6 * l, y: 31, z: -25, sx: 8, sy: 5.6, sz: 2.8, rz: 0.4 * l, n: 14 }).esfera(1, GP.jade2, { x: 4 * l, y: 22, z: -26, sx: 2.6, sy: 7, sz: 1.8, rz: 0.22 * l, n: 10 }); m.esfera(3, GP.papel2, { y: 30, z: -27, n: 10 });
    });
    m.hueso = CABEZA;
    m.en({ x: -13, y: 97, z: 8, rz: 0.32, rx: -0.2, s: 1.15 }, () => { for (const l of [-1, 1]) m.esfera(1, GP.papel2, { x: 8 * l, y: 1, sx: 8, sy: 6, sz: 3.6, rz: 0.35 * l, n: 14 }).esfera(1, '#e09a34', { x: 4 * l, y: -6, sx: 2.4, sy: 5, sz: 1.8, rz: 0.4 * l, n: 10 }); m.esfera(3.4, GP.laca2, { z: 2.4, n: 12 }); });
  },
  /** El niño: chaquetita jade, calzón índigo y su rehilete de papel. */
  osezno(m) {
    const R = { manga: GP.jade, puno: GP.crema, largo: 0.7 };
    base(m, { boca: 'diente', copete: true, pantalon: GP.indigo, bota: GP.papel2, suela: '#fff1d8', cejas: '#d2ab8c', brazos: [R, { ...R, codo: [28, 35, 7], agarra: { p: [31, 43, 19], eje: [0, 1, 0] } }] }, () => { chaqueta(m, GP.jade, GP.crema, GP.papel2, 15); });
    m.hueso = SUELTO;
    for (let i = 0; i < 8; i++) m.en({ x: 31, y: 74, z: 21, rz: (i * Math.PI) / 4 }, () => m.pon(new T.ConeGeometry(3.6, 13, 4, 1), [GP.laca, GP.papel2, GP.jade, '#f7f1e3'][i % 4], { y: 7.4, sz: 0.36 }));
    m.esfera(2.2, ORO, { x: 31, y: 74, z: 22.4, n: 10 });
  },
});
